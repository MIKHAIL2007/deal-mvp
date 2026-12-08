import { reviewCard } from "./browser";
import assert from "node:assert/strict";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import type { Page } from "playwright";
import type { Brief, View } from "../shared/types";
import {
  actualModel,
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
  observed,
  output,
} from "./browser";

const pottery =
  "We need a pottery course landing page. Show the class schedule and a registration form above the fold.";
const notes: Record<string, unknown>[] = [];
function record(entry: Record<string, unknown>) {
  notes.push(entry);
  writeFileSync(
    join(output, "review-observations.json"),
    JSON.stringify(notes, null, 2) + "\n",
  );
}
function snapshot(v: View) {
  return { version: v.version, brief: v.brief };
}
async function inspect(
  c: Page,
  s: Page,
  input: string,
  initial: boolean,
  expected: Brief,
  apply = false,
) {
  const before = await get(c);
  if (initial) await share(c, input);
  else await send(c, input);
  const card = await result(c, input),
    v = await get(c),
    m = v.messages.findLast((m) => m.body === input)!;
  const a = v.analyses.find((a) => a.messageId === m.id)!;
  const pending = snapshot(v),
    studioPending = snapshot(await get(s, "studio"));
  const values = Object.fromEntries(a.changes.map((p) => [p.field, p.value]));
  const observation = {
    run_id: v.run,
    input,
    message_id: m.id,
    request_id: a.id,
    model: a.model,
    mode: a.mode,
    changes: a.changes,
    question: (await get(s, "studio")).analyses.find((item) => item.id === a.id)
      ?.question,
    replies: observed
      .filter((call) => call.messageId === m.id)
      .map((call) => ({
        input: JSON.parse(call.wire).messages[1].content,
        ...call.reply,
      })),
    before: snapshot(before),
    pending,
    studioPending,
  };
  record(observation);
  assert.equal(a.mode, "live");
  assert.equal(a.model, actualModel);
  assert.ok(observed.some((o) => o.messageId === m.id));
  assert.deepEqual(values, expected);
  assert.deepEqual(pending.brief, before.brief);
  assert.deepEqual(pending, studioPending);
  for (const p of a.changes) assert.ok(input.includes(p.quote));
  if (apply) {
    await reviewCard(card);
    for (const [key, value] of Object.entries(expected)) {
      await isText(brief(c, key as keyof Brief), value);
      await isText(brief(s, key as keyof Brief), value);
    }
    const client = snapshot(await get(c)),
      studio = snapshot(await get(s, "studio"));
    assert.deepEqual(client, {
      version: pending.version + 1,
      brief: { ...pending.brief, ...expected },
    });
    assert.deepEqual(client, studio);
    record({ run_id: v.run, applied: a.id, client, studio });
  }
  return card;
}
async function twoRoles() {
  const c = await begin();
  return { c, s: await open(url(runOf(c), "studio")) };
}
async function includeSource(s: Page, fragment: string) {
  const line = s
    .locator(".offer-source .source-line")
    .filter({ hasText: fragment });
  await button(line, "Include").click();
}
async function accept(c: Page, s: Page, price: string, scope: string) {
  await s.getByLabel("Price (€)").fill(price);
  await s.getByLabel("Delivery date").fill("2026-12-11");
  await button(s, "Send proposal").click();
  await isText(c.getByTestId("offer").locator(".scope"), scope);
  await button(c, "Accept proposal").click();
  await isText(c.getByTestId("offer"), "Anna accepted version 1");
  for (const page of [c, s]) {
    await page.reload();
    await isText(page.getByTestId("offer"), "Anna accepted version 1");
    assert.equal(
      await page.getByTestId("offer").locator(".scope").innerText(),
      scope,
    );
  }
  const customer = await get(c),
    studio = await get(s, "studio");
  assert.deepEqual(customer.offer, studio.offer);
  assert.equal(customer.stage, "accepted");
  assert.equal(customer.offer?.cents, Number(price.replace(",", ".")) * 100);
  record({
    run_id: customer.run,
    accepted: customer.offer,
    clientVersion: customer.accepted,
    studioVersion: studio.accepted,
  });
}
export async function reviewScenarios() {
  await check("A1", async () => {
    for (const phrase of [
      pottery,
      "Put the programme and a registration button at the top of the page",
      "Put the workshop calendar below the hero and leave space for reviews further down.",
      "List the workshop phone number and opening hours in the header.",
    ]) {
      const { c, s } = await twoRoles();
      const card = await inspect(c, s, phrase, true, {});
      await isText(brief(c, "formats"), "Open");
      if (phrase === pottery) {
        await card.scrollIntoViewIfNeeded();
        await c.screenshot({ path: join(output, "first-screen.png") });
        await inspect(
          c,
          s,
          "Make a layout for smartphones only",
          false,
          { formats: "Mobile layout" },
          true,
        );
        await inspect(
          c,
          s,
          "Add a desktop layout as well",
          false,
          { formats: "Mobile and desktop layouts" },
          true,
        );
      }
    }
  });
  await check("A2", async () => {
    for (const subject of ["ceramics", "exhibition"]) {
      const { c, s } = await twoRoles();
      const editor = s.getByRole("textbox", {
        name: "Scope of work",
        exact: true,
      });
      const original =
        subject === "ceramics"
          ? pottery
          : "We need a page for a linocut exhibition. Include a gallery map and opening hours. Make a desktop layout only.";
      if (subject === "ceramics") {
        await inspect(c, s, original, true, {});
        await inspect(
          c,
          s,
          "Design only. Make a layout for smartphones.",
          false,
          { work: "Design only", formats: "Mobile layout" },
          true,
        );
      } else {
        await inspect(
          c,
          s,
          original,
          true,
          { formats: "Desktop layout" },
          true,
        );
        await inspect(
          c,
          s,
          "We changed our minds. Keep only the smartphone version.",
          false,
          { formats: "Mobile layout" },
          true,
        );
      }
      await offerTab(s);
      const initial = await editor.inputValue();
      if (subject === "exhibition")
        await isText(
          s.locator(".offer-source .basis"),
          "from “Desktop layout” to “Mobile layout”",
        );
      assert.match(initial, /mobile/i);
      assert.doesNotMatch(initial, /desktop|no animation/i);
      const fragments = await s.locator(".source-line span").allTextContents();
      assert.equal(fragments.join(" "), original);
      for (const f of fragments.slice(0, 2)) await includeSource(s, f);
      const assembled = await editor.inputValue();
      const edited =
        assembled +
        "\n" +
        (subject === "ceramics"
          ? "Deliver the design in Figma."
          : "Deliver the layout to the exhibition curator.");
      await editor.fill(edited);
      for (const f of fragments.slice(0, 2)) assert.ok(edited.includes(f));
      assert.doesNotMatch(edited, /desktop|no animation/i);
      record({
        run_id: runOf(c),
        original,
        initialDraft: initial,
        sourceFragments: fragments,
        assembledDraft: assembled,
        edited,
      });
      await accept(c, s, subject === "ceramics" ? "265,50" : "310", edited);
      if (subject === "ceramics")
        await c.screenshot({ path: join(output, "ceramics-accepted.png") });
    }
  });
  await check("A3", async () => {
    const { c, s } = await twoRoles(),
      history = (await get(c)).client!.memories;
    assert.equal(history.length, 2);
    for (const m of history) {
      assert.notEqual(m.studio, "Forma Studio");
      const source = c.locator(".pref").filter({ hasText: m.label });
      await source.getByText("View source", { exact: true }).click();
      assert.ok((await source.innerText()).includes(m.studio));
      assert.ok((await source.innerText()).includes(m.quote));
    }
    const input = "We are planning an open studio page.";
    await inspect(c, s, input, true, {});
    const v = await get(s, "studio");
    const shared = history.find((m) => m.id === "light")!,
      hidden = history.find((m) => m.id === "still")!;
    assert.deepEqual(v.shared, [{ id: shared.id, label: shared.label }]);
    await isText(s.getByTestId("brief"), shared.label);
    const screen = await s.locator("body").innerText(),
      api = JSON.stringify(v);
    const wires = observed
      .filter((o) => o.messageId === v.messages[0].id)
      .map((o) => o.wire);
    for (const secret of [
      hidden.label,
      ...history.flatMap((m) => [m.quote, m.studio, m.project]),
    ]) {
      assert.ok(!screen.includes(secret));
      assert.ok(!api.includes(secret));
      for (const wire of wires) assert.ok(!wire.includes(secret));
    }
    await button(c, "My preference passport").click();
    for (const d of await c.locator(".source summary").all()) await d.click();
    for (const m of history) {
      assert.ok((await c.locator(".body").innerText()).includes(m.quote));
    }
    record({
      run_id: v.run,
      clientSources: history.map((m) => ({
        id: m.id,
        project: m.project,
        studio: m.studio,
      })),
      shared: v.shared,
      privacyChecked: ["studio DOM", "studio API", "Ollama payloads"],
      wireCount: wires.length,
    });
  });
}
