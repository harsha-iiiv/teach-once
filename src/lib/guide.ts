export type AndroidScreen =
  | "home"
  | "settings"
  | "software_update"
  | "system_update"
  | "downloading"
  | "done"
  | "wifi"
  | "photos"
  | "photo_detail"
  | "whatsapp"
  | "whatsapp_chat"
  | "phonepe"
  | "phonepe_send"
  | "phonepe_confirm"
  | "play_store"
  | "play_store_results"
  | "play_store_detail"
  | "chatgpt"
  | "chatgpt_google"
  | "chatgpt_consent"
  | "chatgpt_home"
  | "chatgpt_prompt"
  | "chatgpt_result"
  | "generic";

export const ANDROID_SCREEN_ORDER: AndroidScreen[] = [
  "home",
  "settings",
  "software_update",
  "system_update",
  "downloading",
  "done",
  "wifi",
  "photos",
  "photo_detail",
  "whatsapp",
  "whatsapp_chat",
  "phonepe",
  "phonepe_send",
  "phonepe_confirm",
  "play_store",
  "play_store_results",
  "play_store_detail",
  "chatgpt",
  "chatgpt_google",
  "chatgpt_consent",
  "chatgpt_home",
  "chatgpt_prompt",
  "chatgpt_result",
  "generic",
];

/**
 * Every tappable label visible on each simulator screen, in visual order.
 * The order matters for recovery: the first label that looks like the
 * expected one wins (e.g. "System update" before "Update history").
 */
export const ANDROID_SCREEN_LABELS: Record<AndroidScreen, string[]> = {
  home: [
    "Photos",
    "Clock",
    "Calendar",
    "Calculator",
    "Settings",
    "Play Store",
    "WhatsApp",
    "Files",
    "Gmail",
    "Maps",
    "YouTube",
    "Drive",
    "Contacts",
    "Music",
    "Weather",
    "Wallet",
    "PhonePe",
    "Phone",
    "Messages",
    "Chrome",
    "Camera",
  ],
  settings: [
    "Wi-Fi",
    "Bluetooth",
    "General",
    "Software update",
    "Display",
    "Sound",
    "Battery",
    "About phone",
  ],
  software_update: ["System update", "Update history", "Auto download over Wi-Fi"],
  system_update: ["Download and install", "Update later"],
  downloading: [],
  done: ["Done"],
  wifi: ["ReddyHome", "ReddyHome_5G", "Neighbour_2.4G", "CafeGuest"],
  photos: [
    "Photo 1",
    "Photo 2",
    "Photo 3",
    "Photo 4",
    "Photo 5",
    "Photo 6",
    "Photo 7",
    "Photo 8",
    "Photo 9",
  ],
  photo_detail: ["Share", "Favorite", "Edit", "Delete"],
  whatsapp: [
    "Reddy Family Group",
    "Aarav & Ananya",
    "Ravi Kumar (Milkman)",
    "Reddy Society Group",
  ],
  whatsapp_chat: ["Video call", "Voice call"],
  phonepe: ["Send money", "Mobile recharge", "Electricity bill", "UPI ID"],
  phonepe_send: ["Ravi Kumar (Milkman)", "Suresh", "Lakshmi", "Aarav"],
  phonepe_confirm: ["Pay ₹500", "Change"],
  play_store: ["Search", "ChatGPT", "WhatsApp", "PhonePe", "Google"],
  play_store_results: ["ChatGPT", "Search"],
  play_store_detail: ["Install", "Share", "Add to wishlist"],
  chatgpt: ["Sign in with Google", "Generate an image", "Write a poem", "Explain a photo"],
  chatgpt_google: ["Amma", "Harsha", "Use another account"],
  chatgpt_consent: ["Continue", "Cancel"],
  chatgpt_home: ["Create image", "Write a poem", "Explain a photo", "Account: Amma"],
  chatgpt_prompt: ["Generate", "A cat in space", "A golden retriever in the rain"],
  chatgpt_result: ["Share", "Save to Photos", "Generate another"],
  generic: [
    "Search",
    "Get",
    "Install",
    "Open",
    "Sign in with Google",
    "Continue",
    "Allow",
    "Turn on",
    "Done",
  ],
};

