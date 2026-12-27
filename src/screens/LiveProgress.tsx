import { useEffect, useRef, type CSSProperties } from "react";
import { useQuery } from "convex/react";
import {
  Activity,
  ArrowLeft,
  Brain,
  Check,
  CheckCircle2,
  CircleAlert,
  Heart,
  HelpCircle,
  Languages,
  ListChecks,
  MessageCircle,
  PartyPopper,
  Play,
  Radio,
  RefreshCw,
  Smartphone,
  Timer,
  Volume2,
  type LucideIcon,
} from "lucide-react";
import { api } from "../../convex/_generated/api";
import type { Id } from "../../convex/_generated/dataModel";
import { progressPercent } from "../lib/recovery";

type Props = {
  procedureId: Id<"procedures"> | null;
  onPickProcedure: (id: Id<"procedures">) => void;
  onBack: () => void;
};

const EVENT_META: Record<
  string,
  { icon: LucideIcon; tone: string; label: string }
> = {
  started: {
    icon: Play,
    tone: "bg-teal-soft text-teal",
    label: "Started",
  },
  step_completed: {
    icon: CheckCircle2,
    tone: "bg-teal-soft text-teal",
    label: "Step done",
  },
  wrong_tap: {
    icon: CircleAlert,
    tone: "bg-amber-soft text-amber",
    label: "Wrong tap",
  },
  recovered: {
    icon: RefreshCw,
    tone: "bg-amber-soft text-amber",
    label: "Recovered",
  },
  stuck: {
    icon: HelpCircle,
    tone: "bg-rose-soft text-rose",
    label: "Stuck",
  },
  question: {
    icon: MessageCircle,
    tone: "bg-rose-soft text-rose",
    label: "Question",
  },
  completed: {
    icon: PartyPopper,
    tone: "bg-amber-soft text-amber",
    label: "Completed",
  },
};

const MEMORY_META: Record<
  string,
  { label: string; icon: LucideIcon; tone: string }
> = {
  device: {
    label: "Device",
    icon: Smartphone,
    tone: "bg-teal-soft text-teal",
  },
  language: {
    label: "Language",
    icon: Languages,
    tone: "bg-amber-soft text-amber",
  },
  struggle: {
    label: "Struggle",
    icon: CircleAlert,
    tone: "bg-rose-soft text-rose",
  },
  preference: {
    label: "Preference",
    icon: Heart,
    tone: "border border-line bg-cream text-ink",
  },
};

const CONFETTI: Array<{
  left: string;
  delay: string;
  color: string;
  drift: string;
  spin: string;
}> = [
  { left: "5%", delay: "0s", color: "#0f766e", drift: "22px", spin: "480deg" },
  { left: "13%", delay: "0.25s", color: "#f59e0b", drift: "-18px", spin: "-420deg" },
  { left: "22%", delay: "0.1s", color: "#be123c", drift: "26px", spin: "540deg" },
  { left: "31%", delay: "0.45s", color: "#0f766e", drift: "-24px", spin: "-360deg" },
  { left: "40%", delay: "0.2s", color: "#fbbf24", drift: "16px", spin: "600deg" },
  { left: "49%", delay: "0.6s", color: "#14b8a6", drift: "-20px", spin: "-480deg" },
  { left: "58%", delay: "0.05s", color: "#f59e0b", drift: "24px", spin: "420deg" },
  { left: "67%", delay: "0.35s", color: "#be123c", drift: "-16px", spin: "-540deg" },
  { left: "76%", delay: "0.15s", color: "#0f766e", drift: "20px", spin: "480deg" },
  { left: "85%", delay: "0.5s", color: "#fbbf24", drift: "-26px", spin: "-600deg" },
  { left: "93%", delay: "0.3s", color: "#14b8a6", drift: "14px", spin: "360deg" },
];

function shortDevice(device: string): string {
  return device.split("·")[0].trim();
}

function formatDuration(ms: number): string {
  const totalSeconds = Math.max(0, Math.round(ms / 1000));
  if (totalSeconds < 60) return `${totalSeconds}s`;
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  if (minutes < 60) {
    return seconds === 0 ? `${minutes} min` : `${minutes} min ${seconds}s`;
  }
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  return remainingMinutes === 0
    ? `${hours} hr`
    : `${hours} hr ${remainingMinutes} min`;
}

function clockTime(ts: number): string {
  return new Date(ts).toLocaleTimeString([], {
    hour: "numeric",
    minute: "2-digit",
  });
}

