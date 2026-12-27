import { useEffect, useState, type ReactNode } from "react";
import {
  Bell,
  Bluetooth,
  BookOpen,
  Camera,
  Check,
  ChevronLeft,
  ChevronRight,
  CloudSun,
  Compass,
  Download,
  Folder,
  Hand,
  Heart,
  House,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  Moon,
  Music,
  NotebookPen,
  Phone,
  Plane,
  Podcast,
  Search,
  Settings,
  ShieldCheck,
  SlidersHorizontal,
  Store,
  Sun,
  Tv,
  Volume2,
  WalletCards,
  Wifi,
} from "lucide-react";
import type { IPhoneScreen } from "../lib/capture";
import {
  APP_ACTIONS,
  HOME_APPS,
  SCREEN_LABELS,
  SETTINGS_ACTIONS,
  SETTINGS_ROWS,
} from "../lib/capture";
import type {
  SimAction,
  SimElement,
  SimInput,
  SimScreen,
} from "../lib/simulator";

export type IPhoneSettingsProps = {
  screen: IPhoneScreen;
  onTap: (label: string) => void;
  highlight?: string;
  disabled?: boolean;
  /** Title shown on the generic app screen for custom captures. */
  appName?: string;
  /** Data-driven app screen for custom captures. */
  simScreen?: SimScreen;
  simInput?: string;
  simFlags?: Record<string, boolean>;
  onSimInput?: (value: string) => void;
  onSimAction?: (action: SimAction) => void;
  onSimSubmit?: (input: SimInput, value: string) => void;
  onSimBack?: () => void;
  /** PhoneFrame already draws the status bar; pass false when embedded there. */
  showStatusBar?: boolean;
};

type ScreenProps = {
  onTap: (label: string) => void;
  disabled: boolean;
  isHighlighted: (label: string) => boolean;
};

const IOS_BLUE = "#007AFF";

export default function IPhoneSettings({
  screen,
  onTap,
  highlight,
  disabled = false,
  appName = "App",
  simScreen,
  simInput = "",
  simFlags = {},
  onSimInput,
  onSimAction,
  onSimSubmit,
  onSimBack,
  showStatusBar = true,
}: IPhoneSettingsProps) {
  const isHighlighted = (label: string) =>
    highlight?.trim().toLowerCase() === label.toLowerCase();

  return (
    <div
      role="group"
      aria-label={`iPhone simulator — ${SCREEN_LABELS[screen]}`}
      className="w-full select-none overflow-hidden bg-white text-black"
      style={{
        fontFamily:
          "-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'SF Pro Display', 'Helvetica Neue', Arial, sans-serif",
      }}
    >
      {showStatusBar && <StatusBar />}
      <div key={screen} className="fade-up h-[560px] overflow-hidden">
        {screen === "home" && (
          <HomeScreen
            onTap={onTap}
            disabled={disabled}
            isHighlighted={isHighlighted}
          />
        )}
        {screen === "settings" && (
          <SettingsScreen
            onTap={onTap}
            disabled={disabled}
            isHighlighted={isHighlighted}
          />
        )}
        {screen === "general" && (
          <GeneralScreen
            onTap={onTap}
            disabled={disabled}
            isHighlighted={isHighlighted}
          />
        )}
        {screen === "software_update" && (
          <SoftwareUpdateScreen
            onTap={onTap}
            disabled={disabled}
            isHighlighted={isHighlighted}
          />
        )}
        {screen === "downloading" && <DownloadingScreen />}
        {screen === "app" && simScreen && (
          <SimAppScreen
            screen={simScreen}
            input={simInput}
            flags={simFlags}
            disabled={disabled}
            isHighlighted={isHighlighted}
            onInput={onSimInput ?? (() => undefined)}
            onAction={onSimAction ?? (() => undefined)}
            onSubmit={onSimSubmit ?? (() => undefined)}
            onBack={onSimBack ?? (() => undefined)}
          />
        )}
        {screen === "app" && !simScreen && (
          <AppScreen
            onTap={onTap}
            disabled={disabled}
            isHighlighted={isHighlighted}
            appName={appName}
          />
        )}
      </div>
    </div>
  );
}

function StatusBar() {
  return (
    <div className="relative flex items-center justify-between px-6 pb-1 pt-2.5 text-[11px] font-semibold text-black">
      <span>9:41</span>
      <span
        className="absolute left-1/2 top-2 h-5 w-24 -translate-x-1/2 rounded-full bg-black"
        aria-hidden="true"
      />
      <span className="flex items-center gap-1" aria-hidden="true">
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
  );
}

