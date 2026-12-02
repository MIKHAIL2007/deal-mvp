import assert from "node:assert/strict";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import type { Page, Request } from "playwright";
import type { Brief } from "../shared/types";
import {
  actualModel,
  begin,
  brief,
  button,
  check,
  get,
  observed,
  open,
  output,
  result,
  runOf,
  send,
  share,
  url,
  visibleBrief,
} from "./browser";

export async function themeScenario() {
  await check("theme", async () => {
    const notes: object[] = [];
    const play =
      "Готовим страницу школьного спектакля. Для начала от студии нужен только дизайн. Добавьте расписание показов";
    const markup =
      "Макеты уже подготовил наш художник. Сверстайте по ним страницу с расписанием показов";
    const pref = "Обычно выбираю светлый фон";
    const design = { work: "Только дизайн" },
      coding = { work: "Только вёрстка" };
    const dark = { theme: "Тёмная" },
      light = { theme: "Светлая" };

    async function room() {
      const c = await begin();
      return { c, s: await open(url(runOf(c), "studio")) };
    }
    async function step(
      c: Page,
      s: Page,
      input: string,
      version: number,
      previous: Brief,
      expected: Brief,
      initial = true,
      shared = true,
    ) {
      if (initial && !shared)
        await c.getByRole("checkbox", { name: pref }).uncheck();
      let started: number | undefined;
      const mark = (request: Request) => {
        if (
          request.method() === "POST" &&
          new URL(request.url()).pathname.endsWith(
            initial ? "/share" : "/message",
          )
        )
          started ??= performance.now();
      };
      c.on("request", mark);
      if (initial) await share(c, input);
      else await send(c, input);
      const card = await result(c, input);
      const appeared = performance.now();
      c.off("request", mark);
      assert.ok(started !== undefined);
      const view = await get(c);
      const message = view.messages.findLast((m) => m.body === input)!;
      const analysis = view.analyses.find((a) => a.messageId === message.id)!;
      const calls = observed.filter((call) => call.messageId === message.id);
      const themeCalls = calls.filter((call) =>
        JSON.parse(call.wire).format.properties.answer.enum.includes("dark"),
      );
      assert.equal(themeCalls.length, 1);
      const tc = themeCalls[0];
      assert.equal(JSON.parse(tc.wire).messages[1].content, input);
      for (const call of calls) assert.equal(call.reply?.model, actualModel);
      assert.equal(analysis.model, actualModel);
      assert.equal(analysis.mode, "live");
      const states = async () => {
        async function state(page: Page, role: "client" | "studio") {
          const snap = await visibleBrief(page, role, "theme");
          const displayedWork = await brief(page, "work").innerText();
          assert.equal(displayedWork, snap.brief.work ?? "Не указано");
          const preferences = (await get(page, role)).shared.map(
            (p) => p.label,
          );
          assert.deepEqual(preferences, shared ? [pref] : []);
          assert.equal(
            await page
              .getByTestId("brief")
              .getByText(pref, { exact: true })
              .count(),
            Number(shared),
          );
          return { ...snap, displayedWork, preferences };
        }
        return {
          client: await state(c, "client"),
          studio: await state(s, "studio"),
        };
      };
      const before = await states(),
        raw = tc.reply!.content;
      const row = {
        run_id: view.run,
        input,
        shared,
        mode: analysis.mode,
        model: analysis.model,
        message_id: message.id,
        request_id: analysis.id,
        themeReply: raw,
        providerCalls: calls.map((call) => ({
          ...call.reply,
          loadMs: call.loadMs,
        })),
        elapsedMs: Math.round(appeared - started),
        fields: analysis.changes,
        question: analysis.question,
        card: await card.innerText(),
        before,
        confirmed: false,
        afterReload: undefined as typeof before | undefined,
      };
      notes.push(row);
      const save = () =>
        writeFileSync(
          join(output, "theme.json"),
          JSON.stringify(notes, null, 2) + "\n",
        );
      save();
      assert.equal(JSON.parse(raw).message_id, message.id);
      assert.deepEqual(before.client, before.studio);
      assert.equal(before.client.version, version);
      assert.deepEqual(before.client.brief, previous);
      assert.deepEqual(
        Object.fromEntries(analysis.changes.map((p) => [p.field, p.value])),
        expected,
      );
      if (expected.theme === "Тёмная" && shared)
        assert.ok(row.card.includes(pref));
      if (
        (input === markup && shared) ||
        (expected.theme === "Тёмная" &&
          !previous.theme &&
          input.startsWith("На этот раз"))
      ) {
        await card.scrollIntoViewIfNeeded();
        await c.screenshot({
          path: join(
            output,
            input === markup ? "play-work.png" : "chosen-dark.png",
          ),
        });
      }
      if (Object.keys(expected).length) {
        await button(card, "Внести в бриф").click();
        await c
          .getByTestId("brief")
          .getByText("v" + (version + 1), { exact: true })
          .waitFor();
        row.confirmed = true;
      } else assert.equal(await button(card, "Внести в бриф").count(), 0);
      await Promise.all([c.reload(), s.reload()]);
      row.afterReload = await states();
      save();
      assert.deepEqual(row.afterReload.client, row.afterReload.studio);
      assert.equal(
        row.afterReload.client.version,
        version + Number(row.confirmed),
      );
      assert.deepEqual(row.afterReload.client.brief, {
        ...previous,
        ...expected,
      });
    }
    for (const shared of [true, false]) {
      const { c, s } = await room();
      await step(c, s, play, 1, {}, design, true, shared);
      await step(c, s, markup, 2, design, coding, false, shared);
    }
    const initialLight = "Для этой страницы сделайте светлый фон";
    for (const [input, expected] of [
      ["На этот раз хочу тёмную тему для страницы", dark],
      [initialLight, light],
      ["В шапке поставьте тёмную фотографию сцены", {}],
      [
        "Обычно я выбираю светлый фон, но для этого заказа мы ещё не решили",
        {},
      ],
      ["Оформите весь сайт в тёмных тонах", dark],
    ] as const) {
      const { c, s } = await room();
      await step(c, s, input, 1, {}, expected);
      if (input === initialLight)
        await step(
          c,
          s,
          "Поменяйте фон всей страницы на тёмный",
          2,
          light,
          dark,
          false,
        );
    }
  });
}