function ProgressBar({ percent }: { percent: number }) {
  return (
    <div
      className="mt-5 h-2.5 w-full overflow-hidden rounded-full bg-line/70"
      role="progressbar"
      aria-valuenow={percent}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label="Guide progress"
    >
      <div
        className="relative h-full rounded-full bg-teal transition-[width] duration-700 ease-out"
        style={{ width: `${percent}%` }}
      >
        {percent > 0 && percent < 100 && (
          <span className="shimmer absolute inset-0 rounded-full" />
        )}
      </div>
    </div>
  );
}

function Confetti() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {CONFETTI.map((piece, index) => (
        <span
          key={index}
          className="confetti-piece"
          style={
            {
              left: piece.left,
              background: piece.color,
              animationDelay: piece.delay,
              "--drift": piece.drift,
              "--spin": piece.spin,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}

export default function LiveProgress({
  procedureId,
  onPickProcedure,
  onBack,
}: Props) {
  const procedures = useQuery(api.procedures.list, {});
  const members = useQuery(api.members.list, {});
  const procedure =
    procedures?.find((p) => p._id === procedureId) ??
    procedures?.find((p) => p.status === "sent") ??
    procedures?.[0];
  const latest = useQuery(
    api.sessions.getLatest,
    procedure ? { procedureId: procedure._id } : "skip",
  );
  const parent = members?.find((m) => m.role === "parent");
  const kid = members?.find((m) => m.role === "kid");
  const memories = useQuery(
    api.members.memories,
    parent ? { memberId: parent._id } : "skip",
  );
  const activeChipRef = useRef<HTMLButtonElement | null>(null);
  const activeProcedureId = procedure?._id;

  useEffect(() => {
    activeChipRef.current?.scrollIntoView({
      inline: "center",
      block: "nearest",
    });
  }, [activeProcedureId]);

  if (procedures === undefined || members === undefined) {
    return (
      <div className="space-y-6">
        <div className="h-5 w-32 animate-pulse rounded-full bg-paper" />
        <div className="h-24 animate-pulse rounded-[2rem] border border-line bg-paper" />
        <div className="h-64 animate-pulse rounded-[2rem] border border-line bg-paper" />
      </div>
    );
  }

  if (!procedure) {
    return (
      <div className="mx-auto max-w-2xl space-y-6">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm text-muted transition hover:text-ink"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to family
        </button>
        <div className="rounded-[2rem] border border-dashed border-line bg-paper p-10 text-center">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-teal-soft text-teal">
            <Radio className="h-6 w-6" />
          </span>
          <h1 className="mt-4 font-display text-2xl">Nothing to watch yet</h1>
          <p className="mx-auto mt-1 max-w-sm text-sm text-muted">
            Teach a task first, then open the parent guide to start a live
            session.
          </p>
          <button
            type="button"
            onClick={onBack}
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-cream"
          >
            Back to family
          </button>
        </div>
      </div>
    );
  }

  const parentName = parent?.name ?? "Amma";
  const kidName = kid?.name ?? "your family";
  const parentDevice = shortDevice(parent?.device ?? "Galaxy S24");
  const totalSteps = procedure.steps.length;
  const session = latest?.session ?? null;
  const events = latest?.events ?? [];
  const completed = session?.status === "completed";
  const doneCount = session
    ? completed
      ? totalSteps
      : Math.min(session.currentStep, totalSteps)
    : 0;
  const stepNumber = session
    ? Math.min(session.currentStep + 1, Math.max(totalSteps, 1))
    : 1;
  const percent = session
    ? completed
      ? 100
      : progressPercent(session.currentStep, totalSteps)
    : 0;
  const currentStep =
    session && !completed && session.status !== "not_started"
      ? procedure.steps[Math.min(session.currentStep, totalSteps - 1)]
      : undefined;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm text-muted transition hover:text-ink"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to family
        </button>
        <span className="inline-flex items-center gap-1.5 text-xs text-muted">
          <Radio className="h-3.5 w-3.5 text-teal" />
          Realtime via Convex
        </span>
      </div>

      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-teal">
          Live progress
        </p>
        <h1 className="mt-1 font-display text-3xl leading-tight sm:text-4xl">
          {procedure.title}
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted">
          Following along on {parentName}&apos;s {parentDevice}. This page
          updates the moment she taps.
        </p>
      </div>

      <div
        className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0"
        role="tablist"
        aria-label="Choose a guide"
      >
        {procedures.map((p) => {
          const active = p._id === procedure._id;
          return (
            <button
              key={p._id}
              ref={active ? activeChipRef : undefined}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onPickProcedure(p._id)}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                active
                  ? "bg-ink text-cream shadow-sm"
                  : "border border-line bg-paper text-ink/75 hover:border-teal/40 hover:text-ink"
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  p.status === "sent"
                    ? "animate-pulse bg-teal"
                    : p.status === "completed"
                      ? "bg-teal"
                      : p.status === "ready"
                        ? "bg-amber"
                        : "bg-muted/50"
                }`}
              />
              {p.title}
            </button>
          );
        })}
      </div>

      {latest === undefined ? (
        <div className="h-64 animate-pulse rounded-[2rem] border border-line bg-paper" />
      ) : !session ? (
        <div className="relative overflow-hidden rounded-[2rem] border border-dashed border-line bg-paper p-8 text-center sm:p-12">
          <div
            aria-hidden
            className="grain pointer-events-none absolute inset-0 opacity-60"
          />
          <div className="relative mx-auto flex max-w-md flex-col items-center">
            <span className="pulse-ring grid h-16 w-16 place-items-center rounded-full bg-teal-soft text-teal">
              <Radio className="h-7 w-7" />
            </span>
            <p className="mt-5 text-[11px] font-semibold uppercase tracking-[0.18em] text-teal">
              Live progress
            </p>
            <h2 className="mt-1.5 font-display text-3xl">
              No live session yet
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Open the parent guide to start a session. As {parentName} taps
              through each step on her {parentDevice}, you&apos;ll see it here
              in real time.
            </p>
            <div className="mt-6 flex flex-col gap-2 rounded-2xl border border-line bg-cream/70 px-4 py-3 text-left text-xs text-muted">
              <span className="flex items-center gap-2">
                <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-ink text-[10px] font-semibold text-cream">
                  1
                </span>
                Open the{" "}
                <span className="font-medium text-ink">Parent guide</span> tab
                above
              </span>
              <span className="flex items-center gap-2">
                <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-ink text-[10px] font-semibold text-cream">
                  2
                </span>
                Tap <span className="font-medium text-ink">Start the guide</span>
              </span>
              <span className="flex items-center gap-2">
                <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-ink text-[10px] font-semibold text-cream">
                  3
                </span>
                Watch this page update live
              </span>
            </div>
            <button
              type="button"
              onClick={onBack}
              className="mt-6 inline-flex items-center gap-2 rounded-full border border-line bg-paper px-5 py-2.5 text-sm font-medium transition hover:border-teal/40 hover:bg-cream"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to family
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* Big status card */}
          <section
            className={`relative overflow-hidden rounded-[2rem] border p-6 sm:p-8 ${
              completed
                ? "border-teal/20 bg-linear-to-br from-teal-soft via-paper to-amber-soft/70"
                : "border-line bg-paper"
            }`}
          >
            {completed ? (
              <Confetti />
            ) : (
              <div
                aria-hidden
                className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-teal-soft/60 blur-3xl"
              />
            )}
            <div className="relative">
              <div className="flex flex-wrap items-center justify-between gap-2">
                {completed ? (
                  <span className="pop-in inline-flex items-center gap-1.5 rounded-full bg-teal px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-white shadow-sm">
                    <PartyPopper className="h-3.5 w-3.5" />
                    Completed
                  </span>
                ) : session.status === "stuck" ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-soft px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-amber">
                    <HelpCircle className="h-3.5 w-3.5" />
                    Needs a hand
                  </span>
                ) : session.status === "not_started" ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-line/60 px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-muted">
                    <Timer className="h-3.5 w-3.5" />
                    Not started
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-2 rounded-full bg-teal-soft px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-teal">
                    <span className="relative flex h-2 w-2">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-teal opacity-60" />
                      <span className="relative inline-flex h-2 w-2 rounded-full bg-teal" />
                    </span>
                    Live
                  </span>
                )}

                {completed && session.completedAt && session.startedAt ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-paper/80 px-3 py-1 text-[11px] font-medium text-muted">
                    <Timer className="h-3.5 w-3.5" />
                    Finished in{" "}
                    {formatDuration(session.completedAt - session.startedAt)}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-xs text-muted">
                    <Radio className="h-3.5 w-3.5 text-teal" />
                    Updates as {parentName} taps
                  </span>
                )}
              </div>

              {completed ? (
                <>
                  <h2 className="mt-4 font-display text-4xl leading-tight sm:text-5xl">
                    {parentName} did it <span aria-hidden>🎉</span>
                  </h2>
                  <p className="mt-3 max-w-lg text-sm leading-relaxed text-ink/70 sm:text-base">
                    She finished “{procedure.title}” all by herself — no phone
                    call needed. A win notification is waiting on {kidName}
                    &apos;s phone.
                  </p>
                </>
              ) : session.status === "stuck" ? (
                <>
                  <h2 className="mt-4 font-display text-4xl leading-tight sm:text-5xl">
                    {parentName} needs a hand on step{" "}
                    <span className="text-amber">{stepNumber}</span> of{" "}
                    {totalSteps}
                  </h2>
                  <p className="mt-3 max-w-lg text-sm leading-relaxed text-muted sm:text-base">
                    She asked a question about this step. Check the live feed
                    below to see what she needs.
                  </p>
                </>
              ) : session.status === "not_started" ? (
                <>
                  <h2 className="mt-4 font-display text-4xl leading-tight sm:text-5xl">
                    {parentName} is about to start
                  </h2>
                  <p className="mt-3 max-w-lg text-sm leading-relaxed text-muted sm:text-base">
                    The guide is open on her {parentDevice}. The first tap will
                    show up here right away.
                  </p>
                </>
              ) : (
                <>
                  <h2 className="mt-4 font-display text-4xl leading-tight sm:text-5xl">
                    {parentName} is on step{" "}
                    <span className="text-teal">{stepNumber}</span> of{" "}
                    {totalSteps}
                  </h2>
                  {currentStep && (
                    <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted sm:text-base">
                      Next up:{" "}
                      <span className="font-medium text-ink">
                        {currentStep.title}
                      </span>{" "}
                      — {currentStep.targetDescription}
                    </p>
                  )}
                </>
              )}

              <ProgressBar percent={percent} />
              <div className="mt-2.5 flex items-center justify-between text-xs text-muted">
                <span>
                  {doneCount} of {totalSteps} steps done
                </span>
                <span className="tabular-nums">{percent}%</span>
              </div>
            </div>
          </section>

          <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
            {/* Step checklist */}
            <section className="flex flex-col rounded-[2rem] border border-line bg-paper p-5 sm:p-6">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-teal-soft text-teal">
                    <ListChecks className="h-4 w-4" />
                  </span>
                  <div>
                    <h2 className="font-display text-xl">Steps</h2>
                    <p className="text-xs text-muted">
                      {doneCount} of {totalSteps} complete
                    </p>
                  </div>
                </div>
                <span className="rounded-full bg-cream px-2.5 py-1 text-[11px] font-medium text-muted">
                  {procedure.language}
                </span>
              </div>

              <ol className="mt-4 space-y-2.5">
                {procedure.steps.map((step, index) => {
                  const isDone = completed || index < session.currentStep;
                  const isCurrent =
                    !completed &&
                    session.status !== "not_started" &&
                    index === session.currentStep;
                  return (
                    <li
                      key={step.id}
                      className={`rounded-2xl border p-4 transition ${
                        isCurrent
                          ? "border-teal/40 bg-teal-soft/30 shadow-[0_10px_30px_-20px_rgba(15,118,110,0.6)]"
                          : isDone
                            ? "border-line/70 bg-cream/40"
                            : "border-line/50 bg-transparent"
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <span
                          className={`mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-semibold ${
                            isDone
                              ? "bg-teal text-white"
                              : isCurrent
                                ? "pulse-ring bg-teal text-white"
                                : "border border-line bg-paper text-muted"
                          }`}
                        >
                          {isDone ? (
                            <Check className="h-4 w-4" />
                          ) : (
                            index + 1
                          )}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3
                              className={`text-sm font-semibold ${
                                isCurrent
                                  ? "text-ink"
                                  : isDone
                                    ? "text-ink/80"
                                    : "text-muted"
                              }`}
                            >
                              {step.title}
                            </h3>
                            {step.status === "drifted" && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-amber-soft px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber">
                                <RefreshCw className="h-3 w-3" />
                                Auto-recovered
                              </span>
                            )}
                            {isCurrent && (
                              <span className="rounded-full bg-teal px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">
                                Now
                              </span>
                            )}
                          </div>

                          {isCurrent ? (
                            <>
                              <p className="mt-1 text-sm leading-relaxed text-ink/75">
                                {step.targetDescription}
                              </p>
                              <div className="mt-2.5 flex flex-wrap items-center gap-2">
                                <span className="inline-flex items-center gap-1.5 rounded-full bg-paper px-2.5 py-1 text-xs font-medium text-ink/80">
                                  <Smartphone className="h-3.5 w-3.5 text-teal" />
                                  Tap “{step.targetLabel}”
                                </span>
                                <span className="inline-flex items-center gap-1.5 rounded-full bg-paper px-2.5 py-1 text-xs text-muted">
                                  <Volume2 className="h-3.5 w-3.5 text-amber" />
                                  {step.voiceLineTe}
                                </span>
                              </div>
                            </>
                          ) : (
                            <p className="mt-0.5 text-xs text-muted">
                              Tap “{step.targetLabel}”
                            </p>
                          )}
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ol>

              <p className="mt-auto flex items-start gap-2 pt-5 text-xs leading-relaxed text-muted">
                <RefreshCw className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber" />
                If a label moves, the guide finds it again and keeps going.
              </p>
            </section>

            <div className="space-y-6">
              {/* Live event feed */}
              <section className="rounded-[2rem] border border-line bg-paper p-5 sm:p-6">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-amber-soft text-amber">
                      <Activity className="h-4 w-4" />
                    </span>
                    <div>
                      <h2 className="font-display text-xl">Live feed</h2>
                      <p className="text-xs text-muted">
                        Every tap, correction, and recovery
                      </p>
                    </div>
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-teal-soft px-2.5 py-1 text-[11px] font-semibold text-teal">
                    <span className="relative flex h-1.5 w-1.5">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-teal opacity-60" />
                      <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-teal" />
                    </span>
                    Live
                  </span>
                </div>

                {events.length === 0 ? (
                  <p className="mt-4 rounded-2xl border border-dashed border-line bg-cream/50 p-4 text-sm text-muted">
                    Waiting for the first tap…
                  </p>
                ) : (
                  <ol
                    className="mt-4 space-y-2.5"
                    aria-live="polite"
                    aria-relevant="additions"
                  >
                    {[...events].reverse().map((event) => {
                      const meta =
                        EVENT_META[event.type] ?? EVENT_META.started;
                      const Icon = meta.icon;
                      return (
                        <li
                          key={event._id}
                          className="fade-up flex items-start gap-3 rounded-2xl border border-line/60 bg-cream/40 p-3"
                        >
                          <span
                            className={`mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full ${meta.tone}`}
                          >
                            <Icon className="h-3.5 w-3.5" />
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">
                                {meta.label}
                              </span>
                              <span className="shrink-0 text-[11px] tabular-nums text-muted">
                                {clockTime(event.createdAt)}
                              </span>
                            </div>
                            <p className="mt-0.5 text-sm leading-relaxed text-ink/85">
                              {event.message}
                            </p>
                          </div>
                        </li>
                      );
                    })}
                  </ol>
                )}
              </section>

              {/* Memory panel */}
              <section className="rounded-[2rem] border border-line bg-paper p-5 sm:p-6">
                <div className="flex items-center gap-2.5">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-teal-soft text-teal">
                    <Brain className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-teal">
                      Supermemory
                    </p>
                    <h2 className="font-display text-xl">
                      {parentName}&apos;s memory
                    </h2>
                  </div>
                </div>
                <p className="mt-2.5 text-xs leading-relaxed text-muted">
                  The guide adapts to what we remember about {parentName}.
                </p>

                {memories === undefined ? (
                  <div className="mt-4 space-y-2">
                    {[0, 1, 2].map((i) => (
                      <div
                        key={i}
                        className="h-12 animate-pulse rounded-xl bg-cream"
                      />
                    ))}
                  </div>
                ) : memories.length === 0 ? (
                  <p className="mt-4 rounded-2xl border border-dashed border-line bg-cream/50 p-4 text-xs text-muted">
                    No memories yet.
                  </p>
                ) : (
                  <ul className="mt-4 space-y-2">
                    {memories.map((memory) => {
                      const meta =
                        MEMORY_META[memory.kind] ?? MEMORY_META.preference;
                      const Icon = meta.icon;
                      return (
                        <li
                          key={memory._id}
                          className="flex items-start gap-2.5 rounded-2xl border border-line/60 bg-cream/40 p-3"
                        >
                          <span
                            className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-lg ${meta.tone}`}
                          >
                            <Icon className="h-3 w-3" />
                          </span>
                          <div className="min-w-0">
                            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">
                              {meta.label}
                            </p>
                            <p className="mt-0.5 text-xs leading-relaxed text-ink/80">
                              {memory.content}
                            </p>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </section>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
