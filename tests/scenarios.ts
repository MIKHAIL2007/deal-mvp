import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { initialRequest, exampleMessage } from "../shared/types";
import {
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
  ready,
  close,
  setFault,
} from "./browser";
import { editableQuestionsScenario } from "./questions";
import { themeScenario } from "./theme";
import { workScopeScenario } from "./work-scope";
import { deviceRolesScenario } from "./device-roles";
import { reviewScenarios } from "./review";
try {
  await ready();
  await editableQuestionsScenario();
  await themeScenario();
  await check("S1", async () => {
    const c = await begin(),
      s = await open(url(runOf(c), "studio"));
    await share(c);
    const theme = await result(c, initialRequest);
    assert.match(await theme.innerText(), /Обычно выбираю светлый фон/);
    await stateField(c, "theme");
    await button(theme, "Внести в бриф").click();
    await isText(brief(s, "theme"), "Тёмная");
    await button(s, "Отправить вопрос").click();
    await c
      .getByText("Нужна ли вёрстка? Для каких экранов подготовить макеты?", {
        exact: true,
      })
      .waitFor();
    await send(c, exampleMessage);
    const a = await result(c, exampleMessage);
    await stateField(c, "work");
    await stateField(c, "formats");
    assert.match(await a.innerText(), /Телефон и компьютер/);
    assert.match(await a.innerText(), /Только дизайн/);
    await button(a, "Внести в бриф").click();
    await isText(brief(s, "formats"), "Телефон и компьютер");
    await isText(brief(s, "work"), "Только дизайн");
    await offerTab(s);
    await s.getByText("Основание оценки", { exact: true }).click();
    assert.match(await s.locator(".examples").innerText(), /4 ч/);
    assert.match(await s.locator(".examples").innerText(), /6 ч/);
    assert.equal(await s.getByLabel("Цена, €").inputValue(), "250");
    assert.deepEqual((await get(s, "studio")).studio?.range, [20000, 30000]);
    await editAndSend(s, "275");
    await button(c, "Принять предложение").click();
    await c.reload();
    await s.reload();
    await isText(c.getByTestId("offer"), "Анна приняла версию 1");
    await isText(s.getByTestId("offer"), "Анна приняла версию 1");
    const cv = await get(c),
      sv = await get(s, "studio");
    assert.deepEqual(cv.offer, sv.offer);
    assert.equal(cv.offer!.cents, 27500);
    assert.equal(cv.offer!.due, "2026-12-11");
    assert.equal(cv.accepted, 1);
    assert.equal(sv.stage, "accepted");
    assert.ok(!cv.offer!.scope.includes("анимации"));
    await c.screenshot({ path: join(output, "accepted.png") });
  });
  await check("S2", async () => {
    for (const [index, msg, expected] of [
      [
        0,
        "У курса две аудитории: одни откроют страницу на телефоне, другие на компьютере. Подготовьте оба варианта.",
        "Телефон и компьютер",
      ],
      [
        1,
        "Десктопную версию убираем. Оставьте один макет под экран смартфона.",
        "Телефон",
      ],
    ] as const) {
      const c = await begin(),
        s = await open(url(runOf(c), "studio"));
      const neutral = "Готовим страницу нового курса.";
      await share(c, neutral);
      await result(c, neutral);
      await send(c, msg);
      const a = await result(c, msg);
      const v = await get(c),
        m = v.messages.find((m) => m.body === msg)!,
        analysis = v.analyses.find((a) => a.messageId === m.id)!;
      assert.equal(analysis.model, actualModel);
      assert.equal(analysis.mode, "live");
      assert.deepEqual(
        analysis.changes.map((c) => [c.field, c.value]),
        [["formats", expected]],
      );
      assert.ok(msg.includes(analysis.changes[0].quote));
      await isText(brief(s, "formats"), "Не указано");
      await stateField(c, "formats");
      if (index === 0) {
        await button(a, "Внести в бриф").click();
        await isText(brief(s, "formats"), expected);
        await stateField(c, "formats", expected);
      } else {
        await c.reload();
        await result(c, msg);
        await stateField(c, "formats");
        assert.equal((await get(s, "studio")).version, 1);
        await c.screenshot({ path: join(output, "pending.png") });
      }
    }
  });
  await check("S3", async () => {
    const c = await begin(),
      s = await open(url(runOf(c), "studio"));
    const text = "Готовим страницу весеннего практикума.",
      hidden = "Обычно выбираю светлый фон";
    await c.getByText("Источник", { exact: true }).first().click();
    await c.getByText("Лекции о свете", { exact: true }).waitFor();
    await share(c, text, hidden);
    await result(c, text);
    const cv = await get(c),
      sv = await get(s, "studio"),
      wires = observed
        .filter((o) => o.messageId === cv.messages[0].id)
        .map((o) => o.wire);
    assert.ok(wires.length >= 4);
    assert.deepEqual(
      sv.shared.map((p) => p.id),
      ["still"],
    );
    for (const data of [JSON.stringify(sv), ...wires]) {
      for (const phrase of [
        hidden,
        ...cv.client!.memories.flatMap((m) => [m.quote, m.project]),
      ])
        assert.ok(!data.includes(phrase), phrase);
    }
    for (const wire of wires) {
      const input = JSON.parse(wire);
      const prompt = input.messages.at(-1).content;
      if (
        input.format.properties.answer.enum.includes("Не определено") ||
        input.format.properties.answer.enum.includes("dark")
      ) {
        assert.equal(prompt, text);
      } else {
        const background = JSON.parse(
          prompt.split("\n")[0].replace("Background (reference only): ", ""),
        );
        assert.deepEqual(background.preferences, sv.shared);
      }
      for (const ex of sv.studio!.examples)
        assert.ok(
          !JSON.stringify(cv).includes(ex.title) && !wire.includes(ex.title),
        );
    }
    writeFileSync(
      join(output, "privacy-requests.json"),
      JSON.stringify(
        {
          run_id: cv.run,
          shared: sv.shared,
          requests: wires.map((w) => JSON.parse(w)),
        },
        null,
        2,
      ) + "\n",
    );
    await editAndSend(s, "190");
    const client = await get(c);
    assert.ok(!JSON.stringify(client.offer).includes(hidden));
    assert.equal(client.studio, undefined);
    assert.ok(!JSON.stringify(client).includes("Типографика"));
    assert.equal(client.offer!.cents, 19000);
  });
  await check("S4", async () => {
    const c = await begin(),
      neutral = "Планируем страницу семинара.";
    await share(c, neutral);
    await result(c, neutral);
    const before = await get(c),
      msg = "Сделайте макет только для компьютера.";
    setFault(true);
    await send(c, msg);
    const failure = await result(c, msg, "error");
    assert.match(await failure.innerText(), /Модель недоступна/);
    assert.equal((await get(c)).version, before.version);
    await button(failure, "Отправить учебный пример").click();
    const sample = await result(c, exampleMessage);
    assert.match(await sample.innerText(), /Учебный пример/);
    assert.equal((await get(c)).version, before.version);
    setFault(false);
    await button(failure, "Повторить запрос").click();
    const recovered = await result(c, msg, "suggested", 2);
    assert.match(await recovered.innerText(), /Живая модель/);
    const v = await get(c),
      m = v.messages.find((m) => m.body === msg)!;
    const attempts = v.analyses.filter((a) => a.messageId === m.id);
    assert.deepEqual(
      attempts.map((a) => [a.mode, a.status]),
      [
        ["live", "error"],
        ["live", "suggested"],
      ],
    );
    assert.equal(
      attempts[1].changes.find((c) => c.field === "formats")?.value,
      "Компьютер",
    );
    assert.equal(v.version, before.version);
  });
  await check("S5", async () => {
    const c = await begin(),
      neutral = initialRequest;
    await share(c, neutral);
    await result(c, neutral);
    const run = runOf(c),
      old = await open(url(run));
    const oldChange = await result(old, neutral),
      snapshot = await get(old),
      api = "**/api/runs/" + run + "/client";
    // Hold refreshes in this tab, as on a slow connection, until its command reaches the server.
    await old.route(api, (r) => r.fulfill({ json: snapshot }));
    const newer = "Выбираю светлую тему именно для этого курса.";
    await send(c, newer);
    await button(await result(c, newer), "Внести в бриф").click();
    await isText(brief(c, "theme"), "Светлая");
    await button(oldChange, "Внести в бриф").click();
    await isText(old.getByRole("alert"), "Бриф изменился");
    await old.unroute(api);
    await isText(brief(old, "theme"), "Светлая");
    const s = await open(url(run, "studio"));
    await editAndSend(s, "210", "Макет страницы курса");
    await button(c, "Принять предложение").waitFor();
    const firstOffer = await get(c);
    await c.route(api, (r) => r.fulfill({ json: firstOffer }));
    await s.getByLabel("Цена, €").fill("225");
    await button(s, "Отправить новую версию").click();
    await isText(s.getByTestId("offer"), "Версия 2");
    await button(c, "Принять предложение").click();
    await isText(c.getByRole("alert"), "новую версию");
    await c.unroute(api);
    await isText(c.getByTestId("offer"), "Версия 2");
    const acceptAgain = await open(url(run));
    await button(acceptAgain, "Принять предложение").waitFor();
    const currentOffer = await get(acceptAgain);
    await acceptAgain.route(api, (r) => r.fulfill({ json: currentOffer }));
    await button(c, "Принять предложение").click();
    await isText(c.getByTestId("offer"), "Анна приняла версию 2");
    await button(acceptAgain, "Принять предложение").click();
    await acceptAgain.unroute(api);
    await isText(acceptAgain.getByTestId("offer"), "Анна приняла версию 2");
    const db = new DatabaseSync(dbPath, { readOnly: true });
    assert.equal(
      db.prepare("SELECT count(*) n FROM acceptances WHERE run=?").get(run)?.n,
      1,
    );
    assert.equal(
      db
        .prepare(
          "SELECT count(*) n FROM events WHERE run_id=? AND action='proposal.accept_repeated'",
        )
        .get(run)?.n,
      1,
    );
    db.close();
    await button(c, "Новый прогон").click();
    await button(c, "Передать бриф").waitFor();
    catalog.S5.push(runOf(c));
    assert.notEqual(runOf(c), run);
    const fresh = await get(c);
    assert.equal(fresh.version, 0);
    assert.equal(fresh.messages.length, 0);
    assert.equal(fresh.offer, null);
    assert.equal(fresh.accepted, null);
    assert.equal((await get(s, "studio")).accepted, 2);
  });
  await check("S6", async () => {
    const p = await begin(true);
    await p.setViewportSize({ width: 1720, height: 1040 });
    const c = p.locator("[data-role=client]"),
      s = p.locator("[data-role=studio]"),
      work = await open(url(runOf(p), "studio"));
    await share(c);
    await s
      .getByTestId("brief")
      .getByText(initialRequest, { exact: true })
      .waitFor();
    await button(c, "Развернуть Клиент").click();
    assert.equal(await s.isVisible(), false);
    await button(await result(c, initialRequest), "Внести в бриф").click();
    await isText(brief(work, "theme"), "Тёмная");
    await send(c, "Только дизайн. Нужны макеты для телефона и компьютера.");
    const a = await result(
      c,
      "Только дизайн. Нужны макеты для телефона и компьютера.",
    );
    await isText(brief(c, "formats"), "Не указано");
    assert.match(await a.innerText(), /Телефон и компьютер/);
    const applied = c.locator('[data-status="applied"]').first();
    const header = await applied.locator(".ai-head").boundingBox();
    const title = await applied.locator(".change-title").boundingBox();
    assert.ok(
      header && title && title.y >= header.y + header.height,
      "Заголовок применённой правки должен находиться под автором",
    );
    await a.scrollIntoViewIfNeeded();
    await p.screenshot({ path: join(output, "presentation.png") });
    await button(a, "Внести в бриф").click();
    await isText(brief(work, "formats"), "Телефон и компьютер");
    await button(c, "Показать обе роли").click();
    await isText(brief(s, "formats"), "Телефон и компьютер");
    await editAndSend(s, "260");
    await isText(c.getByTestId("offer"), "260");
    await isText(work.getByTestId("offer"), "260");
    assert.deepEqual((await get(p)).offer, (await get(work, "studio")).offer);
    await work.setViewportSize({ width: 390, height: 844 });
    await work.reload();
    await isText(work.getByTestId("offer"), "260");
    assert.ok(
      await work.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    await work.screenshot({ path: join(output, "mobile.png") });
    await work.getByRole("link", { name: "Клиент", exact: true }).click();
    await button(work, "Принять предложение").waitFor();
    await p.setViewportSize({ width: 390, height: 844 });
    assert.equal(await s.isVisible(), false);
    await p.getByRole("link", { name: "Студия", exact: true }).click();
    await s.getByTestId("offer").waitFor();
    assert.equal(await c.isVisible(), false);
    assert.ok(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
  });
  await reviewScenarios();
  await deviceRolesScenario();
  await workScopeScenario();
  console.log("Доказательства:", output);
} finally {
  await close();
}
