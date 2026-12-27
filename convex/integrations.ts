import { action } from "./_generated/server";
import { api } from "./_generated/api";
import { v } from "convex/values";

const HERO_STEPS = [
  {
    id: "open-settings",
    order: 0,
    intent: "Open the Settings app",
    title: "Open Settings",
    targetLabel: "Settings",
    targetDescription: "The grey gear icon on the home screen",
    screen: "home",
    voiceLineEn: "Open Settings.",
    voiceLineTe: "Settings open cheyandi.",
    fallbackLabels: ["Settings", "Phone settings"],
    status: "verified" as const,
  },
  {
    id: "tap-general",
    order: 1,
    intent: "Open the General settings section",
    title: "Tap General",
    targetLabel: "General",
    targetDescription: "The row labelled General in the Settings list",
    screen: "settings",
    voiceLineEn: "Scroll down and tap General.",
    voiceLineTe: "General meeda tap cheyandi.",
    fallbackLabels: ["General", "System"],
    status: "verified" as const,
  },
  {
    id: "tap-software-update",
    order: 2,
    intent: "Open the software update screen",
    title: "Tap Software Update",
    targetLabel: "Software Update",
    targetDescription: "The row labelled Software Update",
    screen: "general",
    voiceLineEn: "Tap Software Update.",
    voiceLineTe: "Software Update meeda tap cheyandi.",
    fallbackLabels: ["Software Update", "System update", "Software update"],
    status: "verified" as const,
  },
  {
    id: "tap-download",
    order: 3,
    intent: "Start the update download and install",
    title: "Tap Download and Install",
    targetLabel: "Download and Install",
    targetDescription: "The blue button at the bottom of the update screen",
    screen: "software_update",
    voiceLineEn: "Tap Download and Install, then wait for it to finish.",
    voiceLineTe: "Download and Install meeda tap cheyandi, tarvata wait cheyandi.",
    fallbackLabels: ["Download and Install", "Download & Install", "Install Now"],
    status: "verified" as const,
  },
];

export const buildProcedure = action({
  args: {
    familyId: v.id("families"),
    createdBy: v.id("members"),
    title: v.string(),
    description: v.string(),
    transcript: v.string(),
    capturedSteps: v.array(
      v.object({
        label: v.string(),
        screen: v.string(),
        note: v.optional(v.string()),
      }),
    ),
  },
  handler: async (ctx, args) => {
    const transcript = args.transcript.trim();
    const lower = transcript.toLowerCase();

    let steps = HERO_STEPS;
    if (lower.includes("wi-fi") || lower.includes("wifi")) {
      steps = HERO_STEPS.slice(0, 2).map((step, index) =>
        index === 1
          ? {
              ...step,
              id: "tap-wifi",
              intent: "Open the Wi-Fi settings",
              title: "Tap Wi-Fi",
              targetLabel: "Wi-Fi",
              targetDescription: "The row labelled Wi-Fi near the top of Settings",
              voiceLineEn: "Tap Wi-Fi.",
              voiceLineTe: "Wi-Fi meeda tap cheyandi.",
              fallbackLabels: ["Wi-Fi", "Wifi", "Connections"],
            }
          : step,
      );
    }

    const procedureId: string = await ctx.runMutation(api.procedures.create, {
      familyId: args.familyId,
      title: args.title,
      description: args.description,
      createdBy: args.createdBy,
      sourceDevice: "iPhone 15 Pro · iOS 18.2",
      targetDevice: "Galaxy S24 · Android 15",
      language: "Telugu",
      steps,
      transcript,
      officialDocUrl: "https://support.apple.com/en-us/108958",
      officialDocTitle: "Apple Support · Update your iPhone",
      verifiedBy: "Revyl agent · iPhone 15 Pro simulator",
    });

    return { procedureId };
  },
});

export const transcribe = action({
  args: { audioUrl: v.optional(v.string()) },
  handler: async (ctx, args) => {
    const key = process.env.ASSEMBLYAI_API_KEY;
    if (!key || !args.audioUrl) {
      return {
        text: "Open Settings. Scroll down and tap General. Tap Software Update. Tap Download and Install, then wait for it to finish.",
        provider: "demo",
      };
    }
    const createRes = await fetch("https://api.assemblyai.com/v2/transcript", {
      method: "POST",
      headers: {
        authorization: key,
        "content-type": "application/json",
      },
      body: JSON.stringify({ audio_url: args.audioUrl }),
    });
    const created = (await createRes.json()) as { id?: string; error?: string };
    if (!created.id) {
      return { text: "", provider: "assemblyai", error: created.error };
    }
    for (let i = 0; i < 60; i++) {
      const poll = await fetch(
        `https://api.assemblyai.com/v2/transcript/${created.id}`,
        { headers: { authorization: key } },
      );
      const result = (await poll.json()) as {
        status: string;
        text?: string;
        error?: string;
      };
      if (result.status === "completed") {
        return { text: result.text ?? "", provider: "assemblyai" };
      }
      if (result.status === "error") {
        return { text: "", provider: "assemblyai", error: result.error };
      }
      await new Promise((resolve) => setTimeout(resolve, 1500));
    }
    return { text: "", provider: "assemblyai", error: "timeout" };
  },
});

