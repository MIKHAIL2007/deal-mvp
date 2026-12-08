import assert from "node:assert/strict";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import type { Page } from "playwright";
import { actualModel, button, catalog, check, editAndSend, get, observed,
  open, output, result, runOf, send, url } from "./browser";

const group = "presentation-025";
const opening = "Edit a thirty-second video without captions, using a gentle editing pace.";
const change = "Please add subtitles to the finished film.";
const material = "I prefer long takes in my films.\nI usually prefer acoustic music in my videos.";

async function startProject(page: Page, description: string, studio: "splice" | "meridian", fromHome = false) {
  const prior = runOf(page);
  if (!fromHome) await button(page, "Set up project").click();
  assert.equal(await page.getByLabel("Client profile").count(), 0);
  await page.getByLabel("Describe your project").fill(description);
  await button(page, "Suggest service").click();
  await page.getByLabel("Studio", { exact: true }).waitFor({ timeout: 60000 });
  assert.equal(await page.getByLabel("Service", { exact: true }).inputValue(), "video");
  await page.getByLabel("Studio", { exact: true }).selectOption(studio);
  await button(page, "Choose what to share with " + (studio === "splice" ? "Splice" : "Meridian")).click();
  await page.waitForURL(u => !!u.searchParams.get("run") && u.searchParams.get("run") !== prior);
  const run = runOf(page);
  catalog[group].push(run);
  console.log(group, studio, run);
  return run;
}