function HomeScreen({ onTap, disabled, isHighlighted }: ScreenProps) {
  const now = new Date();
  const month = now
    .toLocaleDateString("en-US", { month: "short" })
    .toUpperCase();
  const day = now.getDate();
  const apps: Array<{ label: string; icon: ReactNode; badge?: string }> = [
    { label: "Settings", icon: <SettingsGlyph />, badge: "1" },
    { label: "Photos", icon: <PhotosGlyph /> },
    { label: "Clock", icon: <ClockGlyph /> },
    { label: "Calendar", icon: <CalendarGlyph month={month} day={day} /> },
    { label: "Weather", icon: <WeatherGlyph /> },
    { label: "Camera", icon: <CameraGlyph /> },
    { label: "Messages", icon: <MessagesGlyph /> },
    { label: "Mail", icon: <MailGlyph /> },
    { label: "Maps", icon: <MapsGlyph /> },
    { label: "Notes", icon: <NotesGlyph /> },
    { label: "App Store", icon: <AppStoreGlyph /> },
    { label: "Health", icon: <HealthGlyph /> },
    { label: "Wallet", icon: <WalletGlyph /> },
    { label: "Files", icon: <FilesGlyph /> },
    { label: "Music", icon: <MusicGlyph /> },
    { label: "Podcasts", icon: <PodcastsGlyph /> },
    { label: "TV", icon: <TvGlyph /> },
    { label: "Fitness", icon: <FitnessGlyph /> },
    { label: "Home", icon: <HomeGlyph /> },
    { label: "Books", icon: <BooksGlyph /> },
  ];

  return (
    <div className="relative flex h-full flex-col overflow-hidden bg-[linear-gradient(180deg,#e0f2fe_0%,#bfdbfe_28%,#c7d2fe_58%,#fbcfe8_82%,#fde68a_100%)]">
      <div
        className="pointer-events-none absolute -left-16 top-24 h-56 w-56 rounded-full bg-white/40 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -right-20 top-44 h-64 w-64 rounded-full bg-[#f0abfc]/50 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute bottom-10 left-1/4 h-56 w-56 rounded-full bg-[#fde68a]/60 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-12 bg-gradient-to-b from-white via-white/70 to-transparent"
        aria-hidden="true"
      />

      <div className="relative flex-1 overflow-y-auto px-4 pb-2 pt-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <div className="grid grid-cols-4 gap-x-3 gap-y-3">
          {apps.map((app) => (
            <AppIcon
              key={app.label}
              label={app.label}
              icon={app.icon}
              badge={app.badge}
              highlighted={isHighlighted(app.label)}
              onClick={() => onTap(app.label)}
              disabled={disabled}
            />
          ))}
        </div>
      </div>

      <div
        className="relative flex items-center justify-center gap-1.5 pb-2"
        aria-hidden="true"
      >
        <span className="h-1.5 w-1.5 rounded-full bg-white/60" />
        <span className="h-1.5 w-1.5 rounded-full bg-white" />
        <span className="h-1.5 w-1.5 rounded-full bg-white/60" />
      </div>

      <div
        className="relative mx-auto mb-2.5 flex items-center gap-1 rounded-full bg-white/30 px-3 py-1 text-[11px] font-medium text-white backdrop-blur-md"
        aria-hidden="true"
      >
        <Search className="h-3 w-3" />
        Search
      </div>

      <div className="relative mx-3 mb-5 rounded-[24px] bg-white/25 p-2.5 backdrop-blur-md">
        <div className="grid grid-cols-4 gap-3">
          <DockIcon icon={<PhoneGlyph />} />
          <DockIcon icon={<SafariGlyph />} />
          <DockIcon icon={<MessagesGlyph />} />
          <DockIcon icon={<MusicGlyph />} />
        </div>
      </div>
    </div>
  );
}