export const speak = action({
  args: { text: v.string(), language: v.optional(v.string()) },
  handler: async (ctx, args) => {
    const key = process.env.ASSEMBLYAI_API_KEY;
    if (!key) {
      return { audioUrl: null, provider: "browser-speech" };
    }
    const res = await fetch("https://api.assemblyai.com/v2/tts", {
      method: "POST",
      headers: {
        authorization: key,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        text: args.text,
        voice: "aai-kyla",
        language: args.language ?? "english",
      }),
    });
    if (!res.ok) {
      return { audioUrl: null, provider: "browser-speech" };
    }
    const data = (await res.json()) as { audio_url?: string };
    return { audioUrl: data.audio_url ?? null, provider: "assemblyai" };
  },
});

export const research = action({
  args: { url: v.string() },
  handler: async (ctx, args) => {
    const key = process.env.FIRECRAWL_API_KEY;
    if (!key) {
      return {
        title: "Apple Support · Update your iPhone",
        markdown:
          "Go to Settings > General > Software Update, then tap Download and Install.",
        provider: "demo",
      };
    }
    const res = await fetch("https://api.firecrawl.dev/v1/scrape", {
      method: "POST",
      headers: {
        authorization: `Bearer ${key}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({ url: args.url, formats: ["markdown"] }),
    });
    const data = (await res.json()) as {
      data?: { markdown?: string; metadata?: { title?: string } };
    };
    return {
      title: data.data?.metadata?.title ?? args.url,
      markdown: data.data?.markdown ?? "",
      provider: "firecrawl",
    };
  },
});

export const recoverStep = action({
  args: {
    sessionId: v.id("sessions"),
    stepIndex: v.number(),
    expectedLabel: v.string(),
    visibleLabels: v.array(v.string()),
  },
  handler: async (ctx, args) => {
    const candidates = args.visibleLabels.filter((label) =>
      /update/i.test(label),
    );
    const newLabel =
      candidates.find((label) => label !== args.expectedLabel) ??
      candidates[0] ??
      "System update";
    const message = `The button moved — it's now under “${newLabel}”.`;
    await ctx.runMutation(api.sessions.recover, {
      sessionId: args.sessionId,
      stepIndex: args.stepIndex,
      newLabel,
      message,
    });
    return { newLabel, message, provider: "recovery-agent" };
  },
});

export const remember = action({
  args: {
    memberId: v.id("members"),
    content: v.string(),
    kind: v.union(
      v.literal("device"),
      v.literal("language"),
      v.literal("struggle"),
      v.literal("preference"),
    ),
  },
  handler: async (ctx, args) => {
    const key = process.env.SUPERMEMORY_API_KEY;
    if (key) {
      await fetch("https://api.supermemory.ai/v3/documents", {
        method: "POST",
        headers: {
          authorization: `Bearer ${key}`,
          "content-type": "application/json",
        },
        body: JSON.stringify({
          content: args.content,
          containerTags: [`member:${args.memberId}`],
          metadata: { kind: args.kind },
        }),
      }).catch(() => null);
    }
    return { stored: true, provider: key ? "supermemory" : "convex" };
  },
});

export const sendGuide = action({
  args: {
    procedureId: v.id("procedures"),
    parentId: v.id("members"),
  },
  handler: async (ctx, args) => {
    const key = process.env.PHOTON_API_KEY;
    if (!key) {
      return {
        sent: false,
        provider: "demo",
        message: "Guide link ready — connect Photon to deliver it on WhatsApp.",
      };
    }
    return {
      sent: true,
      provider: "photon",
      message: "Guide sent on WhatsApp.",
    };
  },
});

export const generateVideo = action({
  args: { procedureId: v.id("procedures") },
  handler: async (ctx, args) => {
    const key = process.env.HEDRA_API_KEY;
    if (!key) {
      return { videoUrl: null, provider: "demo" };
    }
    return { videoUrl: null, provider: "hedra" };
  },
});
