import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { useAction, useMutation, useQuery } from "convex/react";
import {
  ArrowLeft,
  ChevronRight,
  CircleHelp,
  Lightbulb,
  ListChecks,
  Loader2,
  Mic,
  MousePointer2,
  PlayCircle,
  RefreshCw,
  RotateCcw,
  Send,
  Sparkles,
  Timer,
  Volume2,
  X,
} from "lucide-react";
import { api } from "../../convex/_generated/api";
import type { Id } from "../../convex/_generated/dataModel";
import AndroidSettings from "../components/AndroidSettings";
import PhoneFrame from "../components/PhoneFrame";
import {
  ANDROID_SCREEN_LABELS,
  celebrationLineTe,
  findExactOrCloseMatch,
  isCorrectTap,
  isUpdateFlow,
  labelsMatch,
  recoveryLineEn,
  recoveryLineTe,
  resolveTarget,
  screenForStep,
  stuckAnswer,
  voiceLineForStep,
  type AndroidScreen,
  type StuckAnswer,
} from "../lib/guide";

type Props = {
  procedureId: Id<"procedures"> | null;
  onPickProcedure: (id: Id<"procedures">) => void;
  onBack: () => void;
  autoStart?: boolean;
};

type Phase = "idle" | "guiding" | "completing" | "celebrating";

type RecoveryState = {
  key: string;
  expectedLabel: string;
  newLabel: string;
  message: string;
};

type ToastState = {
  id: number;
  tapped: string;
};

type SpeechRecognitionResultLike = { 0?: { transcript?: string } };
type SpeechRecognitionEventLike = {
  results?: ArrayLike<SpeechRecognitionResultLike>;
};
type SpeechRecognitionLike = {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  continuous: boolean;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
};
type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

const QUICK_QUESTIONS = [
  "Where is the button?",
  "I don't see it",
  "I tapped the wrong thing",
];

const CONFETTI_COLORS = [
  "#0f766e",
  "#14b8a6",
  "#d97706",
  "#f59e0b",
  "#be123c",
  "#38bdf8",
  "#a78bfa",
];

const CONFETTI_PIECES = Array.from({ length: 26 }, (_, index) => {
  const a = ((index * 9301 + 49297) % 233280) / 233280;
  const b = ((index * 4177 + 12345) % 1000) / 1000;
  const c = ((index * 7919 + 31337) % 1000) / 1000;
  return {
    left: Math.round(a * 100),
    delay: Math.round(b * 2400),
    duration: 2600 + Math.round(c * 1800),
    size: 6 + Math.round(b * 5),
    height: 10 + Math.round(c * 8),
    color: CONFETTI_COLORS[index % CONFETTI_COLORS.length],
    round: index % 3 === 0,
    sway: (index % 2 === 0 ? 1 : -1) * (10 + (index % 5) * 6),
  };
});

const GUIDE_CSS = `
@keyframes to-confetti-fall {
  0% { transform: translate3d(0, -24px, 0) rotate(0deg); opacity: 0; }
  10% { opacity: 0.9; }
  100% { transform: translate3d(var(--to-sway, 16px), 560px, 0) rotate(560deg); opacity: 0; }
}
@keyframes to-toast-in {
  from { opacity: 0; transform: translateY(14px) scale(0.96); }
  to { opacity: 1; transform: translateY(0) scale(1); }
}
@keyframes to-wave {
  0%, 100% { height: 4px; }
  50% { height: 13px; }
}
@keyframes to-pop {
  0% { transform: scale(0.5) rotate(-10deg); opacity: 0; }
  60% { transform: scale(1.1) rotate(4deg); opacity: 1; }
  100% { transform: scale(1) rotate(0deg); opacity: 1; }
}
.to-toast { animation: to-toast-in 0.28s cubic-bezier(0.22, 1, 0.36, 1) both; }
.to-wave { animation: to-wave 0.7s ease-in-out infinite; }
.to-pop { animation: to-pop 0.6s cubic-bezier(0.22, 1, 0.36, 1) both; }
.to-confetti { animation-name: to-confetti-fall; }
@media (prefers-reduced-motion: reduce) {
  .to-confetti, .to-wave, .to-pop, .to-toast { animation: none !important; }
  .to-confetti { display: none; }
}
`;

function getSpeechRecognition(): SpeechRecognitionCtor | null {
  if (typeof window === "undefined") return null;
  const candidate = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return candidate.SpeechRecognition ?? candidate.webkitSpeechRecognition ?? null;
}

function pickTeluguVoice(
  voices: SpeechSynthesisVoice[],
): SpeechSynthesisVoice | null {
  return (
    voices.find((voice) => /^te([-_]|$)/i.test(voice.lang)) ??
    voices.find((voice) => /telugu/i.test(voice.name)) ??
    voices.find((voice) => /^te/i.test(voice.lang)) ??
    voices.find((voice) => /^hi([-_]|$)/i.test(voice.lang)) ??
    voices.find((voice) => /^en[-_]in/i.test(voice.lang)) ??
    null
  );
}

function formatDuration(totalSeconds: number): string {
  const seconds = Math.max(1, Math.round(totalSeconds));
  if (seconds < 60) return `${seconds}s`;
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  return rest === 0 ? `${minutes}m` : `${minutes}m ${rest}s`;
}

