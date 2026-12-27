import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { findRecoveredLabel, progressPercent } from "../src/lib/recovery";
import {
  findDriftedLabel,
  labelsMatch,
  recoveryLineEn,
  recoveryLineTe,
  resolveTarget,
} from "../src/lib/guide";

const root = resolve(fileURLToPath(new URL("..", import.meta.url)));
const read = (relativePath: string) =>
  readFileSync(resolve(root, relativePath), "utf8");

const PARTNERS = [
  "Convex",
  "AssemblyAI",
  "Firecrawl",
  "supermemory",
  "Photon",
  "HEDRA",
  "Anchor Browser",
  "WorkOS",
  "Sentry",
  "Mastra",
  "Revyl",
];

function sourceFiles(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(resolve(root, dir), { withFileTypes: true })) {
    if (entry.name === "_generated" || entry.name === "node_modules") continue;
    const relative = join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...sourceFiles(relative));
    } else if (/\.(ts|tsx)$/.test(entry.name)) {
      out.push(relative);
    }
  }
  return out;
}

const appSource = [...sourceFiles("convex"), ...sourceFiles("src")]
  .map((file) => read(file))
  .join("\n");

describe("hackathon.md build log", () => {
  const log = read("hackathon.md");

  it("has the required Build Break sections", () => {
    for (const heading of [
      "## What we built",
      "## The problem",
      "## How it works",
      "## Partner usage",
      "## What's next",
    ]) {
      expect(log).toContain(heading);
    }
  });

  it("names every partner in the stack", () => {
    for (const partner of PARTNERS) {
      expect(log).toContain(partner);
    }
  });

  it("is explicit about fallbacks and unintegrated partners", () => {
    expect(log.toLowerCase()).toContain("fallback");
    expect(log).toContain("Not yet integrated");
  });
});

describe("docs/partners.md", () => {
  const partners = read("docs/partners.md");

  it("documents every partner", () => {
    for (const partner of PARTNERS) {
      expect(partners).toContain(partner);
    }
  });

  it("documents the env vars and source files", () => {
    for (const key of [
      "VITE_CONVEX_URL",
      "ASSEMBLYAI_API_KEY",
      "FIRECRAWL_API_KEY",
      "SUPERMEMORY_API_KEY",
      "PHOTON_API_KEY",
      "PHOTON_PROJECT_ID",
      "HEDRA_API_KEY",
      "ANCHORBROWSER_API_KEY",
      "WORKOS_API_KEY",
      "SENTRY_DSN",
      "MASTRA_GATEWAY_API_KEY",
    ]) {
      expect(partners).toContain(key);
    }
    expect(partners).toContain("convex/integrations.ts");
    expect(partners).toContain("convex/agents.ts");
    expect(partners).toContain("convex/workos.ts");
    expect(partners).toContain("convex/http.ts");
    expect(partners).toContain("convex/schema.ts");
  });
});

describe("docs/demo-script.md", () => {
  const script = read("docs/demo-script.md");

  it("covers the full 90-second demo beats", () => {
    expect(script).toContain("iPhone");
    expect(script).toContain("Android");
    expect(script).toContain("Telugu");
    expect(script.toLowerCase()).toContain("drift");
    expect(script).toContain("Amma did it 🎉");
    expect(script).toContain("Start recording");
    expect(script).toContain("Use demo capture");
    expect(script).toContain("Generate guide");
    expect(script).toContain("Start the guide");
    expect(script).toContain("System update");
    expect(script).toContain("Download and install");
    expect(script).toContain("Back to family");
  });
});

describe("README.md", () => {
  const readme = read("README.md");

  it("has the required sections and links", () => {
    expect(readme).toContain("```mermaid");
    expect(readme).toContain("## Setup");
    expect(readme).toContain("## Environment variables");
    expect(readme).toContain("## Scripts");
    expect(readme).toContain("## Demo flow");
    expect(readme).toContain("## Team");
    expect(readme).toContain("hackathon.md");
    expect(readme).toContain("docs/partners.md");
    expect(readme).toContain("docs/demo-script.md");
  });
});

