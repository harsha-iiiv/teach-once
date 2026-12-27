import { Fragment, useEffect, useState } from "react";
import { useAction, useQuery } from "convex/react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Clapperboard,
  Clock3,
  ExternalLink,
  Eye,
  Info,
  Languages,
  ListChecks,
  Loader2,
  MousePointerClick,
  Play,
  Quote,
  Radio,
  SearchX,
  Send,
  ShieldCheck,
  Smartphone,
  Tablet,
  TriangleAlert,
  Volume2,
  Workflow,
  X,
  type LucideIcon,
} from "lucide-react";
import { api } from "../../convex/_generated/api";
import type { Doc, Id } from "../../convex/_generated/dataModel";

type Props = {
  procedureId: Id<"procedures">;
  onBack: () => void;
  onOpenGuide: () => void;
  onOpenLive: () => void;
};

type Procedure = Doc<"procedures">;
type ProcedureStep = Procedure["steps"][number];
type Toast = { kind: "success" | "info" | "error"; text: string };

const PROCEDURE_STATUS: Record<
  Procedure["status"],
  { label: string; className: string }
> = {
  draft: { label: "Draft", className: "bg-line/60 text-muted" },
  ready: { label: "Ready to send", className: "bg-amber-soft text-amber" },
  sent: { label: "Sent to parent", className: "bg-teal-soft text-teal" },
  completed: { label: "Completed", className: "bg-teal text-white" },
};

const STEP_STATUS: Record<
  ProcedureStep["status"],
  { label: string; className: string; icon: LucideIcon }
> = {
  verified: {
    label: "Verified",
    className: "bg-teal-soft text-teal",
    icon: BadgeCheck,
  },
  drifted: {
    label: "Drifted",
    className: "bg-amber-soft text-amber",
    icon: TriangleAlert,
  },
  pending: {
    label: "Pending",
    className: "bg-line/60 text-muted",
    icon: Clock3,
  },
};

function formatRelativeTime(timestamp: number): string {
  const diff = Math.max(0, Date.now() - timestamp);
  const minutes = Math.round(diff / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(timestamp).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
}

function hostnameOf(url: string): string | null {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return null;
  }
}

