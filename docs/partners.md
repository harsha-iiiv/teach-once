# Partner integrations

This page is the source-of-truth map of every partner in the Teach Once stack: what it does, which env vars it reads, where the code lives, and how to verify it yourself.

The Build Break build log with the same evidence lives in [`../hackathon.md`](../hackathon.md).

## Status at a glance

| Partner | Status today | Source evidence |
| --- | --- | --- |
| **Convex** (required) | **Live** — schema, queries, mutations, actions, HTTP routes, seed, real-time UI | `convex/schema.ts`, `convex/procedures.ts`, `convex/sessions.ts`, `convex/members.ts`, `convex/notifications.ts`, `convex/seed.ts`, `convex/integrations.ts`, `convex/http.ts`, `src/main.tsx`, `src/App.tsx`, `src/screens/*.tsx` |
| **AssemblyAI** | **Wired, key-gated** — real transcribe + TTS calls, wired into Capture and Parent guide | `convex/integrations.ts` → `transcribe`, `speak`; `src/screens/Capture.tsx` → `runTranscribe`; `src/screens/ParentGuide.tsx` → `speakLine` |
| **Firecrawl** | **Wired, key-gated** — real v2 scrape + search, used by `buildProcedure` | `convex/integrations.ts` → `research`, `researchOfficialDoc`; `convex/procedureLogic.ts` → `officialDocForTask` |
| **supermemory** | **Wired, key-gated** — real v5 remember + recall, used by `buildProcedure` | `convex/integrations.ts` → `remember`, `recall`, `recallMemories`; `convex/members.ts` → `memories`, `addMemory`; `convex/seed.ts` → `seedDemo` |
| **Photon** | **Wired, key-gated** — real v1 spaces/users/messages calls; project has 0 spaces so `sendGuide` returns `sent: false` until a conversation exists | `convex/integrations.ts` → `sendGuide`; `convex/http.ts` → `/photon/webhook`; `src/screens/ProcedureDetail.tsx` → `handleSend` |
| **HEDRA** | **Wired, key-gated** — real v3 model/job calls; `HEDRA_API_KEY` not set → graceful `not_configured` | `convex/integrations.ts` → `generateVideo`; `convex/procedures.ts` → `setVideo`; `src/screens/ProcedureDetail.tsx` → `handleGenerateVideo` |
| **Anchor Browser** | **Wired, key-gated** — real `perform-web-task` call; key not set → graceful demo fallback; backend action only | `convex/integrations.ts` → `verifyProcedure`; `convex/procedures.ts` → `setVerifiedBy` |
| **WorkOS** | **Wired, key-gated** — authorize URL + code exchange helpers; keys not set → `configured: false`; backend only | `convex/workos.ts` → `status`, `getAuthorizationUrl`, `authenticateWithCode` |
| **Sentry** | **Wired, key-gated (backend)** — envelope sender in `reportError`; `SENTRY_DSN` not set → console fallback; frontend `@sentry/react` installed but not initialized | `convex/integrations.ts` → `reportError`; `package.json` → `@sentry/react` |
| **Mastra** | **Wired, LLM live** — real `Agent` calls for generic procedures + recovery through an OpenAI-compatible provider (`OPENAI_API_KEY` + `OPENAI_BASE_URL` + `MASTRA_MODEL`); deterministic fallback if the call fails | `convex/agents.ts` → `extractProcedure`, `recoverStep`, `agentStatus`; `convex/procedureLogic.ts` → `buildDeterministicProcedure`, `buildDeterministicRecovery` |
| **Revyl** | **Metadata only** — `verifiedBy` label strings, no live Revyl run in the repo | `convex/integrations.ts` → `buildProcedure`; `convex/seed.ts` → `seedDemo`; `src/screens/ProcedureDetail.tsx` |
| **Daytona** | **Not yet integrated** — no source references | — |
| **InstaBox** | **Not yet integrated** — no source references | — |
| **treg** | **Not yet integrated** — no source references | — |
| **Entire** | **Not yet integrated** — no source references | — |
| **gitcafe** | **Not yet integrated** — no source references | — |

Status legend:

