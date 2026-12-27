# Teach Once

**Teach it once. They'll do it themselves.**

A kid records a 30-second demo of a phone task on an iPhone. Their parent gets a step-by-step guide on their Android phone in Telugu — and the guide recovers in real time when the interface changes.

- **Live app:** <https://harsha-iiiv.github.io/teach-once/> (GitHub Pages, deployed from `main` by `.github/workflows/deploy.yml`)
- **70-second demo video:** <https://harsha-iiiv.github.io/teach-once/demo.mp4> (also in [`public/demo.mp4`](public/demo.mp4)) — PhonePe demo, ChatGPT demo with drift recovery and a real AI-generated picture, and the live feed, with voiceover.
- **Repo:** <https://github.com/harsha-iiiv/teach-once>
- **Build log (Convex Build Break):** [`hackathon.md`](hackathon.md)
- **Partner map:** [`docs/partners.md`](docs/partners.md)
- **90-second demo script:** [`docs/demo-script.md`](docs/demo-script.md)

## Product overview

Parents call their kids for phone help. The kid is on an iPhone, the parent is on an Android phone, and the instructions go stale the moment the interface changes — after a One UI update, the "Software Update" row Amma was told to find is now called "System update".

Teach Once turns a one-time demo into a durable guide:

1. **Teach** — the kid taps through a live iPhone 15 Pro simulator while recording, narrates (browser speech recognition, or upload audio and transcribe with AssemblyAI), and taps **Generate guide**. The demo path is Settings → General → Software Update → Download and Install; for a custom task, tap any app or setting (for example App Store → Search → ChatGPT → Get → Open → Sign in with Google → Generate an image) and the LLM builds the guide. Inside the simulator the ChatGPT app is live: type any message for a real LLM reply, or **Generate an image** for a real AI-generated picture (`convex/simulator.ts` → `chat`, `generateImage`).
2. **Procedure graph** — the demo becomes an ordered procedure: each step has an intent, a target label and description, an English line, a Telugu voice line, fallback labels, and a status (`verified` / `drifted` / `pending`). Firecrawl checks the official doc, supermemory recalls Amma's device and struggles, and Mastra (or the deterministic fallback) builds the steps.
3. **Parent guide** — Amma opens the guide on a Galaxy S24 simulator, taps **Start the guide**, and follows one step at a time in Telugu. The right button glows teal; a wrong tap gets a gentle nudge; **I'm stuck** answers questions in Telugu and English.
4. **Drift recovery** — when the expected label is missing on the Android screen, the guide recovers automatically: "The button moved — it's now under “System update”." The step is marked `drifted` and the new label is highlighted.
5. **"Amma did it 🎉"** — finishing the last step records the win, notifies the kid on the Family dashboard, and shows the celebration screen with stats and "Recovered automatically: “Software Update” is now “System update”."
6. **Share, verify, remember** — the procedure graph can send the guide link via Photon (**Send to Amma**), render a HEDRA avatar video (**Generate video**), and the backend can verify docs with Anchor Browser and report errors to Sentry.

## Architecture

