import { useEffect, useState, type ReactNode } from "react";
import {
  ArrowDown,
  BadgeCheck,
  Battery,
  Bluetooth,
  Calculator,
  Camera,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Cloud,
  CloudSun,
  Download,
  Folder,
  Heart,
  IndianRupee,
  Info,
  Lock,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  MessageSquare,
  Mic,
  MoreVertical,
  Music,
  Pencil,
  Phone,
  Play,
  Plus,
  RefreshCw,
  Search,
  Send,
  Settings,
  Share2,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Star,
  Sun,
  Trash2,
  Users,
  Video,
  Volume2,
  Wallet,
  Wifi,
} from "lucide-react";
import { labelsMatch, type AndroidScreen } from "../lib/guide";
import chatgptCat from "../assets/chatgpt-cat.jpg";

export type AndroidSettingsProps = {
  screen: AndroidScreen;
  onTap: (label: string) => void;
  highlight?: string;
  drift?: boolean;
  disabled?: boolean;
  completed?: boolean;
  appName?: string;
};

type ScreenProps = {
  onTap: (label: string) => void;
  highlight?: string;
  disabled?: boolean;
  drift?: boolean;
  completed?: boolean;
  appName?: string;
};

type TapTargetProps = {
  label: string;
  onTap: (label: string) => void;
  highlight?: string;
  disabled?: boolean;
  className?: string;
  children: ReactNode;
};

function TapTarget({
  label,
  onTap,
  highlight,
  disabled,
  className = "",
  children,
}: TapTargetProps) {
  const active = Boolean(highlight && labelsMatch(highlight, label));
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      data-highlighted={active ? "true" : undefined}
      onClick={() => onTap(label)}
      className={`relative text-left transition duration-150 active:scale-[0.97] disabled:cursor-default ${
        active ? "z-20" : ""
      } ${className}`}
    >
      {children}
      {active && (
        <>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -inset-1 rounded-2xl ring-[3px] ring-teal-500 ring-offset-2 ring-offset-white/80"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -inset-1 rounded-2xl pulse-ring"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-3.5 left-1/2 z-30 -translate-x-1/2"
          >
            <span className="float-arrow grid h-7 w-7 place-items-center rounded-full bg-teal text-white shadow-lg ring-2 ring-white">
              <ArrowDown className="h-4 w-4" strokeWidth={2.75} />
            </span>
          </span>
        </>
      )}
    </button>
  );
}

function PhotosIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden="true">
      <path d="M12 2a5 5 0 0 1 5 5v5h-5a5 5 0 0 1 0-10Z" fill="#ea4335" />
      <path d="M22 12a5 5 0 0 1-5 5h-5v-5a5 5 0 0 1 10 0Z" fill="#fbbc04" />
      <path d="M12 22a5 5 0 0 1-5-5v-5h5a5 5 0 0 1 0 10Z" fill="#34a853" />
      <path d="M2 12a5 5 0 0 1 5-5h5v5a5 5 0 0 1-10 0Z" fill="#4285f4" />
    </svg>
  );
}

function ChromeIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden="true">
      <circle cx="12" cy="12" r="10" fill="#fff" />
      <path
        d="M12 2a10 10 0 0 1 8.66 5H12a5 5 0 0 0-4.33 2.5L4.2 5.2A10 10 0 0 1 12 2Z"
        fill="#ea4335"
      />
      <path
        d="M20.66 7A10 10 0 0 1 12 22l4.33-7.5A5 5 0 0 0 16.5 9.5L20.66 7Z"
        fill="#fbbc04"
      />
      <path
        d="M12 22A10 10 0 0 1 4.2 5.2l4.34 7.5A5 5 0 0 0 12 17l-4.33 7.5Z"
        fill="#34a853"
      />
      <circle cx="12" cy="12" r="4.2" fill="#4285f4" />
      <circle cx="12" cy="12" r="2.4" fill="#fff" />
    </svg>
  );
}

function PlayStoreIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
      <path d="M6 3.5v17l13-8.5L6 3.5Z" fill="#0f9d58" />
      <path d="M6 3.5 12.5 10 15.5 8 6 3.5Z" fill="#4285f4" />
      <path d="M6 20.5 12.5 14l3 2L6 20.5Z" fill="#ea4335" />
      <path d="M15.5 8 19 12l-3.5 4-3-4 3-4Z" fill="#fbbc04" />
    </svg>
  );
}

type HomeApp = {
  label: string;
  bg: string;
  icon: ReactNode;
};

const HOME_APPS: HomeApp[] = [
  { label: "Photos", bg: "bg-white", icon: <PhotosIcon /> },
  { label: "Clock", bg: "bg-[#1e293b]", icon: <Clock className="h-5 w-5 text-white" /> },
  {
    label: "Calendar",
    bg: "bg-white",
    icon: (
      <span className="flex flex-col items-center leading-none">
        <span className="text-[6.5px] font-bold uppercase tracking-wide text-red-500">
          Sun
        </span>
        <span className="text-[15px] font-bold text-stone-800">27</span>
      </span>
    ),
  },
  { label: "Calculator", bg: "bg-[#f97316]", icon: <Calculator className="h-5 w-5 text-white" /> },
  { label: "Settings", bg: "bg-[#8b95a5]", icon: <Settings className="h-5 w-5 text-white" /> },
  { label: "Play Store", bg: "bg-white", icon: <PlayStoreIcon /> },
  { label: "WhatsApp", bg: "bg-[#25d366]", icon: <MessageCircle className="h-5 w-5 text-white" /> },
  { label: "Files", bg: "bg-[#f59e0b]", icon: <Folder className="h-5 w-5 text-white" /> },
  { label: "Gmail", bg: "bg-white", icon: <Mail className="h-5 w-5 text-[#ea4335]" /> },
  { label: "Maps", bg: "bg-[#34a853]", icon: <MapPin className="h-5 w-5 text-white" /> },
  { label: "YouTube", bg: "bg-[#ef4444]", icon: <Play className="h-5 w-5 fill-white text-white" /> },
  { label: "Drive", bg: "bg-[#fbbc04]", icon: <Cloud className="h-5 w-5 text-white" /> },
  { label: "Contacts", bg: "bg-[#3b82f6]", icon: <Users className="h-5 w-5 text-white" /> },
  { label: "Music", bg: "bg-[#ec4899]", icon: <Music className="h-5 w-5 text-white" /> },
  { label: "Weather", bg: "bg-[#0ea5e9]", icon: <CloudSun className="h-5 w-5 text-white" /> },
  { label: "Wallet", bg: "bg-[#4f46e5]", icon: <Wallet className="h-5 w-5 text-white" /> },
  {
    label: "PhonePe",
    bg: "bg-[#5f259f]",
    icon: (
      <span className="text-[13px] font-black leading-none text-white">पे</span>
    ),
  },
];

const DOCK_APPS: HomeApp[] = [
  { label: "Phone", bg: "bg-[#16a34a]", icon: <Phone className="h-5 w-5 text-white" /> },
  { label: "Messages", bg: "bg-[#2563eb]", icon: <MessageSquare className="h-5 w-5 text-white" /> },
  { label: "Chrome", bg: "bg-white", icon: <ChromeIcon /> },
  { label: "Camera", bg: "bg-[#334155]", icon: <Camera className="h-5 w-5 text-white" /> },
];

function HomeScreen({ onTap, highlight, disabled }: ScreenProps) {
  return (
    <div className="relative flex h-full flex-col overflow-hidden bg-gradient-to-br from-[#e8f1ff] via-[#e9e4ff] to-[#ffe8cc]">
      <div className="pointer-events-none absolute -left-12 top-28 h-44 w-44 rounded-full bg-white/45 blur-2xl" />
      <div className="pointer-events-none absolute -right-14 bottom-28 h-48 w-48 rounded-full bg-[#f9a8d4]/30 blur-2xl" />
      <div className="relative flex-1 px-4 pt-2.5">
        <div className="mb-3 text-center">
          <p className="font-display text-[32px] font-semibold leading-none tracking-tight text-stone-900">
            9:41
          </p>
          <p className="mt-1 text-[11px] font-medium text-stone-700">
            Sunday, 27 December
          </p>
          <p className="text-[10px] text-stone-600">Hyderabad · 28° ☀️</p>
        </div>
        <div className="grid grid-cols-4 gap-x-1 gap-y-2">
          {HOME_APPS.map((app) => (
            <TapTarget
              key={app.label}
              label={app.label}
              onTap={onTap}
              highlight={highlight}
              disabled={disabled}
              className="flex flex-col items-center gap-1 rounded-xl"
            >
              <span
                className={`grid h-11 w-11 place-items-center rounded-[14px] shadow-sm ${app.bg}`}
              >
                {app.icon}
              </span>
              <span className="max-w-full truncate text-[9px] font-medium text-stone-800 drop-shadow-[0_1px_0_rgba(255,255,255,0.65)]">
                {app.label}
              </span>
            </TapTarget>
          ))}
        </div>
      </div>
      <div className="relative px-4 pb-4">
        <div className="mb-2 flex justify-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-stone-800/70" />
          <span className="h-1.5 w-1.5 rounded-full bg-stone-800/25" />
        </div>
        <div className="mb-2 flex items-center gap-2 rounded-full bg-white/80 px-3 py-1.5 text-[10.5px] text-stone-500 shadow-sm backdrop-blur">
          <Search className="h-3.5 w-3.5" />
          <span>Search apps</span>
        </div>
        <div className="flex items-center justify-around rounded-[22px] bg-white/70 px-2 py-2 shadow-sm backdrop-blur">
          {DOCK_APPS.map((app) => (
            <TapTarget
              key={app.label}
              label={app.label}
              onTap={onTap}
              highlight={highlight}
              disabled={disabled}
              className="rounded-[14px]"
            >
              <span
                className={`grid h-11 w-11 place-items-center rounded-[14px] shadow-sm ${app.bg}`}
              >
                {app.icon}
              </span>
            </TapTarget>
          ))}
        </div>
      </div>
    </div>
  );
}

