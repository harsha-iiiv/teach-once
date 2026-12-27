import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const start = mutation({
  args: {
    procedureId: v.id("procedures"),
    parentId: v.id("members"),
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    const existing = await ctx.db
      .query("sessions")
      .withIndex("by_procedure", (q) => q.eq("procedureId", args.procedureId))
      .order("desc")
      .first();
    if (existing && existing.status === "in_progress") {
      return existing._id;
    }
    const sessionId = await ctx.db.insert("sessions", {
      procedureId: args.procedureId,
      parentId: args.parentId,
      status: "in_progress",
      currentStep: 0,
      startedAt: now,
    });
    await ctx.db.insert("sessionEvents", {
      sessionId,
      type: "started",
      stepIndex: 0,
      message: "Guide opened on Amma's phone.",
      createdAt: now,
    });
    await ctx.db.patch(args.procedureId, {
      status: "sent",
      updatedAt: now,
    });
    return sessionId;
  },
});

export const getLatest = query({
  args: { procedureId: v.id("procedures") },
  handler: async (ctx, args) => {
    const session = await ctx.db
      .query("sessions")
      .withIndex("by_procedure", (q) => q.eq("procedureId", args.procedureId))
      .order("desc")
      .first();
    if (!session) return null;
    const events = await ctx.db
      .query("sessionEvents")
      .withIndex("by_session", (q) => q.eq("sessionId", session._id))
      .order("asc")
      .collect();
    return { session, events };
  },
});

export const advance = mutation({
  args: {
    sessionId: v.id("sessions"),
    stepIndex: v.number(),
    message: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const session = await ctx.db.get(args.sessionId);
    if (!session) throw new Error("Session not found");
    const procedure = await ctx.db.get(session.procedureId);
    if (!procedure) throw new Error("Procedure not found");
    const now = Date.now();
    const nextStep = args.stepIndex + 1;
    const isLast = nextStep >= procedure.steps.length;

    await ctx.db.insert("sessionEvents", {
      sessionId: args.sessionId,
      type: "step_completed",
      stepIndex: args.stepIndex,
      message:
        args.message ??
        `Step ${args.stepIndex + 1} done: ${procedure.steps[args.stepIndex]?.title ?? "step"}`,
      createdAt: now,
    });

    if (isLast) {
      await ctx.db.patch(args.sessionId, {
        status: "completed",
        currentStep: nextStep,
        completedAt: now,
      });
      await ctx.db.patch(session.procedureId, {
        status: "completed",
        updatedAt: now,
      });
      await ctx.db.insert("sessionEvents", {
        sessionId: args.sessionId,
        type: "completed",
        stepIndex: args.stepIndex,
        message: "Amma did it 🎉",
        createdAt: now + 1,
      });
      const kid = await ctx.db
        .query("members")
        .withIndex("by_family", (q) => q.eq("familyId", procedure.familyId))
        .filter((q) => q.eq(q.field("role"), "kid"))
        .first();
      if (kid) {
        await ctx.db.insert("notifications", {
          familyId: procedure.familyId,
          memberId: kid._id,
          title: "Amma did it 🎉",
          body: `She finished “${procedure.title}” without calling you.`,
          read: false,
          createdAt: now,
        });
      }
    } else {
      await ctx.db.patch(args.sessionId, {
        currentStep: nextStep,
        status: "in_progress",
      });
    }
    return { completed: isLast, nextStep };
  },
});

export const wrongTap = mutation({
  args: {
    sessionId: v.id("sessions"),
    stepIndex: v.number(),
    tapped: v.string(),
  },
  handler: async (ctx, args) => {
    await ctx.db.insert("sessionEvents", {
      sessionId: args.sessionId,
      type: "wrong_tap",
      stepIndex: args.stepIndex,
      message: `Tapped “${args.tapped}” — gentle correction shown.`,
      createdAt: Date.now(),
    });
  },
});

export const recover = mutation({
  args: {
    sessionId: v.id("sessions"),
    stepIndex: v.number(),
    newLabel: v.string(),
    message: v.string(),
  },
  handler: async (ctx, args) => {
    const session = await ctx.db.get(args.sessionId);
    if (!session) throw new Error("Session not found");
    const procedure = await ctx.db.get(session.procedureId);
    if (!procedure) throw new Error("Procedure not found");
    const steps = procedure.steps.map((step, index) =>
      index === args.stepIndex
        ? {
            ...step,
            targetLabel: args.newLabel,
            status: "drifted" as const,
          }
        : step,
    );
    await ctx.db.patch(session.procedureId, {
      steps,
      updatedAt: Date.now(),
    });
    await ctx.db.insert("sessionEvents", {
      sessionId: args.sessionId,
      type: "recovered",
      stepIndex: args.stepIndex,
      message: args.message,
      createdAt: Date.now(),
    });
  },
});

export const stuck = mutation({
  args: {
    sessionId: v.id("sessions"),
    stepIndex: v.number(),
    question: v.string(),
  },
  handler: async (ctx, args) => {
    await ctx.db.insert("sessionEvents", {
      sessionId: args.sessionId,
      type: "stuck",
      stepIndex: args.stepIndex,
      message: `Amma asked: “${args.question}”`,
      createdAt: Date.now(),
    });
  },
});

export const complete = mutation({
  args: { sessionId: v.id("sessions") },
  handler: async (ctx, args) => {
    const session = await ctx.db.get(args.sessionId);
    if (!session) throw new Error("Session not found");
    const now = Date.now();
    await ctx.db.patch(args.sessionId, {
      status: "completed",
      completedAt: now,
    });
    await ctx.db.patch(session.procedureId, {
      status: "completed",
      updatedAt: now,
    });
  },
});
