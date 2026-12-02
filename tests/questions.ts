import assert from "node:assert/strict";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import type { Locator, Page } from "playwright";
import { clarification } from "../shared/types";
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
} from "./browser";

export async function editableQuestionsScenario() {
  await check("editable-questions", async () => {
    const evidence: object[] = [];
    const site = "Пришлите, пожалуйста, ссылку на ваш текущий сайт";
    const ambiguous = "Нужен лендинг для курса, с форматами пока не решили";
    const draft = "Ещё один момент по срокам";
    const editor = (root: Page | Locator) =>
      root.getByRole("textbox", { name: "Сообщение", exact: true });

    for (const kind of ["initial", "draft", "live", "presentation"] as const) {
      const present = kind === "presentation";
      const p = await begin(present);
      const c = present ? p.locator("[data-role=client]") : p;
      const run = runOf(p);
      const studioPage = await open(url(run, "studio"));
      const s = present ? p.locator("[data-role=studio]") : studioPage;
      const input =
        kind === "live" || present
          ? ambiguous
          : "Нужен сайт для кружка гончаров. Для этой страницы сделайте светлый фон.";
      await share(c, input);
      await result(s, input);
      const view = await get(studioPage, "studio");
      const a = view.analyses.find((a) => a.messageId === view.messages[0].id)!;
      const live = kind === "live";
      assert.equal(a.mode, "live");
      assert.equal(a.model, actualModel);
      const modelCalls = observed.filter(
        (call) => call.messageId === a.messageId,
      );
      assert.ok(
        modelCalls.length &&
          modelCalls.every((call) => call.reply?.model === actualModel),
      );
      const source = live ? a.messageId : "initial";
      const original = live ? a.question : clarification;
      assert.ok(original);
      const suggestion = s.locator('[data-source="' + source + '"]');
      const edits = editor(s);
      if (kind === "draft") await edits.fill(draft);
      await button(suggestion, "Дополнить").click();
      const inserted = kind === "draft" ? draft + "\n" + original : original;
      assert.equal(await edits.inputValue(), inserted);
      assert.equal(
        await edits.evaluate((el) => el === document.activeElement),
        true,
      );
      await button(suggestion, "Дополнить").click();
      assert.equal(await edits.inputValue(), inserted);

      // Change part of the actual text at the cursor, retaining the rest of the suggestion.
      const chunk = live ? original.match(/\S+/u)![0] : "Нужна ли вёрстка";
      const replacement = live
        ? "Подскажите, " + chunk.toLocaleLowerCase("ru")
        : "Поручите ли нам вёрстку";
      const offset = inserted.indexOf(chunk);
      assert.ok(offset >= 0);
      await edits.evaluate(
        (el, [start, end]) =>
          (el as HTMLTextAreaElement).setSelectionRange(start, end),
        [offset, offset + chunk.length],
      );
      const keyboard = (present ? p : studioPage).keyboard;
      await keyboard.insertText(replacement);
      await edits.evaluate((el) => {
        const input = el as HTMLTextAreaElement;
        input.setSelectionRange(input.value.length, input.value.length);
      });
      await keyboard.insertText("\n" + site);
      const final =
        inserted.slice(0, offset) +
        replacement +
        inserted.slice(offset + chunk.length) +
        "\n" +
        site;
      assert.equal(await edits.inputValue(), final);
      await button(suggestion, "Дополнить").click();
      assert.equal(await edits.inputValue(), final);
      async function state() {
        const cv = await get(p),
          sv = await get(studioPage, "studio");
        assert.deepEqual(cv.messages, sv.messages);
        assert.equal(cv.version, sv.version);
        assert.deepEqual(cv.brief, sv.brief);
        for (const pane of [c, s])
          await pane
            .getByTestId("brief")
            .getByText("v" + cv.version, { exact: true })
            .waitFor();
        return {
          client: {
            version: cv.version,
            brief: cv.brief,
            messages: cv.messages,
          },
          studio: {
            version: sv.version,
            brief: sv.brief,
            messages: sv.messages,
          },
          remaining: sv.studio!.questions,
        };
      }
      const before = await state();
      const clientBefore = await get(p);
      assert.equal(before.client.version, 1);
      assert.deepEqual(before.client.brief, {});
      assert.equal(before.client.messages.length, 1);
      assert.ok(!JSON.stringify(clientBefore).includes(site));
      assert.ok(!JSON.stringify(clientBefore).includes(original));
      assert.ok(!(await c.locator(".thread").innerText()).includes(site));
      assert.equal(await editor(c).inputValue(), "");
      if (kind === "initial") {
        await s.locator(".composer").scrollIntoViewIfNeeded();
        await s
          .locator(".discussion")
          .screenshot({ path: join(output, "editing-question.png") });
      }
      await button(s, "Отправить сообщение").click();
      await c.locator(".bubble").filter({ hasText: site }).waitFor();
      await Promise.all([p.reload(), studioPage.reload()]);
      for (const pane of [c, s]) {
        const posted = pane.locator("article").filter({ hasText: site });
        await posted.waitFor();
        assert.equal(await posted.count(), 1);
        assert.equal(await posted.locator(".bubble").textContent(), final);
        assert.equal(
          await posted.locator(".msg-header b").innerText(),
          "Студия «Форма»",
        );
        assert.equal(await posted.getByTestId("analysis").count(), 0);
        assert.equal(
          await pane.locator('[data-source="' + source + '"]').count(),
          0,
        );
      }
      const after = await state();
      assert.equal(after.client.messages.length, 2);
      assert.deepEqual(
        after.client.messages
          .filter((m) => m.role === "studio")
          .map((m) => m.body),
        [final],
      );
      assert.equal(after.studio.version, before.studio.version);
      assert.deepEqual(after.studio.brief, before.studio.brief);
      assert.ok(!after.remaining.some((q) => q.source === source));
      assert.ok(
        !(await get(p)).analyses.some(
          (a) => a.messageId === after.client.messages[1].id,
        ),
      );
      if (kind === "initial" || kind === "draft") {
        assert.deepEqual(
          a.changes.map((c) => [c.field, c.value]),
          [["theme", "Светлая"]],
        );
        for (const pane of [c, s])
          await button(await result(pane, input), "Внести в бриф").waitFor();
        const refreshed = (await get(studioPage, "studio")).analyses.find(
          (item) => item.id === a.id,
        )!;
        assert.equal(refreshed.status, "suggested");
        assert.deepEqual(refreshed.changes, a.changes);
      }
      if (kind === "initial") {
        await c
          .locator("article")
          .filter({ hasText: site })
          .scrollIntoViewIfNeeded();
        await c
          .locator(".discussion")
          .screenshot({ path: join(output, "client-question.png") });
      }
      let quick;
      if (present) {
        const other = a.messageId;
        const q = after.remaining.find((q) => q.source === other)!;
        assert.ok(q);
        await button(
          s.locator('[data-source="' + other + '"]'),
          "Отправить вопрос",
        ).click();
        await c.locator(".bubble").filter({ hasText: q.text }).waitFor();
        await Promise.all([p.reload(), studioPage.reload()]);
        const sent = await state();
        assert.equal(sent.client.messages.length, 3);
        assert.equal(sent.client.messages.at(-1)?.body, q.text);
        assert.equal(sent.client.messages.at(-1)?.role, "studio");
        assert.equal(sent.client.version, 1);
        assert.deepEqual(sent.client.brief, {});
        assert.ok(!sent.remaining.some((v) => v.source === other));
        quick = { source: other, text: q.text, afterReload: sent };
      }
      evidence.push({
        kind,
        run_id: run,
        clientInput: input,
        model: a.model,
        mode: a.mode,
        message_id: a.messageId,
        analysis_id: a.id,
        modelQuestion: a.question,
        pendingFields: a.changes,
        modelReplies: modelCalls.map((call) => ({
          input: JSON.parse(call.wire).messages[1].content,
          ...call.reply,
        })),
        source,
        original,
        priorDraft: kind === "draft" ? draft : "",
        afterTwoClicks: inserted,
        final,
        beforeSend: before,
        afterReload: after,
        quick,
      });
      writeFileSync(
        join(output, "questions.json"),
        JSON.stringify(evidence, null, 2) + "\n",
      );
    }
  });
}
