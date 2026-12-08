import assert from "node:assert/strict";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import type { Page } from "playwright";
import {
  devices,
  formatSource,
  hasLayoutBasis,
  type Device,
} from "../server/formats";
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
  send,
  url,
  visibleBrief,
  offerTab,
} from "./browser";
import { setup } from "./passport";

const opening = "Please design our website with a dark theme.";
const primary = "Please include both mobile and desktop layouts.";
const both = "Mobile and desktop layouts";
const phone = "Mobile layout";
const desktop = "Desktop layout";
const desktopOnly = "Please include the desktop layout only.";
const shared = [{ id: "still", label: "No animation" }];

async function newOrder(group: string) {
  const client = await begin();
  await setup(client, group, opening, "web", "forma", "personal", "anna");
  const studio = await open(url(runOf(client), "studio"));
  await client
    .getByRole("checkbox", { name: "No animation", exact: true })
    .check();
  await client.getByLabel("What do you need from the studio?").fill(opening);
  await button(client, "Share brief").click();
  await button(await result(client, opening), "Apply to brief").click();
  await studio.getByTestId("brief").getByText("v2", { exact: true }).waitFor();
  await studio
    .locator(".permission-list")
    .getByText("No animation", { exact: true })
    .waitFor();
  assert.deepEqual((await get(studio, "studio")).shared, shared);
  return { client, studio };
}

type Order = Awaited<ReturnType<typeof newOrder>>;
async function states({ client, studio }: Order) {
  const sides = {
    client: await visibleBrief(client, "client", "formats"),
    studio: await visibleBrief(studio, "studio", "formats"),
  };
  assert.deepEqual(sides.client, sides.studio);
  return sides;
}

function replies(id: string, input: string, source: string) {
  const calls = observed
    .filter((call) => call.messageId === id)
    .map((call) => {
      const req = JSON.parse(call.wire);
      assert.equal(req.model, actualModel);
      assert.equal(call.reply?.model, actualModel);
      return {
        prompt: req.messages[1].content as string,
        options: req.format.properties.answer.enum as string[],
        ...call.reply,
      };
    });
  function deviceReply(d: Device) {
    if (!devices[d].test(input)) return null;
    const tagged = calls.filter(
      (c) =>
        c.options.includes("requested layout") &&
        [...c.prompt.matchAll(/\[([^\]]+)\]/g)].some((match) =>
          devices[d].test(match[1]),
        ),
    );
    assert.equal(tagged.length, 1, d + " in " + input);
    const call = tagged[0];
    assert.equal(JSON.parse(call.content!).message_id, id);
    return {
      prompt: call.prompt,
      presentInLayoutText: devices[d].test(source),
      basis: hasLayoutBasis(source, d),
      model: call.model,
      content: call.content,
    };
  }
  return {
    phone: deviceReply("phone"),
    desktop: deviceReply("desktop"),
    calls,
  };
}

async function acceptedCard(
  p: Page,
  role: "client" | "studio",
  expected: string,
) {
  await p.reload();
  const card = p.getByTestId("offer");
  await card.getByRole("heading", { name: "Accepted proposal" }).waitFor();
  const v = await get(p, role);
  assert.equal(v.accepted, 1);
  assert.equal(v.offer?.briefVersion, 3);
  assert.equal(v.offer?.cents, 28000);
  assert.deepEqual(v.acceptedBrief, {
    work: "Design only",
    theme: "Dark",
    formats: expected,
  });
  assert.deepEqual(v.shared, shared);
  assert.equal(await card.locator(".scope").textContent(), v.offer.scope);
  return {
    offer: v.offer,
    brief: v.acceptedBrief,
    version: v.version,
    shared: v.shared,
  };
}

