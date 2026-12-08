import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import type { Page } from "playwright";
import {
  begin,
  button,
  catalog,
  check,
  get,
  observed,
  open,
  output,
  result,
  runOf,
  send,
  setFault,
  url,
} from "./browser";
import type { Category, ClientId, StudioId, Setting } from "../shared/projects";
export async function setup(
  p: Page,
  group: string,
  request: string,
  category: Category,
  studio: StudioId,
  setting: Setting = "personal",
  clientId?: ClientId,
) {
  const prior = runOf(p),
    c = p.locator("[data-role=client]");
  await button(c, "Set up project").click();
  if (clientId) await c.getByLabel("Client profile").selectOption(clientId);
  await c.getByLabel("Project context").selectOption(setting);
  await c.getByLabel("Describe your project").fill(request);
  await button(c, "Suggest service").click();
  await c.getByText("Suggested service:", { exact: false }).waitFor();
  assert.equal(
    await c.getByLabel("Service", { exact: true }).inputValue(),
    category,
  );
  await c.getByLabel("Studio", { exact: true }).selectOption(studio);
  await c.getByRole("button", { name: /^Choose what to share with / }).click();
  await p.waitForURL((u) => u.searchParams.get("run") !== prior);
  catalog[group].push(runOf(p));
  await c
    .getByRole("heading", { name: /^(My preference passport|Choose what to share with .+)$/ })
    .waitFor();
}
export async function passportScenario() {
  await check("passport", async () => {
    const p = await begin(),
      c = p.locator("[data-role=client]");
    const request = "Design a website for the first exhibition.";
    await setup(p, "passport", request, "web", "forma");
    const first = runOf(p);
    assert.deepEqual((await get(p)).client!.memories, []);
    const file = resolve("tests/material/exhibition-guide.txt"),
      material = readFileSync(file, "utf8");
    await c.locator("input[type=file]").setInputFiles(file);
    await c.getByLabel("Material to analyse").waitFor();
    setFault(true);
    await button(c, "Analyse preferences").click();
    await button(c, "Retry passport analysis").waitFor();
    setFault(false);
    await p.reload();
    assert.equal(
      await c.getByLabel("Material to analyse").inputValue(),
      material,
    );
    await button(c, "Retry passport analysis").click();
    await c.getByRole("heading", { name: "Saved preferences" }).waitFor();
    const uploaded = (await get(p)).client!;
    assert.equal(
      uploaded.input!.model,
      observed.findLast(
        (call) => JSON.parse(call.wire).format.properties.preferences,
      )?.reply?.model,
    );
    const raw = uploaded.memories;
    assert.ok(raw.length >= 2 && raw.every((m) => material.includes(m.quote)));
    const records = c.locator(".pref-edit");
    await button(records.first(), "Preference actions").click();
    await button(records.first(), "Edit preference").click();
    const approved = "Leave generous space between sections.";
    await c.getByLabel("Preference summary").fill(approved);
    await button(records.first(), "Save preference").click();
    await records.first().getByText(approved, { exact: true }).waitFor();
    await button(records.nth(1), "Preference actions").click();
    await button(records.nth(1), "Delete preference").click();
    await button(records.nth(1), "Confirm deletion").click();
    await p.waitForFunction(
      () => document.querySelectorAll(".pref-edit").length === 1,
    );
    await p.reload();
    await c.getByRole("checkbox", { name: approved }).waitFor();
    await c.locator(".pref-edit").scrollIntoViewIfNeeded();
    await p.screenshot({
      path: join(output, "passport-upload.png"),
      fullPage: true,
    });
    await button(c, "Share brief").click();
    await result(c, request);
    const feedback =
      "I generally prefer minimalist website designs across my projects.";
    await send(c, feedback);
    await result(c, feedback);
    await button(c, "My preference passport").click();
    await c.locator(".pref-edit").nth(1).waitFor();
    assert.equal((await get(p)).shared.length, 0);
    const secondRequest = "Design a website for the winter collection.";
    await setup(p, "passport", secondRequest, "web", "meridian");
    const second = runOf(p);
    await c.getByRole("checkbox", { name: approved }).check();
    await button(c, "Share brief").click();
    await result(c, secondRequest);
    // A general clarification uses the authorised background. Check its actual
    // request as well as the field-specific reads of the opening statement.
    const clarification = "What else should we discuss?";
    await send(c, clarification);
    await result(c, clarification);
    const owner = await get(p),
      studio = await get(p, "studio");
    const sharedCalls = observed.filter((call) =>
      owner.messages.some((m) => m.id === call.messageId),
    );
    assert.ok(sharedCalls.length >= 3);
    assert.ok(!("budget" in owner.client!));
    const forbidden = [
      "Juniper Lantern",
      "exhibition-guide.txt",
      material.trim(),
      feedback,
      request,
      owner.client!.memories.find((m) => m.label !== approved)!.label,
    ];
    for (const text of [
      JSON.stringify(studio),
      ...sharedCalls.map((call) => call.wire),
    ])
      for (const secret of forbidden) assert.ok(!text.includes(secret), secret);
    for (const call of sharedCalls)
      for (const e of studio.studio!.examples)
        assert.ok(!call.wire.includes(e.title));
    assert.deepEqual(
      studio.shared.map((m) => m.label),
      [approved],
    );
    assert.ok(sharedCalls.some((call) => call.wire.includes(approved)));
    const display = await open(url(second, "studio"));
    await display.getByText(approved, { exact: true }).waitFor();
    const privateAttempt = await display.request.post(
      new URL("/api/runs/" + second + "/studio/preference", p.url()).href,
      { data: { id: studio.shared[0].id, label: null } },
    );
    assert.equal(privateAttempt.status(), 403);
    await setup(
      p,
      "passport",
      "Design a corporate website.",
      "web",
      "forma",
      "corporate",
    );
    const corporate = runOf(p);
    assert.deepEqual((await get(p)).client!.memories, []);
    await button(c, "Skip and start order").click();
    await result(c, "Design a corporate website.");
    await open(url(corporate, "studio")).then((s) =>
      s.getByText("No preferences shared").waitFor(),
    );
    await setup(
      p,
      "passport",
      "Edit a video of the exhibition opening.",
      "video",
      "splice",
    );
    const video = runOf(p);
    assert.deepEqual((await get(p)).client!.memories, []);
    await button(c, "Explore examples").click();
    await c.getByRole("radio", { name: /Long takes/ }).check();
    const reason =
      "I like pauses between cuts so viewers can study each sculpture.";
    await c.getByLabel("What do you like or dislike, and why?").fill(reason);
    await button(c, "Analyse preferences").click();
    await c.getByRole("heading", { name: "Saved preferences" }).waitFor();
    const guided = (await get(p)).client!.memories;
    assert.ok(
      guided.some(
        (m) =>
          reason.includes(m.quote) &&
          /paus|linger|time|slow|long/i.test(m.label),
      ),
    );
    const fresh = await begin(true);
    await setup(
      fresh,
      "passport",
      "Design a website for the first exhibition.",
      "web",
      "forma",
    );
    assert.deepEqual((await get(fresh)).client!.memories, []);
    writeFileSync(
      join(output, "passport.json"),
      JSON.stringify(
        {
          first,
          second,
          corporate,
          video,
          independent: runOf(fresh),
          material,
          fileResult: raw,
          approved,
          feedback,
          reason,
          guided,
          studioPreferences: studio.shared,
          sharedCalls: sharedCalls.map((c) => ({
            request: JSON.parse(c.wire),
            reply: c.reply,
          })),
          privateModelCalls: observed
            .filter(
              (c) =>
                c.reply && JSON.parse(c.wire).format.properties.preferences,
            )
            .map((c) => ({ request: JSON.parse(c.wire), reply: c.reply })),
        },
        null,
        2,
      ) + "\n",
    );
  });
}

