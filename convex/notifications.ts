import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const list = query({
  args: { familyId: v.optional(v.id("families")) },
  handler: async (ctx, args) => {
    const familyId =
      args.familyId ?? (await ctx.db.query("families").first())?._id;
    if (!familyId) return [];
    return await ctx.db
      .query("notifications")
      .withIndex("by_family", (q) => q.eq("familyId", familyId))
      .order("desc")
      .collect();
  },
});

export const markRead = mutation({
  args: { notificationId: v.id("notifications") },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.notificationId, { read: true });
  },
});
