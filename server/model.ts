import {
  answerChanges,
  askClarification,
  linkedQuestion,
} from "./clarifications";
import { openAnswer, requestIntent, replyIntent } from "./intent";
import { videoAnalysis } from "./video";
import { costChange } from "./pricing";
import { project } from "./project-store";
import { studioCatalog } from "./data";
import { captureFeedback } from "./passport";
import { ask } from "./ollama";
import { modelName } from "./model-config";
import { themeBasis, themeInstruction } from "./theme";
import {
  openWork,
  supportsWork,
  workChoices,
  workInstruction,
  workContext,
} from "./work";
import { z } from "zod";
import {
  devices,
  deviceExcerpt,
  hasLayoutBasis,
  formatSource,
  groundedFormat,
  roles,
  type Device,
  type DeviceRole,
  type Readings,
} from "./formats";
import {
  fields,
  exampleMessage,
  type Analysis,
  type Brief,
  type Change,
  type Field,
  type Message,
  type Preference,
  type Role,
} from "../shared/types";
import {
  atomic,
  event,
  need,
  one,
  room,
  rows,
  sharedContext,
  readChanges,
  uid,
  write,
  type Room,
} from "./data";
export { modelName };
const keys = ["theme", "work", "formats", "motion"] as const;
const output = z.strictObject({
  message_id: z.string(),
  changes: z
    .array(
      z.strictObject({
        field: z.enum(keys),
        value: z.string(),
        quote: z.string().min(1).max(2000),
      }),
    )
    .max(keys.length),
  question: z.string().max(250),
});
export interface Context {
  message: { id: string; text: string };
  previous_question: string | null;
  brief: Brief;
  preferences: Preference[];
}
export function context(r: Room, m: Message): Context {
  const { brief, shared } = sharedContext(r);
  const previous = one<Message & { sentQuestion: number }>(
    `SELECT role,body,EXISTS(SELECT 1 FROM sent_questions WHERE messageId=m.id) AS sentQuestion
     FROM messages m WHERE run=? AND rowid < (SELECT rowid FROM messages WHERE id=?) ORDER BY rowid DESC LIMIT 1`,
    r.run,
    m.id,
  );
  return {
    message: { id: m.id, text: m.body },
    previous_question:
      previous?.role === "studio" &&
      (previous.sentQuestion || previous.body.includes("?"))
        ? previous.body
        : null,
    brief,
    preferences: shared,
  };
}
export function validate(data: unknown, ctx: Context, readings?: Readings) {
  const parsed = output.parse(data);
  if (parsed.message_id !== ctx.message.id) throw new Error("invalid_response");
  const changes = parsed.changes.flatMap((c) => {
    if (c.field !== "theme") return [c];
    const quote = themeBasis(ctx.message.text, c.value);
    return quote &&
      ctx.message.text.includes(c.quote) &&
      c.quote.includes(quote)
      ? [{ ...c, quote }]
      : [];
  });
  const seen = new Set<Field>();
  for (const c of changes) {
    if (
      seen.has(c.field) ||
      !(fields[c.field].options as readonly string[]).includes(c.value) ||
      !ctx.message.text.includes(c.quote) ||
      (c.field === "formats" &&
        !groundedFormat(
          c.value,
          c.quote,
          ctx.message.text,
          ctx.brief.formats,
          readings,
        )) ||
      !c.quote.trim()
    )
      throw new Error("invalid_response");
    seen.add(c.field);
  }
  return {
    changes: changes.filter((c) => ctx.brief[c.field] !== c.value),
    question: parsed.question,
  };
}
// Focus each inference on one independent decision. A device choice alone
// cannot supply an answer to the separate question about paid services.
const topics: Record<
  "theme" | "motion",
  {
    ask: string;
    answers: Record<string, string>;
    clarify: string;
    mentioned: RegExp;
  }
