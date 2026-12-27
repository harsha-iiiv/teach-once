import { httpRouter } from "convex/server";
import { httpAction } from "./_generated/server";

const http = httpRouter();

const CORS_HEADERS: Record<string, string> = {
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "GET, POST, OPTIONS",
  "access-control-allow-headers":
    "content-type, webhook-id, webhook-timestamp, webhook-signature",
};

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "content-type": "application/json",
      "cache-control": "no-store",
      ...CORS_HEADERS,
    },
  });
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

function bytesToBase64(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

async function verifyStandardWebhook(
  secret: string,
  id: string,
  timestamp: string,
  body: string,
  signatureHeader: string,
): Promise<boolean> {
  try {
    const rawSecret = secret.startsWith("whsec_") ? secret.slice(6) : secret;
    const key = await crypto.subtle.importKey(
      "raw",
      base64ToBytes(rawSecret),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["sign"],
    );
    const data = new TextEncoder().encode(`${id}.${timestamp}.${body}`);
    const signature = new Uint8Array(
      await crypto.subtle.sign("HMAC", key, data),
    );
    const expected = bytesToBase64(signature);
    return signatureHeader.split(" ").some((part) => {
      const value = part.includes(",") ? part.split(",")[1] : part;
      return timingSafeEqual(value, expected);
    });
  } catch {
    return false;
  }
}

http.route({
  path: "/health",
  method: "GET",
  handler: httpAction(async () => {
    const partners = {
      convex: true,
      assemblyai: !!process.env.ASSEMBLYAI_API_KEY,
      firecrawl: !!process.env.FIRECRAWL_API_KEY,
      supermemory: !!process.env.SUPERMEMORY_API_KEY,
      photon: !!(process.env.PHOTON_API_KEY && process.env.PHOTON_PROJECT_ID),
      hedra: !!process.env.HEDRA_API_KEY,
      anchor: !!(
        process.env.ANCHORBROWSER_API_KEY || process.env.ANCHOR_API_KEY
      ),
      workos: !!(process.env.WORKOS_API_KEY && process.env.WORKOS_CLIENT_ID),
      sentry: !!process.env.SENTRY_DSN,
      mastra: true,
      mastraLlm: !!(
        process.env.OPENAI_API_KEY ||
        process.env.ANTHROPIC_API_KEY ||
        process.env.MASTRA_GATEWAY_API_KEY
      ),
    };
    return jsonResponse({
      ok: true,
      service: "teach-once",
      partners,
      timestamp: new Date().toISOString(),
    });
  }),
});

http.route({
  path: "/health",
  method: "OPTIONS",
  handler: httpAction(async () => {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }),
});

http.route({
  path: "/photon/webhook",
  method: "POST",
  handler: httpAction(async (_ctx, request) => {
    const raw = await request.text();
    let payload: unknown = null;
    try {
      payload = raw ? JSON.parse(raw) : null;
    } catch {
      payload = { raw };
    }
    const secret = process.env.PHOTON_WEBHOOK_SECRET;
    if (secret) {
      const id = request.headers.get("webhook-id") ?? "";
      const timestamp = request.headers.get("webhook-timestamp") ?? "";
      const signature = request.headers.get("webhook-signature") ?? "";
      const valid = await verifyStandardWebhook(
        secret,
        id,
        timestamp,
        raw,
        signature,
      );
      if (!valid) {
        return jsonResponse({ ok: false, error: "Invalid signature" }, 401);
      }
    }
    console.log("[photon:webhook]", JSON.stringify(payload).slice(0, 500));
    return jsonResponse({ ok: true, received: true });
  }),
});

http.route({
  path: "/photon/webhook",
  method: "GET",
  handler: httpAction(async () => {
    return jsonResponse({ ok: true, endpoint: "photon-webhook" });
  }),
});

export default http;