function AppIcon({
  label,
  icon,
  onClick,
  disabled,
  highlighted,
  badge,
}: {
  label: string;
  icon: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  highlighted?: boolean;
  badge?: string;
}) {
  const body = (
    <>
      <span
        className={`relative block h-12 w-12 rounded-[14px] shadow-[0_4px_10px_-2px_rgba(15,23,42,0.28)] transition ${
          onClick ? "group-hover:scale-105 group-active:scale-95" : ""
        } ${highlighted ? "ring-[3px] ring-white" : ""}`}
      >
        <span
          className="absolute inset-0 overflow-hidden rounded-[14px]"
          aria-hidden="true"
        >
          {icon}
        </span>
        {badge && (
          <span className="absolute -right-1.5 -top-1.5 z-10 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-[#FF3B30] px-1 text-[10px] font-bold leading-none text-white ring-2 ring-white/80">
            {badge}
          </span>
        )}
        {highlighted && (
          <span
            className="pointer-events-none absolute -inset-1.5 animate-pulse rounded-[18px] ring-2 ring-white"
            aria-hidden="true"
          />
        )}
      </span>
      <span className="max-w-full truncate text-[10px] font-medium leading-tight text-white [text-shadow:0_1px_2px_rgba(15,23,42,0.5)]">
        {label}
      </span>
    </>
  );

  if (!onClick) {
    return (
      <div className="flex flex-col items-center gap-1" aria-hidden="true">
        {body}
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={`Open ${label}`}
      className="group flex cursor-pointer flex-col items-center gap-1 rounded-2xl outline-none transition focus-visible:ring-2 focus-visible:ring-white disabled:cursor-not-allowed disabled:opacity-70"
    >
      {body}
    </button>
  );
}

function DockIcon({ icon }: { icon: ReactNode }) {
  return (
    <div className="flex flex-col items-center" aria-hidden="true">
      <span className="relative block h-12 w-12 rounded-[14px] shadow-[0_4px_10px_-2px_rgba(15,23,42,0.28)]">
        <span className="absolute inset-0 overflow-hidden rounded-[14px]">
          {icon}
        </span>
      </span>
    </div>
  );
}

function SettingsScreen({ onTap, disabled, isHighlighted }: ScreenProps) {
  return (
    <div className="flex h-full flex-col bg-[#F2F2F7]">
      <div className="flex-1 overflow-y-auto pb-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <div className="px-4 pb-1 pt-2">
          <h2 className="text-[28px] font-bold leading-tight tracking-[-0.02em] text-black">
            Settings
          </h2>
        </div>
        <div className="mx-4 mb-3 flex items-center gap-1.5 rounded-[10px] bg-black/[0.06] px-2.5 py-1.5 text-[13px] text-[#8E8E93]">
          <Search className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Search</span>
        </div>

        <div className="mx-4 mb-4">
          <div className="flex items-center gap-3 rounded-[14px] bg-white px-3 py-2.5">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#0f766e] to-[#14b8a6] text-[13px] font-semibold text-white">
              H
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-semibold leading-tight text-black">
                Harsha
              </p>
              <p className="truncate text-[11px] leading-tight text-[#8E8E93]">
                Apple Account, iCloud, and more
              </p>
            </div>
            <ChevronRight
              className="h-4 w-4 shrink-0 text-[#C7C7CC]"
              strokeWidth={2.4}
              aria-hidden="true"
            />
          </div>
        </div>

        <SettingsGroup>
          <SettingsRow
            icon={
              <IconTile color="#FF9500">
                <Plane className="h-[15px] w-[15px]" strokeWidth={2.2} />
              </IconTile>
            }
            label="Airplane Mode"
            trailing={<Toggle on={false} />}
            onClick={() => onTap("Airplane Mode")}
            disabled={disabled}
            highlighted={isHighlighted("Airplane Mode")}
          />
          <SettingsRow
            icon={
              <IconTile color={IOS_BLUE}>
                <Wifi className="h-[15px] w-[15px]" strokeWidth={2.2} />
              </IconTile>
            }
            label="Wi-Fi"
            value="ReddyHome"
            onClick={() => onTap("Wi-Fi")}
            disabled={disabled}
            highlighted={isHighlighted("Wi-Fi")}
          />
          <SettingsRow
            icon={
              <IconTile color={IOS_BLUE}>
                <Bluetooth className="h-[15px] w-[15px]" strokeWidth={2.2} />
              </IconTile>
            }
            label="Bluetooth"
            value="On"
            onClick={() => onTap("Bluetooth")}
            disabled={disabled}
            highlighted={isHighlighted("Bluetooth")}
          />
        </SettingsGroup>

        <SettingsGroup>
          <SettingsRow
            icon={
              <IconTile color="#FF3B30">
                <Bell className="h-[15px] w-[15px]" strokeWidth={2.2} />
              </IconTile>
            }
            label="Notifications"
            onClick={() => onTap("Notifications")}
            disabled={disabled}
            highlighted={isHighlighted("Notifications")}
          />
          <SettingsRow
            icon={
              <IconTile color="#FF2D55">
                <Volume2 className="h-[15px] w-[15px]" strokeWidth={2.2} />
              </IconTile>
            }
            label="Sounds & Haptics"
            onClick={() => onTap("Sounds & Haptics")}
            disabled={disabled}
            highlighted={isHighlighted("Sounds & Haptics")}
          />
          <SettingsRow
            icon={
              <IconTile color="#5856D6">
                <Moon className="h-[15px] w-[15px]" strokeWidth={2.2} />
              </IconTile>
            }
            label="Focus"
            onClick={() => onTap("Focus")}
            disabled={disabled}
            highlighted={isHighlighted("Focus")}
          />
        </SettingsGroup>

        <SettingsGroup>
          <SettingsRow
            icon={
              <IconTile color="#8E8E93">
                <Settings className="h-[15px] w-[15px]" strokeWidth={2.2} />
              </IconTile>
            }
            label="General"
            badge="1"
            onClick={() => onTap("General")}
            disabled={disabled}
            highlighted={isHighlighted("General")}
          />
          <SettingsRow
            icon={
              <IconTile color="#8E8E93">
                <SlidersHorizontal
                  className="h-[15px] w-[15px]"
                  strokeWidth={2.2}
                />
              </IconTile>
            }
            label="Control Center"
            onClick={() => onTap("Control Center")}
            disabled={disabled}
            highlighted={isHighlighted("Control Center")}
          />
          <SettingsRow
            icon={
              <IconTile color={IOS_BLUE}>
                <Sun className="h-[15px] w-[15px]" strokeWidth={2.2} />
              </IconTile>
            }
            label="Display & Brightness"
            onClick={() => onTap("Display & Brightness")}
            disabled={disabled}
            highlighted={isHighlighted("Display & Brightness")}
          />
        </SettingsGroup>

        <SettingsGroup>
          <SettingsRow
            icon={
              <IconTile color="#5856D6">
                <Hand className="h-[15px] w-[15px]" strokeWidth={2.2} />
              </IconTile>
            }
            label="Accessibility"
            onClick={() => onTap("Accessibility")}
            disabled={disabled}
            highlighted={isHighlighted("Accessibility")}
          />
          <SettingsRow
            icon={
              <IconTile color="#34C759">
                <ShieldCheck className="h-[15px] w-[15px]" strokeWidth={2.2} />
              </IconTile>
            }
            label="Privacy & Security"
            onClick={() => onTap("Privacy & Security")}
            disabled={disabled}
            highlighted={isHighlighted("Privacy & Security")}
          />
          <SettingsRow
            icon={
              <IconTile color={IOS_BLUE}>
                <Store className="h-[15px] w-[15px]" strokeWidth={2.2} />
              </IconTile>
            }
            label="App Store"
            onClick={() => onTap("App Store")}
            disabled={disabled}
            highlighted={isHighlighted("App Store")}
          />
        </SettingsGroup>
      </div>
    </div>
  );
}

function SimAppScreen({
  screen,
  input,
  flags,
  disabled,
  isHighlighted,
  onInput,
  onAction,
  onSubmit,
  onBack,
}: {
  screen: SimScreen;
  input: string;
  flags: Record<string, boolean>;
  disabled: boolean;
  isHighlighted: (label: string) => boolean;
  onInput: (value: string) => void;
  onAction: (action: SimAction) => void;
  onSubmit: (input: SimInput, value: string) => void;
  onBack: () => void;
}) {
  const visible = (el: SimElement): boolean => {
    if (el.type !== "action") return true;
    if (el.showIf && !flags[el.showIf]) return false;
    if (el.hideIf && flags[el.hideIf]) return false;
    return true;
  };

  const blocks: ReactNode[] = [];
  let rowBuffer: SimAction[] = [];
  const flushRows = () => {
    if (rowBuffer.length === 0) return;
    const rows = rowBuffer;
    rowBuffer = [];
    blocks.push(
      <div
        key={`rows-${blocks.length}`}
        className="overflow-hidden rounded-[14px] bg-white"
      >
        {rows.map((action) => {
          const active = isHighlighted(action.label);
          return (
            <button
              key={action.label}
              type="button"
              onClick={() => onAction(action)}
              disabled={disabled}
              aria-label={action.label}
              className={`relative flex h-11 w-full items-center gap-2.5 px-3 text-left transition active:bg-black/[0.05] disabled:cursor-not-allowed disabled:opacity-60 ${
                active ? "z-10 bg-[#007AFF]/10" : ""
              }`}
            >
              {action.emoji && (
                <span
                  className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-black/[0.05] text-[15px]"
                  aria-hidden="true"
                >
                  {action.emoji}
                </span>
              )}
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[13px] leading-tight text-black">
                  {action.label}
                </span>
                {action.sub && (
                  <span className="block truncate text-[10px] leading-tight text-[#8E8E93]">
                    {action.sub}
                  </span>
                )}
              </span>
              {action.badge && (
                <span className="grid h-[18px] min-w-[18px] shrink-0 place-items-center rounded-full bg-[#FF3B30] px-1 text-[10px] font-bold leading-none text-white">
                  {action.badge}
                </span>
              )}
              {action.toggle ? (
                <Toggle on={Boolean(action.toggleFlag && flags[action.toggleFlag])} />
              ) : (
                <ChevronRight
                  className="h-4 w-4 shrink-0 text-[#C7C7CC]"
                  strokeWidth={2.4}
                  aria-hidden="true"
                />
              )}
              {active && (
                <span
                  className="pointer-events-none absolute inset-0 z-10 animate-pulse rounded-[10px] ring-2 ring-[#007AFF]"
                  aria-hidden="true"
                />
              )}
            </button>
          );
        })}
      </div>,
    );
  };

  for (const el of screen.elements) {
    if (el.type === "action" && (el.kind ?? "row") === "row") {
      if (!visible(el)) continue;
      rowBuffer.push(el);
      continue;
    }
    flushRows();
    if (el.type === "action") {
      if (!visible(el)) continue;
      const active = isHighlighted(el.label);
      const primary = el.kind === "primary";
      const chip = el.kind === "chip";
      blocks.push(
        <button
          key={`action-${el.label}-${blocks.length}`}
          type="button"
          onClick={() => onAction(el)}
          disabled={disabled}
          aria-label={el.label}
          className={
            chip
              ? `inline-flex w-fit items-center gap-1.5 rounded-full border px-3 py-1.5 text-[12px] font-medium transition active:scale-[0.98] disabled:opacity-60 ${
                  active
                    ? "border-[#007AFF] bg-[#007AFF] text-white"
                    : "border-[#007AFF]/30 bg-[#007AFF]/10 text-[#007AFF]"
                }`
              : `flex h-11 w-full items-center justify-center gap-2 rounded-[14px] px-4 text-[13px] font-semibold transition active:scale-[0.99] disabled:opacity-60 ${
                  primary
                    ? "bg-[#007AFF] text-white"
                    : "bg-white text-[#007AFF]"
                } ${active ? "ring-2 ring-[#007AFF] ring-offset-2 ring-offset-[#F2F2F7]" : ""}`
          }
        >
          {el.emoji && <span aria-hidden="true">{el.emoji}</span>}
          {el.label}
        </button>,
      );
    } else if (el.type === "input") {
      blocks.push(
        <form
          key={`input-${blocks.length}`}
          onSubmit={(event) => {
            event.preventDefault();
            if (!disabled) onSubmit(el, input);
          }}
          className="flex items-center gap-2"
        >
          <input
            value={input}
            onChange={(event) => onInput(event.target.value)}
            placeholder={el.placeholder}
            disabled={disabled}
            aria-label={el.placeholder}
            className="h-10 min-w-0 flex-1 rounded-[12px] border border-black/10 bg-white px-3 text-[13px] text-black outline-none placeholder:text-[#8E8E93] focus:border-[#007AFF] disabled:opacity-60"
          />
          <button
            type="submit"
            disabled={disabled}
            aria-label={el.submitLabel}
            className="h-10 shrink-0 rounded-[12px] bg-[#007AFF] px-3.5 text-[13px] font-semibold text-white transition active:scale-[0.98] disabled:opacity-60"
          >
            {el.submitLabel}
          </button>
        </form>,
      );
    } else if (el.type === "bubble") {
      blocks.push(
        <div
          key={`bubble-${blocks.length}`}
          className={`max-w-[85%] rounded-2xl px-3 py-2 text-[12px] leading-snug ${
            el.from === "user"
              ? "ml-auto rounded-tr-sm bg-[#007AFF] text-white"
              : "rounded-tl-sm bg-white text-black shadow-sm"
          }`}
        >
          {el.text}
        </div>,
      );
    } else if (el.type === "image") {
      blocks.push(
        <div
          key={`image-${blocks.length}`}
          className="flex flex-col items-center rounded-[14px] bg-white px-3 py-4 text-center shadow-sm"
        >
          {el.url ? (
            <img
              src={el.url}
              alt={el.caption}
              className="aspect-square w-full rounded-[10px] object-cover"
            />
          ) : el.loading ? (
            <div className="flex aspect-square w-full flex-col items-center justify-center gap-2 rounded-[10px] bg-[#F2F2F7]">
              <Loader2
                className="h-6 w-6 animate-spin text-[#007AFF]"
                aria-hidden="true"
              />
              <span className="text-[11px] text-[#8E8E93]">
                Creating your image…
              </span>
            </div>
          ) : (
            <span className="text-[52px] leading-none" aria-hidden="true">
              {el.emoji}
            </span>
          )}
          <p className="mt-2 text-[12px] font-medium text-black">{el.caption}</p>
        </div>,
      );
    } else if (el.type === "note") {
      blocks.push(
        <p
          key={`note-${blocks.length}`}
          className="px-1 text-[11px] leading-relaxed text-[#8E8E93]"
        >
          {el.text}
        </p>,
      );
    }
  }
  flushRows();

  return (
    <div className="flex h-full flex-col bg-[#F2F2F7]">
      <div className="flex items-center gap-1 px-2 pb-1.5 pt-2.5">
        <button
          type="button"
          onClick={onBack}
          disabled={disabled}
          aria-label="Back"
          className="grid h-8 w-8 place-items-center rounded-full text-[#007AFF] transition active:bg-black/[0.05] disabled:opacity-50"
        >
          <ChevronLeft className="h-5 w-5" strokeWidth={2.4} aria-hidden="true" />
        </button>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[10px] font-medium uppercase tracking-wide text-[#8E8E93]">
            {screen.app}
          </span>
          {screen.title && (
            <span className="block truncate text-[15px] font-semibold leading-tight text-black">
              {screen.title}
            </span>
          )}
        </span>
      </div>
      <div className="flex-1 space-y-2.5 overflow-y-auto px-3 pb-4 pt-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {blocks}
      </div>
    </div>
  );
}

function AppScreen({
  onTap,
  disabled,
  isHighlighted,
  appName,
}: ScreenProps & { appName: string }) {
  const name = appName.trim().toLowerCase();
  const isSettings =
    !HOME_APPS.some((app) => app.toLowerCase() === name) &&
    SETTINGS_ROWS.some((row) => row.toLowerCase() === name);
  const actions = isSettings ? SETTINGS_ACTIONS : APP_ACTIONS;
  return (
    <div className="flex h-full flex-col bg-[#F2F2F7]">
      <div className="flex items-center gap-1 px-2 pb-2 pt-3">
        <button
          type="button"
          onClick={() => onTap("Back")}
          disabled={disabled}
          aria-label="Back"
          className="grid h-8 w-8 place-items-center rounded-full text-[#007AFF] transition active:bg-black/[0.05] disabled:opacity-50"
        >
          <ChevronLeft className="h-5 w-5" strokeWidth={2.4} aria-hidden="true" />
        </button>
        <span className="truncate text-[15px] font-semibold text-black">
          {appName}
        </span>
      </div>
      <div className="px-3 pb-2">
        <div className="flex items-center gap-2 rounded-[10px] bg-black/[0.06] px-2.5 py-1.5 text-[12px] text-[#8E8E93]">
          <Search className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Search</span>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto px-3 pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <div className="overflow-hidden rounded-[14px] bg-white">
          {actions.map((action) => (
            <SettingsRow
              key={action}
              label={action}
              onClick={() => onTap(action)}
              disabled={disabled}
              highlighted={isHighlighted(action)}
              showChevron={action !== "Done"}
            />
          ))}
        </div>
        <p className="mt-3 px-1 text-[10px] leading-relaxed text-[#8E8E93]">
          Custom task simulator — tap the actions you would use in {appName}.
        </p>
      </div>
    </div>
  );
}

function GeneralScreen({ onTap, disabled, isHighlighted }: ScreenProps) {
  return (
    <div className="flex h-full flex-col bg-[#F2F2F7]">
      <NavBack label="Settings" />
      <div className="flex-1 overflow-y-auto pb-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <h2 className="px-4 pb-2 pt-0.5 text-[28px] font-bold leading-tight tracking-[-0.02em] text-black">
          General
        </h2>

        <SettingsGroup>
          <SettingsRow label="About" />
          <SettingsRow
            label="Software Update"
            badge="1"
            onClick={() => onTap("Software Update")}
            disabled={disabled}
            highlighted={isHighlighted("Software Update")}
          />
          <SettingsRow label="iPhone Storage" />
        </SettingsGroup>

        <SettingsGroup>
          <SettingsRow label="AirDrop" />
          <SettingsRow label="AirPlay & Continuity" />
          <SettingsRow label="CarPlay" />
        </SettingsGroup>

        <SettingsGroup>
          <SettingsRow label="Date & Time" />
          <SettingsRow label="Keyboard" />
          <SettingsRow label="Fonts" />
          <SettingsRow label="Language & Region" />
        </SettingsGroup>

        <SettingsGroup>
          <SettingsRow label="Transfer or Reset iPhone" />
        </SettingsGroup>
      </div>
    </div>
  );
}

function SoftwareUpdateScreen({ onTap, disabled, isHighlighted }: ScreenProps) {
  const highlighted = isHighlighted("Download and Install");

  return (
    <div className="flex h-full flex-col bg-[#F2F2F7]">
      <NavBack label="General" />
      <div className="flex-1 overflow-y-auto pb-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <h2 className="px-4 pb-2 pt-0.5 text-[28px] font-bold leading-tight tracking-[-0.02em] text-black">
          Software Update
        </h2>

        <div className="mx-4 mb-4 rounded-[14px] bg-white p-4">
          <p className="text-[17px] font-semibold leading-tight text-black">
            iOS 18.2
          </p>
          <p className="mt-0.5 text-[11px] text-[#8E8E93]">Apple Inc.</p>
          <p className="mt-2 text-[12px] leading-relaxed text-black/80">
            This update introduces Genmoji, Image Playground, and Camera
            Control improvements, plus important security fixes for your
            iPhone.
          </p>
          <p className="mt-2 text-[12px] font-medium text-[#007AFF]">
            Learn more…
          </p>
        </div>

        <div className="mx-4 mb-3">
          <button
            type="button"
            onClick={() => onTap("Download and Install")}
            disabled={disabled}
            aria-label="Download and Install"
            className={`relative flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-[14px] text-[15px] font-medium text-[#007AFF] shadow-sm transition active:bg-black/[0.04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007AFF] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 ${
              highlighted ? "bg-[#007AFF]/15" : "bg-white"
            }`}
          >
            {highlighted && (
              <span
                className="pointer-events-none absolute -inset-1 animate-pulse rounded-[18px] ring-2 ring-[#007AFF]"
                aria-hidden="true"
              />
            )}
            <Download className="h-4 w-4" strokeWidth={2.2} aria-hidden="true" />
            Download and Install
          </button>
        </div>

        <p className="mx-5 text-[11px] leading-relaxed text-[#8E8E93]">
          This update is 2.31 GB. Connect to Wi-Fi and keep your iPhone charged
          while it installs.
        </p>

        <div className="mx-4 mt-4 overflow-hidden rounded-[14px] bg-white">
          <SettingsRow
            label="Automatic Updates"
            showChevron={false}
            trailing={<Toggle on />}
          />
        </div>
      </div>
    </div>
  );
}

function DownloadingScreen() {
  const [progress, setProgress] = useState(0);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setProgress(0);
    setReady(false);
    let current = 0;
    const id = window.setInterval(() => {
      current = Math.min(100, current + 1);
      setProgress(current);
      if (current >= 100) window.clearInterval(id);
    }, 110);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (progress < 100) return;
    const timeout = window.setTimeout(() => setReady(true), 900);
    return () => window.clearTimeout(timeout);
  }, [progress]);

  const remaining = Math.max(1, Math.ceil((100 - progress) / 8));

  return (
    <div className="flex h-full flex-col bg-[#F2F2F7]">
      <NavBack label="General" />
      <div className="flex-1 overflow-y-auto pb-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <h2 className="px-4 pb-2 pt-0.5 text-[28px] font-bold leading-tight tracking-[-0.02em] text-black">
          Software Update
        </h2>

        <div className="mx-4 mb-4 rounded-[14px] bg-white p-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[17px] font-semibold leading-tight text-black">
                iOS 18.2
              </p>
              <p className="mt-0.5 text-[11px] text-[#8E8E93]">Apple Inc.</p>
            </div>
            {ready ? (
              <span className="grid h-7 w-7 place-items-center rounded-full bg-[#34C759] text-white">
                <Check className="h-4 w-4" strokeWidth={3} aria-hidden="true" />
              </span>
            ) : (
              <Loader2
                className="h-5 w-5 animate-spin text-[#007AFF]"
                aria-hidden="true"
              />
            )}
          </div>

          <div className="mt-4">
            <div className="flex items-center justify-between text-[12px]">
              <span className="font-medium text-black">
                {ready
                  ? "Update ready to install"
                  : progress >= 100
                    ? "Preparing update…"
                    : "Downloading update…"}
              </span>
              <span className="tabular-nums text-[#8E8E93]">{progress}%</span>
            </div>
            <div
              className="mt-2 h-2 overflow-hidden rounded-full bg-black/[0.08]"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={progress}
              aria-label="Software update download progress"
            >
              <div
                className="h-full rounded-full bg-[#007AFF] transition-[width] duration-150 ease-linear"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="mt-2 text-[11px] text-[#8E8E93]">
              {ready
                ? "It will install tonight while your iPhone is charging."
                : progress >= 100
                  ? "Verifying the update…"
                  : `About ${remaining} minute${remaining === 1 ? "" : "s"} remaining`}
            </p>
          </div>
        </div>

        <div className="mx-4 rounded-[14px] bg-white px-4 py-3">
          <p className="text-[12px] leading-relaxed text-black/70">
            Keep your iPhone connected to power and Wi-Fi until the update
            finishes. You can keep using your iPhone while it downloads.
          </p>
        </div>
      </div>
    </div>
  );
}

