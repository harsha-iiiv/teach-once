import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const list = query({
  args: { familyId: v.optional(v.id("families")) },
  handler: async (ctx, args) => {
    const familyId =
      args.familyId ?? (await ctx.db.query("families").first())?._id;
    if (!familyId) return [];
    return await ctx.db
      .query("members")
      .withIndex("by_family", (q) => q.eq("familyId", familyId))
      .collect();
  },
});

export const get = query({
  args: { memberId: v.id("members") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.memberId);
  },
});

export const memories = query({
  args: { memberId: v.id("members") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("memories")
      .withIndex("by_member", (q) => q.eq("memberId", args.memberId))
      .collect();
  },
});

export const addMemory = mutation({
  args: {
    memberId: v.id("members"),
    kind: v.union(
      v.literal("device"),
      v.literal("language"),
      v.literal("struggle"),
      v.literal("preference"),
    ),
    content: v.string(),
  },
  handler: async (ctx, args) => {
    const member = await ctx.db.get(args.memberId);
    if (!member) throw new Error("Member not found");
    const content = args.content.trim();
    if (!content) throw new Error("Memory content is empty");
    return await ctx.db.insert("memories", {
      memberId: args.memberId,
      kind: args.kind,
      content,
      createdAt: Date.now(),
    });
  },
});