- **Live** — the product runs on it today.
- **Wired, key-gated** — the source makes a real outbound API call when the env key is set and returns a clearly labelled fallback when it is not.
- **Wired, LLM live** — real Mastra agent code calling an OpenAI-compatible LLM (`OPENAI_API_KEY`, `OPENAI_BASE_URL`, `MASTRA_MODEL` set on the Convex deployment), with a deterministic fallback if the call fails.
- **Metadata only** — the partner name appears only as a label or string.
- **Not yet integrated** — no source references.

## How keys reach Convex

Convex actions read `process.env.*` from the **Convex deployment's** environment, not from the Vite client bundle.

- Client-side config lives in `.env.local` (gitignored): `VITE_CONVEX_URL`, `VITE_CONVEX_SITE_URL`, `CONVEX_DEPLOYMENT`.
- Server-side keys live in `.env.secrets` (gitignored) locally and must be set on the deployment with `npx convex env set <KEY> <value>` or in the Convex dashboard under **Settings → Environment Variables**.
- `.env.secrets` currently contains names for `FIRECRAWL_API_KEY`, `SUPERMEMORY_API_KEY`, `PHOTON_PROJECT_ID`, `PHOTON_API_KEY`, `ASSEMBLYAI_API_KEY`, and `CONVEX_ACCESS_TOKEN` (plus the Convex deployment vars). The Convex deployment also has `OPENAI_API_KEY`, `OPENAI_BASE_URL`, and `MASTRA_MODEL` set for Mastra. Not set yet: `HEDRA_API_KEY`, `ANCHORBROWSER_API_KEY` / `ANCHOR_API_KEY`, `WORKOS_API_KEY` + `WORKOS_CLIENT_ID`, `SENTRY_DSN`.
- Never commit `.env.local` or `.env.secrets`; both are in `.gitignore`.

## Fast verification

```bash
# 1. Partner flags on the deployed Convex site (200 = ok)
curl -sS "$(grep '^VITE_CONVEX_SITE_URL=' .env.local | cut -d= -f2-)/health"

# 2. Live partner checks (reads .env.local + .env.secrets, never prints secrets)
node scripts/verify-partners.mjs

# 3. Build + /health smoke check
node scripts/smoke.mjs
```

Latest `node scripts/verify-partners.mjs` result: **7 PASS, 0 FAIL, 4 SKIP** — Convex, Convex actions, Convex `buildProcedure`, AssemblyAI, Firecrawl, supermemory, and Photon PASS; Hedra, Anchor Browser, WorkOS, and Sentry SKIP because their keys are not set.

Latest deployed `/health` response:

```json
{"ok":true,"service":"teach-once","partners":{"convex":true,"assemblyai":true,"firecrawl":true,"supermemory":true,"photon":true,"hedra":false,"anchor":false,"workos":false,"sentry":false,"mastra":true,"mastraLlm":true}}
```

---

## Convex (required)

**What it does in Teach Once.** Convex is the entire backend and real-time sync layer: the family/member/procedure/session/event/memory/notification schema, the procedure graph store, the session state machine that tracks Amma's progress step by step, the "Amma did it 🎉" notification, the HTTP routes (`/health`, `/photon/webhook`), and the action layer that talks to partners.

**Env vars.**

| Variable | Where | Purpose |
| --- | --- | --- |
| `CONVEX_DEPLOYMENT` | `.env.local` | Deployment selector used by the Convex CLI (`dev:energized-marmot-884`) |
| `VITE_CONVEX_URL` | `.env.local`, CI build env | `https://energized-marmot-884.convex.cloud` — passed to `ConvexReactClient` |
| `VITE_CONVEX_SITE_URL` | `.env.local` | `https://energized-marmot-884.convex.site` — HTTP actions origin (`/health`, `/photon/webhook`) |
| `CONVEX_ACCESS_TOKEN` | `.env.secrets` | Deploy token for CI / `npx convex deploy` |

**Where the code lives.**