function NavBack({ label }: { label: string }) {
  return (
    <div
      className="flex h-9 shrink-0 items-center gap-0.5 px-2 text-[15px] text-[#007AFF]"
      aria-hidden="true"
    >
      <ChevronLeft className="h-5 w-5" strokeWidth={2.4} />
      <span>{label}</span>
    </div>
  );
}

function SettingsGroup({ children }: { children: ReactNode }) {
  return (
    <div className="mx-4 mb-4 overflow-hidden rounded-[14px] bg-white">
      {children}
    </div>
  );
}

type SettingsRowProps = {
  icon?: ReactNode;
  label: string;
  value?: string;
  badge?: string;
  trailing?: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  highlighted?: boolean;
  showChevron?: boolean;
};

function SettingsRow({
  icon,
  label,
  value,
  badge,
  trailing,
  onClick,
  disabled = false,
  highlighted = false,
  showChevron = true,
}: SettingsRowProps) {
  const content = (
    <>
      {icon && (
        <span className="shrink-0" aria-hidden="true">
          {icon}
        </span>
      )}
      <span className="min-w-0 flex-1 truncate text-left text-[13px] leading-none text-black">
        {label}
      </span>
      {badge && (
        <span className="grid h-[18px] min-w-[18px] shrink-0 place-items-center rounded-full bg-[#FF3B30] px-1 text-[10px] font-bold leading-none text-white">
          {badge}
        </span>
      )}
      {value && (
        <span className="max-w-[92px] shrink-0 truncate text-[13px] leading-none text-[#8E8E93]">
          {value}
        </span>
      )}
      {trailing}
      {showChevron && !trailing && (
        <ChevronRight
          className="h-4 w-4 shrink-0 text-[#C7C7CC]"
          strokeWidth={2.4}
          aria-hidden="true"
        />
      )}
    </>
  );

  const base = `relative flex h-10 w-full items-center gap-2.5 px-3 text-left after:absolute after:bottom-0 after:right-0 after:h-px after:bg-black/[0.08] last:after:hidden ${
    icon ? "after:left-11" : "after:left-4"
  }`;

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        aria-label={label}
        className={`${base} cursor-pointer transition active:bg-black/[0.05] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#007AFF] disabled:cursor-not-allowed disabled:opacity-60 ${
          highlighted ? "z-10 bg-[#007AFF]/10" : ""
        }`}
      >
        {highlighted && (
          <span
            className="pointer-events-none absolute inset-0 z-10 animate-pulse rounded-[10px] ring-2 ring-[#007AFF]"
            aria-hidden="true"
          />
        )}
        {content}
      </button>
    );
  }

  return <div className={base}>{content}</div>;
}

