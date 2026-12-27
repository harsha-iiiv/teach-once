import type { IPhoneScreen } from "./capture";

export type SimAction = {
  label: string;
  sub?: string;
  emoji?: string;
  next?: string;
  note?: string;
  setFlag?: string;
  showIf?: string;
  hideIf?: string;
  badge?: string;
  toggle?: boolean;
  toggleFlag?: string;
  kind?: "row" | "button" | "chip" | "primary";
};

export type SimInput = {
  placeholder: string;
  submitLabel: string;
  next: string;
  notePrefix: string;
  setFlag?: string;
};

export type SimElement =
  | ({ type: "action" } & SimAction)
  | ({ type: "input" } & SimInput)
  | { type: "bubble"; text: string; from: "app" | "user" }
  | { type: "image"; emoji: string; caption: string }
  | { type: "note"; text: string };

export type SimScreen = {
  id: string;
  app: string;
  title?: string;
  elements: SimElement[];
};

export const SIM_HOME = "__home";
export const SIM_BACK = "__back";

const APP_STORE_CATALOG: Array<{
  label: string;
  sub: string;
  emoji: string;
  next: string;
}> = [
  {
    label: "ChatGPT",
    sub: "OpenAI · Free · In-App Purchases",
    emoji: "🤖",
    next: "app_store_chatgpt",
  },
  {
    label: "WhatsApp",
    sub: "Meta · Free",
    emoji: "💬",
    next: "whatsapp",
  },
  {
    label: "PhonePe",
    sub: "PhonePe · Free",
    emoji: "🟣",
    next: "phonepe",
  },
  {
    label: "Instagram",
    sub: "Meta · Free",
    emoji: "📸",
    next: "app_generic",
  },
  {
    label: "Google",
    sub: "Google LLC · Free",
    emoji: "🔍",
    next: "app_generic",
  },
];

