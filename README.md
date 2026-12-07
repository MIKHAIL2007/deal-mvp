# Deal

Deal is a local order room for Anna and Forma Studio. The two sides can discuss a landing page, confirm changes to a shared brief and agree on a versioned proposal. The live assistant runs on your computer. Each new order starts in English.

## Run Deal

1. Get the code. For the team's published version, [download the public ZIP](https://github.com/MIKHAIL2007/deal-mvp/archive/refs/heads/main.zip) or clone the repository. Open a terminal in the folder containing `package.json`. To reproduce the English edition from its cumulative patch, use the commands under **Apply the handoff** below.
2. Install Node.js with npm and Ollama. Node.js 24.x is recommended for this project. The minimum is 22.18, which includes SQLite. Start the Ollama app or run `ollama serve` in a separate terminal. [Node.js](https://nodejs.org/en/download) · [Ollama](https://ollama.com/download) · [Git](https://git-scm.com/install/)
3. Download the weights once (about 4.7 GB), then build and start the application.

```sh
ollama pull qwen2.5:7b
ollama list
npm ci
npm run build
npm start
```

Open [the local order room](http://127.0.0.1:4173). Leave Ollama and Deal running. After the first build, `npm start` starts the same version again. Ctrl+C stops the server. Orders stay in `data/deal.sqlite`. A saved order link works on the machine that holds that database. **New order** creates a separate room.

To get a development checkout, run these commands.

```sh
git clone https://github.com/MIKHAIL2007/deal-mvp.git
cd deal-mvp
```

## Walk through an order

1. Choose **Presentation view** to see Client and Studio side by side, or open Studio in another tab of the same order. Both URLs must contain the same `run` ID. On a phone, use **Client** and **Studio** to switch roles.
2. As Anna, leave **I usually prefer a light background** checked, uncheck **No animation** and share the prefilled request “We need a landing page for our new course. For this project, use a dark theme.” **View source** opens the private project and review behind each preference. Choose **Share brief**.
3. Wait for **Live model** and inspect the quote. The shared Theme field stays **Open** until you choose **Apply to brief**. Both roles then see **Dark**, with the shared light preference listed separately.
4. As Studio, select **Edit question** on the suggested question about the build and screen sizes. Add “Could you also send us a link to your current site?” Choose **Send edited question**. Edits are private until sent. To use the original wording, choose **Send question** before editing. Clearing the editor removes its link to the suggestion and restores ordinary messaging.
5. As Client, send “Design only. We need layouts for both mobile and desktop.” Check the quoted evidence and apply the two changes. The confirmed brief now includes **Design only** and **Mobile and desktop layouts**.
6. As Studio, open **Proposal**. **Estimate details** shows matching projects at 4 and 6 hours at €50 per hour. The range is €200–300 and the draft starts at €250. Review the scope and include any relevant original requirements. Enter €275 and 11 December 2026. **Save draft** keeps the terms private. **Send proposal** shares a version with Anna.
7. As Client, review the scope, price and date, then choose **Accept proposal**. Refresh the room. Both roles show the same accepted version. Presentation view supports the entire walkthrough at normal browser zoom.

## Checks and traces

With Ollama running, build first and run the checks from the project root. On macOS the browser scenarios use installed Google Chrome. Elsewhere install Chromium with `npx playwright install chromium` or set `CHROME_PATH` to an installed browser executable. On Linux, `npx playwright install --with-deps chromium` also installs the required system libraries. [Playwright browser setup](https://playwright.dev/docs/browsers)

```sh
npm run check
npm test
npm run build
npm run test:ui -- english
npm run test:ui -- editable-questions
npm run test:ui
```

The `english` scenario exercises both roles at desktop and mobile widths, captures the actual model replies and accepts a €275 proposal. The full suite also checks consent and outgoing model requests, retries after a simulated HTTP 503, stale versions, pricing, isolation, source requirements and the roles of devices in a request. S4 labels its sample as **Practice example** and retries the original message with the live provider.

The browser runner starts its own local server and database and prints the evidence directory under `data/checks/`. Each directory contains `runs.json` and per-order JSONL traces. The example below reads the accepted English order. For another order, use the UUID in its URL.

```sh
npm run --silent trace -- c271219d-392d-4567-be98-01ddff47501d
```

Archived traces under `evidence/` are also readable on a clean installation. [Handoff and verified order links](HANDOFF.md)

## Apply the handoff

The 017 patch is cumulative. In a separate clone, check out the original two-file base, then apply the downloaded patch using its absolute path.

```sh
git switch --detach 5394783
git apply --check /path/to/017-deal-page-theme.patch
git apply /path/to/017-deal-page-theme.patch
```

Then run the installation and build commands above. Keep an existing database if you want to reopen earlier orders. The server recognises older structured field values. Stored messages, quoted text and proposal terms retain their original wording.

## Configuration and troubleshooting

| Setting | Default | Purpose |
| --- | --- | --- |
| `PORT` | `4173` | Loopback HTTP port |
| `DEAL_DB` | `data/deal.sqlite` | Order database |
| `OLLAMA_URL` | `http://127.0.0.1:11434` | Local provider |
| `OLLAMA_MODEL` | `qwen2.5:7b` | Installed model tag |
| `MODEL_TIMEOUT_MS` | `90000` | Timeout for a live analysis |

Use `npm run dev` for the development server. To select a different installed tag on macOS/Linux, run e.g. `OLLAMA_MODEL=qwen2.5:3b npm start`. On PowerShell set `$env:OLLAMA_MODEL="qwen2.5:3b"` before starting Deal. For a busy port, use `PORT=4174 npm start` or set the corresponding PowerShell environment variable.

If the assistant says **Model unavailable**, start Ollama, check `ollama list` and choose **Retry analysis**. The first request can take longer while the model loads. A missing `node:sqlite` module calls for a newer Node.js installation. If npm cannot find the package, reopen your terminal in the directory containing this README and `package.json`.

## How it fits together

| Files | Responsibility |
| --- | --- |
| `server/data.ts` | SQLite schema, sample projects, private role views and the estimate in euro cents |
| `server/main.ts`, `server/orders.ts` | Local HTTP API, role and version checks, sending and accepting an offer |
| `server/model.ts`, `server/model-config.ts` | Allowed model context, Ollama model tag, structured replies, retries and confirmed updates |
| `server/theme.ts`, `server/work.ts`, `server/formats.ts` | Evidence in the current message for page styling, commissioned work and target devices |
| `shared/types.ts`, `src/` | Shared fields, two role views, the discussion, proposal editor and presentation |
| `tests/`, `scripts/trace.ts` | Chrome scenarios, domain checks and order traces |

SQLite keeps the client profile, studio project history and shared preferences separately. Each applied brief change creates a version. Sending terms creates a proposal tied to its source brief. Acceptance records the proposal version the client reviewed. A trace links actions across roles by order UUID.

Ollama receives one structured question at a time. For page styling it sees the current message. For work it distinguishes an assignment from material the client already has. For each device it reads whether the customer wants a layout, excludes it or depicts the device in the page content. Where needed, a further question distinguishes adding a layout from replacing one. Each reply includes its message ID. The server validates the answers and quotes the original text before showing suggested changes. An interrupted or invalid analysis can be retried from the conversation.

Run one case with `npm run test:ui -- S3`, or pass several names. S1 covers acceptance, S2 live interpretation, S3 privacy, S4 provider failure, S5 version conflicts, repeated acceptance and order isolation, and S6 presentation and mobile layout. The other cases are `A1`, `A2`, `A3`, `A1-photo`, `work-scope`, `theme`, `editable-questions` and `english`.

## Demo boundaries

The role switch is intended for a local demonstration on one computer. Studio estimates come from matching the confirmed work and layout fields to historical examples. The assistant proposes changes to four fields covering theme, scope of work, layouts and animation. A person confirms each proposed update. Other requests can be discussed and included in the editable scope. An unsent question draft lives in the current discussion tab until navigation or refresh.

The `theme` Chrome scenario checks a dark theme for an entire page with concert photos and a photo of a dark laptop in the hero section. Only the page-wide choice offers **Apply to brief**.
