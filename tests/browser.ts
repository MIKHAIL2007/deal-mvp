import { chromium, type Locator, type Page } from "playwright";
import { createServer } from "node:http";
import { spawn } from "node:child_process";
import { createServer as socketServer, type AddressInfo } from "node:net";
import { DatabaseSync } from "node:sqlite";
import { mkdirSync, writeFileSync, existsSync } from "node:fs";
import { resolve, join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import assert from "node:assert/strict";
import { modelName as actualModel } from "../server/model-config";
import { initialRequest, type View, type Field } from "../shared/types";
const cases = process.argv.slice(2);
const output = resolve(
  process.env.EVIDENCE_DIR ||
    "data/checks/" + new Date().toISOString().replaceAll(":", "-"),
);
mkdirSync(output, { recursive: true });
const dbPath = resolve(process.env.DEAL_E2E_DB || join(output, "deal.sqlite"));

let fault = false;
interface ObservedCall {
  messageId: string;
  wire: string;
  reply?: { model: string; content: string };
  loadMs?: number;
}
const observed: ObservedCall[] = [];
const upstream = (process.env.OLLAMA_URL || "http://127.0.0.1:11434").replace(
  /\/$/,
  "",
);
const proxy = createServer(async (req, res) => {
  try {
    let wire = "";
    for await (const chunk of req) wire += chunk;
    const input = JSON.parse(wire),
      messageId = input.format.properties.message_id.enum[0];
    const call: ObservedCall = { messageId, wire };
    observed.push(call);
    if (fault) {
      res.writeHead(503);
      res.end();
      return;
    }
    const result = await fetch(upstream + "/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: wire,
    });
    const body = await result.text();
    if (result.ok) {
      const reply = JSON.parse(body);
      call.reply = { model: reply.model, content: reply.message.content };
      call.loadMs = reply.load_duration / 1e6;
    }
    res.writeHead(result.status, { "Content-Type": "application/json" });
    res.end(body);
  } catch {
    res.writeHead(502);
    res.end();
  }
});
async function port() {
  const s = socketServer();
  await new Promise<void>((ok) => s.listen(0, "127.0.0.1", ok));
  const n = (s.address() as AddressInfo).port;
  await new Promise<void>((ok) => s.close(() => ok()));
  return n;
}
const browser = await chromium.launch(
  process.env.CHROME_PATH
    ? { executablePath: process.env.CHROME_PATH }
    : existsSync("/Applications/Google Chrome.app")
      ? { channel: "chrome" }
      : {},
);
await new Promise<void>((ok) => proxy.listen(0, "127.0.0.1", ok));
const appPort = await port(),
  origin = "http://127.0.0.1:" + appPort;
const startApp = () =>
  spawn(
    process.execPath,
    ["--import", "tsx", "server/main.ts", "--production"],
    {
      env: {
        ...process.env,
        PORT: String(appPort),
        DEAL_DB: dbPath,
        OLLAMA_URL: "http://127.0.0.1:" + (proxy.address() as AddressInfo).port,
      },
      stdio: ["ignore", "inherit", "inherit"],
    },
  );
let app = startApp();
export async function restartApp() {
  const stopped = new Promise<void>((resolve) =>
    app.once("exit", () => resolve()),
  );
  app.kill();
  await stopped;
  app = startApp();
  await ready();
}
const context = await browser.newContext({
  viewport: { width: 1440, height: 940 },
  locale: "en-GB",
});
const errors: string[] = [];
context.on("page", (p) => p.on("pageerror", (e) => errors.push(e.message)));
const runOf = (p: Page) => new URL(p.url()).searchParams.get("run")!;
const url = (run: string, role = "client", present = false) =>
  origin +
  "/?" +
  new URLSearchParams({ run, role, ...(present ? { mode: "present" } : {}) });