```mermaid
flowchart LR
  subgraph Client["React SPA · Vite + Tailwind (src/)"]
    D["Family dashboard"]
    C["Capture studio + iPhone simulator"]
    P["Procedure graph"]
    G["Parent guide + Galaxy S24 simulator"]
    L["Live progress"]
  end

  subgraph Convex["Convex deployment · energized-marmot-884"]
    Q["Queries<br/>procedures.list/get · members.list/get/memories<br/>sessions.getLatest · notifications.list"]
    M["Mutations<br/>procedures.create/remove/setStatus/setVideo/setVerifiedBy<br/>sessions.start/advance/wrongTap/recover/stuck<br/>members.addMemory · notifications.markRead · seed.seedDemo"]
    A["Actions<br/>procedures.generateGuide<br/>integrations.buildProcedure/transcribe/speak/research<br/>recoverStep/remember/recall/sendGuide/generateVideo<br/>verifyProcedure/reportError<br/>agents.extractProcedure/recoverStep/agentStatus · workos.*"]
    H["HTTP router<br/>GET /health · POST /photon/webhook"]
    DB[("Tables<br/>families · members · procedures · sessions<br/>sessionEvents · memories · notifications")]
  end

  subgraph Partners["Partner APIs"]
    AAI["AssemblyAI"]
    FC["Firecrawl"]
    SM["supermemory"]
    PH["Photon"]
    HD["HEDRA"]
    AB["Anchor Browser"]
    WO["WorkOS"]
    SE["Sentry"]
    MA["Mastra"]
  end

  D --> Q
  D --> M
  C --> A
  P --> A
  G --> A
  G --> M
  L --> Q
  Q --> DB
  M --> DB
  A --> DB
  A --> AAI
  A --> FC
  A --> SM
  A --> PH
  A --> HD
  A --> AB
  A --> WO
  A --> SE
  A --> MA
```

**Data flow in one line:** `Capture studio` → `procedures.generateGuide` → `integrations.buildProcedure` (Mastra `agents.extractProcedure` → supermemory recall → Firecrawl official doc → `procedures.create`) → `Parent guide` (`sessions.start` / `sessions.advance` / `sessions.wrongTap` / `sessions.stuck` + `integrations.speak`) → `sessionEvents` → `Live progress` + `notifications` ("Amma did it 🎉"). Drift recovery runs `resolveTarget` (`src/lib/guide.ts`) → `integrations.recoverStep` → `agents.recoverStep` → `sessions.recover` → step `status: "drifted"` + `recovered` event.

## Screens

| View | File | What it does |
| --- | --- | --- |
| Family | `src/screens/Dashboard.tsx` | The Reddy family (Harsha · Teacher on iPhone 15 Pro, Amma · Learner on Galaxy S24), the family's guides with mini step-graph bars, **Amma's memory** (supermemory tiles), and **Wins** (notifications, mark-read). |
| Teach | `src/screens/Capture.tsx` | Capture studio: live iPhone 15 Pro simulator (`src/components/IPhoneSettings.tsx`), record taps or **Use demo capture**, narrate or transcribe audio (AssemblyAI), then **Generate guide**. |
| Procedure graph | `src/screens/ProcedureDetail.tsx` | Steps with intent, target, EN/TE voice lines, status badges, graph health, **Official reference** (Firecrawl), **Send to Amma** (Photon), **Generate video** (HEDRA), **Open parent guide**, **Live progress**. |
| Parent guide | `src/screens/ParentGuide.tsx` | Amma's Galaxy S24 simulator (`src/components/AndroidSettings.tsx`): **Start the guide**, Telugu voice lines, glowing target, wrong-tap nudges, **I'm stuck** Q&A, automatic drift recovery, and the **Amma did it 🎉** celebration. |
| Live | `src/screens/LiveProgress.tsx` | Real-time session status, step checklist, event feed (`started`, `step_completed`, `wrong_tap`, `recovered`, `stuck`, `question`, `completed`), and memory panel via `sessions.getLatest` + `members.memories`. |

## Convex backend