- `convex/schema.ts` → `stepValidator`, `defineSchema` — tables `families`, `members`, `procedures`, `sessions`, `sessionEvents`, `memories`, `notifications`.
- `convex/procedures.ts` → `list`, `get`, `create`, `remove`, `setStatus`, `setVideo`, `setOfficialDoc`, `setVerifiedBy`, `generateGuide`.
- `convex/sessions.ts` → `start`, `getLatest`, `advance`, `wrongTap`, `recover`, `stuck`, `complete`.
- `convex/members.ts` → `list`, `get`, `memories`, `addMemory`.
- `convex/notifications.ts` → `list`, `markRead`.
- `convex/seed.ts` → `seedDemo`, `resetDemo`.
- `convex/integrations.ts` → `buildProcedure`, `transcribe`, `speak`, `research`, `recoverStep`, `remember`, `recall`, `sendGuide`, `generateVideo`, `verifyProcedure`, `reportError`.
- `convex/agents.ts` → `extractProcedure`, `recoverStep`, `agentStatus`.
- `convex/procedureLogic.ts` → `HERO_STEPS`, `buildDeterministicProcedure`, `applyMemoriesToSteps`, `buildDeterministicRecovery`, `officialDocForTask`, `fallbackLabelsFor`.
- `convex/workos.ts` → `status`, `getAuthorizationUrl`, `authenticateWithCode`.
- `convex/http.ts` → `GET /health`, `OPTIONS /health`, `POST /photon/webhook`, `GET /photon/webhook`.
- `src/main.tsx` → `ConvexProvider`, `ConvexReactClient`.
- `src/App.tsx` → `useQuery(api.procedures.list)`, `useMutation(api.seed.seedDemo)`; screens use `useQuery`, `useMutation`, `useAction`.

**How to verify.**

```bash
# Deployment is reachable (expect HTTP 200 and a version string)
curl -sS "$(grep '^VITE_CONVEX_URL=' .env.local | cut -d= -f2-)/version"

# Health route (expect ok: true + partner flags)
curl -sS "$(grep '^VITE_CONVEX_SITE_URL=' .env.local | cut -d= -f2-)/health"

# Seeded data (expect "The Reddys", Harsha, Amma, 3 procedures)
npx convex run members:list '{}'
npx convex run procedures:list '{}'

# Reset and re-seed the demo
npx convex run seed:resetDemo '{}'
npx convex run seed:seedDemo '{}'
```

In the app: open the Family view and confirm the Reddy family, three guides ("Update phone software", "Connect to Wi-Fi", "Share a photo"), Amma's memory tiles, and the Wins notification render from Convex. Open the Parent guide, tap **Start the guide**, tap through the Galaxy S24 simulator, then open **Live** and watch `sessionEvents` appear in real time.

**Real vs. fallback.** Real: everything above. Fallback: none — Convex is required and live.

---

## AssemblyAI

**What it does in Teach Once.** Turns the kid's spoken narration into text (`transcribe`) and speaks the parent's step-by-step voice lines (`speak`).

**Env vars.** `ASSEMBLYAI_API_KEY` (Convex deployment env; present in `.env.secrets`; `/health` reports `assemblyai: true`).

**Where the code lives.**

- `convex/integrations.ts` → `transcribe` — accepts `audioUrl`, optional `storageId`, optional `languageCode`. For `data:` URLs it uploads the bytes to `POST https://api.assemblyai.com/v2/upload`, then `POST https://api.assemblyai.com/v2/transcript` with `{ audio_url, punctuate: true, format_text: true }`, then polls `GET https://api.assemblyai.com/v2/transcript/{id}` up to 40 times at 1.5 s intervals.
- `convex/integrations.ts` → `speak` — maps the language to a voice (`TTS_VOICES`, 25 languages: English `aai-montgomery`, Hindi `aai-shubham`, etc.), calls `POST https://tts.us.assemblyai.com/v1/speech` with `{ text, voice_id, container: "wav", stream: false }`, stores the WAV in Convex storage, and returns a playable `audioUrl`.
- UI wiring: `src/screens/Capture.tsx` → `runTranscribe` (`useAction(api.integrations.transcribe)`); `src/screens/ParentGuide.tsx` → `speakLine` (`useAction(api.integrations.speak)`), which plays the returned audio or falls back to browser `speechSynthesis` (`te-IN`).

