#!/usr/bin/env node
import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");

function loadEnvFile(file) {
  const path = resolve(root, file);
  if (!existsSync(path)) return;
  for (const line of readFileSync(path, "utf8").split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq <= 0) continue;
    const key = trimmed.slice(0, eq).trim();
    let value = trimmed.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (!(key in process.env)) process.env[key] = value;
  }
}

loadEnvFile(".env.local");
loadEnvFile(".env.secrets");

const convexUrl = process.env.VITE_CONVEX_URL;
const convexSiteUrl = process.env.VITE_CONVEX_SITE_URL;

const results = [];
let currentGroup = "";

function record(name, status, detail, ms) {
  results.push({ name, status, detail, ms });
  const label = name.padEnd(18);
  console.log(`${status.padEnd(5)} ${label} ${detail}${ms != null ? ` (${ms}ms)` : ""}`);
}

function skip(name, reason) {
  record(name, "SKIP", reason);
}

async function run(name, fn) {
  const started = Date.now();
  try {
    const detail = await fn();
    record(name, "PASS", detail ?? "ok", Date.now() - started);
  } catch (err) {
    record(
      name,
      "FAIL",
      err instanceof Error ? err.message : String(err),
      Date.now() - started,
    );
  }
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

async function fetchWithTimeout(url, init = {}, timeoutMs = 30000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { ...init, signal: controller.signal });
    const text = await res.text();
    let json = null;
    try {
      json = text ? JSON.parse(text) : null;
    } catch {
      json = null;
    }
    return { res, json, text };
  } finally {
    clearTimeout(timer);
  }
}

async function convexCall(kind, path, args = {}) {
  assert(convexUrl, "VITE_CONVEX_URL is not set");
  const { res, json, text } = await fetchWithTimeout(
    `${convexUrl}/api/${kind}`,
    {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ path, args, format: "json" }),
    },
    90000,
  );
  if (!res.ok || json?.status !== "success") {
    throw new Error(
      `${path} failed: ${json?.errorMessage ?? text.slice(0, 240)}`,
    );
  }
  return json.value;
}

const convexQuery = (path, args) => convexCall("query", path, args);
const convexMutation = (path, args) => convexCall("mutation", path, args);
const convexAction = (path, args) => convexCall("action", path, args);

const sleep = (ms) => new Promise((resolveSleep) => setTimeout(resolveSleep, ms));

console.log("Teach Once — partner verification");
console.log(`Convex deployment: ${convexUrl ?? "(missing VITE_CONVEX_URL)"}`);
console.log(`Convex site:       ${convexSiteUrl ?? "(missing VITE_CONVEX_SITE_URL)"}`);
console.log("");

let parent = null;
let kid = null;
let familyId = null;
let firstProcedure = null;

await run("Convex", async () => {
  assert(convexUrl && convexSiteUrl, "Convex URLs missing from .env.local");
  const health = await fetchWithTimeout(`${convexSiteUrl}/health`, {}, 15000);
  assert(health.res.ok, `/health returned ${health.res.status}`);
  assert(health.json?.ok === true, "/health did not return ok: true");
  const partners = health.json.partners ?? {};
  const configured = Object.entries(partners)
    .filter(([, value]) => value)
    .map(([key]) => key);
  assert(partners.convex === true, "partners.convex is not true");

  const procedures = await convexQuery("procedures:list", {});
  assert(Array.isArray(procedures), "procedures:list did not return an array");
  firstProcedure = procedures[0] ?? null;

  const members = await convexQuery("members:list", {});
  assert(Array.isArray(members) && members.length > 0, "members:list is empty");
  parent = members.find((member) => member.role === "parent") ?? null;
  kid = members.find((member) => member.role === "kid") ?? null;
  familyId = members[0].familyId;
  assert(parent && kid, "seed members (parent + kid) not found");

  const agentStatus = await convexAction("agents:agentStatus", {});
  assert(agentStatus?.provider === "mastra", "agents:agentStatus provider mismatch");

  return `health ok; configured=[${configured.join(", ")}]; ${procedures.length} procedures; ${members.length} members; agents=${agentStatus.configured ? agentStatus.model : "deterministic fallback"}`;
});