describe("project config and partner evidence", () => {
  it("keeps the expected npm scripts and dependencies", () => {
    const pkg = JSON.parse(read("package.json")) as {
      scripts: Record<string, string>;
      dependencies: Record<string, string>;
    };
    expect(pkg.scripts.dev).toBeTruthy();
    expect(pkg.scripts.build).toBeTruthy();
    expect(pkg.scripts.test).toBeTruthy();
    expect(pkg.dependencies.convex).toBeTruthy();
    expect(pkg.dependencies["@mastra/core"]).toBeTruthy();
    expect(pkg.dependencies["@sentry/react"]).toBeTruthy();
    expect(pkg.dependencies.zod).toBeTruthy();
  });

  it("defines the core Convex tables", () => {
    const schema = read("convex/schema.ts");
    for (const table of [
      "families",
      "members",
      "procedures",
      "sessions",
      "sessionEvents",
      "memories",
      "notifications",
    ]) {
      expect(schema).toContain(table);
    }
  });

  it("keeps source evidence for the partner integrations", () => {
    const lower = appSource.toLowerCase();
    for (const partner of [
      "assemblyai",
      "firecrawl",
      "supermemory",
      "photon",
      "hedra",
      "anchorbrowser",
      "workos",
      "sentry",
      "mastra",
    ]) {
      expect(lower).toContain(partner);
    }
    for (const host of [
      "api.assemblyai.com",
      "tts.us.assemblyai.com",
      "api.firecrawl.dev",
      "api.supermemory.ai",
      "api.photon.codes",
      "api.hedra.com",
      "api.anchorbrowser.io",
      "api.workos.com",
      "@mastra/core/agent",
    ]) {
      expect(appSource).toContain(host);
    }
  });

  it("ships the HTTP health and Photon webhook routes", () => {
    expect(existsSync(resolve(root, "convex/http.ts"))).toBe(true);
    const http = read("convex/http.ts");
    expect(http).toContain('"/health"');
    expect(http).toContain('"/photon/webhook"');
    expect(http).toContain("ok: true");
  });

  it("ships the smoke and partner verification scripts", () => {
    expect(existsSync(resolve(root, "scripts/smoke.mjs"))).toBe(true);
    const smoke = read("scripts/smoke.mjs");
    expect(smoke).toContain("dist/index.html");
    expect(smoke).toContain("/health");
    expect(existsSync(resolve(root, "scripts/verify-partners.mjs"))).toBe(true);
  });
});

describe("recovery helpers", () => {
  it("finds the renamed update row", () => {
    expect(
      findRecoveredLabel("Software Update", [
        "General",
        "System update",
        "About phone",
      ]),
    ).toBe("System update");
  });

  it("prefers a candidate that differs from the expected label", () => {
    expect(
      findRecoveredLabel("Software Update", [
        "Software Update",
        "System update",
      ]),
    ).toBe("System update");
  });

  it("compares the expected label case-insensitively", () => {
    expect(
      findRecoveredLabel("software update", ["System update"]),
    ).toBe("System update");
  });

  it("falls back to the first candidate when only the expected label exists", () => {
    expect(findRecoveredLabel("Software Update", ["Software Update"])).toBe(
      "Software Update",
    );
  });

  it("returns null when nothing matches", () => {
    expect(
      findRecoveredLabel("Software Update", ["General", "About"]),
    ).toBeNull();
  });

  it("computes and clamps progress percentages", () => {
    expect(progressPercent(0, 4)).toBe(0);
    expect(progressPercent(2, 4)).toBe(50);
    expect(progressPercent(1, 3)).toBe(33);
    expect(progressPercent(3, 3)).toBe(100);
    expect(progressPercent(5, 4)).toBe(100);
    expect(progressPercent(1, 0)).toBe(0);
  });
});

describe("guide helpers", () => {
  it("matches labels across casing, ampersands, hyphens and numbered variants", () => {
    expect(labelsMatch("Wi-Fi", "Wifi")).toBe(true);
    expect(labelsMatch("Download & Install", "Download and Install")).toBe(true);
    expect(labelsMatch("Photo", "Photo 1")).toBe(true);
    expect(labelsMatch("General", "About phone")).toBe(false);
  });

  it("resolves an exact target without drift", () => {
    expect(resolveTarget("Settings", ["Photos", "Settings", "Clock"])).toEqual({
      label: "Settings",
      drifted: false,
    });
  });

  it("resolves the renamed Software Update row as drifted", () => {
    expect(
      resolveTarget(
        "Software Update",
        ["System update", "Update history", "Auto download over Wi-Fi"],
        ["Software Update", "System update", "Software update"],
      ),
    ).toEqual({ label: "System update", drifted: true });
  });

  it("finds a drifted label by shared significant words", () => {
    expect(
      findDriftedLabel("Software Update", ["General", "System update"]),
    ).toBe("System update");
    expect(findDriftedLabel("Software Update", ["General", "About"])).toBeNull();
  });

  it("builds the recovery lines in English and Telugu", () => {
    expect(recoveryLineEn("System update")).toBe(
      "The button moved — it's now under System update.",
    );
    expect(recoveryLineTe("System update")).toContain("System update");
    expect(recoveryLineTe("System update")).toContain("బటన్");
  });
});
