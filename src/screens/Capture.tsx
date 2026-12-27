import { useState } from "react";
import { useAction, useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import type { Id } from "../../convex/_generated/dataModel";

type Props = {
  onDone: (id: Id<"procedures">) => void;
  onCancel: () => void;
};

const DEMO_TRANSCRIPT =
  "Open Settings. Scroll down and tap General. Tap Software Update. Tap Download and Install, then wait for it to finish.";

const DEMO_STEPS = [
  { label: "Settings", screen: "home" },
  { label: "General", screen: "settings" },
  { label: "Software Update", screen: "general" },
  { label: "Download and Install", screen: "software_update" },
];

export default function Capture({ onDone, onCancel }: Props) {
  const members = useQuery(api.members.list, {});
  const generateGuide = useAction(api.procedures.generateGuide);
  const [title, setTitle] = useState("Update phone software");
  const [transcript, setTranscript] = useState(DEMO_TRANSCRIPT);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const kid = members?.find((m) => m.role === "kid");
  const familyId = members?.[0]?.familyId;

  const submit = async () => {
    if (!kid || !familyId) return;
    setBusy(true);
    setError(null);
    try {
      const result = await generateGuide({
        familyId,
        createdBy: kid._id,
        title,
        description: "A new guide recorded by " + kid.name + ".",
        transcript,
        capturedSteps: DEMO_STEPS,
      });
      onDone(result.procedureId as Id<"procedures">);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not generate the guide.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-teal">
          Capture
        </p>
        <h1 className="mt-2 font-display text-3xl">Teach a new task</h1>
        <p className="mt-1 text-sm text-muted">
          Record your screen and narrate once. We turn it into a procedure.
        </p>
      </div>

      <label className="block">
        <span className="text-sm font-medium">Task name</span>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="mt-1 w-full rounded-2xl border border-line bg-paper px-4 py-3 outline-none focus:border-teal"
        />
      </label>

      <label className="block">
        <span className="text-sm font-medium">Narration transcript</span>
        <textarea
          value={transcript}
          onChange={(e) => setTranscript(e.target.value)}
          rows={4}
          className="mt-1 w-full rounded-2xl border border-line bg-paper px-4 py-3 outline-none focus:border-teal"
        />
      </label>

      {error && (
        <p className="rounded-2xl border border-rose/30 bg-rose-soft px-4 py-3 text-sm text-rose">
          {error}
        </p>
      )}

      <div className="flex gap-3">
        <button
          type="button"
          onClick={submit}
          disabled={busy}
          className="rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-cream disabled:opacity-50"
        >
          {busy ? "Building the procedure…" : "Generate guide"}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="rounded-full border border-line px-5 py-2.5 text-sm font-medium"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
