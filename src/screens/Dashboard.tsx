import { useMutation, useQuery } from "convex/react";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Brain,
  Check,
  CheckCheck,
  ChevronRight,
  CircleAlert,
  Heart,
  Languages,
  ListChecks,
  Mic,
  PartyPopper,
  PlayCircle,
  Plus,
  Radio,
  RefreshCw,
  Smartphone,
  Sparkles,
  Trophy,
  Users,
  Workflow,
  type LucideIcon,
} from "lucide-react";
import { api } from "../../convex/_generated/api";
import type { Id } from "../../convex/_generated/dataModel";

type Props = {
  onOpenProcedure: (id: Id<"procedures">) => void;
  onTeach: () => void;
  onOpenGuide: (id: Id<"procedures">) => void;
  onWatchDemo: (id: Id<"procedures">) => void;
  onOpenLive: (id: Id<"procedures">) => void;
};

const FAMILY_NAME = "The Reddy family";

const STATUS_META: Record<
  string,
  { label: string; className: string; dot: string }
> = {
  draft: {
    label: "Draft",
    className: "bg-line/60 text-muted",
    dot: "bg-muted",
  },
  ready: {
    label: "Ready",
    className: "bg-amber-soft text-amber",
    dot: "bg-amber",
  },
  sent: {
    label: "In progress",
    className: "bg-teal-soft text-teal",
    dot: "bg-teal",
  },
  completed: {
    label: "Completed",
    className: "bg-teal-soft text-teal",
    dot: "bg-teal",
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

function shortDevice(device: string): string {
  return device.split("·")[0].trim();
}

function timeAgo(ts: number): string {
  const minutes = Math.round((Date.now() - ts) / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  return `${days}d ago`;
}

function DashboardSkeleton() {
  return (
    <div className="space-y-8">
      <div className="grid gap-6 lg:grid-cols-[1.35fr_1fr]">
        <div className="h-[360px] animate-pulse rounded-[2rem] border border-line bg-paper" />
        <div className="h-[360px] animate-pulse rounded-[2rem] border border-line bg-paper" />
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="h-60 animate-pulse rounded-3xl border border-line bg-paper"
          />
        ))}
      </div>
    </div>
  );
}

