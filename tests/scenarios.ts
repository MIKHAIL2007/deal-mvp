import { presentation025 } from "./presentation-025";
import { approvalsScenario, openClarificationScenario } from "./approvals";
import { reviewCard } from "./browser";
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
import { englishScenario } from "./english";
import { themeScenario } from "./theme";
import { workScopeScenario } from "./work-scope";
import { deviceRolesScenario } from "./device-roles";
import { videoPricingScenario } from "./video-pricing";
import { passportScenario, categoryCorrectionScenario } from "./passport";
import { proposalMotionScenario } from "./proposal-motion";
import {
  coordinatedLayoutsScenario,
  photoAndLayoutScenario,
} from "./coordinated-layouts";
import { reviewScenarios } from "./review";
try {
  await ready();
  await presentation025();
  await approvalsScenario();
  await openClarificationScenario();
  await photoAndLayoutScenario();
  await coordinatedLayoutsScenario();
  await proposalMotionScenario();
  await passportScenario();
  await videoPricingScenario();
  await categoryCorrectionScenario();
  await englishScenario();
  await editableQuestionsScenario();
  await themeScenario();
  await check("S1", async () => {
    const c = await begin(),
      s = await open(url(runOf(c), "studio"));
    await share(c);
    const theme = await result(c, initialRequest);
    assert.match(
      await theme.innerText(),
      /I usually prefer a light background/,
    );
    await stateField(c, "theme");
    await reviewCard(theme);
    await isText(brief(s, "theme"), "Dark");
    await button(s, "Send question").click();
    await c
      .getByText(
        "Do you need us to build the page? Which screen sizes should we design for?",
        {
          exact: true,
        },
      )
      .waitFor();
    await send(c, exampleMessage);
    const a = await result(c, exampleMessage);
    await stateField(c, "work");
    await stateField(c, "formats");
    assert.match(await a.innerText(), /Mobile and desktop layouts/);
    assert.match(await a.innerText(), /Design only/);
    await reviewCard(a);
    await isText(brief(s, "formats"), "Mobile and desktop layouts");
    await isText(brief(s, "work"), "Design only");
    await offerTab(s);
    await s.getByText("Estimate details", { exact: true }).click();
    assert.match(await s.locator(".examples").innerText(), /4 h/);
    assert.match(await s.locator(".examples").innerText(), /6 h/);
    assert.equal(await s.getByLabel("Price (€)").inputValue(), "250");
    assert.deepEqual((await get(s, "studio")).studio?.range, [20000, 30000]);
    await editAndSend(s, "275");
    await button(c, "Accept proposal").click();
    await c.reload();
    await s.reload();
    await isText(c.getByTestId("offer"), "Anna accepted version 1");
    await isText(s.getByTestId("offer"), "Anna accepted version 1");
    const cv = await get(c),
      sv = await get(s, "studio");
    assert.deepEqual(cv.offer, sv.offer);
    assert.equal(cv.offer!.cents, 27500);
    assert.equal(cv.offer!.due, "2026-12-11");
    assert.equal(cv.accepted, 1);
    assert.equal(sv.stage, "accepted");
    assert.ok(!cv.offer!.scope.includes("animation"));
    await c.screenshot({ path: join(output, "accepted.png") });
  });
  await check("S2", async () => {
    for (const [index, msg, expected] of [
      [
        0,
        "Some visitors will open the page on a phone, others on a computer. Prepare both versions.",
        "Mobile and desktop layouts",
      ],
      [
        1,
        "Drop the desktop version. Keep a single layout for smartphones.",
        "Mobile layout",
      ],
    ] as const) {
      const c = await begin(),
        s = await open(url(runOf(c), "studio"));
      const neutral = "We are planning a page for a new course.";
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
      await isText(brief(s, "formats"), "Open");
      await stateField(c, "formats");
      if (index === 0) {
        await reviewCard(a);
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
    const text = "We are planning a page for our spring workshop.",
      hidden = "I usually prefer a light background";
    await c.getByText("View source", { exact: true }).first().click();
    await c.getByText("Lectures on Light", { exact: true }).waitFor();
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
        input.format.properties.answer.enum.includes("Unspecified") ||
        input.format.properties.answer.enum.includes("dark")
      ) {
        assert.equal(prompt, text);
      } else if (
        input.format.properties.answer.enum.includes("include animation")
      ) {
        assert.deepEqual(prompt.split("\n").slice(0, 2), [
          'Background (reference only): {"previous_question":null}',
          "LATEST statement: «" + text + "»",
        ]);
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
    assert.ok(!JSON.stringify(client).includes("Typography"));
    assert.equal(client.offer!.cents, 19000);
  });
  await check("S4", async () => {
    const c = await begin(),
      neutral = "We are planning a seminar page.";
    await share(c, neutral);
    await result(c, neutral);
    const before = await get(c),
      msg = "Make a desktop layout only.";
    setFault(true);
    await send(c, msg);
    const failure = await result(c, msg, "error");
    assert.match(await failure.innerText(), /Model unavailable/);
    assert.equal((await get(c)).version, before.version);
    await button(failure, "Try practice example").click();
    const sample = await result(c, exampleMessage);
    assert.match(await sample.innerText(), /Practice example/);
    assert.equal((await get(c)).version, before.version);
    setFault(false);
    await button(failure, "Retry analysis").click();
    const recovered = await result(c, msg, "suggested", 2);
    assert.match(await recovered.innerText(), /Live model/);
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
      "Desktop layout",
    );
    assert.equal(v.version, before.version);
  });
  await check("S5", async () => {
    const c = await begin(),
      neutral = initialRequest;
    await share(c, neutral);
    await result(c, neutral);
    const run = runOf(c),
      old = await open(url(run, "studio"));
    const oldChange = await result(old, neutral),
      snapshot = await get(old, "studio"),
      api = "**/api/runs/" + run + "/client";
    // Hold refreshes in this tab, as on a slow connection, until its command reaches the server.
    await old.route("**/api/runs/" + run + "/studio", (r) =>
      r.fulfill({ json: snapshot }),
    );
    const newer = "Use a light theme for this course.";
    await send(c, newer);
    const liveStudio = await open(url(run, "studio"));
    await button(await result(liveStudio, newer), "Approve change").click();
    await isText(brief(c, "theme"), "Light");
    await button(oldChange, "Approve change").click();
    await isText(old.getByRole("alert"), "The brief has changed");
    await old.unroute("**/api/runs/" + run + "/studio");
    await isText(brief(old, "theme"), "Light");
    const s = await open(url(run, "studio"));
    await editAndSend(s, "210", "Course page layout");
    await button(c, "Accept proposal").waitFor();
    const firstOffer = await get(c);
    await c.route(api, (r) => r.fulfill({ json: firstOffer }));
    await s.getByLabel("Price (€)").fill("225");
    await button(s, "Send revised proposal").click();
    await isText(s.getByTestId("offer"), "Version 2");
    await button(c, "Accept proposal").click();
    await isText(c.getByRole("alert"), "new version");
    await c.unroute(api);
    await isText(c.getByTestId("offer"), "Version 2");
    const acceptAgain = await open(url(run));
    await button(acceptAgain, "Accept proposal").waitFor();
    const currentOffer = await get(acceptAgain);
    await acceptAgain.route(api, (r) => r.fulfill({ json: currentOffer }));
    await button(c, "Accept proposal").click();
    await isText(c.getByTestId("offer"), "Anna accepted version 2");
    await button(acceptAgain, "Accept proposal").click();
    await acceptAgain.unroute(api);
    await isText(acceptAgain.getByTestId("offer"), "Anna accepted version 2");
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
    await button(c, "New order").click();
    await button(c, "Mira").click();
    await c.getByRole("heading", { name: "Mira", exact: true }).waitFor();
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
    await button(c, "Expand Client").click();
    assert.equal(await s.isVisible(), false);
    await reviewCard(await result(c, initialRequest));
    await isText(brief(work, "theme"), "Dark");
    await send(
      c,
      "Design only. Please provide layouts for mobile and desktop.",
    );
    const a = await result(
      c,
      "Design only. Please provide layouts for mobile and desktop.",
    );
    await isText(brief(c, "formats"), "Open");
    assert.match(await a.innerText(), /Mobile and desktop layouts/);
    const applied = c.locator('[data-status="applied"]').first();
    const header = await applied.locator(".ai-head").boundingBox();
    const title = await applied.locator(".change-title").boundingBox();
    assert.ok(
      header && title && title.y >= header.y + header.height,
      "The applied change heading must appear below its author",
    );
    await a.scrollIntoViewIfNeeded();
    await p.screenshot({ path: join(output, "presentation.png") });
    await reviewCard(a);
    await isText(brief(work, "formats"), "Mobile and desktop layouts");
    await button(c, "Show both roles").click();
    await isText(brief(s, "formats"), "Mobile and desktop layouts");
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
    await work.getByRole("link", { name: "Client", exact: true }).click();
    await button(work, "Accept proposal").waitFor();
    await p.setViewportSize({ width: 390, height: 844 });
    assert.equal(await s.isVisible(), false);
    await p.getByRole("link", { name: "Studio", exact: true }).click();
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
  console.log("Evidence:", output);
} finally {
  await close();
}
