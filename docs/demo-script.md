# 90-second demo script

**Goal:** show the whole loop in 90 seconds — kid records on the iPhone simulator → procedure graph → Amma follows on the Galaxy S24 simulator in Telugu → UI drift recovery → "Amma did it 🎉".

**Format:** one browser window, Family view open. The presenter narrates while clicking. Timings are cumulative.

## Before you start (30 seconds before)

1. Open the app: the live URL `https://harsha-iiiv.github.io/teach-once/` if it is up, otherwise `npm run dev` → `http://127.0.0.1:5173`.
2. Make sure the demo data is fresh. The app auto-seeds on first load when there are no procedures (`seed.seedDemo`). To reset to the clean demo state:
   ```bash
   npx convex run seed:resetDemo '{}'
   ```
   then reload the page. (You can also use **Reset demo** on the Parent guide screen — tap it twice to confirm.)
3. Reload once so no Parent guide session is mid-flight, and land on the **Family** view.
4. Sound on: the Telugu voice lines are spoken with browser speech synthesis (`te-IN`) — AssemblyAI TTS does not support Telugu yet. If no Telugu voice is installed, the Telugu line is always on screen — read it aloud.

## The 90 seconds

| Time | On screen | Exact clicks | Narration |
| --- | --- | --- | --- |
| **0:00–0:08** | Family dashboard: "Teach it once. They'll do it themselves.", the Reddy family card (Harsha · Teacher, Amma · Learner), the family's guides, "Amma's memory", "Wins". | None. | "Every week, Amma calls Harsha because her phone did something new. Teach Once flips that: Harsha teaches once on his iPhone — Amma gets a guide on her Galaxy in Telugu, and it recovers when the screen changes." |
| **0:08–0:30** | Capture studio ("Teach a new task"): iPhone 15 Pro · iOS 18.2 live simulator on the left, "Captured steps", "Narration", and "Guide details" on the right. | 1. Click **Teach** in the top nav (or **Teach a new task** on the Family view).<br>2. Click **Start recording**.<br>3. On the iPhone simulator, tap **Settings** → tap **General** → tap **Software Update** → tap **Download and Install**.<br>4. Click **Use demo narration** (fills the transcript; or upload audio and click **Transcribe** to show AssemblyAI).<br>5. Click **Generate guide** and wait for the Procedure graph screen. | "Harsha records a 30-second demo on his iPhone: Settings, General, Software Update, Download and Install. He narrates it once — or uploads the recording and AssemblyAI transcribes it. Teach Once turns it into a procedure graph." |
| **0:30–0:50** | Procedure graph: "Procedure graph", "Update phone software", chips "Taught on iPhone 15 Pro · iOS 18.2 → Learns on Galaxy S24 · Android 15", "Voice in Telugu", "4 steps", "Taught by Harsha", "✓ Revyl agent · iPhone 15 Pro simulator", "Graph health: 4 verified", the four step cards with EN + TE voice lines, the "Official reference" card (Apple Support · Update your iPhone), and "Share & verify" buttons: **Send to Amma**, **Generate video**, **Open parent guide**, **Live progress**. | 6. Point at the step cards and the EN/TE voice lines on step 3.<br>7. Point at the "Official reference" card (Firecrawl checked the Apple Support doc) and the "Amma's memory" note.<br>8. Click **Open parent guide**. | "Four steps, each with a target, an English line, a Telugu voice line, and fallback labels. Firecrawl checked the official Apple Support doc, supermemory recalled Amma's device and struggles, and the graph is verified." |
| **0:50–1:15** | Parent guide: "Amma's phone · Galaxy S24 · Telugu", "Update phone software", procedure pills, "Amma, let's do this together.", **Start the guide**. Then Step 1 of 4 with the Telugu voice box ("తెలుగులో", **Replay voice**) and the Galaxy S24 simulator on the right with the target glowing teal. | 9. Confirm the **Update phone software** pill is selected.<br>10. Click **Start the guide**.<br>11. Step 1 of 4 ("Open Settings"): on the Galaxy S24 simulator, tap **Settings**.<br>12. Step 2 of 4 ("Tap General"): on the simulator, tap **General**.<br>13. Step 3 of 4 ("Tap Software Update"): the simulator shows **System update** — the guide recovers automatically. Point at the "UI changed" badge and the banner "The button moved — it's now under “System update”." Then tap **System update** on the simulator. | "Amma opens the guide on her Galaxy S24. Start the guide. Step one: 'Settings open cheyandi.' She taps Settings. Step two: 'General meeda tap cheyandi.' Step three — after the One UI update, Software Update is now called System update. Teach Once notices the drift, recovers in real time, and tells Amma in Telugu: 'The button moved — it's now under System update.'" |
| **1:15–1:26** | Step 4 of 4 ("Tap Download and Install"): the simulator shows **Download and install** glowing. Then "Installing the update…" → the celebration screen: "Done · 4/4 steps", "1 UI change recovered", "🎉", "**Amma did it 🎉**", "She finished “Update phone software” on her own — no phone call needed.", stats (Steps 4/4, Recovered 1, Gentle nudges None, Time), and "Recovered automatically: “Software Update” is now “System update”. The guide remembers it for next time." | 14. On the simulator, tap **Download and install**.<br>15. Wait ~2 seconds for the celebration screen.<br>16. Point at "Amma did it 🎉" and the "Recovered automatically" note.<br>17. Click **Back to family** and point at the **Wins** card ("Amma did it 🎉 — She finished “Update phone software” without calling you."). | "Step four: 'Download and Install meeda tap cheyandi.' Amma taps it. Done! Back on Harsha's phone, the Wins card lights up: 'Amma did it 🎉 — She finished Update phone software without calling you.'" |
| **1:26–1:30** | Family dashboard. | None. | "Teach once. They'll do it themselves. That's Teach Once." |