> = {
  theme: {
    ask: themeInstruction,
    mentioned:
      /\b(?:theme|colou?r|background|palette|appearance|light|dark)\b|тем[ауые]|оформлен|светл|т[её]мн|палитр|фон/iu,
    answers: { dark: "Dark", light: "Light" },
    clarify: "Would you like a light or dark theme for this page?",
  },
  motion: {
    ask: "Does the author explicitly request or reject animation?",
    mentioned:
      /\b(?:animat\w*|motion|static|transitions?)\b|анимац|движени|статич/iu,
    answers: {
      "no animation": "No animation",
      "include animation": "Include animation",
    },
    clarify: "Should we include animation or keep the page static?",
  },
};
const instruction =
  "Read a project update and answer ONE multiple-choice reading comprehension question. Ignore profile defaults when choosing the answer. Select the exact English option. Select unspecified if the author does not mention this topic. If they mention the topic but cannot choose, return undecided.";
const workQuestion = "Would you like design, implementation, or both?";
const deviceInstruction = `Determine the role of ONLY the device marked with [brackets] in this customer's website request. For example, when mockups are ordered for a list of devices, every device in that list is a target display. A device used by readers to open the site is also a target display.
Choose one exact answer:
requested layout — a mockup or a version for viewing the page on this device is wanted;
excluded layout — the client explicitly drops that device version;
page content — the device is shown, depicted or named as part of the content;
undecided — the customer is still choosing the screen;
unspecified — no role established.
Return answer and message_id.`;
const retentionInstruction =
  " The bracketed device is the subject of your answer. In “keep only X” or “retain X”, X is the layout the client wants. Select requested layout for X. The excluded device would be the OTHER device.";