type LayoutCase = [input: string, expected: string | null];
async function runLayoutCases(
  group: string,
  files: string,
  cases: LayoutCase[],
  sequence: LayoutCase[] = [],
) {
  const openingCase = cases[0][0];
  await check(group, async () => {
    const notes: object[] = [];
    const save = () =>
      writeFileSync(
        join(output, group + ".json"),
        JSON.stringify(notes, null, 2) + "\n",
      );
    async function exercise(
      order: Order,
      input: string,
      expected: string | null,
    ) {
      const { client, studio } = order;
      const before = await states(order);
      await send(client, input);
      const card = await result(client, input);
      const view = await get(studio, "studio");
      const message = view.messages.findLast((m) => m.body === input)!;
      const analysis = view.analyses.find((a) => a.messageId === message.id)!;
      const pending = await states(order);
      const source = formatSource(input);
      const entry = {
        run_id: view.run,
        input,
        message_id: message.id,
        request_id: analysis.id,
        model: analysis.model,
        mode: analysis.mode,
        source,
        replies: replies(message.id, input, source.layoutText),
        changes: analysis.changes,
        question: analysis.question,
        card: await card.innerText(),
        quotes: await card.locator("q").allTextContents(),
        shared: view.shared,
        before,
        pending,
        afterReload: undefined as typeof before | undefined,
      };
      notes.push(entry);
      save();
      assert.equal(analysis.mode, "live");
      assert.equal(analysis.model, actualModel);
      assert.deepEqual(pending, before);
      assert.deepEqual(view.shared, shared);
      assert.deepEqual(
        analysis.changes,
        expected ? [{ field: "formats", value: expected, quote: input }] : [],
      );
      assert.deepEqual(entry.quotes, expected ? [input] : []);
      if (expected) {
        assert.equal(analysis.question, "");
        if (input === openingCase) {
          await card.scrollIntoViewIfNeeded();
          await client.screenshot({
            path: join(output, files + "-pending.png"),
            fullPage: true,
          });
        }
        await button(card, "Apply to brief").click();
        await studio
          .getByTestId("brief")
          .getByText("v" + (before.studio.version + 1), { exact: true })
          .waitFor();
      } else {
        assert.equal(await button(card, "Apply to brief").count(), 0);
      }
      await Promise.all([client.reload(), studio.reload()]);
      entry.afterReload = await states(order);
      assert.deepEqual(
        entry.afterReload.studio,
        expected
          ? {
              version: before.studio.version + 1,
              brief: { ...before.studio.brief, formats: expected },
              displayed: expected,
            }
          : before.studio,
      );
      save();
    }
    for (const [input, expected] of cases) {
      const order = await newOrder(group);
      const initial = await states(order);
      assert.deepEqual(initial.client, {
        version: 2,
        brief: { work: "Design only", theme: "Dark" },
        displayed: "Open",
      });
      await exercise(order, input, expected);
      if (input === openingCase) {
        const { client, studio } = order;
        await offerTab(studio);
        const draft = await studio
          .getByRole("textbox", { name: "Scope of work", exact: true })
          .inputValue();
        assert.ok(expected && draft.includes(expected));
        await studio.getByLabel("Price (€)").fill("280");
        await button(studio, "Send proposal").click();
        await button(client, "Accept proposal").click();
        await client
          .getByText("Anna accepted version 1", { exact: true })
          .waitFor();
        const accepted = {
          client: await acceptedCard(client, "client", expected),
          studio: await acceptedCard(studio, "studio", expected),
        };
        assert.deepEqual(accepted.client, accepted.studio);
        assert.equal(accepted.client.offer.scope, draft);
        await client.screenshot({
          path: join(output, files + "-accepted.png"),
          fullPage: true,
        });
        writeFileSync(
          join(output, files + "-offer.json"),
          JSON.stringify(
            { run_id: runOf(client), draft, ...accepted },
            null,
            2,
          ) + "\n",
        );
      }
    }
    if (sequence.length) {
      const order = await newOrder(group);
      for (const [input, expected] of sequence)
        await exercise(order, input, expected);
    }
  });
}

export function coordinatedLayoutsScenario() {
  return runLayoutCases(
    "coordinated-layouts",
    "layouts",
    [
      [primary, both],
      [primary.slice(0, -1), both],
      ["Please include both desktop and mobile layouts.", both],
      ["We need mobile and desktop versions of the landing page.", both],
      ["We need layouts for both mobile and desktop.", both],
      ["Please include the mobile layout only.", phone],
      [desktopOnly, desktop],
      ["We haven't decided whether we need mobile or desktop layouts.", null],
      [
        "Please include a photo of a phone and a desktop computer in the header.",
        null,
      ],
      ["For the desktop layout, include a photo of a mobile phone.", desktop],
    ],
    [
      [desktopOnly, desktop],
      ["Please add a mobile layout as well.", both],
      ["Drop the desktop layout. Keep only the mobile layout.", phone],
    ],
  );
}

export function photoAndLayoutScenario() {
  return runLayoutCases("photo-and-layout", "photo-layout", [
    [
      "Please deliver two separate files: a photo of a phone and a desktop layout for our homepage.",
      desktop,
    ],
    [
      "Please deliver two separate files: a photo of a laptop and a mobile layout for our homepage.",
      phone,
    ],
    [
      "Please include a photo of a phone and a desktop mockup for the homepage.",
      desktop,
    ],
    ["For the desktop layout, include a photo of a mobile phone.", desktop],
    [
      "Please include a photo of a phone and a desktop computer in the header.",
      null,
    ],
    [primary, both],
    ["Please include both desktop and mobile layouts.", both],
    ["We need mobile and desktop versions of the landing page.", both],
    ["We haven't decided whether we need mobile or desktop layouts.", null],
  ]);
}