export const SIM_SCREENS: Record<string, SimScreen> = {
  app_store: {
    id: "app_store",
    app: "App Store",
    title: "App Store",
    elements: [
      {
        type: "input",
        placeholder: "Search apps",
        submitLabel: "Search",
        next: "app_store_results",
        notePrefix: "Search for",
      },
      { type: "note", text: "Top charts" },
      ...APP_STORE_CATALOG.map(
        (app): SimElement => ({
          type: "action",
          label: app.label,
          sub: app.sub,
          emoji: app.emoji,
          next: app.next,
          note: `Tap ${app.label} in the App Store`,
        }),
      ),
    ],
  },
  app_store_chatgpt: {
    id: "app_store_chatgpt",
    app: "App Store",
    title: "ChatGPT",
    elements: [
      {
        type: "note",
        text: "OpenAI · Free · In-App Purchases · ★★★★☆ 4.8 (2.1M ratings)",
      },
      {
        type: "note",
        text: "ChatGPT helps you write, learn, brainstorm and create images.",
      },
      {
        type: "action",
        kind: "primary",
        label: "Get",
        hideIf: "chatgpt_installed",
        setFlag: "chatgpt_installed",
        note: "Tap Get to install ChatGPT",
      },
      {
        type: "action",
        kind: "primary",
        label: "Open",
        showIf: "chatgpt_installed",
        next: "chatgpt",
        note: "Tap Open to launch ChatGPT",
      },
      {
        type: "action",
        label: "Share App",
        note: "Tap Share App",
      },
    ],
  },
  chatgpt: {
    id: "chatgpt",
    app: "ChatGPT",
    title: "ChatGPT",
    elements: [
      {
        type: "bubble",
        from: "app",
        text: "Hi Amma! What would you like to do today?",
      },
      {
        type: "action",
        kind: "chip",
        label: "Generate an image",
        next: "chatgpt_prompt",
        note: "Tap Generate an image",
      },
      {
        type: "action",
        kind: "chip",
        label: "Write a poem",
        next: "chatgpt_reply",
        note: "Tap Write a poem",
      },
      {
        type: "action",
        kind: "chip",
        label: "Explain a photo",
        next: "chatgpt_reply",
        note: "Tap Explain a photo",
      },
      {
        type: "action",
        label: "Sign in with Google",
        emoji: "🔐",
        hideIf: "signed_in",
        next: "google_signin",
        note: "Tap Sign in with Google",
      },
      {
        type: "action",
        label: "Account: Amma",
        emoji: "✅",
        sub: "Signed in with Google",
        showIf: "signed_in",
        note: "Tap Account",
      },
    ],
  },
  chatgpt_prompt: {
    id: "chatgpt_prompt",
    app: "ChatGPT",
    title: "Generate an image",
    elements: [
      {
        type: "bubble",
        from: "app",
        text: "Describe the image you want to create.",
      },
      {
        type: "input",
        placeholder: "Describe the image…",
        submitLabel: "Generate",
        next: "chatgpt_result",
        notePrefix: "Type",
      },
      {
        type: "action",
        kind: "chip",
        label: "A golden retriever in the rain",
        next: "chatgpt_result",
        note: "Tap a prompt suggestion",
      },
    ],
  },
  chatgpt_result: {
    id: "chatgpt_result",
    app: "ChatGPT",
    title: "Your image",
    elements: [
      {
        type: "image",
        emoji: "🐕☔",
        caption: "A golden retriever in the rain, watercolor",
      },
      {
        type: "action",
        kind: "chip",
        label: "Generate another",
        next: "chatgpt_prompt",
        note: "Tap Generate another",
      },
      {
        type: "action",
        label: "Share",
        emoji: "📤",
        note: "Tap Share",
      },
      {
        type: "action",
        label: "Save to Photos",
        emoji: "🖼️",
        note: "Tap Save to Photos",
      },
    ],
  },
  chatgpt_reply: {
    id: "chatgpt_reply",
    app: "ChatGPT",
    title: "ChatGPT",
    elements: [
      {
        type: "bubble",
        from: "app",
        text: "Here is a short poem about the rain: soft drops on the window, tea warming your hands…",
      },
      {
        type: "action",
        kind: "chip",
        label: "Generate an image",
        next: "chatgpt_prompt",
        note: "Tap Generate an image",
      },
    ],
  },
  google_signin: {
    id: "google_signin",
    app: "Google",
    title: "Sign in with Google",
    elements: [
      { type: "note", text: "Choose an account to continue to ChatGPT" },
      {
        type: "action",
        label: "Amma",
        sub: "amma.reddy@gmail.com",
        emoji: "🟠",
        next: "google_consent",
        note: "Tap Amma's Google account",
      },
      {
        type: "action",
        label: "Harsha",
        sub: "harsha.reddy@gmail.com",
        emoji: "🟢",
        next: "google_consent",
        note: "Tap Harsha's Google account",
      },
      {
        type: "action",
        label: "Use another account",
        emoji: "➕",
        next: "google_consent",
        note: "Tap Use another account",
      },
    ],
  },
  google_consent: {
    id: "google_consent",
    app: "Google",
    title: "Continue to ChatGPT",
    elements: [
      {
        type: "note",
        text: "ChatGPT will receive your name, email address and profile picture.",
      },
      {
        type: "action",
        kind: "primary",
        label: "Continue",
        next: "chatgpt",
        setFlag: "signed_in",
        note: "Tap Continue to allow access",
      },
      {
        type: "action",
        label: "Cancel",
        next: "chatgpt",
        note: "Tap Cancel",
      },
    ],
  },
  settings_wifi: {
    id: "settings_wifi",
    app: "Settings",
    title: "Wi-Fi",
    elements: [
      {
        type: "action",
        label: "Wi-Fi",
        sub: "Turn on Wi-Fi",
        toggle: true,
        toggleFlag: "wifi_on",
        note: "Turn on Wi-Fi",
      },
      {
        type: "action",
        label: "ReddyHome",
        sub: "Saved · Secured",
        emoji: "📶",
        setFlag: "wifi_connected",
        note: "Tap ReddyHome to connect",
      },
      {
        type: "action",
        label: "ReddyHome_5G",
        sub: "Secured",
        emoji: "📶",
        note: "Tap ReddyHome_5G",
      },
      {
        type: "action",
        label: "Neighbour_2.4G",
        sub: "Secured",
        emoji: "📶",
        note: "Tap Neighbour_2.4G",
      },
    ],
  },
  settings_bluetooth: {
    id: "settings_bluetooth",
    app: "Settings",
    title: "Bluetooth",
    elements: [
      {
        type: "action",
        label: "Bluetooth",
        sub: "Turn on Bluetooth",
        toggle: true,
        toggleFlag: "bt_on",
        note: "Turn on Bluetooth",
      },
      {
        type: "action",
        label: "Earbuds",
        sub: "Not connected",
        emoji: "🎧",
        setFlag: "bt_connected",
        note: "Tap Earbuds to connect",
      },
      {
        type: "action",
        label: "Car Audio",
        sub: "Not connected",
        emoji: "🚗",
        note: "Tap Car Audio",
      },
    ],
  },
  settings_display: {
    id: "settings_display",
    app: "Settings",
    title: "Display & Brightness",
    elements: [
      {
        type: "action",
        label: "Dark Mode",
        toggle: true,
        toggleFlag: "dark_mode",
        note: "Toggle Dark Mode",
      },
      {
        type: "action",
        label: "True Tone",
        toggle: true,
        toggleFlag: "true_tone",
        note: "Toggle True Tone",
      },
      {
        type: "action",
        label: "Auto-Lock",
        sub: "30 seconds",
        note: "Tap Auto-Lock",
      },
    ],
  },
  photos: {
    id: "photos",
    app: "Photos",
    title: "Photos",
    elements: [
      {
        type: "action",
        label: "Photo 1",
        sub: "Sunset · Today",
        emoji: "🌅",
        next: "photos_detail",
        note: "Tap Photo 1",
      },
      {
        type: "action",
        label: "Photo 2",
        sub: "Beach · Yesterday",
        emoji: "🏖️",
        next: "photos_detail",
        note: "Tap Photo 2",
      },
      {
        type: "action",
        label: "Photo 3",
        sub: "Garden · Monday",
        emoji: "🌿",
        next: "photos_detail",
        note: "Tap Photo 3",
      },
    ],
  },
  photos_detail: {
    id: "photos_detail",
    app: "Photos",
    title: "Photo",
    elements: [
      { type: "image", emoji: "🌅", caption: "Sunset over Hussain Sagar" },
      {
        type: "action",
        kind: "chip",
        label: "Share",
        note: "Tap Share",
      },
      {
        type: "action",
        kind: "chip",
        label: "Favorite",
        note: "Tap Favorite",
      },
      {
        type: "action",
        kind: "chip",
        label: "Delete",
        note: "Tap Delete",
      },
    ],
  },
  whatsapp: {
    id: "whatsapp",
    app: "WhatsApp",
    title: "Chats",
    elements: [
      {
        type: "action",
        label: "Reddy Family",
        sub: "Harsha: Amma, try video calling the kids!",
        emoji: "👨‍👩‍👧‍👦",
        next: "whatsapp_chat",
        note: "Tap Reddy Family",
      },
      {
        type: "action",
        label: "Aarav & Ananya",
        sub: "Aarav: Hi Ammamma! 👋",
        emoji: "🧒",
        next: "whatsapp_chat",
        note: "Tap Aarav & Ananya",
      },
      {
        type: "action",
        label: "Ravi Kumar (Milkman)",
        sub: "Bill sent · ₹500 for December",
        emoji: "🥛",
        next: "whatsapp_chat",
        note: "Tap Ravi Kumar (Milkman)",
      },
    ],
  },
  whatsapp_chat: {
    id: "whatsapp_chat",
    app: "WhatsApp",
    title: "Reddy Family",
    elements: [
      {
        type: "bubble",
        from: "app",
        text: "Harsha: Amma, try video calling the kids!",
      },
      { type: "bubble", from: "user", text: "OK beta 👍" },
      {
        type: "action",
        kind: "chip",
        label: "Video call",
        note: "Tap Video call",
      },
      {
        type: "action",
        kind: "chip",
        label: "Voice call",
        note: "Tap Voice call",
      },
      {
        type: "action",
        kind: "chip",
        label: "Message",
        note: "Tap Message",
      },
    ],
  },
  phonepe: {
    id: "phonepe",
    app: "PhonePe",
    title: "PhonePe",
    elements: [
      { type: "note", text: "Wallet balance ₹2,450 · Reddy Home UPI" },
      {
        type: "action",
        label: "Send money",
        emoji: "💸",
        next: "phonepe_send",
        note: "Tap Send money",
      },
      {
        type: "action",
        label: "Mobile recharge",
        emoji: "📱",
        note: "Tap Mobile recharge",
      },
      {
        type: "action",
        label: "Electricity bill",
        emoji: "💡",
        note: "Tap Electricity bill",
      },
      {
        type: "action",
        label: "UPI ID",
        emoji: "🆔",
        note: "Tap UPI ID",
      },
    ],
  },
  phonepe_send: {
    id: "phonepe_send",
    app: "PhonePe",
    title: "Send money to",
    elements: [
      {
        type: "action",
        label: "Ravi Kumar (Milkman)",
        sub: "Saved contact",
        emoji: "🥛",
        next: "phonepe_confirm",
        note: "Tap Ravi Kumar (Milkman)",
      },
      {
        type: "action",
        label: "Suresh",
        sub: "PhonePe",
        emoji: "👤",
        next: "phonepe_confirm",
        note: "Tap Suresh",
      },
      {
        type: "action",
        label: "Lakshmi",
        sub: "PhonePe",
        emoji: "👤",
        next: "phonepe_confirm",
        note: "Tap Lakshmi",
      },
    ],
  },
  phonepe_confirm: {
    id: "phonepe_confirm",
    app: "PhonePe",
    title: "Paying Ravi Kumar (Milkman)",
    elements: [
      { type: "note", text: "₹500 · Milk · December" },
      {
        type: "note",
        text: "Check the name and amount before you pay.",
      },
      {
        type: "action",
        kind: "primary",
        label: "Pay ₹500",
        next: "phonepe_done",
        note: "Tap Pay ₹500",
      },
      {
        type: "action",
        label: "Change",
        note: "Tap Change",
      },
    ],
  },
  phonepe_done: {
    id: "phonepe_done",
    app: "PhonePe",
    title: "Payment successful",
    elements: [
      { type: "image", emoji: "✅", caption: "₹500 paid to Ravi Kumar (Milkman)" },
      {
        type: "action",
        kind: "primary",
        label: "Done",
        next: SIM_HOME,
        note: "Tap Done",
      },
    ],
  },
};

