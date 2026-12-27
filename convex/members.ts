import { query } from "./_generated/server";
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

export const memories = query({
  args: { memberId: v.id("members") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("memories")
      .withIndex("by_member", (q) => q.eq("memberId", args.memberId))
      .collect();
  },
});
