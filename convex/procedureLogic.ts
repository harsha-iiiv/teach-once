export type CapturedStep = {
  label: string;
  screen: string;
  note?: string;
};

export type ProcedureStep = {
  id: string;
  order: number;
  intent: string;
  title: string;
  targetLabel: string;
  targetDescription: string;
  screen: string;
  voiceLineEn: string;
  voiceLineTe: string;
  fallbackLabels: string[];
  status: "pending" | "verified" | "drifted";
};

export const HERO_STEPS: ProcedureStep[] = [
  {
    id: "open-settings",
    order: 0,
    intent: "Open the Settings app",
    title: "Open Settings",
    targetLabel: "Settings",
    targetDescription: "The grey gear icon on the home screen",
    screen: "home",
    voiceLineEn: "Open Settings.",
    voiceLineTe: "Settings open cheyandi.",
    fallbackLabels: ["Settings", "Phone settings"],
    status: "verified",
  },
  {
    id: "tap-general",
    order: 1,
    intent: "Open the General settings section",
    title: "Tap General",
    targetLabel: "General",
    targetDescription: "The row labelled General in the Settings list",
    screen: "settings",
    voiceLineEn: "Scroll down and tap General.",
    voiceLineTe: "General meeda tap cheyandi.",
    fallbackLabels: ["General", "System"],
    status: "verified",
  },
  {
    id: "tap-software-update",
    order: 2,
    intent: "Open the software update screen",
    title: "Tap Software Update",
    targetLabel: "Software Update",
    targetDescription: "The row labelled Software Update",
    screen: "general",
    voiceLineEn: "Tap Software Update.",
    voiceLineTe: "Software Update meeda tap cheyandi.",
    fallbackLabels: ["Software Update", "System update", "Software update"],
    status: "verified",
  },
  {
    id: "tap-download",
    order: 3,
    intent: "Start the update download and install",
    title: "Tap Download and Install",
    targetLabel: "Download and Install",
    targetDescription: "The blue button at the bottom of the update screen",
    screen: "software_update",
    voiceLineEn: "Tap Download and Install, then wait for it to finish.",
    voiceLineTe:
      "Download and Install meeda tap cheyandi, tarvata wait cheyandi.",
    fallbackLabels: ["Download and Install", "Download & Install", "Install Now"],
    status: "verified",
  },
];

const WIFI_STEP: ProcedureStep = {
  id: "tap-wifi",
  order: 1,
  intent: "Open the Wi-Fi settings",
  title: "Tap Wi-Fi",
  targetLabel: "Wi-Fi",
  targetDescription: "The row labelled Wi-Fi near the top of Settings",
  screen: "settings",
  voiceLineEn: "Tap Wi-Fi.",
  voiceLineTe: "Wi-Fi meeda tap cheyandi.",
  fallbackLabels: ["Wi-Fi", "Wifi", "Connections"],
  status: "verified",
};

const PHOTO_STEPS: ProcedureStep[] = [
  {
    id: "open-photos",
    order: 0,
    intent: "Open the Photos app",
    title: "Open Photos",
    targetLabel: "Photos",
    targetDescription: "The colourful flower icon on the home screen",
    screen: "home",
    voiceLineEn: "Open Photos.",
    voiceLineTe: "Photos open cheyandi.",
    fallbackLabels: ["Photos", "Gallery"],
    status: "verified",
  },
  {
    id: "pick-photo",
    order: 1,
    intent: "Choose the photo to share",
    title: "Tap a photo",
    targetLabel: "Photo",
    targetDescription: "Any photo in the gallery",
    screen: "photos",
    voiceLineEn: "Tap the photo you want to share.",
    voiceLineTe: "Share cheyalsina photo meeda tap cheyandi.",
    fallbackLabels: ["Photo"],
    status: "verified",
  },
  {
    id: "tap-share",
    order: 2,
    intent: "Open the share sheet",
    title: "Tap Share",
    targetLabel: "Share",
    targetDescription: "The share icon at the bottom of the photo",
    screen: "photo_detail",
    voiceLineEn: "Tap Share, then choose WhatsApp.",
    voiceLineTe: "Share meeda tap cheyandi, tarvata WhatsApp select cheyandi.",
    fallbackLabels: ["Share"],
    status: "verified",
  },
];