await run("Convex actions", async () => {
  assert(parent && kid && familyId, "Convex base checks did not populate ids");
  const notes = [];

  const speakEn = await convexAction("integrations:speak", {
    text: "Open Settings.",
    language: "English",
  });
  assert(
    speakEn?.provider === "assemblyai" && typeof speakEn.audioUrl === "string",
    `speak(English) fell back: ${JSON.stringify(speakEn).slice(0, 200)}`,
  );
  notes.push(`speak(EN)=${speakEn.provider} voice=${speakEn.voiceId}`);

  const speakTe = await convexAction("integrations:speak", {
    text: "Settings open cheyandi.",
    language: "Telugu",
  });
  assert(
    speakTe?.provider === "browser-speech" && speakTe.audioUrl === null,
    `speak(Telugu) should fall back to browser speech: ${JSON.stringify(speakTe).slice(0, 200)}`,
  );
  notes.push("speak(TE)=browser-speech fallback");

  const recall = await convexAction("integrations:recall", {
    memberId: parent._id,
    query: "What phone does Amma use and what language does she prefer?",
    limit: 5,
  });
  assert(
    Array.isArray(recall?.memories) && recall.memories.length > 0,
    "recall returned no memories",
  );
  notes.push(`recall=${recall.provider} (${recall.memories.length} memories)`);

  const research = await convexAction("integrations:research", {
    url: "https://example.com",
  });
  assert(
    research?.provider === "firecrawl" &&
      typeof research.markdown === "string" &&
      research.markdown.length > 20,
    `research failed: ${JSON.stringify(research).slice(0, 200)}`,
  );
  notes.push(`research=${research.provider} title="${research.title}"`);

  if (firstProcedure) {
    const send = await convexAction("integrations:sendGuide", {
      procedureId: firstProcedure._id,
      parentId: parent._id,
    });
    assert(
      send?.provider === "photon" || send?.provider === "demo",
      `sendGuide unexpected provider: ${JSON.stringify(send).slice(0, 200)}`,
    );
    assert(typeof send.guideUrl === "string", "sendGuide missing guideUrl");
    notes.push(
      `sendGuide=${send.provider} sent=${send.sent}${send.message ? ` (${send.message})` : ""}`,
    );

    const verify = await convexAction("integrations:verifyProcedure", {
      procedureId: firstProcedure._id,
    });
    assert(
      verify?.provider === "anchor" || verify?.provider === "demo",
      `verifyProcedure unexpected provider: ${JSON.stringify(verify).slice(0, 200)}`,
    );
    notes.push(`verifyProcedure=${verify.provider} verified=${verify.verified}`);

    const video = await convexAction("integrations:generateVideo", {
      procedureId: firstProcedure._id,
    });
    assert(
      video?.provider === "hedra" || video?.provider === "demo",
      `generateVideo unexpected provider: ${JSON.stringify(video).slice(0, 200)}`,
    );
    notes.push(`generateVideo=${video.provider} status=${video.status}`);
  }

  const sentry = await convexAction("integrations:reportError", {
    message: "verify-partners test error",
    source: "verify-partners.mjs",
  });
  assert(
    sentry?.provider === "sentry" || sentry?.provider === "console",
    `reportError unexpected provider: ${JSON.stringify(sentry).slice(0, 200)}`,
  );
  notes.push(`reportError=${sentry.provider}`);

  return notes.join("; ");
});

