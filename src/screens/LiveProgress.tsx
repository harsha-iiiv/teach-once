import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import type { Id } from "../../convex/_generated/dataModel";

type Props = {
  procedureId: Id<"procedures"> | null;
  onPickProcedure: (id: Id<"procedures">) => void;
  onBack: () => void;
};

export default function LiveProgress({
  procedureId,
  onPickProcedure,
  onBack,
}: Props) {
  const procedures = useQuery(api.procedures.list, {});
  const procedure = procedures?.find((p) => p._id === procedureId) ?? procedures?.[0];
  const latest = useQuery(
    api.sessions.getLatest,
    procedure ? { procedureId: procedure._id } : "skip",
  );

  if (!procedures || !procedure) {
    return <div className="h-64 animate-pulse rounded-3xl bg-paper" />;
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <button
        type="button"
        onClick={onBack}
        className="text-sm text-muted hover:text-ink"
      >
        ← Back to family
      </button>

      <div className="flex flex-wrap gap-2">
        {procedures.map((p) => (
          <button
            key={p._id}
            type="button"
            onClick={() => onPickProcedure(p._id)}
            className={`rounded-full px-3 py-1.5 text-xs font-medium ${
              p._id === procedure._id
                ? "bg-ink text-cream"
                : "border border-line bg-paper"
            }`}
          >
            {p.title}
          </button>
        ))}
      </div>

      <div className="rounded-3xl border border-line bg-paper p-6 sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-teal">
          Live progress
        </p>
        <h1 className="mt-2 font-display text-3xl">{procedure.title}</h1>
        {!latest && (
          <p className="mt-4 text-sm text-muted">
            No session yet. Open the parent guide to start one.
          </p>
        )}
        {latest && (
          <div className="mt-4 space-y-3">
            <p className="text-sm">
              Status: <span className="font-semibold">{latest.session.status}</span>{" "}
              · Step {Math.min(latest.session.currentStep + 1, procedure.steps.length)} of{" "}
              {procedure.steps.length}
            </p>
            <ol className="space-y-2">
              {latest.events.map((event) => (
                <li
                  key={event._id}
                  className="rounded-2xl bg-cream px-4 py-2 text-sm"
                >
                  <span className="font-medium">{event.type}</span> — {event.message}
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>
    </div>
  );
}