export default function Dashboard({
  onOpenProcedure,
  onTeach,
  onOpenGuide,
  onWatchDemo,
  onOpenLive,
}: Props) {
  const members = useQuery(api.members.list, {});
  const procedures = useQuery(api.procedures.list, {});
  const notifications = useQuery(api.notifications.list, {});
  const markRead = useMutation(api.notifications.markRead);

  const parent = members?.find((m) => m.role === "parent");
  const kid = members?.find((m) => m.role === "kid");
  const memories = useQuery(
    api.members.memories,
    parent ? { memberId: parent._id } : "skip",
  );

  if (
    members === undefined ||
    procedures === undefined ||
    (members.length === 0 && procedures.length === 0)
  ) {
    return <DashboardSkeleton />;
  }

  const parentName = parent?.name ?? "Amma";
  const parentLanguage = parent?.language ?? "Telugu";
  const parentDevice = shortDevice(parent?.device ?? "Galaxy S24");
  const featuredProcedure =
    procedures.find((p) => p.status === "ready") ??
    procedures.find((p) => p.status === "sent") ??
    procedures[0];
  const phonepeProcedure = procedures.find((p) =>
    /send money/i.test(p.title),
  );
  const liveProcedure = procedures.find((p) => p.status === "sent");
  const unreadCount = (notifications ?? []).filter((n) => !n.read).length;
  const memoryList = memories ?? [];

  const howItWorks: Array<{
    step: string;
    title: string;
    body: string;
    icon: LucideIcon;
    tone: string;
  }> = [
    {
      step: "01",
      title: "Record",
      body: "Film a 30-second demo on your phone and narrate it once.",
      icon: Mic,
      tone: "bg-teal-soft text-teal",
    },
    {
      step: "02",
      title: "Procedure graph",
      body: "We turn it into steps, targets, voice lines, and fallback labels.",
      icon: Workflow,
      tone: "bg-amber-soft text-amber",
    },
    {
      step: "03",
      title: "Guide",
      body: `${parentName} gets it in ${parentLanguage} on her ${parentDevice}, with voice guidance.`,
      icon: Smartphone,
      tone: "bg-teal-soft text-teal",
    },
    {
      step: "04",
      title: "Recover",
      body: "If a button moves, the guide finds it again and keeps going.",
      icon: RefreshCw,
      tone: "bg-rose-soft text-rose",
    },
  ];

  return (
    <div className="space-y-10 sm:space-y-12">
      {/* Hero + family */}
      <section className="grid gap-6 lg:grid-cols-[1.35fr_1fr] lg:items-stretch">
        <div className="relative overflow-hidden rounded-[2rem] border border-line bg-paper p-6 sm:p-9 lg:p-10">
          <div
            aria-hidden
            className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-amber-soft/70 blur-3xl"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute -bottom-28 -left-16 h-64 w-64 rounded-full bg-teal-soft/60 blur-3xl"
          />
          <div
            aria-hidden
            className="grain pointer-events-none absolute inset-0 opacity-50"
          />

          <div className="relative">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-cream/80 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-teal">
                <Sparkles className="h-3.5 w-3.5" />
                {FAMILY_NAME}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-soft/70 px-3 py-1 text-[11px] font-medium text-teal">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-teal opacity-60" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-teal" />
                </span>
                Realtime family help
              </span>
            </div>

            <h1 className="mt-5 font-display text-[2.5rem] leading-[1.04] tracking-tight sm:text-6xl">
              Teach it once.
              <br />
              <span className="italic text-teal">
                They&apos;ll do it themselves.
              </span>
            </h1>

            <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-muted sm:text-base">
              Record a 30-second demo on your phone. {parentName} gets a
              step-by-step guide in {parentLanguage}, on her {parentDevice},
              that recovers when the interface changes.
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <button
                type="button"
                onClick={onTeach}
                className="group inline-flex items-center justify-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-medium text-cream shadow-sm transition hover:bg-ink/90 hover:shadow-md"
              >
                <Plus className="h-4 w-4" />
                Teach a new task
                <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
              </button>
              {featuredProcedure && (
                <button
                  type="button"
                  onClick={() => onWatchDemo(featuredProcedure._id)}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-teal px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-teal/90 hover:shadow-md"
                >
                  <PlayCircle className="h-4 w-4" />
                  Watch the 30-second demo
                </button>
              )}
              {phonepeProcedure && phonepeProcedure._id !== featuredProcedure?._id && (
                <button
                  type="button"
                  onClick={() => onWatchDemo(phonepeProcedure._id)}
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-teal/30 bg-teal-soft/60 px-5 py-3 text-sm font-semibold text-teal transition hover:bg-teal hover:text-white"
                >
                  <PlayCircle className="h-4 w-4" />
                  Watch the PhonePe demo
                </button>
              )}
              {featuredProcedure && (
                <button
                  type="button"
                  onClick={() => onOpenGuide(featuredProcedure._id)}
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-line bg-cream/70 px-5 py-3 text-sm font-medium transition hover:border-teal/40 hover:bg-cream"
                >
                  <BookOpen className="h-4 w-4 text-teal" />
                  Open {parentName}&apos;s guide
                </button>
              )}
            </div>
            {featuredProcedure && (
              <p className="mt-3 text-xs leading-relaxed text-muted">
                <span className="font-medium text-ink/80">
                  Watch the 30-second demo
                </span>{" "}
                opens {parentName}&apos;s phone and plays “{featuredProcedure.title}”
                for you — wrong tap, renamed button, Telugu recovery line and
                all.
                {phonepeProcedure &&
                  phonepeProcedure._id !== featuredProcedure._id && (
                    <>
                      {" "}
                      <span className="font-medium text-ink/80">
                        Watch the PhonePe demo
                      </span>{" "}
                      plays “{phonepeProcedure.title}” — the milkman payment
                      with a renamed payee.
                    </>
                  )}
              </p>
            )}

            <div className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted">
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-teal" />
                Voice guidance in {parentLanguage}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-teal" />
                Recovers when labels move
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-teal" />
                No phone call needed
              </span>
            </div>
          </div>
        </div>

        <aside className="flex flex-col rounded-[2rem] border border-line bg-paper p-6 sm:p-7">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">
                The family
              </p>
              <h2 className="mt-1 font-display text-2xl">
                Two phones, one playbook
              </h2>
            </div>
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-cream text-teal">
              <Users className="h-5 w-5" />
            </span>
          </div>

          <div className="mt-5 space-y-3">
            {members.map((member) => (
              <div
                key={member._id}
                className="flex items-center gap-3.5 rounded-2xl border border-line/70 bg-cream/60 p-3.5"
              >
                <span
                  className="grid h-12 w-12 shrink-0 place-items-center rounded-full font-display text-lg font-semibold text-white shadow-sm ring-2 ring-paper"
                  style={{ background: member.avatarColor }}
                  aria-hidden
                >
                  {member.name.slice(0, 1)}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <p className="truncate font-semibold">{member.name}</p>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                        member.role === "kid"
                          ? "bg-teal-soft text-teal"
                          : "bg-amber-soft text-amber"
                      }`}
                    >
                      {member.role === "kid" ? "Teacher" : "Learner"}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs leading-relaxed text-muted">
                    {member.device} · {member.os}
                  </p>
                  <p className="mt-0.5 flex items-center gap-1 text-xs text-muted">
                    <Languages className="h-3 w-3" />
                    {member.language}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 grid grid-cols-3 gap-2">
            <div className="rounded-2xl bg-cream/70 px-3 py-2.5 text-center">
              <p className="font-display text-xl leading-none">
                {procedures.length}
              </p>
              <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">
                Guides
              </p>
            </div>
            <div className="rounded-2xl bg-cream/70 px-3 py-2.5 text-center">
              <p className="font-display text-xl leading-none">
                {memoryList.length}
              </p>
              <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">
                Memories
              </p>
            </div>
            <div className="rounded-2xl bg-cream/70 px-3 py-2.5 text-center">
              <p className="font-display text-xl leading-none">
                {(notifications ?? []).length}
              </p>
              <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">
                Wins
              </p>
            </div>
          </div>

          {kid && parent && (
            <div className="mt-auto pt-5">
              <div className="flex items-center justify-between gap-2 rounded-2xl bg-ink px-4 py-3 text-cream">
                <div className="min-w-0">
                  <p className="truncate text-xs font-medium">
                    {kid.name} teaches
                  </p>
                  <p className="truncate text-[11px] text-cream/60">
                    {shortDevice(kid.device)}
                  </p>
                </div>
                <ArrowRight className="mx-1 h-4 w-4 shrink-0 text-amber" />
                <div className="min-w-0 text-right">
                  <p className="truncate text-xs font-medium">
                    {parent.name} learns
                  </p>
                  <p className="truncate text-[11px] text-cream/60">
                    {shortDevice(parent.device)}
                  </p>
                </div>
              </div>
            </div>
          )}
        </aside>
      </section>

      {liveProcedure && (
        <button
          type="button"
          onClick={() => onOpenLive(liveProcedure._id)}
          className="group flex w-full flex-wrap items-center gap-3 rounded-2xl border border-teal/25 bg-teal-soft/50 px-5 py-3.5 text-left transition hover:border-teal/50 hover:bg-teal-soft"
        >
          <span className="relative flex h-2.5 w-2.5 shrink-0">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-teal opacity-60" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-teal" />
          </span>
          <span className="min-w-0 flex-1 text-sm">
            <span className="font-semibold text-ink">Live now:</span>{" "}
            <span className="text-ink/80">
              {parentName} is using “{liveProcedure.title}” on her{" "}
              {parentDevice}.
            </span>
          </span>
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-teal">
            Watch live
            <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
          </span>
        </button>
      )}

      {/* Guides */}
      <section>
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-teal">
              Guides
            </p>
            <h2 className="mt-1 font-display text-3xl">
              Your family&apos;s guides
            </h2>
            <p className="mt-1 max-w-xl text-sm text-muted">
              Every guide is a procedure graph — steps, voice lines, and
              recovery rules.
            </p>
          </div>
          <button
            type="button"
            onClick={onTeach}
            className="inline-flex items-center gap-1.5 rounded-full border border-line bg-paper px-4 py-2 text-xs font-medium transition hover:border-teal/40 hover:bg-cream"
          >
            <Plus className="h-3.5 w-3.5" />
            New guide
          </button>
        </div>

        {procedures.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-line bg-paper/70 p-10 text-center">
            <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-teal-soft text-teal">
              <Mic className="h-5 w-5" />
            </span>
            <h3 className="mt-4 font-display text-2xl">No guides yet</h3>
            <p className="mx-auto mt-1 max-w-sm text-sm text-muted">
              Record your first 30-second demo and we&apos;ll turn it into a
              step-by-step guide for {parentName}.
            </p>
            <button
              type="button"
              onClick={onTeach}
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-cream"
            >
              <Plus className="h-4 w-4" />
              Teach a new task
            </button>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {procedures.map((procedure, index) => {
              const status = STATUS_META[procedure.status] ?? STATUS_META.draft;
              return (
                <article
                  key={procedure._id}
                  className="fade-up group flex flex-col rounded-3xl border border-line bg-paper p-5 transition duration-200 hover:-translate-y-0.5 hover:border-teal/30 hover:shadow-[0_18px_40px_-24px_rgba(28,25,23,0.35)]"
                  style={{ animationDelay: `${index * 60}ms` }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide ${status.className}`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${status.dot} ${
                          procedure.status === "sent" ? "animate-pulse" : ""
                        }`}
                      />
                      {status.label}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs text-muted">
                      <ListChecks className="h-3.5 w-3.5" />
                      {procedure.steps.length} steps
                    </span>
                  </div>

                  <h3 className="mt-3 font-display text-xl leading-snug">
                    {procedure.title}
                  </h3>
                  <p className="mt-1.5 line-clamp-2 flex-1 text-sm leading-relaxed text-muted">
                    {procedure.description}
                  </p>

                  <div className="mt-4 flex items-center gap-1" aria-hidden>
                    {procedure.steps.map((step) => (
                      <span
                        key={step.id}
                        title={`${step.title} · ${step.status}`}
                        className={`h-1.5 flex-1 rounded-full ${
                          step.status === "verified"
                            ? "bg-teal"
                            : step.status === "drifted"
                              ? "bg-amber"
                              : "bg-line"
                        }`}
                      />
                    ))}
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted">
                    <span className="inline-flex items-center gap-1 font-medium text-ink/80">
                      <Smartphone className="h-3.5 w-3.5" />
                      {shortDevice(procedure.sourceDevice)}
                    </span>
                    <ArrowRight className="h-3 w-3 text-muted/70" />
                    <span className="inline-flex items-center gap-1 font-medium text-ink/80">
                      <Smartphone className="h-3.5 w-3.5" />
                      {shortDevice(procedure.targetDevice)}
                    </span>
                    <span className="ml-auto rounded-full bg-cream px-2 py-0.5 text-[11px]">
                      {procedure.language}
                    </span>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2 border-t border-line/70 pt-4">
                    <button
                      type="button"
                      onClick={() => onOpenProcedure(procedure._id)}
                      className="inline-flex items-center gap-1.5 rounded-full bg-ink px-3.5 py-1.5 text-xs font-medium text-cream transition hover:bg-ink/90"
                    >
                      Open guide
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onWatchDemo(procedure._id)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-teal/30 bg-teal-soft/50 px-3.5 py-1.5 text-xs font-medium text-teal transition hover:bg-teal hover:text-white"
                    >
                      <PlayCircle className="h-3.5 w-3.5" />
                      Watch demo
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenGuide(procedure._id)}
                      className="rounded-full border border-line px-3.5 py-1.5 text-xs font-medium transition hover:border-teal/40 hover:bg-cream"
                    >
                      Parent view
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenLive(procedure._id)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-line px-3.5 py-1.5 text-xs font-medium transition hover:border-teal/40 hover:bg-cream"
                    >
                      <Radio className="h-3.5 w-3.5 text-teal" />
                      Live
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Memory + wins */}
      <section className="grid gap-6 lg:grid-cols-[1.25fr_1fr]">
        <div className="flex flex-col rounded-[2rem] border border-line bg-paper p-6 sm:p-7">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-teal-soft text-teal">
                <Brain className="h-5 w-5" />
              </span>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-teal">
                  Supermemory
                </p>
                <h2 className="font-display text-2xl">
                  {parentName}&apos;s memory
                </h2>
              </div>
            </div>
            {memories !== undefined && memories.length > 0 && (
              <span className="shrink-0 rounded-full bg-cream px-2.5 py-1 text-[11px] font-medium text-muted">
                {memories.length} memories
              </span>
            )}
          </div>

          <p className="mt-3 text-sm leading-relaxed text-muted">
            What Teach Once remembers about {parentName}, so every guide fits
            the way she actually uses her phone.
          </p>

          {memories === undefined ? (
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {[0, 1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-24 animate-pulse rounded-2xl bg-cream"
                />
              ))}
            </div>
          ) : memoryList.length === 0 ? (
            <p className="mt-5 rounded-2xl border border-dashed border-line bg-cream/50 p-5 text-sm text-muted">
              No memories yet. They&apos;ll appear here as {parentName} uses her
              guides.
            </p>
          ) : (
            <ul className="mt-5 grid gap-3 sm:grid-cols-2">
              {memoryList.map((memory) => {
                const meta = MEMORY_META[memory.kind] ?? MEMORY_META.preference;
                const Icon = meta.icon;
                return (
                  <li
                    key={memory._id}
                    className="rounded-2xl border border-line/70 bg-cream/60 p-4"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className={`grid h-7 w-7 place-items-center rounded-lg ${meta.tone}`}
                      >
                        <Icon className="h-3.5 w-3.5" />
                      </span>
                      <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted">
                        {meta.label}
                      </span>
                    </div>
                    <p className="mt-2.5 text-sm leading-relaxed text-ink/90">
                      {memory.content}
                    </p>
                  </li>
                );
              })}
            </ul>
          )}

          <p className="mt-5 flex items-start gap-2 text-xs leading-relaxed text-muted">
            <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber" />
            Supermemory learns from every session — a renamed button, a
            preferred language, a struggle — and feeds it into the next guide.
          </p>
        </div>

        <div className="flex flex-col rounded-[2rem] border border-line bg-paper p-6 sm:p-7">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-amber-soft text-amber">
                <Trophy className="h-5 w-5" />
              </span>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-amber">
                  Wins
                </p>
                <h2 className="font-display text-2xl">Small victories</h2>
              </div>
            </div>
            {unreadCount > 0 && (
              <span className="shrink-0 rounded-full bg-amber-soft px-2.5 py-1 text-[11px] font-semibold text-amber">
                {unreadCount} new
              </span>
            )}
          </div>

          <p className="mt-3 text-sm leading-relaxed text-muted">
            Every time {parentName} finishes a guide on her own. Tap a win to
            mark it read.
          </p>

          {notifications === undefined ? (
            <div className="mt-5 space-y-2.5">
              {[0, 1].map((i) => (
                <div
                  key={i}
                  className="h-16 animate-pulse rounded-2xl bg-cream"
                />
              ))}
            </div>
          ) : notifications.length === 0 ? (
            <div className="mt-5 flex flex-1 flex-col items-center justify-center rounded-2xl border border-dashed border-line bg-cream/50 p-6 text-center">
              <PartyPopper className="h-6 w-6 text-amber" />
              <p className="mt-2 text-sm font-medium">No wins yet</p>
              <p className="mt-1 text-xs leading-relaxed text-muted">
                They&apos;ll land here the moment {parentName} finishes a guide
                without calling.
              </p>
            </div>
          ) : (
            <ul className="mt-5 space-y-2.5">
              {notifications.map((n) => (
                <li key={n._id}>
                  <button
                    type="button"
                    onClick={() => {
                      if (!n.read) {
                        void markRead({ notificationId: n._id }).catch(
                          () => undefined,
                        );
                      }
                    }}
                    disabled={n.read}
                    aria-label={
                      n.read
                        ? `${n.title} — read`
                        : `${n.title} — tap to mark read`
                    }
                    className={`flex w-full items-start gap-3 rounded-2xl border p-3.5 text-left transition ${
                      n.read
                        ? "border-line/60 bg-cream/40"
                        : "border-amber/30 bg-amber-soft/40 hover:border-amber/50 hover:bg-amber-soft/70"
                    }`}
                  >
                    <span
                      className={`mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full ${
                        n.read
                          ? "bg-cream text-muted"
                          : "bg-amber text-white shadow-sm"
                      }`}
                    >
                      {n.read ? (
                        <CheckCheck className="h-4 w-4" />
                      ) : (
                        <PartyPopper className="h-4 w-4" />
                      )}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center justify-between gap-2">
                        <span
                          className={`truncate text-sm font-semibold ${
                            n.read ? "text-ink/70" : "text-ink"
                          }`}
                        >
                          {n.title}
                        </span>
                        <span className="shrink-0 text-[11px] text-muted">
                          {timeAgo(n.createdAt)}
                        </span>
                      </span>
                      <span
                        className={`mt-0.5 block text-xs leading-relaxed ${
                          n.read ? "text-muted" : "text-ink/75"
                        }`}
                      >
                        {n.body}
                      </span>
                      {!n.read && (
                        <span className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-medium text-amber">
                          <span className="h-1.5 w-1.5 rounded-full bg-amber" />
                          Tap to mark read
                        </span>
                      )}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}

          <p className="mt-auto flex items-center gap-2 pt-5 text-xs text-muted">
            <CheckCheck className="h-3.5 w-3.5 shrink-0 text-teal" />
            Wins arrive automatically — no need to refresh.
          </p>
        </div>
      </section>

      {/* How it works */}
      <section className="rounded-[2rem] border border-line bg-paper p-6 sm:p-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-teal">
              How it works
            </p>
            <h2 className="mt-1 font-display text-3xl">
              From a 30-second demo to done
            </h2>
          </div>
          <p className="text-xs text-muted">
            Record → Procedure graph → Guide → Recover
          </p>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {howItWorks.map((item, index) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="relative rounded-2xl border border-line/70 bg-cream/50 p-4"
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`grid h-9 w-9 place-items-center rounded-xl ${item.tone}`}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <span className="font-display text-sm text-muted/70">
                    {item.step}
                  </span>
                </div>
                <h3 className="mt-3 font-display text-lg">{item.title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-muted">
                  {item.body}
                </p>
                {index < howItWorks.length - 1 && (
                  <span
                    aria-hidden
                    className="absolute -right-1.5 top-1/2 z-10 hidden h-6 w-6 -translate-y-1/2 place-items-center rounded-full border border-line bg-paper text-muted lg:grid"
                  >
                    <ChevronRight className="h-3.5 w-3.5" />
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
