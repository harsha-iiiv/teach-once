import { useEffect, useState } from "react";
import { useMutation, useQuery } from "convex/react";
import {
  BookOpen,
  Mic,
  Radio,
  Sparkles,
  Users,
  type LucideIcon,
} from "lucide-react";
import { api } from "../convex/_generated/api";
import type { Id } from "../convex/_generated/dataModel";
import Dashboard from "./screens/Dashboard";
import Capture from "./screens/Capture";
import ProcedureDetail from "./screens/ProcedureDetail";
import ParentGuide from "./screens/ParentGuide";
import LiveProgress from "./screens/LiveProgress";

export type View = "home" | "capture" | "procedure" | "guide" | "live";

const NAV: Array<{
  id: View;
  label: string;
  shortLabel?: string;
  icon: LucideIcon;
}> = [
  { id: "home", label: "Family", icon: Users },
  { id: "capture", label: "Teach", icon: Mic },
  { id: "guide", label: "Parent guide", shortLabel: "Guide", icon: BookOpen },
  { id: "live", label: "Live", icon: Radio },
];

export default function App() {
  const [view, setView] = useState<View>("home");
  const [procedureId, setProcedureId] = useState<Id<"procedures"> | null>(null);
  const [autoStart, setAutoStart] = useState(false);
  const procedures = useQuery(api.procedures.list, {});
  const seedDemo = useMutation(api.seed.seedDemo);
  const [seeding, setSeeding] = useState(false);

  useEffect(() => {
    if (procedures !== undefined && procedures.length === 0 && !seeding) {
      setSeeding(true);
      seedDemo().finally(() => setSeeding(false));
    }
  }, [procedures, seeding, seedDemo]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [view]);

  useEffect(() => {
    const guideId = new URLSearchParams(window.location.search).get("guide");
    if (guideId) {
      setProcedureId(guideId as Id<"procedures">);
      setView("guide");
    }
  }, []);

  const hasLiveSession = procedures?.some((p) => p.status === "sent") ?? false;

  const goToView = (next: View) => {
    if (next === "live") setProcedureId(null);
    setView(next);
  };

  const openProcedure = (id: Id<"procedures">) => {
    setProcedureId(id);
    setAutoStart(false);
    setView("procedure");
  };

  const openGuide = (id: Id<"procedures">, auto = false) => {
    setProcedureId(id);
    setAutoStart(auto);
    setView("guide");
  };

  const openLive = (id: Id<"procedures">) => {
    setProcedureId(id);
    setAutoStart(false);
    setView("live");
  };

  useEffect(() => {
    if (view !== "guide") setAutoStart(false);
  }, [view]);

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-30 border-b border-line/70 bg-cream/85 backdrop-blur-md">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex items-center justify-between gap-3 py-2.5 sm:py-3">
            <button
              type="button"
              onClick={() => setView("home")}
              className="group flex min-w-0 items-center gap-2.5 text-left"
              aria-label="Teach Once — back to family"
            >
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-teal text-white shadow-sm transition duration-200 group-hover:-rotate-3 group-hover:scale-105">
                <svg
                  viewBox="0 0 24 24"
                  className="h-5 w-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  aria-hidden
                >
                  <path d="M4 6h16M4 12h10M4 18h7" strokeLinecap="round" />
                  <circle cx="18" cy="15" r="3" />
                </svg>
              </span>
              <span className="min-w-0">
                <span className="block font-display text-lg font-semibold leading-none">
                  Teach Once
                </span>
                <span className="mt-0.5 hidden text-[11px] text-muted sm:block">
                  teach it once, they&apos;ll do it themselves
                </span>
              </span>
            </button>

            <nav
              className="hidden items-center gap-1 rounded-full border border-line bg-paper p-1 text-sm shadow-sm sm:flex"
              aria-label="Primary"
            >
              {NAV.map((item) => {
                const Icon = item.icon;
                const active = view === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => goToView(item.id)}
                    aria-current={active ? "page" : undefined}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 transition ${
                      active
                        ? "bg-ink text-cream shadow-sm"
                        : "text-muted hover:bg-cream hover:text-ink"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {item.label}
                    {item.id === "live" && hasLiveSession && (
                      <span className="relative flex h-1.5 w-1.5">
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-teal opacity-70" />
                        <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-teal" />
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          <nav
            className="grid grid-cols-4 gap-1 rounded-2xl border border-line bg-paper p-1 text-[11px] shadow-sm sm:hidden"
            aria-label="Primary"
          >
            {NAV.map((item) => {
              const Icon = item.icon;
              const active = view === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => goToView(item.id)}
                  aria-current={active ? "page" : undefined}
                  className={`flex flex-col items-center gap-1 rounded-xl px-1 py-2 font-medium transition ${
                    active
                      ? "bg-ink text-cream shadow-sm"
                      : "text-muted hover:bg-cream hover:text-ink"
                  }`}
                >
                  <span className="relative">
                    <Icon className="h-4 w-4" />
                    {item.id === "live" && hasLiveSession && (
                      <span className="absolute -right-1.5 -top-0.5 h-1.5 w-1.5 rounded-full bg-teal ring-2 ring-paper" />
                    )}
                  </span>
                  <span>{item.shortLabel ?? item.label}</span>
                </button>
              );
            })}
          </nav>
          <div className="h-2.5 sm:hidden" />
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-7 sm:px-6 sm:py-10">
        {view === "home" && (
          <Dashboard
            onOpenProcedure={openProcedure}
            onTeach={() => setView("capture")}
            onOpenGuide={openGuide}
            onWatchDemo={(id) => openGuide(id, true)}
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
            autoStart={autoStart}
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

      <footer className="border-t border-line/70 bg-cream/60">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-6 text-xs text-muted sm:flex-row sm:px-6">
          <span className="inline-flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5 text-amber" />
            Teach it once. They&apos;ll do it themselves.
          </span>
          <span>Built for Convex Build Break · Teach Once</span>
        </div>
      </footer>
    </div>
  );
}
