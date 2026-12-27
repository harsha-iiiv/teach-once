import { describe, expect, it } from "vitest";
import {
  DEMO_SCRIPT,
  DEMO_STEPS,
  DEMO_TRANSCRIPT,
  buildDefaultDescription,
  capturedStepFor,
  describeTranscription,
  extractSpeechResult,
  formatElapsed,
  formatFileSize,
  isDemoCaptureComplete,
  mergeTranscript,
  nextDemoStep,
  nextScreenFor,
  normalizeTranscript,
  screenLabel,
  speechErrorMessage,
  transcriptFromSteps,
  type IPhoneScreen,
} from "./capture";

describe("demo script", () => {
  it("walks from the home screen to the downloading screen", () => {
    let screen: IPhoneScreen = "home";
    const visited: string[] = [];
    for (const step of DEMO_SCRIPT) {
      expect(step.screen).toBe(screen);
      expect(nextScreenFor(screen, step.label)).toBe(step.nextScreen);
      visited.push(step.label);
      screen = step.nextScreen;
    }
    expect(visited).toEqual([
      "Settings",
      "General",
      "Software Update",
      "Download and Install",
    ]);
    expect(screen).toBe("downloading");
  });

  it("matches labels case-insensitively and ignores unknown taps", () => {
    expect(nextScreenFor("home", "settings")).toBe("settings");
    expect(nextScreenFor("home", "Photos")).toBe("app");
    expect(nextScreenFor("home", "Not an app")).toBeNull();
    expect(nextScreenFor("settings", "General")).toBe("general");
    expect(nextScreenFor("general", "Software Update")).toBe("software_update");
    expect(nextScreenFor("software_update", "Download and Install")).toBe(
      "downloading",
    );
  });

  it("captures custom taps on any app, setting, and app action", () => {
    expect(nextScreenFor("home", "App Store")).toBe("app");
    expect(capturedStepFor("home", "App Store")).toEqual({
      label: "App Store",
      screen: "home",
      note: "Tap App Store on the Home Screen",
    });
    expect(nextScreenFor("settings", "Wi-Fi")).toBe("app");
    expect(capturedStepFor("settings", "Wi-Fi")).toEqual({
      label: "Wi-Fi",
      screen: "settings",
      note: "Tap Wi-Fi in Settings",
    });
    expect(nextScreenFor("app", "Search")).toBe("app");
    expect(nextScreenFor("app", "Sign in with Google")).toBe("app");
    expect(capturedStepFor("app", "Sign in with Google")).toEqual({
      label: "Sign in with Google",
      screen: "app",
      note: "Tap Sign in with Google",
    });
    expect(nextScreenFor("app", "Done")).toBe("home");
    expect(nextScreenFor("app", "Back")).toBe("home");
    expect(capturedStepFor("app", "Back")).toBeNull();
  });

  it("builds a captured step with a note", () => {
    expect(capturedStepFor("settings", "General")).toEqual({
      label: "General",
      screen: "settings",
      note: "Scroll down and tap General",
    });
    expect(capturedStepFor("home", "General")).toBeNull();
  });

  it("knows the next expected tap for each screen", () => {
    expect(nextDemoStep("home")?.label).toBe("Settings");
    expect(nextDemoStep("settings")?.label).toBe("General");
    expect(nextDemoStep("general")?.label).toBe("Software Update");
    expect(nextDemoStep("software_update")?.label).toBe("Download and Install");
    expect(nextDemoStep("downloading")).toBeUndefined();
  });

  it("detects a complete demo capture", () => {
    expect(isDemoCaptureComplete(DEMO_STEPS)).toBe(true);
    expect(isDemoCaptureComplete(DEMO_STEPS.slice(0, 2))).toBe(false);
    expect(
      isDemoCaptureComplete([
        { label: "General", screen: "settings" },
        ...DEMO_STEPS.slice(1),
      ]),
    ).toBe(false);
  });

  it("labels screens", () => {
    expect(screenLabel("software_update")).toBe("Software Update");
    expect(screenLabel("custom")).toBe("custom");
  });
});

describe("transcript helpers", () => {
  it("drafts the demo transcript from the demo steps", () => {
    expect(transcriptFromSteps(DEMO_STEPS)).toBe(DEMO_TRANSCRIPT);
    expect(transcriptFromSteps([])).toBe("");
  });

  it("normalizes whitespace", () => {
    expect(normalizeTranscript("  Open   Settings.\n Tap General.  ")).toBe(
      "Open Settings. Tap General.",
    );
  });

  it("merges speech fragments with capitalization and spacing", () => {
    expect(mergeTranscript("", "open settings")).toBe("Open settings");
    expect(mergeTranscript("Open settings.", "tap general")).toBe(
      "Open settings. Tap general",
    );
    expect(mergeTranscript("Open settings.", "   ")).toBe("Open settings.");
  });

  it("builds a default description from the parent profile", () => {
    expect(buildDefaultDescription("Amma", "Galaxy S24")).toBe(
      "Keep Amma's Galaxy S24 up to date without a phone call.",
    );
    expect(buildDefaultDescription("Amma")).toBe(
      "A step-by-step guide for Amma.",
    );
    expect(buildDefaultDescription()).toContain("recorded on iPhone");
  });

  it("describes transcription providers honestly", () => {
    expect(describeTranscription("assemblyai", true)).toContain("AssemblyAI");
    expect(describeTranscription("demo", true)).toContain("Demo transcription");
    expect(describeTranscription("demo", false)).toContain("local audio");
  });
});

describe("formatting helpers", () => {
  it("formats elapsed seconds as m:ss", () => {
    expect(formatElapsed(0)).toBe("0:00");
    expect(formatElapsed(7)).toBe("0:07");
    expect(formatElapsed(62)).toBe("1:02");
    expect(formatElapsed(-4)).toBe("0:00");
  });

  it("formats file sizes", () => {
    expect(formatFileSize(0)).toBe("0 KB");
    expect(formatFileSize(2048)).toBe("2 KB");
    expect(formatFileSize(2.5 * 1024 * 1024)).toBe("2.5 MB");
  });
});

describe("speech recognition helpers", () => {
  it("separates final and interim results from the result index", () => {
    const event = {
      resultIndex: 1,
      results: [
        { isFinal: true, 0: { transcript: "ignored" }, length: 1 },
        { isFinal: true, 0: { transcript: "Open Settings." }, length: 1 },
        { isFinal: false, 0: { transcript: " tap gen" }, length: 1 },
      ],
    };
    expect(extractSpeechResult(event)).toEqual({
      finalText: "Open Settings.",
      interimText: "tap gen",
    });
  });

  it("maps speech error codes to friendly messages", () => {
    expect(speechErrorMessage("not-allowed")).toContain("Microphone");
    expect(speechErrorMessage("no-speech")).toContain("Didn't hear");
    expect(speechErrorMessage("aborted")).toBe("");
    expect(speechErrorMessage("weird")).toContain("stopped unexpectedly");
  });
});