| Module | Exports |
| --- | --- |
| `convex/schema.ts` | `stepValidator`, `defineSchema` — tables `families`, `members`, `procedures`, `sessions`, `sessionEvents`, `memories`, `notifications` |
| `convex/procedures.ts` | `list`, `get`, `create`, `remove`, `setStatus`, `setVideo`, `setOfficialDoc`, `setVerifiedBy`, `generateGuide` |
| `convex/sessions.ts` | `start`, `getLatest`, `advance`, `wrongTap`, `recover`, `stuck`, `complete` |
| `convex/members.ts` | `list`, `get`, `memories`, `addMemory` |
| `convex/notifications.ts` | `list`, `markRead` |
| `convex/seed.ts` | `seedDemo`, `resetDemo` |
| `convex/integrations.ts` | `buildProcedure`, `transcribe`, `speak`, `research`, `recoverStep`, `remember`, `recall`, `sendGuide`, `generateVideo`, `verifyProcedure`, `reportError` |
| `convex/agents.ts` | `extractProcedure`, `recoverStep`, `agentStatus` (Mastra `Agent` + `zod` structured output) |
| `convex/procedureLogic.ts` | `HERO_STEPS`, `buildDeterministicProcedure`, `applyMemoriesToSteps`, `buildDeterministicRecovery`, `officialDocForTask`, `fallbackLabelsFor` |
| `convex/workos.ts` | `status`, `getAuthorizationUrl`, `authenticateWithCode` |
| `convex/http.ts` | `GET /health`, `OPTIONS /health`, `POST /photon/webhook`, `GET /photon/webhook` |

The app auto-seeds the Reddy family on first load when there are no procedures (`seed.seedDemo`).

## Partner integrations

Teach Once is built for the Convex Build Break partner stack. Full details, env vars, and verification commands are in [`docs/partners.md`](docs/partners.md); the evidence-backed summary is in [`hackathon.md`](hackathon.md).

| Partner | Status today | Where |
| --- | --- | --- |
| Convex (required) | **Live** | `convex/**`, `src/main.tsx`, `src/App.tsx`, `src/screens/*` |
| AssemblyAI | **Wired, key-gated** — transcribe + TTS (Telugu falls back to browser speech) | `convex/integrations.ts` → `transcribe`, `speak`; `src/screens/Capture.tsx` → `runTranscribe`; `src/screens/ParentGuide.tsx` → `speakLine` |
| Firecrawl | **Wired, key-gated** — v2 scrape + search, used by `buildProcedure` | `convex/integrations.ts` → `research`, `researchOfficialDoc` |
| supermemory | **Wired, key-gated** — v5 remember + recall, used by `buildProcedure` | `convex/integrations.ts` → `remember`, `recall`; `convex/members.ts` → `memories`, `addMemory` |
| Photon | **Wired, key-gated** — real v1 calls; no Photon conversation yet, so `sendGuide` returns `sent: false` until one exists | `convex/integrations.ts` → `sendGuide`; `convex/http.ts` → `/photon/webhook`; `src/screens/ProcedureDetail.tsx` → `handleSend` |
| HEDRA | **Wired, key-gated** — real v3 calls; `HEDRA_API_KEY` not set → graceful `not_configured` | `convex/integrations.ts` → `generateVideo`; `convex/procedures.ts` → `setVideo`; `src/screens/ProcedureDetail.tsx` → `handleGenerateVideo` |
| Anchor Browser | **Wired, key-gated** — real `perform-web-task` call; key not set → demo fallback; backend action only | `convex/integrations.ts` → `verifyProcedure` |
| WorkOS | **Wired, key-gated** — authorize URL + code exchange helpers; keys not set → `configured: false`; backend only | `convex/workos.ts` → `status`, `getAuthorizationUrl`, `authenticateWithCode` |
| Sentry | **Wired, key-gated (backend)** — envelope sender in `reportError`; `SENTRY_DSN` not set → console fallback; frontend `@sentry/react` installed but not initialized | `convex/integrations.ts` → `reportError`; `package.json` |
| Mastra | **Wired, LLM live** — real `Agent` calls for generic procedures + recovery through an OpenAI-compatible provider; deterministic fallback if the call fails | `convex/agents.ts` → `extractProcedure`, `recoverStep`, `agentStatus`; `convex/procedureLogic.ts` |
| Revyl | **Metadata only** (`verifiedBy` labels) | `convex/integrations.ts` → `buildProcedure`; `convex/seed.ts` → `seedDemo` |
| Daytona, InstaBox, treg, Entire, gitcafe | **Not yet integrated** | — |

