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
  "Нужен промолендинг курса керамики. На первом экране обязательно покажите расписание занятий и форму записи";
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
    question: a.question,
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
    await button(card, "Внести в бриф").click();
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
  await button(line, "Включить").click();
}
async function accept(c: Page, s: Page, price: string, scope: string) {
  await s.getByLabel("Цена, €").fill(price);
  await s.getByLabel("Дата сдачи").fill("2026-12-11");
  await button(s, "Отправить предложение").click();
  await isText(c.getByTestId("offer").locator(".scope"), scope);
  await button(c, "Принять предложение").click();
  await isText(c.getByTestId("offer"), "Анна приняла версию 1");
  for (const page of [c, s]) {
    await page.reload();
    await isText(page.getByTestId("offer"), "Анна приняла версию 1");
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
      "В верхней части страницы разместите программу и кнопку регистрации",
      "Сразу под обложкой поставьте календарь мастер-классов, а ниже оставьте место для отзывов.",
      "В шапке укажите номер телефона мастерской и часы приёма звонков.",
    ]) {
      const { c, s } = await twoRoles();
      const card = await inspect(c, s, phrase, true, {});
      await isText(brief(c, "formats"), "Не указано");
      if (phrase === pottery) {
        await card.scrollIntoViewIfNeeded();
        await c.screenshot({ path: join(output, "first-screen.png") });
        await inspect(
          c,
          s,
          "Сделайте макет только для смартфона",
          false,
          { formats: "Телефон" },
          true,
        );
        await inspect(
          c,
          s,
          "Добавьте ещё макет для компьютера",
          false,
          { formats: "Телефон и компьютер" },
          true,
        );
      }
    }
  });
  await check("A2", async () => {
    for (const subject of ["ceramics", "exhibition"]) {
      const { c, s } = await twoRoles();
      const editor = s.getByRole("textbox", {
        name: "Состав работ",
        exact: true,
      });
      const original =
        subject === "ceramics"
          ? pottery
          : "Готовим страницу выставки линогравюры. Покажите карту залов и часы открытия. Нужен макет только для компьютера.";
      if (subject === "ceramics") {
        await inspect(c, s, original, true, {});
        await inspect(
          c,
          s,
          "Только дизайн. Сделайте макет для смартфона.",
          false,
          { work: "Только дизайн", formats: "Телефон" },
          true,
        );
      } else {
        await inspect(c, s, original, true, { formats: "Компьютер" }, true);
        await inspect(
          c,
          s,
          "Передумали. Оставьте только версию для смартфона.",
          false,
          { formats: "Телефон" },
          true,
        );
      }
      await offerTab(s);
      const initial = await editor.inputValue();
      if (subject === "exhibition")
        await isText(
          s.locator(".offer-source .basis"),
          "с «Компьютер» на «Телефон»",
        );
      assert.match(initial, /телефон/i);
      assert.doesNotMatch(initial, /компьютер|Без анимации/i);
      const fragments = await s.locator(".source-line span").allTextContents();
      assert.equal(fragments.join(" "), original);
      for (const f of fragments.slice(0, 2)) await includeSource(s, f);
      const assembled = await editor.inputValue();
      const edited =
        assembled +
        "\n" +
        (subject === "ceramics"
          ? "Передача макета в Figma."
          : "Передача макета куратору выставки.");
      await editor.fill(edited);
      for (const f of fragments.slice(0, 2)) assert.ok(edited.includes(f));
      assert.doesNotMatch(edited, /компьютер|Без анимации/i);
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
      assert.notEqual(m.studio, "Форма");
      const source = c.locator(".pref").filter({ hasText: m.label });
      await source.getByText("Источник", { exact: true }).click();
      assert.ok((await source.innerText()).includes(m.studio));
      assert.ok((await source.innerText()).includes(m.quote));
    }
    const input = "Готовим страницу открытой мастерской.";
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
    await button(c, "Личный профиль").click();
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