function IconTile({
  color,
  children,
}: {
  color: string;
  children: ReactNode;
}) {
  return (
    <span
      className="grid h-[26px] w-[26px] place-items-center rounded-[7px] text-white"
      style={{ backgroundColor: color }}
    >
      {children}
    </span>
  );
}

function Toggle({ on }: { on: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`relative inline-flex h-[22px] w-[36px] shrink-0 items-center rounded-full transition ${
        on ? "bg-[#34C759]" : "bg-[#E9E9EA]"
      }`}
    >
      <span
        className={`absolute h-[18px] w-[18px] rounded-full bg-white shadow-sm transition ${
          on ? "translate-x-[16px]" : "translate-x-[2px]"
        }`}
      />
    </span>
  );
}

function SettingsGlyph() {
  return (
    <span className="grid h-full w-full place-items-center bg-gradient-to-b from-[#d4d4d8] to-[#8e8e93]">
      <Settings
        className="h-7 w-7 text-white"
        strokeWidth={1.7}
        aria-hidden="true"
      />
    </span>
  );
}

const PHOTO_COLORS = [
  "#FF3B30",
  "#FF9500",
  "#FFCC00",
  "#34C759",
  "#00C7BE",
  "#007AFF",
  "#5856D6",
  "#FF2D55",
];

