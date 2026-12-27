import { useEffect, useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "../convex/_generated/api";
import type { Id } from "../convex/_generated/dataModel";
import Dashboard from "./screens/Dashboard";
import Capture from "./screens/Capture";
import ProcedureDetail from "./screens/ProcedureDetail";
import ParentGuide from "./screens/ParentGuide";
import LiveProgress from "./screens/LiveProgress";

export type View = "home" | "capture" | "procedure" | "guide" | "live";

export default function App() {
  const [view, setView] = useState<View>("home");
  const [procedureId, setProcedureId] = useState<Id<"procedures"> | null>(null);
  const procedures = useQuery(api.procedures.list, {});
  const seedDemo = useMutation(api.seed.seedDemo);
  const [seeding, setSeeding] = useState(false);

  useEffect(() => {
    if (procedures !== undefined && procedures.length === 0 && !seeding) {
      setSeeding(true);
      seedDemo().finally(() => setSeeding(false));
    }
  }, [procedures, seeding, seedDemo]);

  const openProcedure = (id: Id<"procedures">) => {
    setProcedureId(id);
    setView("procedure");
  };

  const openGuide = (id: Id<"procedures">) => {
    setProcedureId(id);
    setView("guide");
  };

  const openLive = (id: Id<"procedures">) => {
    setProcedureId(id);
    setView("live");
  };

  const nav: Array<{ id: View; label: string }> = [
    { id: "home", label: "Family" },
    { id: "capture", label: "Teach" },
    { id: "guide", label: "Parent guide" },
    { id: "live", label: "Live" },
  ];

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-30 border-b border-line/70 bg-cream/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <button
            type="button"
            onClick={() => setView("home")}
            className="flex items-center gap-2.5 text-left"
          >
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-teal text-white shadow-sm">
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M4 6h16M4 12h10M4 18h7" strokeLinecap="round" />
                <circle cx="18" cy="15" r="3" />
              </svg>
            </span>
            <span>
              <span className="block font-display text-lg font-semibold leading-none">
                Teach Once
              </span>
              <span className="block text-[11px] text-muted">
                teach it once, they&apos;ll do it themselves
              </span>
            </span>
          </button>

          <nav className="flex items-center gap-1 rounded-full border border-line bg-paper p-1 text-sm">
            {nav.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setView(item.id)}
                className={`rounded-full px-3 py-1.5 transition ${
                  view === item.id
                    ? "bg-ink text-cream"
                    : "text-muted hover:text-ink"
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        {view === "home" && (
          <Dashboard
            onOpenProcedure={openProcedure}
            onTeach={() => setView("capture")}
            onOpenGuide={openGuide}
            onOpenLive={openLive}
          />
        )}
        {view === "capture" && (
          <Capture
            onDone={(id) => {
              setProcedureId(id);
              setView("procedure");
            }}
            onCancel={() => setView("home")}
          />
        )}
        {view === "procedure" && procedureId && (
          <ProcedureDetail
            procedureId={procedureId}
            onBack={() => setView("home")}
            onOpenGuide={() => openGuide(procedureId)}
            onOpenLive={() => openLive(procedureId)}
          />
        )}
        {view === "guide" && (
          <ParentGuide
            procedureId={procedureId}
            onPickProcedure={setProcedureId}
            onBack={() => setView("home")}
          />
        )}
        {view === "live" && (
          <LiveProgress
            procedureId={procedureId}
            onPickProcedure={setProcedureId}
            onBack={() => setView("home")}
          />
        )}
      </main>
    </div>
  );
}
