# Deal

Deal is a local order room for web design and video editing. A client can build a private Preference Passport, choose a studio and share selected summaries. Both sides see confirmed requirements, changes in estimated cost and the versioned studio proposal. The live assistant runs on your computer. Each new order starts in English.

## Run Deal

1. Get the code. For the team's published version, [download the public ZIP](https://github.com/MIKHAIL2007/deal-mvp/archive/refs/heads/main.zip) or clone the repository. Open a terminal in the folder containing `package.json`. To reproduce the approval and passport edition from its cumulative patch, use the commands under **Apply the handoff** below.
2. Install Node.js with npm and Ollama. Node.js 24.x is recommended for this project. The minimum is 22.18, which includes SQLite. Start the Ollama app or run `ollama serve` in a separate terminal. [Node.js](https://nodejs.org/en/download) · [Ollama](https://ollama.com/download) · [Git](https://git-scm.com/install/)
3. Download the weights once (about 4.7 GB), then build and start the application.

```sh
ollama pull qwen2.5:7b
ollama list
npm ci
npm run build
npm start
```

Open [the local order room](http://127.0.0.1:4173). Leave Ollama and Deal running. After the first build, `npm start` starts the same version again. Ctrl+C stops the server. Orders stay in `data/deal.sqlite`. A saved order link works on the machine that holds that database. Selecting the same client again in this browser reopens their workspace. **New demo** opens client selection for a new independent demo. Direct order links reopen the saved room and role.

To get a development checkout, run these commands.

```sh
git clone https://github.com/MIKHAIL2007/deal-mvp.git
cd deal-mvp
```

## Start with a new client

1. Choose **Anna**, **Mira** or **Leo**. The first screen is the client’s private preference passport. Mira starts with an empty passport. Select a service and a personal or corporate context, then upload a UTF-8 **.txt** file (up to 8,000 characters) or discuss a service example. **Analyse preferences** saves reusable summaries for that section. Review, edit or delete them here. You can also continue with an empty passport.
2. Choose **Continue to project brief**, describe the work and choose **Suggest service**. Review the service and studio, then choose **Choose what to share with [studio]**. Only this project’s matching preferences appear. All boxes start unchecked. **Share brief** sends the request and your selection to the studio.
3. For a video, try “Deliver a thirty-second cut with a gentle editing pace.” In the studio view, review the changed fields and estimate, then choose **Approve change**. With Splice the 30-second cut starts at €180–240. “Please add subtitles to the finished film.” changes the estimate to €240–300 after confirmation. The studio can send a different price from **Proposal**.
4. Use **Set up project** under **Start another project** to write the next brief for the same client. Choose which preferences to share with the next studio. Open **My preference passport → Edit my preference passport** to update the client’s saved preferences. **New demo** starts an independent workspace.

## Walk through Anna’s web order

1. Choose **Anna** and set up a personal website project with Forma. Use “We need a landing page for our new course. For this project, use a dark theme.” as the project description. Choose **Presentation view** to see Client and Studio side by side, or open Studio in another tab of the same order. Both URLs must contain the same `run` ID. On a phone, use **Client** and **Studio** to switch roles.
2. As Anna, check only **I usually prefer a light background** and share the prefilled request “We need a landing page for our new course. For this project, use a dark theme.” **View source** opens the private project and review behind each preference. Choose **Share brief**.
3. Wait for **Live model** and inspect the quote. The shared Theme field stays **Open** until Forma chooses **Approve change**. Both roles then see **Dark**, with the shared light preference listed separately.
4. As Studio, select **Edit question** on the suggested question about the build and screen sizes. Add “Could you also send us a link to your current site?” Choose **Send edited question**. Edits are private until sent. To use the original wording, choose **Send question** before editing. Clearing the editor removes its link to the suggestion and restores ordinary messaging.
5. As Client, send “Design only. We need layouts for both mobile and desktop.” As Forma, open **View source**, review both changes and choose **Approve change**. The confirmed brief now includes **Design only** and **Mobile and desktop layouts**.
6. As Studio, open **Proposal**. **Estimate details** shows matching projects at 4 and 6 hours at €50 per hour. The range is €200–300 and the draft starts at €250. Review the scope and include any relevant original requirements. Enter €275 and 11 December 2026. **Save draft** keeps the terms private. **Send proposal** shares a version with Anna.
7. As Client, review the scope, price and date, then choose **Accept proposal**. Refresh the room. Both roles show the same accepted version. If either party approves a brief change before acceptance, the sent terms remain readable with **Brief changed**. The studio reviews the current brief and sends a revised proposal. It may keep the same price.

## Checks and traces

With Ollama running, build first and run the checks from the project root. On macOS the browser scenarios use installed Google Chrome. Elsewhere install Chromium with `npx playwright install chromium` or set `CHROME_PATH` to an installed browser executable. On Linux, `npx playwright install --with-deps chromium` also installs the required system libraries. [Playwright browser setup](https://playwright.dev/docs/browsers)

```sh
npm run check
npm test
npm run build
npm run test:ui -- english
npm run test:ui -- passport participants video-pricing
npm run test:ui -- editable-questions
npm run test:ui -- coordinated-layouts
npm run test:ui -- photo-and-layout
npm run test:ui -- approvals open-clarification
npm run test:ui -- presentation-025
npm run test:ui
```

The `english` scenario exercises both roles at desktop and mobile widths, captures the actual model replies and accepts a €275 proposal. The full suite also checks consent and outgoing model requests, retries after a simulated HTTP 503, stale versions, pricing, isolation, source requirements and the roles of devices in a request. S4 labels its sample as **Practice example** and retries the original message with the live provider.

The browser runner starts its own local server and database and prints the evidence directory under `data/checks/`. Each directory contains `runs.json` and per-order JSONL traces. The example below reads the accepted English order. For another order, use the UUID in its URL.

```sh
npm run --silent trace -- c271219d-392d-4567-be98-01ddff47501d
```

Archived traces under `evidence/` are also readable on a clean installation. [Handoff and verified order links](HANDOFF.md)

## Apply the handoff

The 026 patch is cumulative. In a separate clone, check out the original two-file base, then apply the downloaded patch using its absolute path.

```sh
git switch --detach 5394783
git apply --check /path/to/026-deal-passport-workspace.patch
git apply /path/to/026-deal-passport-workspace.patch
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
| `server/passport.ts`, `server/project-store.ts` | Owner-only intake, saved sources, scoped passports and participant setup |
| `server/video.ts`, `server/pricing.ts` | Grounded video requirements and deterministic estimates from the selected studio |
| `server/data.ts` | SQLite schema, sample projects, private role views and the estimate in euro cents |
| `server/main.ts`, `server/orders.ts` | Local HTTP API, role and version checks, sending and accepting an offer |
| `server/model.ts`, `server/model-config.ts` | Allowed model context, Ollama model tag, structured replies, retries and confirmed updates |
| `server/theme.ts`, `server/work.ts`, `server/formats.ts` | Evidence in the current message for page styling, commissioned work and target devices |
| `shared/types.ts`, `src/` | Shared fields, two role views, the discussion, proposal editor and presentation |
| `tests/`, `scripts/trace.ts` | Chrome scenarios, domain checks and order traces |

SQLite keeps the client profile, studio project history and shared preferences separately. Each applied brief change creates a version. Sending terms creates a proposal tied to its source brief. Acceptance records the proposal version the client reviewed. A trace links actions across roles by order UUID.

Ollama receives one structured question at a time. For page styling it sees the current message. For work it distinguishes an assignment from material the client already has. For each device it reads whether the customer wants a layout, excludes it or depicts the device in the page content. Where needed, a further question distinguishes adding a layout from replacing one. Each reply includes its message ID. The server validates the answers and quotes the original text before showing suggested changes. An interrupted or invalid analysis can be retried from the conversation.

Run one case with `npm run test:ui -- S3`, or pass several names. S1 covers acceptance, S2 live interpretation, S3 privacy, S4 provider failure, S5 version conflicts, repeated acceptance and order isolation, and S6 presentation and mobile layout. Run `npm run test:ui -- proposal-motion` to check animation terms against the shared preference and confirmed brief. The passport and pricing cases are `passport`, `participants` and `video-pricing`. The other cases are `A1`, `A2`, `A3`, `A1-photo`, `work-scope`, `theme`, `editable-questions` and `english`.

## Demo boundaries

The role switch is intended for a local demonstration on one computer. Web estimates use confirmed scope and layouts. Video estimates use the studio’s demonstrated hours, final duration (30 or 60 seconds) and captions. Editing pace can change without affecting cost. English-language video requests are supported. Each confirmed update creates one public estimate entry; the studio’s cases and hourly rate stay in the studio view. The other participant approves or declines each request. When a client is considering a specific change, Deal asks for clarification in the conversation. Answer in the message field. A price question alone creates no request for approval. Other requests can be discussed and included in the editable scope. An unsent question draft lives in the current discussion tab until navigation or refresh.

The `theme` Chrome scenario checks a dark theme for an entire page with concert photos and a photo of a dark laptop in the hero section. Only the page-wide choice offers **Approve change** to the other participant.
