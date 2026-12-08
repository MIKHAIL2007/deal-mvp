import { linkAnswer } from "./clarifications";
import { z } from "zod";
import { exampleMessage, type Role } from "../shared/types";
import {
  addMessage,
  event,
  need,
  rows,
  roleView,
  share,
  write,
  type Room,
} from "./data";
import { decide, startAnalysis } from "./model";
const text = z.string().trim().min(1).max(2000);
const revision = z.number().int().min(0);
const date = z.iso.date();
const termsSchema = z.strictObject({
  scope: text,
  cents: z.number().int().min(1).max(100_000_000_00),
  due: date,
  briefVersion: revision,
  draftRevision: revision,
  offerVersion: revision,
});
export function command(r: Room, role: Role, action: string, input: unknown) {
  if (action === "share") {
    const v = z
      .strictObject({
        request: text,
        ids: z.array(z.string().min(1).max(64)).max(200),
      })
      .parse(input);
    const messageId = share(r, role, v.request, v.ids);
    startAnalysis({ ...r, version: 1 }, role, messageId, "live");
    return { messageId };
  }
  if (action === "accept") {
    need(role === "client", 403, "Only the client can accept a proposal");
    const { version } = z
      .strictObject({ version: revision.positive() })
      .parse(input);
    const current = roleView(r.run, role);
    need(
      current.offer?.version === version,
      409,
      "The studio sent a new version. Review the latest terms.",
    );
    if (current.accepted === version) {
      event(r, role, "proposal.accept_repeated", { version }, "unchanged");
      return { version };
    }
    need(r.stage === "sent", 409, "The proposal has not been sent");
    need(
      current.offer.briefVersion === r.version,
      409,
      "Brief changed. The studio must review and resend the proposal.",
    );
    write("INSERT INTO acceptances VALUES(?,?)", r.run, version);
    write("UPDATE rooms SET stage='accepted' WHERE run=?", r.run);
    event(r, role, "proposal.accepted", {
      version,
      brief_version: current.offer.briefVersion,
      cents: current.offer.cents,
      due: current.offer.due,
    });
    return { version };
  }
  need(
    r.stage === "shared" || r.stage === "sent",
    409,
    r.stage === "accepted"
      ? "The proposal has already been accepted"
      : "Share the brief first",
  );
  if (action === "question") {
    need(
      role === "studio",
      403,
      "Only the studio can send a suggested question",
    );
    const { body, sources } = z
      .strictObject({
        body: z
          .string()
          .max(2000)
          .refine((s) => s.trim().length > 0),
        sources: z.array(z.union([z.literal("initial"), z.uuid()])).nonempty(),
      })
      .parse(input);
    const available = roleView(r.run, role).studio!.questions;
    const ids = [...new Set(sources)];
    if (ids.some((source) => !available.some((q) => q.source === source))) {
      // A retry after a lost response must refer to the same outgoing message.
      const prior = rows<{ source: string; messageId: string; body: string }>(
        `SELECT q.source,q.messageId,m.body FROM sent_questions q JOIN messages m ON m.id=q.messageId
         WHERE q.messageId=(SELECT messageId FROM sent_questions WHERE run=? AND source=?)`,
        r.run,
        ids[0],
      );
      need(
        prior.length === ids.length &&
          prior.every((q) => ids.includes(q.source) && q.body === body),
        409,
        "This question was already sent or updated. Check the conversation.",
      );
      return { messageId: prior[0].messageId };
    }
    const messageId = addMessage(r, role, body);
    for (const source of ids)
      write(
        "INSERT INTO sent_questions(run,source,messageId) VALUES(?,?,?)",
        r.run,
        source,
        messageId,
      );
    event(r, role, "question.sent", {
      message_id: messageId,
      sources: ids,
      brief_version: r.version,
    });
    return { messageId };
  }
  if (action === "message") {
    const v = z
      .strictObject({
        body: text,
        replyTo: z.uuid().optional(),
        mode: z.enum(["live", "fixture"]).default("live"),
      })
      .parse(input);
    need(
      v.mode !== "fixture" || v.body === exampleMessage,
      400,
      "Use the sample message for a practice run",
    );
    const messageId = addMessage(r, role, v.body);
    if (v.replyTo) linkAnswer(r, role, messageId, v.replyTo);
    startAnalysis(r, role, messageId, v.mode);
    return { messageId };
  }
  if (action === "analyze") {
    const { messageId } = z.strictObject({ messageId: z.uuid() }).parse(input);
    return { id: startAnalysis(r, role, messageId, "live") };
  }
  if (action === "apply" || action === "approve" || action === "decline") {
    const { id } = z.strictObject({ id: z.uuid() }).parse(input);
    decide(r, role, id, action !== "decline");
    return {};
  }
  need(action === "draft" || action === "send", 404, "Unknown action");
  need(role === "studio", 403, "Only the studio can prepare a proposal");
  const v = termsSchema.parse(input),
    latest = roleView(r.run, role);
  need(
    v.briefVersion === r.version,
    409,
    "The brief has changed. Open the latest draft.",
  );
  need(
    v.draftRevision === latest.studio!.draftRevision &&
      v.offerVersion === (latest.offer?.version ?? 0),
    409,
    "The terms changed in another tab. Open the latest draft.",
  );
  const terms = { scope: v.scope, cents: v.cents, due: v.due };
  write(
    "INSERT INTO drafts VALUES(?,?,?,?) ON CONFLICT(run) DO UPDATE SET base=excluded.base,revision=excluded.revision,terms=excluded.terms",
    r.run,
    r.version,
    v.draftRevision + 1,
    JSON.stringify(terms),
  );
  if (action === "send") {
    const version = v.offerVersion + 1;
    write(
      "INSERT INTO offers VALUES(?,?,?,?,?,?)",
      r.run,
      version,
      r.version,
      v.scope,
      v.cents,
      v.due,
    );
    write("UPDATE rooms SET stage='sent' WHERE run=?", r.run);
    event(r, role, "proposal.sent", {
      version,
      brief_version: r.version,
      ...terms,
    });
  } else
    event(r, role, "proposal.draft_saved", {
      revision: v.draftRevision + 1,
      brief_version: r.version,
    });
  return {};
}
