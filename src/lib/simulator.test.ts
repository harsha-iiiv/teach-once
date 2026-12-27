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
          el.next === "chatgpt_result" &&
          el.ai === "image",
      ),
    ).toBe(true);
    expect(
      chatgpt?.elements.some(
        (el) =>
          el.type === "input" &&
          el.submitLabel === "Send" &&
          el.ai === "chat",
      ),
    ).toBe(true);
    expect(
      chatgpt?.elements.some(
        (el) =>
          el.type === "action" &&
          el.label === "Write a poem" &&
          Boolean(el.aiChat),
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

  it("renders live chat history, typing state and generated images", () => {
    const chat = getSimScreen("chatgpt", {
      chat: [
        { from: "app", text: "Hi Amma! What would you like to do today?" },
        { from: "user", text: "Write a poem" },
        { from: "app", text: "Soft rain taps the window." },
      ],
      typing: true,
    });
    const bubbles = chat?.elements.filter((el) => el.type === "bubble") ?? [];
    expect(bubbles).toHaveLength(4);
    expect(bubbles[1]).toMatchObject({ from: "user", text: "Write a poem" });
    expect(bubbles[3]).toMatchObject({ from: "app", text: "…" });

    const loading = getSimScreen("chatgpt_result", {
      image: { status: "loading", prompt: "a cat in space" },
    });
    expect(
      loading?.elements.some(
        (el) => el.type === "image" && el.loading && el.caption === "a cat in space",
      ),
    ).toBe(true);

    const done = getSimScreen("chatgpt_result", {
      image: {
        status: "done",
        url: "https://example.test/cat.png",
        prompt: "a cat in space",
      },
    });
    expect(
      done?.elements.some(
        (el) =>
          el.type === "image" &&
          el.url === "https://example.test/cat.png" &&
          !el.loading,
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
