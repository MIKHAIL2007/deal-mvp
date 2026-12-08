import assert from "node:assert/strict";
import { writeFileSync } from "node:fs";
import { join } from "node:path";

import {
  begin,
  button,
  check,
  editAndSend,
  get,
  observed,
  open,
  output,
  restartApp,
  result,
  runOf,
  send,
  url,
} from "./browser";
import { setup } from "./passport";
import type { Role } from "../shared/types";

const opening =
  "Edit a thirty-second video without captions, using a gentle editing pace.";
const request = "Please add subtitles to the finished film.";
const tentative = "Maybe we should add subtitles?";
const group = "approvals";
const filename = "Mira-editing-notes.txt";
const material =
  "I prefer long takes in my films.\nI usually prefer acoustic music in my videos.";

export async function approvalsScenario() {
  await check(group, async () => {
    const notes: object[] = [];
    function record(data: object) {
      notes.push(data);
      writeFileSync(
        join(output, "approvals.json"),
        JSON.stringify(notes, null, 2) + "\n",
      );
    }
    async function fresh(present = false, passport = false) {
      const page = await begin(present);
      await setup(page, group, opening, "video", "splice");
      const run = runOf(page),
        other = present ? page : await open(url(run, "studio"));
      const client = page.locator('[data-role="client"]'),
        studio = other.locator('[data-role="studio"]');
      if (passport) {
        await client.locator("input[type=file]").setInputFiles({
          name: filename,
          mimeType: "text/plain",
          buffer: Buffer.from(material),
        });
        await button(client, "Analyse preferences").click();
        const long = client.getByRole("checkbox", { name: /long takes/i });
        await long.check();
        await client.getByText("Share with Splice · 1 of 2 selected").waitFor();
        const row = client
          .locator(".pref-edit")
          .filter({ hasText: /long takes/i });
        const menu = button(row, "Preference actions");
        await menu.focus();
        await menu.press("Enter");
        await row.scrollIntoViewIfNeeded();
        await page.screenshot({ path: join(output, "preference-menu.png") });
        await button(row, "Delete preference").focus();
        await button(row, "Delete preference").press("Enter");
        await button(row, "Confirm deletion").waitFor();
        await row.scrollIntoViewIfNeeded();
        await page.screenshot({ path: join(output, "preference-delete.png") });
        await button(row, "Cancel").press("Escape");
        assert.equal(await menu.getAttribute("aria-expanded"), "false");
      }
      await button(client, "Share brief").click();
      const card = await result(studio, opening);
      const a = (await get(page)).analyses.at(-1)!;
      assert.deepEqual(
        Object.fromEntries(a.changes.map((c) => [c.field, c.value])),
        {
          duration: "30 seconds",
          captions: "No captions",
          pace: "Gentle pace",
        },
      );
      await button(card, "Approve change").click();
      await client
        .getByTestId("brief")
        .getByText("v2", { exact: true })
        .waitFor();
      return { page, other, client, studio, run };
    }
    type Order = Awaited<ReturnType<typeof fresh>>;
    async function capture(
      o: Order,
      input: string,
      stage: string,
      status: string,
      picture?: string,
    ) {
      const states = [];
      for (const role of ["client", "studio"] as const) {
        const pane = o[role],
          page = role === "client" ? o.page : o.other;
        const card = await result(pane, input, status);
        const v = await get(page, role),
          a = v.analyses.findLast(
            (x) =>
              x.messageId === v.messages.findLast((m) => m.body === input)?.id,
          )!;
        await pane
          .getByTestId("brief")
          .getByText("v" + v.version, { exact: true })
          .waitFor();
        if (picture) {
          await card.scrollIntoViewIfNeeded();
          await page.screenshot({
            path: join(output, picture + "-" + role + ".png"),
          });
        }
        states.push({
          role,
          card: await card.innerText(),
          actions: await card.getByRole("button").allTextContents(),
          brief: v.brief,
          version: v.version,
          costs: v.costs,
          shared: v.shared,
          analysis: a,
        });
      }
      const a = states[0].analysis;
      assert.deepEqual(states[0].brief, states[1].brief);
      assert.deepEqual(states[0].costs, states[1].costs);
      assert.equal(states[0].version, states[1].version);
      const replies = observed
        .filter((call) => call.messageId === a.messageId)
        .map((call) => ({ request: JSON.parse(call.wire), reply: call.reply }));
      assert.ok(
        replies.length && replies.every((c) => c.reply?.model === a.model),
      );
      record({
        run_id: o.run,
        input,
        stage,
        mode: a.mode,
        model: a.model,
        replies,
        states,
      });
      return { a, states };
    }
    function api(o: Order, role: Role, action: string, id: string) {
      return o.page.request.post(
        new URL("/api/runs/" + o.run + "/" + role + "/" + action, o.page.url())
          .href,
        { data: { id } },
      );
    }
    async function price(o: Order, version: number, captions: string) {
      for (const role of ["client", "studio"] as const) {
        const v = await get(o.page, role);
        assert.equal(v.version, version);
        assert.equal(v.brief.captions, captions);
        assert.equal(v.costs!.length, version - 1);
        assert.deepEqual(
          v.costs!.at(-1)?.after,
          captions === "Include captions" ? [24000, 30000] : [18000, 24000],
        );
      }
    }
    for (const present of [false, true]) {
      const o = await fresh(present, !present);
      await send(o.client, request);
      const { a, states } = await capture(
        o,
        request,
        "awaiting",
        "suggested",
        present ? "present-waiting" : "waiting",
      );
      assert.deepEqual(a.changes, [
        { field: "captions", value: "Include captions", quote: request },
      ]);
      assert.match(
        states[0].card,
        /You requested captions · Waiting for Splice/,
      );
      assert.deepEqual(states[0].actions, []);
      assert.deepEqual(states[1].actions, ["Approve change", "Decline"]);
      assert.deepEqual(a.preview?.after, [24000, 30000]);
      await price(o, 2, "No captions");
      if (!present) {
        for (const action of ["apply", "approve", "decline"]) {
          const response = await api(o, "client", action, a.id);
          record({
            stage: "self-decision",
            run_id: o.run,
            action,
            status: response.status(),
            response: await response.json(),
          });
          assert.equal(response.status(), 403);
        }
        await button(o.studio, "Proposal").click();
        const draft = await o.studio
          .getByRole("textbox", { name: "Scope of work", exact: true })
          .inputValue();
        assert.match(draft, /No captions/);
        assert.doesNotMatch(draft, /Include captions/);
        await restartApp();
        await Promise.all([o.page.reload(), o.other.reload()]);
        await capture(o, request, "after restart", "suggested");
        const unrelated = "Thank you for the update.";
        await send(o.client, unrelated);
        await result(o.client, unrelated);
        assert.equal((await get(o.page)).analyses.at(-1)!.changes.length, 0);
      }
      await button(await result(o.studio, request), "Approve change").click();
      await o.page.reload();
      if (!present) await o.other.reload();
      const done = await capture(
        o,
        request,
        "approved",
        "applied",
        present ? "present-approved" : "approved",
      );
      assert.match(
        done.states[0].card,
        /Requested by Mira · Approved by Splice/,
      );
      await price(o, 3, "Include captions");
      assert.equal(done.states[0].costs!.at(-1)!.afterMessage, a.messageId);
      const repeated = await api(o, "studio", "approve", a.id);
      record({
        stage: "repeated decision",
        run_id: o.run,
        status: repeated.status(),
        cost_entries: (await get(o.page)).costs!.length,
      });
      assert.ok(repeated.ok());
      if (!present) {
        await o.other.setViewportSize({ width: 390, height: 844 });
        await o.studio.getByTestId("brief").scrollIntoViewIfNeeded();
        assert.ok(
          await o.other.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
        );
        await o.other.screenshot({ path: join(output, "mobile-390.png") });
        await o.other.setViewportSize({ width: 1440, height: 940 });
      }
      await editAndSend(o.studio, "275");
      await button(o.client, "Accept proposal").click();
      await o.client
        .getByText("Mira accepted version 1", { exact: true })
        .waitFor();
      await o.page.reload();
      if (!present) await o.other.reload();
      for (const role of ["client", "studio"] as const) {
        await o[role]
          .getByTestId("offer")
          .getByText("€275", { exact: true })
          .waitFor();
        const v = await get(o.page, role);
        assert.equal(v.accepted, 1);
        assert.equal(v.offer!.briefVersion, 3);
        assert.match(v.offer!.scope, /Include captions/);
        record({ stage: "accepted", run_id: o.run, role, offer: v.offer });
      }
      if (!present) {
        const owner = (await get(o.page)).client!,
          long = owner.memories.find((m) => /long takes/i.test(m.label))!,
          music = owner.memories.find((m) => /music/i.test(m.label))!;
        await setup(o.page, group, opening, "video", "meridian");
        const second = runOf(o.page);
        await o.client.getByRole("checkbox", { name: music.label }).check();
        await button(o.client, "Share brief").click();
        const otherStudio = await open(url(second, "studio"));
        for (const [page, name, shown, hidden] of [
          [o.other, "Splice", long, music],
          [otherStudio, "Meridian", music, long],
        ] as const) {
          const v = await get(page, "studio");
          await page.getByText("Shared by Mira", { exact: true }).waitFor();
          await page
            .locator(".permission-list")
            .getByText(shown.label, { exact: true })
            .waitFor();
          const screen = await page.locator("main").innerText(),
            response = JSON.stringify(v);
          assert.ok(!("budget" in owner));
          for (const privateText of [
            hidden.label,
            filename,
            material,
            "1 of 2",
          ])
            assert.ok(
              !screen.includes(privateText) && !response.includes(privateText),
              privateText,
            );
          assert.deepEqual(v.shared, [{ id: shown.id, label: shown.label }]);
          record({
            stage: "passport",
            studio: name,
            run_id: v.run,
            shared: v.shared,
            screen,
            response: v,
          });
        }
      }
    }
    for (const answer of [
      "Yes, please add them",
      "No, leave them out",
      "I haven’t decided yet",
    ]) {
      const o = await fresh();
      await send(o.client, tentative);
      const positive = answer.startsWith("Yes");
      const q = await capture(
        o,
        tentative,
        "clarification",
        "suggested",
        positive ? "question" : undefined,
      );
      assert.ok(q.a.prompt);
      assert.deepEqual(q.a.changes, []);
      assert.equal(q.states[1].actions.includes("Approve change"), false);
      await o.page.reload();
      if (positive) {
        const other = "The event begins on Friday.";
        await send(o.client, other);
        const nonanswer = await capture(o, other, "unrelated", "suggested");
        assert.deepEqual(nonanswer.a.changes, []);
        assert.equal(
          (await get(o.page)).analyses.find((a) => a.id === q.a.id)?.resolvedBy,
          null,
          "An unrelated reply cannot resolve the question",
        );
      }
      await send(o.client, answer);
      const reply = await capture(o, answer, "answer", "suggested");
      assert.equal(reply.a.replyTo, q.a.id);
      assert.equal(reply.a.changes.length, positive ? 1 : 0);
      const question = (await get(o.page)).analyses.find(
        (a) => a.id === q.a.id,
      )!;
      assert.equal(Boolean(question.resolvedBy), !answer.includes("decided"));
      await price(o, 2, "No captions");
      if (positive) {
        await button(await result(o.studio, answer), "Approve change").click();
        await price(o, 3, "Include captions");
      }
    }
    {
      const o = await fresh();
      await send(o.client, request);
      const old = (await capture(o, request, "earlier request", "suggested")).a;
      const newer = "Make the final cut sixty seconds long.";
      await send(o.client, newer);
      const next = (await capture(o, newer, "competing requests", "suggested"))
        .a;
      const duplicateStudio = await open(url(o.run, "studio"));
      const decisions = await Promise.all(
        [o.other, duplicateStudio].map((p) =>
          p.request.post(
            new URL("/api/runs/" + o.run + "/studio/approve", p.url()).href,
            { data: { id: next.id } },
          ),
        ),
      );
      assert.ok(decisions.every((r) => r.ok()));
      const staleResponse = await api(o, "studio", "apply", old.id);
      record({
        stage: "concurrent and stale",
        run_id: o.run,
        duplicate: decisions.map((r) => r.status()),
        stale: staleResponse.status(),
        response: await staleResponse.json(),
      });
      assert.equal(staleResponse.status(), 409);
      await o.page.reload();
      await o.other.reload();
      const stale = await capture(
        o,
        request,
        "stale after concurrent decisions",
        "suggested",
      );
      assert.match(stale.states[1].card, /needs review/);
      assert.equal(stale.states[1].actions.includes("Approve change"), false);
      const v = await get(o.page, "studio");
      assert.equal(v.version, 3);
      assert.equal(v.costs!.length, 2);
      assert.equal(v.costs!.at(-1)?.afterMessage, next.messageId);
      assert.equal(v.brief.captions, "No captions");
    }
    for (const [input, kind] of [
      ["Would you please add subtitles to the final cut?", "request"],
      ["How much extra would subtitles cost?", "info"],
      ["Could you tell me the price of an edit with subtitles?", "info"],
      ["Please put captions on the exhibition cut.", "request"],
      [request, "decline"],
      ["Add captions to our final video.", "studio"],
      ["What time can you send the footage?", "studio-info"],
    ]) {
      const o = await fresh(),
        author = kind.startsWith("studio") ? "studio" : "client",
        reviewer = author === "client" ? "studio" : "client";
      await send(o[author], input);
      const { a } = await capture(o, input, kind, "suggested");
      await price(o, 2, "No captions");
      if (kind.endsWith("info")) {
        assert.equal(a.changes.length, 0);
        assert.ok(!a.prompt);
        continue;
      }
      assert.deepEqual(
        a.changes.map((c) => [c.field, c.value]),
        [["captions", "Include captions"]],
      );
      await button(
        await result(o[reviewer], input),
        kind === "decline" ? "Decline" : "Approve change",
      ).click();
      const done = await capture(
        o,
        input,
        "decision",
        kind === "decline" ? "declined" : "applied",
      );
      if (kind === "decline")
        assert.match(done.states[0].card, /Declined by Splice/);
      await price(
        o,
        kind === "decline" ? 2 : 3,
        kind === "decline" ? "No captions" : "Include captions",
      );
    }
  });
}

