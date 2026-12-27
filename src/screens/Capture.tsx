import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
} from "react";
import { useAction, useQuery } from "convex/react";
import {
  AlertCircle,
  ArrowLeft,
  AudioLines,
  Check,
  CheckCircle2,
  ChevronRight,
  Circle,
  FileAudio,
  ListChecks,
  Loader2,
  Mic,
  MicOff,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Square,
  Trash2,
  Upload,
  Wand2,
  X,
} from "lucide-react";
import { api } from "../../convex/_generated/api";
import type { Id } from "../../convex/_generated/dataModel";
import IPhoneSettings from "../components/IPhoneSettings";
import PhoneFrame from "../components/PhoneFrame";
import {
  SIM_BACK,
  SIM_HOME,
  getSimScreen,
  simEntryFor,
  type SimAction,
  type SimChatMessage,
  type SimImageState,
  type SimInput,
} from "../lib/simulator";
import {
  DEMO_STEPS,
  DEMO_TITLE,
  DEMO_TRANSCRIPT,
  MAX_INLINE_AUDIO_BYTES,
  buildDefaultDescription,
  capturedStepFor,
  describeTranscription,
  extractSpeechResult,
  formatElapsed,
  formatFileSize,
  getSpeechRecognitionCtor,
  mergeTranscript,
  nextDemoStep,
  nextScreenFor,
  normalizeTranscript,
  readFileAsDataUrl,
  screenLabel,
  speechErrorMessage,
  transcriptFromSteps,
  type CapturedStep,
  type IPhoneScreen,
  type SpeechRecognitionLike,
} from "../lib/capture";

type Props = {
  onDone: (id: Id<"procedures">) => void;
  onCancel: () => void;
};

type Phase = "idle" | "recording" | "complete";

type AudioFileInfo = {
  name: string;
  size: number;
  file: File;
};

const BUILD_STAGES = [
  "Reading your narration…",
  "Matching taps to steps…",
  "Writing Telugu voice lines…",
  "Verifying on the iPhone simulator…",
];

