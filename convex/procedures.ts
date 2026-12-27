import { action, mutation, query } from "./_generated/server";
import { makeFunctionReference } from "convex/server";
import { v } from "convex/values";
import type { Id } from "./_generated/dataModel";
import { stepValidator } from "./schema";

const buildProcedureRef = makeFunctionReference<
  "action",
  {
    familyId: Id<"families">;
    createdBy: Id<"members">;
    title: string;
    description: string;
    transcript: string;
    capturedSteps: Array<{ label: string; screen: string; note?: string }>;
  },
  { procedureId: string }
>("integrations:buildProcedure");

export const list = query({
  args: { familyId: v.optional(v.id("families")) },
  handler: async (ctx, args) => {
    const familyId =
      args.familyId ?? (await ctx.db.query("families").first())?._id;
    if (!familyId) return [];
    const procedures = await ctx.db
      .query("procedures")
      .withIndex("by_family", (q) => q.eq("familyId", familyId))
      .order("desc")
      .collect();
    return procedures;
  },
});

export const get = query({
  args: { procedureId: v.id("procedures") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.procedureId);
  },
});

export const create = mutation({
  args: {
    familyId: v.id("families"),
    title: v.string(),
    description: v.string(),
    createdBy: v.id("members"),
    sourceDevice: v.string(),
    targetDevice: v.string(),
    language: v.string(),
    steps: v.array(stepValidator),
    transcript: v.string(),
    officialDocUrl: v.optional(v.string()),
    officialDocTitle: v.optional(v.string()),
    verifiedBy: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    return await ctx.db.insert("procedures", {
      ...args,
      status: "ready",
      createdAt: now,
      updatedAt: now,
    });
  },
});

export const remove = mutation({
  args: { procedureId: v.id("procedures") },
  handler: async (ctx, args) => {
    const sessions = await ctx.db
      .query("sessions")
      .withIndex("by_procedure", (q) => q.eq("procedureId", args.procedureId))
      .collect();
    for (const session of sessions) {
      const events = await ctx.db
        .query("sessionEvents")
        .withIndex("by_session", (q) => q.eq("sessionId", session._id))
        .collect();
      for (const event of events) {
        await ctx.db.delete(event._id);
      }
      await ctx.db.delete(session._id);
    }
    await ctx.db.delete(args.procedureId);
    return null;
  },
});

export const setStatus = mutation({
  args: {
    procedureId: v.id("procedures"),
    status: v.union(
      v.literal("draft"),
      v.literal("ready"),
      v.literal("sent"),
      v.literal("completed"),
    ),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.procedureId, {
      status: args.status,
      updatedAt: Date.now(),
    });
  },
});

export const setVideo = mutation({
  args: { procedureId: v.id("procedures"), videoUrl: v.string() },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.procedureId, {
      videoUrl: args.videoUrl,
      updatedAt: Date.now(),
    });
  },
});

export const setOfficialDoc = mutation({
  args: {
    procedureId: v.id("procedures"),
    officialDocUrl: v.string(),
    officialDocTitle: v.string(),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.procedureId, {
      officialDocUrl: args.officialDocUrl,
      officialDocTitle: args.officialDocTitle,
      updatedAt: Date.now(),
    });
  },
});

export const setVerifiedBy = mutation({
  args: { procedureId: v.id("procedures"), verifiedBy: v.string() },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.procedureId, {
      verifiedBy: args.verifiedBy,
      updatedAt: Date.now(),
    });
  },
});

export const generateGuide = action({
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
    const result = await ctx.runAction(buildProcedureRef, args);
    return result;
  },
});