export default function ProcedureDetail({
  procedureId,
  onBack,
  onOpenGuide,
  onOpenLive,
}: Props) {
  const procedure = useQuery(api.procedures.get, { procedureId });
  const members = useQuery(api.members.list, {});
  const sendGuide = useAction(api.integrations.sendGuide);
  const generateVideo = useAction(api.integrations.generateVideo);

  const [sending, setSending] = useState(false);
  const [sendNote, setSendNote] = useState<{
    sent: boolean;
    message: string;
    provider: string;
  } | null>(null);
  const [sendError, setSendError] = useState<string | null>(null);
  const [generatingVideo, setGeneratingVideo] = useState(false);
  const [videoNote, setVideoNote] = useState<string | null>(null);
  const [videoError, setVideoError] = useState<string | null>(null);
  const [generatedVideoUrl, setGeneratedVideoUrl] = useState<string | null>(
    null,
  );
  const [toast, setToast] = useState<Toast | null>(null);

  useEffect(() => {
    if (!toast) return;
    const timeout = window.setTimeout(() => setToast(null), 4500);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  const parent = members?.find((m) => m.role === "parent");
  const kid = members?.find((m) => m.role === "kid");
  const parentName = parent?.name ?? "Amma";

  const handleSend = async () => {
    if (!parent) {
      setToast({
        kind: "error",
        text: "Parent profile isn't ready yet. Try again in a moment.",
      });
      return;
    }
    setSending(true);
    setSendError(null);
    try {
      const result = await sendGuide({
        procedureId,
        parentId: parent._id,
      });
      const message =
        result.message ??
        result.error ??
        (result.sent ? "Guide sent." : "Guide link ready.");
      setSendNote({
        sent: result.sent,
        message,
        provider: result.provider,
      });
      setToast({
        kind: result.sent ? "success" : result.error ? "error" : "info",
        text: message,
      });
    } catch (e) {
      const message =
        e instanceof Error ? e.message : "Could not send the guide.";
      setSendError(message);
      setToast({ kind: "error", text: message });
    } finally {
      setSending(false);
    }
  };

  const handleGenerateVideo = async () => {
    setGeneratingVideo(true);
    setVideoError(null);
    setVideoNote(null);
    try {
      const result = await generateVideo({ procedureId });
      if (result.videoUrl) {
        setGeneratedVideoUrl(result.videoUrl);
        setVideoNote("Video ready — watch it below.");
        setToast({ kind: "success", text: "Video generated." });
      } else if (result.error) {
        setVideoError(result.error);
        setToast({ kind: "error", text: result.error });
      } else {
        const demo = result.provider === "demo";
        setVideoNote(
          result.message ??
            (demo
              ? "Video rendering is in demo mode — connect Hedra to render a narrated video."
              : "The video renderer didn't return a file yet. Try again in a moment."),
        );
        setToast({
          kind: "info",
          text: demo
            ? "Video renderer is in demo mode."
            : "No video file returned yet.",
        });
      }
    } catch (e) {
      const message =
        e instanceof Error ? e.message : "Could not generate the video.";
      setVideoError(message);
      setToast({ kind: "error", text: message });
    } finally {
      setGeneratingVideo(false);
    }
  };

  if (procedure === undefined) {
    return (
      <div className="space-y-4">
        <div className="h-9 w-36 animate-pulse rounded-full bg-paper" />
        <div className="h-64 animate-pulse rounded-3xl bg-paper" />
        <div className="h-14 animate-pulse rounded-3xl bg-paper" />
        {[0, 1, 2].map((item) => (
          <div
            key={item}
            className="h-48 animate-pulse rounded-3xl bg-paper"
          />
        ))}
      </div>
    );
  }

  if (procedure === null) {
    return (
      <div className="mx-auto max-w-md rounded-3xl border border-line bg-paper p-8 text-center">
        <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-amber-soft text-amber">
          <SearchX className="h-5 w-5" />
        </span>
        <h1 className="mt-4 font-display text-2xl">Procedure not found</h1>
        <p className="mt-1 text-sm text-muted">
          It may have been removed, or the link is out of date.
        </p>
        <button
          type="button"
          onClick={onBack}
          className="mt-5 rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-cream"
        >
          Back to family
        </button>
      </div>
    );
  }

  const videoUrl = generatedVideoUrl ?? procedure.videoUrl ?? null;
  const totalSteps = procedure.steps.length;
  const verifiedCount = procedure.steps.filter(
    (step) => step.status === "verified",
  ).length;
  const driftedCount = procedure.steps.filter(
    (step) => step.status === "drifted",
  ).length;
  const pendingCount = procedure.steps.filter(
    (step) => step.status === "pending",
  ).length;
  const verifiedPercent =
    totalSteps > 0 ? Math.round((verifiedCount / totalSteps) * 100) : 0;
  const statusMeta = PROCEDURE_STATUS[procedure.status];
  const docHost = procedure.officialDocUrl
    ? hostnameOf(procedure.officialDocUrl)
    : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 rounded-full border border-line bg-paper px-3.5 py-1.5 text-sm text-muted transition hover:border-teal/40 hover:text-ink"
        >
          <ArrowLeft className="h-4 w-4" /> Back to family
        </button>
        <span className="inline-flex items-center gap-1.5 text-xs text-muted">
          <Clock3 className="h-3.5 w-3.5" /> Updated{" "}
          {formatRelativeTime(procedure.updatedAt)}
        </span>
      </div>

      <section className="relative overflow-hidden rounded-3xl border border-line bg-paper p-6 sm:p-8">
        <div
          className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-teal-soft/60 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-24 left-1/3 h-56 w-56 rounded-full bg-amber-soft/70 blur-3xl"
          aria-hidden="true"
        />
        <div className="relative">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-teal">
              Procedure graph
            </p>
            <span
              className={`rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide ${statusMeta.className}`}
            >
              {statusMeta.label}
            </span>
            {procedure.verifiedBy && (
              <span className="inline-flex items-center gap-1 rounded-full bg-teal-soft px-2.5 py-1 text-[11px] font-semibold text-teal">
                <BadgeCheck className="h-3.5 w-3.5" /> Verified
              </span>
            )}
          </div>

          <h1 className="mt-3 font-display text-3xl leading-tight sm:text-4xl">
            {procedure.title}
          </h1>
          <p className="mt-2 max-w-2xl text-muted">{procedure.description}</p>

          <div className="mt-5 grid gap-3 sm:grid-cols-[1fr_auto_1fr] sm:items-center">
            <div className="rounded-2xl border border-line/80 bg-cream/60 p-3">
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">
                Taught on
              </p>
              <p className="mt-1 flex items-center gap-2 text-sm font-medium">
                <Smartphone className="h-4 w-4 shrink-0 text-teal" />
                {procedure.sourceDevice}
              </p>
            </div>
            <div className="hidden justify-center sm:flex">
              <ArrowRight className="h-4 w-4 text-muted" aria-hidden="true" />
            </div>
            <div className="rounded-2xl border border-line/80 bg-cream/60 p-3">
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">
                Learns on
              </p>
              <p className="mt-1 flex items-center gap-2 text-sm font-medium">
                <Tablet className="h-4 w-4 shrink-0 text-amber" />
                {procedure.targetDevice}
              </p>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-cream px-3 py-1.5 text-muted">
              <Languages className="h-3.5 w-3.5 text-teal" /> Voice in{" "}
              {procedure.language}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-cream px-3 py-1.5 text-muted">
              <ListChecks className="h-3.5 w-3.5 text-teal" /> {totalSteps}{" "}
              step{totalSteps === 1 ? "" : "s"}
            </span>
            {kid && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-cream px-3 py-1.5 text-muted">
                <span className="grid h-4 w-4 place-items-center rounded-full bg-teal text-[9px] font-semibold text-white">
                  {kid.name.slice(0, 1)}
                </span>
                Taught by {kid.name}
              </span>
            )}
          </div>

          {procedure.verifiedBy && (
            <p className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-teal-soft/50 px-3 py-1.5 text-xs text-teal">
              <ShieldCheck className="h-3.5 w-3.5" /> {procedure.verifiedBy}
            </p>
          )}
        </div>
      </section>

      <section className="flex flex-wrap items-center gap-x-6 gap-y-3 rounded-3xl border border-line bg-paper px-5 py-4">
        <div className="flex items-center gap-2 text-sm font-medium">
          <Workflow className="h-4 w-4 text-teal" /> Graph health
        </div>
        <div className="flex flex-1 flex-wrap items-center gap-4 text-xs text-muted">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-teal" /> {verifiedCount}{" "}
            verified
          </span>
          {driftedCount > 0 && (
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-amber" /> {driftedCount}{" "}
              drifted
            </span>
          )}
          {pendingCount > 0 && (
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-muted/50" />{" "}
              {pendingCount} pending
            </span>
          )}
        </div>
        <div
          className="h-2 w-full max-w-[220px] overflow-hidden rounded-full bg-cream sm:w-40"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={verifiedPercent}
          aria-label="Verified steps"
        >
          <div
            className="h-full rounded-full bg-teal transition-all"
            style={{ width: `${verifiedPercent}%` }}
          />
        </div>
      </section>

      <section>
        <div className="mb-4">
          <h2 className="font-display text-2xl">The steps</h2>
          <p className="text-sm text-muted">
            Each step is a node: what to tap, where it lives, and what to say
            in English and Telugu.
          </p>
        </div>

        <ol className="space-y-3">
          {procedure.steps.map((step, index) => (
            <Fragment key={step.id}>
              <li>
                <StepCard
                  step={step}
                  index={index}
                  targetName={parentName}
                />
              </li>
              {index < procedure.steps.length - 1 && (
                <li aria-hidden="true" className="flex justify-center">
                  <span className="flex flex-col items-center text-muted/50">
                    <span className="h-1.5 w-px bg-line" />
                    <ChevronDown className="h-4 w-4" />
                    <span className="h-1.5 w-px bg-line" />
                  </span>
                </li>
              )}
            </Fragment>
          ))}
        </ol>
      </section>

      {procedure.officialDocUrl && (
        <section className="flex flex-col gap-4 rounded-3xl border border-line bg-paper p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div className="flex items-start gap-3">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-teal-soft text-teal">
              <BookOpen className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-teal">
                Official reference
              </p>
              <h2 className="mt-0.5 font-display text-xl">
                {procedure.officialDocTitle ?? "Official documentation"}
              </h2>
              <p className="mt-0.5 text-xs text-muted">
                {docHost ? `${docHost} · ` : ""}Checked against the official
                steps before {parentName} sees them.
              </p>
            </div>
          </div>
          <a
            href={procedure.officialDocUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full border border-teal/30 bg-teal-soft/50 px-4 py-2 text-sm font-medium text-teal transition hover:bg-teal-soft"
          >
            Open official doc <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </section>
      )}

      <section className="rounded-3xl border border-line bg-paper p-5 sm:p-6">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-teal">
          Share &amp; verify
        </p>
        <h2 className="mt-1 font-display text-2xl">
          Ready for {parentName}?
        </h2>
        <p className="mt-1 max-w-xl text-sm text-muted">
          Send the guide to {parentName}&apos;s {parent?.device ?? "phone"},
          render a narrated video, or open the guide yourself first.
        </p>

        <div className="mt-5 flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={handleSend}
            disabled={sending || !parent}
            className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-cream transition hover:bg-ink/90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {sending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
            {sending ? "Sending…" : `Send to ${parentName}`}
          </button>
          <button
            type="button"
            onClick={handleGenerateVideo}
            disabled={generatingVideo}
            className="inline-flex items-center gap-2 rounded-full border border-line bg-cream px-5 py-2.5 text-sm font-medium transition hover:border-teal/40 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {generatingVideo ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Clapperboard className="h-4 w-4 text-teal" />
            )}
            {generatingVideo ? "Generating video…" : "Generate video"}
          </button>
          <button
            type="button"
            onClick={onOpenGuide}
            className="inline-flex items-center gap-2 rounded-full bg-teal px-5 py-2.5 text-sm font-medium text-white transition hover:bg-teal/90"
          >
            <Eye className="h-4 w-4" /> Open parent guide
          </button>
          <button
            type="button"
            onClick={onOpenLive}
            className="inline-flex items-center gap-2 rounded-full border border-line px-5 py-2.5 text-sm font-medium transition hover:border-teal/40"
          >
            <Radio className="h-4 w-4 text-amber" /> Live progress
          </button>
        </div>

        {sendNote && (
          <p
            className={`mt-4 flex items-start gap-2 rounded-2xl px-4 py-3 text-sm ${
              sendNote.sent
                ? "bg-teal-soft/60 text-teal"
                : "bg-amber-soft/70 text-amber"
            }`}
            role="status"
          >
            {sendNote.sent ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            ) : (
              <Info className="mt-0.5 h-4 w-4 shrink-0" />
            )}
            <span>
              <span className="font-medium">{sendNote.message}</span>{" "}
              <span className="opacity-70">
                ({sendNote.provider === "demo" ? "demo mode" : sendNote.provider})
              </span>
            </span>
          </p>
        )}
        {sendError && (
          <p
            role="alert"
            className="mt-4 rounded-2xl bg-rose-soft px-4 py-3 text-sm text-rose"
          >
            {sendError}
          </p>
        )}

        {videoError && (
          <p
            role="alert"
            className="mt-3 rounded-2xl bg-rose-soft px-4 py-3 text-sm text-rose"
          >
            {videoError}
          </p>
        )}
        {videoNote && (
          <p
            className="mt-3 flex items-start gap-2 rounded-2xl bg-cream px-4 py-3 text-sm text-muted"
            role="status"
          >
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber" />
            {videoNote}
          </p>
        )}
        {videoUrl && (
          <div className="mt-4 overflow-hidden rounded-2xl border border-line bg-ink">
            <video src={videoUrl} controls className="aspect-video w-full" />
          </div>
        )}
      </section>

      {procedure.transcript && (
        <section className="rounded-3xl border border-line bg-paper p-5 sm:p-6">
          <div className="flex items-center gap-2.5">
            <span className="grid h-8 w-8 place-items-center rounded-xl bg-amber-soft text-amber">
              <Quote className="h-4 w-4" />
            </span>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted">
                Original narration
              </p>
              <p className="text-sm font-medium">
                In {kid?.name ?? "the teacher"}&apos;s words
              </p>
            </div>
          </div>
          <blockquote className="mt-3 border-l-2 border-amber/50 pl-4 text-sm italic leading-relaxed text-muted">
            “{procedure.transcript}”
          </blockquote>
        </section>
      )}

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fade-up fixed bottom-6 left-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2"
        >
          <div
            className={`flex items-start gap-3 rounded-2xl border px-4 py-3 shadow-xl ${
              toast.kind === "success"
                ? "border-teal/40 bg-ink text-cream"
                : toast.kind === "error"
                  ? "border-rose/40 bg-rose text-white"
                  : "border-line bg-paper text-ink"
            }`}
          >
            {toast.kind === "success" ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-soft" />
            ) : toast.kind === "error" ? (
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            ) : (
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber" />
            )}
            <p className="flex-1 text-sm">{toast.text}</p>
            <button
              type="button"
              onClick={() => setToast(null)}
              aria-label="Dismiss notification"
              className="rounded-full p-0.5 opacity-70 transition hover:opacity-100"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function StepCard({
  step,
  index,
  targetName,
}: {
  step: ProcedureStep;
  index: number;
  targetName: string;
}) {
  const status = STEP_STATUS[step.status];
  const StatusIcon = status.icon;
  const drifted = step.status === "drifted";

  return (
    <article
      className={`relative overflow-hidden rounded-3xl border bg-paper p-5 transition sm:p-6 ${
        drifted ? "border-amber/40" : "border-line"
      }`}
    >
      {drifted && (
        <span
          className="absolute inset-y-0 left-0 w-1 bg-amber"
          aria-hidden="true"
        />
      )}
      <div className="flex items-start gap-4">
        <span
          className={`grid h-10 w-10 shrink-0 place-items-center rounded-2xl font-display text-lg font-semibold ${
            drifted ? "bg-amber text-white" : "bg-ink text-cream"
          }`}
        >
          {index + 1}
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-display text-xl">{step.title}</h3>
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${status.className}`}
            >
              <StatusIcon className="h-3 w-3" /> {status.label}
            </span>
            <span className="ml-auto hidden rounded-full bg-cream px-2 py-0.5 font-mono text-[10px] text-muted sm:inline">
              screen · {step.screen}
            </span>
          </div>
          <p className="mt-1.5 text-sm text-muted">{step.intent}</p>

          <div className="mt-4 rounded-2xl border border-line/80 bg-cream/60 p-3.5">
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">
              Target on {targetName}&apos;s phone
            </p>
            <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1.5 text-sm">
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-paper px-2.5 py-1 font-semibold shadow-sm ring-1 ring-line">
                <MousePointerClick className="h-3.5 w-3.5 text-teal" />
                {step.targetLabel}
              </span>
              <span className="text-muted">{step.targetDescription}</span>
            </p>
            {step.fallbackLabels.length > 0 && (
              <p className="mt-2.5 flex flex-wrap items-center gap-1.5 text-[11px] text-muted">
                <span className="font-medium">Recovery labels:</span>
                {step.fallbackLabels.map((label) => (
                  <span
                    key={label}
                    className="rounded-full bg-paper px-2 py-0.5 ring-1 ring-line/80"
                  >
                    {label}
                  </span>
                ))}
              </p>
            )}
          </div>

          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            <VoiceLine
              lang="EN"
              text={step.voiceLineEn}
              code="en-US"
              tone="teal"
            />
            <VoiceLine
              lang="TE"
              text={step.voiceLineTe}
              code="te-IN"
              tone="amber"
            />
          </div>

          {drifted && (
            <p className="mt-3 flex items-start gap-2 rounded-2xl bg-amber-soft/70 px-3 py-2 text-xs text-amber">
              <TriangleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              The interface changed — the recovery rule now points{" "}
              {targetName} to “{step.targetLabel}”.
            </p>
          )}
        </div>
      </div>
    </article>
  );
}

function VoiceLine({
  lang,
  text,
  code,
  tone,
}: {
  lang: "EN" | "TE";
  text: string;
  code: string;
  tone: "teal" | "amber";
}) {
  const [speaking, setSpeaking] = useState(false);
  const canSpeak =
    typeof window !== "undefined" && "speechSynthesis" in window;

  const speak = () => {
    if (!canSpeak) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = code;
    utterance.rate = 0.95;
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  return (
    <div
      className={`rounded-2xl px-3.5 py-3 ${
        tone === "teal" ? "bg-teal-soft/50" : "bg-amber-soft/60"
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <span
          className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white ${
            tone === "teal" ? "bg-teal" : "bg-amber"
          }`}
        >
          <Volume2 className="h-3 w-3" /> {lang}
        </span>
        {canSpeak && (
          <button
            type="button"
            onClick={speak}
            aria-label={`Play ${
              lang === "EN" ? "English" : "Telugu"
            } voice line`}
            className="rounded-full p-1 text-muted transition hover:bg-white/70 hover:text-ink"
          >
            <Play
              className={`h-3.5 w-3.5 ${speaking ? "animate-pulse" : ""}`}
            />
          </button>
        )}
      </div>
      <p className="mt-1.5 text-sm leading-relaxed">{text}</p>
    </div>
  );
}