## Setup

**Prerequisites:** Node.js 20+ and npm. A Convex deployment (the repo is wired to `energized-marmot-884`; use your own with `npx convex dev` if you prefer).

```bash
npm install
```

Create `.env.local` (gitignored):

```bash
CONVEX_DEPLOYMENT=dev:energized-marmot-884
VITE_CONVEX_URL=https://energized-marmot-884.convex.cloud
VITE_CONVEX_SITE_URL=https://energized-marmot-884.convex.site
```

Run the app:

```bash
npm run dev        # http://127.0.0.1:5173
```

Build, test, and smoke-check:

```bash
npm run build                 # tsc --noEmit && vite build → dist/
npm test                      # vitest run
node scripts/smoke.mjs        # dist/index.html + Convex /health (PASS/FAIL)
node scripts/verify-partners.mjs  # live partner checks (PASS/FAIL/SKIP)
```

Backend functions live in `convex/`. Push them with `npx convex dev` (dev deployment) or `npx convex deploy` (production). The GitHub Pages workflow (`.github/workflows/deploy.yml`) builds with `VITE_CONVEX_URL` and publishes `dist/` on every push to `main`.

## Environment variables

| Variable | Where | Required | Purpose |
| --- | --- | --- | --- |
| `VITE_CONVEX_URL` | `.env.local`, CI build | Yes (client) | Convex deployment URL passed to `ConvexReactClient` (`src/main.tsx`) |
| `VITE_CONVEX_SITE_URL` | `.env.local` | Optional | Convex HTTP actions origin; `scripts/smoke.mjs` and `scripts/verify-partners.mjs` use it for `/health` |
| `CONVEX_DEPLOYMENT` | `.env.local` | For Convex CLI | Deployment selector (`dev:energized-marmot-884`) |
| `CONVEX_ACCESS_TOKEN` | `.env.secrets`, CI | For deploy | Convex deploy token |
| `ASSEMBLYAI_API_KEY` | Convex deployment env | Optional | `integrations.transcribe`, `integrations.speak` |
| `FIRECRAWL_API_KEY` | Convex deployment env | Optional | `integrations.research`, `researchOfficialDoc` |
| `SUPERMEMORY_API_KEY` | Convex deployment env | Optional | `integrations.remember`, `integrations.recall` |
| `PHOTON_API_KEY`, `PHOTON_PROJECT_ID` | Convex deployment env | Optional | `integrations.sendGuide` |
| `PHOTON_SPACE_ID`, `PHOTON_SENDER_ID` | Convex deployment env | Optional | Override Photon conversation/sender discovery |
| `PHOTON_WEBHOOK_SECRET` | Convex deployment env | Optional | Standard Webhooks signature check for `POST /photon/webhook` |
| `TEACH_ONCE_APP_URL` / `APP_URL` | Convex deployment env | Optional | Base URL for the guide link (default `https://harsha-iiiv.github.io/teach-once`) |
| `HEDRA_API_KEY` | Convex deployment env | Optional | `integrations.generateVideo` (not set yet) |
| `HEDRA_REFERENCE_IMAGE_URL`, `HEDRA_MODEL` | Convex deployment env | Optional | Default start image / model for HEDRA (default `omnihuman-15`) |
| `ANCHORBROWSER_API_KEY` or `ANCHOR_API_KEY` | Convex deployment env | Optional | `integrations.verifyProcedure` (not set yet) |
| `WORKOS_API_KEY`, `WORKOS_CLIENT_ID` | Convex deployment env | Optional | `convex/workos.ts` auth helpers (not set yet) |
| `SENTRY_DSN` | Convex deployment env | Optional | `integrations.reportError` (not set yet) |
| `OPENAI_API_KEY` / `OPENAI_BASE_URL` / `MASTRA_MODEL` | Convex deployment env | Optional | Mastra LLM provider for `convex/agents.ts` (set on the deployment; deterministic fallback if the call fails) |
| `MASTRA_MODEL` | Convex deployment env | Optional | Override the Mastra model id |