await run("Convex buildProcedure", async () => {
  assert(parent && kid && familyId, "Convex base checks did not populate ids");
  const hero = await convexAction("integrations:buildProcedure", {
    familyId,
    createdBy: kid._id,
    title: "Update phone software",
    description: "Keep Amma's Galaxy S24 on the latest security patch.",
    transcript:
      "Open Settings. Scroll down and tap General. Tap Software Update. Tap Download and Install, then wait for it to finish.",
    capturedSteps: [
      { label: "Settings", screen: "home" },
      { label: "General", screen: "settings" },
      { label: "Software Update", screen: "general" },
      { label: "Download and Install", screen: "software_update" },
    ],
  });
  assert(hero?.procedureId, "hero buildProcedure returned no procedureId");
  assert(
    hero.steps?.length === 4 &&
      hero.steps.map((step) => step.id).join(",") ===
        "open-settings,tap-general,tap-software-update,tap-download",
    `hero steps mismatch: ${JSON.stringify(hero.steps?.map((s) => s.id))}`,
  );
  assert(
    hero.steps[2].fallbackLabels.includes("System update"),
    "hero Software Update step is missing the System update fallback",
  );
  assert(
    hero.officialDocUrl === "https://support.apple.com/en-us/108958",
    `hero officialDocUrl mismatch: ${hero.officialDocUrl}`,
  );
  assert(
    hero.officialDocTitle === "Apple Support · Update your iPhone",
    `hero officialDocTitle mismatch: ${hero.officialDocTitle}`,
  );

  const sessionId = await convexMutation("sessions:start", {
    procedureId: hero.procedureId,
    parentId: parent._id,
  });
  const recovered = await convexAction("integrations:recoverStep", {
    sessionId,
    stepIndex: 2,
    expectedLabel: "Software Update",
    visibleLabels: ["About phone", "System update", "Reset options"],
  });
  assert(
    recovered?.newLabel === "System update",
    `recoverStep picked ${recovered?.newLabel}`,
  );
  assert(
    typeof recovered.message === "string" &&
      recovered.message.includes("System update"),
    "recoverStep message missing new label",
  );
  const updated = await convexQuery("procedures:get", {
    procedureId: hero.procedureId,
  });
  assert(
    updated?.steps?.[2]?.targetLabel === "System update" &&
      updated?.steps?.[2]?.status === "drifted",
    "recoverStep did not persist the drifted label",
  );

  const generic = await convexAction("integrations:buildProcedure", {
    familyId,
    createdBy: kid._id,
    title: "Turn on Bluetooth",
    description: "Connect Amma's earbuds.",
    transcript:
      "Open Settings. Tap Bluetooth. Turn on Bluetooth and tap Earbuds.",
    capturedSteps: [
      { label: "Settings", screen: "home" },
      { label: "Bluetooth", screen: "settings" },
      { label: "Earbuds", screen: "bluetooth" },
    ],
  });
  assert(generic?.procedureId, "generic buildProcedure returned no procedureId");
  assert(
    generic.steps?.length >= 3 &&
      generic.steps[1].targetLabel === "Bluetooth" &&
      generic.steps[1].voiceLineTe.includes("meeda tap cheyandi"),
    `generic steps mismatch: ${JSON.stringify(generic.steps)}`,
  );
  assert(
    generic.provider === "mastra" || generic.provider === "deterministic",
    `generic provider unexpected: ${generic.provider}`,
  );

  await convexMutation("procedures:remove", { procedureId: hero.procedureId });
  await convexMutation("procedures:remove", { procedureId: generic.procedureId });

  return `hero=4 steps (doc=${hero.officialDocTitle}, provider=${hero.provider}); recoverStep=${recovered.newLabel} (${recovered.provider}); generic=${generic.steps.length} steps (doc=${generic.officialDocTitle ?? "none"}, provider=${generic.provider}); test procedures cleaned up`;
});

