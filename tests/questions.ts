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
    const site = "Could you also send us a link to your current site?";
    const ambiguous =
      "We need a course landing page. We haven’t decided on screen sizes yet.";
    const draft = "One more thing about timing";
    const editor = (root: Page | Locator) =>
      root.getByRole("textbox", { name: "Message", exact: true });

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
          : "We need a site for our pottery club. Use a light background for this page.";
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
      if (live) assert.match(original, /screen|layout|desktop|mobile/i);
      const suggestion = s.locator('[data-source="' + source + '"]');
      const edits = editor(s);
      if (kind === "draft") await edits.fill(draft);
      await button(suggestion, "Edit question").click();
      const inserted = kind === "draft" ? draft + "\n" + original : original;
      assert.equal(await edits.inputValue(), inserted);
      assert.equal(
        await edits.evaluate((el) => el === document.activeElement),
        true,
      );
      assert.equal(await button(s, "Send question").count(), 0);
      assert.equal(await edits.inputValue(), inserted);

      // Change part of the actual text at the cursor, retaining the rest of the suggestion.
      const chunk = live
        ? original.match(/\S+/u)![0]
        : "Do you need us to build the page";
      const replacement = live
        ? "Please clarify, " + chunk.toLocaleLowerCase("en")
        : "Should we handle the build";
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
      assert.equal(await button(s, "Send question").count(), 0);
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
      await button(s, "Send edited question").click();
      await c.locator(".bubble").filter({ hasText: site }).waitFor();
      await Promise.all([p.reload(), studioPage.reload()]);
      for (const pane of [c, s]) {
        const posted = pane.locator("article").filter({ hasText: site });
        await posted.waitFor();
        assert.equal(await posted.count(), 1);
        assert.equal(await posted.locator(".bubble").textContent(), final);
        assert.equal(
          await posted.locator(".msg-header b").innerText(),
          "Forma Studio",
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
          [["theme", "Light"]],
        );
        await button(await result(s, input), "Approve change").waitFor();
        assert.equal(
          await button(await result(c, input), "Approve change").count(),
          0,
        );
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
          "Send question",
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
        inserted,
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

    const client = await begin();
    const run = runOf(client);
    const studio = await open(url(run, "studio"));
    await share(client, ambiguous);
    await result(studio, ambiguous);
    const starter = studio.locator('[data-source="initial"]');
    const composer = editor(studio);
    await composer.fill(draft);
    await button(starter, "Edit question").click();
    assert.equal(await composer.inputValue(), draft + "\n" + clarification);
    await composer.fill("");
    assert.ok(await button(studio, "Send message").isDisabled());
    await button(starter, "Send question").waitFor();
    const standalone = "Build the page in HTML and CSS.";
    await composer.fill(standalone);
    await button(studio, "Send message").click();
    await result(client, standalone);
    await Promise.all([client.reload(), studio.reload()]);
    const cv = await get(client);
    const sv = await get(studio, "studio");
    const outgoing = sv.messages.filter((m) => m.role === "studio");
    assert.deepEqual(
      outgoing.map((m) => m.body),
      [standalone],
    );
    const analysis = sv.analyses.find((a) => a.messageId === outgoing[0].id)!;
    assert.equal(analysis.mode, "live");
    assert.equal(analysis.model, actualModel);
    assert.deepEqual(
      analysis.changes.map((c) => [c.field, c.value]),
      [["work", "Implementation only"]],
    );
    assert.deepEqual(cv.messages, sv.messages);
    for (const v of [cv, sv]) {
      assert.equal(v.version, 1);
      assert.deepEqual(v.brief, {});
    }
    await button(starter, "Send question").waitFor();
    writeFileSync(
      join(output, "cleared-question.json"),
      JSON.stringify(
        {
          run_id: run,
          priorDraft: draft,
          original: clarification,
          standalone,
          message: outgoing[0],
          analysis,
          availableQuestions: sv.studio!.questions,
          clientBrief: cv.brief,
          studioBrief: sv.brief,
          clientVersion: cv.version,
          studioVersion: sv.version,
        },
        null,
        2,
      ) + "\n",
    );
  });
}