All partner keys are optional: every action returns a clearly labelled fallback (`provider: "demo"`, `"browser-speech"`, `"convex"`, `"console"`, or `"deterministic"`) when its key is missing, so the demo runs without them. Server-side keys are read by Convex actions from the **deployment's** environment (`npx convex env set KEY value` or the Convex dashboard), not from the Vite bundle. `.env.local` and `.env.secrets` are gitignored.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start Vite on `http://127.0.0.1:5173` |
| `npm run build` | Type-check (`tsc --noEmit`) and build to `dist/` |
| `npm run preview` | Preview the production build |
| `npm test` | Run the Vitest suite (`src/lib/recovery.test.ts`, `src/lib/capture.test.ts`, `tests/smoke.test.ts`) |
| `npm run convex:dev` | Run `convex dev` (push functions to the dev deployment) |
| `npm run convex:deploy` | Run `convex deploy` (production deploy) |
| `node scripts/smoke.mjs` | Check `dist/index.html` + assets exist and fetch the Convex `/health` endpoint; prints PASS/FAIL |
| `node scripts/verify-partners.mjs` | Live partner checks against the deployment (Convex, AssemblyAI, Firecrawl, supermemory, Photon; SKIP for unconfigured Hedra/Anchor/WorkOS/Sentry); prints PASS/FAIL/SKIP |

## Demo flow

The full 90-second script with exact clicks and narration is in [`docs/demo-script.md`](docs/demo-script.md). The short version:

1. **Family** — open the app; the Reddy family, six guides, Amma's 9 memories, and 3 wins are seeded. A **Live now** strip points at the in-progress "Video call the grandkids" session.
2. **Watch the 30-second demo** — click the teal button in the hero. It opens Amma's phone on the featured guide ("Make a picture with ChatGPT") and plays the whole thing for you: Play Store → Search → ChatGPT → Install → Sign in with Google → Amma → Continue, the drift from "Generate an image" to "Create image" with the Telugu recovery line, a wrong tap on "Write a poem", Generate, Share, and the confetti celebration with the real cat-in-space picture. **Watch the PhonePe demo** plays "Send money safely" (wrong tap on "Suresh", "Ravi Kumar" → "Ravi Kumar (Milkman)", Pay ₹500). **Demo playing · Stop** lets you take over at any time.
3. **Teach** — click **Teach a new task** (or **Teach**), click **Start recording**, then either follow the demo path (**Settings → General → Software Update → Download and Install**, or click **Use demo capture**) or tap any app or setting for a custom task (e.g. **App Store → Search → ChatGPT → Get → Open → Sign in with Google → Generate an image**). Inside the simulator the ChatGPT app is live: type any message for a real LLM reply, or generate a real AI picture. Add narration (or **Use demo narration**), then **Generate guide** — the LLM writes the steps and Telugu lines, adapting iPhone labels to Android (App Store → Play Store).
4. **Procedure graph** — steps with EN + Telugu voice lines, graph health, the `verifiedBy` chip, and the **Official reference** card.
5. **Parent guide** — click **Open parent guide**, pick any of the six guides, click **Start the guide** (or **Watch Amma do it**), then tap the glowing targets on the Galaxy S24 simulator. The seeded wow cases: **Make a picture with ChatGPT** (Play Store → ChatGPT → Install → Google sign-in → "Generate an image" → "Create image" → Generate → Share, with a real AI-generated cat in space), **Send money safely** (PhonePe, "Ravi Kumar" → "Ravi Kumar (Milkman)"), **Video call the grandkids** (WhatsApp, "Reddy Family" → "Reddy Family Group"), **Connect to Wi-Fi** (wrong tap on Bluetooth), **Update phone software** ("Software Update" → "System update"), and **Share a photo** (wrong tap on Delete).
6. **Drift recovery** — when a label has moved, the guide shows the "UI changed" badge and "The button moved — it's now under …" with a Telugu line, highlights the new target, and persists the new label for next time.
7. **Done** — the celebration screen shows "Amma did it 🎉", the recovered label, gentle nudges, and time; **Back to family** shows the new win and **Live** shows the event feed.

