import { reviewCard } from "./browser";
import assert from "node:assert/strict";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import type { Page } from "playwright";
import {
  actualModel,
  begin,
  button,
  check,
  get,
  observed,
  offerTab,
  open,
  output,
  result,
  runOf,
  send,
  url,
  visibleBrief,
} from "./browser";
import { setup } from "./passport";

const group = "proposal-motion";
const opening = "Please design our website with a dark theme.";
const revised = "Gentle animation is welcome";
const decision = "For this project, please include animation on the website.";
const save = (name: string, value: unknown) =>
  writeFileSync(
    join(output, name + ".json"),
    JSON.stringify(value, null, 2) + "\n",
  );

async function offerAfterReload(
  page: Page,
  role: "client" | "studio",
  accepted: boolean,
) {
  await page.reload();
  const card = page.getByTestId("offer");
  await card
    .getByRole("heading", {
      name: accepted ? "Accepted proposal" : "Studio proposal",
      exact: true,
    })
    .waitFor();
  await card.getByText("€280", { exact: true }).waitFor();
  const view = await get(page, role);
  assert.equal(view.stage, accepted ? "accepted" : "sent");
  assert.equal(view.accepted, accepted ? 1 : null);
  const scope = await card.locator(".scope").textContent();
  assert.equal(scope, view.offer!.scope);
  assert.equal(view.offer!.version, 1);
  assert.equal(view.offer!.cents, 28000);
  assert.equal(view.offer!.briefVersion, view.version);
  return {
    scope,
    offer: view.offer,
    brief: view.brief,
    version: view.version,
    accepted: view.accepted,
  };
}

