import assert from "node:assert/strict";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import {
  actualModel,
  begin,
  button,
  check,
  get,
  observed,
  open,
  output,
  result,
  runOf,
  share,
  url,
  visibleBrief,
} from "./browser";

export async function workScopeScenario() {
  await check("work-scope", async () => {
    const figma = "Дизайн у нас уже есть в Figma. От вас нужна только вёрстка";
    const markup = "От студии нужна только вёрстка";
    const cases = [
      [figma, "Только вёрстка"],
      [markup, "Только вёрстка"],
      [
        "Макеты согласованы. Нужно собрать по ним страницу в HTML и CSS",
        "Только вёрстка",
      ],
      [
        "Вёрстку сделает наша команда. У вас заказываем только дизайн",
        "Только дизайн",
      ],
      [
        "Нужно и нарисовать макеты, и сверстать по ним страницу",
        "Дизайн и вёрстка",
      ],
      ["Макеты уже лежат в Figma. Что поручим студии, решим завтра", null],
      [figma, "Только вёрстка"],
      [markup, "Только вёрстка"],
      [figma + ".", "Только вёрстка"],
      [markup + ".", "Только вёрстка"],
      [
        "Эскизы утверждены. Превратите их в работающую веб-страницу.",
        "Только вёрстка",
      ],
      [
        "HTML и CSS напишем сами. От вас ждём визуальную концепцию страницы.",
        "Только дизайн",
      ],
      ["Готовим страницу нового курса.", null],
    ] as const;
    const records: object[] = [];
    const persist = () =>
      writeFileSync(
        join(output, "work-scope.json"),
        JSON.stringify(records, null, 2) + "\n",
      );
    for (const [input, expected] of cases) {
      const c = await begin(),
        run_id = runOf(c),
        s = await open(url(run_id, "studio"));
      await share(c, input);
      const card = await result(c, input);
      const view = await get(c);
      const message = view.messages.find((m) => m.body === input)!;
      const analysis = view.analyses.find((a) => a.messageId === message.id)!;
      const calls = observed.filter(
        (call) =>
          call.messageId === message.id &&
          JSON.parse(call.wire).format.properties.answer.enum.includes(
            "Не определено",
          ),
      );
      assert.equal(calls.length, 1);
      const call = calls[0];
      assert.equal(call.reply?.model, actualModel);
      const raw = call.reply!.content;
      const answer = JSON.parse(raw);
      assert.equal(answer.message_id, message.id);
      const states = async () => ({
        client: await visibleBrief(c, "client", "work"),
        studio: await visibleBrief(s, "studio", "work"),
      });
      const before = await states();
      const entry = {
        run_id,
        input,
        expected,
        message_id: message.id,
        request_id: analysis.id,
        mode: analysis.mode,
        model: analysis.model,
        workInput: JSON.parse(call.wire).messages.at(-1).content,
        workOptions: JSON.parse(call.wire).format.properties.answer.enum,
        workReply: raw,
        fields: analysis.changes,
        question: analysis.question,
        card: await card.innerText(),
        before,
        confirmed: false,
        afterReload: undefined as typeof before | undefined,
      };
      records.push(entry);
      persist();
      assert.equal(analysis.mode, "live");
      assert.equal(analysis.model, call.reply!.model);
      const empty = { version: 1, brief: {}, displayed: "Не указано" };
      assert.deepEqual(before, { client: empty, studio: empty });
      assert.deepEqual(
        analysis.changes.map((p) => [p.field, p.value]),
        expected ? [["work", expected]] : [],
      );
      // The service examples must be understood by Ollama itself. For the
      // project-title control, also exercise the server's evidence check.
      if (input !== "Готовим страницу нового курса.")
        assert.equal(answer.answer, expected ?? "Не определено");
      if (records.length === 1 || records.length === 6) {
        await card.scrollIntoViewIfNeeded();
        await c.screenshot({
          path: join(output, expected ? "work-markup.png" : "work-open.png"),
        });
      }
      if (expected) {
        assert.ok(input.includes(analysis.changes[0].quote));
        assert.ok(entry.card.includes(expected));
        await button(card, "Внести в бриф").click();
        await c.getByTestId("brief").getByText("v2", { exact: true }).waitFor();
        entry.confirmed = true;
      } else {
        assert.equal(await button(card, "Внести в бриф").count(), 0);
      }
      await Promise.all([c.reload(), s.reload()]);
      entry.afterReload = await states();
      persist();
      const final = expected
        ? { version: 2, brief: { work: expected }, displayed: expected }
        : empty;
      assert.deepEqual(entry.afterReload, { client: final, studio: final });
      await Promise.all([c.close(), s.close()]);
    }
  });
}
