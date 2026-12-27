import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export const stepValidator = v.object({
  id: v.string(),
  order: v.number(),
  intent: v.string(),
  title: v.string(),
  targetLabel: v.string(),
  targetDescription: v.string(),
  screen: v.string(),
  voiceLineEn: v.string(),
  voiceLineTe: v.string(),
  fallbackLabels: v.array(v.string()),
  status: v.union(
    v.literal("pending"),
    v.literal("verified"),
    v.literal("drifted"),
  ),
});

export default defineSchema({
  families: defineTable({
    name: v.string(),
    createdAt: v.number(),
  }),

  members: defineTable({
    familyId: v.id("families"),
    name: v.string(),
    role: v.union(v.literal("kid"), v.literal("parent")),
    device: v.string(),
    os: v.string(),
    language: v.string(),
    avatarColor: v.string(),
    supermemoryTag: v.string(),
  }).index("by_family", ["familyId"]),

  procedures: defineTable({
    familyId: v.id("families"),
    title: v.string(),
    description: v.string(),
    createdBy: v.id("members"),
    sourceDevice: v.string(),
    targetDevice: v.string(),
    language: v.string(),
    status: v.union(
      v.literal("draft"),
      v.literal("ready"),
      v.literal("sent"),
      v.literal("completed"),
    ),
    steps: v.array(stepValidator),
    transcript: v.string(),
    audioStorageId: v.optional(v.id("_storage")),
    videoUrl: v.optional(v.string()),
    officialDocUrl: v.optional(v.string()),
    officialDocTitle: v.optional(v.string()),
    verifiedBy: v.optional(v.string()),
    createdAt: v.number(),
    updatedAt: v.number(),
  }).index("by_family", ["familyId"]),

  sessions: defineTable({
    procedureId: v.id("procedures"),
    parentId: v.id("members"),
    status: v.union(
      v.literal("not_started"),
      v.literal("in_progress"),
      v.literal("completed"),
      v.literal("stuck"),
    ),
    currentStep: v.number(),
    startedAt: v.optional(v.number()),
    completedAt: v.optional(v.number()),
  }).index("by_procedure", ["procedureId"]),

  sessionEvents: defineTable({
    sessionId: v.id("sessions"),
    type: v.union(
      v.literal("started"),
      v.literal("step_completed"),
      v.literal("wrong_tap"),
      v.literal("recovered"),
      v.literal("stuck"),
      v.literal("question"),
      v.literal("completed"),
    ),
    stepIndex: v.number(),
    message: v.string(),
    createdAt: v.number(),
  }).index("by_session", ["sessionId"]),

  memories: defineTable({
    memberId: v.id("members"),
    kind: v.union(
      v.literal("device"),
      v.literal("language"),
      v.literal("struggle"),
      v.literal("preference"),
    ),
    content: v.string(),
    createdAt: v.number(),
  }).index("by_member", ["memberId"]),

  notifications: defineTable({
    familyId: v.id("families"),
    memberId: v.id("members"),
    title: v.string(),
    body: v.string(),
    read: v.boolean(),
    createdAt: v.number(),
  }).index("by_family", ["familyId"]),
});