## Testing

- `src/lib/recovery.test.ts` — unit tests for `findRecoveredLabel` and `progressPercent` (`src/lib/recovery.ts`).
- `src/lib/guide.test.ts` — unit tests for the Android screen mapping, ChatGPT drift recovery ("Generate an image" → "Create image"), and update-flow detection (`src/lib/guide.ts`).
- `src/lib/simulator.test.ts` — unit tests for the interactive iPhone simulator screens, live chat history, typing state, and generated images (`src/lib/simulator.ts`).
- `src/lib/capture.test.ts` — unit tests for the iPhone capture helpers (`src/lib/capture.ts`: demo script, transcript helpers, speech recognition helpers, formatting).
- `tests/smoke.test.ts` — docs/config smoke tests: required sections in `hackathon.md`, every partner documented in `hackathon.md` and `docs/partners.md`, demo-script beats, README sections, package scripts/dependencies, core Convex tables, partner source evidence, HTTP routes, and pure helpers (`src/lib/recovery.ts`, `src/lib/guide.ts`).
- `scripts/smoke.mjs` — runtime smoke check for the built app and the Convex `/health` endpoint.
- `scripts/verify-partners.mjs` — live partner verification against the deployment.

## Project structure

```
convex/                 Convex schema, queries, mutations, actions, agents, HTTP routes, seed
  schema.ts             tables + stepValidator
  procedures.ts         procedure graph CRUD + generateGuide action
  sessions.ts           session state machine + drift recovery
  members.ts            family members + memories
  notifications.ts      wins feed
  seed.ts               Reddy family demo data
  integrations.ts       partner actions (AssemblyAI, Firecrawl, supermemory, Photon, HEDRA, Anchor, Sentry, recovery)
  agents.ts             Mastra agents (extractProcedure, recoverStep, agentStatus)
  procedureLogic.ts     deterministic procedure/recovery fallback
  workos.ts             WorkOS auth helpers
  http.ts               GET /health, POST /photon/webhook
src/
  App.tsx               view routing + Convex provider wiring
  main.tsx              ConvexReactClient bootstrap
  screens/              Dashboard, Capture, ProcedureDetail, ParentGuide, LiveProgress
  components/           PhoneFrame, IPhoneSettings, AndroidSettings
  lib/capture.ts        iPhone capture helpers (+ capture.test.ts)
  lib/guide.ts          Android simulator + drift recovery helpers (+ guide.test.ts)
  lib/simulator.ts      interactive iPhone simulator screens (+ simulator.test.ts)
  lib/recovery.ts       findRecoveredLabel, progressPercent (+ recovery.test.ts)
  assets/               chatgpt-cat.jpg (AI-generated demo picture)
public/demo.mp4         70-second demo video with voiceover
tests/smoke.test.ts     docs/config/partner-evidence smoke tests
scripts/smoke.mjs       build + Convex /health smoke check
scripts/verify-partners.mjs  live partner checks
docs/                   partners.md, demo-script.md
hackathon.md            Convex Build Break build log
.github/workflows/      GitHub Pages deploy
```

## Team

- **Harsha** ([@harsha-iiiv](https://github.com/harsha-iiiv)) — product, build, demo.
- Built with Capy coding agents during the **Convex Build Break** hackathon.

The Reddy family (Harsha and Amma) is the demo persona used in the seed data; any resemblance to real family group chats is entirely intentional.

## Hackathon

Built for **Convex Build Break**. See [`hackathon.md`](hackathon.md) for the build log, the problem, how it works, honest partner usage with source-file evidence, and what's next.
