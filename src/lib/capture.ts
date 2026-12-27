export type IPhoneScreen =
  | "home"
  | "settings"
  | "general"
  | "software_update"
  | "downloading"
  | "app";

export type CapturedStep = {
  label: string;
  screen: string;
  note?: string;
};

export type DemoStep = {
  label: string;
  screen: IPhoneScreen;
  nextScreen: IPhoneScreen;
  note: string;
  narration: string;
};

export const DEMO_TITLE = "Update phone software";

export const DEMO_TRANSCRIPT =
  "Open Settings. Scroll down and tap General. Tap Software Update. Tap Download and Install, then wait for it to finish.";

export const DEMO_SCRIPT: DemoStep[] = [
  {
    label: "Settings",
    screen: "home",
    nextScreen: "settings",
    note: "Tap the grey Settings gear on the home screen",
    narration: "Open Settings.",
  },
  {
    label: "General",
    screen: "settings",
    nextScreen: "general",
    note: "Scroll down and tap General",
    narration: "Scroll down and tap General.",
  },
  {
    label: "Software Update",
    screen: "general",
    nextScreen: "software_update",
    note: "Tap Software Update",
    narration: "Tap Software Update.",
  },
  {
    label: "Download and Install",
    screen: "software_update",
    nextScreen: "downloading",
    note: "Tap the blue button and wait for it to finish",
    narration: "Tap Download and Install, then wait for it to finish.",
  },
];

export const DEMO_STEPS: CapturedStep[] = DEMO_SCRIPT.map(
  ({ label, screen, note }) => ({ label, screen, note }),
);

export const HOME_APPS = [
  "Photos",
  "Clock",
  "Calendar",
  "Weather",
  "Camera",
  "Messages",
  "Mail",
  "Maps",
  "Notes",
  "App Store",
  "Health",
  "Wallet",
  "Files",
  "Music",
  "Podcasts",
  "TV",
  "Fitness",
  "Home",
  "Books",
];

export const SETTINGS_ROWS = [
  "Airplane Mode",
  "Wi-Fi",
  "Bluetooth",
  "Notifications",
  "Sounds & Haptics",
  "Focus",
  "Control Center",
  "Display & Brightness",
  "Accessibility",
  "Privacy & Security",
  "App Store",
];

export const APP_ACTIONS = [
  "Search",
  "Get",
  "Install",
  "Open",
  "Sign in with Google",
  "Continue",
  "Allow",
  "Done",
];

export const SETTINGS_ACTIONS = ["Turn on", "Continue", "Done"];

export const SCREEN_LABELS: Record<IPhoneScreen, string> = {
  home: "Home Screen",
  settings: "Settings",
  general: "General",
  software_update: "Software Update",
  downloading: "Downloading update",
  app: "App",
};

export function screenLabel(screen: string): string {
  return SCREEN_LABELS[screen as IPhoneScreen] ?? screen;
}

export function findDemoStep(
  screen: IPhoneScreen,
  label: string,
): DemoStep | undefined {
  const wanted = label.trim().toLowerCase();
  return DEMO_SCRIPT.find(
    (step) => step.screen === screen && step.label.toLowerCase() === wanted,
  );
}

export function nextDemoStep(screen: IPhoneScreen): DemoStep | undefined {
  return DEMO_SCRIPT.find((step) => step.screen === screen);
}

function matchesLabel(list: string[], label: string): boolean {
  const wanted = label.trim().toLowerCase();
  return list.some((item) => item.toLowerCase() === wanted);
}

export function nextScreenFor(
  screen: IPhoneScreen,
  label: string,
): IPhoneScreen | null {
  const demo = findDemoStep(screen, label);
  if (demo) return demo.nextScreen;
  const wanted = label.trim().toLowerCase();
  if (screen === "home") {
    return matchesLabel(HOME_APPS, label) ? "app" : null;
  }
  if (screen === "settings") {
    return matchesLabel(SETTINGS_ROWS, label) ? "app" : null;
  }
  if (screen === "app") {
    if (wanted === "back" || wanted === "done") return "home";
    return matchesLabel(APP_ACTIONS, label) ||
      matchesLabel(SETTINGS_ACTIONS, label)
      ? "app"
      : null;
  }
  return null;
}