type SettingsRowData = {
  label: string;
  sub: string;
  icon: ReactNode;
  tint: string;
  badge?: string;
};

function SettingsRow({
  row,
  onTap,
  highlight,
  disabled,
  first,
  last,
}: {
  row: SettingsRowData;
  onTap: (label: string) => void;
  highlight?: string;
  disabled?: boolean;
  first?: boolean;
  last?: boolean;
}) {
  return (
    <TapTarget
      label={row.label}
      onTap={onTap}
      highlight={highlight}
      disabled={disabled}
      className={`flex w-full items-center gap-2.5 px-3 py-2.5 ${
        first ? "rounded-t-2xl" : ""
      } ${last ? "rounded-b-2xl" : ""} ${
        last ? "" : "border-b border-[#ececf0]"
      }`}
    >
      <span
        className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-white ${row.tint}`}
      >
        {row.icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-1.5">
          <span className="truncate text-[12.5px] font-medium text-[#1c1b1f]">
            {row.label}
          </span>
          {row.badge && (
            <span className="inline-flex items-center gap-0.5 rounded-full bg-teal-soft px-1.5 py-0.5 text-[8.5px] font-bold uppercase tracking-wide text-teal">
              <Check className="h-2 w-2" strokeWidth={3} />
              {row.badge}
            </span>
          )}
        </span>
        <span className="block truncate text-[10px] text-[#7a7a80]">
          {row.sub}
        </span>
      </span>
      <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[#b0b0b6]" />
    </TapTarget>
  );
}

function SettingsScreen({
  onTap,
  highlight,
  disabled,
  completed,
}: ScreenProps) {
  const rows: SettingsRowData[] = [
    {
      label: "Wi-Fi",
      sub: completed ? "Connected" : "ReddyHome",
      icon: <Wifi className="h-3.5 w-3.5" />,
      tint: "bg-[#2563eb]",
      badge: completed ? "Connected" : undefined,
    },
    {
      label: "Bluetooth",
      sub: "On",
      icon: <Bluetooth className="h-3.5 w-3.5" />,
      tint: "bg-[#2563eb]",
    },
    {
      label: "General",
      sub: "Language, time, reset",
      icon: <Settings className="h-3.5 w-3.5" />,
      tint: "bg-[#64748b]",
    },
    {
      label: "Software update",
      sub: "One UI 7.0",
      icon: <Download className="h-3.5 w-3.5" />,
      tint: "bg-[#0ea5e9]",
    },
    {
      label: "Display",
      sub: "Brightness, dark mode",
      icon: <Sun className="h-3.5 w-3.5" />,
      tint: "bg-[#f59e0b]",
    },
    {
      label: "Sound",
      sub: "Ringtone, volume",
      icon: <Volume2 className="h-3.5 w-3.5" />,
      tint: "bg-[#8b5cf6]",
    },
    {
      label: "Battery",
      sub: "86% · 1 day left",
      icon: <Battery className="h-3.5 w-3.5" />,
      tint: "bg-[#16a34a]",
    },
    {
      label: "About phone",
      sub: "Galaxy S24",
      icon: <Info className="h-3.5 w-3.5" />,
      tint: "bg-[#64748b]",
    },
  ];

  const groups = [rows.slice(0, 2), rows.slice(2, 4), rows.slice(4, 6), rows.slice(6, 8)];

  return (
    <div className="flex h-full flex-col bg-[#f4f4f6]">
      <div className="px-4 pb-2 pt-2.5">
        <h1 className="text-[22px] font-bold tracking-tight text-[#1c1b1f]">
          Settings
        </h1>
        <div className="mt-2 flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-[10.5px] text-[#7a7a80] shadow-sm">
          <Search className="h-3.5 w-3.5" />
          <span>Search settings</span>
        </div>
      </div>
      <div className="flex-1 space-y-2 overflow-hidden px-3 pb-2">
        {groups.map((group, groupIndex) => (
          <div key={groupIndex} className="rounded-2xl bg-white shadow-sm">
            {group.map((row, rowIndex) => (
              <SettingsRow
                key={row.label}
                row={row}
                onTap={onTap}
                highlight={highlight}
                disabled={disabled}
                first={rowIndex === 0}
                last={rowIndex === group.length - 1}
              />
            ))}
          </div>
        ))}
        <p className="pt-0.5 text-center text-[9px] text-[#9a9aa0]">
          One UI 7.0 · Android 15
        </p>
      </div>
    </div>
  );
}

function ScreenHeader({ title }: { title: string }) {
  return (
    <div className="flex items-center gap-1.5 px-3 pb-2 pt-2.5">
      <ChevronLeft className="h-5 w-5 text-[#1c1b1f]" aria-hidden="true" />
      <h1 className="text-[19px] font-bold tracking-tight text-[#1c1b1f]">
        {title}
      </h1>
    </div>
  );
}

function SoftwareUpdateScreen({
  onTap,
  highlight,
  disabled,
  drift,
}: ScreenProps) {
  return (
    <div className="flex h-full flex-col bg-[#f4f4f6]">
      <ScreenHeader title="Software update" />
      <div className="flex-1 space-y-2.5 px-3 pb-3">
        <TapTarget
          label="System update"
          onTap={onTap}
          highlight={highlight}
          disabled={disabled}
          className={`block w-full rounded-2xl bg-white p-3.5 shadow-sm ${
            drift ? "ring-1 ring-amber-300" : ""
          }`}
        >
          <div className="flex items-start gap-3">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-[#0ea5e9] to-[#2563eb] text-white shadow-sm">
              <RefreshCw className="h-5 w-5" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[14px] font-semibold text-[#1c1b1f]">
                  System update
                </span>
                <span
                  className={`inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[8.5px] font-bold uppercase tracking-wide ${
                    drift
                      ? "bg-amber-100 text-amber-700"
                      : "bg-[#f1f1f5] text-[#7a7a80]"
                  }`}
                >
                  <Sparkles className="h-2.5 w-2.5" />
                  Updated
                </span>
              </div>
              <p className="mt-0.5 text-[10.5px] text-[#7a7a80]">
                One UI 7.0 · 412 MB · Security patch
              </p>
              <p className="mt-1.5 text-[10.5px] font-medium text-[#0b63ce]">
                Tap to view details
              </p>
            </div>
            <ChevronRight className="mt-1 h-4 w-4 shrink-0 text-[#b0b0b6]" />
          </div>
        </TapTarget>

        <div className="rounded-2xl bg-white shadow-sm">
          <TapTarget
            label="Update history"
            onTap={onTap}
            highlight={highlight}
            disabled={disabled}
            className="flex w-full items-center gap-2.5 rounded-t-2xl border-b border-[#ececf0] px-3 py-2.5"
          >
            <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[#64748b] text-white">
              <Clock className="h-3.5 w-3.5" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[12.5px] font-medium text-[#1c1b1f]">
                Update history
              </span>
              <span className="block text-[10px] text-[#7a7a80]">
                Last checked: yesterday
              </span>
            </span>
            <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[#b0b0b6]" />
          </TapTarget>
          <TapTarget
            label="Auto download over Wi-Fi"
            onTap={onTap}
            highlight={highlight}
            disabled={disabled}
            className="flex w-full items-center gap-2.5 rounded-b-2xl px-3 py-2.5"
          >
            <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[#0ea5e9] text-white">
              <Wifi className="h-3.5 w-3.5" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[12.5px] font-medium text-[#1c1b1f]">
                Auto download over Wi-Fi
              </span>
              <span className="block text-[10px] text-[#7a7a80]">On</span>
            </span>
            <span className="flex h-4 w-7 items-center rounded-full bg-[#0b63ce] p-0.5">
              <span className="ml-auto h-3 w-3 rounded-full bg-white shadow-sm" />
            </span>
          </TapTarget>
        </div>

        <div className="flex items-start gap-2 rounded-2xl bg-white/70 p-3 text-[10px] leading-relaxed text-[#6b6b70]">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0b63ce]" />
          <span>
            Your phone will restart after installing. Keep it charged and
            connected to Wi-Fi.
          </span>
        </div>
      </div>
    </div>
  );
}

function SystemUpdateScreen({ onTap, highlight, disabled }: ScreenProps) {
  return (
    <div className="flex h-full flex-col bg-[#f4f4f6]">
      <ScreenHeader title="System update" />
      <div className="flex flex-1 flex-col px-3 pb-4">
        <div className="rounded-2xl bg-white p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-[#0ea5e9] to-[#2563eb] text-white shadow-sm">
              <Smartphone className="h-6 w-6" />
            </span>
            <div className="min-w-0">
              <p className="text-[14px] font-semibold text-[#1c1b1f]">
                New update available
              </p>
              <p className="text-[10.5px] text-[#7a7a80]">
                One UI 7.0 · 412 MB
              </p>
            </div>
          </div>
          <div className="mt-3 space-y-1.5 rounded-xl bg-[#f7f7fa] p-2.5 text-[10.5px] text-[#4b4b52]">
            <p className="flex items-start gap-1.5">
              <Check className="mt-0.5 h-3 w-3 shrink-0 text-[#16a34a]" />
              Faster app launch and smoother scrolling
            </p>
            <p className="flex items-start gap-1.5">
              <Check className="mt-0.5 h-3 w-3 shrink-0 text-[#16a34a]" />
              New lock screen widgets
            </p>
            <p className="flex items-start gap-1.5">
              <Check className="mt-0.5 h-3 w-3 shrink-0 text-[#16a34a]" />
              December 2026 security patch
            </p>
          </div>
        </div>

        <div className="mt-auto space-y-2 pt-4">
          <TapTarget
            label="Download and install"
            onTap={onTap}
            highlight={highlight}
            disabled={disabled}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#0b63ce] px-4 py-3 text-[13px] font-semibold text-white shadow-sm"
          >
            <Download className="h-4 w-4" />
            Download and install
          </TapTarget>
          <TapTarget
            label="Update later"
            onTap={onTap}
            highlight={highlight}
            disabled={disabled}
            className="block w-full rounded-2xl bg-white px-4 py-2.5 text-center text-[12px] font-medium text-[#0b63ce] shadow-sm"
          >
            Update later
          </TapTarget>
          <p className="px-2 pt-1 text-center text-[9px] leading-relaxed text-[#8a8a90]">
            Keep your phone charged and connected to Wi-Fi. It will restart
            when the update finishes.
          </p>
        </div>
      </div>
    </div>
  );
}

function DownloadingScreen() {
  const [progress, setProgress] = useState(4);

  useEffect(() => {
    setProgress(4);
    const id = window.setInterval(() => {
      setProgress((current) => {
        if (current >= 100) return 100;
        const bump =
          current < 60
            ? 4 + Math.round(Math.random() * 5)
            : current < 90
              ? 2 + Math.round(Math.random() * 3)
              : 1;
        return Math.min(100, current + bump);
      });
    }, 85);
    return () => window.clearInterval(id);
  }, []);

  const installing = progress >= 100;
  const radius = 46;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - progress / 100);

  return (
    <div className="flex h-full flex-col items-center justify-center bg-[#f4f4f6] px-6">
      <div className="relative grid h-36 w-36 place-items-center">
        <svg viewBox="0 0 120 120" className="h-36 w-36 -rotate-90">
          <circle
            cx="60"
            cy="60"
            r={radius}
            fill="none"
            stroke="#e4e4ea"
            strokeWidth="9"
          />
          <circle
            cx="60"
            cy="60"
            r={radius}
            fill="none"
            stroke="#0b63ce"
            strokeWidth="9"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            style={{ transition: "stroke-dashoffset 120ms linear" }}
          />
        </svg>
        <div className="absolute inset-0 grid place-items-center">
          <div className="text-center">
            <p className="text-[26px] font-bold tabular-nums text-[#1c1b1f]">
              {progress}%
            </p>
            <p className="text-[9px] font-medium uppercase tracking-wide text-[#7a7a80]">
              {installing ? "Installing" : "Downloading"}
            </p>
          </div>
        </div>
      </div>
      <p className="mt-5 text-[14px] font-semibold text-[#1c1b1f]">
        {installing ? "Installing update…" : "Downloading update…"}
      </p>
      <p className="mt-1 text-center text-[10.5px] text-[#7a7a80]">
        One UI 7.0 · 412 MB
      </p>
      <p className="mt-4 rounded-full bg-white px-3 py-1 text-[9.5px] text-[#7a7a80] shadow-sm">
        Keep your phone on · Do not turn off
      </p>
    </div>
  );
}

function DoneScreen({ onTap, highlight, disabled }: ScreenProps) {
  return (
    <div className="flex h-full flex-col items-center justify-center bg-[#f4f4f6] px-6 text-center">
      <span className="grid h-20 w-20 place-items-center rounded-full bg-[#dcfce7] text-[#16a34a]">
        <Check className="h-10 w-10" strokeWidth={3} />
      </span>
      <h1 className="mt-4 text-[19px] font-bold tracking-tight text-[#1c1b1f]">
        Your phone is up to date
      </h1>
      <p className="mt-1.5 text-[11px] leading-relaxed text-[#7a7a80]">
        One UI 7.0 is installed.
        <br />
        Security patch: December 2026
      </p>
      <div className="mt-5 w-full rounded-2xl bg-white p-3 text-left shadow-sm">
        <div className="flex items-center gap-2 text-[10.5px] text-[#4b4b52]">
          <ShieldCheck className="h-4 w-4 shrink-0 text-[#16a34a]" />
          <span>Your phone is protected with the latest security patch.</span>
        </div>
      </div>
      <TapTarget
        label="Done"
        onTap={onTap}
        highlight={highlight}
        disabled={disabled}
        className="mt-5 block w-full rounded-2xl bg-[#0b63ce] px-4 py-3 text-center text-[13px] font-semibold text-white shadow-sm"
      >
        Done
      </TapTarget>
    </div>
  );
}

function WifiScreen({ onTap, highlight, disabled, completed }: ScreenProps) {
  const networks = [
    {
      label: "ReddyHome",
      sub: completed ? "Connected" : "Saved · Secured",
      connected: completed,
      strength: 3,
    },
    { label: "ReddyHome_5G", sub: "Secured", connected: false, strength: 3 },
    { label: "Neighbour_2.4G", sub: "Secured", connected: false, strength: 2 },
    { label: "CafeGuest", sub: "Open", connected: false, strength: 1 },
  ];

  return (
    <div className="flex h-full flex-col bg-[#f4f4f6]">
      <ScreenHeader title="Wi-Fi" />
      <div className="flex-1 space-y-2.5 px-3 pb-3">
        <div className="flex items-center gap-2.5 rounded-2xl bg-white px-3 py-3 shadow-sm">
          <span className="grid h-8 w-8 place-items-center rounded-full bg-[#2563eb] text-white">
            <Wifi className="h-4 w-4" />
          </span>
          <span className="flex-1">
            <span className="block text-[12.5px] font-semibold text-[#1c1b1f]">
              Wi-Fi
            </span>
            <span className="block text-[10px] text-[#7a7a80]">
              {completed ? "Connected to ReddyHome" : "On"}
            </span>
          </span>
          <span className="flex h-5 w-9 items-center rounded-full bg-[#0b63ce] p-0.5">
            <span className="ml-auto h-4 w-4 rounded-full bg-white shadow-sm" />
          </span>
        </div>

        <p className="px-1 pt-1 text-[10px] font-semibold uppercase tracking-wide text-[#8a8a90]">
          Available networks
        </p>
        <div className="rounded-2xl bg-white shadow-sm">
          {networks.map((network, index) => (
            <TapTarget
              key={network.label}
              label={network.label}
              onTap={onTap}
              highlight={highlight}
              disabled={disabled}
              className={`flex w-full items-center gap-2.5 px-3 py-2.5 ${
                index === 0 ? "rounded-t-2xl" : ""
              } ${index === networks.length - 1 ? "rounded-b-2xl" : ""} ${
                index === networks.length - 1
                  ? ""
                  : "border-b border-[#ececf0]"
              }`}
            >
              <span
                className={`grid h-7 w-7 shrink-0 place-items-center rounded-full ${
                  network.connected
                    ? "bg-teal text-white"
                    : "bg-[#eef2ff] text-[#2563eb]"
                }`}
              >
                {network.connected ? (
                  <Check className="h-3.5 w-3.5" strokeWidth={3} />
                ) : (
                  <Wifi className="h-3.5 w-3.5" />
                )}
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-1.5">
                  <span className="truncate text-[12.5px] font-medium text-[#1c1b1f]">
                    {network.label}
                  </span>
                  {network.connected && (
                    <span className="rounded-full bg-teal-soft px-1.5 py-0.5 text-[8.5px] font-bold uppercase tracking-wide text-teal">
                      Connected
                    </span>
                  )}
                </span>
                <span className="block truncate text-[10px] text-[#7a7a80]">
                  {network.sub}
                </span>
              </span>
              <span className="flex items-end gap-0.5" aria-hidden="true">
                {[1, 2, 3].map((bar) => (
                  <span
                    key={bar}
                    className={`w-1 rounded-sm ${
                      bar <= network.strength ? "bg-[#1c1b1f]" : "bg-[#d4d4d8]"
                    }`}
                    style={{ height: 3 + bar * 2.5 }}
                  />
                ))}
              </span>
              {network.sub === "Secured" && (
                <Lock className="h-3 w-3 shrink-0 text-[#9a9aa0]" />
              )}
            </TapTarget>
          ))}
        </div>
        <p className="px-2 text-center text-[9px] leading-relaxed text-[#8a8a90]">
          Tap a network to connect. Saved networks join automatically.
        </p>
      </div>
    </div>
  );
}

const PHOTO_TILES = [
  { label: "Photo 1", emoji: "🌅", bg: "from-orange-200 via-amber-100 to-sky-200" },
  { label: "Photo 2", emoji: "🏖️", bg: "from-sky-200 via-cyan-100 to-amber-100" },
  { label: "Photo 3", emoji: "🌿", bg: "from-emerald-200 via-lime-100 to-teal-100" },
  { label: "Photo 4", emoji: "🐶", bg: "from-amber-100 via-orange-100 to-rose-100" },
  { label: "Photo 5", emoji: "🎂", bg: "from-pink-200 via-rose-100 to-amber-100" },
  { label: "Photo 6", emoji: "🏔️", bg: "from-slate-200 via-sky-100 to-indigo-100" },
  { label: "Photo 7", emoji: "🌺", bg: "from-rose-200 via-pink-100 to-fuchsia-100" },
  { label: "Photo 8", emoji: "☕", bg: "from-stone-200 via-amber-100 to-orange-100" },
  { label: "Photo 9", emoji: "🎉", bg: "from-violet-200 via-indigo-100 to-sky-100" },
];

function PhotosScreen({ onTap, highlight, disabled }: ScreenProps) {
  return (
    <div className="flex h-full flex-col bg-[#f4f4f6]">
      <ScreenHeader title="Photos" />
      <div className="flex-1 px-3 pb-3">
        <p className="mb-2 px-1 text-[10px] font-semibold uppercase tracking-wide text-[#8a8a90]">
          Today
        </p>
        <div className="grid grid-cols-3 gap-1.5">
          {PHOTO_TILES.map((tile) => (
            <TapTarget
              key={tile.label}
              label={tile.label}
              onTap={onTap}
              highlight={highlight}
              disabled={disabled}
              className="block rounded-xl"
            >
              <span
                className={`flex aspect-[4/5] w-full items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br text-[28px] shadow-sm ${tile.bg}`}
              >
                {tile.emoji}
              </span>
            </TapTarget>
          ))}
        </div>
      </div>
    </div>
  );
}

function PhotoDetailScreen({
  onTap,
  highlight,
  disabled,
  completed,
}: ScreenProps) {
  return (
    <div className="flex h-full flex-col bg-[#f4f4f6]">
      <ScreenHeader title="Photo" />
      <div className="flex flex-1 flex-col px-3 pb-3">
        <div className="relative flex flex-1 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-orange-200 via-amber-100 to-sky-200 shadow-sm">
          <span className="text-[84px]" aria-hidden="true">
            🌅
          </span>
          <span className="absolute left-2 top-2 rounded-full bg-black/45 px-2 py-0.5 text-[9px] font-medium text-white backdrop-blur">
            Sunday, 27 December
          </span>
          {completed && (
            <span className="fade-up absolute bottom-2 left-1/2 inline-flex -translate-x-1/2 items-center gap-1 rounded-full bg-teal px-3 py-1 text-[10px] font-semibold text-white shadow-lg">
              <Check className="h-3 w-3" strokeWidth={3} />
              Shared to WhatsApp
            </span>
          )}
        </div>
        <div className="mt-3 flex items-center justify-around rounded-2xl bg-white px-2 py-2.5 shadow-sm">
          <TapTarget
            label="Share"
            onTap={onTap}
            highlight={highlight}
            disabled={disabled}
            className="flex flex-col items-center gap-1 rounded-xl px-3 py-1"
          >
            <span className="grid h-9 w-9 place-items-center rounded-full bg-[#0b63ce] text-white">
              <Share2 className="h-4 w-4" />
            </span>
            <span className="text-[9.5px] font-medium text-[#1c1b1f]">
              Share
            </span>
          </TapTarget>
          <TapTarget
            label="Favorite"
            onTap={onTap}
            highlight={highlight}
            disabled={disabled}
            className="flex flex-col items-center gap-1 rounded-xl px-3 py-1"
          >
            <span className="grid h-9 w-9 place-items-center rounded-full bg-[#f1f1f5] text-[#be123c]">
              <Heart className="h-4 w-4" />
            </span>
            <span className="text-[9.5px] font-medium text-[#1c1b1f]">
              Favorite
            </span>
          </TapTarget>
          <TapTarget
            label="Edit"
            onTap={onTap}
            highlight={highlight}
            disabled={disabled}
            className="flex flex-col items-center gap-1 rounded-xl px-3 py-1"
          >
            <span className="grid h-9 w-9 place-items-center rounded-full bg-[#f1f1f5] text-[#1c1b1f]">
              <Pencil className="h-4 w-4" />
            </span>
            <span className="text-[9.5px] font-medium text-[#1c1b1f]">Edit</span>
          </TapTarget>
          <TapTarget
            label="Delete"
            onTap={onTap}
            highlight={highlight}
            disabled={disabled}
            className="flex flex-col items-center gap-1 rounded-xl px-3 py-1"
          >
            <span className="grid h-9 w-9 place-items-center rounded-full bg-[#f1f1f5] text-[#be123c]">
              <Trash2 className="h-4 w-4" />
            </span>
            <span className="text-[9.5px] font-medium text-[#1c1b1f]">
              Delete
            </span>
          </TapTarget>
        </div>
      </div>
    </div>
  );
}

const WHATSAPP_CHATS = [
  {
    label: "Reddy Family Group",
    sub: "Harsha: Amma, try video calling the kids!",
    time: "10:42",
    avatar: "👨‍👩‍👧‍👦",
    bg: "bg-[#dcfce7]",
    unread: 2,
  },
  {
    label: "Aarav & Ananya",
    sub: "Aarav: Hi Ammamma! 👋",
    time: "Yesterday",
    avatar: "🧒",
    bg: "bg-[#fef3c7]",
    unread: 0,
  },
  {
    label: "Ravi Kumar (Milkman)",
    sub: "Bill sent · ₹500 for December",
    time: "Yesterday",
    avatar: "🥛",
    bg: "bg-[#e0f2fe]",
    unread: 0,
  },
  {
    label: "Reddy Society Group",
    sub: "Secretary: Water supply tomorrow",
    time: "Mon",
    avatar: "🏢",
    bg: "bg-[#ede9fe]",
    unread: 0,
  },
];

function WhatsAppScreen({ onTap, highlight, disabled }: ScreenProps) {
  return (
    <div className="flex h-full flex-col bg-white">
      <div className="flex items-center gap-2 bg-[#075e54] px-3 pb-2.5 pt-2.5 text-white">
        <span className="text-[19px] font-bold tracking-tight">WhatsApp</span>
        <span className="ml-auto flex items-center gap-3">
          <Search className="h-4 w-4" aria-hidden="true" />
          <MoreVertical className="h-4 w-4" aria-hidden="true" />
        </span>
      </div>
      <div className="px-3 py-2">
        <div className="flex items-center gap-2 rounded-full bg-[#f0f2f5] px-3 py-1.5 text-[10.5px] text-[#667781]">
          <Search className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Search chats</span>
        </div>
      </div>
      <div className="flex-1 overflow-hidden">
        {WHATSAPP_CHATS.map((chat, index) => (
          <TapTarget
            key={chat.label}
            label={chat.label}
            onTap={onTap}
            highlight={highlight}
            disabled={disabled}
            className={`flex w-full items-center gap-2.5 px-3 py-2.5 ${
              index === WHATSAPP_CHATS.length - 1
                ? ""
                : "border-b border-[#f0f2f5]"
            }`}
          >
            <span
              className={`grid h-10 w-10 shrink-0 place-items-center rounded-full text-lg ${chat.bg}`}
            >
              {chat.avatar}
            </span>
            <span className="min-w-0 flex-1">
              <span className="flex items-center justify-between gap-2">
                <span className="truncate text-[12.5px] font-semibold text-[#111b21]">
                  {chat.label}
                </span>
                <span className="shrink-0 text-[9px] text-[#667781]">
                  {chat.time}
                </span>
              </span>
              <span className="mt-0.5 flex items-center justify-between gap-2">
                <span className="truncate text-[10.5px] text-[#667781]">
                  {chat.sub}
                </span>
                {chat.unread > 0 && (
                  <span className="grid h-4 min-w-4 shrink-0 place-items-center rounded-full bg-[#25d366] px-1 text-[8.5px] font-bold text-white">
                    {chat.unread}
                  </span>
                )}
              </span>
            </span>
          </TapTarget>
        ))}
      </div>
      <div className="flex items-center justify-around border-t border-[#f0f2f5] px-2 py-2 text-[9px] font-medium text-[#667781]">
        <span className="flex flex-col items-center gap-0.5 text-[#075e54]">
          <MessageCircle className="h-4 w-4" aria-hidden="true" />
          Chats
        </span>
        <span className="flex flex-col items-center gap-0.5">
          <Users className="h-4 w-4" aria-hidden="true" />
          Status
        </span>
        <span className="flex flex-col items-center gap-0.5">
          <Phone className="h-4 w-4" aria-hidden="true" />
          Calls
        </span>
      </div>
    </div>
  );
}

function WhatsAppChatScreen({
  onTap,
  highlight,
  disabled,
  completed,
}: ScreenProps) {
  return (
    <div className="flex h-full flex-col bg-[#efeae2]">
      <div className="flex items-center gap-1.5 bg-[#075e54] px-2.5 py-2 text-white">
        <ChevronLeft className="h-5 w-5 shrink-0" aria-hidden="true" />
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#dcfce7] text-base">
          👨‍👩‍👧‍👦
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[11.5px] font-semibold leading-tight">
            Reddy Family Group
          </span>
          <span className="block truncate text-[8.5px] text-white/75">
            Harsha, Amma, Nanna +3
          </span>
        </span>
        <TapTarget
          label="Video call"
          onTap={onTap}
          highlight={highlight}
          disabled={disabled}
          className="grid h-8 w-8 shrink-0 place-items-center rounded-full"
        >
          <Video className="h-4.5 w-4.5 text-white" aria-hidden="true" />
        </TapTarget>
        <TapTarget
          label="Voice call"
          onTap={onTap}
          highlight={highlight}
          disabled={disabled}
          className="grid h-8 w-8 shrink-0 place-items-center rounded-full"
        >
          <Phone className="h-4 w-4 text-white" aria-hidden="true" />
        </TapTarget>
      </div>

      {completed && (
        <div className="flex items-center gap-2 bg-[#dcfce7] px-3 py-2 text-[10.5px] font-medium text-[#166534]">
          <Video className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          Video call started — Aarav &amp; Ananya are joining…
        </div>
      )}

      <div className="flex-1 space-y-2 overflow-hidden px-3 py-3">
        <p className="mx-auto w-fit rounded-full bg-[#e2e8f0] px-2.5 py-0.5 text-[8.5px] font-medium text-[#475569]">
          Today
        </p>
        <div className="ml-auto max-w-[82%] rounded-2xl rounded-tr-sm bg-[#d9fdd3] px-3 py-2 shadow-sm">
          <p className="text-[11px] leading-snug text-[#111b21]">
            Amma, try video calling the kids! Tap the video camera at the top
            right.
          </p>
          <p className="mt-0.5 text-right text-[8px] text-[#667781]">
            10:42 ✓✓
          </p>
        </div>
        <div className="max-w-[78%] rounded-2xl rounded-tl-sm bg-white px-3 py-2 shadow-sm">
          <p className="text-[11px] leading-snug text-[#111b21]">
            OK beta 👍
          </p>
          <p className="mt-0.5 text-right text-[8px] text-[#667781]">10:43</p>
        </div>
        <div className="max-w-[78%] rounded-2xl rounded-tl-sm bg-white px-3 py-2 shadow-sm">
          <p className="text-[11px] leading-snug text-[#111b21]">
            Hi Ammamma! 👋 We are ready!
          </p>
          <p className="mt-0.5 text-right text-[8px] text-[#667781]">10:44</p>
        </div>
      </div>

      <div className="flex items-center gap-2 px-2.5 pb-3">
        <div className="flex flex-1 items-center gap-2 rounded-full bg-white px-3 py-2 shadow-sm">
          <span className="flex-1 text-[10.5px] text-[#667781]">Message</span>
          <Mic className="h-3.5 w-3.5 text-[#667781]" aria-hidden="true" />
        </div>
        <span className="grid h-9 w-9 place-items-center rounded-full bg-[#25d366] text-white shadow-sm">
          <Send className="h-4 w-4" aria-hidden="true" />
        </span>
      </div>
    </div>
  );
}

const PHONEPE_ACTIONS = [
  { label: "Send money", icon: <Send className="h-4 w-4" /> },
  { label: "Mobile recharge", icon: <Smartphone className="h-4 w-4" /> },
  { label: "Electricity bill", icon: <Wallet className="h-4 w-4" /> },
  { label: "UPI ID", icon: <BadgeCheck className="h-4 w-4" /> },
];

function PhonePeScreen({ onTap, highlight, disabled }: ScreenProps) {
  return (
    <div className="flex h-full flex-col bg-[#f5f3ff]">
      <div className="bg-[#5f259f] px-3 pb-8 pt-2.5 text-white">
        <div className="flex items-center gap-2">
          <span className="grid h-7 w-7 place-items-center rounded-full bg-white/20 text-[11px] font-bold">
            A
          </span>
          <span className="text-[12.5px] font-semibold">Hi Amma 👋</span>
          <span className="ml-auto text-[15px] font-black tracking-tight">
            PhonePe
          </span>
        </div>
      </div>
      <div className="-mt-6 px-3">
        <div className="rounded-2xl bg-white p-3 shadow-sm">
          <p className="text-[9px] font-semibold uppercase tracking-wide text-[#7a7a80]">
            PhonePe Wallet · Reddy Home UPI
          </p>
          <p className="mt-1 flex items-baseline gap-1 text-[22px] font-bold leading-none text-[#1c1b1f]">
            <IndianRupee className="h-4 w-4" aria-hidden="true" />
            2,450
            <span className="text-[11px] font-medium text-[#7a7a80]">.00</span>
          </p>
        </div>
      </div>
      <div className="mt-3 grid grid-cols-4 gap-2 px-3">
        {PHONEPE_ACTIONS.map((action) => (
          <TapTarget
            key={action.label}
            label={action.label}
            onTap={onTap}
            highlight={highlight}
            disabled={disabled}
            className="flex flex-col items-center gap-1 rounded-2xl bg-white px-1 py-2.5 shadow-sm"
          >
            <span className="grid h-8 w-8 place-items-center rounded-full bg-[#ede9fe] text-[#5f259f]">
              {action.icon}
            </span>
            <span className="text-center text-[8.5px] font-medium leading-tight text-[#1c1b1f]">
              {action.label}
            </span>
          </TapTarget>
        ))}
      </div>
      <div className="mt-3 flex-1 px-3">
        <p className="px-1 pb-1.5 text-[9.5px] font-semibold uppercase tracking-wide text-[#8a8a90]">
          Recent payments
        </p>
        <div className="rounded-2xl bg-white shadow-sm">
          <div className="flex items-center gap-2.5 border-b border-[#ececf0] px-3 py-2.5">
            <span className="grid h-8 w-8 place-items-center rounded-full bg-[#dcfce7] text-[11px] font-bold text-[#166534]">
              R
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[11.5px] font-medium text-[#1c1b1f]">
                Ravi Kumar (Milkman)
              </span>
              <span className="block text-[9px] text-[#7a7a80]">
                1 Dec · Milk
              </span>
            </span>
            <span className="text-[11.5px] font-semibold text-[#1c1b1f]">
              −₹500
            </span>
          </div>
          <div className="flex items-center gap-2.5 px-3 py-2.5">
            <span className="grid h-8 w-8 place-items-center rounded-full bg-[#fef3c7] text-[11px] font-bold text-[#92400e]">
              M
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[11.5px] font-medium text-[#1c1b1f]">
                More Supermarket
              </span>
              <span className="block text-[9px] text-[#7a7a80]">
                24 Dec · Groceries
              </span>
            </span>
            <span className="text-[11.5px] font-semibold text-[#1c1b1f]">
              −₹1,240
            </span>
          </div>
        </div>
        <p className="mt-2.5 flex items-start gap-1.5 rounded-xl bg-[#ede9fe] px-2.5 py-2 text-[9px] leading-relaxed text-[#4c1d95]">
          <ShieldCheck className="mt-0.5 h-3 w-3 shrink-0" aria-hidden="true" />
          PhonePe never asks for your PIN over a call. Check the name before
          you pay.
        </p>
      </div>
    </div>
  );
}

const PHONEPE_CONTACTS = [
  {
    label: "Ravi Kumar (Milkman)",
    sub: "PhonePe · Saved contact",
    initial: "R",
    bg: "bg-[#dcfce7] text-[#166534]",
  },
  {
    label: "Suresh",
    sub: "PhonePe",
    initial: "S",
    bg: "bg-[#e0f2fe] text-[#075985]",
  },
  {
    label: "Lakshmi",
    sub: "PhonePe",
    initial: "L",
    bg: "bg-[#fce7f3] text-[#9d174d]",
  },
  {
    label: "Aarav",
    sub: "PhonePe",
    initial: "A",
    bg: "bg-[#fef3c7] text-[#92400e]",
  },
];

function PhonePeSendScreen({ onTap, highlight, disabled }: ScreenProps) {
  return (
    <div className="flex h-full flex-col bg-[#f5f3ff]">
      <div className="flex items-center gap-1.5 bg-white px-3 pb-2 pt-2.5">
        <ChevronLeft className="h-5 w-5 text-[#1c1b1f]" aria-hidden="true" />
        <h1 className="text-[16px] font-bold tracking-tight text-[#1c1b1f]">
          Send money to
        </h1>
      </div>
      <div className="px-3 pb-2">
        <div className="flex items-center gap-2 rounded-full bg-white px-3 py-2 text-[10.5px] text-[#7a7a80] shadow-sm">
          <Search className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Enter name or UPI ID</span>
        </div>
      </div>
      <div className="flex-1 px-3">
        <p className="px-1 pb-1.5 pt-1 text-[9.5px] font-semibold uppercase tracking-wide text-[#8a8a90]">
          Saved contacts
        </p>
        <div className="rounded-2xl bg-white shadow-sm">
          {PHONEPE_CONTACTS.map((contact, index) => (
            <TapTarget
              key={contact.label}
              label={contact.label}
              onTap={onTap}
              highlight={highlight}
              disabled={disabled}
              className={`flex w-full items-center gap-2.5 px-3 py-2.5 ${
                index === 0 ? "rounded-t-2xl" : ""
              } ${index === PHONEPE_CONTACTS.length - 1 ? "rounded-b-2xl" : ""} ${
                index === PHONEPE_CONTACTS.length - 1
                  ? ""
                  : "border-b border-[#ececf0]"
              }`}
            >
              <span
                className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-[11px] font-bold ${contact.bg}`}
              >
                {contact.initial}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[12px] font-medium text-[#1c1b1f]">
                  {contact.label}
                </span>
                <span className="block truncate text-[9.5px] text-[#7a7a80]">
                  {contact.sub}
                </span>
              </span>
              <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[#b0b0b6]" />
            </TapTarget>
          ))}
        </div>
        <p className="mt-2.5 flex items-start gap-1.5 rounded-xl bg-[#ede9fe] px-2.5 py-2 text-[9px] leading-relaxed text-[#4c1d95]">
          <ShieldCheck className="mt-0.5 h-3 w-3 shrink-0" aria-hidden="true" />
          Always check the full name before sending money.
        </p>
      </div>
    </div>
  );
}

