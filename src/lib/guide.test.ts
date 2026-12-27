import { describe, expect, it } from "vitest";
import {
  ANDROID_SCREEN_LABELS,
  isUpdateFlow,
  resolveTarget,
  screenForStep,
} from "./guide";

const CHATGPT_STEPS = [
  { screen: "home", targetLabel: "Play Store", fallbackLabels: ["Play Store"] },
  { screen: "play_store", targetLabel: "Search", fallbackLabels: ["Search"] },
  {
    screen: "play_store_results",
    targetLabel: "ChatGPT",
    fallbackLabels: ["ChatGPT"],
  },
  {
    screen: "play_store_detail",
    targetLabel: "Install",
    fallbackLabels: ["Install", "Get"],
  },
  {
    screen: "chatgpt",
    targetLabel: "Sign in with Google",
    fallbackLabels: ["Sign in with Google"],
  },
  {
    screen: "chatgpt_google",
    targetLabel: "Amma",
    fallbackLabels: ["Amma"],
  },
  {
    screen: "chatgpt_consent",
    targetLabel: "Continue",
    fallbackLabels: ["Continue"],
  },
  {
    screen: "chatgpt_home",
    targetLabel: "Generate an image",
    fallbackLabels: ["Create image", "Generate image"],
  },
  {
    screen: "chatgpt_prompt",
    targetLabel: "Generate",
    fallbackLabels: ["Generate"],
  },
  {
    screen: "chatgpt_result",
    targetLabel: "Share",
    fallbackLabels: ["Share"],
  },
];

describe("ChatGPT guide on the Galaxy S24 simulator", () => {
  it("maps every step to its Android screen", () => {
    expect(CHATGPT_STEPS.map((step) => screenForStep(step))).toEqual([
      "home",
      "play_store",
      "play_store_results",
      "play_store_detail",
      "chatgpt",
      "chatgpt_google",
      "chatgpt_consent",
      "chatgpt_home",
      "chatgpt_prompt",
      "chatgpt_result",
    ]);
  });

  it("recovers when Generate an image is renamed to Create image", () => {
    const resolved = resolveTarget(
      "Generate an image",
      ANDROID_SCREEN_LABELS.chatgpt_home,
      ["Create image", "Generate image"],
    );
    expect(resolved).toEqual({ label: "Create image", drifted: true });
  });

  it("does not treat installing ChatGPT as a software update flow", () => {
    expect(isUpdateFlow({ steps: CHATGPT_STEPS })).toBe(false);
    expect(
      isUpdateFlow({
        steps: [
          { screen: "general", targetLabel: "Software Update" },
          { screen: "software_update", targetLabel: "Download and Install" },
        ],
      }),
    ).toBe(true);
  });
});
