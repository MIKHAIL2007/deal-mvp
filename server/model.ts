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
  uid,
  write,
  type Room,
} from "./data";
export { modelName };
const keys = Object.keys(fields) as Field[];
const output = z.strictObject({
  message_id: z.string(),
  changes: z
    .array(
      z.strictObject({
        field: z.enum(keys as [Field, ...Field[]]),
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
  Exclude<Field, "formats" | "work">,
  { ask: string; answers: Record<string, string>; clarify: string }
> = {
  theme: {
    ask: themeInstruction,
    answers: { dark: "Тёмная", light: "Светлая" },
    clarify: "Какую тему выбираем для этой страницы — светлую или тёмную?",
  },
  motion: {
    ask: "Does the author explicitly request or reject animation?",
    answers: {
      "no animation": "Без анимации",
      "include animation": "С анимацией",
    },
    clarify: "Добавляем анимацию или оставляем страницу статичной?",
  },
};
const instruction =
  "Read a project update and answer ONE multiple-choice reading comprehension question. Ignore profile defaults when choosing the answer. Select the exact English option. Select unspecified if the author does not mention this topic. If they mention the topic but cannot choose, return undecided.";
const workQuestion =
  "Какие работы включить в заказ: дизайн, вёрстку или оба этапа?";
const deviceInstruction = `Determine the role of ONLY the device marked with [brackets] in this customer's Russian website request. For example, when mockups are ordered for a list of devices, every device in that list is a target display. A device used by readers to open the site is also a target display.
Choose one exact answer:
requested layout — a mockup or a version for viewing the page on this device is wanted;
excluded layout — the client explicitly drops that device version;
page content — the device is shown, depicted or named as part of the content;
undecided — the customer is still choosing the screen;
unspecified — no role established.
Return answer and message_id.`;
const retentionInstruction =
  ' Read the action literally. An instruction to KEEP a layout, including "оставьте только", REQUESTS the device being KEPT. Only explicit removal of the bracketed device (for instance "отменяем", "убираем") means excluded layout.';

async function ask(
  instruction: string,
  prompt: string,
  format: object,
  signal: AbortSignal,
) {
  const url = (process.env.OLLAMA_URL || "http://127.0.0.1:11434").replace(
    /\/$/,
    "",
  );
  const response = await fetch(url + "/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    signal,
    body: JSON.stringify({
      model: modelName,
      stream: false,
      format,
      options: { temperature: 0, seed: 42, num_ctx: 4096, num_predict: 1500 },
      messages: [
        { role: "system", content: instruction },
        { role: "user", content: prompt },
      ],
    }),
  });
  if (!response.ok) throw new Error("provider_unavailable");
  const body = await response.json();
  return JSON.parse(body.message.content) as unknown;
}
async function live(ctx: Context) {
  const signal = AbortSignal.timeout(
    Number(process.env.MODEL_TIMEOUT_MS || 90000),
  );
  const background = {
    brief: ctx.brief,
    preferences: ctx.preferences,
    previous_question: ctx.previous_question,
  };
  const prompt =
    "Background (reference only): " +
    JSON.stringify(background) +
    "\nLATEST statement: «" +
    ctx.message.text +
    "»";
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
  function choose(options: string[], question: string) {
    return classify(
      options,
      instruction,
      prompt +
        "\nQuestion about the LATEST statement: " +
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
        : await choose(options, topic.ask);
    if (decision === "undecided") {
      question ||= topic.clarify;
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
    "Для каких экранов нужны макеты — телефона, компьютера или обоих?";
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
    formats = "Телефон и компьютер";
  } else if (phone === "requested layout" || desktop === "requested layout") {
    const named = phone === "requested layout" ? "Телефон" : "Компьютер";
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
            ? "Телефон и компьютер"
            : named;
    } else formats = named;
  } else if (phone === "excluded layout" || desktop === "excluded layout") {
    if (previous === "Телефон и компьютер" && phone !== desktop)
      formats = phone === "excluded layout" ? "Компьютер" : "Телефон";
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
      "What is the main subject of the latest utterance itself? If it discusses light and dark styling, select color theme. Ignore all profile facts.",
    );
    const clarifications: Record<string, string> = {
      "color theme": topics.theme.clarify,
      services: workQuestion,
      "screen sizes": screenQuestion,
      animation: topics.motion.clarify,
      other: "Какое требование к странице нужно закрепить в общем брифе?",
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
    "Для репетиции используйте учебную реплику",
  );
  return validate(
    {
      message_id: ctx.message.id,
      changes: [
        { field: "work", value: "Только дизайн", quote: "Только дизайн" },
        {
          field: "formats",
          value: "Телефон и компьютер",
          quote: "для телефона и компьютера",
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
  need(m, 404, "Реплика не найдена");
  need(
    !one("SELECT 1 FROM sent_questions WHERE messageId=?", m.id),
    409,
    "Вопрос студии уже отправлен",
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
  if (mode === "fixture")
    need(
      m.body === exampleMessage,
      400,
      "Для репетиции используйте учебную реплику",
    );
  const id = uid(),
    start = Date.now(),
    model = mode === "live" ? modelName : "учебный пример";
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
      const result = mode === "live" ? await live(ctx) : fixture(ctx);
      atomic(() => {
        write(
          "UPDATE analyses SET status='suggested',changes=?,question=? WHERE id=?",
          JSON.stringify(result.changes),
          result.question,
          id,
        );
        event(r, role, "assistant.completed", {
          ...meta,
          duration_ms: Date.now() - start,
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
  need(a, 404, "Правка не найдена");
  if (a.status === (apply ? "applied" : "declined")) return;
  need(a.status === "suggested", 409, "Решение уже сохранено");
  if (apply) {
    need(
      a.base === r.version,
      409,
      "Бриф изменился. Разберите реплику заново.",
    );
    const { brief } = sharedContext(r),
      changes: Change[] = JSON.parse(a.changes);
    need(changes.length, 400, "Нет полей для применения");
    for (const c of changes) brief[c.field] = c.value;
    write(
      "INSERT INTO briefs VALUES(?,?,?)",
      r.run,
      r.version + 1,
      JSON.stringify(brief),
    );
    write("UPDATE rooms SET version=? WHERE run=?", r.version + 1, r.run);
  }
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