function PhonePeConfirmScreen({
  onTap,
  highlight,
  disabled,
  completed,
}: ScreenProps) {
  return (
    <div className="flex h-full flex-col bg-[#f5f3ff]">
      <div className="flex items-center gap-1.5 bg-white px-3 pb-2 pt-2.5">
        <ChevronLeft className="h-5 w-5 text-[#1c1b1f]" aria-hidden="true" />
        <h1 className="text-[16px] font-bold tracking-tight text-[#1c1b1f]">
          Paying
        </h1>
      </div>
      <div className="flex-1 space-y-3 px-3 pt-2">
        <div className="flex flex-col items-center rounded-2xl bg-white px-3 py-4 shadow-sm">
          <span className="grid h-12 w-12 place-items-center rounded-full bg-[#dcfce7] text-[16px] font-bold text-[#166534]">
            R
          </span>
          <p className="mt-2 text-[13px] font-semibold text-[#1c1b1f]">
            Ravi Kumar (Milkman)
          </p>
          <p className="mt-0.5 flex items-center gap-1 text-[9.5px] font-medium text-[#166534]">
            <BadgeCheck className="h-3 w-3" aria-hidden="true" />
            PhonePe verified · Saved contact
          </p>
          <p className="mt-3 flex items-baseline gap-0.5 text-[34px] font-bold leading-none text-[#1c1b1f]">
            <IndianRupee className="h-5 w-5" aria-hidden="true" />
            500
          </p>
          <p className="mt-1.5 rounded-full bg-[#f5f3ff] px-2.5 py-0.5 text-[9.5px] text-[#5f259f]">
            Milk · December
          </p>
        </div>

        <div className="flex items-start gap-2 rounded-2xl border border-[#ddd6fe] bg-[#ede9fe] px-3 py-2.5">
          <ShieldCheck
            className="mt-0.5 h-4 w-4 shrink-0 text-[#5f259f]"
            aria-hidden="true"
          />
          <div>
            <p className="text-[10.5px] font-semibold text-[#4c1d95]">
              Check the name and amount
            </p>
            <p className="mt-0.5 text-[9px] leading-relaxed text-[#5b21b6]">
              You are sending ₹500 to Ravi Kumar (Milkman). This cannot be
              undone.
            </p>
          </div>
        </div>

        {completed ? (
          <div className="flex items-center justify-center gap-2 rounded-2xl bg-[#16a34a] px-4 py-3 text-[13px] font-semibold text-white shadow-sm">
            <Check className="h-4 w-4" strokeWidth={3} aria-hidden="true" />
            Paid ₹500 to Ravi Kumar
          </div>
        ) : (
          <TapTarget
            label="Pay ₹500"
            onTap={onTap}
            highlight={highlight}
            disabled={disabled}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#5f259f] px-4 py-3 text-[13px] font-semibold text-white shadow-sm"
          >
            <IndianRupee className="h-4 w-4" aria-hidden="true" />
            Pay ₹500
          </TapTarget>
        )}

        <TapTarget
          label="Change"
          onTap={onTap}
          highlight={highlight}
          disabled={disabled}
          className="mx-auto block rounded-full px-3 py-1 text-center text-[10.5px] font-medium text-[#5f259f]"
        >
          Change payee or amount
        </TapTarget>
      </div>
    </div>
  );
}

