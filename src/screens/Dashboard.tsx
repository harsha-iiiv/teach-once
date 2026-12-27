import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import type { Id } from "../../convex/_generated/dataModel";

type Props = {
  onOpenProcedure: (id: Id<"procedures">) => void;
  onTeach: () => void;
  onOpenGuide: (id: Id<"procedures">) => void;
  onOpenLive: (id: Id<"procedures">) => void;
};

export default function Dashboard({
  onOpenProcedure,
  onTeach,
  onOpenGuide,
  onOpenLive,
}: Props) {
  const members = useQuery(api.members.list, {});
  const procedures = useQuery(api.procedures.list, {});
  const notifications = useQuery(api.notifications.list, {});

  if (members === undefined || procedures === undefined) {
    return (
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="h-40 animate-pulse rounded-3xl bg-paper" />
        <div className="h-40 animate-pulse rounded-3xl bg-paper" />
      </div>
    );
  }

  const kid = members.find((m) => m.role === "kid");
  const parent = members.find((m) => m.role === "parent");

  return (
    <div className="space-y-8">
      <section className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
        <div className="rounded-3xl border border-line bg-paper p-6 sm:p-8">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-teal">
            The Reddy family
          </p>
          <h1 className="mt-3 font-display text-4xl leading-tight sm:text-5xl">
            Teach it once.
            <br />
            <span className="text-teal">They&apos;ll do it themselves.</span>
          </h1>
          <p className="mt-4 max-w-xl text-muted">
            Record a 30-second demo on your phone. {parent?.name ?? "Your parent"}{" "}
            gets a step-by-step guide in {parent?.language ?? "their language"},
            on their {parent?.device ?? "phone"}, that recovers when the
            interface changes.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={onTeach}
              className="rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-cream transition hover:bg-ink/90"
            >
              Teach a new task
            </button>
            {procedures[0] && (
              <button
                type="button"
                onClick={() => onOpenGuide(procedures[0]._id)}
                className="rounded-full border border-line bg-cream px-5 py-2.5 text-sm font-medium transition hover:border-teal/40"
              >
                Open {parent?.name ?? "parent"}&apos;s guide
              </button>
            )}
          </div>
        </div>

        <div className="rounded-3xl border border-line bg-paper p-6">
          <h2 className="text-sm font-semibold uppercase tracking-[0.16em] text-muted">
            The family
          </h2>
          <div className="mt-4 space-y-3">
            {members.map((member) => (
              <div
                key={member._id}
                className="flex items-center gap-3 rounded-2xl border border-line/70 bg-cream/60 p-3"
              >
                <span
                  className="grid h-10 w-10 place-items-center rounded-full text-sm font-semibold text-white"
                  style={{ background: member.avatarColor }}
                >
                  {member.name.slice(0, 1)}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">
                    {member.name}{" "}
                    <span className="font-normal text-muted">
                      · {member.role === "kid" ? "Teacher" : "Learner"}
                    </span>
                  </p>
                  <p className="truncate text-xs text-muted">
                    {member.device} · {member.os} · {member.language}
                  </p>
                </div>
              </div>
            ))}
          </div>
          {kid && parent && (
            <p className="mt-4 text-xs text-muted">
              {kid.name} teaches on {kid.device}. {parent.name} learns on{" "}
              {parent.device}.
            </p>
          )}
        </div>
      </section>

      <section>
        <div className="mb-4 flex items-end justify-between">
          <div>
            <h2 className="font-display text-2xl">Your family&apos;s guides</h2>
            <p className="text-sm text-muted">
              Every guide is a procedure graph — steps, voice lines, and
              recovery rules.
            </p>
          </div>
        </div>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {procedures.map((procedure) => (
            <article
              key={procedure._id}
              className="flex flex-col rounded-3xl border border-line bg-paper p-5 transition hover:-translate-y-0.5 hover:shadow-lg"
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide ${
                    procedure.status === "completed"
                      ? "bg-teal-soft text-teal"
                      : procedure.status === "ready"
                        ? "bg-amber-soft text-amber"
                        : "bg-line/60 text-muted"
                  }`}
                >
                  {procedure.status}
                </span>
                <span className="text-xs text-muted">
                  {procedure.steps.length} steps
                </span>
              </div>
              <h3 className="mt-3 font-display text-xl">{procedure.title}</h3>
              <p className="mt-1 flex-1 text-sm text-muted">
                {procedure.description}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => onOpenProcedure(procedure._id)}
                  className="rounded-full bg-ink px-3.5 py-1.5 text-xs font-medium text-cream"
                >
                  Open guide
                </button>
                <button
                  type="button"
                  onClick={() => onOpenGuide(procedure._id)}
                  className="rounded-full border border-line px-3.5 py-1.5 text-xs font-medium"
                >
                  Parent view
                </button>
                <button
                  type="button"
                  onClick={() => onOpenLive(procedure._id)}
                  className="rounded-full border border-line px-3.5 py-1.5 text-xs font-medium"
                >
                  Live
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {notifications && notifications.length > 0 && (
        <section className="rounded-3xl border border-line bg-paper p-6">
          <h2 className="text-sm font-semibold uppercase tracking-[0.16em] text-muted">
            Wins
          </h2>
          <ul className="mt-3 space-y-2">
            {notifications.map((n) => (
              <li key={n._id} className="text-sm">
                <span className="font-semibold">{n.title}</span>{" "}
                <span className="text-muted">— {n.body}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