export default function Capture({ onDone, onCancel }: Props) {
  const members = useQuery(api.members.list, {});
  const generateGuide = useAction(api.procedures.generateGuide);
  const transcribe = useAction(api.integrations.transcribe);
  const simChatAction = useAction(api.simulator.chat);
  const simImageAction = useAction(api.simulator.generateImage);

  const kid = members?.find((m) => m.role === "kid");
  const parent = members?.find((m) => m.role === "parent");
  const familyId = members?.[0]?.familyId;
  const familyReady = Boolean(kid && familyId);
  const defaultDescription = buildDefaultDescription(
    parent?.name,
    parent?.device,
  );

  const [phase, setPhase] = useState<Phase>("idle");
  const [screen, setScreen] = useState<IPhoneScreen>("home");
  const [appName, setAppName] = useState("App");
  const [simScreenId, setSimScreenId] = useState<string | null>(null);
  const [simStack, setSimStack] = useState<string[]>([]);
  const [simInput, setSimInput] = useState("");
  const [simQuery, setSimQuery] = useState("");
  const [simFlags, setSimFlags] = useState<Record<string, boolean>>({});
  const [simReturn, setSimReturn] = useState<IPhoneScreen>("home");
  const [simChat, setSimChat] = useState<SimChatMessage[]>([]);
  const [simTyping, setSimTyping] = useState(false);
  const [simImage, setSimImage] = useState<SimImageState>({ status: "idle" });
  const simRequestRef = useRef(0);
  const [steps, setSteps] = useState<CapturedStep[]>([]);
  const [elapsed, setElapsed] = useState(0);
  const [nudge, setNudge] = useState<string | null>(null);

  const [title, setTitle] = useState(DEMO_TITLE);
  const [description, setDescription] = useState("");
  const [descriptionTouched, setDescriptionTouched] = useState(false);
  const [transcript, setTranscript] = useState("");

  const [speechSupported, setSpeechSupported] = useState(
    () => getSpeechRecognitionCtor() !== null,
  );
  const [listening, setListening] = useState(false);
  const [interim, setInterim] = useState("");
  const [speechError, setSpeechError] = useState<string | null>(null);
  const [narrationNote, setNarrationNote] = useState<string | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  const [audioFile, setAudioFile] = useState<AudioFileInfo | null>(null);
  const [audioUrl, setAudioUrl] = useState("");
  const [transcribing, setTranscribing] = useState(false);
  const [transcribeNote, setTranscribeNote] = useState<string | null>(null);
  const [transcribeError, setTranscribeError] = useState<string | null>(null);

  const [busy, setBusy] = useState(false);
  const [buildStage, setBuildStage] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!descriptionTouched) setDescription(defaultDescription);
  }, [defaultDescription, descriptionTouched]);

  useEffect(() => {
    if (phase !== "recording") return;
    const startedAt = Date.now();
    setElapsed(0);
    const id = window.setInterval(() => {
      setElapsed(Math.floor((Date.now() - startedAt) / 1000));
    }, 250);
    return () => window.clearInterval(id);
  }, [phase]);

  useEffect(() => {
    if (!nudge) return;
    const timeout = window.setTimeout(() => setNudge(null), 3500);
    return () => window.clearTimeout(timeout);
  }, [nudge]);

  useEffect(() => {
    if (!busy) {
      setBuildStage(0);
      return;
    }
    const id = window.setInterval(() => {
      setBuildStage((stage) => Math.min(stage + 1, BUILD_STAGES.length - 1));
    }, 900);
    return () => window.clearInterval(id);
  }, [busy]);

  useEffect(() => {
    return () => {
      recognitionRef.current?.abort();
      recognitionRef.current = null;
    };
  }, []);

  const stopListening = useCallback(() => {
    const recognition = recognitionRef.current;
    recognitionRef.current = null;
    if (recognition) {
      try {
        recognition.stop();
      } catch {
        // Recognition may already be stopped.
      }
    }
    setListening(false);
    setInterim("");
  }, []);

  const startListening = () => {
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      setSpeechSupported(false);
      setSpeechError(
        "Live narration isn't supported in this browser — use demo narration or type below.",
      );
      return;
    }
    if (recognitionRef.current) return;
    setSpeechError(null);
    setNarrationNote(null);
    try {
      const recognition = new Ctor();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = "en-IN";
      recognition.onresult = (event) => {
        const { finalText, interimText } = extractSpeechResult(event);
        if (finalText) {
          setTranscript((prev) => mergeTranscript(prev, finalText));
        }
        setInterim(interimText);
      };
      recognition.onerror = (event) => {
        const message = speechErrorMessage(event.error);
        if (message) setSpeechError(message);
        setListening(false);
        setInterim("");
        recognitionRef.current = null;
      };
      recognition.onend = () => {
        setListening(false);
        setInterim("");
        recognitionRef.current = null;
      };
      recognitionRef.current = recognition;
      recognition.start();
      setListening(true);
    } catch {
      recognitionRef.current = null;
      setListening(false);
      setSpeechError(
        "Couldn't start the microphone. Use demo narration or type below.",
      );
    }
  };

  const resetSim = () => {
    simRequestRef.current += 1;
    setSimScreenId(null);
    setSimStack([]);
    setSimInput("");
    setSimQuery("");
    setSimFlags({});
    setSimReturn("home");
    setSimChat([]);
    setSimTyping(false);
    setSimImage({ status: "idle" });
  };

  const startRecording = () => {
    if (busy) return;
    setSteps([]);
    setScreen("home");
    setAppName("App");
    resetSim();
    setElapsed(0);
    setNudge(null);
    setPhase("recording");
  };

  const stopRecording = () => {
    setPhase("complete");
    setNudge(null);
  };

  const fillDemoCapture = () => {
    if (busy) return;
    setSteps(DEMO_STEPS.map((step) => ({ ...step })));
    setScreen("downloading");
    setAppName("App");
    resetSim();
    setPhase("complete");
    setElapsed(12);
    setNudge(null);
  };

  const handleTap = (label: string) => {
    if (busy) return;
    const next = nextScreenFor(screen, label);
    if (!next) return;
    if (next === "app" && (screen === "home" || screen === "settings")) {
      setAppName(label);
      const entry = simEntryFor(screen, label);
      if (entry) {
        simRequestRef.current += 1;
        setSimScreenId(entry);
        setSimStack([]);
        setSimInput("");
        setSimQuery("");
        setSimFlags({});
        setSimReturn(screen);
        setSimChat([]);
        setSimTyping(false);
        setSimImage({ status: "idle" });
      }
    }
    if (phase === "recording") {
      const step = capturedStepFor(screen, label);
      if (step) setSteps((prev) => [...prev, step]);
      setScreen(next);
      setNudge(null);
      if (next === "downloading") setPhase("complete");
      return;
    }
    setScreen(next);
    setNudge(
      phase === "idle"
        ? "Those taps weren't recorded — press Start recording to capture them."
        : "Press Record again to capture more steps.",
    );
  };

  const recordSimStep = (label: string, note: string) => {
    if (phase !== "recording" || !simScreenId) return;
    setSteps((prev) => [...prev, { label, screen: simScreenId, note }]);
  };

  const simNavigate = (next: string) => {
    if (next === SIM_HOME) {
      resetSim();
      setScreen("home");
      return;
    }
    if (next === SIM_BACK) {
      resetSim();
      setScreen(simReturn);
      return;
    }
    setSimStack((stack) => (simScreenId ? [...stack, simScreenId] : stack));
    setSimScreenId(next);
    setSimInput("");
    setSimQuery("");
  };

  const runSimChat = async (text: string, label: string, note: string) => {
    const message = text.trim();
    if (!message) return;
    recordSimStep(label, note);
    const history = simChat.map((item) => ({
      role: item.from === "user" ? "user" : "assistant",
      content: item.text,
    }));
    setSimChat((prev) => [...prev, { from: "user", text: message }]);
    setSimTyping(true);
    const requestId = ++simRequestRef.current;
    try {
      const result = await simChatAction({ message, history });
      if (simRequestRef.current !== requestId) return;
      setSimChat((prev) => [...prev, { from: "app", text: result.reply }]);
    } catch {
      if (simRequestRef.current !== requestId) return;
      setSimChat((prev) => [
        ...prev,
        {
          from: "app",
          text: "Sorry, I could not answer just now. Please try again.",
        },
      ]);
    } finally {
      if (simRequestRef.current === requestId) setSimTyping(false);
    }
  };

  const runSimImage = async (promptText: string, label: string, note: string) => {
    const prompt = promptText.trim() || "A golden retriever in the rain, watercolor";
    recordSimStep(label, note);
    simNavigate("chatgpt_result");
    setSimImage({ status: "loading", prompt });
    const requestId = ++simRequestRef.current;
    try {
      const result = await simImageAction({ prompt });
      if (simRequestRef.current !== requestId) return;
      setSimImage({
        status: result.url ? "done" : "error",
        url: result.url ?? undefined,
        prompt,
      });
    } catch {
      if (simRequestRef.current !== requestId) return;
      setSimImage({ status: "error", prompt });
    }
  };

  const handleSimAction = (action: SimAction) => {
    if (busy) return;
    if (action.toggleFlag) {
      const flag = action.toggleFlag;
      setSimFlags((flags) => ({ ...flags, [flag]: !flags[flag] }));
    }
    if (action.setFlag) {
      const flag = action.setFlag;
      setSimFlags((flags) => ({ ...flags, [flag]: true }));
    }
    if (action.aiChat) {
      void runSimChat(
        action.aiChat,
        action.label,
        action.note ?? `Tap ${action.label}`,
      );
      return;
    }
    if (action.aiImage) {
      void runSimImage(
        action.aiImage,
        action.label,
        action.note ?? `Tap ${action.label}`,
      );
      return;
    }
    recordSimStep(action.label, action.note ?? `Tap ${action.label}`);
    if (action.next) simNavigate(action.next);
  };

  const handleSimSubmit = (input: SimInput, value: string) => {
    if (busy) return;
    const text = value.trim();
    const note = text
      ? `${input.notePrefix} “${text}” and tap ${input.submitLabel}`
      : `Tap ${input.submitLabel}`;
    if (input.setFlag) {
      const flag = input.setFlag;
      setSimFlags((flags) => ({ ...flags, [flag]: true }));
    }
    if (input.ai === "chat") {
      if (!text) return;
      void runSimChat(text, input.submitLabel, note);
      setSimInput("");
      return;
    }
    if (input.ai === "image") {
      void runSimImage(text, input.submitLabel, note);
      return;
    }
    recordSimStep(input.submitLabel, note);
    simNavigate(input.next);
    setSimQuery(text);
  };

  const handleSimBack = () => {
    if (busy) return;
    if (simStack.length > 0) {
      const prev = simStack[simStack.length - 1];
      setSimStack((stack) => stack.slice(0, -1));
      setSimScreenId(prev);
      setSimInput("");
      setSimQuery("");
      return;
    }
    resetSim();
    setScreen(simReturn);
  };

  const removeStep = (index: number) => {
    if (busy) return;
    setSteps((prev) => prev.filter((_, i) => i !== index));
  };

  const useDemoNarration = () => {
    if (listening) stopListening();
    setTranscript(DEMO_TRANSCRIPT);
    setSpeechError(null);
    setTranscribeError(null);
    setNarrationNote("Demo narration loaded — edit it on the right if you like.");
  };

  const draftFromSteps = () => {
    if (steps.length === 0) return;
    if (listening) stopListening();
    setTranscript(transcriptFromSteps(steps));
    setSpeechError(null);
    setNarrationNote("Narration drafted from your captured steps.");
  };

  const handleAudioFile = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    setAudioFile(
      file ? { name: file.name, size: file.size, file } : null,
    );
    setTranscribeError(null);
    setTranscribeNote(null);
    event.target.value = "";
  };

  const clearAudioFile = () => {
    setAudioFile(null);
    setTranscribeError(null);
    setTranscribeNote(null);
  };

  const runTranscribe = async () => {
    const url = audioUrl.trim();
    if (!audioFile && !url) return;
    setTranscribing(true);
    setTranscribeError(null);
    setTranscribeNote(null);
    try {
      let payloadUrl: string | undefined = url || undefined;
      if (!payloadUrl && audioFile && audioFile.size <= MAX_INLINE_AUDIO_BYTES) {
        payloadUrl = await readFileAsDataUrl(audioFile.file);
      }
      const result = await transcribe({ audioUrl: payloadUrl });
      if (result.error) {
        setTranscribeError(`Transcription failed: ${result.error}`);
      } else if (!result.text.trim()) {
        setTranscribeError(
          "Couldn't hear any speech in that audio. Try demo narration.",
        );
      } else {
        setTranscript(result.text);
        setSpeechError(null);
        setTranscribeNote(
          describeTranscription(result.provider, Boolean(payloadUrl)),
        );
      }
    } catch (e) {
      setTranscribeError(
        e instanceof Error ? e.message : "Could not transcribe that audio.",
      );
    } finally {
      setTranscribing(false);
    }
  };

  const resetAll = () => {
    if (listening) stopListening();
    setPhase("idle");
    setScreen("home");
    setAppName("App");
    resetSim();
    setSteps([]);
    setElapsed(0);
    setNudge(null);
    setTitle(DEMO_TITLE);
    setDescriptionTouched(false);
    setDescription(defaultDescription);
    setTranscript("");
    setInterim("");
    setSpeechError(null);
    setNarrationNote(null);
    setAudioFile(null);
    setAudioUrl("");
    setTranscribing(false);
    setTranscribeNote(null);
    setTranscribeError(null);
    setError(null);
    setBuildStage(0);
  };

  const submit = async () => {
    if (busy) return;
    if (!kid || !familyId) {
      setError("Family profile is still loading. Try again in a moment.");
      return;
    }
    if (!title.trim()) {
      setError("Give your guide a name first.");
      return;
    }
    if (steps.length === 0) {
      setError(
        "Capture at least one step on the iPhone, or use “Use demo capture”.",
      );
      return;
    }
    if (!normalizeTranscript(transcript)) {
      setError("Add narration — try “Use demo narration” or type the steps.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const result = await generateGuide({
        familyId,
        createdBy: kid._id,
        title: title.trim(),
        description: description.trim() || defaultDescription,
        transcript: normalizeTranscript(transcript),
        capturedSteps: steps.map((step) => ({
          label: step.label,
          screen: step.screen,
          ...(step.note ? { note: step.note } : {}),
        })),
      });
      onDone(result.procedureId as Id<"procedures">);
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "Could not generate the guide.",
      );
    } finally {
      setBusy(false);
    }
  };

  const nextStep = phase === "recording" ? nextDemoStep(screen) : undefined;
  const highlight = nextStep?.label;

  const missing: string[] = [];
  if (!title.trim()) missing.push("a guide name");
  if (steps.length === 0) missing.push("a captured step");
  if (!normalizeTranscript(transcript)) missing.push("narration");
  const canGenerate = familyReady && missing.length === 0 && !busy;

  const hint = nudge
    ? nudge
    : phase === "idle"
      ? "Press Start recording, then tap through any task on the phone — any app or setting works. Or try the demo: Settings → General → Software Update → Download and Install."
      : phase === "recording"
        ? nextStep
          ? `Recording — tap “${nextStep.label}” on the phone, or tap any other app or setting for a custom task.`
          : "Recording — tap the actions on the phone to capture them."
        : steps.length > 0
          ? `Nice! ${steps.length} step${steps.length === 1 ? "" : "s"} captured. Add narration, then generate the guide.`
          : "Capture stopped. Record again or use the demo capture.";

  const stage1Done = steps.length > 0;
  const stage2Done = normalizeTranscript(transcript).length > 0;
  const wordCount = normalizeTranscript(transcript)
    ? normalizeTranscript(transcript).split(" ").length
    : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-teal">
            Capture studio
          </p>
          <h1 className="mt-2 font-display text-3xl sm:text-4xl">
            Teach a new task
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-muted">
            Tap through the iPhone once and narrate what you&apos;re doing.
            We&apos;ll turn it into a step-by-step guide for{" "}
            {parent?.name ?? "your parent"} on {parent?.device ?? "their phone"}
            , in {parent?.language ?? "their language"}.
          </p>
        </div>
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex items-center gap-1.5 rounded-full border border-line bg-paper px-4 py-2 text-sm text-muted transition hover:border-teal/40 hover:text-ink"
        >
          <ArrowLeft className="h-4 w-4" /> Back to family
        </button>
      </div>

      <ol
        className="flex flex-wrap items-center gap-2 text-xs"
        aria-label="Capture progress"
      >
        <StagePill
          index={1}
          label="Record taps"
          done={stage1Done}
          active={!stage1Done}
        />
        <ChevronRight className="h-3.5 w-3.5 text-muted/50" aria-hidden="true" />
        <StagePill
          index={2}
          label="Add narration"
          done={stage2Done}
          active={stage1Done && !stage2Done}
        />
        <ChevronRight className="h-3.5 w-3.5 text-muted/50" aria-hidden="true" />
        <StagePill
          index={3}
          label="Generate guide"
          done={false}
          active={stage1Done && stage2Done}
        />
      </ol>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,360px)_minmax(0,1fr)] xl:grid-cols-[minmax(0,380px)_minmax(0,1fr)]">
        <div className="space-y-5">
          <section className="rounded-3xl border border-line bg-paper p-5">
            <div className="mb-4 flex items-center justify-between gap-3">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">
                  iPhone 15 Pro · iOS 18.2
                </p>
                <p className="text-sm font-medium">Live simulator</p>
              </div>
              <RecordingPill phase={phase} elapsed={elapsed} />
            </div>

            <PhoneFrame time="9:41">
              <IPhoneSettings
                screen={screen}
                onTap={handleTap}
                highlight={highlight}
                disabled={busy}
                appName={appName}
                simScreen={
                  simScreenId
                    ? getSimScreen(simScreenId, {
                        query: simQuery,
                        appName,
                        chat: simChat,
                        image: simImage,
                        typing: simTyping,
                      })
                    : undefined
                }
                simInput={simInput}
                simFlags={simFlags}
                onSimInput={setSimInput}
                onSimAction={handleSimAction}
                onSimSubmit={handleSimSubmit}
                onSimBack={handleSimBack}
                showStatusBar={false}
              />
            </PhoneFrame>

            <div className="mt-5 flex flex-wrap items-center gap-2">
              {phase === "recording" ? (
                <button
                  type="button"
                  onClick={stopRecording}
                  className="inline-flex items-center gap-2 rounded-full bg-rose px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-rose/90"
                >
                  <Square className="h-3.5 w-3.5 fill-current" /> Stop recording
                </button>
              ) : (
                <button
                  type="button"
                  onClick={startRecording}
                  disabled={busy}
                  className="inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2.5 text-sm font-medium text-cream shadow-sm transition hover:bg-ink/90 disabled:opacity-50"
                >
                  <Circle className="h-3.5 w-3.5 fill-rose text-rose" />
                  {phase === "complete" ? "Record again" : "Start recording"}
                </button>
              )}
              {phase !== "recording" && (
                <button
                  type="button"
                  onClick={fillDemoCapture}
                  disabled={busy}
                  className="inline-flex items-center gap-2 rounded-full border border-line bg-cream px-4 py-2.5 text-sm font-medium transition hover:border-teal/40 disabled:opacity-50"
                >
                  <Wand2 className="h-4 w-4 text-teal" /> Use demo capture
                </button>
              )}
            </div>
            <p
              className={`mt-2.5 text-xs leading-relaxed ${
                nudge ? "text-amber" : "text-muted"
              }`}
              role="status"
              aria-live="polite"
            >
              {hint}
            </p>
          </section>

          <section className="rounded-3xl border border-line bg-paper p-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-sm font-semibold">
                <ListChecks className="h-4 w-4 text-teal" /> Captured steps
              </h2>
              <span className="rounded-full bg-cream px-2.5 py-0.5 text-xs tabular-nums text-muted">
                {steps.length} {steps.length === 1 ? "step" : "steps"}
              </span>
            </div>
            {steps.length === 0 ? (
              <div className="mt-3 rounded-2xl border border-dashed border-line bg-cream/60 p-4 text-center">
                <p className="text-sm text-muted">
                  No steps yet. Start recording and tap through the phone.
                </p>
                <button
                  type="button"
                  onClick={fillDemoCapture}
                  disabled={busy}
                  className="mt-2.5 inline-flex items-center gap-1.5 rounded-full border border-teal/30 bg-teal-soft/50 px-3 py-1.5 text-xs font-medium text-teal transition hover:bg-teal-soft disabled:opacity-50"
                >
                  <Wand2 className="h-3.5 w-3.5" /> Use demo capture
                </button>
              </div>
            ) : (
              <ol className="mt-3 space-y-2">
                {steps.map((step, index) => (
                  <li
                    key={`${step.label}-${index}`}
                    className="fade-up flex items-start gap-3 rounded-2xl border border-line/80 bg-cream/50 p-3"
                  >
                    <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-teal text-[11px] font-semibold text-white">
                      {index + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-semibold">{step.label}</p>
                        <span className="rounded-full bg-paper px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-muted">
                          from {screenLabel(step.screen)}
                        </span>
                      </div>
                      {step.note && (
                        <p className="mt-0.5 text-xs text-muted">{step.note}</p>
                      )}
                    </div>
                    <Check
                      className="mt-0.5 h-4 w-4 shrink-0 text-teal"
                      aria-hidden="true"
                    />
                  </li>
                ))}
              </ol>
            )}
          </section>

          <section className="rounded-3xl border border-line bg-paper p-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-sm font-semibold">
                <Mic className="h-4 w-4 text-teal" /> Narration
              </h2>
              {listening && (
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-rose">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-rose" />{" "}
                  Listening…
                </span>
              )}
            </div>
            <p className="mt-1 text-xs text-muted">
              Say what you&apos;re doing as you tap. We&apos;ll turn it into
              voice lines.
            </p>

            <div className="mt-3 flex flex-wrap gap-2">
              {speechSupported ? (
                <button
                  type="button"
                  onClick={listening ? stopListening : startListening}
                  className={`inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-medium transition ${
                    listening
                      ? "bg-rose text-white hover:bg-rose/90"
                      : "bg-ink text-cream hover:bg-ink/90"
                  }`}
                >
                  {listening ? (
                    <MicOff className="h-3.5 w-3.5" />
                  ) : (
                    <Mic className="h-3.5 w-3.5" />
                  )}
                  {listening ? "Stop narrating" : "Start narrating"}
                </button>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-cream px-3 py-2 text-xs text-muted">
                  <MicOff className="h-3.5 w-3.5" /> Live speech isn&apos;t
                  available in this browser
                </span>
              )}
              <button
                type="button"
                onClick={useDemoNarration}
                className="inline-flex items-center gap-2 rounded-full border border-teal/30 bg-teal-soft/50 px-3.5 py-2 text-xs font-medium text-teal transition hover:bg-teal-soft"
              >
                <Sparkles className="h-3.5 w-3.5" /> Use demo narration
              </button>
            </div>

            {interim && (
              <p className="mt-2.5 rounded-xl bg-cream px-3 py-2 text-xs italic text-muted">
                “{interim}…”
              </p>
            )}
            {speechError && (
              <p
                className="mt-2.5 flex items-start gap-1.5 text-xs text-rose"
                role="alert"
              >
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />{" "}
                {speechError}
              </p>
            )}
            {narrationNote && (
              <p
                className="mt-2.5 flex items-start gap-1.5 text-xs text-teal"
                role="status"
              >
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" />{" "}
                {narrationNote}
              </p>
            )}

            <div className="mt-4 border-t border-line/70 pt-3.5">
              <p className="flex items-center gap-1.5 text-xs font-medium text-muted">
                <AudioLines className="h-3.5 w-3.5" /> Or transcribe a recording
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <label
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-line bg-cream px-3 py-1.5 text-xs font-medium transition hover:border-teal/40 ${
                    transcribing || busy
                      ? "pointer-events-none opacity-50"
                      : ""
                  }`}
                >
                  <input
                    type="file"
                    accept="audio/*"
                    className="sr-only"
                    onChange={handleAudioFile}
                    disabled={transcribing || busy}
                  />
                  <Upload className="h-3.5 w-3.5" />{" "}
                  {audioFile ? "Change audio" : "Choose audio"}
                </label>
                {audioFile && (
                  <span className="inline-flex max-w-full items-center gap-1.5 rounded-full bg-cream px-2.5 py-1 text-xs text-muted">
                    <FileAudio className="h-3.5 w-3.5 shrink-0" />
                    <span className="max-w-[130px] truncate">
                      {audioFile.name}
                    </span>
                    <span className="shrink-0 text-[10px] text-muted/70">
                      {formatFileSize(audioFile.size)}
                    </span>
                    <button
                      type="button"
                      onClick={clearAudioFile}
                      aria-label="Remove audio file"
                      className="rounded-full p-0.5 text-muted transition hover:bg-line/60 hover:text-ink"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                )}
              </div>
              <div className="mt-2 flex gap-2">
                <input
                  value={audioUrl}
                  onChange={(e) => setAudioUrl(e.target.value)}
                  placeholder="…or paste a hosted audio URL"
                  aria-label="Audio URL"
                  disabled={transcribing || busy}
                  className="min-w-0 flex-1 rounded-full border border-line bg-cream/50 px-3 py-1.5 text-xs outline-none transition focus:border-teal focus:bg-paper disabled:opacity-50"
                />
                <button
                  type="button"
                  onClick={runTranscribe}
                  disabled={
                    transcribing ||
                    busy ||
                    (!audioFile && !audioUrl.trim())
                  }
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-ink px-3.5 py-1.5 text-xs font-medium text-cream transition hover:bg-ink/90 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {transcribing ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <AudioLines className="h-3.5 w-3.5" />
                  )}
                  {transcribing ? "Transcribing…" : "Transcribe"}
                </button>
              </div>
              {transcribeNote && (
                <p className="mt-2 text-xs text-teal" role="status">
                  {transcribeNote}
                </p>
              )}
              {transcribeError && (
                <p className="mt-2 text-xs text-rose" role="alert">
                  {transcribeError}
                </p>
              )}
            </div>
          </section>
        </div>

        <section className="self-start rounded-3xl border border-line bg-paper p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-teal">
                Guide details
              </p>
              <h2 className="mt-1 font-display text-2xl">
                What should {parent?.name ?? "they"} learn?
              </h2>
            </div>
            <span className="inline-flex items-center gap-2 rounded-full border border-line bg-cream px-3 py-1.5 text-xs text-muted">
              <span className="grid h-5 w-5 place-items-center rounded-full bg-amber-soft text-[10px] font-semibold text-amber">
                {(parent?.name ?? "A").slice(0, 1)}
              </span>
              {parent
                ? `For ${parent.name} · ${parent.device} · ${parent.language}`
                : members === undefined
                  ? "Loading family…"
                  : "Family profile missing"}
            </span>
          </div>

          <div className="mt-5 space-y-4">
            <label className="block">
              <span className="text-sm font-medium">Task name</span>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                disabled={busy}
                placeholder="e.g. Update phone software"
                className="mt-1.5 w-full rounded-2xl border border-line bg-cream/40 px-4 py-3 text-sm outline-none transition focus:border-teal focus:bg-paper focus:ring-2 focus:ring-teal/15 disabled:opacity-60"
              />
            </label>

            <label className="block">
              <span className="text-sm font-medium">Short description</span>
              <textarea
                value={description}
                onChange={(e) => {
                  setDescription(e.target.value);
                  setDescriptionTouched(true);
                }}
                disabled={busy}
                rows={2}
                placeholder={defaultDescription}
                className="mt-1.5 w-full resize-none rounded-2xl border border-line bg-cream/40 px-4 py-3 text-sm outline-none transition focus:border-teal focus:bg-paper focus:ring-2 focus:ring-teal/15 disabled:opacity-60"
              />
            </label>

            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="capture-transcript"
                  className="text-sm font-medium"
                >
                  Narration transcript
                </label>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={useDemoNarration}
                    disabled={busy}
                    className="rounded-full px-2.5 py-1 text-xs font-medium text-teal transition hover:bg-teal-soft/60 disabled:opacity-50"
                  >
                    Use demo narration
                  </button>
                  {steps.length > 0 && (
                    <button
                      type="button"
                      onClick={draftFromSteps}
                      disabled={busy}
                      className="rounded-full px-2.5 py-1 text-xs font-medium text-muted transition hover:bg-cream hover:text-ink disabled:opacity-50"
                    >
                      Draft from steps
                    </button>
                  )}
                </div>
              </div>
              <textarea
                id="capture-transcript"
                value={transcript}
                onChange={(e) => setTranscript(e.target.value)}
                disabled={busy}
                rows={5}
                placeholder="Tap “Use demo narration”, speak your steps, or type what you did…"
                className="mt-1.5 w-full resize-y rounded-2xl border border-line bg-cream/40 px-4 py-3 text-sm leading-relaxed outline-none transition focus:border-teal focus:bg-paper focus:ring-2 focus:ring-teal/15 disabled:opacity-60"
              />
              <div className="mt-1 flex items-center justify-between text-[11px] text-muted">
                <span>
                  {wordCount > 0
                    ? `${wordCount} word${wordCount === 1 ? "" : "s"}`
                    : "No narration yet"}
                </span>
                <span>{transcript.length} characters</span>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-medium">Captured steps</span>
                <span className="text-xs tabular-nums text-muted">
                  {steps.length} captured
                </span>
              </div>
              {steps.length === 0 ? (
                <div className="mt-2 rounded-2xl border border-dashed border-line bg-cream/50 px-4 py-3 text-xs text-muted">
                  Nothing captured yet — record on the simulator or{" "}
                  <button
                    type="button"
                    onClick={fillDemoCapture}
                    disabled={busy}
                    className="font-medium text-teal underline decoration-teal/30 underline-offset-2 hover:decoration-teal disabled:opacity-50"
                  >
                    use the demo capture
                  </button>
                  .
                </div>
              ) : (
                <ul className="mt-2 space-y-1.5">
                  {steps.map((step, index) => (
                    <li
                      key={`${step.label}-${index}`}
                      className="flex items-center gap-2.5 rounded-xl border border-line/80 bg-cream/40 px-3 py-2"
                    >
                      <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-ink text-[10px] font-semibold text-cream">
                        {index + 1}
                      </span>
                      <span className="min-w-0 flex-1 truncate text-sm font-medium">
                        {step.label}
                      </span>
                      <span className="hidden shrink-0 rounded-full bg-paper px-2 py-0.5 text-[10px] uppercase tracking-wide text-muted sm:inline">
                        {screenLabel(step.screen)}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeStep(index)}
                        disabled={busy}
                        aria-label={`Remove ${step.label} step`}
                        className="rounded-full p-1 text-muted transition hover:bg-rose-soft hover:text-rose disabled:opacity-40"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-2xl border border-rose/30 bg-rose-soft px-4 py-3 text-sm text-rose"
              >
                <div className="flex items-start gap-2">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="font-medium">Couldn&apos;t generate the guide</p>
                    <p className="mt-0.5 text-xs leading-relaxed">{error}</p>
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={submit}
                        disabled={busy}
                        className="rounded-full bg-rose px-3 py-1 text-xs font-medium text-white transition hover:bg-rose/90 disabled:opacity-50"
                      >
                        Try again
                      </button>
                      <button
                        type="button"
                        onClick={() => setError(null)}
                        className="rounded-full border border-rose/30 px-3 py-1 text-xs font-medium transition hover:bg-white/40"
                      >
                        Dismiss
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {busy && (
              <div
                className="rounded-2xl border border-teal/20 bg-teal-soft/40 p-4"
                role="status"
                aria-live="polite"
              >
                <div className="flex items-center gap-2 text-sm font-medium text-teal">
                  <Loader2 className="h-4 w-4 animate-spin" />{" "}
                  {BUILD_STAGES[buildStage]}
                </div>
                <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/70">
                  <div
                    className="h-full rounded-full bg-teal transition-all duration-500"
                    style={{
                      width: `${
                        ((buildStage + 1) / BUILD_STAGES.length) * 100
                      }%`,
                    }}
                  />
                </div>
                <p className="mt-2 text-xs text-muted">
                  Matching your taps to your narration and writing Telugu voice
                  lines.
                </p>
              </div>
            )}

            <div className="space-y-2.5 pt-1">
              <button
                type="button"
                onClick={submit}
                disabled={!canGenerate}
                className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-ink px-5 py-3.5 text-sm font-semibold text-cream shadow-sm transition hover:bg-ink/90 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {busy ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Sparkles className="h-4 w-4" />
                )}
                {busy ? "Building the procedure…" : "Generate guide"}
              </button>
              {!canGenerate && !busy && (
                <p className="text-center text-xs text-muted">
                  {members === undefined
                    ? "Loading your family profile…"
                    : !familyReady
                      ? "Family profile not found — go back and try again."
                      : `Still needed: ${missing.join(", ")}.`}
                </p>
              )}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  onClick={resetAll}
                  disabled={busy}
                  className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs text-muted transition hover:bg-cream hover:text-ink disabled:opacity-40"
                >
                  <RotateCcw className="h-3.5 w-3.5" /> Reset everything
                </button>
                <p className="inline-flex items-center gap-1.5 text-[11px] text-muted">
                  <ShieldCheck className="h-3.5 w-3.5 text-teal" /> Verified on
                  an iPhone simulator before {parent?.name ?? "they"} sees it.
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

function StagePill({
  index,
  label,
  done,
  active,
}: {
  index: number;
  label: string;
  done: boolean;
  active: boolean;
}) {
  return (
    <li
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 font-medium transition ${
        done
          ? "border-teal/30 bg-teal-soft/60 text-teal"
          : active
            ? "border-ink/15 bg-paper text-ink shadow-sm"
            : "border-line bg-paper/60 text-muted"
      }`}
    >
      <span
        className={`grid h-4 w-4 place-items-center rounded-full text-[10px] font-bold ${
          done
            ? "bg-teal text-white"
            : active
              ? "bg-ink text-cream"
              : "bg-line text-muted"
        }`}
      >
        {done ? <Check className="h-2.5 w-2.5" strokeWidth={3} /> : index}
      </span>
      {label}
    </li>
  );
}

function RecordingPill({
  phase,
  elapsed,
}: {
  phase: Phase;
  elapsed: number;
}) {
  if (phase === "recording") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-soft px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-rose">
        <span className="h-2 w-2 animate-pulse rounded-full bg-rose" />
        REC · {formatElapsed(elapsed)}
      </span>
    );
  }
  if (phase === "complete") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-teal-soft px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-teal">
        <Check className="h-3 w-3" strokeWidth={3} /> Captured
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-cream px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-muted">
      <span className="h-2 w-2 rounded-full bg-muted/40" /> Ready
    </span>
  );
}