function PhotosGlyph() {
  return (
    <span className="grid h-full w-full place-items-center bg-white">
      <svg viewBox="0 0 48 48" className="h-9 w-9" aria-hidden="true">
        {PHOTO_COLORS.map((color, index) => (
          <ellipse
            key={color}
            cx="24"
            cy="13.5"
            rx="5"
            ry="9.5"
            fill={color}
            opacity="0.82"
            transform={`rotate(${index * 45} 24 24)`}
          />
        ))}
      </svg>
    </span>
  );
}

function ClockGlyph() {
  return (
    <span className="grid h-full w-full place-items-center bg-black">
      <svg viewBox="0 0 48 48" className="h-10 w-10" aria-hidden="true">
        <circle cx="24" cy="24" r="19" fill="#fff" />
        <line
          x1="24"
          y1="24"
          x2="24"
          y2="13"
          stroke="#000"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <line
          x1="24"
          y1="24"
          x2="32"
          y2="28"
          stroke="#000"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <circle cx="24" cy="24" r="1.8" fill="#FF9500" />
      </svg>
    </span>
  );
}

function CalendarGlyph({ month, day }: { month: string; day: number }) {
  return (
    <span className="flex h-full w-full flex-col items-center justify-center bg-white">
      <span className="text-[8px] font-bold uppercase leading-none tracking-wider text-[#FF3B30]">
        {month}
      </span>
      <span className="mt-0.5 text-[20px] font-light leading-none text-black">
        {day}
      </span>
    </span>
  );
}

