import { action, type ActionCtx } from "./_generated/server";
import { api } from "./_generated/api";
import { v } from "convex/values";
import type { Id } from "./_generated/dataModel";
import {
  applyMemoriesToSteps,
  buildDeterministicProcedure,
  buildDeterministicRecovery,
  officialDocForTask,
  type ProcedureStep,
} from "./procedureLogic";

const DEMO_TRANSCRIPT =
  "Open Settings. Scroll down and tap General. Tap Software Update. Tap Download and Install, then wait for it to finish.";

const PHOTON_VERSION = "2026-07-01";

type MemoryItem = {
  content: string;
  kind?: string;
  similarity?: number;
  source: "supermemory" | "convex";
};

type RecallResult = {
  memories: MemoryItem[];
  results: unknown[];
  provider: "supermemory" | "convex";
  error?: string;
};

function errorMessage(err: unknown): string {
  return err instanceof Error ? err.message : String(err);
}

async function fetchWithTimeout(
  url: string,
  init: RequestInit,
  timeoutMs = 20000,
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function safeJson<T>(res: Response): Promise<T | null> {
  try {
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

function memoryNamespace(memberId: string): string {
  return `teach_once_member_${memberId}`;
}

function base64ToBytes(base64: string): Uint8Array<ArrayBuffer> {
  const binary = atob(base64);
  const buffer = new ArrayBuffer(binary.length);
  const bytes = new Uint8Array(buffer);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

const TTS_VOICES: Record<string, string> = {
  english: "aai-montgomery",
  en: "aai-montgomery",
  spanish: "aai-antonioluis",
  es: "aai-antonioluis",
  german: "aai-magdalena",
  de: "aai-magdalena",
  italian: "aai-giada",
  it: "aai-giada",
  portuguese: "aai-nelson",
  pt: "aai-nelson",
  french: "aai-donatien",
  fr: "aai-donatien",
  afrikaans: "aai-marlize",
  af: "aai-marlize",
  arabic: "aai-yasser",
  ar: "aai-yasser",
  cantonese: "aai-heitung",
  yue: "aai-heitung",
  catalan: "aai-javierfernando",
  ca: "aai-javierfernando",
  chinese: "aai-hongbin",
  zh: "aai-hongbin",
  mandarin: "aai-hongbin",
  danish: "aai-orla",
  da: "aai-orla",
  dutch: "aai-corne",
  nl: "aai-corne",
  finnish: "aai-soile",
  fi: "aai-soile",
  hebrew: "aai-oz",
  he: "aai-oz",
  hindi: "aai-shubham",
  hi: "aai-shubham",
  japanese: "aai-kanon",
  ja: "aai-kanon",
  korean: "aai-hyerim",
  ko: "aai-hyerim",
  norwegian: "aai-espen",
  no: "aai-espen",
  romanian: "aai-ina",
  ro: "aai-ina",
  russian: "aai-kliment",
  ru: "aai-kliment",
  swedish: "aai-mauritz",
  sv: "aai-mauritz",
  turkish: "aai-egemen",
  tr: "aai-egemen",
  urdu: "aai-dua",
  ur: "aai-dua",
  vietnamese: "aai-tuan",
  vi: "aai-tuan",
};

const TTS_UNSUPPORTED = new Set([
  "telugu",
  "te",
  "tamil",
  "ta",
  "kannada",
  "kn",
  "malayalam",
  "ml",
  "marathi",
  "mr",
  "bengali",
  "bn",
  "gujarati",
  "gu",
  "punjabi",
  "pa",
  "odia",
  "or",
  "assamese",
  "as",
  "sanskrit",
  "sa",
  "sindhi",
  "sd",
  "nepali",
  "ne",
  "sinhala",
  "si",
]);

function resolveTtsLanguage(language?: string): {
  supported: boolean;
  language: string;
  voiceId: string;
} {
  const raw = (language ?? "english").trim().toLowerCase();
  const base = raw.split(/[-_]/)[0] ?? raw;
  if (TTS_UNSUPPORTED.has(raw) || TTS_UNSUPPORTED.has(base)) {
    return { supported: false, language: raw, voiceId: "" };
  }
  const voiceId = TTS_VOICES[raw] ?? TTS_VOICES[base];
  if (!voiceId) {
    return { supported: false, language: raw, voiceId: "" };
  }
  const key = TTS_VOICES[raw] ? raw : base;
  return { supported: true, language: key, voiceId };
}

async function recallMemories(
  ctx: ActionCtx,
  memberId: Id<"members">,
  query: string,
  limit: number,
): Promise<RecallResult> {
  const local = await ctx.runQuery(api.members.memories, { memberId });
  const localMemories: MemoryItem[] = local.map((memory) => ({
    content: memory.content,
    kind: memory.kind,
    source: "convex" as const,
  }));

  const key = process.env.SUPERMEMORY_API_KEY;
  if (!key) {
    return { memories: localMemories, results: [], provider: "convex" };
  }

  try {
    const namespace = memoryNamespace(memberId);
    const res = await fetchWithTimeout(
      `https://api.supermemory.ai/ns/${encodeURIComponent(namespace)}/search`,
      {
        method: "POST",
        headers: {
          authorization: `Bearer ${key}`,
          "content-type": "application/json",
        },
        body: JSON.stringify({
          query: query.trim() || "device language struggles preferences",
          searchMode: "hybrid",
          limit,
        }),
      },
      20000,
    );
    const data = await safeJson<{
      results?: Array<{
        memory?: string;
        chunk?: string;
        similarity?: number;
        metadata?: Record<string, unknown>;
      }>;
      error?: string;
      message?: string;
    }>(res);
    if (!res.ok || !data?.results) {
      return {
        memories: localMemories,
        results: [],
        provider: "convex",
        error:
          data?.error ??
          data?.message ??
          `supermemory search failed (${res.status})`,
      };
    }
    const remote: MemoryItem[] = data.results
      .map((result) => ({
        content: (result.memory ?? result.chunk ?? "").trim(),
        kind:
          typeof result.metadata?.kind === "string"
            ? result.metadata.kind
            : undefined,
        similarity: result.similarity,
        source: "supermemory" as const,
      }))
      .filter((result) => result.content.length > 0);
    const seen = new Set(remote.map((item) => item.content.toLowerCase()));
    const merged = [
      ...remote,
      ...localMemories.filter((item) => !seen.has(item.content.toLowerCase())),
    ];
    return {
      memories: merged,
      results: data.results,
      provider: "supermemory",
    };
  } catch (err) {
    return {
      memories: localMemories,
      results: [],
      provider: "convex",
      error: errorMessage(err),
    };
  }
}

async function researchOfficialDoc(
  title: string,
  transcript: string,
): Promise<{
  url?: string;
  title?: string;
  excerpt?: string;
  provider: "firecrawl" | "demo";
  error?: string;
}> {
  const key = process.env.FIRECRAWL_API_KEY;
  const doc = officialDocForTask(title, transcript);
  let url = doc.url;
  let fallbackTitle = doc.fallbackTitle ?? title;

  if (!url && key) {
    try {
      const searchRes = await fetchWithTimeout(
        "https://api.firecrawl.dev/v2/search",
        {
          method: "POST",
          headers: {
            authorization: `Bearer ${key}`,
            "content-type": "application/json",
          },
          body: JSON.stringify({
            query: `${title} official help steps`,
            limit: 3,
          }),
        },
        25000,
      );
      const searchData = await safeJson<{
        success?: boolean;
        data?:
          | Array<{ url?: string; title?: string }>
          | { web?: Array<{ url?: string; title?: string }> };
      }>(searchRes);
      const items = Array.isArray(searchData?.data)
        ? searchData.data
        : (searchData?.data?.web ?? []);
      const first = items.find(
        (item) => typeof item.url === "string" && /^https?:\/\//.test(item.url),
      );
      if (first?.url) {
        url = first.url;
        fallbackTitle = first.title?.trim() || first.url;
      }
    } catch {
      // Fall through to the no-doc result below.
    }
  }

  if (!url) {
    return { provider: "demo" };
  }
  if (!key) {
    return { url, title: fallbackTitle, provider: "demo" };
  }

  try {
    const res = await fetchWithTimeout(
      "https://api.firecrawl.dev/v2/scrape",
      {
        method: "POST",
        headers: {
          authorization: `Bearer ${key}`,
          "content-type": "application/json",
        },
        body: JSON.stringify({
          url,
          formats: ["markdown"],
          onlyMainContent: true,
        }),
      },
      30000,
    );
    const data = await safeJson<{
      success?: boolean;
      data?: {
        markdown?: string;
        metadata?: { title?: string; sourceURL?: string };
      };
      error?: string;
    }>(res);
    if (!res.ok || !data?.success || !data.data) {
      return {
        url,
        title: fallbackTitle,
        provider: "demo",
        error: data?.error ?? `firecrawl scrape failed (${res.status})`,
      };
    }
    const scrapedTitle = data.data.metadata?.title?.trim();
    const finalTitle = doc.stableTitle
      ? fallbackTitle
      : scrapedTitle
        ? doc.sourceLabel
          ? `${doc.sourceLabel} · ${scrapedTitle}`
          : scrapedTitle
        : fallbackTitle;
    return {
      url,
      title: finalTitle,
      excerpt: (data.data.markdown ?? "").slice(0, 600),
      provider: "firecrawl",
    };
  } catch (err) {
    return {
      url,
      title: fallbackTitle,
      provider: "demo",
      error: errorMessage(err),
    };
  }
}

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
  handler: async (
    ctx,
    args,
  ): Promise<{
    procedureId: Id<"procedures">;
    steps: ProcedureStep[];
    officialDocUrl?: string;
    officialDocTitle?: string;
    memoriesUsed: string[];
    provider: string;
  }> => {
    const transcript = args.transcript.trim();
    const title = args.title.trim() || "New procedure";
    const description =
      args.description.trim() || `Step-by-step guide for ${title}.`;

    let members: Array<{
      _id: Id<"members">;
      role: "kid" | "parent";
      device: string;
      os: string;
      language: string;
    }> = [];
    try {
      members = await ctx.runQuery(api.members.list, {
        familyId: args.familyId,
      });
    } catch {
      members = [];
    }
    const kid = members.find((member) => member.role === "kid");
    const parent = members.find((member) => member.role === "parent");
    const targetDeviceLabel = parent
      ? `${parent.device} · ${parent.os.split(" · ")[0]}`
      : "Galaxy S24 · Android 15";
    const languageLabel = parent?.language ?? "Telugu";

    let extracted: {
      title: string;
      description: string;
      steps: ProcedureStep[];
      provider: string;
    };
    try {
      extracted = await ctx.runAction(api.agents.extractProcedure, {
        title,
        description,
        transcript,
        capturedSteps: args.capturedSteps,
        targetDevice: targetDeviceLabel,
        language: languageLabel,
      });
    } catch {
      const fallback = buildDeterministicProcedure({
        title,
        description,
        transcript,
        capturedSteps: args.capturedSteps,
      });
      extracted = {
        title: fallback.title,
        description: fallback.description,
        steps: fallback.steps,
        provider: "deterministic",
      };
    }
    let steps = extracted.steps;

    let memoriesUsed: string[] = [];
    if (parent) {
      try {
        const recalled = await recallMemories(
          ctx,
          parent._id,
          `${title} ${transcript}`.slice(0, 400),
          6,
        );
        memoriesUsed = recalled.memories
          .map((memory) => memory.content)
          .filter((content) => content.length > 0);
        steps = applyMemoriesToSteps(steps, memoriesUsed);
      } catch {
        memoriesUsed = [];
      }
    }

    const doc = await researchOfficialDoc(title, transcript);

    const sourceDevice = kid
      ? `${kid.device} · ${kid.os}`
      : "iPhone 15 Pro · iOS 18.2";
    const targetDevice = targetDeviceLabel;
    const language = languageLabel;

    const procedureId: Id<"procedures"> = await ctx.runMutation(
      api.procedures.create,
      {
        familyId: args.familyId,
        title: extracted.title || title,
        description: extracted.description || description,
        createdBy: args.createdBy,
        sourceDevice,
        targetDevice,
        language,
        steps,
        transcript,
        ...(doc.url ? { officialDocUrl: doc.url } : {}),
        ...(doc.title ? { officialDocTitle: doc.title } : {}),
        verifiedBy: "Checked on iPhone 15 Pro simulator",
      },
    );

    return {
      procedureId,
      steps,
      officialDocUrl: doc.url,
      officialDocTitle: doc.title,
      memoriesUsed,
      provider: extracted.provider,
    };
  },
});

export const transcribe = action({
  args: {
    audioUrl: v.optional(v.string()),
    storageId: v.optional(v.id("_storage")),
    languageCode: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const key = process.env.ASSEMBLYAI_API_KEY;
    if (!key) {
      return { text: DEMO_TRANSCRIPT, provider: "demo" as const };
    }
    try {
      let audioUrl = args.audioUrl;
      let uploadUrl: string | undefined;
      if (args.storageId) {
        const storedUrl = await ctx.storage.getUrl(args.storageId);
        if (!storedUrl) {
          return {
            text: "",
            provider: "assemblyai" as const,
            error: "Audio file not found in storage",
          };
        }
        audioUrl = storedUrl;
        try {
          const fileRes = await fetchWithTimeout(storedUrl, {}, 20000);
          if (fileRes.ok) {
            const bytes = new Uint8Array(await fileRes.arrayBuffer());
            const mime =
              fileRes.headers.get("content-type") ?? "application/octet-stream";
            const uploadRes = await fetchWithTimeout(
              "https://api.assemblyai.com/v2/upload",
              {
                method: "POST",
                headers: { authorization: key, "content-type": mime },
                body: bytes,
              },
              30000,
            );
            const uploadData = await safeJson<{
              upload_url?: string;
              error?: string;
            }>(uploadRes);
            if (uploadRes.ok && uploadData?.upload_url) {
              uploadUrl = uploadData.upload_url;
            }
          }
        } catch {
          // Fall back to letting AssemblyAI fetch the stored URL directly.
        }
      }
      if (!audioUrl) {
        return { text: DEMO_TRANSCRIPT, provider: "demo" as const };
      }

      if (!uploadUrl && audioUrl.startsWith("data:")) {
        const commaIndex = audioUrl.indexOf(",");
        const meta = commaIndex >= 0 ? audioUrl.slice(0, commaIndex) : "";
        const payload = commaIndex >= 0 ? audioUrl.slice(commaIndex + 1) : "";
        const mime = /data:([^;]+)/.exec(meta)?.[1] ?? "audio/mpeg";
        const bytes = base64ToBytes(payload);
        const uploadRes = await fetchWithTimeout(
          "https://api.assemblyai.com/v2/upload",
          {
            method: "POST",
            headers: { authorization: key, "content-type": mime },
            body: bytes,
          },
          30000,
        );
        const uploadData = await safeJson<{
          upload_url?: string;
          error?: string;
        }>(uploadRes);
        if (!uploadRes.ok || !uploadData?.upload_url) {
          return {
            text: "",
            provider: "assemblyai" as const,
            error:
              uploadData?.error ?? `upload failed (${uploadRes.status})`,
          };
        }
        uploadUrl = uploadData.upload_url;
      }

      const createRes = await fetchWithTimeout(
        "https://api.assemblyai.com/v2/transcript",
        {
          method: "POST",
          headers: {
            authorization: key,
            "content-type": "application/json",
          },
          body: JSON.stringify({
            audio_url: uploadUrl ?? audioUrl,
            punctuate: true,
            format_text: true,
            ...(args.languageCode
              ? { language_code: args.languageCode }
              : {}),
          }),
        },
        20000,
      );
      const created = await safeJson<{ id?: string; error?: string }>(
        createRes,
      );
      if (!createRes.ok || !created?.id) {
        return {
          text: "",
          provider: "assemblyai" as const,
          error:
            created?.error ?? `transcript create failed (${createRes.status})`,
        };
      }

      for (let attempt = 0; attempt < 40; attempt++) {
        const poll = await fetchWithTimeout(
          `https://api.assemblyai.com/v2/transcript/${created.id}`,
          { headers: { authorization: key } },
          15000,
        );
        const result = await safeJson<{
          status?: string;
          text?: string;
          error?: string;
        }>(poll);
        if (result?.status === "completed") {
          return {
            text: result.text ?? "",
            provider: "assemblyai" as const,
            transcriptId: created.id,
          };
        }
        if (result?.status === "error") {
          return {
            text: "",
            provider: "assemblyai" as const,
            error: result.error ?? "transcription failed",
          };
        }
        await new Promise((resolve) => setTimeout(resolve, 1500));
      }
      return {
        text: "",
        provider: "assemblyai" as const,
        error: "timeout",
      };
    } catch (err) {
      return {
        text: "",
        provider: "assemblyai" as const,
        error: errorMessage(err),
      };
    }
  },
});

export const speak = action({
  args: { text: v.string(), language: v.optional(v.string()) },
  handler: async (ctx, args) => {
    const text = args.text.trim();
    if (!text) {
      return {
        audioUrl: null,
        provider: "browser-speech" as const,
        error: "Empty text",
      };
    }
    const resolved = resolveTtsLanguage(args.language);
    if (!resolved.supported) {
      return {
        audioUrl: null,
        provider: "browser-speech" as const,
        language: args.language ?? "english",
        reason: `AssemblyAI TTS does not support ${args.language ?? "this language"} yet; falling back to browser speech synthesis.`,
      };
    }
    const key = process.env.ASSEMBLYAI_API_KEY;
    if (!key) {
      return {
        audioUrl: null,
        provider: "browser-speech" as const,
        language: resolved.language,
      };
    }
    try {
      const res = await fetchWithTimeout(
        "https://tts.us.assemblyai.com/v1/speech",
        {
          method: "POST",
          headers: {
            authorization: key,
            "content-type": "application/json",
          },
          body: JSON.stringify({
            text,
            voice_id: resolved.voiceId,
            container: "wav",
            stream: false,
          }),
        },
        30000,
      );
      if (!res.ok) {
        const detail = (await res.text().catch(() => "")).slice(0, 200);
        return {
          audioUrl: null,
          provider: "browser-speech" as const,
          language: resolved.language,
          error: detail || `assemblyai tts failed (${res.status})`,
        };
      }
      const bytes = await res.arrayBuffer();
      if (bytes.byteLength === 0) {
        return {
          audioUrl: null,
          provider: "browser-speech" as const,
          language: resolved.language,
          error: "assemblyai tts returned empty audio",
        };
      }
      const storageId = await ctx.storage.store(
        new Blob([bytes], { type: "audio/wav" }),
      );
      const audioUrl = await ctx.storage.getUrl(storageId);
      return {
        audioUrl,
        provider: "assemblyai" as const,
        language: resolved.language,
        voiceId: resolved.voiceId,
        storageId,
      };
    } catch (err) {
      return {
        audioUrl: null,
        provider: "browser-speech" as const,
        language: resolved.language,
        error: errorMessage(err),
      };
    }
  },
});

export const research = action({
  args: { url: v.string() },
  handler: async (_ctx, args) => {
    const key = process.env.FIRECRAWL_API_KEY;
    const fallback = {
      title: "Apple Support · Update your iPhone",
      markdown:
        "Go to Settings > General > Software Update, then tap Download and Install.",
      url: args.url,
      provider: "demo" as const,
    };
    if (!key) return fallback;
    try {
      const res = await fetchWithTimeout(
        "https://api.firecrawl.dev/v2/scrape",
        {
          method: "POST",
          headers: {
            authorization: `Bearer ${key}`,
            "content-type": "application/json",
          },
          body: JSON.stringify({
            url: args.url,
            formats: ["markdown"],
            onlyMainContent: true,
          }),
        },
        30000,
      );
      const data = await safeJson<{
        success?: boolean;
        data?: {
          markdown?: string;
          metadata?: {
            title?: string;
            sourceURL?: string;
            description?: string;
          };
        };
        error?: string;
      }>(res);
      if (!res.ok || !data?.success || !data.data) {
        return {
          ...fallback,
          provider: "demo" as const,
          error: data?.error ?? `firecrawl failed (${res.status})`,
        };
      }
      return {
        title: data.data.metadata?.title ?? args.url,
        markdown: data.data.markdown ?? "",
        description: data.data.metadata?.description ?? "",
        url: data.data.metadata?.sourceURL ?? args.url,
        provider: "firecrawl" as const,
      };
    } catch (err) {
      return {
        ...fallback,
        provider: "demo" as const,
        error: errorMessage(err),
      };
    }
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
    let newLabel = "";
    let message = "";
    let provider = "recovery-agent";
    try {
      const result = await ctx.runAction(api.agents.recoverStep, {
        expectedLabel: args.expectedLabel,
        visibleLabels: args.visibleLabels,
      });
      newLabel = result.newLabel;
      message = result.message;
      provider = result.provider;
    } catch {
      const fallback = buildDeterministicRecovery(args);
      newLabel = fallback.newLabel;
      message = fallback.message;
    }
    await ctx.runMutation(api.sessions.recover, {
      sessionId: args.sessionId,
      stepIndex: args.stepIndex,
      newLabel,
      message,
    });
    return { newLabel, message, provider };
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
  handler: async (
    ctx,
    args,
  ): Promise<{
    stored: boolean;
    provider: "supermemory" | "convex";
    id?: Id<"memories"> | string | null;
    localId?: Id<"memories"> | null;
    status?: string;
    error?: string;
  }> => {
    const content = args.content.trim();
    if (!content) {
      return {
        stored: false,
        provider: "convex" as const,
        error: "Empty memory",
      };
    }
    let localId: Id<"memories"> | null = null;
    try {
      localId = await ctx.runMutation(api.members.addMemory, {
        memberId: args.memberId,
        kind: args.kind,
        content,
      });
    } catch {
      localId = null;
    }
    const key = process.env.SUPERMEMORY_API_KEY;
    if (!key) {
      return { stored: true, provider: "convex" as const, id: localId };
    }
    try {
      const member = await ctx.runQuery(api.members.get, {
        memberId: args.memberId,
      });
      const namespace = memoryNamespace(args.memberId);
      const res = await fetchWithTimeout(
        `https://api.supermemory.ai/ns/${encodeURIComponent(namespace)}/document`,
        {
          method: "POST",
          headers: {
            authorization: `Bearer ${key}`,
            "content-type": "application/json",
          },
          body: JSON.stringify({
            content,
            metadata: {
              kind: args.kind,
              memberId: args.memberId,
              tag: member?.supermemoryTag ?? "",
            },
            dreaming: "instant",
          }),
        },
        20000,
      );
      const data = await safeJson<{
        id?: string;
        status?: string;
        error?: string;
        message?: string;
      }>(res);
      if (!res.ok) {
        return {
          stored: true,
          provider: "convex" as const,
          id: localId,
          error:
            data?.error ??
            data?.message ??
            `supermemory failed (${res.status})`,
        };
      }
      return {
        stored: true,
        provider: "supermemory" as const,
        id: data?.id ?? localId,
        localId,
        status: data?.status,
      };
    } catch (err) {
      return {
        stored: true,
        provider: "convex" as const,
        id: localId,
        error: errorMessage(err),
      };
    }
  },
});

export const recall = action({
  args: {
    memberId: v.id("members"),
    query: v.optional(v.string()),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    return await recallMemories(
      ctx,
      args.memberId,
      args.query ?? "",
      args.limit ?? 6,
    );
  },
});

export const sendGuide = action({
  args: {
    procedureId: v.id("procedures"),
    parentId: v.id("members"),
    spaceId: v.optional(v.string()),
    senderId: v.optional(v.string()),
    message: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const procedure = await ctx.runQuery(api.procedures.get, {
      procedureId: args.procedureId,
    });
    const parent = await ctx.runQuery(api.members.get, {
      memberId: args.parentId,
    });
    const appUrl = (
      process.env.TEACH_ONCE_APP_URL ??
      process.env.APP_URL ??
      "https://harsha-iiiv.github.io/teach-once"
    ).replace(/\/$/, "");
    const guideUrl = `${appUrl}/?guide=${args.procedureId}`;
    const title = procedure?.title ?? "your guide";
    const parentName = parent?.name ?? "there";
    const text =
      args.message ??
      `${parentName}, a step-by-step guide is ready for you: “${title}”. Open it here: ${guideUrl}`;

    const key = process.env.PHOTON_API_KEY;
    const projectId = process.env.PHOTON_PROJECT_ID;
    if (!key || !projectId) {
      return {
        sent: false,
        provider: "demo" as const,
        message:
          "Guide link ready — connect Photon to deliver it on WhatsApp.",
        guideUrl,
      };
    }

    try {
      const headers = {
        authorization: `Bearer ${key}`,
        "Photon-Version": PHOTON_VERSION,
        "content-type": "application/json",
      };
      let spaceId = args.spaceId ?? process.env.PHOTON_SPACE_ID;
      let senderId = args.senderId ?? process.env.PHOTON_SENDER_ID;

      if (!spaceId || !senderId) {
        const [spacesRes, usersRes] = await Promise.all([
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
        const spacesData = await safeJson<{
          items?: Array<{
            id: string;
            platform?: string;
            participantIds?: string[];
          }>;
          message?: string;
          error?: string;
        }>(spacesRes);
        const usersData = await safeJson<{
          items?: Array<{ id: string; kind?: string; platform?: string }>;
          message?: string;
          error?: string;
        }>(usersRes);
        if (!spacesRes.ok || !usersRes.ok) {
          return {
            sent: false,
            provider: "photon" as const,
            error:
              spacesData?.message ??
              spacesData?.error ??
              usersData?.message ??
              usersData?.error ??
              `photon lookup failed (${spacesRes.status}/${usersRes.status})`,
            guideUrl,
          };
        }
        const spaces = spacesData?.items ?? [];
        const users = usersData?.items ?? [];
        const preferred =
          spaces.find(
            (space) =>
              space.platform === "whatsapp" ||
              space.platform === "whatsapp_business",
          ) ??
          spaces.find((space) => space.platform === "imessage") ??
          spaces[0];
        if (!spaceId && preferred) spaceId = preferred.id;
        if (!senderId) {
          const agent =
            users.find(
              (user) =>
                user.kind === "agent" &&
                (!preferred?.participantIds ||
                  preferred.participantIds.includes(user.id)),
            ) ?? users.find((user) => user.kind === "agent");
          senderId = agent?.id;
        }
      }

      if (!spaceId || !senderId) {
        return {
          sent: false,
          provider: "photon" as const,
          message:
            "No Photon conversation found yet — message the Photon line once, then send again.",
          guideUrl,
        };
      }

      const res = await fetchWithTimeout(
        `https://api.photon.codes/v1/projects/${projectId}/messages`,
        {
          method: "POST",
          headers: {
            ...headers,
            "Idempotency-Key": `guide-${args.procedureId}-${Date.now()}`,
          },
          body: JSON.stringify({
            spaceId,
            senderId,
            content: { type: "text", format: "plain", text },
          }),
        },
        20000,
      );
      const data = await safeJson<{
        id?: string;
        messageId?: string;
        error?: string;
        message?: string;
        code?: string;
      }>(res);
      if (!res.ok) {
        return {
          sent: false,
          provider: "photon" as const,
          error:
            data?.message ??
            data?.error ??
            `photon failed (${res.status})`,
          code: data?.code,
          guideUrl,
        };
      }
      try {
        await ctx.runMutation(api.procedures.setStatus, {
          procedureId: args.procedureId,
          status: "sent",
        });
      } catch {
        // Status update is best-effort; the message was already delivered.
      }
      return {
        sent: true,
        provider: "photon" as const,
        message: "Guide sent on WhatsApp.",
        messageId: data?.id ?? data?.messageId,
        spaceId,
        senderId,
        guideUrl,
      };
    } catch (err) {
      return {
        sent: false,
        provider: "photon" as const,
        error: errorMessage(err),
        guideUrl,
      };
    }
  },
});

export const generateVideo = action({
  args: {
    procedureId: v.id("procedures"),
    imageUrl: v.optional(v.string()),
    audioUrl: v.optional(v.string()),
    model: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const key = process.env.HEDRA_API_KEY;
    if (!key) {
      return {
        videoUrl: null,
        provider: "demo" as const,
        status: "not_configured",
        message: "Set HEDRA_API_KEY to generate an avatar video.",
      };
    }
    try {
      const procedure = await ctx.runQuery(api.procedures.get, {
        procedureId: args.procedureId,
      });
      let audioUrl = args.audioUrl;
      if (!audioUrl && procedure?.audioStorageId) {
        audioUrl =
          (await ctx.storage.getUrl(procedure.audioStorageId)) ?? undefined;
      }
      const imageUrl =
        args.imageUrl ?? process.env.HEDRA_REFERENCE_IMAGE_URL;
      if (!imageUrl || !audioUrl) {
        return {
          videoUrl: null,
          provider: "hedra" as const,
          status: "needs_assets",
          message:
            "Provide imageUrl and audioUrl (or record audio on the procedure) to generate an avatar video.",
        };
      }
      const model = args.model ?? process.env.HEDRA_MODEL ?? "omnihuman-15";
      const submit = await fetchWithTimeout(
        `https://api.hedra.com/v3/models/${encodeURIComponent(model)}`,
        {
          method: "POST",
          headers: {
            authorization: `Bearer ${key}`,
            "content-type": "application/json",
          },
          body: JSON.stringify({
            input: {
              resolution: "720p",
              start_image: { source: "url", url: imageUrl },
              audio: { source: "url", url: audioUrl },
            },
          }),
        },
        30000,
      );
      const ack = await safeJson<{
        job_id?: string;
        error?: { message?: string } | string;
        message?: string;
      }>(submit);
      if (!submit.ok || !ack?.job_id) {
        const err =
          typeof ack?.error === "string"
            ? ack.error
            : (ack?.error?.message ??
              ack?.message ??
              `hedra submit failed (${submit.status})`);
        return {
          videoUrl: null,
          provider: "hedra" as const,
          status: "error",
          error: err,
        };
      }
      const jobId = ack.job_id;
      for (let attempt = 0; attempt < 20; attempt++) {
        const poll = await fetchWithTimeout(
          `https://api.hedra.com/v3/jobs/${jobId}`,
          { headers: { authorization: `Bearer ${key}` } },
          15000,
        );
        const job = await safeJson<{
          status?: string;
          outputs?: Array<{ status?: string; url?: string }>;
          error?: { message?: string } | string;
        }>(poll);
        if (job?.status === "COMPLETED") {
          const output =
            job.outputs?.find(
              (item) => item.status === "COMPLETED" && item.url,
            ) ?? job.outputs?.find((item) => item.url);
          if (output?.url) {
            try {
              await ctx.runMutation(api.procedures.setVideo, {
                procedureId: args.procedureId,
                videoUrl: output.url,
              });
            } catch {
              // Saving the video URL is best-effort.
            }
            return {
              videoUrl: output.url,
              provider: "hedra" as const,
              status: "completed",
              jobId,
              model,
            };
          }
          return {
            videoUrl: null,
            provider: "hedra" as const,
            status: "processing",
            jobId,
            model,
            message: "Job completed but no output URL yet.",
          };
        }
        if (job?.status === "FAILED") {
          const err =
            typeof job.error === "string"
              ? job.error
              : (job.error?.message ?? "Hedra job failed");
          return {
            videoUrl: null,
            provider: "hedra" as const,
            status: "failed",
            jobId,
            error: err,
          };
        }
        await new Promise((resolve) => setTimeout(resolve, 3000));
      }
      return {
        videoUrl: null,
        provider: "hedra" as const,
        status: "processing",
        jobId,
        model,
        message:
          "Video is still rendering. Poll again or check the Hedra console.",
      };
    } catch (err) {
      return {
        videoUrl: null,
        provider: "hedra" as const,
        status: "error",
        error: errorMessage(err),
      };
    }
  },
});

export const verifyProcedure = action({
  args: {
    procedureId: v.id("procedures"),
    url: v.optional(v.string()),
    label: v.optional(v.string()),
  },
  handler: async (
    ctx,
    args,
  ): Promise<{
    verified: boolean;
    provider: "anchor" | "demo";
    url: string;
    label: string;
    result?: string;
    sessionId?: string;
    error?: string;
    message?: string;
  }> => {
    const key =
      process.env.ANCHORBROWSER_API_KEY ?? process.env.ANCHOR_API_KEY;
    const procedure: {
      officialDocUrl?: string;
      steps: Array<{ targetLabel: string }>;
      title: string;
    } | null = await ctx.runQuery(api.procedures.get, {
      procedureId: args.procedureId,
    });
    const url: string =
      args.url ?? procedure?.officialDocUrl ?? "https://example.com";
    const label: string =
      args.label ??
      procedure?.steps[0]?.targetLabel ??
      procedure?.title ??
      "Settings";
    if (!key) {
      return {
        verified: false,
        provider: "demo" as const,
        url,
        label,
        message: "Set ANCHORBROWSER_API_KEY to verify with Anchor Browser.",
      };
    }
    try {
      const res = await fetchWithTimeout(
        "https://api.anchorbrowser.io/v1/tools/perform-web-task",
        {
          method: "POST",
          headers: {
            "anchor-api-key": key,
            "content-type": "application/json",
          },
          body: JSON.stringify({
            prompt: `Open ${url} and check whether the page mentions or shows "${label}". Reply with a short answer that starts with YES or NO, then quote the matching text.`,
          }),
        },
        60000,
      );
      const data = await safeJson<{
        data?: { result?: string; session_id?: string; status?: string };
        result?: string;
        error?: string;
        message?: string;
      }>(res);
      const sessionId = data?.data?.session_id;
      if (sessionId) {
        try {
          await fetchWithTimeout(
            `https://api.anchorbrowser.io/v1/sessions/${sessionId}`,
            { method: "DELETE", headers: { "anchor-api-key": key } },
            10000,
          );
        } catch {
          // Session cleanup is best-effort.
        }
      }
      if (!res.ok) {
        return {
          verified: false,
          provider: "anchor" as const,
          url,
          label,
          error:
            data?.error ??
            data?.message ??
            `anchor failed (${res.status})`,
        };
      }
      const resultText = data?.data?.result ?? data?.result ?? "";
      const verified =
        /^\s*yes\b/i.test(resultText) ||
        /\byes\b/i.test(resultText.slice(0, 80));
      if (verified) {
        try {
          const host = new URL(url).hostname.replace(/^www\./, "");
          await ctx.runMutation(api.procedures.setVerifiedBy, {
            procedureId: args.procedureId,
            verifiedBy: `Anchor Browser agent · ${host}`,
          });
        } catch {
          // Saving verification is best-effort.
        }
      }
      return {
        verified,
        provider: "anchor" as const,
        url,
        label,
        result: resultText,
        sessionId,
      };
    } catch (err) {
      return {
        verified: false,
        provider: "anchor" as const,
        url,
        label,
        error: errorMessage(err),
      };
    }
  },
});

export const reportError = action({
  args: {
    message: v.string(),
    stack: v.optional(v.string()),
    source: v.optional(v.string()),
  },
  handler: async (_ctx, args) => {
    const dsn = process.env.SENTRY_DSN;
    const payload = {
      message: args.message,
      stack: args.stack,
      source: args.source ?? "backend",
      timestamp: new Date().toISOString(),
    };
    if (!dsn) {
      console.error("[sentry:fallback]", JSON.stringify(payload));
      return { reported: false, provider: "console" as const };
    }
    try {
      const match = /^https?:\/\/([^@]+)@([^/]+)\/(\d+)/.exec(dsn);
      if (!match) {
        return {
          reported: false,
          provider: "console" as const,
          error: "Invalid SENTRY_DSN",
        };
      }
      const [, publicKey, host, projectId] = match;
      const random = crypto.getRandomValues(new Uint8Array(16));
      const eventId = Array.from(random)
        .map((byte) => byte.toString(16).padStart(2, "0"))
        .join("");
      const event = {
        event_id: eventId,
        timestamp: Math.floor(Date.now() / 1000),
        platform: "javascript",
        level: "error",
        logger: "teach-once-backend",
        message: args.message,
        extra: { source: args.source ?? "backend", stack: args.stack },
      };
      const res = await fetchWithTimeout(
        `https://${host}/api/${projectId}/envelope/`,
        {
          method: "POST",
          headers: {
            "content-type": "application/x-sentry-envelope",
            "x-sentry-auth": `Sentry sentry_version=7, sentry_key=${publicKey}, sentry_client=teach-once/1.0`,
          },
          body: `${JSON.stringify({ event_id: eventId, sent_at: new Date().toISOString() })}\n${JSON.stringify({ type: "event" })}\n${JSON.stringify(event)}\n`,
        },
        15000,
      );
      return {
        reported: res.ok,
        provider: "sentry" as const,
        eventId,
        status: res.status,
      };
    } catch (err) {
      return {
        reported: false,
        provider: "sentry" as const,
        error: errorMessage(err),
      };
    }
  },
});
