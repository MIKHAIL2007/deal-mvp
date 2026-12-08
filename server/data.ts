import { estimate, costChange } from "./pricing";
import type { CostChange } from "../shared/types";
import {
  project,
  privateProfile,
  passport,
  configureProject,
  seedPassport, passportInput,
} from "./project-store";
import type { ClientId, Project } from "../shared/projects";
import { DatabaseSync } from "node:sqlite";
import { dirname, resolve } from "node:path";
import { mkdirSync } from "node:fs";
import { randomUUID } from "node:crypto";
import { clarification } from "../shared/types";
import type {
  Brief,
  Example,
  Memory,
  Preference,
  Role,
  Stage,
  Terms,
  View,
  Analysis,
  Change,
  Message,
  QuestionSuggestion,
  Offer,
} from "../shared/types";
export const dbPath = resolve(process.env.DEAL_DB || "data/deal.sqlite");
mkdirSync(dirname(dbPath), { recursive: true });
export const db = new DatabaseSync(dbPath);
db.exec(`
PRAGMA journal_mode=WAL;
PRAGMA foreign_keys=ON;
PRAGMA busy_timeout=5000;
CREATE TABLE IF NOT EXISTS rooms(number INTEGER PRIMARY KEY AUTOINCREMENT, run TEXT UNIQUE NOT NULL, order_id TEXT UNIQUE NOT NULL, stage TEXT NOT NULL DEFAULT 'draft', request TEXT NOT NULL DEFAULT '', version INTEGER NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS client_homes(run TEXT PRIMARY KEY REFERENCES rooms(run), owner TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS client_memory(run TEXT PRIMARY KEY REFERENCES rooms(run), payload TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS studio_memory(run TEXT PRIMARY KEY REFERENCES rooms(run), payload TEXT NOT NULL, rate INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS permissions(run TEXT REFERENCES rooms(run), id TEXT, label TEXT NOT NULL, PRIMARY KEY(run,id));
CREATE TABLE IF NOT EXISTS briefs(run TEXT REFERENCES rooms(run), version INTEGER, fields TEXT NOT NULL, PRIMARY KEY(run,version));
CREATE TABLE IF NOT EXISTS messages(id TEXT PRIMARY KEY, run TEXT NOT NULL REFERENCES rooms(run), role TEXT NOT NULL, body TEXT NOT NULL, time TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS analyses(id TEXT PRIMARY KEY, run TEXT NOT NULL REFERENCES rooms(run), messageId TEXT NOT NULL REFERENCES messages(id), base INTEGER NOT NULL, mode TEXT NOT NULL, status TEXT NOT NULL, changes TEXT NOT NULL DEFAULT '[]', question TEXT NOT NULL DEFAULT '', error TEXT NOT NULL DEFAULT '', model TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS drafts(run TEXT PRIMARY KEY REFERENCES rooms(run), base INTEGER NOT NULL, revision INTEGER NOT NULL, terms TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS offers(run TEXT REFERENCES rooms(run), version INTEGER, briefVersion INTEGER NOT NULL, scope TEXT NOT NULL, cents INTEGER NOT NULL, due TEXT NOT NULL, PRIMARY KEY(run,version));
CREATE TABLE IF NOT EXISTS acceptances(run TEXT PRIMARY KEY, version INTEGER NOT NULL, FOREIGN KEY(run,version) REFERENCES offers(run,version));
CREATE TABLE IF NOT EXISTS events(seq INTEGER PRIMARY KEY, time TEXT NOT NULL, run_id TEXT NOT NULL REFERENCES rooms(run), order_id TEXT NOT NULL, role TEXT NOT NULL, action TEXT NOT NULL, result TEXT NOT NULL, detail TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS cost_entries(run TEXT REFERENCES rooms(run),version INTEGER NOT NULL,afterMessage TEXT NOT NULL REFERENCES messages(id),summary TEXT NOT NULL,PRIMARY KEY(run,version));
CREATE TABLE IF NOT EXISTS projects(run TEXT PRIMARY KEY REFERENCES rooms(run), workspace TEXT NOT NULL,clientId TEXT NOT NULL,setting TEXT NOT NULL,category TEXT NOT NULL,studioId TEXT NOT NULL,description TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS passport_scopes(workspace TEXT,owner TEXT,setting TEXT,category TEXT,PRIMARY KEY(workspace,owner,setting,category));
CREATE TABLE IF NOT EXISTS passport(workspace TEXT,owner TEXT,setting TEXT,category TEXT,id TEXT,label TEXT NOT NULL,project TEXT NOT NULL,studio TEXT NOT NULL,quote TEXT NOT NULL,PRIMARY KEY(workspace,owner,setting,category,id));
CREATE TABLE IF NOT EXISTS intake(run TEXT PRIMARY KEY REFERENCES rooms(run),token TEXT NOT NULL,kind TEXT NOT NULL,source TEXT NOT NULL,body TEXT NOT NULL,status TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS passport_material(run TEXT REFERENCES rooms(run),token TEXT PRIMARY KEY,kind TEXT NOT NULL,source TEXT NOT NULL,body TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS feedback_capture(messageId TEXT PRIMARY KEY REFERENCES messages(id));
CREATE TABLE IF NOT EXISTS analysis_intents(analysisId TEXT PRIMARY KEY REFERENCES analyses(id),intent TEXT NOT NULL,answer TEXT);
CREATE TABLE IF NOT EXISTS assistant_questions(analysisId TEXT PRIMARY KEY REFERENCES analyses(id), prompt TEXT NOT NULL, candidates TEXT NOT NULL, resolvedBy TEXT REFERENCES messages(id));
CREATE TABLE IF NOT EXISTS assistant_replies(messageId TEXT PRIMARY KEY REFERENCES messages(id), questionId TEXT NOT NULL REFERENCES assistant_questions(analysisId));
CREATE TABLE IF NOT EXISTS review_decisions(analysisId TEXT PRIMARY KEY REFERENCES analyses(id), role TEXT NOT NULL);
CREATE INDEX IF NOT EXISTS events_run ON events(run_id,seq);
`);
// 009 recorded the starter only as a studio message with its original text.
atomic(() => {
  if (one<{ user_version: number }>("PRAGMA user_version")!.user_version >= 1)
    return;
  db.exec(`CREATE TABLE sent_questions(
    run TEXT NOT NULL REFERENCES rooms(run), source TEXT NOT NULL,
    messageId TEXT NOT NULL REFERENCES messages(id), PRIMARY KEY(run,source)
  );
  CREATE INDEX sent_questions_message ON sent_questions(messageId);`);
  write(
    `INSERT OR IGNORE INTO sent_questions(run,source,messageId)
    SELECT run,'initial',id FROM messages WHERE role='studio' AND body=? ORDER BY rowid`,
    "Нужна ли вёрстка? Для каких экранов подготовить макеты?",
  );
  db.exec("PRAGMA user_version=1");
});
type Param = string | number | null;
export function one<T>(sql: string, ...p: Param[]): T | undefined {
  return db.prepare(sql).get(...p) as T | undefined;
}
export function rows<T>(sql: string, ...p: Param[]): T[] {
  return db.prepare(sql).all(...p) as T[];
}
export function write(sql: string, ...p: Param[]) {
  return db.prepare(sql).run(...p);
}
export function atomic<T>(fn: () => T): T {
  db.exec("BEGIN IMMEDIATE");
  try {
    const result = fn();
    db.exec("COMMIT");
    return result;
  } catch (e) {
    db.exec("ROLLBACK");
    throw e;
  }
}
export class Problem extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}
export function need(
  condition: unknown,
  status: number,
  message: string,
): asserts condition {
  if (!condition) throw new Problem(status, message);
}
export const uid = randomUUID;
export const now = () => new Date().toISOString();
export interface Room {
  number: number;
  run: string;
  order_id: string;
  stage: Stage;
  request: string;
  version: number;
}
export function room(run: string) {
  const r = one<Room>("SELECT * FROM rooms WHERE run=?", run);
  need(r, 404, "Order not found");
  return r;
}
export function event(
  r: Room,
  role: Role | "system",
  action: string,
  detail: Record<string, unknown> = {},
  result = "ok",
) {
  write(
    "INSERT INTO events(time,run_id,order_id,role,action,result,detail) VALUES(?,?,?,?,?,?,?)",
    now(),
    r.run,
    r.order_id,
    role,
    action,
    result,
    JSON.stringify(detail),
  );
}
const memories: Memory[] = [
  {
    id: "light",
    label: "I usually prefer a light background",
    project: "Lectures on Light",
    studio: "Pixel Bureau",
    quote:
      "The course materials are easier to read on a light background. Let’s keep it.",
  },
  {
    id: "still",
    label: "No animation",
    project: "Atlas of Sound",
    studio: "Line Workshop",
    quote: "Keep the pages calm. Please remove the scroll animation.",
  },
];
function seedHomePassport(workspace: string, clientId: ClientId) {
  if (clientId === "anna") seedPassport({ workspace, clientId, setting: "personal", category: "web" }, memories);
  if (clientId === "leo") seedPassport({ workspace, clientId, setting: "corporate", category: "video" }, memories);
}
// Keep existing order intake when adding separate service/context sections at home.
atomic(() => {
  if (one<{ user_version: number }>("PRAGMA user_version")!.user_version >= 2) return;
  db.exec(`ALTER TABLE intake RENAME TO old_intake;
    CREATE TABLE intake(run TEXT REFERENCES rooms(run),token TEXT NOT NULL,kind TEXT NOT NULL,source TEXT NOT NULL,
      body TEXT NOT NULL,status TEXT NOT NULL,setting TEXT NOT NULL,category TEXT NOT NULL,PRIMARY KEY(run,setting,category));
    INSERT INTO intake(run,token,kind,source,body,status,setting,category)
      SELECT i.run,i.token,i.kind,i.source,i.body,i.status,p.setting,p.category
      FROM old_intake i JOIN projects p ON p.run=i.run;
    DROP TABLE old_intake;
    PRAGMA user_version=2;`);
  for (const home of rows<{ run: string; owner: ClientId }>("SELECT run,owner FROM client_homes"))
    seedHomePassport(home.run, home.owner);
});
const examples: Example[] = [
  {
    title: "Typography course",
    work: "Design only",
    formats: "Mobile and desktop layouts",
    hours: 4,
    note: "Two layouts using the supplied page structure.",
  },
  {
    title: "Contour School",
    work: "Design only",
    formats: "Mobile and desktop layouts",
    hours: 6,
    note: "Two layouts with a custom hero composition.",
  },
  {
    title: "Rhythm Workshop",
    work: "Design only",
    formats: "Mobile layout",
    hours: 3,
    note: "One mobile layout.",
  },
];
export function homeOwner(run: string) {
  return one<{ owner: ClientId }>("SELECT owner FROM client_homes WHERE run=?", run)?.owner;
}
export function createRoom(parent?: string, config?: Project, owner?: ClientId) {
  return atomic(() => {
    const run = uid();
    write("INSERT INTO rooms(run,order_id) VALUES(?,?)", run, uid());
    write(
      "INSERT INTO client_memory VALUES(?,?)",
      run,
      JSON.stringify(config || owner ? [] : memories),
    );
    write(
      "INSERT INTO studio_memory VALUES(?,?,?)",
      run,
      JSON.stringify(examples),
      5000,
    );
    write("INSERT INTO briefs VALUES(?,0,?)", run, "{}");
    if (owner) {
      write("INSERT INTO client_homes VALUES(?,?)", run, owner);
      seedHomePassport(run, owner);
    }
    if (parent && config) configureProject(run, parent, config, memories);
    event(
      room(run),
      "system",
      "session.created",
      config ? { category: config.category, studio: config.studioId } : {},
    );
    return run;
  });
}
// Older SQLite snapshots store Russian enum labels. Decode only structured
// values; the original message, evidence quote and proposal stay verbatim.
const legacyValues = new Map(
  Object.entries({
    Тёмная: "Dark",
    Светлая: "Light",
    "Только дизайн": "Design only",
    "Только вёрстка": "Implementation only",
    "Дизайн и вёрстка": "Design and implementation",
    Телефон: "Mobile layout",
    Компьютер: "Desktop layout",
    "Телефон и компьютер": "Mobile and desktop layouts",
    "Без анимации": "No animation",
    "С анимацией": "Include animation",
  }),
);
const fieldValue = (value: string) => legacyValues.get(value) ?? value;
function readBrief(json: string): Brief {
  const values: Brief = JSON.parse(json);
  return Object.fromEntries(
    Object.entries(values).map(([field, value]) => [field, fieldValue(value)]),
  );
}
export function readChanges(json: string): Change[] {
  const changes: Change[] = JSON.parse(json);
  return changes.map((c) => ({ ...c, value: fieldValue(c.value) }));
}
export function sharedContext(r: Room) {
  const brief = readBrief(
    one<{ fields: string }>(
      "SELECT fields FROM briefs WHERE run=? AND version=?",
      r.run,
      r.version,
    )!.fields,
  );
  const shared = rows<Preference>(
    "SELECT id,label FROM permissions WHERE run=? ORDER BY rowid",
    r.run,
  );
  return { brief, shared };
}
export function clientMemory(run: string): Memory[] {
  const p = project(run);
  if (p) return passport(p);
  return JSON.parse(
    one<{ payload: string }>(
      "SELECT payload FROM client_memory WHERE run=?",
      run,
    )!.payload,
  );
}
export { estimate } from "./pricing";
export function studioCatalog(run: string) {
  const store = one<{ payload: string; rate: number }>(
    "SELECT payload,rate FROM studio_memory WHERE run=?",
    run,
  )!;
  const stored: Example[] = JSON.parse(store.payload);
  return {
    rate: store.rate,
    examples: stored.map((e) => ({
      ...e,
      work: fieldValue(e.work),
      formats: fieldValue(e.formats),
    })),
  };
}
export function roleView(run: string, role: Role): View {
  const r = room(run),
    { brief, shared } = sharedContext(r);
  const view: View = {
    run,
    order: r.order_id,
    number: r.number,
    role,
    stage: r.stage,
    request: r.request,
    version: r.version,
    brief,
    shared,
    messages: rows<Message>(
      "SELECT id,role,body,time FROM messages WHERE run=? ORDER BY rowid",
      run,
    ),
    analyses: rows<
      Omit<Analysis, "changes"> & { changes: string; baseFields: string }
    >(
      `SELECT a.id,a.messageId,a.base,a.mode,a.status,a.changes,a.question,a.error,a.model,
       intent.intent,intent.answer AS replyOutcome,m.role AS requester,d.role AS decidedBy,q.prompt AS prompt,q.resolvedBy AS resolvedBy,
       b.fields AS baseFields,reply.questionId AS replyTo FROM analyses a JOIN messages m ON m.id=a.messageId
       JOIN briefs b ON b.run=a.run AND b.version=a.base LEFT JOIN analysis_intents intent ON intent.analysisId=a.id LEFT JOIN review_decisions d ON d.analysisId=a.id LEFT JOIN assistant_questions q ON q.analysisId=a.id
       LEFT JOIN assistant_replies reply ON reply.messageId=m.id WHERE a.run=? ORDER BY a.rowid`,
      run,
    ).map(({ baseFields, ...a }) => ({
      ...a,
      previous: readBrief(baseFields),
      question: role === "studio" ? a.question : "",
      changes: readChanges(a.changes),
    })),
    offer:
      one<Offer>(
        "SELECT version,briefVersion,scope,cents,due FROM offers WHERE run=? ORDER BY version DESC LIMIT 1",
        run,
      ) ?? null,
    accepted:
      one<{ version: number }>(
        "SELECT version FROM acceptances WHERE run=?",
        run,
      )?.version ?? null,
  };
  if (view.accepted && view.offer)
    view.acceptedBrief = readBrief(
      one<{ fields: string }>(
        "SELECT fields FROM briefs WHERE run=? AND version=?",
        run,
        view.offer.briefVersion,
      )!.fields,
    );
  const p = project(run);
  const category = p?.category ?? "web";
  const { rate, examples } = studioCatalog(run);
  for (const a of view.analyses) {
    if (a.status === "suggested" && a.base === r.version && a.changes.length)
      a.preview = costChange(brief, a.changes, examples, rate, category);
  }
  view.costs = rows<{ version: number; afterMessage: string; summary: string }>(
    "SELECT version,afterMessage,summary FROM cost_entries WHERE run=? ORDER BY version",
    run,
  ).map(({ summary, ...row }) => ({
    ...row,
    ...(JSON.parse(summary) as CostChange),
  }));
  if (p)
    view.participants = {
      clientId: p.clientId,
      studioId: p.studioId,
      category: p.category,
    };
  if (role === "client") {
    const owner = homeOwner(run);
    view.client = {
      homeOwner: owner,
      ...(p && homeOwner(p.workspace) ? { passportHome: p.workspace } : {}),
      ...(owner ? {
        hasProjects: Boolean(one("SELECT 1 FROM projects WHERE workspace=? LIMIT 1", run)),
        sections: (["personal", "corporate"] as const).flatMap(setting =>
          (["web", "video"] as const).map(category => ({
            setting, category, input: passportInput(run, { setting, category }),
            memories: passport({ workspace: run, clientId: owner, setting, category }),
          }))),
      } : {}),
      memories: clientMemory(run),
      ...(p ? privateProfile(run) : {}),
    };
  } else {
    const draft = one<{ base: number; revision: number; terms: string }>(
      "SELECT * FROM drafts WHERE run=?",
      run,
    );
    const sent = new Set(
      rows<{ source: string }>(
        "SELECT source FROM sent_questions WHERE run=?",
        run,
      ).map((q) => q.source),
    );
    const questions: QuestionSuggestion[] = [];
    if (r.stage === "shared" || r.stage === "sent") {
      if (!sent.has("initial")) {
        if (category === "video" && (!brief.duration || !brief.captions))
          questions.push({
            source: "initial",
            text: "How long should the final edit be, and do you need captions?",
          });
        if (category === "web" && (!brief.work || !brief.formats))
          questions.push({ source: "initial", text: clarification });
      }
      const latest = new Map(view.analyses.map((a) => [a.messageId, a]));
      for (const a of latest.values()) {
        if (a.question && a.mode === "live" && !sent.has(a.messageId))
          questions.push({
            source: a.messageId,
            analysisId: a.id,
            text: a.question,
          });
      }
    }
    view.studio = {
      questions,
      examples,
      rate,
      ...estimate(brief, examples, rate, category),
      draft:
        draft?.base === r.version ? (JSON.parse(draft.terms) as Terms) : null,
      draftRevision: draft?.revision ?? 0,
    };
  }
  return view;
}
export function addMessage(r: Room, role: Role, body: string) {
  const id = uid();
  write("INSERT INTO messages VALUES(?,?,?,?,?)", id, r.run, role, body, now());
  event(r, role, "message.added", { message_id: id, brief_version: r.version });
  return id;
}
export function share(r: Room, role: Role, request: string, ids: string[]) {
  need(role === "client", 403, "Only the client can share the brief");
  need(!homeOwner(r.run), 409, "Choose a project and a studio first");
  need(r.stage === "draft", 409, "The brief has already been shared");
  const history = clientMemory(r.run);
  for (const id of new Set(ids)) {
    const m = history.find((m) => m.id === id);
    need(m, 400, "Unknown preference");
    write("INSERT INTO permissions VALUES(?,?,?)", r.run, id, m.label);
  }
  write(
    "UPDATE rooms SET stage='shared',request=?,version=1 WHERE run=?",
    request,
    r.run,
  );
  write("INSERT INTO briefs VALUES(?,1,'{}')", r.run);
  event(r, role, "brief.shared", { before: 0, after: 1, source_ids: ids });
  return addMessage(room(r.run), role, request);
}