export function capturedStepFor(
  screen: IPhoneScreen,
  label: string,
): CapturedStep | null {
  const demo = findDemoStep(screen, label);
  if (demo) return { label: demo.label, screen: demo.screen, note: demo.note };
  const wanted = label.trim().toLowerCase();
  if (wanted === "back") return null;
  if (screen === "home" && matchesLabel(HOME_APPS, label)) {
    return { label, screen, note: `Tap ${label} on the Home Screen` };
  }
  if (screen === "settings" && matchesLabel(SETTINGS_ROWS, label)) {
    return { label, screen, note: `Tap ${label} in Settings` };
  }
  if (
    screen === "app" &&
    (matchesLabel(APP_ACTIONS, label) || matchesLabel(SETTINGS_ACTIONS, label))
  ) {
    return { label, screen, note: `Tap ${label}` };
  }
  return null;
}

export function isDemoCaptureComplete(steps: CapturedStep[]): boolean {
  if (steps.length < DEMO_SCRIPT.length) return false;
  return DEMO_SCRIPT.every((demo, index) => steps[index]?.label === demo.label);
}

export function normalizeTranscript(text: string): string {
  return text.replace(/\s+/g, " ").trim();
}

function capitalizeFirst(text: string): string {
  if (!text) return text;
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function mergeTranscript(existing: string, addition: string): string {
  const next = normalizeTranscript(addition);
  if (!next) return existing;
  const base = existing.trim();
  if (!base) return capitalizeFirst(next);
  return `${base} ${capitalizeFirst(next)}`;
}

export function transcriptFromSteps(steps: CapturedStep[]): string {
  if (steps.length === 0) return "";
  return steps
    .map((step, index) => {
      const demo = findDemoStep(step.screen as IPhoneScreen, step.label);
      if (demo) return demo.narration;
      if (index === 0) return `Open ${step.label}.`;
      if (index === steps.length - 1) {
        return `Tap ${step.label}, then wait for it to finish.`;
      }
      return `Tap ${step.label}.`;
    })
    .join(" ");
}

export const MAX_INLINE_AUDIO_BYTES = 700 * 1024;

export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      resolve(typeof reader.result === "string" ? reader.result : "");
    };
    reader.onerror = () => {
      reject(reader.error ?? new Error("Could not read the audio file."));
    };
    reader.readAsDataURL(file);
  });
}

export function buildDefaultDescription(
  parentName?: string,
  parentDevice?: string,
): string {
  if (parentName && parentDevice) {
    return `Keep ${parentName}'s ${parentDevice} up to date without a phone call.`;
  }
  if (parentName) return `A step-by-step guide for ${parentName}.`;
  return "A step-by-step guide recorded on iPhone.";
}

export function formatElapsed(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 KB";
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function describeTranscription(
  provider: string,
  hasAudioUrl: boolean,
): string {
  if (provider === "assemblyai") return "Transcribed with AssemblyAI.";
  if (hasAudioUrl) {
    return "Demo transcription — connect AssemblyAI for real audio.";
  }
  return "Demo transcription for local audio — paste a hosted audio URL for real transcription.";
}

export type SpeechRecognitionResultLike = {
  isFinal: boolean;
  0: { transcript: string };
  length: number;
};

export type SpeechRecognitionEventLike = {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
};

export type SpeechRecognitionLike = {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error?: string }) => void) | null;
  onend: (() => void) | null;
  onstart: (() => void) | null;
};

export type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

export function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === "undefined") return null;
  const scope = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return scope.SpeechRecognition ?? scope.webkitSpeechRecognition ?? null;
}

export function extractSpeechResult(event: SpeechRecognitionEventLike): {
  finalText: string;
  interimText: string;
} {
  let finalText = "";
  let interimText = "";
  for (let i = event.resultIndex; i < event.results.length; i++) {
    const result = event.results[i];
    const text = result?.[0]?.transcript ?? "";
    if (result?.isFinal) finalText += text;
    else interimText += text;
  }
  return { finalText: finalText.trim(), interimText: interimText.trim() };
}

export function speechErrorMessage(code?: string): string {
  switch (code) {
    case "not-allowed":
    case "service-not-allowed":
      return "Microphone access is blocked. Allow the mic or use demo narration.";
    case "no-speech":
      return "Didn't hear anything — tap Start narrating and try again.";
    case "audio-capture":
      return "No microphone found. Use demo narration or type the steps.";
    case "network":
      return "Speech recognition needs a network connection. Use demo narration instead.";
    case "aborted":
      return "";
    default:
      return "Live narration stopped unexpectedly. Use demo narration or type below.";
  }
}
