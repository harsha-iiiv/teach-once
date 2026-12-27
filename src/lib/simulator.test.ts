import { describe, expect, it } from "vitest";
import { SIM_BACK, SIM_HOME, getSimScreen, simEntryFor } from "./simulator";

describe("live simulator", () => {
  it("routes home apps and settings rows to their app screens", () => {
    expect(simEntryFor("home", "App Store")).toBe("app_store");
    expect(simEntryFor("home", "Photos")).toBe("photos");
    expect(simEntryFor("home", "Camera")).toBe("app_generic");
    expect(simEntryFor("settings", "Wi-Fi")).toBe("settings_wifi");
    expect(simEntryFor("settings", "General")).toBe("settings_generic");
  });

  it("filters App Store search results by query", () => {
    const results = getSimScreen("app_store_results", { query: "chatgpt" });
    expect(results?.title).toContain("chatgpt");
    const labels = results?.elements
      .filter((el) => el.type === "action")
      .map((el) => el.label);
    expect(labels).toEqual(["ChatGPT"]);
  });

  it("walks App Store → ChatGPT → sign in → generate an image", () => {
    const store = getSimScreen("app_store");
    expect(
      store?.elements.some(
        (el) => el.type === "input" && el.next === "app_store_results",
      ),
    ).toBe(true);
    const detail = getSimScreen("app_store_chatgpt");
    expect(
      detail?.elements.some(
        (el) => el.type === "action" && el.label === "Get",
      ),
    ).toBe(true);
    expect(
      detail?.elements.some(
        (el) =>
          el.type === "action" &&
          el.label === "Open" &&
          el.showIf === "chatgpt_installed",
      ),
    ).toBe(true);
    const chatgpt = getSimScreen("chatgpt");
    expect(
      chatgpt?.elements.some(
        (el) =>
          el.type === "action" &&
          el.label === "Generate an image" &&
          el.next === "chatgpt_prompt",
      ),
    ).toBe(true);
    expect(
      chatgpt?.elements.some(
        (el) =>
          el.type === "action" &&
          el.label === "Sign in with Google" &&
          el.next === "google_signin",
      ),
    ).toBe(true);
    const prompt = getSimScreen("chatgpt_prompt");
    expect(
      prompt?.elements.some(
        (el) =>
          el.type === "input" &&
          el.submitLabel === "Generate" &&
          el.next === "chatgpt_result",
      ),
    ).toBe(true);
    const consent = getSimScreen("google_consent");
    expect(
      consent?.elements.some(
        (el) =>
          el.type === "action" &&
          el.label === "Continue" &&
          el.next === "chatgpt" &&
          el.setFlag === "signed_in",
      ),
    ).toBe(true);
  });

  it("builds generic app and settings screens with Done targets", () => {
    const generic = getSimScreen("app_generic", { appName: "Camera" });
    expect(generic?.title).toBe("Camera");
    expect(
      generic?.elements.some(
        (el) => el.type === "action" && el.label === "Done" && el.next === SIM_HOME,
      ),
    ).toBe(true);
    const settings = getSimScreen("settings_generic", { appName: "Focus" });
    expect(settings?.title).toBe("Focus");
    expect(
      settings?.elements.some(
        (el) => el.type === "action" && el.label === "Done" && el.next === SIM_BACK,
      ),
    ).toBe(true);
  });
});