export async function categoryCorrectionScenario() {
  await check("participants", async () => {
    const page = await begin(true),
      c = page.locator("[data-role=client]");
    await button(c, "Set up project").click();
    await c.getByLabel("Client profile").selectOption("leo");
    await c.getByLabel("Project context").selectOption("corporate");
    const request = "We are preparing the website for the market interviews.";
    await c.getByLabel("Describe your project").fill(request);
    await button(c, "Suggest service").click();
    await c
      .getByText("Suggested service: Web design.", { exact: false })
      .waitFor();
    await c.getByLabel("Service", { exact: true }).selectOption("video");
    assert.deepEqual(
      await c
        .getByLabel("Studio", { exact: true })
        .locator("option")
        .allTextContents(),
      ["Meridian", "Splice"],
    );
    await c.getByLabel("Studio", { exact: true }).selectOption("meridian");
    const previous = runOf(page);
    await c.getByRole("button", { name: /^Choose what to share with / }).click();
    await page.waitForURL((u) => u.searchParams.get("run") !== previous);
    catalog.participants.push(runOf(page));
    await c
      .getByRole("checkbox", { name: "Keep interviews conversational" })
      .waitFor();
    await button(c, "My preference passport").click();
    await c.getByText(/€300–650/).waitFor();
    const owner = await get(page),
      studio = await get(page, "studio");
    assert.deepEqual(studio.participants, {
      clientId: "leo",
      studioId: "meridian",
      category: "video",
    });
    for (const text of [
      "€300–650",
      "Copper Reel",
      "Keep interviews conversational",
      "Market interviews",
    ])
      assert.ok(!JSON.stringify(studio).includes(text));
    assert.deepEqual(owner.client!.history, ["Market interviews"]);
    assert.equal(studio.studio!.rate, 8000);
    await page.setViewportSize({ width: 390, height: 844 });
    await button(c, "Order room").click();
    await c
      .getByRole("heading", { name: "My preference passport", exact: true })
      .waitFor();
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    assert.equal(await page.locator("[data-role=studio]").isVisible(), false);
    writeFileSync(
      join(output, "participants.json"),
      JSON.stringify(
        {
          run: runOf(page),
          request,
          model: observed.at(-1)?.reply,
          suggested: "web",
          chosen: studio.participants,
          setting: owner.client!.project!.setting,
          privateBudget: owner.client!.budget,
        },
        null,
        2,
      ) + "\n",
    );
  });
}