const SCREEN_ALIASES: Record<string, AndroidScreen> = {
  home: "home",
  settings: "settings",
  general: "software_update",
  software_update: "system_update",
  system_update: "system_update",
  downloading: "downloading",
  done: "done",
  wifi: "wifi",
  photos: "photos",
  photo_detail: "photo_detail",
  whatsapp: "whatsapp",
  whatsapp_chat: "whatsapp_chat",
  phonepe: "phonepe",
  phonepe_send: "phonepe_send",
  phonepe_confirm: "phonepe_confirm",
  app: "generic",
  generic: "generic",
  app_store: "generic",
  play_store: "play_store",
  play_store_results: "play_store_results",
  play_store_detail: "play_store_detail",
  chatgpt: "chatgpt",
  chatgpt_google: "chatgpt_google",
  chatgpt_consent: "chatgpt_consent",
  chatgpt_home: "chatgpt_home",
  chatgpt_prompt: "chatgpt_prompt",
  chatgpt_result: "chatgpt_result",
  custom: "generic",
};

export function normalizeLabel(label: string): string {
  return label
    .toLowerCase()
    .replace(/[-–—]/g, "")
    .replace(/&/g, " and ")
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9\u0c00-\u0c7f]+/g, " ")
    .trim()
    .replace(/\s+/g, " ");
}

function isNumberedVariant(shorter: string, longer: string): boolean {
  if (!longer.startsWith(shorter + " ")) return false;
  return /^\d+$/.test(longer.slice(shorter.length + 1).trim());
}

/**
 * True when two labels name the same control. Handles casing, "&" vs "and",
 * hyphens ("Wi-Fi" vs "Wifi") and numbered variants ("Photo" vs "Photo 1").
 */
export function labelsMatch(a: string, b: string): boolean {
  const na = normalizeLabel(a);
  const nb = normalizeLabel(b);
  if (!na || !nb) return false;
  if (na === nb) return true;
  const [shorter, longer] = na.length <= nb.length ? [na, nb] : [nb, na];
  return isNumberedVariant(shorter, longer);
}

export function findExactOrCloseMatch(
  expected: string,
  visible: string[],
): string | null {
  const target = normalizeLabel(expected);
  if (!target) return null;
  const exact = visible.find((label) => normalizeLabel(label) === target);
  if (exact) return exact;
  return visible.find((label) => labelsMatch(label, expected)) ?? null;
}

const STOP_WORDS = new Set([
  "the",
  "and",
  "for",
  "with",
  "tap",
  "open",
  "your",
  "you",
  "now",
  "new",
  "app",
  "row",
  "button",
]);

function significantTokens(label: string): string[] {
  return normalizeLabel(label)
    .split(" ")
    .filter((token) => token.length >= 3 && !STOP_WORDS.has(token));
}

/**
 * When the expected label is not on screen, find the label that replaced it:
 * first a known fallback label, then the closest visible label sharing a
 * meaningful word (e.g. "Software Update" -> "System update").
 */
export function findDriftedLabel(
  expected: string,
  visible: string[],
  fallbackLabels: string[] = [],
): string | null {
  for (const fallback of fallbackLabels) {
    if (labelsMatch(fallback, expected)) continue;
    const match = findExactOrCloseMatch(fallback, visible);
    if (match) return match;
  }

  const expectedTokens = significantTokens(expected);
  if (expectedTokens.length === 0) return null;

  let best: { label: string; score: number } | null = null;
  for (const label of visible) {
    if (labelsMatch(label, expected)) continue;
    const shared = significantTokens(label).filter((token) =>
      expectedTokens.includes(token),
    ).length;
    if (shared > 0 && (best === null || shared > best.score)) {
      best = { label, score: shared };
    }
  }
  return best?.label ?? null;
}

export type ResolvedTarget = {
  label: string;
  drifted: boolean;
};

export function resolveTarget(
  expected: string,
  visible: string[],
  fallbackLabels: string[] = [],
): ResolvedTarget {
  const match = findExactOrCloseMatch(expected, visible);
  if (match) return { label: match, drifted: false };
  const drifted = findDriftedLabel(expected, visible, fallbackLabels);
  if (drifted) return { label: drifted, drifted: true };
  return { label: expected, drifted: false };
}

export function isCorrectTap(
  tapped: string,
  step: { targetLabel: string },
  resolvedLabel: string,
): boolean {
  return (
    labelsMatch(tapped, resolvedLabel) || labelsMatch(tapped, step.targetLabel)
  );
}