const HOME_APP_SCREENS: Record<string, string> = {
  "App Store": "app_store",
  Photos: "photos",
  WhatsApp: "whatsapp",
  PhonePe: "phonepe",
};

const SETTINGS_ROW_SCREENS: Record<string, string> = {
  "Wi-Fi": "settings_wifi",
  Bluetooth: "settings_bluetooth",
  "Display & Brightness": "settings_display",
};

export function simEntryFor(
  iphoneScreen: IPhoneScreen,
  label: string,
): string | null {
  if (iphoneScreen === "home") {
    return HOME_APP_SCREENS[label] ?? "app_generic";
  }
  if (iphoneScreen === "settings") {
    return SETTINGS_ROW_SCREENS[label] ?? "settings_generic";
  }
  return null;
}

export function getSimScreen(
  id: string,
  options: { query?: string; appName?: string } = {},
): SimScreen | undefined {
  if (id === "app_store_results") {
    const query = (options.query ?? "").trim();
    const lower = query.toLowerCase();
    const matches = lower
      ? APP_STORE_CATALOG.filter(
          (app) =>
            app.label.toLowerCase().includes(lower) ||
            app.sub.toLowerCase().includes(lower),
        )
      : APP_STORE_CATALOG;
    const results = matches.length > 0 ? matches : APP_STORE_CATALOG;
    return {
      id,
      app: "App Store",
      title: query ? `Results for “${query}”` : "Top charts",
      elements: [
        ...(matches.length === 0
          ? ([
              {
                type: "note",
                text: `No exact match for “${query}” — try one of these.`,
              },
            ] as SimElement[])
          : []),
        ...results.map(
          (app): SimElement => ({
            type: "action",
            label: app.label,
            sub: app.sub,
            emoji: app.emoji,
            next: app.next,
            note: `Tap ${app.label} in the results`,
          }),
        ),
      ],
    };
  }
  if (id === "app_generic") {
    const appName = options.appName?.trim() || "App";
    return {
      id,
      app: appName,
      title: appName,
      elements: [
        {
          type: "note",
          text: `Custom task simulator — tap the actions you would use in ${appName}.`,
        },
        {
          type: "action",
          label: "Search",
          emoji: "🔍",
          note: "Tap Search",
        },
        {
          type: "action",
          label: "Get",
          emoji: "⬇️",
          note: "Tap Get",
        },
        {
          type: "action",
          label: "Install",
          emoji: "📲",
          note: "Tap Install",
        },
        {
          type: "action",
          label: "Open",
          emoji: "↗️",
          note: "Tap Open",
        },
        {
          type: "action",
          label: "Sign in with Google",
          emoji: "🔐",
          next: "google_signin",
          note: "Tap Sign in with Google",
        },
        {
          type: "action",
          label: "Continue",
          emoji: "➡️",
          note: "Tap Continue",
        },
        {
          type: "action",
          label: "Allow",
          emoji: "✅",
          note: "Tap Allow",
        },
        {
          type: "action",
          kind: "primary",
          label: "Done",
          next: SIM_HOME,
          note: "Tap Done",
        },
      ],
    };
  }
  if (id === "settings_generic") {
    const rowName = options.appName?.trim() || "Settings";
    return {
      id,
      app: "Settings",
      title: rowName,
      elements: [
        {
          type: "note",
          text: `Custom settings screen for ${rowName}.`,
        },
        {
          type: "action",
          label: "Turn on",
          toggle: true,
          toggleFlag: "generic_toggle",
          note: "Turn on",
        },
        {
          type: "action",
          label: "Continue",
          emoji: "➡️",
          note: "Tap Continue",
        },
        {
          type: "action",
          kind: "primary",
          label: "Done",
          next: SIM_BACK,
          note: "Tap Done",
        },
      ],
    };
  }
  return SIM_SCREENS[id];
}
