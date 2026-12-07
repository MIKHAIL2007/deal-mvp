import { DatabaseSync } from "node:sqlite";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { resolve, basename } from "node:path";
import { z } from "zod";
const id = z.uuid().safeParse(process.argv[2]);
if (!id.success) {
  console.error("Supply the order UUID: npm run trace -- <run_id>");
  process.exit(1);
}
const path = resolve(process.env.DEAL_DB || "data/deal.sqlite");
if (existsSync(path)) {
  const db = new DatabaseSync(path, { readOnly: true });
  const events = db
    .prepare("SELECT * FROM events WHERE run_id=? ORDER BY seq")
    .all(id.data);
  db.close();
  if (events.length) {
    for (const { detail, ...event } of events)
      console.log(JSON.stringify({ ...event, ...JSON.parse(String(detail)) }));
    process.exit(0);
  }
}
const directory = resolve("evidence");
const archive =
  !process.env.DEAL_DB &&
  existsSync(directory) &&
  readdirSync(directory, { recursive: true, encoding: "utf8" }).find(
    (p) => basename(p) === id.data + ".jsonl",
  );
if (archive) process.stdout.write(readFileSync(resolve(directory, archive)));
else {
  console.error("Order trace not found");
  process.exitCode = 1;
}