/**
 * Maps a procedure step's screen name to the Android simulator screen.
 * Procedure steps recorded on iOS say "general" / "software_update"; the
 * Galaxy S24 simulator calls those screens "software_update" / "system_update".
 */
export function screenForStep(step: {
  screen: string;
  targetLabel: string;
  fallbackLabels?: string[];
}): AndroidScreen {
  const fallbacks = step.fallbackLabels ?? [];
  const direct = SCREEN_ALIASES[step.screen];
  if (direct) {
    const visible = ANDROID_SCREEN_LABELS[direct];
    if (
      findExactOrCloseMatch(step.targetLabel, visible) ||
      findDriftedLabel(step.targetLabel, visible, fallbacks)
    ) {
      return direct;
    }
  }
  for (const screen of ANDROID_SCREEN_ORDER) {
    if (findExactOrCloseMatch(step.targetLabel, ANDROID_SCREEN_LABELS[screen])) {
      return screen;
    }
  }
  for (const screen of ANDROID_SCREEN_ORDER) {
    if (
      findDriftedLabel(step.targetLabel, ANDROID_SCREEN_LABELS[screen], fallbacks)
    ) {
      return screen;
    }
  }
  return direct ?? "home";
}

export function isUpdateFlow(procedure: {
  steps: Array<{ targetLabel: string; screen: string }>;
}): boolean {
  return procedure.steps.some(
    (step) =>
      /software update|system update|download (and|&) install/i.test(
        step.targetLabel,
      ) ||
      step.screen === "software_update" ||
      step.screen === "general",
  );
}

export function recoveryLineTe(newLabel: string): string {
  return `బటన్ కదిలింది — ఇప్పుడు ${newLabel} మీద ట్యాప్ చేయండి.`;
}

export function recoveryLineEn(newLabel: string): string {
  return `The button moved — it's now under ${newLabel}.`;
}

export function voiceLineForStep(
  step: { voiceLineTe: string },
  recoveredLabel: string | null,
): string {
  if (recoveredLabel) return recoveryLineTe(recoveredLabel);
  return step.voiceLineTe;
}

export function celebrationLineTe(name: string): string {
  return `${name} చేసేసింది! 🎉`;
}

export type StuckAnswer = {
  te: string;
  en: string;
};

export function stuckAnswer(
  step: { title: string; targetLabel: string; targetDescription: string },
  question: string,
  targetLabel: string,
): StuckAnswer {
  const q = question.toLowerCase();
  const label = targetLabel || step.targetLabel;
  const asksWhere =
    /where|find|see|missing|ekkada|ekada|kanipin|ఎక్కడ|కనిపించ/.test(q);
  const asksWhy = /why|what|safe|enduku|enti|ఎందుకు|ఏమిటి/.test(q);
  const asksMistake = /wrong|mistake|tapp|తప్పు/.test(q);

  if (asksWhere) {
    const description = step.targetDescription?.trim().replace(/\.$/, "");
    return {
      te: `${label} ఆకుపచ్చ రింగ్‌లో ఉంది. దానిపై ట్యాప్ చేయండి.`,
      en: description
        ? `Look for the glowing teal ring around “${label}”. ${description}.`
        : `Look for the glowing teal ring around “${label}”.`,
    };
  }
  if (asksWhy) {
    return {
      te: `${label} నొక్కితే తర్వాతి స్క్రీన్ వస్తుంది. కొన్ని నిమిషాలు మాత్రమే పడుతుంది.`,
      en: `Tapping “${label}” takes you to the next screen. It only takes a minute.`,
    };
  }
  if (asksMistake) {
    return {
      te: "పర్వాలేదు — మళ్ళీ ప్రయత్నించండి. ఆకుపచ్చ రింగ్ ఉన్న బటన్‌ను నొక్కండి.",
      en: "No problem — try again. Tap the button with the glowing teal ring.",
    };
  }
  return {
    te: `పర్వాలేదు, నేను ఇక్కడే ఉన్నాను. ${label} మీద ట్యాప్ చేయండి — ఆకుపచ్చ రింగ్ దానిని చూపిస్తుంది.`,
    en: `I'm right here. Tap “${label}” — the glowing ring shows you where.`,
  };
}