export async function openClarificationScenario() {
  const name = "open-clarification";
  await check(name, async () => {
    const page = await begin();
    await setup(page, name, opening, "video", "splice");
    const run = runOf(page),
      studio = await open(url(run, "studio"));
    await button(page, "Share brief").click();
    await button(await result(studio, opening), "Approve change").click();
    await page.getByTestId("brief").getByText("v2", { exact: true }).waitFor();
    const input =
      "Maybe we should change the duration, but I’m not sure what length to choose.";
    await send(page, input);
    const question = await result(page, input),
      a = (await get(page)).analyses.at(-1)!;
    assert.equal(
      a.prompt,
      "Should the final edit be 30 or 60 seconds?",
      await question.innerText(),
    );
    assert.equal(a.changes.length, 0);
    const waiting = await (await result(studio, input)).innerText();
    assert.doesNotMatch(waiting, /Approve change/);
    await page.reload();
    const choice = "Please make the final edit sixty seconds long.";
    await send(page, choice);
    const card = await result(studio, choice),
      before = await get(page);
    const b = before.analyses.at(-1)!;
    assert.equal(b.replyTo, a.id);
    assert.deepEqual(b.changes, [
      { field: "duration", value: "60 seconds", quote: choice },
    ]);
    assert.equal(
      before.analyses.find((x) => x.id === a.id)?.resolvedBy,
      b.messageId,
    );
    await button(card, "Approve change").click();
    await Promise.all([page.reload(), studio.reload()]);
    const both = [];
    for (const [role, pane] of [
      ["client", page],
      ["studio", studio],
    ] as const) {
      await pane
        .getByTestId("brief")
        .getByText("v3", { exact: true })
        .waitFor();
      const v = await get(pane, role);
      assert.equal(v.brief.duration, "60 seconds");
      both.push({
        role,
        brief: v.brief,
        version: v.version,
        card: await (await result(pane, choice, "applied")).innerText(),
      });
    }
    writeFileSync(
      join(output, "open-clarification.json"),
      JSON.stringify(
        {
          run_id: run,
          input,
          choice,
          question: a,
          waiting,
          request: b,
          before: before.brief,
          both,
          calls: observed
            .filter((c) => [a.messageId, b.messageId].includes(c.messageId))
            .map((c) => ({ request: JSON.parse(c.wire), reply: c.reply })),
        },
        null,
        2,
      ) + "\n",
    );
  });
}