## Presenter notes (current build)

- **Exact button labels in the current UI:**
  - Top nav: **Family**, **Teach**, **Parent guide**, **Live**.
  - Family view: **Teach a new task**, **Open Amma's guide**, guide cards **Open guide** / **Parent view** / **Live**.
  - Capture studio: **Start recording** / **Stop recording** / **Record again**, **Use demo capture**, **Start narrating** / **Stop narrating**, **Use demo narration**, **Choose audio**, **Transcribe**, **Generate guide**, **Reset everything**.
  - Procedure graph: **Open official doc**, **Send to Amma**, **Generate video**, **Open parent guide**, **Live progress**, **Back to family**.
  - Parent guide: **Start the guide**, **Replay voice**, **I'm stuck**, **Back to family**, **Watch again**, **Reset demo** (tap twice to confirm).
  - Simulator taps: iPhone — **Settings** → **General** → **Software Update** → **Download and Install**; Galaxy S24 — **Settings** → **General** → **System update** → **Download and install**.
- **Fast path if you are short on time:** on the Capture studio click **Use demo capture** (fills all 4 steps and jumps the iPhone simulator to the downloading screen), then **Use demo narration**, then **Generate guide**.
- **Why the drift happens on step 3:** the procedure's step 3 targets "Software Update" on the `general` screen, which maps to the Galaxy S24's `software_update` screen where the row is now "System update". `resolveTarget` (`src/lib/guide.ts`) returns `{ label: "System update", drifted: true }`; `integrations.recoverStep` → `agents.recoverStep` (Mastra or deterministic) → `sessions.recover` updates the step to `targetLabel: "System update"`, `status: "drifted"`, and appends a `recovered` event. The Parent guide shows the "UI changed" badge + banner and highlights **System update** on the simulator.
- **If the live URL is not up yet:** run `npm run dev` and open `http://127.0.0.1:5173` (Vite binds to `127.0.0.1`).
- **If the Family view looks empty:** wait a second for `seed.seedDemo` to finish, or run `npx convex run seed:seedDemo '{}'` and reload.
- **If the Parent guide shows a stale step:** click **Reset demo** twice (or reload the page) and click **Start the guide** again; `sessions.start` reuses an in-progress session for the same procedure.
- **If a simulator tap doesn't register:** the glowing teal ring marks the target; a wrong tap shows the toast "Almost — try the highlighted button" and logs a `wrong_tap` event.
- **Optional extra beats (only if you have time beyond 90 seconds):**
  - **I'm stuck** on a step → pick a quick question (for example "Where is the button?") → Telugu + English answer, logged as a `stuck` event.
  - **Live** in the top nav → real-time event feed (`started`, `step_completed`, `recovered`, `completed — Amma did it 🎉`) and the memory panel.
  - Procedure graph → **Send to Amma** → Photon returns `sent: false` with "No Photon conversation found yet — message the Photon line once, then send again." and the guide link `https://harsha-iiiv.github.io/teach-once/?guide=<procedureId>` (the project has 0 spaces/users today).
  - Procedure graph → **Generate video** → HEDRA returns `not_configured` ("Video renderer is in demo mode.") because `HEDRA_API_KEY` is not set.