**How to verify.**

```bash
# English TTS: expect provider "assemblyai" and a non-null audioUrl (stored in Convex storage)
npx convex run integrations:speak '{"text":"Open Settings.","language":"english"}'

# Telugu: expect provider "browser-speech" with a reason (AssemblyAI TTS does not support Telugu yet)
npx convex run integrations:speak '{"text":"Settings open cheyandi.","language":"telugu"}'

# Transcription: pass a hosted audio URL (or storageId)
npx convex run integrations:transcribe '{"audioUrl":"https://..."}'
```

`node scripts/verify-partners.mjs` checks the AssemblyAI transcript list (200) and TTS (200, `audio/wav`, `voice=aai-montgomery`).

**Real vs. fallback.** Real HTTP calls to AssemblyAI when the key is set. Fallback: `transcribe` returns the demo transcript (`provider: "demo"`) when the key or audio is missing; `speak` returns `{ audioUrl: null, provider: "browser-speech" }` when the key is missing, on API error, or for unsupported languages. **Telugu is in `TTS_UNSUPPORTED`**, so Telugu voice lines always use browser speech synthesis (`te-IN`) even with the key set; English/Hindi/etc. use AssemblyAI TTS.

---

## Firecrawl

**What it does in Teach Once.** Scrapes the official help page for a task into markdown so the guide can cite a trustworthy source, and searches for a doc when the task is not one of the known flows.

**Env vars.** `FIRECRAWL_API_KEY` (Convex deployment env; present in `.env.secrets`; `/health` reports `firecrawl: true`).

**Where the code lives.**

- `convex/integrations.ts` → `research` — `POST https://api.firecrawl.dev/v2/scrape` with `{ url, formats: ["markdown"], onlyMainContent: true }`; returns `{ title, markdown, description, url, provider: "firecrawl" }`.
- `convex/integrations.ts` → `researchOfficialDoc` (called by `buildProcedure`) — picks the known official doc via `officialDocForTask` (`convex/procedureLogic.ts`: hero → Apple Support `https://support.apple.com/en-us/108958`, Wi-Fi → Google Android Help, Photos → Google Photos Help); for unknown tasks with a key it calls `POST https://api.firecrawl.dev/v2/search` and scrapes the top result; stores `officialDocUrl` / `officialDocTitle` on the procedure.
- UI: `src/screens/ProcedureDetail.tsx` renders the "Official reference" card with an **Open official doc** link.

**How to verify.**

```bash
npx convex run integrations:research '{"url":"https://support.apple.com/en-us/108958"}'
```

With the key: expect `provider: "firecrawl"` and non-empty `markdown`. Without the key: `provider: "demo"` with a short fallback summary. `node scripts/verify-partners.mjs` checks `v2/scrape` (200 on example.com) and `buildProcedure` storing the Apple Support doc for the hero flow.

**Real vs. fallback.** Real HTTP calls when the key is set; demo fallback otherwise. `buildProcedure` uses `researchOfficialDoc` for every new procedure.

---

## supermemory

**What it does in Teach Once.** Long-term memory about each family member — device, language, struggles, preferences — so guides adapt (for example: Amma reads Telugu, prefers voice, and looks for "Software Update" under Settings). Memories are recalled when a procedure is built and applied to the step fallback labels.

**Env vars.** `SUPERMEMORY_API_KEY` (Convex deployment env; present in `.env.secrets`; `/health` reports `supermemory: true`).

**Where the code lives.**

- `convex/integrations.ts` → `remember` — stores locally via `members.addMemory`, then `POST https://api.supermemory.ai/ns/teach_once_member_{memberId}/document` with `{ content, metadata: { kind, memberId, tag }, dreaming: "instant" }`; returns `provider: "supermemory"` or `"convex"`.
- `convex/integrations.ts` → `recall` / `recallMemories` — reads Convex `memories`, then `POST https://api.supermemory.ai/ns/teach_once_member_{memberId}/search` with `{ query, searchMode: "hybrid", limit }`; merges remote results with local memories (deduped); returns `provider: "supermemory"` or `"convex"`.
- `convex/integrations.ts` → `buildProcedure` — calls `recallMemories` for the parent, applies memories via `applyMemoriesToSteps` (`convex/procedureLogic.ts`), and returns `memoriesUsed`.
- `convex/schema.ts` → `memories` table and `members.supermemoryTag`; `convex/members.ts` → `memories`, `addMemory`; `convex/seed.ts` → `seedDemo` inserts four memories for Amma.
- UI: `src/screens/Dashboard.tsx` "Amma's memory" card (Device / Language / Struggle / Preference tiles); `src/screens/LiveProgress.tsx` memory panel.

