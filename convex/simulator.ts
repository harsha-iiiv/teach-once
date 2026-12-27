"use node";

import { action } from "./_generated/server";
import { v } from "convex/values";

const CHAT_SYSTEM =
  "You are ChatGPT inside a phone simulator used by Amma, a mother in Hyderabad who speaks Telugu. Reply in 1-3 short, warm sentences in simple English. No markdown, no lists, no emoji.";

const IMAGE_MODELS = ["gpt-image-2.5", "gpt-image-2", "gpt-image-1.5"];

function llmConfig(): { baseUrl: string; apiKey: string; model: string } | null {
  const apiKey = process.env.OPENAI_API_KEY?.trim();
  if (!apiKey) return null;
  const baseUrl = (
    process.env.OPENAI_BASE_URL?.trim() || "https://api.openai.com/v1"
  ).replace(/\/+$/, "");
  const rawModel = process.env.MASTRA_MODEL?.trim() || "gpt-6.2-sol";
  const model = baseUrl.includes("api.openai.com")
    ? rawModel
    : rawModel.replace(/^openai\//, "");
  return { baseUrl, apiKey, model };
}

function errorText(err: unknown): string {
  return err instanceof Error ? err.message : String(err);
}

async function postJson(
  url: string,
  apiKey: string,
  body: unknown,
  timeoutMs: number,
): Promise<{ ok: boolean; status: number; json: any }> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    let json: any = null;
    try {
      json = await res.json();
    } catch {
      json = null;
    }
    return { ok: res.ok, status: res.status, json };
  } finally {
    clearTimeout(timer);
  }
}

function fallbackReply(message: string): string {
  const lower = message.toLowerCase();
  if (lower.includes("poem")) {
    return "Soft rain taps the window, hot tea warms your hands, and the evening turns gentle.";
  }
  if (lower.includes("photo") || lower.includes("sunset")) {
    return "The photo shows the sun setting over a calm lake, with orange light on the water and birds flying home.";
  }
  return "I am here with you. Ask me to write something or make a picture.";
}

export const chat = action({
  args: {
    message: v.string(),
    history: v.optional(
      v.array(v.object({ role: v.string(), content: v.string() })),
    ),
  },
  handler: async (_ctx, args) => {
    const message = args.message.trim();
    if (!message) {
      return { reply: "Tell me what you would like to do.", provider: "fallback" };
    }
    const config = llmConfig();
    if (!config) {
      return { reply: fallbackReply(message), provider: "fallback" };
    }
    const history = (args.history ?? [])
      .slice(-8)
      .map((item) => ({
        role: item.role === "assistant" ? "assistant" : "user",
        content: item.content,
      }));
    try {
      const result = await postJson(
        `${config.baseUrl}/chat/completions`,
        config.apiKey,
        {
          model: config.model,
          messages: [
            { role: "system", content: CHAT_SYSTEM },
            ...history,
            { role: "user", content: message },
          ],
        },
        30000,
      );
      const reply = result.json?.choices?.[0]?.message?.content?.trim();
      if (!result.ok || !reply) {
        return {
          reply: fallbackReply(message),
          provider: "fallback",
          error: result.json?.error?.message ?? `status ${result.status}`,
        };
      }
      return { reply, provider: "openai", model: config.model };
    } catch (err) {
      return {
        reply: fallbackReply(message),
        provider: "fallback",
        error: errorText(err),
      };
    }
  },
});

export const generateImage = action({
  args: { prompt: v.string() },
  handler: async (ctx, args) => {
    const prompt =
      args.prompt.trim() || "A golden retriever in the rain, watercolor";
    const config = llmConfig();
    if (!config) {
      return { url: null, prompt, provider: "fallback" };
    }
    const preferred = process.env.SIM_IMAGE_MODEL?.trim();
    const models = [...new Set([preferred, ...IMAGE_MODELS].filter(Boolean))];
    let lastError = "";
    for (const model of models) {
      try {
        const result = await postJson(
          `${config.baseUrl}/images/generations`,
          config.apiKey,
          { model, prompt, size: "1024x1024", n: 1 },
          120000,
        );
        const b64 = result.json?.data?.[0]?.b64_json;
        const remoteUrl = result.json?.data?.[0]?.url;
        if (result.ok && typeof b64 === "string" && b64.length > 0) {
          const bytes = Buffer.from(b64, "base64");
          const storageId = await ctx.storage.store(
            new Blob([bytes], { type: "image/png" }),
          );
          const url = await ctx.storage.getUrl(storageId);
          return { url, prompt, provider: "openai", model };
        }
        if (result.ok && typeof remoteUrl === "string" && remoteUrl) {
          return { url: remoteUrl, prompt, provider: "openai", model };
        }
        lastError = result.json?.error?.message ?? `status ${result.status}`;
        if (result.status !== 400 && result.status !== 404) break;
      } catch (err) {
        lastError = errorText(err);
      }
    }
    return { url: null, prompt, provider: "fallback", error: lastError };
  },
});