function WeatherGlyph() {
  return (
    <span className="grid h-full w-full place-items-center bg-gradient-to-b from-[#38bdf8] to-[#2563eb]">
      <CloudSun
        className="h-8 w-8 text-white"
        strokeWidth={1.8}
        aria-hidden="true"
      />
    </span>
  );
}

function CameraGlyph() {
  return (
    <span className="grid h-full w-full place-items-center bg-gradient-to-b from-[#52525b] to-[#18181b]">
      <Camera
        className="h-7 w-7 text-white"
        strokeWidth={1.8}
        aria-hidden="true"
      />
    </span>
  );
}

function MessagesGlyph() {
  return (
    <span className="grid h-full w-full place-items-center bg-gradient-to-b from-[#4ade80] to-[#16a34a]">
      <MessageCircle
        className="h-7 w-7 text-white"
        fill="currentColor"
        strokeWidth={0}
        aria-hidden="true"
      />
    </span>
  );
}

function MailGlyph() {
  return (
    <span className="grid h-full w-full place-items-center bg-gradient-to-b from-[#38bdf8] to-[#1d4ed8]">
      <Mail
        className="h-7 w-7 text-white"
        strokeWidth={1.9}
        aria-hidden="true"
      />
    </span>
  );
}

function MapsGlyph() {
  return (
    <span className="relative grid h-full w-full place-items-center overflow-hidden bg-gradient-to-br from-[#86efac] via-[#fde68a] to-[#93c5fd]">
      <span
        className="absolute left-1 top-2 h-1.5 w-8 rotate-[-20deg] rounded-full bg-white/70"
        aria-hidden="true"
      />
      <MapPin
        className="relative h-7 w-7 text-[#b91c1c]"
        fill="#ef4444"
        strokeWidth={1.6}
        aria-hidden="true"
      />
    </span>
  );
}