**How to verify.**

```bash
# List members to get Amma's id, then read her memories
npx convex run members:list '{}'
npx convex run members:memories '{"memberId":"<amma-id>"}'

# Recall (supermemory search + Convex merge): expect provider "supermemory" with the key
npx convex run integrations:recall '{"memberId":"<amma-id>"}'

# Store a memory (expect provider "supermemory" with the key, "convex" without)
npx convex run integrations:remember '{"memberId":"<amma-id>","content":"Prefers short Telugu voice lines.","kind":"preference"}'
```

`node scripts/verify-partners.mjs` checks the v5 add (200, document `done`) and search (200, results returned).

**Real vs. fallback.** Real HTTP calls to supermemory v5 when the key is set; the Convex `memories` table is the durable local store either way. `recall` is used by `buildProcedure`; `remember` is a backend action not yet called from a UI button. Note: the backend verification added one real preference memory for Amma ("Prefers short Telugu voice lines and a gentle pace.") to Convex + supermemory, so recall returns 5 Convex memories + the supermemory copy.

---

## Photon

**What it does in Teach Once.** Delivers the finished guide link to the parent on WhatsApp (or iMessage) and receives Photon webhooks.

**Env vars.**

| Variable | Required | Purpose |
| --- | --- | --- |
| `PHOTON_API_KEY` | Yes (for real sends) | Bearer token for `api.photon.codes` |
| `PHOTON_PROJECT_ID` | Yes (for real sends) | Photon project id (`vardhan-api`) |
| `PHOTON_SPACE_ID` | Optional | Override the auto-discovered conversation |
| `PHOTON_SENDER_ID` | Optional | Override the auto-discovered agent sender |
| `PHOTON_WEBHOOK_SECRET` | Optional | Standard Webhooks signing secret for `/photon/webhook` |
| `TEACH_ONCE_APP_URL` / `APP_URL` | Optional | Base URL for the guide link (default `https://harsha-iiiv.github.io/teach-once`) |

`PHOTON_API_KEY` and `PHOTON_PROJECT_ID` are present in `.env.secrets`; `/health` reports `photon: true`.

**Where the code lives.**

- `convex/integrations.ts` → `sendGuide` — builds `guideUrl = ${appUrl}/?guide=${procedureId}`; if `spaceId`/`senderId` are not provided it calls `GET https://api.photon.codes/v1/projects/{projectId}/spaces` and `/users` to find a WhatsApp space and an agent sender; then `POST https://api.photon.codes/v1/projects/{projectId}/messages` with `Authorization: Bearer`, `Photon-Version: 2026-07-01`, `Idempotency-Key`, and `{ spaceId, senderId, content: { type: "text", format: "plain", text } }`; marks the procedure `sent` on success.
- `convex/http.ts` → `POST /photon/webhook` (verifies the Standard Webhooks signature when `PHOTON_WEBHOOK_SECRET` is set, logs the payload, returns `{ ok: true, received: true }`), `GET /photon/webhook` (health probe).
- UI: `src/screens/ProcedureDetail.tsx` → `handleSend` ("Send to Amma").

**How to verify.**

```bash
# Send the guide link (expect sent:false with provider "photon" until a conversation exists)
npx convex run integrations:sendGuide '{"procedureId":"<procedure-id>","parentId":"<amma-id>"}'

# Webhook probe
curl -sS "$(grep '^VITE_CONVEX_SITE_URL=' .env.local | cut -d= -f2-)/photon/webhook"
```

`node scripts/verify-partners.mjs` checks the Photon project (`GET /v1/projects/{id}` → 200) and reports `spaces=0; users=0`.

