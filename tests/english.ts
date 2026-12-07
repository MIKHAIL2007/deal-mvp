import assert from "node:assert/strict";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import {
  clarification,
  exampleMessage,
  initialRequest,
  type Brief,
  type Role,
} from "../shared/types";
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
} from "./browser";

export async function englishScenario() {
  await check("english", async () => {
    const notes: object[] = [];
    const p = await begin(true);
    await p.setViewportSize({ width: 1536, height: 960 });
    const c = p.locator("[data-role=client]"),
      s = p.locator("[data-role=studio]"),
      run = runOf(p);
    const states = async (version: number, expected: Brief) => {
      for (const [role, pane] of [
        ["client", c],
        ["studio", s],
      ] as const) {
        await pane
          .getByTestId("brief")
          .getByText("v" + version, { exact: true })
          .waitFor();
        for (const field of ["theme", "work", "formats", "motion"] as const)
          assert.equal(
            await brief(pane, field).innerText(),
            expected[field] ?? "Open",
          );
        const view = await get(p, role);
        assert.equal(view.version, version);
        assert.deepEqual(view.brief, expected);
        assert.deepEqual(
          view.shared.map((pref) => pref.label),
          ["I usually prefer a light background"],
        );
      }
      return {
        client: { version, brief: expected },
        studio: { version, brief: expected },
      };
    };
    async function record(page: typeof p, input: string, expected: Brief) {
      const view = await get(page),
        m = view.messages.findLast((m) => m.body === input)!;
      const a = view.analyses.find((a) => a.messageId === m.id)!;
      const calls = observed.filter((call) => call.messageId === m.id);
      assert.ok(
        calls.length &&
          calls.every((call) => call.reply?.model === actualModel),
      );
      assert.equal(a.mode, "live");
      assert.equal(a.model, actualModel);
      const fields = Object.fromEntries(
        a.changes.map((c) => [c.field, c.value]),
      );
      const observation = {
        run_id: view.run,
        input,
        analysis_id: a.id,
        mode: a.mode,
        model: a.model,
        replies: calls.map((call) => ({
          input: JSON.parse(call.wire).messages[1].content,
          ...call.reply,
        })),
        fields: a.changes,
        studioQuestion: (await get(page, "studio")).analyses.find(
          (item) => item.id === a.id,
        )?.question,
        card: await (
          await result(page.locator("[data-role=client]"), input)
        ).innerText(),
      };
      notes.push(observation);
      writeFileSync(
        join(output, "english.json"),
        JSON.stringify(notes, null, 2) + "\n",
      );
      assert.deepEqual(fields, expected);
      if (input === exampleMessage)
        assert.equal(observation.studioQuestion, "");
      assert.ok(a.changes.every((change) => input.includes(change.quote)));
    }
    assert.equal(
      await c.getByLabel("What do you need from the studio?").inputValue(),
      initialRequest,
    );
    await share(c, initialRequest);
    const themeCard = await result(c, initialRequest);
    await record(p, initialRequest, { theme: "Dark" });
    const baseline = await states(1, {});
    await button(themeCard, "Apply to brief").click();
    const themed = await states(2, { theme: "Dark" });
    await button(s.locator('[data-source="initial"]'), "Edit question").click();
    const editor = s.getByRole("textbox", { name: "Message", exact: true });
    const edited =
      clarification + "\nCould you also send us a link to your current site?";
    assert.equal(await editor.inputValue(), clarification);
    await editor.fill(edited);
    assert.equal(await button(s, "Send question").count(), 0);
    assert.equal((await get(p)).messages.length, 1);
    await button(s, "Send edited question").click();
    await c
      .locator(".bubble")
      .filter({ hasText: "your current site?" })
      .waitFor();
    assert.deepEqual(
      (await get(p)).messages
        .filter((m) => m.role === "studio")
        .map((m) => m.body),
      [edited],
    );
    await send(c, exampleMessage);
    const revisions = await result(c, exampleMessage);
    const changes = {
      work: "Design only",
      formats: "Mobile and desktop layouts",
    };
    await record(p, exampleMessage, changes);
    await states(2, { theme: "Dark" });
    await button(revisions, "Apply to brief").click();
    const finalBrief = await states(3, { theme: "Dark", ...changes });
    await button(s, "Proposal").click();
    await s.getByText("Estimate details", { exact: true }).click();
    assert.deepEqual(
      (await get(p, "studio")).studio!.matches.map((m) => m.hours),
      [4, 6],
    );
    assert.deepEqual((await get(p, "studio")).studio!.range, [20000, 30000]);
    const price = s.getByLabel("Price (€)");
    assert.equal(await price.inputValue(), "250");
    assert.ok(
      (await s.locator(".estimate-price").innerText()).includes("€200"),
    );
    assert.ok((await s.locator(".examples").innerText()).includes("6 h × €50"));
    const requirement = "We need a landing page for our new course.";
    await button(
      s.locator(".source-line").filter({ hasText: requirement }),
      "Include",
    ).click();
    const scope = await s
      .getByRole("textbox", { name: "Scope of work", exact: true })
      .inputValue();
    assert.ok(scope.includes(requirement));
    await price.fill("275");
    await s.getByLabel("Delivery date").fill("2026-12-11");
    assert.equal((await get(p)).offer, null);
    await button(s, "Send proposal").click();
    const mobile = await open(url(run, "studio", true));
    await mobile.setViewportSize({ width: 390, height: 844 });
    await mobile.getByRole("link", { name: "Client", exact: true }).click();
    const mobileClient = mobile.locator("[data-role=client]");
    const mobileAccept = button(mobileClient, "Accept proposal");
    await mobileAccept.scrollIntoViewIfNeeded();
    const bounds = await mobileAccept.boundingBox();
    assert.ok(
      bounds &&
        bounds.x >= 0 &&
        bounds.x + bounds.width <= 390 &&
        bounds.y >= 0 &&
        bounds.y + bounds.height <= 844,
    );
    assert.ok(
      await mobileClient
        .getByTestId("offer")
        .getByText("11 December 2026", { exact: true })
        .isVisible(),
    );
    const fits = () =>
      mobile.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
    assert.ok(await fits());
    assert.equal(await mobile.locator("[data-role=studio]").isVisible(), false);
    await mobile.screenshot({ path: join(output, "mobile-review.png") });
    await button(c, "Accept proposal").click();
    await c.getByText("Anna accepted version 1", { exact: true }).waitFor();
    await p.reload();
    for (const role of ["client", "studio"] as Role[]) {
      const pane = p.locator("[data-role=" + role + "]");
      const card = pane.getByTestId("offer");
      await card
        .getByText("Anna accepted version 1", { exact: true })
        .waitFor();
      assert.equal(await card.locator(".scope").textContent(), scope);
      assert.ok((await card.innerText()).includes("€275"));
      assert.ok((await card.innerText()).includes("11 December 2026"));
      assert.doesNotMatch(await pane.innerText(), /\p{Script=Cyrillic}/u);
    }
    const cv = await get(p),
      sv = await get(p, "studio");
    assert.deepEqual(cv.offer, sv.offer);
    assert.equal(cv.offer?.cents, 27500);
    assert.equal(cv.offer?.due, "2026-12-11");
    assert.equal(cv.accepted, 1);
    assert.equal(sv.accepted, 1);
    const [left, right] = await Promise.all([c.boundingBox(), s.boundingBox()]);
    assert.ok(left && right && right.x >= left.x + left.width);
    assert.equal(await p.evaluate(() => visualViewport?.scale), 1);
    await p.screenshot({ path: join(output, "presentation-accepted.png") });
    await mobile.reload();
    await mobileClient
      .getByText("Anna accepted version 1", { exact: true })
      .waitFor();
    assert.ok(await fits());
    await mobile.screenshot({ path: join(output, "mobile-accepted.png") });
    notes.push({
      run_id: run,
      baseline,
      themed,
      finalBrief,
      edited,
      estimate: sv.studio!.range,
      offer: cv.offer,
      accepted: cv.accepted,
      desktopWidth: 1536,
      mobileWidth: 390,
    });
    for (const [input, expected] of [
      [
        "The Figma designs are ready. We only need you to build the page in HTML and CSS.",
        { work: "Implementation only" },
      ],
      ["Add a photo of a dark laptop to the hero section.", {}],
      [
        "Our mockups are approved. Please turn them into a working website.",
        { work: "Implementation only" },
      ],
    ] as const) {
      const page = await begin();
      await share(page, input);
      const card = await result(page, input);
      await record(page, input, expected);
      const studio = await open(url(runOf(page), "studio"));
      const both = async (version: number, fields: Brief) => {
        for (const [pane, role] of [
          [page, "client"],
          [studio, "studio"],
        ] as const) {
          await pane
            .getByTestId("brief")
            .getByText("v" + version, { exact: true })
            .waitFor();
          for (const field of ["work", "theme", "formats", "motion"] as const)
            assert.equal(
              await brief(pane, field).innerText(),
              fields[field] ?? "Open",
            );
          const v = await get(pane, role);
          assert.equal(v.version, version);
          assert.deepEqual(v.brief, fields);
        }
      };
      await both(1, {});
      if (Object.keys(expected).length) {
        await button(card, "Apply to brief").click();
      } else {
        assert.equal(await button(card, "Apply to brief").count(), 0);
      }
      await Promise.all([page.reload(), studio.reload()]);
      const version = Object.keys(expected).length ? 2 : 1;
      await both(version, expected);
      Object.assign(notes.at(-1)!, {
        before: {
          client: { version: 1, brief: {} },
          studio: { version: 1, brief: {} },
        },
        afterRefresh: {
          client: { version, brief: expected },
          studio: { version, brief: expected },
        },
      });
      writeFileSync(
        join(output, "english.json"),
        JSON.stringify(notes, null, 2) + "\n",
      );
    }
  });
}
