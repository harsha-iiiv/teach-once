#!/usr/bin/env node
import { existsSync, readFileSync, statSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const results = [];

function record(status, name, detail = "") {
  results.push({ status, name, detail });
  console.log(`[${status}] ${name}${detail ? ` — ${detail}` : ""}`);
}

function parseEnvFile(path) {
  if (!existsSync(path)) return {};
  const out = {};
  for (const line of readFileSync(path, "utf8").split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let value = trimmed.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    out[key] = value;
  }
  return out;
}

async function fetchWithTimeout(url, ms = 8000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try {
    return await fetch(url, {
      signal: controller.signal,
      headers: { accept: "application/json, text/plain, */*" },
    });
  } finally {
    clearTimeout(timer);
  }
}

function snippet(text, max = 120) {
  const flat = text.replace(/\s+/g, " ").trim();
  return flat.length > max ? `${flat.slice(0, max)}…` : flat;
}

console.log("Teach Once smoke check\n");

// 1. Built app: dist/index.html and its referenced assets.
const distIndex = resolve(root, "dist/index.html");
if (!existsSync(distIndex)) {
  record("FAIL", "dist/index.html exists", "run `npm run build` first");
} else {
  const html = readFileSync(distIndex, "utf8");
  const size = statSync(distIndex).size;
  if (size > 0 && html.includes('id="root"')) {
    record("PASS", "dist/index.html exists", `${size} bytes, has #root`);
  } else {
    record("FAIL", "dist/index.html exists", "file is empty or missing #root");
  }

  const refs = [...html.matchAll(/(?:src|href)="([^"]+)"/g)]
    .map((match) => match[1])
    .filter(
      (ref) =>
        !/^(https?:)?\/\//.test(ref) &&
        !ref.startsWith("data:") &&
        !ref.startsWith("#"),
    );

  if (refs.length === 0) {
    record("FAIL", "dist assets present", "no local asset references in dist/index.html");
  } else {
    const missing = refs.filter((ref) => {
      const clean = ref.split("?")[0].split("#")[0];
      const target = resolve(
        root,
        "dist",
        clean.replace(/^\.\//, "").replace(/^\//, ""),
      );
      return !existsSync(target);
    });
    if (missing.length > 0) {
      record("FAIL", "dist assets present", `missing: ${missing.join(", ")}`);
    } else {
      record("PASS", "dist assets present", `${refs.length} referenced file(s) found`);
    }
  }
}

// 2. Convex deployment: /version on the cloud URL and /health on the site URL.
const fileEnv = {
  ...parseEnvFile(resolve(root, ".env.secrets")),
  ...parseEnvFile(resolve(root, ".env.local")),
};
const pick = (...names) => {
  for (const name of names) {
    if (process.env[name]) return process.env[name];
    if (fileEnv[name]) return fileEnv[name];
  }
  return "";
};

const cloudUrl = pick("CONVEX_URL", "VITE_CONVEX_URL").replace(/\/+$/, "");
const siteUrl = (
  pick("CONVEX_SITE_URL", "VITE_CONVEX_SITE_URL") ||
  (cloudUrl ? cloudUrl.replace(/\.convex\.cloud$/, ".convex.site") : "")
).replace(/\/+$/, "");

if (!cloudUrl && !siteUrl) {
  record("SKIP", "Convex deployment", "no VITE_CONVEX_URL / VITE_CONVEX_SITE_URL configured");
} else {
  if (cloudUrl) {
    try {
      const res = await fetchWithTimeout(`${cloudUrl}/version`);
      const body = await res.text();
      if (res.ok) {
        record("PASS", "Convex deployment reachable", `${cloudUrl}/version → HTTP ${res.status} · ${snippet(body, 60)}`);
      } else {
        record("FAIL", "Convex deployment reachable", `${cloudUrl}/version → HTTP ${res.status} · ${snippet(body)}`);
      }
    } catch (error) {
      record("FAIL", "Convex deployment reachable", `${cloudUrl}/version → ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  if (!siteUrl) {
    record("SKIP", "Convex /health", "no site URL configured");
  } else {
    const healthUrl = `${siteUrl}/health`;
    try {
      const res = await fetchWithTimeout(healthUrl);
      const body = await res.text();
      if (res.ok) {
        let healthy = true;
        try {
          const json = JSON.parse(body);
          if (json && typeof json === "object" && json.ok === false) healthy = false;
        } catch {
          // Non-JSON 200 is still treated as healthy.
        }
        if (healthy) {
          record("PASS", "Convex /health", `${healthUrl} → HTTP ${res.status} · ${snippet(body)}`);
        } else {
          record("FAIL", "Convex /health", `${healthUrl} → HTTP ${res.status} but body reports ok: false · ${snippet(body)}`);
        }
      } else if (res.status === 404) {
        record(
          "FAIL",
          "Convex /health",
          `${healthUrl} → HTTP 404 · ${snippet(body) || "not found"} (add convex/http.ts with a /health route and deploy)`,
        );
      } else {
        record("FAIL", "Convex /health", `${healthUrl} → HTTP ${res.status} · ${snippet(body)}`);
      }
    } catch (error) {
      record("FAIL", "Convex /health", `${healthUrl} → ${error instanceof Error ? error.message : String(error)}`);
    }
  }
}

const passed = results.filter((r) => r.status === "PASS").length;
const failed = results.filter((r) => r.status === "FAIL").length;
const skipped = results.filter((r) => r.status === "SKIP").length;

console.log(`\n${passed} passed, ${failed} failed, ${skipped} skipped`);
if (failed > 0) {
  console.log("Smoke check FAILED");
  process.exitCode = 1;
} else {
  console.log("Smoke check PASSED");
}