function Confetti() {
  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden"
      aria-hidden="true"
    >
      {CONFETTI_PIECES.map((piece, index) => (
        <span
          key={index}
          className="to-confetti absolute top-0 block"
          style={
            {
              left: `${piece.left}%`,
              width: piece.size,
              height: piece.round ? piece.size : piece.height,
              borderRadius: piece.round ? "9999px" : "2px",
              backgroundColor: piece.color,
              opacity: 0.85,
              animationDelay: `${piece.delay}ms`,
              animationDuration: `${piece.duration}ms`,
              animationIterationCount: "infinite",
              animationTimingFunction: "linear",
              "--to-sway": `${piece.sway}px`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}

function ProgressDots({ total, current }: { total: number; current: number }) {
  return (
    <div
      className="flex items-center gap-1.5"
      aria-label={`Step ${Math.min(current + 1, total)} of ${total}`}
    >
      {Array.from({ length: total }, (_, index) => (
        <span
          key={index}
          className={`h-2 rounded-full transition-all duration-300 ${
            index < current
              ? "w-2 bg-teal"
              : index === current
                ? "w-6 bg-amber"
                : "w-2 bg-line"
          }`}
        />
      ))}
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  tone = "plain",
}: {
  icon: ReactNode;
  label: string;
  value: string;
  tone?: "plain" | "amber";
}) {
  return (
    <div
      className={`rounded-2xl border px-3 py-2.5 ${
        tone === "amber"
          ? "border-amber/25 bg-amber-soft/60"
          : "border-line bg-cream/70"
      }`}
    >
      <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wide text-muted">
        <span className={tone === "amber" ? "text-amber" : "text-teal"}>
          {icon}
        </span>
        {label}
      </div>
      <p className="mt-1 font-display text-xl leading-none text-ink">{value}</p>
    </div>
  );
}

const WRONG_TAP_BY_SCREEN: Partial<Record<AndroidScreen, string>> = {
  home: "Clock",
  settings: "Bluetooth",
  software_update: "Update history",
  system_update: "Update later",
  wifi: "ReddyHome_5G",
  photo_detail: "Delete",
  whatsapp: "Aarav & Ananya",
  whatsapp_chat: "Voice call",
  phonepe: "Mobile recharge",
  phonepe_send: "Suresh",
  phonepe_confirm: "Change",
  chatgpt_home: "Write a poem",
};

function AutoPilot({
  active,
  phase,
  stepIndex,
  busy,
  drifted,
  recoverySettled,
  wrongLabel,
  targetLabel,
  onStart,
  onTap,
  onDone,
}: {
  active: boolean;
  phase: Phase;
  stepIndex: number;
  busy: boolean;
  drifted: boolean;
  recoverySettled: boolean;
  wrongLabel: string | null;
  targetLabel: string;
  onStart: () => void;
  onTap: (label: string) => void;
  onDone: () => void;
}) {
  const onStartRef = useRef(onStart);
  onStartRef.current = onStart;
  const onTapRef = useRef(onTap);
  onTapRef.current = onTap;
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;
  const wrongDoneRef = useRef<Set<number>>(new Set());

  useEffect(() => {
    if (!active) return;
    if (phase === "idle") {
      const id = window.setTimeout(() => onStartRef.current(), 900);
      return () => window.clearTimeout(id);
    }
    if (phase === "celebrating") {
      const id = window.setTimeout(() => onDoneRef.current(), 9000);
      return () => window.clearTimeout(id);
    }
    if (phase !== "guiding" || busy) return;
    if (drifted && !recoverySettled) return;
    const delay = drifted ? 3600 : 2300;
    let second: number | undefined;
    const first = window.setTimeout(() => {
      if (wrongLabel && !wrongDoneRef.current.has(stepIndex)) {
        wrongDoneRef.current.add(stepIndex);
        onTapRef.current(wrongLabel);
        second = window.setTimeout(
          () => onTapRef.current(targetLabel),
          1900,
        );
        return;
      }
      onTapRef.current(targetLabel);
    }, delay);
    return () => {
      window.clearTimeout(first);
      if (second) window.clearTimeout(second);
    };
  }, [
    active,
    phase,
    stepIndex,
    busy,
    drifted,
    recoverySettled,
    wrongLabel,
    targetLabel,
  ]);

  return null;
}

export default function ParentGuide({
  procedureId,
  onPickProcedure,
  onBack,
  autoStart = false,
}: Props) {
  const procedures = useQuery(api.procedures.list, {});
  const members = useQuery(api.members.list, {});
  const start = useMutation(api.sessions.start);
  const advance = useMutation(api.sessions.advance);
  const wrongTap = useMutation(api.sessions.wrongTap);
  const stuck = useMutation(api.sessions.stuck);
  const resetDemo = useMutation(api.seed.resetDemo);
  const recoverStep = useAction(api.integrations.recoverStep);
  const speak = useAction(api.integrations.speak);

  const heroProcedure = useMemo(() => {
    if (!procedures || procedures.length === 0) return undefined;
    return procedures.find((p) => isUpdateFlow(p)) ?? procedures[0];
  }, [procedures]);
  const procedure =
    procedures?.find((p) => p._id === procedureId) ?? heroProcedure;
  const parent = members?.find((m) => m.role === "parent");
  const activeProcedureId = procedure?._id ?? null;

  const [phase, setPhase] = useState<Phase>("idle");
  const [sessionId, setSessionId] = useState<Id<"sessions"> | null>(null);
  const [stepIndex, setStepIndex] = useState(0);
  const [phoneScreen, setPhoneScreen] = useState<AndroidScreen>("home");
  const [recovery, setRecovery] = useState<RecoveryState | null>(null);
  const [recoveries, setRecoveries] = useState<
    Array<{ from: string; to: string }>
  >([]);
  const [wrongTaps, setWrongTaps] = useState(0);
  const [toast, setToast] = useState<ToastState | null>(null);
  const [stuckOpen, setStuckOpen] = useState(false);
  const [question, setQuestion] = useState("");
  const [stuckReply, setStuckReply] = useState<StuckAnswer | null>(null);
  const [stuckBusy, setStuckBusy] = useState(false);
  const [listening, setListening] = useState(false);
  const [micSupported, setMicSupported] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resetArmed, setResetArmed] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [autoPlay, setAutoPlay] = useState(Boolean(autoStart));

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const speechTokenRef = useRef(0);
  const timersRef = useRef<number[]>([]);
  const resetTimerRef = useRef<number | null>(null);
  const startedAtRef = useRef<number>(Date.now());
  const busyRef = useRef(false);
  const activeKeyRef = useRef<string | null>(null);
  const recoveringRef = useRef<string | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  const steps = procedure?.steps ?? [];
  const step = phase === "guiding" ? steps[stepIndex] : undefined;
  const isUpdate = procedure ? isUpdateFlow(procedure) : false;
  const visibleLabels =
    phoneScreen === "generic" && step
      ? [...ANDROID_SCREEN_LABELS.generic, step.targetLabel]
      : ANDROID_SCREEN_LABELS[phoneScreen];
  const resolved = step
    ? resolveTarget(step.targetLabel, visibleLabels, step.fallbackLabels)
    : null;
  const recoveryKey = sessionId && step ? `${sessionId}:${stepIndex}` : null;
  const activeRecovery =
    recovery && recovery.key === recoveryKey ? recovery : null;
  const driftedFromProcedure =
    step && step.status === "drifted" && resolved && !resolved.drifted
      ? step.targetLabel
      : null;
  const recoveredLabel = activeRecovery?.newLabel ?? driftedFromProcedure;
  const targetLabel =
    activeRecovery?.newLabel ?? resolved?.label ?? step?.targetLabel ?? "";
  const voiceTe = step ? voiceLineForStep(step, recoveredLabel) : "";
  const voiceEn = recoveredLabel
    ? recoveryLineEn(recoveredLabel)
    : (step?.voiceLineEn ?? "");
  const banner = activeRecovery
    ? {
        message: activeRecovery.message,
        te: recoveryLineTe(activeRecovery.newLabel),
      }
    : driftedFromProcedure
      ? {
          message: recoveryLineEn(driftedFromProcedure),
          te: recoveryLineTe(driftedFromProcedure),
        }
      : null;
  const driftActive = Boolean(activeRecovery || driftedFromProcedure);
  const highlightLabel = phase === "guiding" && step ? targetLabel : undefined;
  const autoWrongLabel =
    autoPlay && driftActive && step
      ? (WRONG_TAP_BY_SCREEN[phoneScreen] ?? null)
      : null;

  const driftedNotes = useMemo(() => {
    if (!procedure) return [];
    return procedure.steps
      .filter((item) => item.status === "drifted")
      .map((item) => ({
        from:
          item.fallbackLabels.find(
            (label) => !labelsMatch(label, item.targetLabel),
          ) ?? "the old label",
        to: item.targetLabel,
      }));
  }, [procedure]);
  const allRecoveries = recoveries.length > 0 ? recoveries : driftedNotes;

  const stopVoice = useCallback(() => {
    speechTokenRef.current += 1;
    if (audioRef.current) {
      audioRef.current.onended = null;
      audioRef.current.onerror = null;
      audioRef.current.pause();
      audioRef.current = null;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setSpeaking(false);
  }, []);

  const speakWithBrowser = useCallback((text: string, token: number) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      if (token === speechTokenRef.current) setSpeaking(false);
      return;
    }
    const synth = window.speechSynthesis;
    synth.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "te-IN";
    utterance.rate = 0.85;
    utterance.pitch = 1;
    const voice = pickTeluguVoice(synth.getVoices());
    if (voice) utterance.voice = voice;
    const finish = () => {
      if (token === speechTokenRef.current) setSpeaking(false);
    };
    utterance.onend = finish;
    utterance.onerror = finish;
    setSpeaking(true);
    try {
      synth.speak(utterance);
    } catch {
      finish();
    }
  }, []);

  const speakLine = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (!trimmed) return;
      stopVoice();
      const token = speechTokenRef.current;
      setSpeaking(true);
      try {
        const result = await speak({ text: trimmed, language: "telugu" });
        if (token !== speechTokenRef.current) return;
        if (result?.audioUrl) {
          const audio = new Audio(result.audioUrl);
          audioRef.current = audio;
          audio.onended = () => {
            if (token === speechTokenRef.current) {
              audioRef.current = null;
              setSpeaking(false);
            }
          };
          audio.onerror = () => {
            if (token === speechTokenRef.current) {
              audioRef.current = null;
              speakWithBrowser(trimmed, token);
            }
          };
          try {
            await audio.play();
            return;
          } catch {
            if (token === speechTokenRef.current) {
              audioRef.current = null;
              speakWithBrowser(trimmed, token);
            }
            return;
          }
        }
        speakWithBrowser(trimmed, token);
      } catch {
        if (token === speechTokenRef.current) {
          speakWithBrowser(trimmed, token);
        }
      }
    },
    [speak, speakWithBrowser, stopVoice],
  );

  const speakRef = useRef(speakLine);
  speakRef.current = speakLine;

  const clearTimers = useCallback(() => {
    for (const id of timersRef.current) window.clearTimeout(id);
    timersRef.current = [];
  }, []);

  const resetLocalState = useCallback(() => {
    clearTimers();
    stopVoice();
    if (recognitionRef.current) {
      try {
        recognitionRef.current.abort();
      } catch {
        // ignore
      }
      recognitionRef.current = null;
    }
    busyRef.current = false;
    activeKeyRef.current = null;
    recoveringRef.current = null;
    setSessionId(null);
    setStepIndex(0);
    setPhoneScreen("home");
    setPhase("idle");
    setRecovery(null);
    setRecoveries([]);
    setWrongTaps(0);
    setToast(null);
    setStuckOpen(false);
    setQuestion("");
    setStuckReply(null);
    setStuckBusy(false);
    setListening(false);
    setBusy(false);
    setError(null);
    setElapsedSeconds(0);
  }, [clearTimers, stopVoice]);

  useEffect(() => {
    resetLocalState();
  }, [activeProcedureId, resetLocalState]);

  useEffect(() => {
    activeKeyRef.current = recoveryKey;
    return () => {
      if (activeKeyRef.current === recoveryKey) activeKeyRef.current = null;
    };
  }, [recoveryKey]);

  useEffect(() => {
    if (phase !== "guiding" || !sessionId || !step || !recoveryKey) return;
    if (!resolved?.drifted) return;
    if (recovery?.key === recoveryKey) return;
    if (recoveringRef.current === recoveryKey) return;

    recoveringRef.current = recoveryKey;
    const key = recoveryKey;
    const expectedLabel = step.targetLabel;
    const visible =
      phoneScreen === "generic"
        ? [...ANDROID_SCREEN_LABELS.generic, step.targetLabel]
        : ANDROID_SCREEN_LABELS[phoneScreen];
    const fallbackLabel = resolved.label;
    const stepIdx = stepIndex;

    // Recover instantly in the UI, then let the recovery agent persist it.
    setRecovery({
      key,
      expectedLabel,
      newLabel: fallbackLabel,
      message: recoveryLineEn(fallbackLabel),
    });
    setRecoveries((list) =>
      list.some((item) => item.from === expectedLabel && item.to === fallbackLabel)
        ? list
        : [...list, { from: expectedLabel, to: fallbackLabel }],
    );
    void speakRef.current(recoveryLineTe(fallbackLabel));

    void (async () => {
      try {
        const result = await recoverStep({
          sessionId,
          stepIndex: stepIdx,
          expectedLabel,
          visibleLabels: visible,
        });
        if (activeKeyRef.current !== key) return;
        const newLabel = result?.newLabel
          ? (findExactOrCloseMatch(result.newLabel, visible) ?? result.newLabel)
          : fallbackLabel;
        if (newLabel === fallbackLabel) {
          if (result?.message) {
            setRecovery((current) =>
              current && current.key === key
                ? { ...current, message: result.message }
                : current,
            );
          }
          return;
        }
        setRecovery({
          key,
          expectedLabel,
          newLabel,
          message: result?.message ?? recoveryLineEn(newLabel),
        });
        setRecoveries((list) => {
          const withoutOld = list.filter(
            (item) => !(item.from === expectedLabel && item.to === fallbackLabel),
          );
          return withoutOld.some(
            (item) => item.from === expectedLabel && item.to === newLabel,
          )
            ? withoutOld
            : [...withoutOld, { from: expectedLabel, to: newLabel }];
        });
        void speakRef.current(recoveryLineTe(newLabel));
      } catch {
        // The optimistic recovery already updated the guide.
      }
    })();
  }, [
    phase,
    sessionId,
    step,
    stepIndex,
    recoveryKey,
    resolved,
    recovery,
    phoneScreen,
    recoverStep,
  ]);

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 3600);
    return () => window.clearTimeout(id);
  }, [toast]);

  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    const synth = window.speechSynthesis;
    const warm = () => {
      synth.getVoices();
    };
    warm();
    synth.addEventListener?.("voiceschanged", warm);
    return () => {
      synth.removeEventListener?.("voiceschanged", warm);
      synth.cancel();
    };
  }, []);

  useEffect(() => {
    setMicSupported(Boolean(getSpeechRecognition()));
  }, []);

  useEffect(() => {
    return () => {
      speechTokenRef.current += 1;
      for (const id of timersRef.current) window.clearTimeout(id);
      if (resetTimerRef.current) window.clearTimeout(resetTimerRef.current);
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
      try {
        recognitionRef.current?.abort();
      } catch {
        // ignore
      }
    };
  }, []);

  if (!procedures || !procedure || !parent) {
    return (
      <div className="mx-auto max-w-6xl space-y-5">
        <div className="h-8 w-40 animate-pulse rounded-full bg-paper" />
        <div className="h-24 animate-pulse rounded-3xl bg-paper" />
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="h-96 animate-pulse rounded-3xl bg-paper" />
          <div className="mx-auto h-[590px] w-full max-w-[320px] animate-pulse rounded-[2.6rem] bg-paper" />
        </div>
      </div>
    );
  }

  const begin = async () => {
    if (!procedure || !parent || busyRef.current) return;
    if (procedure.steps.length === 0) {
      setError("This guide has no steps yet. Teach it once first.");
      return;
    }
    busyRef.current = true;
    setBusy(true);
    setError(null);
    setToast(null);
    setRecovery(null);
    setRecoveries([]);
    setWrongTaps(0);
    setStuckOpen(false);
    setStuckReply(null);
    setQuestion("");
    try {
      const id = await start({
        procedureId: procedure._id,
        parentId: parent._id,
      });
      const firstStep = procedure.steps[0];
      const firstScreen = screenForStep(firstStep);
      setSessionId(id);
      setStepIndex(0);
      setPhoneScreen(firstScreen);
      setPhase("guiding");
      startedAtRef.current = Date.now();
      const firstResolved = resolveTarget(
        firstStep.targetLabel,
        ANDROID_SCREEN_LABELS[firstScreen],
        firstStep.fallbackLabels,
      );
      if (!firstResolved.drifted) {
        void speakRef.current(
          voiceLineForStep(
            firstStep,
            firstStep.status === "drifted" ? firstStep.targetLabel : null,
          ),
        );
      }
    } catch {
      setError("Couldn't start the guide. Check your connection and try again.");
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  };

  const handleCorrectTap = async () => {
    if (!procedure || !sessionId || !step || busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    setToast(null);
    setStuckOpen(false);
    setStuckReply(null);
    setQuestion("");
    setError(null);
    try {
      await advance({ sessionId, stepIndex });
    } catch {
      setError("Couldn't save that tap. Please try again.");
      busyRef.current = false;
      setBusy(false);
      return;
    }

    const nextIndex = stepIndex + 1;
    setRecovery(null);
    setStepIndex(nextIndex);

    if (nextIndex >= procedure.steps.length) {
      busyRef.current = false;
      setBusy(false);
      setPhase("completing");
      const reduced =
        typeof window !== "undefined" &&
        window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
      const delay = isUpdate ? (reduced ? 600 : 2300) : 450;
      if (isUpdate) setPhoneScreen("downloading");
      const timer = window.setTimeout(() => {
        if (isUpdate) setPhoneScreen("done");
        setElapsedSeconds(
          Math.max(1, Math.round((Date.now() - startedAtRef.current) / 1000)),
        );
        setPhase("celebrating");
      }, delay);
      timersRef.current.push(timer);
      return;
    }

    const nextStep = procedure.steps[nextIndex];
    const nextScreen = screenForStep(nextStep);
    setPhoneScreen(nextScreen);
    busyRef.current = false;
    setBusy(false);
    const nextResolved = resolveTarget(
      nextStep.targetLabel,
      ANDROID_SCREEN_LABELS[nextScreen],
      nextStep.fallbackLabels,
    );
    if (!nextResolved.drifted) {
      void speakRef.current(
        voiceLineForStep(
          nextStep,
          nextStep.status === "drifted" ? nextStep.targetLabel : null,
        ),
      );
    }
  };

  const handleTap = (tapped: string) => {
    if (phase !== "guiding" || !sessionId || !step || busyRef.current) return;
    if (isCorrectTap(tapped, step, targetLabel)) {
      void handleCorrectTap();
      return;
    }
    setWrongTaps((count) => count + 1);
    setToast({ id: Date.now(), tapped });
    void wrongTap({ sessionId, stepIndex, tapped }).catch(() => undefined);
    void speakRef.current(voiceTe);
  };

  const replayVoice = () => {
    if (!step) return;
    void speakRef.current(voiceTe);
  };

  const toggleStuck = () => {
    if (stuckOpen) {
      setStuckOpen(false);
      setStuckReply(null);
      setQuestion("");
      if (listening) {
        try {
          recognitionRef.current?.stop();
        } catch {
          // ignore
        }
        setListening(false);
      }
    } else {
      setStuckOpen(true);
    }
  };

  const submitStuck = async (raw: string) => {
    const q = raw.trim();
    if (!q || !sessionId || !step || stuckBusy) return;
    setStuckBusy(true);
    setQuestion(q);
    try {
      await stuck({ sessionId, stepIndex, question: q });
    } catch {
      // The answer is still useful even if logging the question fails.
    }
    const reply = stuckAnswer(step, q, targetLabel);
    setStuckReply(reply);
    setStuckBusy(false);
    void speakRef.current(reply.te);
  };

  const toggleMic = () => {
    if (listening) {
      try {
        recognitionRef.current?.stop();
      } catch {
        // ignore
      }
      setListening(false);
      return;
    }
    const Ctor = getSpeechRecognition();
    if (!Ctor) return;
    try {
      const recognition = new Ctor();
      recognition.lang = "te-IN";
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;
      recognition.continuous = false;
      recognition.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript ?? "";
        if (transcript) setQuestion(transcript);
      };
      recognition.onerror = () => setListening(false);
      recognition.onend = () => {
        setListening(false);
        recognitionRef.current = null;
      };
      recognitionRef.current = recognition;
      recognition.start();
      setListening(true);
    } catch {
      setListening(false);
    }
  };

  const handleResetClick = async () => {
    if (!resetArmed) {
      setResetArmed(true);
      if (resetTimerRef.current) window.clearTimeout(resetTimerRef.current);
      resetTimerRef.current = window.setTimeout(
        () => setResetArmed(false),
        3200,
      );
      return;
    }
    setResetArmed(false);
    if (resetTimerRef.current) window.clearTimeout(resetTimerRef.current);
    resetLocalState();
    try {
      await resetDemo({});
    } catch {
      setError("Couldn't reset the demo. Please try again.");
    }
  };

  const pickProcedure = (id: Id<"procedures">) => {
    if (id === procedure._id) return;
    setAutoPlay(false);
    resetLocalState();
    onPickProcedure(id);
  };

  const phoneCaption =
    phase === "idle"
      ? `This is ${parent.name}'s phone. Start the guide when you're ready.`
      : phase === "guiding"
        ? speaking
          ? "Speaking in Telugu…"
          : `Tap the glowing button on ${parent.name}'s phone.`
        : phase === "completing"
          ? isUpdate
            ? `Installing the update on ${parent.name}'s phone…`
            : "Saving the win…"
          : isUpdate
            ? `${parent.name}'s phone is up to date.`
            : `All done on ${parent.name}'s phone.`;

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <style dangerouslySetInnerHTML={{ __html: GUIDE_CSS }} />
      <AutoPilot
        active={autoPlay}
        phase={phase}
        stepIndex={stepIndex}
        busy={busy}
        drifted={driftActive}
        recoverySettled={Boolean(activeRecovery || driftedFromProcedure)}
        wrongLabel={autoWrongLabel}
        targetLabel={targetLabel}
        onStart={() => void begin()}
        onTap={handleTap}
        onDone={() => setAutoPlay(false)}
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm text-muted transition hover:text-ink"
        >
          <ArrowLeft className="h-4 w-4" /> Back to family
        </button>
        <button
          type="button"
          onClick={() => void handleResetClick()}
          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition ${
            resetArmed
              ? "border-rose/40 bg-rose-soft text-rose"
              : "border-line bg-paper text-muted hover:border-rose/30 hover:text-ink"
          }`}
        >
          <RotateCcw className="h-3.5 w-3.5" />
          {resetArmed ? "Tap again to reset demo" : "Reset demo"}
        </button>
      </div>

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <span className="relative grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-amber text-xl font-semibold text-white shadow-sm">
            {parent.name.slice(0, 1)}
            <span className="absolute -bottom-1 -right-1 grid h-6 w-6 place-items-center rounded-full border-2 border-cream bg-teal text-white">
              <Volume2 className="h-3 w-3" />
            </span>
          </span>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-amber">
              {parent.name}&apos;s phone · {parent.device} · {parent.language}
            </p>
            <h1 className="mt-0.5 font-display text-3xl leading-tight sm:text-4xl">
              {procedure.title}
            </h1>
            <p className="mt-0.5 text-xs text-muted">
              {parent.os} · {procedure.steps.length} steps · voice guide in{" "}
              {parent.language}
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {procedures.map((item) => {
          const active = item._id === procedure._id;
          return (
            <button
              key={item._id}
              type="button"
              onClick={() => pickProcedure(item._id)}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                active
                  ? "bg-ink text-cream shadow-sm"
                  : "border border-line bg-paper text-muted hover:border-teal/40 hover:text-ink"
              }`}
            >
              {active && (
                <span className="h-1.5 w-1.5 rounded-full bg-teal-soft" />
              )}
              {item.title}
              <span className={active ? "text-cream/55" : "text-muted/60"}>
                {item.steps.length}
              </span>
            </button>
          );
        })}
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-2xl border border-rose/30 bg-rose-soft px-4 py-3 text-sm text-rose"
        >
          {error}
        </p>
      )}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start lg:gap-8">
        <div className="space-y-4">
          {phase === "idle" && (
            <section className="fade-up rounded-3xl border border-line bg-paper p-6 shadow-sm sm:p-7">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-amber-soft px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-amber">
                  Ready when you are
                </span>
                <span className="rounded-full bg-teal-soft px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-teal">
                  తెలుగు voice
                </span>
                <span className="rounded-full bg-cream px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-muted">
                  {procedure.steps.length} steps · ~2 min
                </span>
              </div>
              <h2 className="mt-4 font-display text-3xl leading-tight sm:text-4xl">
                {parent.name}, let&apos;s do this together.
              </h2>
              <p className="mt-2 max-w-xl text-muted">{procedure.description}</p>
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => void begin()}
                  disabled={busy}
                  className="inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3 text-sm font-semibold text-cream shadow-sm transition hover:bg-ink/90 disabled:opacity-60"
                >
                  {busy ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <PlayCircle className="h-4 w-4" />
                  )}
                  {busy ? "Opening the guide…" : "Start the guide"}
                </button>
                <button
                  type="button"
                  onClick={() => setAutoPlay(true)}
                  disabled={busy || autoPlay}
                  className="inline-flex items-center gap-2 rounded-full border border-teal/30 bg-teal-soft/60 px-5 py-3 text-sm font-semibold text-teal transition hover:bg-teal hover:text-white disabled:opacity-60"
                >
                  <Sparkles className="h-4 w-4" />
                  {autoPlay ? "Starting demo…" : "Watch Amma do it"}
                </button>
                <span className="text-xs text-muted">
                  Opens on {parent.name}&apos;s phone · voice on
                </span>
              </div>
              <p className="mt-2.5 text-xs leading-relaxed text-muted">
                <span className="font-medium text-ink/80">
                  Watch Amma do it
                </span>{" "}
                plays the whole guide for you — including a wrong tap, a
                renamed button, and the Telugu recovery line.
              </p>
              <ul className="mt-5 space-y-2.5 text-sm">
                <li className="flex items-start gap-2.5">
                  <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-teal-soft text-teal">
                    <Volume2 className="h-3.5 w-3.5" />
                  </span>
                  <span>
                    <span className="font-medium">
                      Every step is read aloud in Telugu.
                    </span>{" "}
                    <span className="text-muted">
                      {parent.name} listens, then taps.
                    </span>
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-amber-soft text-amber">
                    <MousePointer2 className="h-3.5 w-3.5" />
                  </span>
                  <span>
                    <span className="font-medium">
                      The right button glows teal.
                    </span>{" "}
                    <span className="text-muted">
                      A wrong tap gets a gentle nudge, never a scolding.
                    </span>
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-teal-soft text-teal">
                    <Sparkles className="h-3.5 w-3.5" />
                  </span>
                  <span>
                    <span className="font-medium">
                      If a button has moved or been renamed, the guide finds it.
                    </span>{" "}
                    <span className="text-muted">
                      It updates itself and tells {parent.name} in Telugu.
                    </span>
                  </span>
                </li>
              </ul>
              <div className="mt-5 hidden flex-wrap items-center gap-1.5 text-[11px] text-muted sm:flex">
                {procedure.steps.map((item, index) => (
                  <span
                    key={item.id}
                    className="inline-flex items-center gap-1.5"
                  >
                    {index > 0 && <ChevronRight className="h-3 w-3" />}
                    <span className="rounded-full bg-cream px-2 py-0.5">
                      {index + 1}. {item.title}
                    </span>
                  </span>
                ))}
              </div>
            </section>
          )}

          {phase === "guiding" && step && (
            <section className="fade-up rounded-3xl border border-line bg-paper p-5 shadow-sm sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold uppercase tracking-[0.18em] text-teal">
                    Step {stepIndex + 1} of {procedure.steps.length}
                  </span>
                  {driftActive && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-soft px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber">
                      <Sparkles className="h-2.5 w-2.5" /> UI changed
                    </span>
                  )}
                  {autoPlay && (
                    <button
                      type="button"
                      onClick={() => setAutoPlay(false)}
                      className="inline-flex items-center gap-1 rounded-full bg-ink px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-cream transition hover:bg-ink/85"
                    >
                      <span className="relative flex h-1.5 w-1.5">
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-teal opacity-70" />
                        <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-teal" />
                      </span>
                      Demo playing · Stop
                    </button>
                  )}
                </div>
                <ProgressDots
                  total={procedure.steps.length}
                  current={stepIndex}
                />
              </div>

              <h2 className="mt-3 font-display text-2xl leading-tight sm:text-3xl">
                {step.title}
              </h2>
              <p className="mt-1 text-sm text-muted">
                {step.targetDescription}
              </p>

              <div className="mt-4 rounded-2xl border border-teal/15 bg-teal-soft/35 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-teal">
                    <Volume2 className="h-3.5 w-3.5" /> తెలుగులో
                    {speaking && (
                      <span
                        className="ml-1 inline-flex items-end gap-0.5"
                        aria-label="Speaking"
                      >
                        {[0, 1, 2].map((bar) => (
                          <span
                            key={bar}
                            className="to-wave w-0.5 rounded-full bg-teal"
                            style={{ animationDelay: `${bar * 140}ms` }}
                          />
                        ))}
                      </span>
                    )}
                  </span>
                  <button
                    type="button"
                    onClick={replayVoice}
                    className="inline-flex items-center gap-1.5 rounded-full border border-teal/20 bg-paper px-3 py-1.5 text-xs font-medium text-teal transition hover:bg-teal hover:text-white"
                  >
                    <Volume2 className="h-3.5 w-3.5" /> Replay voice
                  </button>
                </div>
                <p
                  className="mt-2.5 text-lg font-medium leading-snug text-ink"
                  lang="te"
                >
                  {voiceTe}
                </p>
                <p className="mt-1.5 text-xs text-muted">{voiceEn}</p>
              </div>

              {banner && (
                <div
                  role="status"
                  className="fade-up mt-4 flex items-start gap-3 rounded-2xl border border-amber/25 bg-amber-soft/70 p-4"
                >
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-amber text-white">
                    <Sparkles className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-ink">
                      {banner.message}
                    </p>
                    <p className="mt-0.5 text-xs text-ink/70" lang="te">
                      {banner.te}
                    </p>
                    <p className="mt-1.5 text-[11px] text-muted">
                      Guide updated automatically — no need to call for help.
                    </p>
                  </div>
                </div>
              )}

              <div className="mt-5 flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={toggleStuck}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-medium transition ${
                    stuckOpen
                      ? "border-amber/50 bg-amber-soft text-ink"
                      : "border-line bg-cream text-ink hover:border-amber/50"
                  }`}
                >
                  <CircleHelp className="h-4 w-4 text-amber" /> I&apos;m stuck
                </button>
                <span className="text-xs text-muted">
                  Tap the glowing button on {parent.name}&apos;s phone.
                </span>
              </div>

              {stuckOpen && (
                <div className="fade-up mt-4 rounded-2xl border border-line bg-cream/70 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-ink">
                        What&apos;s confusing, {parent.name}?
                      </p>
                      <p className="text-xs text-muted">
                        Ask in Telugu or English — the answer appears right
                        here.
                      </p>
                    </div>
                    <button
                      type="button"
                      aria-label="Close"
                      onClick={toggleStuck}
                      className="rounded-full p-1 text-muted transition hover:bg-line/50 hover:text-ink"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {QUICK_QUESTIONS.map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => void submitStuck(q)}
                        disabled={stuckBusy}
                        className="rounded-full border border-line bg-paper px-3 py-1.5 text-[11px] font-medium text-ink transition hover:border-teal/50 disabled:opacity-50"
                      >
                        {q}
                      </button>
                    ))}
                  </div>

                  <form
                    onSubmit={(event) => {
                      event.preventDefault();
                      void submitStuck(question);
                    }}
                    className="mt-3 flex items-center gap-2"
                  >
                    <div className="relative min-w-0 flex-1">
                      <input
                        value={question}
                        onChange={(event) => setQuestion(event.target.value)}
                        placeholder="Type, or tap the mic and ask…"
                        aria-label="Your question"
                        className="w-full rounded-full border border-line bg-paper py-2 pl-3.5 pr-10 text-sm outline-none transition focus:border-teal"
                      />
                      {micSupported && (
                        <button
                          type="button"
                          aria-label={
                            listening
                              ? "Stop listening"
                              : "Ask with your voice"
                          }
                          onClick={toggleMic}
                          className={`absolute right-1.5 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-full transition ${
                            listening
                              ? "animate-pulse bg-rose text-white"
                              : "bg-cream text-muted hover:text-ink"
                          }`}
                        >
                          <Mic className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                    <button
                      type="submit"
                      disabled={stuckBusy || !question.trim()}
                      aria-label="Send question"
                      className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-ink text-cream transition disabled:opacity-40"
                    >
                      {stuckBusy ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Send className="h-4 w-4" />
                      )}
                    </button>
                  </form>

                  {listening && (
                    <p className="mt-2 text-[11px] font-medium text-rose">
                      Listening… speak in Telugu or English.
                    </p>
                  )}

                  {stuckReply && (
                    <div className="fade-up mt-3 rounded-2xl border border-teal/20 bg-paper p-3.5">
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-teal">
                        Here&apos;s what helps
                      </p>
                      <p
                        className="mt-1.5 text-sm font-medium leading-snug text-ink"
                        lang="te"
                      >
                        {stuckReply.te}
                      </p>
                      <p className="mt-1 text-xs text-muted">
                        {stuckReply.en}
                      </p>
                      <div className="mt-2.5 flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => void speakRef.current(stuckReply.te)}
                          className="inline-flex items-center gap-1.5 rounded-full bg-teal px-3 py-1.5 text-[11px] font-medium text-white transition hover:bg-teal/90"
                        >
                          <Volume2 className="h-3 w-3" /> Hear it again
                        </button>
                        <button
                          type="button"
                          onClick={toggleStuck}
                          className="rounded-full border border-line px-3 py-1.5 text-[11px] font-medium text-ink transition hover:border-teal/40"
                        >
                          Got it
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </section>
          )}

          {phase === "completing" && (
            <section className="fade-up rounded-3xl border border-line bg-paper p-6 shadow-sm sm:p-8">
              <div className="flex items-center gap-3">
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-teal-soft text-teal">
                  <Loader2 className="h-5 w-5 animate-spin" />
                </span>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-teal">
                    Almost there
                  </p>
                  <h2 className="font-display text-2xl sm:text-3xl">
                    {isUpdate ? "Installing the update…" : "Finishing up…"}
                  </h2>
                </div>
              </div>
              <p className="mt-3 text-sm text-muted">
                {isUpdate
                  ? `${parent.name} tapped Download and install. Her phone is installing One UI 7.0 — give it a moment.`
                  : `${parent.name} finished the last step. Saving the win…`}
              </p>
            </section>
          )}

          {phase === "celebrating" && (
            <section className="relative overflow-hidden rounded-3xl border border-teal/20 bg-paper p-6 shadow-sm sm:p-8">
              <Confetti />
              <div className="relative">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-teal-soft px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-teal">
                    Done · {procedure.steps.length}/{procedure.steps.length}{" "}
                    steps
                  </span>
                  {allRecoveries.length > 0 && (
                    <span className="rounded-full bg-amber-soft px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-amber">
                      {allRecoveries.length} UI change
                      {allRecoveries.length > 1 ? "s" : ""} recovered
                    </span>
                  )}
                </div>

                <div className="mt-4 flex items-center gap-3.5">
                  <span className="to-pop grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-amber-soft text-3xl">
                    🎉
                  </span>
                  <div>
                    <h2 className="font-display text-3xl leading-tight sm:text-4xl">
                      {parent.name} did it 🎉
                    </h2>
                    <p className="mt-1 text-sm text-muted">
                      She finished “{procedure.title}” on her own — no phone
                      call needed.
                    </p>
                  </div>
                </div>
                <p className="mt-3 text-sm font-medium text-teal" lang="te">
                  {celebrationLineTe(parent.name)}
                </p>

                <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  <StatCard
                    icon={<ListChecks className="h-4 w-4" />}
                    label="Steps"
                    value={`${procedure.steps.length}/${procedure.steps.length}`}
                  />
                  <StatCard
                    icon={<Sparkles className="h-4 w-4" />}
                    label="Recovered"
                    value={
                      allRecoveries.length === 0
                        ? "None"
                        : String(allRecoveries.length)
                    }
                    tone={allRecoveries.length > 0 ? "amber" : "plain"}
                  />
                  <StatCard
                    icon={<MousePointer2 className="h-4 w-4" />}
                    label="Gentle nudges"
                    value={wrongTaps === 0 ? "None" : String(wrongTaps)}
                  />
                  <StatCard
                    icon={<Timer className="h-4 w-4" />}
                    label="Time"
                    value={formatDuration(elapsedSeconds)}
                  />
                </div>

                {allRecoveries.length > 0 && (
                  <div className="mt-3 rounded-2xl border border-amber/25 bg-amber-soft/60 px-4 py-3 text-xs text-ink">
                    <span className="font-semibold">
                      Recovered automatically:
                    </span>{" "}
                    {allRecoveries.map((item, index) => (
                      <span key={`${item.from}-${item.to}`}>
                        {index > 0 && ", "}“{item.from}” is now “{item.to}”
                      </span>
                    ))}
                    . The guide remembers it for next time.
                  </div>
                )}

                <div className="mt-6 flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={onBack}
                    className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-cream transition hover:bg-ink/90"
                  >
                    <ArrowLeft className="h-4 w-4" /> Back to family
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      resetLocalState();
                      setAutoPlay(true);
                    }}
                    className="inline-flex items-center gap-2 rounded-full border border-line bg-cream px-5 py-2.5 text-sm font-medium text-ink transition hover:border-teal/40"
                  >
                    <RotateCcw className="h-4 w-4" /> Watch again
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleResetClick()}
                    className={`inline-flex items-center gap-2 rounded-full border px-5 py-2.5 text-sm font-medium transition ${
                      resetArmed
                        ? "border-rose/40 bg-rose-soft text-rose"
                        : "border-line bg-cream text-muted hover:text-ink"
                    }`}
                  >
                    <RefreshCw className="h-4 w-4" />{" "}
                    {resetArmed ? "Tap again to reset demo" : "Reset demo"}
                  </button>
                </div>
              </div>
            </section>
          )}
        </div>

        <div className="lg:sticky lg:top-24">
          <PhoneFrame label={`${parent.name}'s ${parent.device}`}>
            <AndroidSettings
              screen={phoneScreen}
              onTap={handleTap}
              highlight={highlightLabel}
              drift={driftActive}
              appName={procedure.title}
              disabled={phase !== "guiding" || busy}
              completed={
                !isUpdate && (phase === "completing" || phase === "celebrating")
              }
            />
          </PhoneFrame>
          <p
            className="mx-auto mt-3 max-w-[320px] text-center text-xs text-muted"
            aria-live="polite"
          >
            {phoneCaption}
          </p>
        </div>
      </div>

      {toast && (
        <div className="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center px-4">
          <div
            role="status"
            aria-live="polite"
            className="to-toast flex w-full max-w-sm items-center gap-3 rounded-2xl border border-amber/30 bg-paper px-4 py-3 shadow-xl"
          >
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-amber-soft text-amber">
              <Lightbulb className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-ink">
                Almost — try the highlighted button
              </p>
              <p className="truncate text-xs text-muted">
                You tapped “{toast.tapped}”. Look for the teal ring.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