export async function proposalMotionScenario() {
  await check(group, async () => {
    // Start with the regression so an unpatched 019 fails in the editor.
    for (const scenario of [
      "edited",
      "original",
      "hidden",
      "override",
    ] as const) {
      const client = await begin();
      await setup(client, group, opening, "web", "forma", "personal", "anna");
      const run = runOf(client);
      const studio = await open(url(run, "studio"));
      const label = scenario === "edited" ? revised : "No animation";
      if (scenario === "edited") {
        const memory = client
          .locator(".pref-edit")
          .filter({ hasText: "No animation" });
        await button(memory, "Preference actions").click();
        await button(memory, "Edit preference").click();
        await client.getByLabel("Preference summary").fill(revised);
        await button(client, "Save preference").click();
      }
      const checkbox = client.getByRole("checkbox", {
        name: label,
        exact: true,
      });
      await checkbox.setChecked(scenario !== "hidden");
      assert.equal(await checkbox.isChecked(), scenario !== "hidden");
      await client
        .getByLabel("What do you need from the studio?")
        .fill(opening);
      await button(client, "Share brief").click();
      const card = await result(client, opening);
      const initial = await get(client);
      assert.equal(initial.version, 1);
      assert.deepEqual(initial.brief, {});
      await reviewCard(card);
      await studio
        .getByTestId("brief")
        .getByText("v2", { exact: true })
        .waitFor();
      const snapshot = scenario === "hidden" ? [] : [{ id: "still", label }];
      const web = await get(studio, "studio");
      assert.deepEqual(web.shared, snapshot);
      assert.equal(web.brief.theme, "Dark");
      assert.equal(
        (await visibleBrief(studio, "studio", "motion")).displayed,
        "Open",
      );
      if (scenario === "hidden")
        await studio
          .getByText("No preference history shared for this service.", {
            exact: true,
          })
          .waitFor();
      else
        await studio
          .locator(".permission-list")
          .getByText(label, { exact: true })
          .waitFor();

      if (scenario === "override") {
        await send(client, decision);
        const update = await result(client, decision);
        assert.equal((await get(client)).brief.motion, undefined);
        await reviewCard(update);
        await studio
          .getByTestId("brief")
          .getByText("v3", { exact: true })
          .waitFor();
      }
      const finalMotion =
        scenario === "override" ? "Include animation" : "Open";
      const before = {
        client: await visibleBrief(client, "client", "motion"),
        studio: await visibleBrief(studio, "studio", "motion"),
      };
      assert.deepEqual(before.client, before.studio);
      assert.equal(before.studio.displayed, finalMotion);
      const owner = await get(client);
      assert.equal(
        owner.client!.memories.find((p) => p.id === "still")?.label,
        label,
      );
      const messages = owner.messages.map((m) => m.id);
      const requests = observed
        .filter((call) => messages.includes(call.messageId))
        .map((call) => {
          const request = JSON.parse(call.wire);
          assert.equal(request.model, actualModel);
          assert.equal(call.reply?.model, request.model);
          return { request, reply: call.reply };
        });
      const motionCalls = requests.filter((call) =>
        call.request.format.properties.answer.enum.includes(
          "include animation",
        ),
      );
      const backgrounds = requests
        .filter((c) => !motionCalls.includes(c))
        .map((c) => c.request.messages.at(-1).content as string)
        .filter((prompt) => prompt.startsWith("Background (reference only): "))
        .map((prompt) =>
          JSON.parse(
            prompt.split("\n")[0].slice("Background (reference only): ".length),
          ),
        );
      for (const background of backgrounds)
        assert.deepEqual(background.preferences, snapshot);
      if (scenario === "hidden") {
        assert.ok(!JSON.stringify(web).includes('"still"'));
        for (const { request } of requests) {
          const prompt = request.messages.at(-1).content as string;
          const evidence = prompt.split("\nOptions: ")[0];
          assert.doesNotMatch(evidence, /no animation|"still"/i);
        }
      }
      assert.ok(
        owner.analyses.every(
          (a) => a.mode === "live" && a.model === actualModel,
        ),
      );
      const callsBeforeProposal = observed.length;
      await offerTab(studio);
      const scopeBox = studio.getByRole("textbox", {
        name: "Scope of work",
        exact: true,
      });
      const draft = await scopeBox.inputValue();
      const data = {
        scenario,
        run_id: run,
        opening,
        followUp: scenario === "override" ? decision : null,
        passport: { id: "still", label },
        shared: web.shared,
        before,
        requests,
        mode: "live",
        draft,
      };
      save("motion-" + scenario, data);
      if (scenario === "original")
        assert.equal(draft.match(/no animation/gi)?.length, 1);
      else if (scenario === "override") {
        assert.match(draft, /Include animation/);
        assert.doesNotMatch(draft, /no animation/i);
      } else assert.doesNotMatch(draft, /animat|\bmotion\b/i);

      assert.equal(motionCalls.length, owner.messages.length);
      for (const call of motionCalls) {
        const id = call.request.format.properties.message_id.enum[0];
        const latest = owner.messages.find((m) => m.id === id)!.body;
        assert.deepEqual(
          call.request.messages.at(-1).content.split("\n").slice(0, 2),
          [
            'Background (reference only): {"previous_question":null}',
            "LATEST statement: «" + latest + "»",
          ],
        );
      }

      await studio.getByLabel("Price (€)").fill("280");
      assert.equal(await scopeBox.inputValue(), draft);
      if (scenario === "edited") {
        await scopeBox.scrollIntoViewIfNeeded();
        await studio.screenshot({
          path: join(output, "motion-edited-draft.png"),
          fullPage: true,
        });
      }
      await button(studio, "Send proposal").click();
      await button(client, "Accept proposal").waitFor();
      const sent = {
        client: await offerAfterReload(client, "client", false),
        studio: await offerAfterReload(studio, "studio", false),
      };
      await button(client, "Accept proposal").click();
      await client
        .getByText("Anna accepted version 1", { exact: true })
        .waitFor();
      const accepted = {
        client: await offerAfterReload(client, "client", true),
        studio: await offerAfterReload(studio, "studio", true),
      };
      for (const pair of [sent, accepted]) {
        assert.deepEqual(pair.client, pair.studio);
        assert.equal(pair.client.scope, draft);
        assert.deepEqual(pair.client.brief, before.client.brief);
      }
      assert.deepEqual(sent.client.offer, accepted.client.offer);
      assert.deepEqual((await get(client)).acceptedBrief, before.client.brief);
      assert.equal(
        (await get(client)).client!.memories.find((p) => p.id === "still")
          ?.label,
        label,
      );
      assert.equal(observed.length, callsBeforeProposal);
      if (scenario === "edited")
        await client.screenshot({
          path: join(output, "motion-edited-accepted.png"),
          fullPage: true,
        });
      save("motion-" + scenario, {
        ...data,
        sent,
        accepted,
        proposalModelCalls: 0,
      });
    }
  });
}
