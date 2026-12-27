import type { ReactNode } from "react";

type PhoneFrameProps = {
  children: ReactNode;
  label?: string;
  time?: string;
  className?: string;
  dark?: boolean;
};

export default function PhoneFrame({
  children,
  label,
  time = "9:41",
  className = "",
  dark = false,
}: PhoneFrameProps) {
  return (
    <div className={`relative mx-auto w-full max-w-[320px] ${className}`}>
      {label && (
        <p className="mb-2 text-center text-xs font-medium uppercase tracking-[0.16em] text-muted">
          {label}
        </p>
      )}
      <div
        className={`phone-shadow relative rounded-[2.6rem] border-[10px] p-1.5 ${
          dark
            ? "border-stone-800 bg-stone-900"
            : "border-stone-900 bg-stone-950"
        }`}
      >
        <div className="relative overflow-hidden rounded-[2rem] bg-white">
          <div className="pointer-events-none absolute left-1/2 top-2 z-20 h-5 w-24 -translate-x-1/2 rounded-full bg-black" />
          <div className="flex items-center justify-between px-6 pb-1 pt-2.5 text-[11px] font-semibold text-black">
            <span>{time}</span>
            <span className="flex items-center gap-1">
              <svg viewBox="0 0 20 12" className="h-3 w-5" fill="currentColor">
                <rect x="0" y="7" width="3" height="5" rx="1" />
                <rect x="5" y="5" width="3" height="7" rx="1" />
                <rect x="10" y="2.5" width="3" height="9.5" rx="1" />
                <rect x="15" y="0" width="3" height="12" rx="1" />
              </svg>
              <svg viewBox="0 0 24 12" className="h-3 w-5" fill="currentColor">
                <rect
                  x="1"
                  y="1"
                  width="19"
                  height="10"
                  rx="2.5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                />
                <rect x="3" y="3" width="14" height="6" rx="1.2" />
                <rect x="21" y="4" width="2" height="4" rx="1" />
              </svg>
            </span>
          </div>
          <div className="relative min-h-[560px]">{children}</div>
          <div className="pointer-events-none absolute bottom-1.5 left-1/2 z-20 h-1 w-24 -translate-x-1/2 rounded-full bg-black/80" />
        </div>
      </div>
    </div>
  );
}
