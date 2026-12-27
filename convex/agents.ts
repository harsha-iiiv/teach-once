"use node";

import { Agent } from "@mastra/core/agent";
import { z } from "zod";
import { action } from "./_generated/server";
import { v } from "convex/values";
import {
  buildDeterministicProcedure,
  buildDeterministicRecovery,
  type ProcedureStep,
} from "./procedureLogic";

const stepZod = z.object({
  id: z.string(),
  order: z.number(),
  intent: z.string(),
  title: z.string(),
  targetLabel: z.string(),
  targetDescription: z.string(),
  screen: z.string(),
  voiceLineEn: z.string(),
  voiceLineTe: z.string(),
  fallbackLabels: z.array(z.string()),
  status: z.enum(["pending", "verified", "drifted"]),
});

const procedureZod = z.object({
  title: z.string(),
  description: z.string(),
  steps: z.array(stepZod),
});

const recoveryZod = z.object({
  newLabel: z.string(),
  message: z.string(),
});

function llmModel(): { model: string; provider: string } | null {
  const override = process.env.MASTRA_MODEL?.trim();
  if (process.env.MASTRA_GATEWAY_API_KEY) {
    return {
      model: override || "mastra/openai/gpt-6.2-sol",
      provider: "mastra-gateway",
    };
  }
  if (process.env.OPENAI_API_KEY) {
    return { model: override || "openai/gpt-6.2-sol", provider: "openai" };
  }
  if (process.env.ANTHROPIC_API_KEY) {
    return {
      model: override || "anthropic/claude-haiku-5-5",
      provider: "anthropic",
    };
  }
  return null;
}

function normalizeSteps(steps: ProcedureStep[]): ProcedureStep[] {
  return steps.map((step, index) => ({
    ...step,
    id: step.id?.trim() || `step-${index + 1}`,
    order: index,
    fallbackLabels:
      Array.isArray(step.fallbackLabels) && step.fallbackLabels.length > 0
        ? step.fallbackLabels
        : [step.targetLabel],
    status: step.status ?? "pending",
  }));
}

function errorText(err: unknown): string {
  return err instanceof Error ? err.message : String(err);
}

export const extractProcedure = action({
  args: {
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
    targetDevice: v.optional(v.string()),
    language: v.optional(v.string()),
  },
  handler: async (_ctx, args) => {
    const deterministic = buildDeterministicProcedure(args);

    if (deterministic.flow !== "generic") {
      return {
        title: deterministic.title,
        description: deterministic.description,
        steps: deterministic.steps,
        provider: "deterministic",
        flow: deterministic.flow,
      };
    }

    const config = llmModel();
    if (!config) {
      return {
        title: deterministic.title,
        description: deterministic.description,
        steps: deterministic.steps,
        provider: "deterministic",
        flow: deterministic.flow,
      };
    }

    try {
      const agent = new Agent({
        id: "teach-once-procedure-agent",
        name: "Teach Once Procedure Agent",
        instructions: `You turn a child's screen recording narration into a clean, parent-friendly phone procedure.
Return a short title, a one-sentence description, and ordered steps.
Each step needs a short title ("Tap General"), an intent sentence, the exact targetLabel the parent should tap, a targetDescription, the screen name, an English voice line, a Telugu voice line written in Roman script (for example "General meeda tap cheyandi."), fallbackLabels for UI drift (for example "System update" for "Software Update"), and a status of "verified" when the step came from capturedSteps or "pending" otherwise.
The child recorded on an iPhone; the parent uses ${args.targetDevice ?? "a Galaxy S24 · Android 15"} and speaks ${args.language ?? "Telugu"}. Use the label that exists on the parent's phone: when the iPhone label differs (for example App Store on iPhone is Play Store on Android), use the parent's label as targetLabel and keep the iPhone label in fallbackLabels.
For steps inside an app or a custom task, use screen "app" and pick targetLabel from the actions the parent will see: Search, Get, Install, Open, Sign in with Google, Continue, Allow, Turn on, Done — or a short action label from the transcript.
Keep voice lines short and gentle. Never invent steps that are not supported by the transcript or capturedSteps.`,
        model: config.model,
      });
      const prompt = JSON.stringify({
        title: args.title,
        description: args.description,
        transcript: args.transcript,
        capturedSteps: args.capturedSteps,
        targetDevice: args.targetDevice,
        language: args.language,
      });
      const response = await agent.generate(
        `Build the procedure from this capture:\n${prompt}`,
        { structuredOutput: { schema: procedureZod } },
      );
      const object = response.object as
        | z.infer<typeof procedureZod>
        | undefined;
      if (!object || !Array.isArray(object.steps) || object.steps.length === 0) {
        return {
          ...deterministic,
          provider: "deterministic",
          fallbackReason: "empty-agent-output",
        };
      }
      return {
        title: object.title?.trim() || deterministic.title,
        description: object.description?.trim() || deterministic.description,
        steps: normalizeSteps(object.steps),
        provider: "mastra",
        flow: deterministic.flow,
        model: config.model,
      };
    } catch (err) {
      return {
        ...deterministic,
        provider: "deterministic",
        fallbackReason: errorText(err),
      };
    }
  },
});

export const recoverStep = action({
  args: {
    expectedLabel: v.string(),
    visibleLabels: v.array(v.string()),
    stepTitle: v.optional(v.string()),
  },
  handler: async (_ctx, args) => {
    const deterministic = buildDeterministicRecovery(args);
    const config = llmModel();
    if (!config) {
      return { ...deterministic, provider: "deterministic" };
    }
    try {
      const agent = new Agent({
        id: "teach-once-recovery-agent",
        name: "Teach Once Recovery Agent",
        instructions: `You help a parent recover when a phone UI label changed.
Pick the best matching label from visibleLabels (prefer one that differs from expectedLabel) and write one short, gentle sentence telling the parent where the button moved.
Return newLabel and message.`,
        model: config.model,
      });
      const response = await agent.generate(
        JSON.stringify({
          expectedLabel: args.expectedLabel,
          visibleLabels: args.visibleLabels,
          stepTitle: args.stepTitle,
        }),
        { structuredOutput: { schema: recoveryZod } },
      );
      const object = response.object as z.infer<typeof recoveryZod> | undefined;
      if (!object?.newLabel?.trim()) {
        return { ...deterministic, provider: "deterministic" };
      }
      const newLabel = object.newLabel.trim();
      const message =
        object.message?.trim() ||
        `The button moved — it's now under “${newLabel}”.`;
      return { newLabel, message, provider: "mastra", model: config.model };
    } catch (err) {
      return {
        ...deterministic,
        provider: "deterministic",
        fallbackReason: errorText(err),
      };
    }
  },
});

export const agentStatus = action({
  args: {},
  handler: async () => {
    const config = llmModel();
    return {
      provider: "mastra",
      configured: !!config,
      model: config?.model ?? null,
      llmProvider: config?.provider ?? null,
      fallback: "deterministic",
    };
  },
});