function ChatGptLogo({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 3.4a4.3 4.3 0 0 1 4.1 3.1 4.3 4.3 0 0 1 3.4 5.5 4.3 4.3 0 0 1-2.6 6 4.3 4.3 0 0 1-7 1.6 4.3 4.3 0 0 1-5.3-3 4.3 4.3 0 0 1 1.4-6.3A4.3 4.3 0 0 1 12 3.4Z" />
      <path d="M12 8.1v7.8M8.6 10.1l6.8 3.8M15.4 10.1l-6.8 3.8" />
    </svg>
  );
}

function GoogleG({ className = "h-3.5 w-3.5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5a5.6 5.6 0 0 1-2.4 3.6v3h3.9c2.3-2.1 3.5-5.2 3.5-8.8Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.1 0-5.8-2.1-6.7-5H1.3v3.1A12 12 0 0 0 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.3 14.3a7.2 7.2 0 0 1 0-4.6V6.6H1.3a12 12 0 0 0 0 10.8l4-3.1Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4A12 12 0 0 0 1.3 6.6l4 3.1c.9-2.9 3.6-4.9 6.7-4.9Z"
      />
    </svg>
  );
}

const PLAY_STORE_APPS = [
  {
    name: "ChatGPT",
    sub: "OpenAI · Contains ads · In-app purchases",
    icon: "🤖",
    bg: "bg-[#10a37f]",
  },
  {
    name: "WhatsApp",
    sub: "Meta · Free",
    icon: "💬",
    bg: "bg-[#25d366]",
  },
  {
    name: "PhonePe",
    sub: "PhonePe · Free",
    icon: "पे",
    bg: "bg-[#5f259f]",
  },
  {
    name: "Google",
    sub: "Google LLC · Free",
    icon: "🔍",
    bg: "bg-white",
  },
];

