import { type Project, type PassportScope, type PassportInput } from "../shared/projects";
import type { Example, Memory } from "../shared/types";
import { one, rows, write, need, uid } from "./data";

const profiles = {
  anna: {
    budget: "€200–450",
    history: ["Lectures on Light", "Atlas of Sound"],
  },
  mira: { history: [] },
  leo: {
    budget: "€300–650",
    history: ["Market interviews", "Spring catalogue"],
  },
};
interface StoredProject extends Project {
  workspace: string;
}
export function project(run: string) {
  return one<StoredProject>("SELECT * FROM projects WHERE run=?", run);
}
export type PassportLocation = PassportScope & Pick<StoredProject, "workspace" | "clientId">;
function passportKey(p: PassportLocation) {
  return [p.workspace, p.clientId, p.setting, p.category] as const;
}
export function passport(p: PassportLocation): Memory[] {
  return rows<Memory>(
    "SELECT id,label,project,studio,quote FROM passport WHERE workspace=? AND owner=? AND setting=? AND category=? ORDER BY rowid",
    ...passportKey(p),
  );
}
export function passportInput(run: string, scope: PassportScope) {
  return one<PassportInput>(
    `SELECT kind,source,body,status,
      (SELECT json_extract(detail,'$.model') FROM events
       WHERE run_id=i.run AND action='passport.started' AND json_extract(detail,'$.request_id')=i.token
       ORDER BY seq DESC LIMIT 1) AS model
      FROM intake i WHERE run=? AND setting=? AND category=?`,
    run, scope.setting, scope.category,
  );
}
export function privateProfile(run: string) {
  const p = project(run)!;
  const { clientId, studioId, setting, category, description } = p;
  const input = passportInput(run, p);
  const history: string[] = [];
  if (setting === "personal" && clientId === "anna" && category === "web")
    history.push(...profiles.anna.history);
  if (setting === "corporate" && clientId === "leo")
    history.push(profiles.leo.history[category === "video" ? 0 : 1]);
  const completed = rows<{ request: string }>(
    `SELECT r.request FROM projects p JOIN rooms r ON r.run=p.run
    WHERE p.workspace=? AND p.clientId=? AND p.setting=? AND p.category=?
      AND r.stage='accepted' AND r.number < (SELECT number FROM rooms WHERE run=?)
    ORDER BY r.number`,
    ...passportKey(p),
    run,
  );
  history.push(...completed.map((r) => r.request));
  const earlierProject = one(
    `SELECT 1 FROM projects p JOIN rooms r ON r.run=p.run
     WHERE p.workspace=? AND p.clientId=? AND p.setting=? AND p.category=?
       AND r.number < (SELECT number FROM rooms WHERE run=?) LIMIT 1`,
    ...passportKey(p),
    run,
  );
  const profile = profiles[clientId];
  return {
    project: { clientId, studioId, category, setting, description },
    ...("budget" in profile ? { budget: profile.budget } : {}),
    returningPassport: Boolean(earlierProject),
    history,
    input,
  };
}
export function addPreference(
  location: string | PassportLocation,
  label: string,
  source: string,
  quote: string,
  studio: string,
  id = uid() as string,
) {
  const p = typeof location === "string" ? project(location)! : location;
  write(
    "INSERT OR IGNORE INTO passport(workspace,owner,setting,category,id,label,project,studio,quote) VALUES(?,?,?,?,?,?,?,?,?)",
    ...passportKey(p),
    id,
    label,
    source,
    studio,
    quote,
  );
}
export function editPreference(location: string | PassportLocation, id: string, label?: string) {
  const p = typeof location === "string" ? project(location)! : location;
  const where =
    " WHERE workspace=? AND owner=? AND setting=? AND category=? AND id=?";
  const args = [...passportKey(p), id];
  const result =
    label === undefined
      ? write("DELETE FROM passport" + where, ...args)
      : write("UPDATE passport SET label=?" + where, label, ...args);
  need(result.changes, 404, "Preference not found in this passport");
}
export function configureProject(
  run: string,
  parent: string,
  p: Project,
  seeds: Memory[],
) {
  const workspace = project(parent)?.workspace ?? parent;
  write(
    "INSERT INTO projects VALUES(?,?,?,?,?,?,?)",
    run,
    workspace,
    p.clientId,
    p.setting,
    p.category,
    p.studioId,
    p.description,
  );
  seedPassport({ ...p, workspace }, seeds);
  if (p.studioId === "forma") return;
  const video = p.category === "video";
  const titles =
    p.studioId === "splice"
      ? ["Glasshouse short", "Night ferry"]
      : video
        ? ["Orchard portrait", "Atelier film"]
        : ["Harbour catalogue", "Field notes"];
  const records: Example[] = titles.map((title, i) => ({
    title,
    work: video ? "Video edit" : "Design only",
    formats: video ? "30 seconds" : "Mobile and desktop layouts",
    hours: (video ? 3 : 4) + (video ? i : 2 * i),
    note: video
      ? "30-second cut and colour pass, without captions."
      : "Responsive layout and typography.",
  }));
  write(
    "UPDATE studio_memory SET payload=?, rate=? WHERE run=?",
    JSON.stringify(records),
    p.studioId === "splice" ? 6000 : 8000,
    run,
  );
}

export function seedPassport(p: PassportLocation, seeds: Memory[]) {
  // Seed each scoped passport once. A deleted entry must stay deleted.
  const key = passportKey(p);
  if (
    write("INSERT OR IGNORE INTO passport_scopes VALUES(?,?,?,?)", ...key)
      .changes
  ) {
    if (
      p.clientId === "anna" &&
      p.setting === "personal" &&
      p.category === "web"
    )
      for (const m of seeds)
        addPreference(p, m.label, m.project, m.quote, m.studio, m.id);
    if (
      p.clientId === "leo" &&
      p.setting === "corporate" &&
      p.category === "video"
    )
      addPreference(
        p,
        "Keep interviews conversational",
        "Market interviews",
        "Our interviews always need room to breathe.",
        "Copper Reel",
      );
  }
}
