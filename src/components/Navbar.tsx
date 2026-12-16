import React, { useState } from "react";
import {
  ShieldAlert,
  Radio,
  BatteryMedium,
  Moon,
  Sun,
  Volume2,
  VolumeX,
  PhoneCall,
  Wifi,
  WifiOff,
  MapPin,
  HeartHandshake,
  HeartPulse,
  ClipboardCheck,
  SlidersHorizontal,
  MoreHorizontal,
  Users,
  X,
  ChevronRight,
} from "lucide-react";
import { VehicleTelemetry } from "../types";
import { Button } from "./ui";

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  darkMode: boolean;
  setDarkMode: (val: boolean) => void;
  audioMuted: boolean;
  setAudioMuted: (val: boolean) => void;
  telemetry: VehicleTelemetry;
  activeIncidentCount: number;
  onQuick112Call: () => void;
  onOpenBystander: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  darkMode,
  setDarkMode,
  audioMuted,
  setAudioMuted,
  telemetry,
  activeIncidentCount,
  onQuick112Call,
  onOpenBystander,
}) => {
  const [moreSheetOpen, setMoreSheetOpen] = useState(false);

  const desktopTabs = [
    { id: "sos", label: "SOS", icon: ShieldAlert },
    { id: "map", label: "Map", icon: MapPin },
    { id: "control", label: "Control", icon: SlidersHorizontal, badge: activeIncidentCount },
    { id: "v2v", label: "V2V", icon: Radio },
    { id: "mentors", label: "Mentors", icon: HeartHandshake },
    { id: "medical", label: "Medical", icon: HeartPulse },
    { id: "management", label: "Report", icon: ClipboardCheck },
  ];

  const mobilePrimaryTabs = [
    { id: "sos", label: "SOS", icon: ShieldAlert },
    { id: "map", label: "Map", icon: MapPin },
    { id: "control", label: "Control", icon: SlidersHorizontal, badge: activeIncidentCount },
    { id: "mentors", label: "Mentors", icon: HeartHandshake },
  ];

  const moreItems = [
    {
      id: "v2v",
      label: "V2V Mesh Network",
      description: "C-V2X radio alerts & LoRa 868MHz fallback",
      icon: Radio,
    },
    {
      id: "medical",
      label: "Medical Vault",
      description: "Blood group, allergies, records & paramedic QR",
      icon: HeartPulse,
    },
    {
      id: "management",
      label: "Performance Report",
      description: "Golden Hour compliance & agency efficiency audit",
      icon: ClipboardCheck,
    },
  ];

  const isMoreActive = ["v2v", "medical", "management"].includes(activeTab);
  const isLoraFallback = telemetry.connectivityMode === "LORA_MESH_FALLBACK";

  const signalTooltip = isLoraFallback
    ? `LoRa 868MHz Mesh Fallback (${telemetry.loraMeshHops} hops)`
    : `${telemetry.connectivityMode.replace(/_/g, " ")} · ${telemetry.cellularSignalBars}/4 bars`;

  const batteryTooltip = `Main battery: ${telemetry.mainBatteryVoltage}V · IoT backup: ${telemetry.backupBatteryPct}%`;

  return (
    <>
      <header
        className="sticky top-0 z-40 h-16 border-b border-[var(--border)] backdrop-blur-md transition-colors"
        style={{ backgroundColor: "var(--header-bg)" }}
      >
        <div className="max-w-7xl mx-auto h-full px-3 sm:px-6 flex items-center justify-between gap-2 sm:gap-4">
          {/* Left: Logo mark + Wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab("sos")}
            className="flex items-center gap-2.5 shrink-0 min-h-[44px] rounded-xl pr-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-ring)] cursor-pointer"
            aria-label="ResQ 112 Home"
          >
            <span className="w-9 h-9 rounded-[10px] bg-[var(--accent)] text-white font-bold text-[13px] tracking-tight flex items-center justify-center tabular-nums shrink-0">
              112
            </span>
            <span className="text-base font-semibold tracking-tight text-[var(--text)] whitespace-nowrap">
              ResQ
            </span>
          </button>

          {/* Center (Desktop): Segmented tab navigation */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-0.5 p-1 rounded-xl bg-[var(--raised)] border border-[var(--border)]"
          >
            {desktopTabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  id={`nav-tab-${tab.id}`}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative px-2.5 lg:px-3 py-1.5 min-h-[36px] rounded-[9px] text-[13px] font-medium flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-all duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-ring)] ${
                    isActive
                      ? "bg-[var(--surface)] text-[var(--text)] shadow-xs"
                      : "text-[var(--muted)] hover:text-[var(--text)]"
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      isActive ? "text-[var(--accent)]" : ""
                    }`}
                  />
                  <span>{tab.label}</span>
                  {tab.badge !== undefined && tab.badge > 0 && (
                    <span
                      className="w-1.5 h-1.5 rounded-full bg-[var(--accent)] shrink-0"
                      aria-label={`${tab.badge} active incident`}
                    />
                  )}
                  {isActive && (
                    <span
                      className="absolute bottom-0 left-3 right-3 h-[2px] rounded-full bg-[var(--accent)]"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right: Compact status cluster + Bystander + Theme + Mute + Dial 112 */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            {/* Compact signal & battery icons with tooltips */}
            <div className="hidden xl:flex items-center gap-1 px-2 py-1.5 rounded-xl bg-[var(--raised)] border border-[var(--border)] text-[var(--muted)]">
              <span
                title={signalTooltip}
                aria-label={signalTooltip}
                className="inline-flex items-center gap-1 px-1 text-xs font-mono tabular-nums"
              >
                {isLoraFallback ? (
                  <WifiOff className="w-3.5 h-3.5 text-[var(--warning)]" />
                ) : (
                  <Wifi className="w-3.5 h-3.5 text-[var(--success)]" />
                )}
                <span>{isLoraFallback ? "LoRa" : `${telemetry.cellularSignalBars}/4`}</span>
              </span>
              <span className="text-[var(--border-strong)]" aria-hidden="true">
                |
              </span>
              <span
                title={batteryTooltip}
                aria-label={batteryTooltip}
                className="inline-flex items-center gap-1 px-1 text-xs font-mono tabular-nums"
              >
                <BatteryMedium className="w-3.5 h-3.5 text-[var(--success)]" />
                <span>{telemetry.backupBatteryPct}%</span>
              </span>
            </div>

            {/* Bystander Report */}
            <Button
              id="bystander-mode-header-btn"
              variant="secondary"
              size="sm"
              onClick={onOpenBystander}
              aria-label="Anonymous bystander crash report"
              className="!px-2.5 sm:!px-3.5 min-w-[44px] sm:min-w-0"
            >
              <Users className="w-4 h-4 shrink-0 text-[var(--muted)]" />
              <span className="hidden sm:inline">Bystander</span>
            </Button>

            {/* Mute toggle */}
            <button
              id="audio-toggle-btn"
              type="button"
              onClick={() => setAudioMuted(!audioMuted)}
              aria-label={audioMuted ? "Unmute emergency siren audio" : "Mute emergency siren audio"}
              title={audioMuted ? "Sound muted (click to unmute)" : "Sound active (click to mute)"}
              className="w-11 h-11 sm:w-9 sm:h-9 rounded-xl flex items-center justify-center text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--raised)] transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-ring)]"
            >
              {audioMuted ? (
                <VolumeX className="w-4 h-4" />
              ) : (
                <Volume2 className="w-4 h-4 text-[var(--success-text)]" />
              )}
            </button>

            {/* Theme toggle */}
            <button
              id="dark-mode-toggle-btn"
              type="button"
              onClick={() => setDarkMode(!darkMode)}
              aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
              title={darkMode ? "Switch to light mode" : "Switch to dark mode"}
              className="w-11 h-11 sm:w-9 sm:h-9 rounded-xl flex items-center justify-center text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--raised)] transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-ring)]"
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* Always visible Dial 112 button */}
            <Button
              id="quick-112-call-btn"
              variant="danger"
              size="sm"
              onClick={onQuick112Call}
              className="!px-3 sm:!px-3.5 font-semibold"
            >
              <PhoneCall className="w-4 h-4 shrink-0" />
              <span>Dial 112</span>
            </Button>
          </div>
        </div>
      </header>

      {/* Mobile Fixed Bottom Tab Bar (<768px) */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-[var(--border)] backdrop-blur-md pb-[env(safe-area-inset-bottom)]"
        style={{ backgroundColor: "var(--header-bg)" }}
      >
        <div className="grid grid-cols-5 h-16">
          {mobilePrimaryTabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                id={`mobile-nav-tab-${tab.id}`}
                type="button"
                onClick={() => {
                  setMoreSheetOpen(false);
                  setActiveTab(tab.id);
                }}
                className={`relative flex flex-col items-center justify-center gap-1 min-h-[44px] text-xs font-medium cursor-pointer transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--accent-ring)] ${
                  isActive ? "text-[var(--accent)]" : "text-[var(--muted)]"
                }`}
              >
                <span className="relative">
                  <Icon className="w-5 h-5" />
                  {tab.badge !== undefined && tab.badge > 0 && (
                    <span
                      className="absolute -top-0.5 -right-1 w-2 h-2 rounded-full bg-[var(--accent)]"
                      aria-hidden="true"
                    />
                  )}
                </span>
                <span className="leading-none">{tab.label}</span>
              </button>
            );
          })}

          <button
            id="mobile-nav-tab-more"
            type="button"
            onClick={() => setMoreSheetOpen(true)}
            aria-expanded={moreSheetOpen}
            className={`flex flex-col items-center justify-center gap-1 min-h-[44px] text-xs font-medium cursor-pointer transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--accent-ring)] ${
              isMoreActive || moreSheetOpen ? "text-[var(--accent)]" : "text-[var(--muted)]"
            }`}
          >
            <MoreHorizontal className="w-5 h-5" />
            <span className="leading-none">More</span>
          </button>
        </div>
      </nav>

      {/* Mobile "More" Bottom Sheet */}
      {moreSheetOpen && (
        <div
          className="md:hidden fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-end justify-center"
          onClick={() => setMoreSheetOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Additional navigation options"
        >
          <div
            className="w-full rounded-t-[24px] bg-[var(--surface)] border-t border-[var(--border)] p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] animate-modal-sheet"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1 rounded-full bg-[var(--border-strong)] mx-auto mb-4" aria-hidden="true" />
            <div className="flex items-center justify-between mb-3 px-1">
              <h2 className="text-base font-semibold text-[var(--text)]">More Tools</h2>
              <button
                type="button"
                onClick={() => setMoreSheetOpen(false)}
                aria-label="Close menu"
                className="w-11 h-11 rounded-xl flex items-center justify-center text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--raised)] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2">
              {moreItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(item.id);
                      setMoreSheetOpen(false);
                    }}
                    className={`w-full min-h-[56px] p-3.5 rounded-xl border flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
                      isActive
                        ? "bg-[var(--accent-soft)] border-[var(--accent-border)] text-[var(--text)]"
                        : "bg-[var(--raised)] border-[var(--border)] text-[var(--text)]"
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                          isActive
                            ? "bg-[var(--accent)] text-white"
                            : "bg-[var(--surface)] text-[var(--muted)] border border-[var(--border)]"
                        }`}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <span className="text-sm font-semibold block truncate">{item.label}</span>
                        <span className="text-xs text-[var(--muted)] block truncate">
                          {item.description}
                        </span>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-[var(--muted)] shrink-0" />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
