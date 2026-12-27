import { action } from "./_generated/server";
import { v } from "convex/values";

function workosConfig(): { apiKey: string; clientId: string } | null {
  const apiKey = process.env.WORKOS_API_KEY;
  const clientId = process.env.WORKOS_CLIENT_ID;
  return apiKey && clientId ? { apiKey, clientId } : null;
}

export const status = action({
  args: {},
  handler: async () => {
    const config = workosConfig();
    return {
      configured: !!config,
      provider: "workos" as const,
      clientId: config?.clientId ?? null,
    };
  },
});

export const getAuthorizationUrl = action({
  args: {
    redirectUri: v.string(),
    state: v.optional(v.string()),
    connection: v.optional(v.string()),
    organizationId: v.optional(v.string()),
  },
  handler: async (_ctx, args) => {
    const config = workosConfig();
    if (!config) {
      return {
        configured: false,
        url: null,
        provider: "workos" as const,
      };
    }
    const params = new URLSearchParams({
      client_id: config.clientId,
      redirect_uri: args.redirectUri,
      response_type: "code",
    });
    if (args.state) params.set("state", args.state);
    if (args.connection) params.set("connection", args.connection);
    if (args.organizationId) {
      params.set("organization_id", args.organizationId);
    }
    return {
      configured: true,
      url: `https://api.workos.com/user_management/authorize?${params.toString()}`,
      provider: "workos" as const,
    };
  },
});

export const authenticateWithCode = action({
  args: { code: v.string() },
  handler: async (_ctx, args) => {
    const config = workosConfig();
    if (!config) {
      return {
        configured: false,
        user: null,
        provider: "workos" as const,
      };
    }
    try {
      const res = await fetch(
        "https://api.workos.com/user_management/authenticate",
        {
          method: "POST",
          headers: {
            authorization: `Bearer ${config.apiKey}`,
            "content-type": "application/json",
          },
          body: JSON.stringify({
            client_id: config.clientId,
            client_secret: config.apiKey,
            grant_type: "authorization_code",
            code: args.code,
          }),
        },
      );
      const data = (await res.json().catch(() => null)) as {
        user?: unknown;
        message?: string;
        error?: string;
      } | null;
      if (!res.ok) {
        return {
          configured: true,
          user: null,
          provider: "workos" as const,
          error:
            data?.message ??
            data?.error ??
            `workos failed (${res.status})`,
        };
      }
      return {
        configured: true,
        user: data?.user ?? null,
        provider: "workos" as const,
      };
    } catch (err) {
      return {
        configured: true,
        user: null,
        provider: "workos" as const,
        error: err instanceof Error ? err.message : String(err),
      };
    }
  },
});