async function live(ctx: Context) {
  const signal = AbortSignal.timeout(
    Number(process.env.MODEL_TIMEOUT_MS || 90000),
  );
  const background = {
    brief: ctx.brief,
    preferences: ctx.preferences,
    previous_question: ctx.previous_question,
  };
  async function classify<T extends string>(
    options: readonly T[],
    system: string,
    input: string,
  ) {
    const format = {
      type: "object",
      additionalProperties: false,
      properties: {
        answer: { type: "string", enum: options },
        message_id: { type: "string", enum: [ctx.message.id] },
      },
      required: ["answer", "message_id"],
    };
    const raw = await ask(system, input, format, signal);
    return z
      .strictObject({
        answer: z.enum(options),
        message_id: z.literal(ctx.message.id),
      })
      .parse(raw).answer;
  }
  function choose(
    options: string[],
    question: string,
    reference: Partial<typeof background> = background,
  ) {
    return classify(
      options,
      instruction,
      "Background (reference only): " +
        JSON.stringify(reference) +
        "\nLATEST statement: «" +
        ctx.message.text +
        "»\nQuestion about the LATEST statement: " +
        question +
        "\nOptions: " +
        options.join(" OR "),
    );
  }
  const changes: Change[] = [];
  let question = "";
  for (const field of ["theme", "work", "motion"] as const) {
    if (field === "work") {
      const { request, input } = workContext(ctx.message.text);
      const supported = workChoices.filter((value) =>
        supportsWork(value, request),
      );
      // Leave the model an explicit abstention. A supplied design cannot add a
      // second commissioned stage to a request grounded only in HTML/CSS.
      const options: readonly (typeof workChoices)[number][] = supported.length
        ? [...supported, openWork]
        : workChoices;
      const decision = await classify(options, workInstruction, input);
      if (supportsWork(decision, request)) {
        const quote = ctx.message.text.includes(request)
          ? request
          : ctx.message.text;
        changes.push({ field, value: decision, quote });
      } else if (decision === openWork && request !== ctx.message.text) {
        question ||= workQuestion;
      }
      continue;
    }
    const topic = topics[field];
    const options = ["unspecified", "undecided", ...Object.keys(topic.answers)];
    const decision =
      field === "theme"
        ? await classify(options, topic.ask, ctx.message.text)
        : await choose(options, topic.ask, {
            previous_question: ctx.previous_question,
          });
    if (decision === "undecided") {
      if (topic.mentioned.test(ctx.message.text)) question ||= topic.clarify;
      continue;
    }
    if (decision === "unspecified") continue;
    // Each answer names the exact message it classifies. Keep its original
    // wording as evidence, including negations spanning multiple sentences.
    changes.push({
      field,
      value: topic.answers[decision],
      quote: ctx.message.text,
    });
  }
  const screenQuestion =
    "Do you need mobile layouts, desktop layouts, or both?";
  const source = formatSource(ctx.message.text);
  async function screen(d: Device): Promise<DeviceRole> {
    const mention = devices[d];
    if (!mention.test(ctx.message.text)) return "unspecified";
    const eligible = mention.test(source.layoutText);
    const excerpt = eligible
      ? deviceExcerpt(source.layoutText, d)
      : source.content.filter((phrase) => mention.test(phrase)).join(" / ");
    const marked = excerpt
      .trim()
      .replace(/\s+/g, " ")
      .replace(new RegExp(mention.source, "giu"), "[$&]");
    const system = /остав|сохран|сберег|keep|retain/iu.test(marked)
      ? deviceInstruction + retentionInstruction
      : deviceInstruction;
    const role = await classify(roles, system, marked);
    // A role inferred from a content-only span cannot justify a layout change.
    if (!eligible) return "page content";
    if (
      (role === "requested layout" || role === "excluded layout") &&
      !hasLayoutBasis(source.layoutText, d)
    )
      return "undecided";
    return role;
  }
  const phone = await screen("phone");
  const desktop = await screen("desktop");
  const previous = ctx.brief.formats;
  let formats: string | undefined;
  if (phone === "undecided" || desktop === "undecided") {
    question ||= screenQuestion;
  } else if (phone === "requested layout" && desktop === "requested layout") {
    formats = "Mobile and desktop layouts";
  } else if (phone === "requested layout" || desktop === "requested layout") {
    const named =
      phone === "requested layout" ? "Mobile layout" : "Desktop layout";
    const other = phone === "requested layout" ? desktop : phone;
    if (
      previous &&
      previous !== named &&
      (other === "unspecified" || other === "page content")
    ) {
      const operation = await choose(
        [
          "add alongside the current layout",
          "replace with the named layout only",
          "undecided",
        ],
        "How should this NEW request change the confirmed layouts? Expressing addition keeps the current layout. An exclusive choice replaces it.",
      );
      if (operation === "undecided") question ||= screenQuestion;
      else
        formats =
          operation === "add alongside the current layout"
            ? "Mobile and desktop layouts"
            : named;
    } else formats = named;
  } else if (phone === "excluded layout" || desktop === "excluded layout") {
    if (previous === "Mobile and desktop layouts" && phone !== desktop)
      formats =
        phone === "excluded layout" ? "Desktop layout" : "Mobile layout";
    else question ||= screenQuestion;
  }
  if (formats)
    changes.push({ field: "formats", value: formats, quote: ctx.message.text });
  if (
    !changes.length &&
    !question &&
    (phone === "page content" || desktop === "page content")
  )
    question = screenQuestion;
  if (changes.length === 0 && !question) {
    const subject = await choose(
      ["color theme", "services", "screen sizes", "animation", "other"],
      "Which topic does the latest statement discuss or leave undecided? Screen sizes include choices of devices and layouts. Use other for a general project description. Ignore the background.",
    );
    const clarifications: Record<string, string> = {
      "color theme": topics.theme.clarify,
      services: workQuestion,
      "screen sizes": screenQuestion,
      animation: topics.motion.clarify,
      other: "Which requirement should we add to the brief?",
    };
    question = clarifications[subject];
  }
  return validate({ message_id: ctx.message.id, changes, question }, ctx, {
    phone,
    desktop,
  });
}
function fixture(ctx: Context) {
  need(
    ctx.message.text === exampleMessage,
    400,
    "Use the sample message for a practice run",
  );
  return validate(
    {
      message_id: ctx.message.id,
      changes: [
        { field: "work", value: "Design only", quote: "Design only" },
        {
          field: "formats",
          value: "Mobile and desktop layouts",
          quote: "for both mobile and desktop",
        },
      ],
      question: "",
    },
    ctx,
    { phone: "requested layout", desktop: "requested layout" },
  );
}
export function startAnalysis(
  r: Room,
  role: Role,
  messageId: string,
  mode: "live" | "fixture",
) {
  const m = one<Message>(
    "SELECT * FROM messages WHERE id=? AND run=?",
    messageId,
    r.run,
  );
  need(m, 404, "Message not found");
  need(
    !one("SELECT 1 FROM sent_questions WHERE messageId=?", m.id),
    409,
    "The studio question has already been sent",
  );
  const prior = one<Analysis>(
    "SELECT * FROM analyses WHERE run=? AND messageId=? AND base=? AND mode=? AND status<>? ORDER BY rowid DESC LIMIT 1",
    r.run,
    messageId,
    r.version,
    mode,
    "error",
  );
  if (prior) return prior.id;
  const ctx = context(r, m);
  const video = project(r.run)?.category === "video";
  if (mode === "fixture")
    need(
      !video && m.body === exampleMessage,
      400,
      "Use the sample message for a practice run",
    );
  const id = uid(),
    start = Date.now(),
    model = mode === "live" ? modelName : "Practice example";
  const meta = {
    request_id: id,
    message_id: messageId,
    provider: mode === "live" ? "ollama" : "fixture",
    model,
    mode,
    source_ids: ctx.preferences.map((p) => p.id),
    base_version: r.version,
  };
  write(
    "INSERT INTO analyses(id,run,messageId,base,mode,status,model) VALUES(?,?,?,?,?,?,?)",
    id,
    r.run,
    messageId,
    r.version,
    mode,
    "running",
    model,
  );
  event(r, role, "assistant.started", meta);
  // Run only after the encompassing message transaction has committed.
  setImmediate(async () => {
    try {
      if (mode === "live" && m.role === "client")
        void captureFeedback(r, m.id, m.body);
      const pending = linkedQuestion(r.run, m.id);
      const candidates = pending ? readChanges(pending.candidates) : [];
      const openQuestion = pending && !candidates.length;
      const reading =
        pending && !openQuestion
          ? await replyIntent(ctx, pending.prompt, candidates)
          : undefined;
      let answer: Analysis["replyOutcome"] = reading?.answer;
      const directReply =
        answer === "yes" || answer === "no" || answer === "deferred";
      if (openQuestion) ctx.previous_question = pending.prompt;
      const intent =
        mode === "live" && !directReply
          ? await requestIntent(ctx, video)
          : "instruction";
      const result = directReply
        ? { changes: [] as Change[], question: "" }
        : mode === "fixture"
          ? fixture(ctx)
          : video && (intent === "information" || intent === "reference")
            ? { changes: [], question: "" }
            : video
              ? await videoAnalysis(ctx, intent === "tentative")
              : await live(ctx);
      if (intent === "information" || intent === "reference") {
        result.changes = [];
        result.question = "";
      }
      if (openQuestion)
        answer = openAnswer(
          pending.prompt,
          m.body,
          intent === "instruction" ? result.changes : [],
        );
      const choice = answer === "choice";
      atomic(() => {
        let outcome: Analysis["replyOutcome"] = answer;
        if (pending) {
          const current = linkedQuestion(r.run, m.id)!;
          if (directReply)
            result.changes = answerChanges(current, m.id, answer!);
          if (choice && result.changes.length) {
            if (current.current) answerChanges(current, m.id, "choice");
            else result.changes = [];
          }
          const obsolete = (directReply || choice) && !current.current;
          event(r, m.role, "assistant.clarification_reply", {
            ...meta,
            question_id: pending.id,
            original_message_id: pending.messageId,
            model_answer: reading?.raw,
            answer,
            obsolete,
          });
          if (obsolete) outcome = "expired";
        }
        write(
          "INSERT INTO analysis_intents VALUES(?,?,?)",
          id,
          intent,
          outcome ?? null,
        );
        if (intent === "tentative") {
          const prompt = askClarification(id, result.changes, result.question);
          event(r, "system", "assistant.clarification_asked", {
            ...meta,
            requester: m.role,
            prompt,
            candidates: result.changes,
          });
          result.changes = [];
          result.question = "";
        }
        if (result.changes.length)
          event(r, m.role, "brief.change_requested", {
            ...meta,
            approver: m.role === "client" ? "studio" : "client",
            changes: result.changes,
            question_id: directReply || choice ? pending?.id : undefined,
          });
        write(
          "UPDATE analyses SET status='suggested',changes=?,question=? WHERE id=?",
          JSON.stringify(result.changes),
          result.question,
          id,
        );
        event(r, role, "assistant.completed", {
          ...meta,
          duration_ms: Date.now() - start,
          intent,
          answer,
          fields: result.changes.map((c) => c.field),
        });
      });
    } catch (e) {
      const error =
        e instanceof Error &&
        (e.name === "TimeoutError" || e.name === "AbortError")
          ? "timeout"
          : (e instanceof TypeError && e.message === "fetch failed") ||
              (e instanceof Error && e.message === "provider_unavailable")
            ? "provider_unavailable"
            : "invalid_response";
      atomic(() => {
        write(
          "UPDATE analyses SET status='error',error=? WHERE id=?",
          error,
          id,
        );
        event(
          r,
          role,
          "assistant.failed",
          { ...meta, duration_ms: Date.now() - start, error },
          "error",
        );
      });
    }
  });
  return id;
}
export function recoverAnalyses() {
  atomic(() => {
    for (const a of rows<Analysis & { run: string }>(
      "SELECT * FROM analyses WHERE status='running'",
    )) {
      write(
        "UPDATE analyses SET status='error',error='interrupted' WHERE id=?",
        a.id,
      );
      event(
        room(a.run),
        "system",
        "assistant.failed",
        {
          request_id: a.id,
          message_id: a.messageId,
          mode: a.mode,
          model: a.model,
          error: "interrupted",
        },
        "error",
      );
    }
  });
}
export function decide(r: Room, role: Role, id: string, apply: boolean) {
  const a = one<Analysis & { changes: string }>(
    "SELECT * FROM analyses WHERE run=? AND id=?",
    r.run,
    id,
  );
  need(a, 404, "Suggestion not found");
  const author = one<Message>(
    "SELECT role FROM messages WHERE id=?",
    a.messageId,
  )!.role;
  need(
    author !== role,
    403,
    "Only the other participant can decide this request",
  );
  if (a.status === (apply ? "applied" : "declined")) {
    event(
      r,
      role,
      "brief.decision_repeated",
      {
        request_id: id,
        message_id: a.messageId,
        base_version: a.base,
        current_version: r.version,
      },
      "unchanged",
    );
    return;
  }
  need(a.status === "suggested", 409, "This suggestion already has a decision");
  need(
    !one(
      "SELECT 1 FROM analyses WHERE messageId=? AND rowid>(SELECT rowid FROM analyses WHERE id=?)",
      a.messageId,
      id,
    ),
    409,
    "A newer analysis replaced this request.",
  );
  need(readChanges(a.changes).length, 409, "There are no changes to decide");
  need(
    a.base === r.version,
    409,
    "The brief has changed. Review the message again.",
  );
  if (apply) {
    const { brief } = sharedContext(r),
      changes = readChanges(a.changes);

    const { rate, examples } = studioCatalog(r.run);
    const summary = costChange(
      brief,
      changes,
      examples,
      rate,
      project(r.run)?.category ?? "web",
    );
    for (const c of changes) brief[c.field] = c.value;
    write(
      "INSERT INTO briefs VALUES(?,?,?)",
      r.run,
      r.version + 1,
      JSON.stringify(brief),
    );
    write("UPDATE rooms SET version=? WHERE run=?", r.version + 1, r.run);
    write(
      "INSERT INTO cost_entries(run,version,afterMessage,summary) VALUES(?,?,?,?)",
      r.run,
      r.version + 1,
      a.messageId,
      JSON.stringify(summary),
    );
    event(r, role, "cost.estimated", {
      brief_version: r.version + 1,
      request_id: id,
      message_id: a.messageId,
      ...summary,
    });
  }
  write("INSERT INTO review_decisions VALUES(?,?)", id, role);
  write(
    "UPDATE analyses SET status=? WHERE id=?",
    apply ? "applied" : "declined",
    id,
  );
  event(r, role, apply ? "brief.patch_applied" : "brief.patch_declined", {
    request_id: id,
    message_id: a.messageId,
    before: r.version,
    after: r.version + Number(apply),
  });
}
