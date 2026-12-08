import { z } from "zod";
import { ask } from "./ollama";
import type { Change, Field } from "../shared/types";
import type { Context } from "./model";

async function classify<T extends string>(
  ctx: Context,
  instruction: string,
  choices: readonly T[],
  reference?: object,
) {
  const format = {
    type: "object",
    additionalProperties: false,
    properties: {
      message_id: { type: "string", enum: [ctx.message.id] },
      answer: { type: "string", enum: choices },
    },
    required: ["message_id", "answer"],
  };
  const raw = await ask(
    instruction,
    JSON.stringify({
      current_brief: ctx.brief,
      ...reference,
      latest_message: ctx.message.text,
    }),
    format,
    AbortSignal.timeout(Number(process.env.MODEL_TIMEOUT_MS || 90000)),
  );
  return z
    .strictObject({
      message_id: z.literal(ctx.message.id),
      answer: z.enum(choices),
    })
    .parse(raw).answer;
}

export async function requestIntent(ctx: Context, video: boolean) {
  if (
    !video &&
    !/[?？]|\b(?:maybe|perhaps|might|wondering|considering|thinking about|how much|would it|unsure|usually|normally|typically|cost|price|quote|budget)\b/i.test(
      ctx.message.text,
    )
  )
    return "instruction";
  return classify(
    ctx,
    "Identify the speaker's communicative intent in this order. instruction: actually asking the other party to do work, including polite requests ('Would you please ...?'). tentative: considering a specific change but seeking confirmation before committing ('Maybe we should ...?'). information: asking a price, feasibility, or an ordinary question, without commissioning work. reference: describing a usual preference without a decision for this order. A reference followed by an explicit choice for this order is an instruction.",
    ["instruction", "tentative", "information", "reference"] as const,
  );
}

// A yes/no reading must refer to the proposed decision. Factual updates such
// as an event date have neither an answer particle nor a commission to ground.
const replyTopics: Record<Field, RegExp> = {
  captions: /caption|subtitl/i,
  duration: /duration|runtime|seconds?|minutes?/i,
  pace: /pace|rhythm|cuts|tempo/i,
  theme: /theme|palette|background/i,
  motion: /animat|motion|transitions?/i,
  formats: /layouts?|mobile|desktop|phones?/i,
  work: /design|implement|build|code|html/i,
};
const postpones =
  /decid|unsure|not sure|not yet|later|tomorrow|think|hold off|wait|undecided/i;

export function openAnswer(prompt: string, text: string, changes: Change[]) {
  const subjects = (Object.keys(replyTopics) as Field[]).filter((field) =>
    replyTopics[field].test(prompt),
  );
  if (changes.some((c) => !subjects.length || subjects.includes(c.field)))
    return "choice";
  return postpones.test(text) ? "deferred" : "unrelated";
}
export async function replyIntent(
  ctx: Context,
  question: string,
  candidates: Change[],
) {
  const body = ctx.message.text;
  const decision = await classify(
    ctx,
    "Classify the relationship of the latest message to the referenced proposal. yes means explicitly proceed with that proposal. no means explicitly reject that proposal. deferred means a decision about it will be made later. unrelated means the message does not answer the question. A date for an event does not answer a question about editing. Do not equate missing agreement with rejection.",
    ["yes", "no", "deferred", "unrelated"] as const,
    { question },
  );
  const shortAnswer =
    /^(?:yes|yep|absolutely|sure|agreed|please do|go ahead|let.s do it|that works|no|nope|no thanks|not this time)[.!\s]*$/i.test(
      body.trim(),
    );
  const refersToChange =
    candidates.some((c) => replyTopics[c.field].test(body)) ||
    /\b(?:add|include|use|leave|drop|skip|keep|do|want|approve|need|prefer)\s+(?:(?:just|only)\s+)?(?:it|them|that|those|this|so)\b|\bgo ahead\b/i.test(
      body,
    );
  const supported =
    decision === "yes" || decision === "no"
      ? shortAnswer || refersToChange
      : decision === "deferred"
        ? postpones.test(body)
        : true;
  return {
    raw: decision,
    answer: supported ? decision : ("unrelated" as const),
  };
}