await run("AssemblyAI", async () => {
  const key = process.env.ASSEMBLYAI_API_KEY;
  assert(key, "ASSEMBLYAI_API_KEY not set");
  const list = await fetchWithTimeout(
    "https://api.assemblyai.com/v2/transcript?limit=1",
    { headers: { authorization: key } },
    20000,
  );
  assert(list.res.ok, `transcript list returned ${list.res.status}`);
  const tts = await fetchWithTimeout(
    "https://tts.us.assemblyai.com/v1/speech",
    {
      method: "POST",
      headers: { authorization: key, "content-type": "application/json" },
      body: JSON.stringify({
        text: "Open Settings.",
        voice_id: "aai-montgomery",
        container: "wav",
        stream: false,
      }),
    },
    30000,
  );
  assert(tts.res.ok, `TTS returned ${tts.res.status}`);
  const bytes = new TextEncoder().encode(tts.text).length;
  assert(bytes > 1000, `TTS audio too small (${bytes} chars)`);
  return `transcript list 200; TTS 200 (${tts.res.headers.get("content-type")}, ${bytes} base64 chars, voice=${tts.res.headers.get("x-tts-voice-id")})`;
});

await run("Firecrawl", async () => {
  const key = process.env.FIRECRAWL_API_KEY;
  assert(key, "FIRECRAWL_API_KEY not set");
  const { res, json } = await fetchWithTimeout(
    "https://api.firecrawl.dev/v2/scrape",
    {
      method: "POST",
      headers: {
        authorization: `Bearer ${key}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({ url: "https://example.com", formats: ["markdown"] }),
    },
    30000,
  );
  assert(res.ok, `scrape returned ${res.status}`);
  assert(json?.success === true, `scrape failed: ${json?.error ?? "unknown"}`);
  const markdown = json?.data?.markdown ?? "";
  assert(
    markdown.length > 20 &&
      (markdown.includes("Example Domain") ||
        markdown.toLowerCase().includes("documentation examples") ||
        markdown.toLowerCase().includes("domain")),
    `markdown missing expected example.com content: ${markdown.slice(0, 120)}`,
  );
  return `v2/scrape 200; title="${json?.data?.metadata?.title ?? ""}"; ${markdown.length} chars`;
});

await run("supermemory", async () => {
  const key = process.env.SUPERMEMORY_API_KEY;
  assert(key, "SUPERMEMORY_API_KEY not set");
  const namespace = "teach_once_verify";
  const headers = {
    authorization: `Bearer ${key}`,
    "content-type": "application/json",
  };
  const add = await fetchWithTimeout(
    `https://api.supermemory.ai/ns/${namespace}/document`,
    {
      method: "POST",
      headers,
      body: JSON.stringify({
        content:
          "Amma uses a Samsung Galaxy S24 on Android 15 and prefers Telugu voice guidance.",
        id: "verify_doc_1",
        dreaming: "instant",
        metadata: { kind: "device" },
      }),
    },
    20000,
  );
  assert(add.res.ok, `document add returned ${add.res.status}: ${add.text.slice(0, 160)}`);

  let docStatus = "unknown";
  for (let attempt = 0; attempt < 10; attempt++) {
    const doc = await fetchWithTimeout(
      `https://api.supermemory.ai/ns/${namespace}/document/verify_doc_1`,
      { headers: { authorization: `Bearer ${key}` } },
      15000,
    );
    docStatus = doc.json?.system?.status ?? "unknown";
    if (docStatus === "done") break;
    await sleep(1500);
  }
  assert(docStatus === "done", `document status is ${docStatus}`);

  let resultCount = 0;
  let searchStatus = 0;
  for (let attempt = 0; attempt < 12; attempt++) {
    const search = await fetchWithTimeout(
      `https://api.supermemory.ai/ns/${namespace}/search`,
      {
        method: "POST",
        headers,
        body: JSON.stringify({
          query: "What phone does Amma use?",
          searchMode: "hybrid",
          limit: 3,
        }),
      },
      20000,
    );
    searchStatus = search.res.status;
    assert(search.res.ok, `search returned ${search.res.status}: ${search.text.slice(0, 160)}`);
    resultCount = search.json?.results?.length ?? 0;
    if (resultCount > 0) break;
    await sleep(2000);
  }
  assert(resultCount > 0, "search returned no results after 24s");
  return `v5 add 200; document=${docStatus}; search ${searchStatus} returned ${resultCount} results`;
});

await run("Photon", async () => {
  const key = process.env.PHOTON_API_KEY;
  const projectId = process.env.PHOTON_PROJECT_ID;
  assert(key && projectId, "PHOTON_API_KEY / PHOTON_PROJECT_ID not set");
  const headers = {
    authorization: `Bearer ${key}`,
    "Photon-Version": "2026-07-01",
  };
  const project = await fetchWithTimeout(
    `https://api.photon.codes/v1/projects/${projectId}`,
    { headers },
    20000,
  );
  assert(project.res.ok, `project returned ${project.res.status}: ${project.text.slice(0, 160)}`);
  assert(
    project.json?.projectId === projectId,
    "project response projectId mismatch",
  );
  const [spaces, users] = await Promise.all([
    fetchWithTimeout(
      `https://api.photon.codes/v1/projects/${projectId}/spaces`,
      { headers },
      15000,
    ),
    fetchWithTimeout(
      `https://api.photon.codes/v1/projects/${projectId}/users`,
      { headers },
      15000,
    ),
  ]);
  const spaceCount = spaces.json?.items?.length ?? 0;
  const userCount = users.json?.items?.length ?? 0;
  return `v1 project 200 ("${project.json?.name}"); spaces=${spaceCount}; users=${userCount}${spaceCount === 0 ? " (no conversation yet — sendGuide returns graceful not-sent)" : ""}`;
});

if (process.env.HEDRA_API_KEY) {
  await run("Hedra", async () => {
    const key = process.env.HEDRA_API_KEY;
    const { res, json, text } = await fetchWithTimeout(
      "https://api.hedra.com/v3/models",
      { headers: { authorization: `Bearer ${key}` } },
      20000,
    );
    assert(res.ok, `v3/models returned ${res.status}: ${text.slice(0, 160)}`);
    const models = Array.isArray(json?.data)
      ? json.data.length
      : Array.isArray(json?.models)
        ? json.models.length
        : Array.isArray(json)
          ? json.length
          : 0;
    return `v3/models 200; ${models} models`;
  });
} else {
  skip("Hedra", "HEDRA_API_KEY not set — generateVideo returns graceful not_configured");
}

if (process.env.ANCHORBROWSER_API_KEY || process.env.ANCHOR_API_KEY) {
  record(
    "Anchor Browser",
    "PASS",
    "ANCHORBROWSER_API_KEY configured — verifyProcedure ready (paid browser task not run in verify script)",
  );
} else {
  skip(
    "Anchor Browser",
    "ANCHORBROWSER_API_KEY not set — verifyProcedure returns graceful demo fallback",
  );
}

if (process.env.WORKOS_API_KEY && process.env.WORKOS_CLIENT_ID) {
  await run("WorkOS", async () => {
    const { res, text } = await fetchWithTimeout(
      "https://api.workos.com/organizations?limit=1",
      { headers: { authorization: `Bearer ${process.env.WORKOS_API_KEY}` } },
      20000,
    );
    assert(res.ok, `organizations returned ${res.status}: ${text.slice(0, 160)}`);
    return "organizations 200";
  });
} else {
  skip("WorkOS", "WORKOS_API_KEY / WORKOS_CLIENT_ID not set — auth helpers return configured:false");
}

if (process.env.SENTRY_DSN) {
  record("Sentry", "PASS", "SENTRY_DSN configured — reportError sends envelopes");
} else {
  skip(
    "Sentry",
    "SENTRY_DSN not set — reportError logs to console; frontend uses @sentry/react",
  );
}

const pass = results.filter((item) => item.status === "PASS").length;
const fail = results.filter((item) => item.status === "FAIL").length;
const skipped = results.filter((item) => item.status === "SKIP").length;
console.log("");
console.log(`Summary: ${pass} PASS, ${fail} FAIL, ${skipped} SKIP`);
process.exit(fail > 0 ? 1 : 0);