export async function presentation025() {
  await check(group, async () => {
    catalog[group] = [];
    const client = await open(new URL("/", url("")).href);
    for (const name of ["Anna", "Mira", "Leo"]) await button(client, name).waitFor();
    await button(client, "Mira").click();
    await client.getByRole("heading", { name: "Mira", exact: true }).waitFor();
    await client.getByRole("heading", { name: "Mira’s preference passport", exact: true }).waitFor();
    assert.equal(await client.getByLabel("Describe your project").count(), 0);
    assert.doesNotMatch(await client.locator("body").innerText(), /usual budget/i);
    const home = runOf(client);
    await client.locator("input[type=file]").setInputFiles({
      name: "Mira-editing-notes.txt", mimeType: "text/plain", buffer: Buffer.from(material),
    });
    await button(client, "Analyse preferences").click();
    await client.locator(".pref-edit").nth(1).waitFor({ timeout: 90000 });
    await client.reload();
    await client.locator(".pref-edit").nth(1).waitFor();
    const beforeProject = (await get(client)).client!;
    assert.equal(beforeProject.hasProjects, false);
    const passport = beforeProject.sections!.find(s => s.category === "video" && s.setting === "personal")!;
    assert.equal(passport.memories.length, 2);
    assert.equal(passport.input!.model, actualModel);
    assert.ok(!JSON.stringify(await get(client, "studio")).includes(passport.memories[0].quote));
    await client.getByLabel("Passport context").selectOption("corporate");
    await client.getByText("This passport has no preferences yet.", { exact: false }).waitFor();
    assert.equal(await client.locator(".pref-edit").count(), 0);
    await client.getByLabel("Passport context").selectOption("personal");
    await client.locator(".pref-edit").nth(1).waitFor();
    await client.screenshot({path: join(output, "client-passport.png")});
    await button(client, "Continue to project brief").click();
    await client.getByRole("heading", { name: "Create a project brief" }).waitFor();
    await client.screenshot({path: join(output, "project-brief.png")});
    const first = await startProject(client, opening, "splice", true);
    await client.getByRole("heading", { name: "Choose what to share with Splice", exact: true }).waitFor();
    const firstView = await get(client);
    assert.equal(firstView.participants!.clientId, "mira");
    assert.equal(firstView.client!.passportHome, home);
    const returning = await client.context().newPage();
    await returning.goto(new URL("/", client.url()).href);
    await button(returning, "Mira").click();
    await returning.getByRole("heading", { name: "Create a project brief" }).waitFor();
    assert.equal(runOf(returning), home);
    await returning.close();
    assert.equal(firstView.client!.budget, undefined);
    assert.deepEqual(firstView.client!.memories, passport.memories);
    assert.equal(await client.locator("input[type=file]").count(), 0);
    for (const cb of await client.getByRole("checkbox").all()) assert.equal(await cb.isChecked(), false);
    await button(client, "Share brief").click();
    const firstStudio = await open(url(first, "studio"));
    await firstStudio.getByText("No preferences shared", { exact: true }).waitFor();
    await button(await result(firstStudio, opening), "Approve change").click();
    await client.getByTestId("brief").getByText("v2", { exact: true }).waitFor();
    await editAndSend(firstStudio, "250");
    await button(client, "Accept proposal").click();
    await client.getByRole("heading", { name: "Accepted proposal" }).waitFor();
    await button(client, "My preference passport").click();
    assert.doesNotMatch(await client.locator("body").innerText(), /usual budget/i);
    assert.equal((await get(client)).client!.budget, undefined);

    await client.getByRole("link", { name: "Edit my preference passport" }).click();
    await client.locator(".pref-edit").nth(1).waitFor();
    assert.equal(runOf(client), home);
    await button(client, "Return to project").click();
    assert.equal(runOf(client), first);
    const second = await startProject(client, opening, "meridian");
    const selection = client.getByRole("heading", { name: "Choose what to share with Meridian" });
    await selection.waitFor();
    const [shared, hidden] = passport.memories;
    const checks = client.getByRole("checkbox");
    assert.equal(await checks.count(), 2);
    for (const m of [shared, hidden]) {
      const row = client.getByRole("checkbox", { name: m.label, exact: true });
      assert.equal(await row.isChecked(), false);
    }
    assert.equal(await client.locator("input[type=file]").isVisible(), false);
    await selection.scrollIntoViewIfNeeded();
    await client.screenshot({path: join(output, "repeat-project.png")});
    await client.getByRole("checkbox", { name: shared.label, exact: true }).check();
    await button(client, "Share brief").click();
    const studio = await open(url(second, "studio"));
    await studio.getByTestId("brief").getByText("Shared by Mira", {exact: true}).waitFor();
    const card = studio.getByTestId("brief");
    await card.getByText(shared.label, {exact:true}).waitFor();
    const briefText = await card.innerText();
    assert.ok(briefText.indexOf(opening) < briefText.indexOf("Shared by Mira"));
    assert.ok(briefText.indexOf("Shared by Mira") < briefText.indexOf("Final duration"));
    const studioView = await get(studio, "studio");
    assert.deepEqual(studioView.shared.map(m => m.label), [shared.label]);
    for (const text of [JSON.stringify(studioView), await studio.locator("body").innerText()]) {
      for (const secret of [hidden.label, shared.quote, hidden.quote, "Mira-editing-notes.txt"]) {
        assert.ok(!text.includes(secret), "Private source leaked: " + secret);
      }
    }
    await button(await result(studio, opening), "Approve change").click();
    await client.getByTestId("brief").getByText("v2", {exact:true}).waitFor();
    await editAndSend(studio, "275");
    await button(client, "Accept proposal").waitFor();
    const proposal1 = (await get(client)).offer!;
    assert.equal(proposal1.version, 1);
    assert.equal(proposal1.briefVersion, 2);
    assert.equal(proposal1.cents, 27500);
    await button(studio, "Order room").click();
    const chat = "Thank you for the update.";
    await send(client, chat);
    await result(studio, chat);
    assert.ok(await button(client, "Accept proposal").isEnabled());
    assert.deepEqual((await get(client)).offer, proposal1);
    await send(client, change);
    const pending = await result(studio, change);
    const pendingState = await get(client);
    assert.equal(pendingState.version, 2);
    assert.ok(await button(client, "Accept proposal").isEnabled());
    await button(pending, "Approve change").click();
    await client.getByTestId("brief").getByText("v3", {exact:true}).waitFor();
    await client.reload();
    await client.getByTestId("offer").getByText("Brief changed", {exact:true}).waitFor();
    const staleAccept = button(client, "Accept proposal");
    assert.ok(!(await staleAccept.count()) || await staleAccept.isDisabled());
    const stale = await get(client);
    assert.deepEqual(stale.offer, proposal1);
    await client.getByTestId("offer").screenshot({path: join(output, "brief-changed.png")});
    const rejected = await client.request.post(new URL("/api/runs/" + second + "/client/accept", client.url()).href,
      {data:{version:1}});
    assert.equal(rejected.status(), 409);
    const body = await rejected.json();
    await button(studio, "Proposal").click();
    const draft = studio.getByRole("textbox", {name:"Scope of work", exact:true});
    await draft.fill("Edit a 30-second exhibition film at a gentle pace. Include captions.");
    await studio.getByLabel("Price (€)").fill("275");
    await studio.getByLabel("Delivery date").fill("2026-12-11");
    await button(studio, "Send revised proposal").click();
    await client.getByTestId("offer").getByText("Version 2", {exact:true}).waitFor();
    await button(client, "Accept proposal").click();
    await client.getByRole("heading", {name:"Accepted proposal"}).waitFor();
    await client.reload();
    await studio.goto(url(second, "studio"));
    const states = [];
    for (const [page, role] of [[client, "client"], [studio, "studio"]] as const) {
      const offer = page.getByTestId("offer");
      await offer.getByText("Mira accepted version 2", {exact:true}).waitFor();
      await offer.getByText("€275", {exact:true}).waitFor();
      const v = await get(page, role);
      assert.equal(v.accepted, 2);
      assert.equal(v.version, 3);
      assert.equal(v.offer!.briefVersion, 3);
      assert.equal(v.offer!.cents, 27500);
      assert.equal(v.acceptedBrief!.captions, "Include captions");
      states.push({role, accepted:v.accepted, brief:v.acceptedBrief, version:v.version, offer:v.offer});
    }
    await client.getByRole("link", {name:"Studio", exact:true}).click();
    await client.locator('[data-role=studio]').waitFor();
    assert.equal(runOf(client), second);
    const analyses = (await get(studio, "studio")).analyses;
    assert.ok(analyses.every(a => a.model === actualModel && a.mode === "live"));
    writeFileSync(join(output, "acceptance.json"), JSON.stringify({
      home, first, second, model:actualModel, mode:"live", material, passport:passport.memories,
      firstBudget:firstView.client!.budget ?? null, firstShared:(await get(firstStudio,"studio")).shared,
      secondShared:studioView.shared, studioBriefText:briefText, repeatedSelection:{checked:0,total:2},
      initialOffer:proposal1, chat, pendingChange:change, pendingBriefVersion:pendingState.version,
      staleBriefVersion:stale.version, staleResponse:{status:rejected.status(), body},
      states, analyses:analyses.map(({model,mode,status,changes})=>({model,mode,status,changes})),
      ollamaCalls:observed.length,
    }, null, 2) + "\n");
  });
}