const open = async (target: string) => {
  const p = await context.newPage();
  await p.goto(target);
  return p;
};
const button = (root: Page | Locator, name: string) =>
  root.getByRole("button", { name, exact: true }).filter({ visible: true });
const get = async (p: Page, role = "client"): Promise<View> =>
  (await p.request.get(origin + "/api/runs/" + runOf(p) + "/" + role)).json();
const brief = (root: Page | Locator, field: Field) =>
  root.locator("[data-testid=brief] [data-field=" + field + "] strong");
export async function visibleBrief(
  page: Page,
  role: "client" | "studio",
  field: Field,
) {
  const view = await get(page, role);
  await page
    .getByTestId("brief")
    .getByText("v" + view.version, { exact: true })
    .waitFor();
  const displayed = await brief(page, field).innerText();
  assert.equal(displayed, view.brief[field] ?? "Open");
  return { version: view.version, brief: view.brief, displayed };
}
async function isText(loc: Locator, s: string) {
  await loc.filter({ hasText: s }).first().waitFor({ timeout: 15000 });
  assert.ok((await loc.first().innerText()).includes(s));
}
const catalog: Record<string, string[]> = {};
let current = "";
async function begin(present = false) {
  // These scenarios exercise existing order links with the original Anna demo data.
  const response = await context.request.post(origin + "/api/runs", { data: {} });
  assert.equal(response.status(), 201);
  const { run } = await response.json() as { run: string };
  const c = await open(url(run, "client", present));
  await button(c, "Share brief").waitFor();
  (catalog[current] ??= []).push(run);
  console.log(current, run);
  return c;
}
async function share(
  c: Page | Locator,
  request = initialRequest,
  hidden = "No animation",
) {
  await c.getByLabel("What do you need from the studio?").fill(request);
  await c.getByRole("checkbox", { name: hidden }).uncheck();
  await button(c, "Share brief").click();
}
async function result(
  root: Page | Locator,
  msg: string,
  status = "suggested",
  attempt = 1,
) {
  const row = root.locator("article").filter({ hasText: msg }).last();
  const target = row.getByTestId("analysis").nth(attempt - 1);
  await target.waitFor({ timeout: 15000 });
  if (status === "suggested") {
    await target
      .locator('xpath=self::*[@data-status!="running"]')
      .waitFor({ timeout: 105000 });
    assert.equal(
      await target.getAttribute("data-status"),
      status,
      await target.innerText(),
    );
  } else {
    await target
      .locator('xpath=self::*[@data-status="' + status + '"]')
      .waitFor({ timeout: 105000 });
  }
  return target;
}
async function reviewerCard(card: Locator) {
  const page = card.page(),
    run = runOf(page);
  const reviewer = await card.getAttribute("data-reviewer");
  const id = await card.getAttribute("data-analysis-id");
  assert.ok(reviewer && id);
  const selector =
    '[data-role="' + reviewer + '"] [data-analysis-id="' + id + '"]';
  // Reuse a visible counterpart, including the other presentation pane.
  const candidates = [
    page,
    ...context.pages().filter((p) => p !== page && runOf(p) === run),
  ];
  let recipient = candidates.find(
    (p) =>
      new URL(p.url()).searchParams.get("role") === reviewer &&
      !new URL(p.url()).searchParams.has("mode"),
  );
  if (await page.locator(selector).isVisible()) recipient = page;
  recipient ??= await open(url(run, reviewer));
  const result = recipient.locator(selector);
  await result.locator('xpath=self::*[@data-status!="running"]').waitFor();
  return result;
}
export async function reviewCard(card: Locator, action = "Approve change") {
  await button(await reviewerCard(card), action).click();
}
export async function expectNoApproval(card: Locator) {
  assert.equal(
    await button(await reviewerCard(card), "Approve change").count(),
    0,
  );
}
async function send(root: Page | Locator, msg: string) {
  await root.getByRole("textbox", { name: "Message", exact: true }).fill(msg);
  await button(root, "Send message").click();
}
async function offerTab(root: Page | Locator) {
  await button(root, "Proposal").click();
}
async function editAndSend(
  root: Page | Locator,
  price: string,
  scope?: string,
) {
  await offerTab(root);
  if (scope)
    await root
      .getByRole("textbox", { name: "Scope of work", exact: true })
      .fill(scope);
  await root.getByLabel("Price (€)").fill(price);
  await root.getByLabel("Delivery date").fill("2026-12-11");
  await button(root, "Send proposal").click();
  await root.getByTestId("offer").waitFor();
}
async function stateField(c: Page, field: Field, value?: string) {
  assert.equal((await get(c)).brief[field], value);
}
const suiteEvidence: Record<string, Record<string, object[]>> = {
  work: {},
  theme: {},
};
async function check(name: string, fn: () => Promise<void>) {
  if (cases.length && !cases.includes(name)) return;
  current = name;
  try {
    const start = observed.length;
    await fn();
    for (const call of observed.slice(start)) {
      assert.equal(JSON.parse(call.wire).model, actualModel);
      if (call.reply) assert.equal(call.reply.model, actualModel);
    }
    assert.deepEqual(errors, []);
    console.log(name, "OK");
  } finally {
    const db = new DatabaseSync(dbPath, { readOnly: true });
    for (const run of catalog[name] || []) {
      const messages = db
        .prepare("SELECT id, body FROM messages WHERE run=? ORDER BY rowid")
        .all(run);
      for (const [field, option] of [
        ["work", "Unspecified"],
        ["theme", "dark"],
      ]) {
        const entries = [];
        for (const message of messages) {
          const replies = observed.filter(
            (call) =>
              call.messageId === message.id &&
              call.reply &&
              JSON.parse(call.wire).format.properties.answer?.enum?.includes(
                option,
              ),
          );
          if (!replies.length) continue;
          const analyses = db
            .prepare(
              "SELECT id, base, mode, status, changes FROM analyses WHERE messageId=? AND mode='live' ORDER BY rowid",
            )
            .all(message.id);
          entries.push({
            message_id: message.id,
            input: message.body,
            replies: replies.map((call) => call.reply),
            analyses: analyses.map(({ changes, ...a }) => ({
              ...a,
              fields: JSON.parse(String(changes)),
            })),
          });
        }
        suiteEvidence[field][run] = entries;
      }
      const events = db
        .prepare("SELECT * FROM events WHERE run_id=? ORDER BY seq")
        .all(run);
      writeFileSync(
        join(output, run + ".jsonl"),
        events
          .map(({ detail, ...e }) =>
            JSON.stringify({ ...e, ...JSON.parse(String(detail)) }),
          )
          .join("\n") + "\n",
      );
    }
    for (const [field, entries] of Object.entries(suiteEvidence)) {
      writeFileSync(
        join(output, `suite-${field}.json`),
        JSON.stringify(entries, null, 2) + "\n",
      );
    }
    db.close();
    writeFileSync(
      join(output, "runs.json"),
      JSON.stringify(catalog, null, 2) + "\n",
    );
    for (const page of context.pages()) await page.close();
  }
}
export function setFault(value: boolean) {
  fault = value;
}
export async function ready() {
  assert.ok(
    existsSync("dist/index.html"),
    "Build the application first with npm run build",
  );
  for (let i = 0; i < 100; i++) {
    if (
      await fetch(origin)
        .then((r) => r.ok)
        .catch(() => false)
    )
      break;
    await delay(100);
  }
}
export async function close() {
  await browser.close();
  app.kill();
  proxy.closeAllConnections();
  proxy.close();
}
export {
  begin,
  check,
  open,
  button,
  get,
  brief,
  isText,
  runOf,
  url,
  share,
  result,
  send,
  offerTab,
  editAndSend,
  stateField,
  catalog,
  dbPath,
  observed,
  output,
  actualModel,
};
