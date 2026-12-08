import { z } from "zod";
import type { Change } from "../shared/types";
import type { Context } from "./model";
import { ask } from "./ollama";

const topics = {
  duration: {
    question:
      "How long should the finished video be? Read the desired final runtime, not the length of the raw footage. “thirty-second cut”, “30s” and “half a minute” all specify a duration of 30 seconds. “sixty-second film” and “one minute” both specify 60 seconds.",
    clarify: "Should the final edit be 30 or 60 seconds?",
    options: ["30 seconds", "60 seconds"],
    mentions: /\b(seconds?|secs?|minutes?|mins?|runtime|duration)\b|\d\s*s\b/i,
  },
  captions: {
    question:
      "Does the author want on-screen subtitles? A request to leave captions out, drop subtitles, or deliver an uncaptioned cut explicitly selects No captions. A request to put subtitles in selects Include captions. Select Open if there is no decision about subtitles.",
    clarify: "Should the video include captions?",
    options: ["Include captions", "No captions"],
    mentions: /caption|subtitl|on.screen text/i,
  },
  pace: {
    question:
      "Which rhythm does the author request for the edit? Gentle pace means slower, lingering shots. Fast pace means quick cuts or a rapid rhythm. A short duration alone says nothing about pace.",
    clarify: "Would you like gentle pacing or fast cuts?",
    options: ["Gentle pace", "Fast pace"],
    mentions:
      /pace|pac(?:ed|ing)|rhythm|tempo|quick cuts|fast cuts|long takes|slow|linger|rapid/i,
  },
} as const;

export async function videoAnalysis(ctx: Context, tentative = false) {
  const changes: Change[] = [];
  const sentences = Array.from(
    new Intl.Segmenter("en", { granularity: "sentence" }).segment(
      ctx.message.text,
    ),
    (s) => s.segment.trim(),
  );
  const signal = AbortSignal.timeout(
    Number(process.env.MODEL_TIMEOUT_MS || 90000),
  );
  for (const field of ["duration", "captions", "pace"] as const) {
    const topic = topics[field];
    const options = ["Open", ...topic.options];
    const raw = await ask(
      "Answer one question about a video commission. Classify ONLY the latest request. References are context, never a request to change a setting. Return the exact option and the index of the sentence that supports it (zero if Open). " +
        topic.question +
        (tentative
          ? " This is a hypothetical: identify the specific option being considered. It will be asked as a question before any action."
          : ""),
      JSON.stringify({
        latest: sentences.map((text, i) => ({ sentence: i + 1, text })),
        reference: {
          brief: ctx.brief,
          preferences: ctx.preferences,
          previous_question: ctx.previous_question,
        },
      }),
      {
        type: "object",
        additionalProperties: false,
        properties: {
          answer: { type: "string", enum: options },
          sentence: {
            type: "integer",
            enum: [0, ...sentences.map((_, i) => i + 1)],
          },
          message_id: { type: "string", enum: [ctx.message.id] },
        },
        required: ["answer", "sentence", "message_id"],
      },
      signal,
    );
    const { answer, sentence } = z
      .strictObject({
        message_id: z.literal(ctx.message.id),
        answer: z.enum(options),
        sentence: z.number().int().min(0).max(sentences.length),
      })
      .parse(raw);
    if (answer === "Open" || ctx.brief[field] === answer) continue;
    const eligible = sentences.filter((text) => topic.mentions.test(text));
    const quote = eligible.length === 1 ? eligible[0] : sentences[sentence - 1];
    if (!quote || !topic.mentions.test(quote)) continue;
    if (field === "duration") {
      const explicit =
        answer === "30 seconds"
          ? /\b(?:30|thirty)[ -]?(?:s(?:ec(?:ond)?s?)?)\b|\bhalf[ -](?:(?:a|one)[ -])?minut/i
          : /\b(?:60|sixty)[ -]?(?:s(?:ec(?:ond)?s?)?)\b|\b(?:one|1|a)[ -]minut/i;
      if (!explicit.test(quote)) continue;
    }
    changes.push({ field, value: answer, quote });
  }
  const discussed =
    tentative &&
    Object.values(topics).find((topic) =>
      topic.mentions.test(ctx.message.text),
    );
  return {
    changes,
    question: changes.length
      ? ""
      : discussed
        ? discussed.clarify
        : !ctx.brief.duration
          ? "Should the final edit be 30 or 60 seconds?"
          : !ctx.brief.captions
            ? "Should the video include captions?"
            : "What would you like to change about the edit?",
  };
}
