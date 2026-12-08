import assert from "node:assert/strict";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import {
  begin,
  button,
  check,
  get,
  open,
  output,
  observed,
  result,
  runOf,
  send,
  url,
  editAndSend,
} from "./browser";
import { setup } from "./passport";
import type { Change, PriceRange } from "../shared/types";

export async function videoPricingScenario() {
  await check("video-pricing", async () => {
    const page = await begin(true),
      c = page.locator("[data-role=client]"),
      studioPane = page.locator("[data-role=studio]");
    const request =
      "Edit our exhibition footage into a video. Leave captions out.";
    await setup(page, "video-pricing", request, "video", "splice");
    const run = runOf(page),
      secondTab = await open(url(run, "studio"));
    await button(c, "Skip and start order").click();
    const notes: object[] = [];
    const base = [18000, 24000] satisfies PriceRange,
      plus = [24000, 30000] satisfies PriceRange;
    async function apply(
      input: string,
      expected: Partial<Record<Change["field"], string>>,
      before: PriceRange | null,
      after: PriceRange | null,
      initial = false,
    ) {
      if (!initial) await send(c, input);
      const card = await result(c, input),
        start = await get(page),
        analysis = start.analyses.at(-1)!;
      const fields = Object.fromEntries(
        analysis.changes.map((x) => [x.field, x.value]),
      );
      writeFileSync(
        join(output, "video-last.json"),
        JSON.stringify(
          {
            input,
            fields,
            calls: observed
              .filter((call) => call.messageId === analysis.messageId)
              .map((call) => ({
                request: JSON.parse(call.wire),
                reply: call.reply,
              })),
          },
          null,
          2,
        ),
      );
      assert.deepEqual(fields, expected, input);
      assert.equal(analysis.mode, "live");
      assert.deepEqual(analysis.preview!.before, before);
      assert.deepEqual(analysis.preview!.after, after);
      const hidden = JSON.stringify(analysis.preview);
      const internal = await get(page, "studio");
      for (const ex of internal.studio!.examples)
        assert.ok(!hidden.includes(ex.title));
      await card.getByRole("region", { name: "Estimate preview" }).waitFor();
      await button(card, "Apply to brief").click();
      const version = start.version + 1;
      await c
        .getByTestId("brief")
        .getByText("v" + version, { exact: true })
        .waitFor();
      const repeated = await page.request.post(
        new URL("/api/runs/" + run + "/client/apply", page.url()).href,
        { data: { id: analysis.id } },
      );
      assert.ok(repeated.ok());
      await Promise.all([page.reload(), secondTab.reload()]);
      for (const pane of [c, studioPane, secondTab]) {
        await pane
          .getByTestId("brief")
          .getByText("v" + version, { exact: true })
          .waitFor();
        const entry = pane
          .getByRole("region", { name: "Estimated cost", exact: true })
          .last();
        await entry.getByText("Brief v" + version, { exact: true }).waitFor();
        if (!after)
          assert.match(await entry.innerText(), /Choose a video duration/);
        if (before && after && String(before) === String(after))
          assert.match(await entry.innerText(), /Unchanged/);
      }
      const owner = await get(page),
        studio = await get(page, "studio");
      assert.deepEqual(owner.brief, studio.brief);
      assert.equal(owner.costs!.length, start.costs!.length + 1);
      assert.deepEqual(owner.costs, studio.costs);
      assert.deepEqual(owner.costs!.at(-1)!.after, after);
      const calls = observed.filter(
        (call) => call.messageId === analysis.messageId,
      );
      assert.ok(
        calls.length > 0 &&
          calls.every((call) => call.reply?.model === analysis.model),
      );
      notes.push({
        run_id: run,
        input,
        mode: analysis.mode,
        model: analysis.model,
        replies: calls.map((call) => ({
          request: JSON.parse(call.wire),
          reply: call.reply,
        })),
        before: { version: start.version, brief: start.brief },
        preview: analysis.preview,
        after: {
          version,
          client: owner.brief,
          studio: studio.brief,
          entry: owner.costs!.at(-1),
        },
      });
    }
    await apply(request, { captions: "No captions" }, null, null, true);
    const length = "Deliver a thirty-second cut with a gentle editing pace.";
    await apply(
      length,
      { duration: "30 seconds", pace: "Gentle pace" },
      null,
      base,
    );
    await apply(
      "Please add subtitles to the finished film.",
      { captions: "Include captions" },
      base,
      plus,
    );
    const clientTab = await open(url(run));
    for (const [role, pane] of [
      ["client", clientTab],
      ["studio", secondTab],
    ] as const) {
      const entry = pane
        .getByRole("region", { name: "Estimated cost", exact: true })
        .last();
      await entry.getByText("Captions added", { exact: true }).waitFor();
      await entry.scrollIntoViewIfNeeded();
      await pane.screenshot({ path: join(output, "cost-" + role + ".png") });
    }
    await apply(
      "Drop the subtitles from the final cut.",
      { captions: "No captions" },
      plus,
      base,
    );
    await apply(
      "Switch the rhythm to quick cuts and a fast pace.",
      { pace: "Fast pace" },
      base,
      base,
    );
    const decline = "Make the final cut sixty seconds long.";
    await send(c, decline);
    const reject = await result(c, decline);
    await button(reject, "Dismiss").click();
    await c.locator('[data-status="declined"]').waitFor();
    assert.equal((await get(page)).costs!.length, 5);
    await editAndSend(
      studioPane,
      "275",
      "30-second exhibition edit. Fast cuts, without captions.",
    );
    await button(c, "Accept proposal").click();
    await c.getByText("Mira accepted version 1", { exact: true }).waitFor();
    await Promise.all([page.reload(), secondTab.reload()]);
    for (const role of ["studio", "client"] as const) {
      const pane = role === "client" ? c : secondTab;
      await pane
        .getByTestId("offer")
        .getByText("€275", { exact: true })
        .waitFor();
      const v = await get(page, role);
      assert.equal(v.accepted, 1);
      assert.equal(v.offer!.briefVersion, 6);
      assert.equal(v.offer!.cents, 27500);
      assert.deepEqual(v.acceptedBrief, v.brief);
    }
    const compare =
      "Edit a thirty-second video without captions, using fast cuts.";
    await setup(page, "video-pricing", compare, "video", "meridian");
    const other = runOf(page);
    await button(c, "Skip and start order").click();
    const card = await result(c, compare);
    await button(card, "Apply to brief").click();
    await c.getByTestId("brief").getByText("v2", { exact: true }).waitFor();
    const second = await get(page),
      privateStudio = await get(page, "studio"),
      accepted = await get(secondTab, "studio");
    assert.deepEqual(second.brief, accepted.brief);
    assert.deepEqual(second.costs![0].after, [24000, 32000]);
    assert.equal(second.costs!.length, 1);
    assert.equal(privateStudio.studio!.rate, 8000);
    assert.equal(accepted.studio!.rate, 6000);
    for (const ex of accepted.studio!.examples)
      assert.ok(!JSON.stringify(privateStudio).includes(ex.title));
    writeFileSync(
      join(output, "video-pricing.json"),
      JSON.stringify(
        {
          run,
          comparison: other,
          observations: notes,
          accepted: accepted.offer,
          declined: decline,
          comparisonRequest: compare,
          identicalBrief: second.brief,
          comparisonRange: second.costs![0].after,
        },
        null,
        2,
      ) + "\n",
    );
  });
}