const SYNONYMS: Record<string, string[]> = {
  settings: ["Settings", "Phone settings"],
  general: ["General", "System"],
  "software update": ["Software Update", "System update", "Software update"],
  "system update": ["System update", "Software Update", "Software update"],
  "download and install": [
    "Download and Install",
    "Download & Install",
    "Install Now",
  ],
  "wi-fi": ["Wi-Fi", "Wifi", "Connections"],
  wifi: ["Wi-Fi", "Wifi", "Connections"],
  photos: ["Photos", "Gallery"],
  photo: ["Photo", "Photos", "Gallery"],
  share: ["Share", "Share with"],
  bluetooth: ["Bluetooth", "Connections", "Bluetooth settings"],
  battery: ["Battery", "Battery & device care", "Power"],
  display: ["Display", "Screen", "Display & brightness"],
  sound: ["Sound", "Sounds and vibration", "Sound & vibration"],
  camera: ["Camera", "Camera app"],
  whatsapp: ["WhatsApp", "WA"],
  chrome: ["Chrome", "Browser", "Google Chrome"],
  "airplane mode": ["Airplane mode", "Flight mode"],
  hotspot: ["Hotspot", "Mobile hotspot", "Personal hotspot"],
};

export function fallbackLabelsFor(label: string): string[] {
  const key = label.trim().toLowerCase();
  const base = SYNONYMS[key] ?? [];
  const values = [label.trim(), ...base];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const value of values) {
    const trimmed = value.trim();
    if (!trimmed) continue;
    const lower = trimmed.toLowerCase();
    if (seen.has(lower)) continue;
    seen.add(lower);
    out.push(trimmed);
  }
  return out;
}

function slugify(value: string, fallback: string): string {
  const slug = value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return slug || fallback;
}

function uniqueId(base: string, index: number, used: Set<string>): string {
  let id = slugify(base, `step-${index + 1}`);
  if (used.has(id)) id = `${id}-${index + 1}`;
  let n = 2;
  while (used.has(id)) {
    id = `${slugify(base, `step-${index + 1}`)}-${n++}`;
  }
  used.add(id);
  return id;
}

function titleCase(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return trimmed;
  if (trimmed !== trimmed.toLowerCase()) return trimmed;
  return trimmed.replace(/\b[a-z]/g, (c) => c.toUpperCase());
}