**Real vs. fallback.** Real Photon v1 API calls when the keys are set. **Current state:** the Photon project has 0 spaces and 0 users, so `sendGuide` returns `{ sent: false, provider: "photon", message: "No Photon conversation found yet — message the Photon line once, then send again.", guideUrl }` — no WhatsApp message is delivered until a conversation exists (or `PHOTON_SPACE_ID` / `PHOTON_SENDER_ID` are set). Without keys it returns `{ sent: false, provider: "demo", message: "Guide link ready — connect Photon to deliver it on WhatsApp.", guideUrl }`.

---

## HEDRA

**What it does in Teach Once.** Generates a short avatar explainer video for a procedure so the parent can watch the task being done.

**Env vars.**

| Variable | Required | Purpose |
| --- | --- | --- |
| `HEDRA_API_KEY` | Yes (for real renders) | Bearer token for `api.hedra.com` — **not set on the deployment yet** (`/health` reports `hedra: false`) |
| `HEDRA_REFERENCE_IMAGE_URL` | Optional | Default start image when `args.imageUrl` is not passed |
| `HEDRA_MODEL` | Optional | Model id (default `omnihuman-15`) |

**Where the code lives.**

- `convex/integrations.ts` → `generateVideo` — uses `args.imageUrl` / `args.audioUrl` or `HEDRA_REFERENCE_IMAGE_URL` + `procedure.audioStorageId`; `POST https://api.hedra.com/v3/models/{model}` with `{ input: { resolution: "720p", start_image: { source: "url", url }, audio: { source: "url", url } } }`; polls `GET https://api.hedra.com/v3/jobs/{jobId}` up to 20 times at 3 s; saves the result with `procedures.setVideo`.
- `convex/procedures.ts` → `setVideo` and `convex/schema.ts` → `procedures.videoUrl`.
- UI: `src/screens/ProcedureDetail.tsx` → `handleGenerateVideo` ("Generate video").

**How to verify.**

```bash
npx convex run integrations:generateVideo '{"procedureId":"<procedure-id>"}'
```

Without `HEDRA_API_KEY`: expect `{ videoUrl: null, provider: "demo", status: "not_configured", message: "Set HEDRA_API_KEY to generate an avatar video." }`. With a key but no image/audio: `status: "needs_assets"`. With a key and assets: `status: "completed"` and a `videoUrl` saved on the procedure.

**Real vs. fallback.** Real HEDRA v3 API calls when the key and assets are present. **Current state:** `HEDRA_API_KEY` is not set, so the action returns the graceful `not_configured` fallback and the UI shows "Video renderer is in demo mode."

---

## Anchor Browser

**What it does in Teach Once.** Verifies a procedure against its official documentation page by driving a real browser session to check that the target label appears on the page; on success it updates `verifiedBy`.

**Env vars.** `ANCHORBROWSER_API_KEY` or `ANCHOR_API_KEY` (not set on the deployment yet; `/health` reports `anchor: false`).

**Where the code lives.** `convex/integrations.ts` → `verifyProcedure` — `POST https://api.anchorbrowser.io/v1/tools/perform-web-task` with `anchor-api-key` and a prompt to open the procedure's `officialDocUrl` and check for a label; deletes the session (`DELETE https://api.anchorbrowser.io/v1/sessions/{sessionId}`); on a YES answer calls `procedures.setVerifiedBy` with `"Anchor Browser agent · {host}"`.

**How to verify.**

```bash
npx convex run integrations:verifyProcedure '{"procedureId":"<procedure-id>"}'
```

Without the key: expect `{ verified: false, provider: "demo", message: "Set ANCHORBROWSER_API_KEY to verify with Anchor Browser." }`. With the key: `provider: "anchor"` and `verified: true/false` with the agent's `result`.

**Real vs. fallback.** Real Anchor Browser call when the key is set; demo fallback otherwise. **Current state:** key not set, and the action is not yet wired to a UI button.

---

## WorkOS

**What it does in Teach Once (optional).** Family accounts and sign-in (kid vs. parent roles) so each family's procedures, sessions, and memories are scoped to the right people.