function NotesGlyph() {
  return (
    <span className="grid h-full w-full place-items-center bg-gradient-to-b from-[#fef9c3] to-[#fde047]">
      <NotebookPen
        className="h-7 w-7 text-[#a16207]"
        strokeWidth={1.8}
        aria-hidden="true"
      />
    </span>
  );
}

function AppStoreGlyph() {
  return (
    <span className="grid h-full w-full place-items-center bg-gradient-to-b from-[#38bdf8] to-[#1d4ed8]">
      <svg
        viewBox="0 0 48 48"
        className="h-8 w-8"
        fill="none"
        stroke="#fff"
        strokeWidth="3.4"
        strokeLinecap="round"
        aria-hidden="true"
      >
        <path d="M16 34 L24 14 L32 34" />
        <path d="M13 28 H35" />
      </svg>
    </span>
  );
}

function HealthGlyph() {
  return (
    <span className="grid h-full w-full place-items-center bg-white">
      <Heart
        className="h-7 w-7 text-[#FF2D55]"
        fill="#FF2D55"
        strokeWidth={0}
        aria-hidden="true"
      />
    </span>
  );
}

function WalletGlyph() {
  return (
    <span className="grid h-full w-full place-items-center bg-gradient-to-b from-[#3f3f46] to-[#09090b]">
      <WalletCards
        className="h-7 w-7 text-white"
        strokeWidth={1.8}
        aria-hidden="true"
      />
    </span>
  );
}

function FilesGlyph() {
  return (
    <span className="grid h-full w-full place-items-center bg-gradient-to-b from-[#60a5fa] to-[#2563eb]">
      <Folder
        className="h-7 w-7 text-white"
        fill="currentColor"
        strokeWidth={0}
        aria-hidden="true"
      />
    </span>
  );
}

function MusicGlyph() {
  return (
    <span className="grid h-full w-full place-items-center bg-gradient-to-b from-[#fb7185] to-[#e11d48]">
      <Music className="h-7 w-7 text-white" strokeWidth={2} aria-hidden="true" />
    </span>
  );
}

function PodcastsGlyph() {
  return (
    <span className="grid h-full w-full place-items-center bg-gradient-to-b from-[#a78bfa] to-[#6d28d9]">
      <Podcast
        className="h-7 w-7 text-white"
        strokeWidth={1.9}
        aria-hidden="true"
      />
    </span>
  );
}

function TvGlyph() {
  return (
    <span className="grid h-full w-full place-items-center bg-gradient-to-b from-[#27272a] to-black">
      <Tv className="h-7 w-7 text-white" strokeWidth={1.8} aria-hidden="true" />
    </span>
  );
}

function FitnessGlyph() {
  return (
    <span className="grid h-full w-full place-items-center bg-black">
      <svg
        viewBox="0 0 48 48"
        className="h-9 w-9"
        fill="none"
        strokeWidth="4"
        strokeLinecap="round"
        aria-hidden="true"
      >
        <circle cx="24" cy="24" r="16" stroke="#FA114F" />
        <circle cx="24" cy="24" r="10.5" stroke="#A3E635" />
        <circle cx="24" cy="24" r="5" stroke="#22D3EE" />
      </svg>
    </span>
  );
}

function HomeGlyph() {
  return (
    <span className="grid h-full w-full place-items-center bg-gradient-to-b from-[#fdba74] to-[#f97316]">
      <House
        className="h-7 w-7 text-white"
        strokeWidth={1.9}
        aria-hidden="true"
      />
    </span>
  );
}

function BooksGlyph() {
  return (
    <span className="grid h-full w-full place-items-center bg-gradient-to-b from-[#fb923c] to-[#ea580c]">
      <BookOpen
        className="h-7 w-7 text-white"
        strokeWidth={1.9}
        aria-hidden="true"
      />
    </span>
  );
}

function PhoneGlyph() {
  return (
    <span className="grid h-full w-full place-items-center bg-gradient-to-b from-[#4ade80] to-[#16a34a]">
      <Phone
        className="h-6 w-6 text-white"
        fill="currentColor"
        strokeWidth={0}
        aria-hidden="true"
      />
    </span>
  );
}

function SafariGlyph() {
  return (
    <span className="grid h-full w-full place-items-center bg-gradient-to-b from-[#e0f2fe] to-[#38bdf8]">
      <Compass
        className="h-8 w-8 text-[#1d4ed8]"
        strokeWidth={1.7}
        aria-hidden="true"
      />
    </span>
  );
}
