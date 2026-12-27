import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import type { Id } from "../../convex/_generated/dataModel";

type Props = {
  procedureId: Id<"procedures"> | null;
  onPickProcedure: (id: Id<"procedures">) => void;
  onBack: () => void;
};

export default function ParentGuide({
  procedureId,
  onPickProcedure,
  onBack,
}: Props) {
  const procedures = useQuery(api.procedures.list, {});
  const members = useQuery(api.members.list, {});
  const start = useMutation(api.sessions.start);
  const advance = useMutation(api.sessions.advance);
  const [sessionId, setSessionId] = useState<Id<"sessions"> | null>(null);
  const [stepIndex, setStepIndex] = useState(0);

  const procedure = procedures?.find((p) => p._id === procedureId) ?? procedures?.[0];
  const parent = members?.find((m) => m.role === "parent");

  if (!procedures || !procedure || !parent) {
    return <div className="h-64 animate-pulse rounded-3xl bg-paper" />;
  }

  const step = procedure.steps[stepIndex];
  const done = stepIndex >= procedure.steps.length;

  const begin = async () => {
    const id = await start({ procedureId: procedure._id, parentId: parent._id });
    setSessionId(id);
    setStepIndex(0);
  };

  const next = async () => {
    if (!sessionId) return;
    await advance({ sessionId, stepIndex });
    setStepIndex((i) => i + 1);
  };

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
            onClick={() => {
              onPickProcedure(p._id);
              setSessionId(null);
              setStepIndex(0);
            }}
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
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-amber">
          {parent.name}&apos;s phone · {parent.device}
        </p>
        <h1 className="mt-2 font-display text-3xl">{procedure.title}</h1>

        {!sessionId && (
          <button
            type="button"
            onClick={begin}
            className="mt-5 rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-cream"
          >
            Start the guide
          </button>
        )}

        {sessionId && !done && step && (
          <div className="mt-6 space-y-4">
            <div className="flex items-center gap-2 text-sm text-muted">
              Step {stepIndex + 1} of {procedure.steps.length}
            </div>
            <div className="rounded-2xl bg-cream p-5">
              <h2 className="font-display text-2xl">{step.title}</h2>
              <p className="mt-1 text-sm text-muted">{step.targetDescription}</p>
              <p className="mt-3 text-sm font-medium">{step.voiceLineTe}</p>
              <p className="text-xs text-muted">{step.voiceLineEn}</p>
            </div>
            <button
              type="button"
              onClick={next}
              className="rounded-full bg-teal px-5 py-2.5 text-sm font-medium text-white"
            >
              I tapped it
            </button>
          </div>
        )}

        {sessionId && done && (
          <div className="mt-6 rounded-2xl bg-teal-soft p-6 text-teal">
            <h2 className="font-display text-2xl">Done! 🎉</h2>
            <p className="mt-1 text-sm">
              {parent.name} finished “{procedure.title}”.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