**Env vars.** `WORKOS_API_KEY`, `WORKOS_CLIENT_ID` (not set on the deployment yet; `/health` reports `workos: false`).

**Where the code lives.** `convex/workos.ts`:

- `status` — returns `{ configured, provider: "workos", clientId }`.
- `getAuthorizationUrl` — builds `https://api.workos.com/user_management/authorize?client_id=...&redirect_uri=...&response_type=code` (plus optional `state`, `connection`, `organization_id`); returns `{ configured: false, url: null }` without keys.
- `authenticateWithCode` — `POST https://api.workos.com/user_management/authenticate` with `client_id`, `client_secret`, `grant_type: "authorization_code"`, `code`; returns `{ configured, user, provider: "workos" }` or an `error`.

**How to verify.**

```bash
npx convex run workos:status '{}'
npx convex run workos:getAuthorizationUrl '{"redirectUri":"https://harsha-iiiv.github.io/teach-once/"}'
```

Without keys: `{ configured: false, ... }`. With keys: `configured: true` and a WorkOS authorize URL / user payload.

**Real vs. fallback.** Real WorkOS User Management calls when the keys are set; `configured: false` fallback otherwise. **Current state:** keys not set; backend helpers only — no sign-in screen in `src/` yet. Today the app uses the seeded Reddy family with no auth.

---

## Sentry

**What it does in Teach Once.** Captures runtime errors — backend errors through `integrations.reportError` (Sentry envelope API) and, once initialized, frontend errors through `@sentry/react`.

**Env vars.** `SENTRY_DSN` (not set on the deployment yet; `/health` reports `sentry: false`).

**Where the code lives.**

- `convex/integrations.ts` → `reportError` — parses `SENTRY_DSN` (`https://<key>@<host>/<projectId>`), builds a Sentry event, and `POST`s an envelope to `https://{host}/api/{projectId}/envelope/` with `x-sentry-auth`; returns `{ reported: true, provider: "sentry", eventId, status }`. Without a DSN it logs `[sentry:fallback]` to the console and returns `{ reported: false, provider: "console" }`.
- `package.json` → `@sentry/react` dependency. There is no `Sentry.init`, error boundary, or capture call in `src/` yet.

**How to verify.**

```bash
npx convex run integrations:reportError '{"message":"smoke test","source":"docs"}'
```

Without `SENTRY_DSN`: expect `{ reported: false, provider: "console" }` and a console log. With a DSN: `provider: "sentry"` and `reported: true`.

**Real vs. fallback.** Backend envelope sender is real when `SENTRY_DSN` is set; console fallback otherwise. **Current state:** `SENTRY_DSN` not set; `reportError` is not called from the UI yet; the frontend `@sentry/react` package is installed but not initialized.

---

## Mastra

**What it does in Teach Once.** Runs the procedure-building agent (`extractProcedure`) and the recovery agent (`recoverStep`) with structured output, so generic tasks and unexpected UI changes can be handled by an LLM instead of only deterministic rules.

**Env vars.**

| Variable | Purpose |
| --- | --- |
| `MASTRA_GATEWAY_API_KEY` | Use the Mastra gateway (`mastra/openai/gpt-6.2-sol`) |
| `OPENAI_API_KEY` | OpenAI-compatible API key (`openai/gpt-6.2-sol`) |
| `OPENAI_BASE_URL` | Base URL of the OpenAI-compatible provider (no `/v1` suffix) |
| `ANTHROPIC_API_KEY` | Use Anthropic directly (`anthropic/claude-haiku-5-5`) |
| `MASTRA_MODEL` | Optional model override |

The deployment has `OPENAI_API_KEY`, `OPENAI_BASE_URL`, and `MASTRA_MODEL=openai/gpt-6.2-sol` set (`/health` reports `mastra: true, mastraLlm: true`).

**Where the code lives.**