function cleanLabel(raw: string): string {
  let label = raw
    .replace(/^["'“”]+|["'“”]+$/g, "")
    .replace(/^(?:the|a|an|your|my)\s+/i, "")
    .replace(/\s+(?:app|icon|button|option|tab|menu|setting|screen|page)$/i, "")
    .replace(/[.,;:!?]+$/g, "")
    .trim();
  if (!label) return "";
  if (label.length > 48) label = label.slice(0, 48).trim();
  return titleCase(label);
}

function screenFor(index: number, previousLabel?: string): string {
  if (index === 0 || !previousLabel) return "home";
  return slugify(previousLabel, "screen");
}

function describeTarget(
  label: string,
  screen: string,
  isOpen: boolean,
  note?: string,
): string {
  if (note?.trim()) return note.trim();
  if (isOpen && label.toLowerCase() === "settings") {
    return "The grey gear icon on the home screen";
  }
  if (screen === "home") return `The ${label} icon on the home screen`;
  const screenName = screen.replace(/_/g, " ");
  return `The row labelled ${label} on the ${screenName} screen`;
}

function makeStep(input: {
  label: string;
  screen: string;
  isOpen: boolean;
  intent: string;
  voiceLineEn: string;
  voiceLineTe?: string;
  note?: string;
  status: "pending" | "verified";
  index: number;
  usedIds: Set<string>;
}): ProcedureStep {
  const label = input.label;
  const voiceLineEn = input.voiceLineEn.trim().endsWith(".")
    ? input.voiceLineEn.trim()
    : `${input.voiceLineEn.trim()}.`;
  return {
    id: uniqueId(label, input.index, input.usedIds),
    order: input.index,
    intent: input.intent,
    title: input.isOpen ? `Open ${label}` : `Tap ${label}`,
    targetLabel: label,
    targetDescription: describeTarget(
      label,
      input.screen,
      input.isOpen,
      input.note,
    ),
    screen: input.screen,
    voiceLineEn,
    voiceLineTe:
      input.voiceLineTe ??
      (input.isOpen
        ? `${label} open cheyandi.`
        : `${label} meeda tap cheyandi.`),
    fallbackLabels: fallbackLabelsFor(label),
    status: input.status,
  };
}

function splitTranscript(transcript: string): string[] {
  return transcript
    .replace(/\s+(?:and\s+then|then|after that|next)\s+/gi, ". ")
    .split(/[.!?\n]+/)
    .map((part) => part.replace(/\s+/g, " ").trim())
    .filter((part) => part.length > 0);
}

const VERB_PATTERN =
  /(?:scroll\s+(?:down\s+)?and\s+tap|scroll\s+to|go\s+to|open|tap|click|select|choose|press|find\s+and\s+tap|turn\s+on|turn\s+off|enable|disable)\s+(?:the\s+|a\s+|an\s+|your\s+)?(.+?)(?:\s+(?:and|then)\b|[,.;]|$)/i;

function parseTranscriptSteps(transcript: string): ProcedureStep[] {
  const segments = splitTranscript(transcript);
  const steps: ProcedureStep[] = [];
  const usedIds = new Set<string>();
  let previousLabel: string | undefined;

  for (const segment of segments) {
    if (/^(?:wait|let it|it will|that'?s it|done)\b/i.test(segment)) {
      const last = steps[steps.length - 1];
      if (last && /wait/i.test(segment)) {
        const waitText = segment.replace(/^wait\s+(?:for\s+)?/i, "wait for ");
        last.voiceLineEn = `${last.voiceLineEn.replace(/\.$/, "")}, then ${waitText.toLowerCase()}.`;
      }
      continue;
    }

    const quoted = /["“']([^"”']{2,40})["”']/.exec(segment);
    const verbMatch = VERB_PATTERN.exec(segment);
    const rawLabel = quoted?.[1] ?? verbMatch?.[1] ?? "";
    const label = cleanLabel(rawLabel);
    if (!label) continue;

    const isOpen = /^(?:open|go\s+to)\b/i.test(segment);
    const screen = screenFor(steps.length, previousLabel);
    const intent = segment.charAt(0).toUpperCase() + segment.slice(1);
    const voiceLineEn = isOpen ? `Open ${label}.` : `Tap ${label}.`;

    steps.push(
      makeStep({
        label,
        screen,
        isOpen,
        intent: intent.endsWith(".") ? intent : `${intent}.`,
        voiceLineEn,
        status: "pending",
        index: steps.length,
        usedIds,
      }),
    );
    previousLabel = label;
  }

  return steps;
}

function buildStepsFromCaptured(
  capturedSteps: CapturedStep[],
  transcript: string,
): ProcedureStep[] {
  const sentences = splitTranscript(transcript);
  const steps: ProcedureStep[] = [];
  const usedIds = new Set<string>();
  let previousLabel: string | undefined;

  for (const captured of capturedSteps) {
    const label = cleanLabel(captured.label);
    if (!label) continue;
    const screen = captured.screen?.trim() || screenFor(steps.length, previousLabel);
    const isOpen =
      steps.length === 0 &&
      (screen === "home" ||
        /^(?:settings|photos|chrome|camera|whatsapp|gallery)$/i.test(label));
    const matchingSentence = sentences.find((sentence) =>
      sentence.toLowerCase().includes(label.toLowerCase()),
    );
    const intent = matchingSentence
      ? matchingSentence.charAt(0).toUpperCase() + matchingSentence.slice(1)
      : isOpen
        ? `Open the ${label} app`
        : `Open the ${label} screen`;
    const voiceLineEn = matchingSentence
      ? matchingSentence
      : isOpen
        ? `Open ${label}.`
        : `Tap ${label}.`;

    steps.push(
      makeStep({
        label,
        screen,
        isOpen,
        intent: intent.endsWith(".") ? intent : `${intent}.`,
        voiceLineEn,
        note: captured.note,
        status: "verified",
        index: steps.length,
        usedIds,
      }),
    );
    previousLabel = label;
  }

  return steps;
}

function buildWifiSteps(
  transcript: string,
  capturedSteps: CapturedStep[],
): ProcedureStep[] {
  const usedIds = new Set<string>();
  const steps: ProcedureStep[] = [
    {
      ...HERO_STEPS[0],
      fallbackLabels: fallbackLabelsFor("Settings"),
    },
    {
      ...WIFI_STEP,
      order: 1,
    },
  ];
  usedIds.add(steps[0].id);
  usedIds.add(steps[1].id);

  const extraCaptured = capturedSteps.find((step) => {
    const label = step.label.trim().toLowerCase();
    return label && label !== "settings" && label !== "wi-fi" && label !== "wifi";
  });
  const networkMatch =
    /(?:tap|choose|select|connect\s+to)\s+(?:the\s+)?["“']?([A-Z][\w-]{2,})["”']?/i.exec(
      transcript.replace(/wi-?fi/gi, " "),
    );
  const networkLabel = extraCaptured
    ? cleanLabel(extraCaptured.label)
    : networkMatch && !/^(?:wi-?fi|settings|it|the)$/i.test(networkMatch[1])
      ? cleanLabel(networkMatch[1])
      : "";

  if (networkLabel) {
    steps.push(
      makeStep({
        label: networkLabel,
        screen: "wifi",
        isOpen: false,
        intent: `Choose the ${networkLabel} network`,
        voiceLineEn: `Tap ${networkLabel} and wait for the tick.`,
        voiceLineTe: `${networkLabel} meeda tap cheyandi.`,
        note: extraCaptured?.note,
        status: extraCaptured ? "verified" : "pending",
        index: 2,
        usedIds,
      }),
    );
  }

  return steps;
}

export function isHeroFlow(title: string, transcript: string): boolean {
  const text = `${title} ${transcript}`.toLowerCase();
  return (
    /software update/.test(text) ||
    /download and install/.test(text) ||
    /update\s+(?:(?:the|my|your)\s+)?(?:phone|software|ios|android|system)/.test(
      text,
    ) ||
    /(?:phone|software)\s+update/.test(text)
  );
}

export function buildDeterministicProcedure(input: {
  title: string;
  description: string;
  transcript: string;
  capturedSteps: CapturedStep[];
}): {
  title: string;
  description: string;
  steps: ProcedureStep[];
  flow: "update" | "wifi" | "photos" | "generic";
} {
  const title = input.title.trim() || "New procedure";
  const transcript = input.transcript.trim();
  const lower = transcript.toLowerCase();
  const description =
    input.description.trim() || `Step-by-step guide for ${title}.`;

  if (isHeroFlow(title, transcript)) {
    return {
      title,
      description,
      steps: HERO_STEPS.map((step) => ({
        ...step,
        fallbackLabels: [...step.fallbackLabels],
      })),
      flow: "update",
    };
  }

  if (/\bwi-?fi\b/.test(lower)) {
    return {
      title,
      description,
      steps: buildWifiSteps(transcript, input.capturedSteps),
      flow: "wifi",
    };
  }

  if (/\bphotos?\b/.test(lower) && /\bshare\b/.test(lower)) {
    return {
      title,
      description,
      steps: PHOTO_STEPS.map((step) => ({
        ...step,
        fallbackLabels: [...step.fallbackLabels],
      })),
      flow: "photos",
    };
  }

  let steps = buildStepsFromCaptured(input.capturedSteps, transcript);
  if (steps.length === 0) {
    steps = parseTranscriptSteps(transcript);
  }
  if (steps.length === 0) {
    const usedIds = new Set<string>();
    steps = [
      makeStep({
        label: cleanLabel(title) || "Start",
        screen: "home",
        isOpen: true,
        intent: description,
        voiceLineEn: `Open ${cleanLabel(title) || "the app"}.`,
        status: "pending",
        index: 0,
        usedIds,
      }),
    ];
  }

  return { title, description, steps, flow: "generic" };
}

export function applyMemoriesToSteps(
  steps: ProcedureStep[],
  memories: string[],
): ProcedureStep[] {
  if (memories.length === 0) return steps;
  const quotedLabels: string[] = [];
  for (const memory of memories) {
    for (const match of memory.matchAll(/['“"]([^'”"]{2,40})['”"]/g)) {
      const label = match[1].trim();
      if (label) quotedLabels.push(label);
    }
  }
  if (quotedLabels.length === 0) return steps;

  return steps.map((step) => {
    const related = memories.some((memory) =>
      memory.toLowerCase().includes(step.targetLabel.toLowerCase()),
    );
    if (!related) return step;
    const merged = [...step.fallbackLabels];
    const seen = new Set(merged.map((label) => label.toLowerCase()));
    for (const label of quotedLabels) {
      const lower = label.toLowerCase();
      if (seen.has(lower)) continue;
      seen.add(lower);
      merged.push(label);
    }
    return { ...step, fallbackLabels: merged };
  });
}

export function buildDeterministicRecovery(input: {
  expectedLabel: string;
  visibleLabels: string[];
  stepTitle?: string;
}): { newLabel: string; message: string } {
  const expected = input.expectedLabel.trim();
  const expectedLower = expected.toLowerCase();
  const visible = input.visibleLabels
    .map((label) => label.trim())
    .filter((label) => label.length > 0);

  const updateCandidates = visible.filter((label) => /update/i.test(label));
  const similarCandidates = visible.filter((label) => {
    const lower = label.toLowerCase();
    return (
      lower.includes(expectedLower) ||
      expectedLower.includes(lower) ||
      (expectedLower.length > 3 &&
        lower.split(/\s+/).some((word) => expectedLower.includes(word)))
    );
  });
  const pool =
    updateCandidates.length > 0
      ? updateCandidates
      : similarCandidates.length > 0
        ? similarCandidates
        : visible;
  const newLabel =
    pool.find((label) => label.toLowerCase() !== expectedLower) ??
    pool[0] ??
    "System update";
  const message = `The button moved — it's now under “${newLabel}”.`;
  return { newLabel, message };
}

export function officialDocForTask(
  title: string,
  transcript: string,
): {
  url?: string;
  fallbackTitle?: string;
  stableTitle?: boolean;
  sourceLabel?: string;
} {
  const text = `${title} ${transcript}`.toLowerCase();
  if (isHeroFlow(title, transcript)) {
    return {
      url: "https://support.apple.com/en-us/108958",
      fallbackTitle: "Apple Support · Update your iPhone",
      stableTitle: true,
    };
  }
  if (/\bwi-?fi\b/.test(text)) {
    return {
      url: "https://support.google.com/android/answer/9075847",
      fallbackTitle: "Google Android Help · Connect to Wi-Fi",
      sourceLabel: "Google Android Help",
    };
  }
  if (/\bphotos?\b/.test(text) && /\bshare\b/.test(text)) {
    return {
      url: "https://support.google.com/photos/answer/9292998",
      fallbackTitle: "Google Photos Help · Share photos",
      sourceLabel: "Google Photos Help",
    };
  }
  return {};
}
