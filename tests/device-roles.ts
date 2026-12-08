import { expectNoApproval, reviewCard } from "./browser";
import assert from "node:assert/strict";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import type { Page } from "playwright";
import {
  actualModel,
  begin,
  visibleBrief,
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

async function state(page: Page, role: "client" | "studio") {
  const { displayed, ...state } = await visibleBrief(page, role, "formats");
  return { ...state, displayedFormats: displayed };
}

export async function deviceRolesScenario() {
  await check("A1-photo", async () => {
    const notes: object[] = [];
    async function exercise(
      c: Page,
      s: Page,
      input: string,
      initial: boolean,
      version: number,
      previous?: string,
      expected?: string,
    ) {
      if (initial) await share(c, input);
      else await send(c, input);
      const card = await result(c, input);
      const view = await get(s, "studio");
      const message = view.messages.findLast((m) => m.body === input)!;
      const analysis = view.analyses.find((a) => a.messageId === message.id)!;
      const replies = observed
        .filter((call) => call.messageId === message.id)
        .map((call) => {
          assert.equal(call.reply?.model, actualModel);
          assert.equal(JSON.parse(call.reply!.content).message_id, message.id);
          const prompt: string = JSON.parse(call.wire).messages[1].content;
          return {
            question: prompt
              .split("\nQuestion about the LATEST statement: ")
              .at(-1)!
              .split("\nOptions:")[0],
            ...call.reply,
          };
        });
      assert.ok(replies.length);
      const states = async () => ({
        client: await state(c, "client"),
        studio: await state(s, "studio"),
      });
      const before = await states();
      const entry = {
        run_id: view.run,
        input,
        message_id: message.id,
        request_id: analysis.id,
        mode: analysis.mode,
        model: analysis.model,
        replies,
        card: await card.innerText(),
        fields: analysis.changes,
        question: analysis.question,
        before,
        confirmed: false,
        afterReload: undefined as typeof before | undefined,
      };
      notes.push(entry);
      const save = () =>
        writeFileSync(
          join(output, "device-roles.json"),
          JSON.stringify(notes, null, 2) + "\n",
        );
      save();
      assert.equal(analysis.mode, "live");
      assert.equal(analysis.model, actualModel);
      assert.deepEqual(before.client, before.studio);
      assert.equal(before.client.version, version);
      assert.deepEqual(
        before.client.brief,
        previous ? { formats: previous } : {},
      );
      assert.deepEqual(
        analysis.changes.map(({ field, value }) => [field, value]),
        expected ? [["formats", expected]] : [],
      );
      if (input === photo || input === mixed) {
        await card.scrollIntoViewIfNeeded();
        await c.screenshot({
          path: join(
            output,
            input === photo ? "photo-content.png" : "mixed-layout.png",
          ),
        });
      }
      if (expected) {
        assert.ok(input.includes(analysis.changes[0].quote));
        await reviewCard(card);
        entry.confirmed = true;
        await c
          .getByTestId("brief")
          .getByText("v" + (version + 1), { exact: true })
          .waitFor();
        await s
          .getByTestId("brief")
          .getByText("v" + (version + 1), { exact: true })
          .waitFor();
      } else {
        await expectNoApproval(card);
        assert.ok(
          !analysis.question ||
            /screen|layout|desktop|mobile/i.test(analysis.question),
        );
      }
      await Promise.all([c.reload(), s.reload()]);
      entry.afterReload = await states();
      save();
      assert.deepEqual(entry.afterReload.client, entry.afterReload.studio);
      assert.deepEqual(
        entry.afterReload.client,
        expected
          ? {
              version: version + 1,
              brief: { formats: expected },
              displayedFormats: expected,
            }
          : before.client,
      );
    }
    const photo =
      "We need a photography exhibition page. Put a photo of an old phone and the gallery hours above the fold.";
    const mixed = "Show a photo of a phone in the laptop layout";
    for (const [input, expected] of [
      [photo],
      [
        "We need a page for a repair shop. Show a photo of a laptop and the battery replacement price in the catalogue.",
      ],
      [mixed, "Desktop layout"],
      [mixed + ".", "Desktop layout"],
      [
        "Show a photo of a laptop and the battery replacement price in the catalogue",
      ],
      [
        "In the smartphone version, show a photo of an open laptop.",
        "Mobile layout",
      ],
      ["A laptop will be depicted on the cover."],
    ]) {
      const c = await begin(),
        s = await open(url(runOf(c), "studio"));
      await exercise(c, s, input, true, 1, undefined, expected);
      if (input === mixed) {
        await exercise(
          c,
          s,
          "Also add a layout for smartphones.",
          false,
          2,
          "Desktop layout",
          "Mobile and desktop layouts",
        );
        await exercise(
          c,
          s,
          "Drop the smartphone version. Keep only the laptop layout.",
          false,
          3,
          "Mobile and desktop layouts",
          "Desktop layout",
        );
      }
    }
  });
}
