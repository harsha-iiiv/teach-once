import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import type { Id } from "../../convex/_generated/dataModel";

type Props = {
  procedureId: Id<"procedures">;
  onBack: () => void;
  onOpenGuide: () => void;
  onOpenLive: () => void;
};

export default function ProcedureDetail({
  procedureId,
  onBack,
  onOpenGuide,
  onOpenLive,
}: Props) {
  const procedure = useQuery(api.procedures.get, { procedureId });

  if (procedure === undefined) {
    return <div className="h-64 animate-pulse rounded-3xl bg-paper" />;
  }
  if (procedure === null) {
    return <p className="text-muted">Procedure not found.</p>;
  }

  return (
    <div className="space-y-6">
      <button
        type="button"
        onClick={onBack}
        className="text-sm text-muted hover:text-ink"
      >
        ← Back to family
      </button>

      <div className="rounded-3xl border border-line bg-paper p-6 sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-teal">
          Procedure graph
        </p>
        <h1 className="mt-2 font-display text-3xl sm:text-4xl">
          {procedure.title}
        </h1>
        <p className="mt-2 max-w-2xl text-muted">{procedure.description}</p>
        <div className="mt-4 flex flex-wrap gap-2 text-xs">
          <span className="rounded-full bg-cream px-3 py-1">
            {procedure.sourceDevice} → {procedure.targetDevice}
          </span>
          <span className="rounded-full bg-cream px-3 py-1">
            {procedure.language}
          </span>
          {procedure.verifiedBy && (
            <span className="rounded-full bg-teal-soft px-3 py-1 text-teal">
              ✓ {procedure.verifiedBy}
            </span>
          )}
        </div>
      </div>

      <ol className="space-y-3">
        {procedure.steps.map((step, index) => (
          <li
            key={step.id}
            className="rounded-3xl border border-line bg-paper p-5"
          >
            <div className="flex items-start gap-4">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-ink text-sm font-semibold text-cream">
                {index + 1}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-semibold">{step.title}</h3>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-semibold uppercase ${
                      step.status === "drifted"
                        ? "bg-amber-soft text-amber"
                        : "bg-teal-soft text-teal"
                    }`}
                  >
                    {step.status}
                  </span>
                </div>
                <p className="mt-1 text-sm text-muted">{step.intent}</p>
                <p className="mt-2 text-sm">
                  <span className="font-medium">Target:</span>{" "}
                  {step.targetLabel} — {step.targetDescription}
                </p>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  <p className="rounded-2xl bg-cream px-3 py-2 text-sm">
                    EN · {step.voiceLineEn}
                  </p>
                  <p className="rounded-2xl bg-cream px-3 py-2 text-sm">
                    TE · {step.voiceLineTe}
                  </p>
                </div>
              </div>
            </div>
          </li>
        ))}
      </ol>

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={onOpenGuide}
          className="rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-cream"
        >
          Open parent guide
        </button>
        <button
          type="button"
          onClick={onOpenLive}
          className="rounded-full border border-line px-5 py-2.5 text-sm font-medium"
        >
          Live progress
        </button>
      </div>
    </div>
  );
}
