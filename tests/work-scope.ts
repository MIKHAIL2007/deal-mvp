import { expectNoApproval, reviewCard } from "./browser";
import assert from "node:assert/strict";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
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
  visibleBrief,
} from "./browser";

export async function workScopeScenario() {
  await check("work-scope", async () => {
    const figma = "Our designs are ready in Figma. We only need implementation";
    const markup = "We only need implementation from the studio";
    const cases = [
      [figma, "Implementation only"],
      [markup, "Implementation only"],
      [
        "The designs are approved. Build the page from them in HTML and CSS",
        "Implementation only",
      ],
      [
        "Our team will code the page. We only need design from you",
        "Design only",
      ],
      [
        "Please design the layouts and build the page from them",
        "Design and implementation",
      ],
      [
        "The designs are ready in Figma. We will decide tomorrow what to commission",
        null,
      ],
      [figma, "Implementation only"],
      [markup, "Implementation only"],
      [figma + ".", "Implementation only"],
      [markup + ".", "Implementation only"],
      [
        "The sketches are approved. Turn them into a working web page.",
        "Implementation only",
      ],
      [
        "Our team will write the HTML and CSS. Please create the visual concept.",
        "Design only",
      ],
      ["We are planning a page for a new course.", null],
    ] as const;
    const records: object[] = [];
    const persist = () =>
      writeFileSync(
        join(output, "work-scope.json"),
        JSON.stringify(records, null, 2) + "\n",
      );
    for (const [input, expected] of cases) {
      const c = await begin(),
        run_id = runOf(c),
        s = await open(url(run_id, "studio"));
      await share(c, input);
      const card = await result(c, input);
      const view = await get(c);
      const message = view.messages.find((m) => m.body === input)!;
      const analysis = view.analyses.find((a) => a.messageId === message.id)!;
      const calls = observed.filter(
        (call) =>
          call.messageId === message.id &&
          JSON.parse(call.wire).format.properties.answer.enum.includes(
            "Unspecified",
          ),
      );
      assert.equal(calls.length, 1);
      const call = calls[0];
      assert.equal(call.reply?.model, actualModel);
      const raw = call.reply!.content;
      const answer = JSON.parse(raw);
      assert.equal(answer.message_id, message.id);
      const states = async () => ({
        client: await visibleBrief(c, "client", "work"),
        studio: await visibleBrief(s, "studio", "work"),
      });
      const before = await states();
      const entry = {
        run_id,
        input,
        expected,
        message_id: message.id,
        request_id: analysis.id,
        mode: analysis.mode,
        model: analysis.model,
        workInput: JSON.parse(call.wire).messages.at(-1).content,
        workOptions: JSON.parse(call.wire).format.properties.answer.enum,
        workReply: raw,
        fields: analysis.changes,
        question: analysis.question,
        card: await card.innerText(),
        before,
        confirmed: false,
        afterReload: undefined as typeof before | undefined,
      };
      records.push(entry);
      persist();
      assert.equal(analysis.mode, "live");
      assert.equal(analysis.model, call.reply!.model);
      const empty = { version: 1, brief: {}, displayed: "Open" };
      assert.deepEqual(before, { client: empty, studio: empty });
      assert.deepEqual(
        analysis.changes.map((p) => [p.field, p.value]),
        expected ? [["work", expected]] : [],
      );
      // The service examples must be understood by Ollama itself. For the
      // project-title control, also exercise the server's evidence check.
      if (input !== "We are planning a page for a new course.")
        assert.equal(answer.answer, expected ?? "Unspecified");
      if (records.length === 1 || records.length === 6) {
        await card.scrollIntoViewIfNeeded();
        await c.screenshot({
          path: join(output, expected ? "work-markup.png" : "work-open.png"),
        });
      }
      if (expected) {
        assert.ok(input.includes(analysis.changes[0].quote));
        assert.ok(entry.card.includes(expected));
        await reviewCard(card);
        await c.getByTestId("brief").getByText("v2", { exact: true }).waitFor();
        entry.confirmed = true;
      } else {
        await expectNoApproval(card);
      }
      await Promise.all([c.reload(), s.reload()]);
      entry.afterReload = await states();
      persist();
      const final = expected
        ? { version: 2, brief: { work: expected }, displayed: expected }
        : empty;
      assert.deepEqual(entry.afterReload, { client: final, studio: final });
      await Promise.all([c.close(), s.close()]);
    }
  });
}
