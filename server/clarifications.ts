import { fields, type Change, type Role } from "../shared/types";
import { need, one, readChanges, write, type Room } from "./data";

interface Question {
  id: string;
  prompt: string;
  candidates: string;
  author: Role;
  messageId: string;
  current: number;
}

function question(run: string, id: string) {
  return one<Question>(
    `SELECT a.id,q.prompt,q.candidates,m.role AS author,a.messageId,
    (r.version=a.base AND q.resolvedBy IS NULL AND NOT EXISTS
      (SELECT 1 FROM analyses n WHERE n.messageId=a.messageId AND n.rowid>a.rowid)) AS current
    FROM assistant_questions q JOIN analyses a ON a.id=q.analysisId
    JOIN messages m ON m.id=a.messageId JOIN rooms r ON r.run=a.run
    WHERE a.run=? AND a.id=?`,
    run,
    id,
  );
}

export function linkAnswer(
  r: Room,
  author: Role,
  messageId: string,
  id: string,
) {
  const q = question(r.run, id);
  need(
    q?.current && q.author === author,
    409,
    "This clarification has changed. Check the conversation.",
  );
  write("INSERT INTO assistant_replies VALUES(?,?)", messageId, id);
}

export function linkedQuestion(run: string, messageId: string) {
  const link = one<{ questionId: string }>(
    "SELECT questionId FROM assistant_replies WHERE messageId=?",
    messageId,
  );
  return link && question(run, link.questionId);
}

export function answerChanges(q: Question, messageId: string, answer: string) {
  if (!q.current || answer === "deferred") return [];
  write(
    "UPDATE assistant_questions SET resolvedBy=? WHERE analysisId=?",
    messageId,
    q.id,
  );
  return answer === "yes" ? readChanges(q.candidates) : [];
}

export function askClarification(
  id: string,
  candidates: Change[],
  openQuestion: string,
) {
  const values = candidates.map((c) => fields[c.field].label + " → " + c.value);
  const prompt = !candidates.length
    ? openQuestion || "Which requirement would you like to change?"
    : candidates.length === 1 && candidates[0].value === "Include captions"
      ? "Would you like to add subtitles to this film?"
      : "Would you like to request this change: " + values.join(", ") + "?";
  write(
    "INSERT INTO assistant_questions VALUES(?,?,?,NULL)",
    id,
    prompt,
    JSON.stringify(candidates),
  );
  return prompt;
}
