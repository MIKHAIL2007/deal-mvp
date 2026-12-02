import assert from "node:assert/strict";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import type { Page } from "playwright";
import {
  actualModel,
  begin,
  visibleBrief,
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
} from "./browser";

async function state(page: Page, role: "client" | "studio") {
  const { displayed, ...state } = await visibleBrief(page, role, "formats");
  return { ...state, displayedFormats: displayed };
}

export async function deviceRolesScenario() {
  await check("A1-photo", async () => {
    const notes: object[] = [];
    async function exercise(
      c: Page,
      s: Page,
      input: string,
      initial: boolean,
      version: number,
      previous?: string,
      expected?: string,
    ) {
      if (initial) await share(c, input);
      else await send(c, input);
      const card = await result(c, input);
      const view = await get(s, "studio");
      const message = view.messages.findLast((m) => m.body === input)!;
      const analysis = view.analyses.find((a) => a.messageId === message.id)!;
      const replies = observed
        .filter((call) => call.messageId === message.id)
        .map((call) => {
          assert.equal(call.reply?.model, actualModel);
          assert.equal(JSON.parse(call.reply!.content).message_id, message.id);
          const prompt: string = JSON.parse(call.wire).messages[1].content;
          return {
            question: prompt
              .split("\nQuestion about the LATEST statement: ")
              .at(-1)!
              .split("\nOptions:")[0],
            ...call.reply,
          };
        });
      assert.ok(replies.length);
      const states = async () => ({
        client: await state(c, "client"),
        studio: await state(s, "studio"),
      });
      const before = await states();
      const entry = {
        run_id: view.run,
        input,
        message_id: message.id,
        request_id: analysis.id,
        mode: analysis.mode,
        model: analysis.model,
        replies,
        card: await card.innerText(),
        fields: analysis.changes,
        question: analysis.question,
        before,
        confirmed: false,
        afterReload: undefined as typeof before | undefined,
      };
      notes.push(entry);
      const save = () =>
        writeFileSync(
          join(output, "device-roles.json"),
          JSON.stringify(notes, null, 2) + "\n",
        );
      save();
      assert.equal(analysis.mode, "live");
      assert.equal(analysis.model, actualModel);
      assert.deepEqual(before.client, before.studio);
      assert.equal(before.client.version, version);
      assert.deepEqual(
        before.client.brief,
        previous ? { formats: previous } : {},
      );
      assert.deepEqual(
        analysis.changes.map(({ field, value }) => [field, value]),
        expected ? [["formats", expected]] : [],
      );
      if (input === photo || input === mixed) {
        await card.scrollIntoViewIfNeeded();
        await c.screenshot({
          path: join(
            output,
            input === photo ? "photo-content.png" : "mixed-layout.png",
          ),
        });
      }
      if (expected) {
        assert.ok(input.includes(analysis.changes[0].quote));
        await button(card, "Внести в бриф").click();
        entry.confirmed = true;
        await c
          .getByTestId("brief")
          .getByText("v" + (version + 1), { exact: true })
          .waitFor();
        await s
          .getByTestId("brief")
          .getByText("v" + (version + 1), { exact: true })
          .waitFor();
      } else {
        assert.equal(await button(card, "Внести в бриф").count(), 0);
        assert.ok(
          !analysis.question || /экран|формат/i.test(analysis.question),
        );
      }
      await Promise.all([c.reload(), s.reload()]);
      entry.afterReload = await states();
      save();
      assert.deepEqual(entry.afterReload.client, entry.afterReload.studio);
      assert.deepEqual(
        entry.afterReload.client,
        expected
          ? {
              version: version + 1,
              brief: { formats: expected },
              displayedFormats: expected,
            }
          : before.client,
      );
    }
    const photo =
      "Нужна страница фотовыставки. На первом экране разместите фотографию старого телефона и часы работы галереи.";
    const mixed = "На макете для ноутбука покажите фотографию телефона";
    for (const [input, expected] of [
      [photo],
      [
        "Нужна страница ремонтной мастерской. В каталоге покажите фото ноутбука и укажите стоимость замены батареи.",
      ],
      [mixed, "Компьютер"],
      [mixed + ".", "Компьютер"],
      ["В каталоге покажите фото ноутбука и укажите стоимость замены батареи"],
      [
        "В версии для смартфона разместите снимок раскрытого ноутбука.",
        "Телефон",
      ],
      ["На обложке будет нарисован ноутбук."],
    ]) {
      const c = await begin(),
        s = await open(url(runOf(c), "studio"));
      await exercise(c, s, input, true, 1, undefined, expected);
      if (input === mixed) {
        await exercise(
          c,
          s,
          "Добавьте ещё макет для смартфона.",
          false,
          2,
          "Компьютер",
          "Телефон и компьютер",
        );
        await exercise(
          c,
          s,
          "Версию для смартфона отменяем. Оставьте только макет для ноутбука.",
          false,
          3,
          "Телефон и компьютер",
          "Компьютер",
        );
      }
    }
  });
}