function PlayStoreScreen({ onTap, highlight, disabled }: ScreenProps) {
  return (
    <div className="flex h-full flex-col bg-white">
      <div className="flex items-center gap-2 px-3 pb-2 pt-2.5">
        <PlayStoreIcon />
        <span className="text-[17px] font-semibold tracking-tight text-[#1c1b1f]">
          Google Play
        </span>
        <span className="ml-auto grid h-7 w-7 place-items-center rounded-full bg-[#f1f3f4] text-[#5f6368]">
          <MoreVertical className="h-4 w-4" aria-hidden="true" />
        </span>
      </div>
      <div className="px-3 pb-2">
        <TapTarget
          label="Search"
          onTap={onTap}
          highlight={highlight}
          disabled={disabled}
          className="flex w-full items-center gap-2 rounded-full bg-[#f1f3f4] px-3.5 py-2.5"
        >
          <Search className="h-4 w-4 text-[#5f6368]" aria-hidden="true" />
          <span className="text-[12px] text-[#5f6368]">
            Search apps &amp; games
          </span>
        </TapTarget>
      </div>
      <div className="flex gap-2 px-3 pb-2 text-[10.5px] font-medium">
        <span className="rounded-full bg-[#e8f0fe] px-3 py-1 text-[#1967d2]">
          For you
        </span>
        <span className="px-2 py-1 text-[#5f6368]">Top charts</span>
        <span className="px-2 py-1 text-[#5f6368]">Kids</span>
      </div>
      <div className="flex-1 overflow-hidden px-3">
        <p className="px-1 pb-1.5 text-[10px] font-semibold uppercase tracking-wide text-[#5f6368]">
          Suggested for you
        </p>
        <div className="space-y-0.5">
          {PLAY_STORE_APPS.map((app) => (
            <div key={app.name} className="flex items-center gap-3 px-1 py-2">
              <span
                className={`grid h-11 w-11 shrink-0 place-items-center rounded-[14px] text-lg shadow-sm ${app.bg}`}
              >
                {app.icon}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[12.5px] font-medium text-[#1c1b1f]">
                  {app.name}
                </span>
                <span className="block truncate text-[10px] text-[#5f6368]">
                  {app.sub}
                </span>
              </span>
              <span className="text-[10px] font-semibold text-[#01875f]">
                Free
              </span>
            </div>
          ))}
        </div>
      </div>
      <div className="flex items-center justify-around border-t border-[#ececf0] px-2 py-2 text-[9px] font-medium text-[#5f6368]">
        <span className="flex flex-col items-center gap-0.5 text-[#01875f]">
          <Play className="h-4 w-4" aria-hidden="true" />
          Games
        </span>
        <span className="flex flex-col items-center gap-0.5">
          <Sparkles className="h-4 w-4" aria-hidden="true" />
          Apps
        </span>
        <span className="flex flex-col items-center gap-0.5">
          <Search className="h-4 w-4" aria-hidden="true" />
          Search
        </span>
        <span className="flex flex-col items-center gap-0.5">
          <Folder className="h-4 w-4" aria-hidden="true" />
          Books
        </span>
      </div>
    </div>
  );
}

function PlayStoreResultsScreen({ onTap, highlight, disabled }: ScreenProps) {
  return (
    <div className="flex h-full flex-col bg-white">
      <div className="flex items-center gap-2 px-3 pb-2 pt-2.5">
        <ChevronLeft className="h-5 w-5 text-[#1c1b1f]" aria-hidden="true" />
        <div className="flex flex-1 items-center gap-2 rounded-full bg-[#f1f3f4] px-3 py-2">
          <Search className="h-3.5 w-3.5 text-[#5f6368]" aria-hidden="true" />
          <span className="text-[12px] text-[#1c1b1f]">ChatGPT</span>
        </div>
      </div>
      <div className="flex-1 overflow-hidden px-3 pt-1">
        <TapTarget
          label="ChatGPT"
          onTap={onTap}
          highlight={highlight}
          disabled={disabled}
          className="flex w-full items-center gap-3 rounded-2xl px-1 py-2.5"
        >
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-[15px] bg-[#10a37f] text-white shadow-sm">
            <ChatGptLogo className="h-6 w-6" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[13px] font-semibold text-[#1c1b1f]">
              ChatGPT
            </span>
            <span className="block truncate text-[10px] text-[#5f6368]">
              OpenAI · Contains ads · In-app purchases
            </span>
            <span className="mt-0.5 flex items-center gap-1 text-[9.5px] text-[#5f6368]">
              4.8 <Star className="h-2.5 w-2.5 fill-[#5f6368]" aria-hidden="true" />
              · 2.1M reviews · 10M+ downloads
            </span>
          </span>
          <span className="rounded-full bg-[#01875f] px-3 py-1 text-[10px] font-semibold text-white">
            Free
          </span>
        </TapTarget>
        <div className="mt-2 border-t border-[#ececf0] pt-2">
          <p className="px-1 text-[10px] font-semibold uppercase tracking-wide text-[#5f6368]">
            People also search for
          </p>
          <div className="mt-1.5 flex flex-wrap gap-1.5 px-1">
            {["ChatGPT Go", "AI chat", "Gemini", "Claude"].map((term) => (
              <span
                key={term}
                className="rounded-full bg-[#f1f3f4] px-2.5 py-1 text-[10px] text-[#5f6368]"
              >
                {term}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function PlayStoreDetailScreen({ onTap, highlight, disabled }: ScreenProps) {
  return (
    <div className="flex h-full flex-col bg-white">
      <div className="flex items-center gap-2 px-3 pb-1 pt-2.5">
        <ChevronLeft className="h-5 w-5 text-[#1c1b1f]" aria-hidden="true" />
        <span className="text-[12px] font-medium text-[#5f6368]">
          App details
        </span>
      </div>
      <div className="flex-1 overflow-hidden px-3 pt-1">
        <div className="flex items-center gap-3">
          <span className="grid h-14 w-14 shrink-0 place-items-center rounded-[18px] bg-[#10a37f] text-white shadow-sm">
            <ChatGptLogo className="h-7 w-7" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[16px] font-semibold text-[#1c1b1f]">
              ChatGPT
            </p>
            <p className="text-[10.5px] font-medium text-[#01875f]">OpenAI</p>
            <p className="text-[9.5px] text-[#5f6368]">
              Contains ads · In-app purchases
            </p>
          </div>
        </div>
        <div className="mt-3 flex items-center justify-around rounded-2xl bg-[#f8f9fa] px-2 py-2.5 text-center">
          <div>
            <p className="flex items-center justify-center gap-0.5 text-[11px] font-semibold text-[#1c1b1f]">
              4.8 <Star className="h-2.5 w-2.5 fill-[#1c1b1f]" aria-hidden="true" />
            </p>
            <p className="text-[8.5px] text-[#5f6368]">2.1M reviews</p>
          </div>
          <div className="h-6 w-px bg-[#e0e0e0]" />
          <div>
            <p className="text-[11px] font-semibold text-[#1c1b1f]">10M+</p>
            <p className="text-[8.5px] text-[#5f6368]">Downloads</p>
          </div>
          <div className="h-6 w-px bg-[#e0e0e0]" />
          <div>
            <p className="text-[11px] font-semibold text-[#1c1b1f]">3+</p>
            <p className="text-[8.5px] text-[#5f6368]">Rated for 3+</p>
          </div>
        </div>
        <TapTarget
          label="Install"
          onTap={onTap}
          highlight={highlight}
          disabled={disabled}
          className="mt-3 flex w-full items-center justify-center rounded-full bg-[#01875f] px-4 py-2.5 text-[13px] font-semibold text-white shadow-sm"
        >
          Install
        </TapTarget>
        <div className="mt-3 flex items-center justify-around text-[9px] text-[#5f6368]">
          <span className="flex items-center gap-1">
            <Share2 className="h-3.5 w-3.5" aria-hidden="true" /> Share
          </span>
          <span className="flex items-center gap-1">
            <Heart className="h-3.5 w-3.5" aria-hidden="true" /> Add to wishlist
          </span>
        </div>
        <div className="mt-3 flex gap-2 overflow-hidden">
          {["🐱", "📝", "🌍"].map((emoji) => (
            <div
              key={emoji}
              className="grid h-24 w-16 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-[#e8f0fe] to-[#fce8e6] text-[22px]"
            >
              {emoji}
            </div>
          ))}
        </div>
        <p className="mt-3 text-[10px] font-semibold text-[#1c1b1f]">
          About this app
        </p>
        <p className="mt-1 text-[10px] leading-relaxed text-[#5f6368]">
          ChatGPT helps you write, learn, brainstorm and create images. Ask
          anything in your own words.
        </p>
      </div>
    </div>
  );
}

function ChatGptScreen({ onTap, highlight, disabled }: ScreenProps) {
  return (
    <div className="flex h-full flex-col bg-white">
      <div className="flex items-center gap-2 px-3 pb-2 pt-2.5">
        <Menu className="h-5 w-5 text-[#1c1b1f]" aria-hidden="true" />
        <span className="text-[16px] font-semibold tracking-tight text-[#1c1b1f]">
          ChatGPT
        </span>
        <span className="ml-auto grid h-7 w-7 place-items-center rounded-full bg-[#10a37f] text-white">
          <ChatGptLogo className="h-4 w-4" />
        </span>
      </div>
      <div className="flex-1 space-y-3 overflow-hidden px-3 pt-2">
        <div className="max-w-[88%] rounded-2xl rounded-tl-sm bg-[#f4f4f5] px-3 py-2.5 text-[12px] leading-snug text-[#1c1b1f]">
          Hi Amma! What would you like to do today?
        </div>
        <div className="flex flex-wrap gap-1.5">
          {["Generate an image", "Write a poem", "Explain a photo"].map(
            (chip) => (
              <span
                key={chip}
                className="rounded-full border border-[#10a37f]/30 bg-[#10a37f]/5 px-3 py-1.5 text-[11px] font-medium text-[#0e7a5f]"
              >
                {chip}
              </span>
            ),
          )}
        </div>
        <TapTarget
          label="Sign in with Google"
          onTap={onTap}
          highlight={highlight}
          disabled={disabled}
          className="flex w-full items-center justify-center gap-2 rounded-full border border-[#dadce0] bg-white px-4 py-2.5 text-[12px] font-medium text-[#1c1b1f] shadow-sm"
        >
          <GoogleG /> Sign in with Google
        </TapTarget>
        <p className="text-center text-[9px] text-[#8a8a90]">
          Sign in to save your chats and pictures.
        </p>
      </div>
      <div className="flex items-center gap-2 px-3 pb-3">
        <div className="flex flex-1 items-center gap-2 rounded-full bg-[#f4f4f5] px-3 py-2 text-[10.5px] text-[#8a8a90]">
          <span className="flex-1">Message ChatGPT…</span>
          <Mic className="h-3.5 w-3.5" aria-hidden="true" />
        </div>
        <span className="grid h-9 w-9 place-items-center rounded-full bg-[#10a37f] text-white">
          <Send className="h-4 w-4" aria-hidden="true" />
        </span>
      </div>
    </div>
  );
}

function ChatGptGoogleScreen({ onTap, highlight, disabled }: ScreenProps) {
  const accounts = [
    {
      label: "Amma",
      sub: "amma.reddy@gmail.com",
      initial: "A",
      bg: "bg-[#f59e0b]",
    },
    {
      label: "Harsha",
      sub: "harsha.reddy@gmail.com",
      initial: "H",
      bg: "bg-[#0f766e]",
    },
  ];
  return (
    <div className="flex h-full flex-col bg-white">
      <div className="flex flex-col items-center gap-1.5 px-4 pb-3 pt-5">
        <GoogleG className="h-7 w-7" />
        <p className="text-[15px] font-medium text-[#1c1b1f]">
          Sign in with Google
        </p>
        <p className="text-[10.5px] text-[#5f6368]">
          Choose an account to continue to ChatGPT
        </p>
      </div>
      <div className="flex-1 overflow-hidden px-3">
        <div className="overflow-hidden rounded-2xl border border-[#ececf0]">
          {accounts.map((account, index) => (
            <TapTarget
              key={account.label}
              label={account.label}
              onTap={onTap}
              highlight={highlight}
              disabled={disabled}
              className={`flex w-full items-center gap-3 px-3 py-3 ${
                index === 0 ? "border-b border-[#ececf0]" : ""
              }`}
            >
              <span
                className={`grid h-9 w-9 shrink-0 place-items-center rounded-full text-[13px] font-semibold text-white ${account.bg}`}
              >
                {account.initial}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[12.5px] font-medium text-[#1c1b1f]">
                  {account.label}
                </span>
                <span className="block truncate text-[10px] text-[#5f6368]">
                  {account.sub}
                </span>
              </span>
              <ChevronRight
                className="h-4 w-4 text-[#b0b0b6]"
                aria-hidden="true"
              />
            </TapTarget>
          ))}
          <TapTarget
            label="Use another account"
            onTap={onTap}
            highlight={highlight}
            disabled={disabled}
            className="flex w-full items-center gap-3 border-t border-[#ececf0] px-3 py-3"
          >
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#f1f3f4] text-[#5f6368]">
              <Plus className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="text-[12.5px] font-medium text-[#1c1b1f]">
              Use another account
            </span>
          </TapTarget>
        </div>
        <p className="mt-3 px-2 text-[9px] leading-relaxed text-[#5f6368]">
          To continue, Google will share your name, email address and profile
          picture with ChatGPT.
        </p>
      </div>
    </div>
  );
}

function ChatGptConsentScreen({ onTap, highlight, disabled }: ScreenProps) {
  return (
    <div className="flex h-full flex-col bg-white">
      <div className="flex flex-col items-center gap-1.5 px-4 pb-2 pt-5">
        <GoogleG className="h-7 w-7" />
        <p className="text-[15px] font-medium text-[#1c1b1f]">
          Continue to ChatGPT
        </p>
      </div>
      <div className="flex-1 px-4 pt-2">
        <div className="flex items-center gap-2.5 rounded-2xl border border-[#ececf0] px-3 py-2.5">
          <span className="grid h-8 w-8 place-items-center rounded-full bg-[#f59e0b] text-[12px] font-semibold text-white">
            A
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[12px] font-medium text-[#1c1b1f]">
              Amma
            </span>
            <span className="block truncate text-[10px] text-[#5f6368]">
              amma.reddy@gmail.com
            </span>
          </span>
        </div>
        <p className="mt-4 text-[11px] leading-relaxed text-[#5f6368]">
          ChatGPT will receive your name, email address and profile picture.
        </p>
        <div className="mt-4 flex flex-col gap-2">
          <TapTarget
            label="Continue"
            onTap={onTap}
            highlight={highlight}
            disabled={disabled}
            className="flex w-full items-center justify-center rounded-full bg-[#1a73e8] px-4 py-2.5 text-[12.5px] font-semibold text-white shadow-sm"
          >
            Continue
          </TapTarget>
          <TapTarget
            label="Cancel"
            onTap={onTap}
            highlight={highlight}
            disabled={disabled}
            className="flex w-full items-center justify-center rounded-full px-4 py-2.5 text-[12px] font-medium text-[#1a73e8]"
          >
            Cancel
          </TapTarget>
        </div>
      </div>
    </div>
  );
}

function ChatGptHomeScreen({ onTap, highlight, disabled }: ScreenProps) {
  return (
    <div className="flex h-full flex-col bg-white">
      <div className="flex items-center gap-2 px-3 pb-2 pt-2.5">
        <Menu className="h-5 w-5 text-[#1c1b1f]" aria-hidden="true" />
        <span className="text-[16px] font-semibold tracking-tight text-[#1c1b1f]">
          ChatGPT
        </span>
        <span className="ml-auto flex items-center gap-1 rounded-full bg-[#e6f4ef] px-2 py-1 text-[9px] font-medium text-[#0e7a5f]">
          <span className="grid h-4 w-4 place-items-center rounded-full bg-[#f59e0b] text-[8px] font-bold text-white">
            A
          </span>
          Amma
        </span>
      </div>
      <div className="flex-1 space-y-3 overflow-hidden px-3 pt-2">
        <div className="max-w-[88%] rounded-2xl rounded-tl-sm bg-[#f4f4f5] px-3 py-2.5 text-[12px] leading-snug text-[#1c1b1f]">
          Hi Amma! What would you like to do today?
        </div>
        <div className="flex flex-wrap gap-1.5">
          {["Create image", "Write a poem", "Explain a photo"].map((chip) => (
            <TapTarget
              key={chip}
              label={chip}
              onTap={onTap}
              highlight={highlight}
              disabled={disabled}
              className="rounded-full border border-[#10a37f]/30 bg-[#10a37f]/5 px-3 py-1.5 text-[11px] font-medium text-[#0e7a5f]"
            >
              {chip}
            </TapTarget>
          ))}
        </div>
        <TapTarget
          label="Account: Amma"
          onTap={onTap}
          highlight={highlight}
          disabled={disabled}
          className="flex w-full items-center gap-2.5 rounded-2xl border border-[#ececf0] px-3 py-2.5"
        >
          <span className="grid h-7 w-7 place-items-center rounded-full bg-[#f59e0b] text-[11px] font-semibold text-white">
            A
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[11.5px] font-medium text-[#1c1b1f]">
              Account: Amma
            </span>
            <span className="block truncate text-[9.5px] text-[#5f6368]">
              Signed in with Google
            </span>
          </span>
          <Check className="h-4 w-4 text-[#10a37f]" aria-hidden="true" />
        </TapTarget>
      </div>
      <div className="flex items-center gap-2 px-3 pb-3">
        <div className="flex flex-1 items-center gap-2 rounded-full bg-[#f4f4f5] px-3 py-2 text-[10.5px] text-[#8a8a90]">
          <span className="flex-1">Message ChatGPT…</span>
          <Mic className="h-3.5 w-3.5" aria-hidden="true" />
        </div>
        <span className="grid h-9 w-9 place-items-center rounded-full bg-[#10a37f] text-white">
          <Send className="h-4 w-4" aria-hidden="true" />
        </span>
      </div>
    </div>
  );
}

function ChatGptPromptScreen({ onTap, highlight, disabled }: ScreenProps) {
  return (
    <div className="flex h-full flex-col bg-white">
      <div className="flex items-center gap-2 px-3 pb-2 pt-2.5">
        <ChevronLeft className="h-5 w-5 text-[#1c1b1f]" aria-hidden="true" />
        <span className="text-[15px] font-semibold text-[#1c1b1f]">
          Generate an image
        </span>
      </div>
      <div className="flex-1 space-y-3 overflow-hidden px-3 pt-2">
        <div className="max-w-[88%] rounded-2xl rounded-tl-sm bg-[#f4f4f5] px-3 py-2.5 text-[12px] leading-snug text-[#1c1b1f]">
          Describe the image you want to create.
        </div>
        <div className="rounded-2xl border border-[#10a37f]/40 bg-white px-3 py-2.5 shadow-sm">
          <p className="text-[9px] font-semibold uppercase tracking-wide text-[#8a8a90]">
            Your prompt
          </p>
          <p className="mt-1 text-[12.5px] font-medium text-[#1c1b1f]">
            a cat in space
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {["A cat in space", "A golden retriever in the rain"].map((chip) => (
            <span
              key={chip}
              className="rounded-full border border-[#10a37f]/30 bg-[#10a37f]/5 px-3 py-1.5 text-[11px] font-medium text-[#0e7a5f]"
            >
              {chip}
            </span>
          ))}
        </div>
        <TapTarget
          label="Generate"
          onTap={onTap}
          highlight={highlight}
          disabled={disabled}
          className="flex w-full items-center justify-center gap-1.5 rounded-full bg-[#10a37f] px-4 py-2.5 text-[12.5px] font-semibold text-white shadow-sm"
        >
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" /> Generate
        </TapTarget>
      </div>
    </div>
  );
}

function ChatGptResultScreen({
  onTap,
  highlight,
  disabled,
  completed,
}: ScreenProps) {
  return (
    <div className="flex h-full flex-col bg-white">
      <div className="flex items-center gap-2 px-3 pb-2 pt-2.5">
        <ChevronLeft className="h-5 w-5 text-[#1c1b1f]" aria-hidden="true" />
        <span className="text-[15px] font-semibold text-[#1c1b1f]">
          Your image
        </span>
      </div>
      <div className="flex-1 space-y-2.5 overflow-hidden px-3 pt-1">
        <div className="overflow-hidden rounded-2xl border border-[#ececf0] bg-white shadow-sm">
          <img
            src={chatgptCat}
            alt="A cat in space"
            className="h-[190px] w-full object-cover"
          />
          <p className="px-3 py-2 text-[11px] font-medium text-[#1c1b1f]">
            a cat in space
          </p>
        </div>
        {completed && (
          <div className="flex items-center gap-2 rounded-2xl bg-[#e6f4ef] px-3 py-2 text-[10.5px] font-medium text-[#0e7a5f]">
            <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            Shared to WhatsApp · Reddy Family Group
          </div>
        )}
        <TapTarget
          label="Share"
          onTap={onTap}
          highlight={highlight}
          disabled={disabled}
          className="flex w-full items-center justify-center gap-1.5 rounded-full bg-[#10a37f] px-4 py-2.5 text-[12.5px] font-semibold text-white shadow-sm"
        >
          <Share2 className="h-3.5 w-3.5" aria-hidden="true" /> Share
        </TapTarget>
        <div className="flex gap-2">
          <TapTarget
            label="Save to Photos"
            onTap={onTap}
            highlight={highlight}
            disabled={disabled}
            className="flex flex-1 items-center justify-center rounded-full border border-[#dadce0] bg-white px-3 py-2 text-[11px] font-medium text-[#1c1b1f]"
          >
            Save to Photos
          </TapTarget>
          <TapTarget
            label="Generate another"
            onTap={onTap}
            highlight={highlight}
            disabled={disabled}
            className="flex flex-1 items-center justify-center rounded-full border border-[#dadce0] bg-white px-3 py-2 text-[11px] font-medium text-[#1c1b1f]"
          >
            Generate another
          </TapTarget>
        </div>
      </div>
    </div>
  );
}

const GENERIC_ACTIONS = [
  "Search",
  "Get",
  "Install",
  "Open",
  "Sign in with Google",
  "Continue",
  "Allow",
  "Turn on",
  "Done",
];

function GenericAppScreen({
  onTap,
  highlight,
  disabled,
  completed,
  appName = "App",
}: ScreenProps) {
  const extra =
    highlight && !GENERIC_ACTIONS.some((action) => labelsMatch(action, highlight))
      ? highlight
      : null;
  return (
    <div className="flex h-full flex-col bg-[#f4f4f6]">
      <div className="flex items-center gap-1.5 bg-white px-3 pb-2 pt-2.5">
        <ChevronLeft className="h-5 w-5 text-[#1c1b1f]" aria-hidden="true" />
        <h1 className="truncate text-[16px] font-bold tracking-tight text-[#1c1b1f]">
          {appName}
        </h1>
      </div>
      <div className="px-3 pb-2">
        <div className="flex items-center gap-2 rounded-full bg-white px-3 py-2 text-[10.5px] text-[#7a7a80] shadow-sm">
          <Search className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Search</span>
        </div>
      </div>
      <div className="flex-1 overflow-hidden px-3">
        <div className="rounded-2xl bg-white shadow-sm">
          {GENERIC_ACTIONS.map((action, index) => (
            <TapTarget
              key={action}
              label={action}
              onTap={onTap}
              highlight={highlight}
              disabled={disabled}
              className={`flex w-full items-center gap-2.5 px-3 py-2.5 ${
                index === 0 ? "rounded-t-2xl" : ""
              } ${index === GENERIC_ACTIONS.length - 1 ? "rounded-b-2xl" : ""} ${
                index === GENERIC_ACTIONS.length - 1
                  ? ""
                  : "border-b border-[#ececf0]"
              }`}
            >
              <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[#eef2ff] text-[#2563eb]">
                {action === "Done" ? (
                  <Check className="h-3.5 w-3.5" strokeWidth={3} />
                ) : (
                  <ChevronRight className="h-3.5 w-3.5" />
                )}
              </span>
              <span className="min-w-0 flex-1 truncate text-[12.5px] font-medium text-[#1c1b1f]">
                {action}
              </span>
              {completed && action === "Done" && (
                <span className="rounded-full bg-teal-soft px-1.5 py-0.5 text-[8.5px] font-bold uppercase tracking-wide text-teal">
                  Done
                </span>
              )}
            </TapTarget>
          ))}
        </div>
        {extra && (
          <TapTarget
            label={extra}
            onTap={onTap}
            highlight={highlight}
            disabled={disabled}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-2xl bg-[#2563eb] px-4 py-3 text-[12.5px] font-semibold text-white shadow-sm"
          >
            {extra}
          </TapTarget>
        )}
        <p className="mt-2.5 text-center text-[9px] leading-relaxed text-[#8a8a90]">
          Custom task screen — tap the glowing action.
        </p>
      </div>
    </div>
  );
}

export default function AndroidSettings({
  screen,
  onTap,
  highlight,
  drift = false,
  disabled = false,
  completed = false,
  appName = "App",
}: AndroidSettingsProps) {
  const ctx: ScreenProps = {
    onTap,
    highlight,
    disabled,
    drift,
    completed,
    appName,
  };

  return (
    <div
      className="relative h-[560px] w-full select-none overflow-hidden bg-[#f4f4f6] font-sans text-[#1c1b1f]"
      data-screen={screen}
    >
      {screen === "home" && <HomeScreen {...ctx} />}
      {screen === "settings" && <SettingsScreen {...ctx} />}
      {screen === "software_update" && <SoftwareUpdateScreen {...ctx} />}
      {screen === "system_update" && <SystemUpdateScreen {...ctx} />}
      {screen === "downloading" && <DownloadingScreen />}
      {screen === "done" && <DoneScreen {...ctx} />}
      {screen === "wifi" && <WifiScreen {...ctx} />}
      {screen === "photos" && <PhotosScreen {...ctx} />}
      {screen === "photo_detail" && <PhotoDetailScreen {...ctx} />}
      {screen === "whatsapp" && <WhatsAppScreen {...ctx} />}
      {screen === "whatsapp_chat" && <WhatsAppChatScreen {...ctx} />}
      {screen === "phonepe" && <PhonePeScreen {...ctx} />}
      {screen === "phonepe_send" && <PhonePeSendScreen {...ctx} />}
      {screen === "phonepe_confirm" && <PhonePeConfirmScreen {...ctx} />}
      {screen === "play_store" && <PlayStoreScreen {...ctx} />}
      {screen === "play_store_results" && <PlayStoreResultsScreen {...ctx} />}
      {screen === "play_store_detail" && <PlayStoreDetailScreen {...ctx} />}
      {screen === "chatgpt" && <ChatGptScreen {...ctx} />}
      {screen === "chatgpt_google" && <ChatGptGoogleScreen {...ctx} />}
      {screen === "chatgpt_consent" && <ChatGptConsentScreen {...ctx} />}
      {screen === "chatgpt_home" && <ChatGptHomeScreen {...ctx} />}
      {screen === "chatgpt_prompt" && <ChatGptPromptScreen {...ctx} />}
      {screen === "chatgpt_result" && <ChatGptResultScreen {...ctx} />}
      {screen === "generic" && <GenericAppScreen {...ctx} />}
    </div>
  );
}