- `convex/agents.ts` (`"use node"`) → `extractProcedure` — builds a `new Agent({ id: "teach-once-procedure-agent", model, instructions })` from `@mastra/core/agent`, calls `agent.generate(prompt, { structuredOutput: { schema: procedureZod } })`, and normalizes the steps. Hero/Wi-Fi/Photos flows return deterministic steps before the LLM is consulted.
- `convex/agents.ts` → `recoverStep` — `new Agent({ id: "teach-once-recovery-agent", ... })` with `recoveryZod` (`{ newLabel, message }`).
- `convex/agents.ts` → `agentStatus` — returns `{ provider: "mastra", configured, model, llmProvider, fallback: "deterministic" }`.
- `convex/integrations.ts` → `buildProcedure` calls `agents.extractProcedure`; `recoverStep` calls `agents.recoverStep`.
- `convex/procedureLogic.ts` → `buildDeterministicProcedure`, `buildDeterministicRecovery` — the deterministic fallback used when no LLM key is set, the flow is a known hero/Wi-Fi/Photos flow, or the agent call fails.

**How to verify.**

```bash
# Expect configured:true, model:"openai/gpt-6.2-sol", llmProvider:"openai"
npx convex run agents:agentStatus '{}'

# Deterministic fallback for the hero flow
npx convex run agents:extractProcedure '{"title":"Update phone software","description":"Keep Amma up to date","transcript":"Open Settings. Scroll down and tap General. Tap Software Update. Tap Download and Install, then wait for it to finish.","capturedSteps":[{"label":"Settings","screen":"home"},{"label":"General","screen":"settings"},{"label":"Software Update","screen":"general"},{"label":"Download and Install","screen":"software_update"}]}'
```

**Real vs. fallback.** Real Mastra `Agent` calls with `zod` structured output through the OpenAI-compatible provider. Fallback: deterministic procedure/recovery logic in `convex/procedureLogic.ts` (`provider: "deterministic"`). **Current state:** the LLM is live — `integrations:buildProcedure` on a generic task returns `provider: "mastra"` with LLM-written steps and Telugu lines, and `integrations:recoverStep` returns `provider: "mastra"` with an LLM-written recovery message; hero/Wi-Fi/Photos flows stay deterministic by design.

---

## Revyl

**What it does in Teach Once (planned).** Verifies procedures on real device simulators/emulators (iPhone 15 Pro simulator, Galaxy S24 emulator) before a guide is marked ready.

**Env vars.** None in source yet.

**Where the code lives.** Metadata only:

- `convex/integrations.ts` → `buildProcedure` sets `verifiedBy: "Checked on iPhone 15 Pro simulator"`.
- `convex/seed.ts` → `seedDemo` sets `verifiedBy: "Checked on iPhone 15 Pro simulator"` and `"Checked on Galaxy S24 emulator"`.
- `src/screens/ProcedureDetail.tsx` renders the `verifiedBy` chip.

**How to verify.** Open any seeded procedure (for example "Update phone software") and look for the `✓ Checked on iPhone 15 Pro simulator` chip in the header.

**Real vs. fallback.** **Metadata only.** No Revyl API call, CLI run, or CI workflow exists in this repo yet. The `verifiedBy` string is a placeholder label until a real Revyl run is wired in. (`verifyProcedure` can overwrite `verifiedBy` with `"Anchor Browser agent · {host}"` when Anchor verifies.)

---

## Other stack partners (not yet integrated)

These names are part of the wider partner stack but have no source references in Teach Once today:

| Partner | Status | Notes |
| --- | --- | --- |
| Daytona | Not yet integrated | No source references. Candidate use: isolated dev environments for verification runs. |
| InstaBox | Not yet integrated | No source references. |
| treg | Not yet integrated | No source references. |
| Entire | Not yet integrated | No source references. |
| gitcafe | Not yet integrated | No source references. |

## Adding a partner integration

1. Add the server key to the Convex deployment env (`npx convex env set KEY value`) and to `.env.secrets` locally — never to `.env.local` or source.
2. Add a Convex `action` in `convex/integrations.ts` (or a new module) that reads `process.env.KEY`, calls the partner API, and returns a labelled fallback when the key is missing.
3. Call it from the UI through `useAction(api.<module>.<action>)` or from `procedures.generateGuide` / `sessions.*`.
4. Update this file and `hackathon.md` with the real file path and function name, add a check to `scripts/verify-partners.mjs`, and add a verification command.
