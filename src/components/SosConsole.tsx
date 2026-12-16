import React, { useState, useEffect, useRef } from "react";
import {
  ShieldAlert,
  AlertTriangle,
  PhoneCall,
  CheckCircle2,
  MapPin,
  Navigation,
  Share2,
  ChevronDown,
  Activity,
} from "lucide-react";
import {
  VehicleTelemetry,
  EmergencyContact,
  IncidentRecord,
  MedicalProfile,
} from "../types";
import {
  playCountdownBeep,
  playEmergencySiren,
  stopEmergencySiren,
  playSuccessChime,
} from "../utils/audio";
import { Card, CardHeader, Badge, Button, StatTile } from "./ui";

interface SosConsoleProps {
  darkMode: boolean;
  audioMuted: boolean;
  telemetry: VehicleTelemetry;
  setTelemetry: React.Dispatch<React.SetStateAction<VehicleTelemetry>>;
  emergencyContacts: EmergencyContact[];
  medicalProfile: MedicalProfile;
  incident: IncidentRecord;
  onTriggerEmergency: (
    source: IncidentRecord["source"],
    telemetryOverride?: Partial<VehicleTelemetry>
  ) => void;
  onCancelEmergency: () => void;
  onOpenSafeTripModal: () => void;
}

export const SosConsole: React.FC<SosConsoleProps> = ({
  audioMuted,
  telemetry,
  setTelemetry,
  emergencyContacts,
  medicalProfile,
  incident,
  onTriggerEmergency,
  onCancelEmergency,
  onOpenSafeTripModal,
}) => {
  // Hold-to-confirm SOS state
  const [sosHoldProgress, setSosHoldProgress] = useState(0);
  const holdIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Crash detection countdown state
  const [crashCountdown, setCrashCountdown] = useState<number | null>(null);
  const countdownTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Simulated call in progress & clipboard state
  const [activeCallingContact, setActiveCallingContact] = useState<string | null>(null);
  const [copySuccess, setCopySuccess] = useState(false);
  const [smsDisclosureOpen, setSmsDisclosureOpen] = useState(false);

  // Start holding SOS
  const handleSosMouseDown = () => {
    if (incident.status === "ACTIVE") return;
    setSosHoldProgress(0);
    const startTime = Date.now();
    const duration = 2000;

    holdIntervalRef.current = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(100, (elapsed / duration) * 100);
      setSosHoldProgress(progress);

      if (progress >= 100) {
        if (holdIntervalRef.current) clearInterval(holdIntervalRef.current);
        if (!audioMuted) playEmergencySiren(4);
        onTriggerEmergency("SOS_MANUAL_BUTTON");
        setSosHoldProgress(0);
      }
    }, 40);
  };

  const handleSosMouseUp = () => {
    if (holdIntervalRef.current) {
      clearInterval(holdIntervalRef.current);
      holdIntervalRef.current = null;
    }
    setSosHoldProgress(0);
  };

  // Immediate 1-tap SOS trigger
  const handleInstantSos = () => {
    if (!audioMuted) playEmergencySiren(4);
    onTriggerEmergency("SOS_MANUAL_BUTTON");
  };

  // Simulate Crash Telemetry Trigger
  const triggerSimulatedCrash = () => {
    setTelemetry((prev) => ({
      ...prev,
      speedKmh: 84,
      gForce: 14.8,
      rolloverAngleDeg: 28.5,
      airbagDeployed: true,
      engineTemperatureC: 106,
    }));

    setCrashCountdown(10);
    if (!audioMuted) playCountdownBeep(920, 0.15);
  };

  // Countdown effect
  useEffect(() => {
    if (crashCountdown === null) return;

    if (crashCountdown > 0) {
      countdownTimerRef.current = setTimeout(() => {
        setCrashCountdown((prev) => (prev !== null ? prev - 1 : null));
        if (!audioMuted) playCountdownBeep(crashCountdown <= 3 ? 1200 : 880, 0.15);
      }, 1000);
    } else if (crashCountdown === 0) {
      setCrashCountdown(null);
      if (!audioMuted) playEmergencySiren(5);
      onTriggerEmergency("AUTOMATIC_CRASH_SENSOR", {
        gForce: 14.8,
        airbagDeployed: true,
        rolloverAngleDeg: 28.5,
        speedKmh: 84,
      });
    }

    return () => {
      if (countdownTimerRef.current) clearTimeout(countdownTimerRef.current);
    };
  }, [crashCountdown, audioMuted]);

  // Cancel False Alarm
  const cancelCrashAlert = () => {
    if (countdownTimerRef.current) clearTimeout(countdownTimerRef.current);
    setCrashCountdown(null);
    stopEmergencySiren();
    if (!audioMuted) playSuccessChime();

    setTelemetry((prev) => ({
      ...prev,
      gForce: 1.0,
      airbagDeployed: false,
      rolloverAngleDeg: 1.2,
      engineTemperatureC: 88,
    }));
  };

  // Copy GPS Coordinates
  const handleCopyGps = () => {
    const text = `EMERGENCY 112 ALERT: My location is ${incident.location.lat}, ${incident.location.lng} (${incident.location.addressText}). Need immediate assistance.`;
    navigator.clipboard?.writeText(text);
    setCopySuccess(true);
    setTimeout(() => setCopySuccess(false), 2000);
  };

  // Simulate contact test call
  const triggerTestCall = (contactName: string) => {
    setActiveCallingContact(contactName);
    setTimeout(() => {
      setActiveCallingContact(null);
    }, 4000);
  };

  const getInitials = (name: string) =>
    name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() || "")
      .join("");

  const isBroadcasting = incident.status === "ACTIVE";
  const ringRadius = 110;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference - (ringCircumference * sosHoldProgress) / 100;

  return (
    <div className="space-y-6">
      {/* Active Crash Countdown Banner */}
      {crashCountdown !== null && (
        <Card className="!border-[var(--accent-border)] !bg-[var(--accent-soft)]">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-[var(--accent)] text-white flex items-center justify-center font-mono font-bold text-2xl tabular-nums shrink-0">
                {crashCountdown}s
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap mb-1">
                  <Badge variant="critical" dot>
                    Impact detected
                  </Badge>
                  <span className="text-xs font-mono tabular-nums text-[var(--muted)]">
                    G-Force: {telemetry.gForce}G
                  </span>
                </div>
                <h2 className="text-lg font-semibold text-[var(--text)]">
                  Auto-dispatching 112 in {crashCountdown}s
                </h2>
                <p className="text-[13px] text-[var(--muted)]">
                  Cancel immediately if you are safe to prevent multi-agency dispatch.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 w-full md:w-auto">
              <Button
                id="cancel-false-alarm-btn"
                variant="primary"
                size="md"
                onClick={cancelCrashAlert}
                className="flex-1 md:flex-none"
              >
                <CheckCircle2 className="w-4 h-4 text-[var(--success)]" />
                <span>I'm OK — Cancel</span>
              </Button>
              <Button
                id="confirm-immediate-dispatch-btn"
                variant="danger"
                size="md"
                onClick={() => {
                  setCrashCountdown(null);
                  onTriggerEmergency("AUTOMATIC_CRASH_SENSOR");
                }}
              >
                Dispatch Now
              </Button>
            </div>
          </div>
        </Card>
      )}

      {/* Main SOS & Telemetry Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Hero Column: SOS Core (5 cols) */}
        <Card className="lg:col-span-5 flex flex-col justify-between">
          <CardHeader
            eyebrow="Emergency broadcast"
            title="SOS Dispatch"
            description="Tap or hold 2s to alert 112 and contacts"
            right={
              <Badge
                variant={isBroadcasting ? "critical" : "success"}
                dot
                dotPulse={isBroadcasting}
              >
                {isBroadcasting ? "Active incident" : "Standby ready"}
              </Badge>
            }
          />

          {/* Centered Hero SOS Button */}
          <div className="my-8 sm:my-10 flex flex-col items-center justify-center">
            <div className="relative w-[200px] h-[200px] sm:w-[240px] sm:h-[240px] flex items-center justify-center">
              {/* Calm 2.4s breathing ring */}
              <span
                className="absolute inset-0 rounded-full bg-[var(--accent)] animate-sos-breathe pointer-events-none"
                aria-hidden="true"
              />

              {/* Circular Hold Progress Ring */}
              <svg
                viewBox="0 0 240 240"
                className="w-full h-full -rotate-90 transform pointer-events-none"
                aria-hidden="true"
              >
                <circle
                  cx="120"
                  cy="120"
                  r={ringRadius}
                  stroke="var(--border-strong)"
                  strokeWidth="6"
                  fill="transparent"
                />
                <circle
                  cx="120"
                  cy="120"
                  r={ringRadius}
                  stroke="var(--accent)"
                  strokeWidth="6"
                  fill="transparent"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringOffset}
                  strokeLinecap="round"
                  className="transition-[stroke-dashoffset] duration-75"
                />
              </svg>

              {/* Inner SOS Action Button */}
              <button
                id="main-sos-button"
                type="button"
                onMouseDown={handleSosMouseDown}
                onMouseUp={handleSosMouseUp}
                onMouseLeave={handleSosMouseUp}
                onTouchStart={handleSosMouseDown}
                onTouchEnd={handleSosMouseUp}
                onClick={handleInstantSos}
                aria-label="Send 112 emergency SOS alert"
                className="absolute w-[164px] h-[164px] sm:w-[200px] sm:h-[200px] rounded-full bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white flex flex-col items-center justify-center shadow-[0_12px_36px_rgba(229,56,59,0.34)] transition-transform duration-150 ease-out active:scale-[0.97] select-none cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[var(--accent-ring)]"
              >
                <ShieldAlert className="w-9 h-9 sm:w-10 sm:h-10 mb-1.5" />
                <span className="text-[32px] sm:text-[36px] font-bold tracking-tight leading-none">
                  SOS
                </span>
                <span className="text-xs font-medium text-white/90 mt-1.5 tabular-nums">
                  {sosHoldProgress > 0
                    ? `Holding ${Math.round(sosHoldProgress)}%`
                    : "Hold 2s or tap"}
                </span>
              </button>
            </div>

            {/* Status line below SOS button */}
            <div className="mt-5 flex items-center gap-2 text-sm font-medium text-[var(--text)]">
              <span
                className={`w-2 h-2 rounded-full ${
                  isBroadcasting ? "bg-[var(--accent)] animate-pulse" : "bg-[var(--success)]"
                }`}
                aria-hidden="true"
              />
              <span>
                {isBroadcasting ? "Broadcasting…" : "Ready · GPS locked"}
              </span>
            </div>
            <p className="mt-1.5 text-[13px] text-center text-[var(--muted)] max-w-xs leading-relaxed">
              Shares live GPS, vehicle telemetry, and verified medical records with 112 ERSS.
            </p>
          </div>

          {/* Two Equal Secondary Actions */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4 border-t border-[var(--border)]">
            {isBroadcasting ? (
              <Button
                id="resolve-incident-btn"
                variant="secondary"
                size="md"
                onClick={onCancelEmergency}
                fullWidth
              >
                Reset incident
              </Button>
            ) : (
              <Button
                id="simulate-crash-btn"
                variant="secondary"
                size="md"
                onClick={triggerSimulatedCrash}
                fullWidth
              >
                <AlertTriangle className="w-4 h-4 text-[var(--warning)] shrink-0" />
                <span>Simulate crash</span>
              </Button>
            )}

            <Button
              id="open-safe-trip-btn"
              variant="secondary"
              size="md"
              onClick={onOpenSafeTripModal}
              fullWidth
            >
              <Navigation className="w-4 h-4 text-[var(--info)] shrink-0" />
              <span>Safe-Trip tracking</span>
            </Button>
          </div>
        </Card>

        {/* Right Column: Telemetry & Emergency Contacts (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Telemetry Card */}
          <Card>
            <CardHeader
              icon={<Activity className="w-5 h-5" />}
              eyebrow="Vehicle sensors"
              title="Live Telemetry"
              description={`OBD-II / CAN-Bus · Main ${telemetry.mainBatteryVoltage}V · Backup ${telemetry.backupBatteryPct}%`}
              right={
                <Badge
                  variant={
                    telemetry.connectivityMode === "LORA_MESH_FALLBACK"
                      ? "warning"
                      : "success"
                  }
                  dot
                >
                  {telemetry.connectivityMode === "LORA_MESH_FALLBACK"
                    ? `LoRa (${telemetry.loraMeshHops} hops)`
                    : `${telemetry.connectivityMode.replace(/_/g, " ")} · ${telemetry.cellularSignalBars}/4`}
                </Badge>
              }
            />

            {/* 2x2 StatTile Grid */}
            <div className="grid grid-cols-2 gap-3 sm:gap-4 mt-5">
              <StatTile
                label="Impact G-Force"
                value={telemetry.gForce}
                unit="G"
                trend="Threshold 4.0G"
                tone={telemetry.gForce > 5 ? "critical" : "success"}
              />
              <StatTile
                label="Vehicle Speed"
                value={telemetry.speedKmh}
                unit="km/h"
                trend={`Engine ${telemetry.engineTemperatureC}°C`}
              />
              <StatTile
                label="Rollover Angle"
                value={`${telemetry.rolloverAngleDeg}°`}
                unit="gyro"
                trend="Normal < 45°"
                tone={telemetry.rolloverAngleDeg > 45 ? "critical" : "default"}
              />
              <StatTile
                label="Airbag Status"
                value={telemetry.airbagDeployed ? "Deployed" : "Armed"}
                trend={telemetry.lastTelemetryPing}
                tone={telemetry.airbagDeployed ? "critical" : "success"}
              />
            </div>

            {/* Location Row */}
            <div className="mt-4 p-4 rounded-xl bg-[var(--raised)] border border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-3 min-w-0">
                <MapPin className="w-4 h-4 text-[var(--accent)] mt-0.5 shrink-0" />
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[13px] font-semibold font-mono tabular-nums text-[var(--text)]">
                      {incident.location.lat.toFixed(4)}° N, {incident.location.lng.toFixed(4)}° E
                    </span>
                    <span className="text-xs text-[var(--muted)]" aria-hidden="true">
                      ·
                    </span>
                    <span className="text-xs font-medium text-[var(--muted)]">
                      {incident.location.highwayMarker}
                    </span>
                  </div>
                  <p className="text-[13px] text-[var(--muted)] mt-0.5 truncate">
                    {incident.location.addressText}
                  </p>
                </div>
              </div>

              <Button
                id="copy-gps-coords-btn"
                variant="secondary"
                size="sm"
                onClick={handleCopyGps}
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>{copySuccess ? "Copied" : "Share GPS"}</span>
              </Button>
            </div>
          </Card>

          {/* Emergency Contacts Card */}
          <Card>
            <CardHeader
              icon={<PhoneCall className="w-5 h-5" />}
              eyebrow="Auto-notification"
              title="Emergency Contacts"
              description="Automatically dialed with live coordinates and medical summary on crash or SOS."
              right={
                <Badge variant={isBroadcasting ? "success" : "neutral"} dot>
                  {isBroadcasting ? "Alert broadcast" : "Standby"}
                </Badge>
              }
            />

            <div className="mt-5 divide-y divide-[var(--border)]">
              {emergencyContacts.map((contact) => {
                const notifLog = incident.contactNotificationsSent.find(
                  (n) =>
                    n.phone === contact.phone ||
                    n.contactName.includes(contact.name)
                );
                const isCallingThis = activeCallingContact === contact.name;

                return (
                  <div
                    key={contact.id}
                    className="py-3.5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold text-[13px] shrink-0 ${
                          contact.isPrimary
                            ? "bg-[var(--accent-soft)] text-[var(--accent)] border border-[var(--accent-border)]"
                            : "bg-[var(--raised)] text-[var(--text)] border border-[var(--border)]"
                        }`}
                      >
                        {getInitials(contact.name)}
                      </div>

                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-semibold text-[var(--text)]">
                            {contact.name}
                          </span>
                          <span className="text-xs text-[var(--muted)]">
                            {contact.relationship}
                            {contact.isPrimary ? " · Primary" : ""}
                          </span>
                        </div>
                        <p className="text-[13px] font-mono tabular-nums text-[var(--muted)] mt-0.5">
                          {contact.phone}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                      {isBroadcasting ? (
                        <div className="flex flex-col sm:items-end gap-1">
                          <Badge variant="success" dot>
                            {notifLog?.status
                              ? notifLog.status
                                  .toLowerCase()
                                  .replace(/_/g, " ")
                                  .replace(/\b\w/g, (c) => c.toUpperCase())
                              : "Delivered"}
                          </Badge>
                          <span className="text-xs font-mono tabular-nums text-[var(--muted)]">
                            {notifLog?.timestamp || "09:14 AM"}
                          </span>
                        </div>
                      ) : (
                        <Button
                          id={`test-call-${contact.id}`}
                          variant="secondary"
                          size="sm"
                          onClick={() => triggerTestCall(contact.name)}
                        >
                          <PhoneCall
                            className={`w-3.5 h-3.5 ${
                              isCallingThis ? "text-[var(--success)]" : ""
                            }`}
                          />
                          <span>{isCallingThis ? "Dialing…" : "Test call"}</span>
                        </Button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Collapsible "Message sent" disclosure */}
            <div className="mt-4 pt-4 border-t border-[var(--border)]">
              <button
                type="button"
                onClick={() => setSmsDisclosureOpen((prev) => !prev)}
                aria-expanded={smsDisclosureOpen}
                className="w-full min-h-[44px] sm:min-h-[36px] flex items-center justify-between text-[13px] font-medium text-[var(--muted)] hover:text-[var(--text)] transition-colors cursor-pointer rounded-xl px-2 -mx-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-ring)]"
              >
                <span>Message sent</span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform duration-150 ${
                    smsDisclosureOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {smsDisclosureOpen && (
                <div className="mt-2 p-3.5 rounded-xl bg-[var(--raised)] border border-[var(--border)] text-[13px] text-[var(--muted)] leading-relaxed">
                  "EMERGENCY 112 ALERT: {medicalProfile.fullName} has had an accident at{" "}
                  {incident.location.highwayMarker} (GPS:{" "}
                  <span className="font-mono tabular-nums text-[var(--text)]">
                    {incident.location.lat}, {incident.location.lng}
                  </span>
                  ). Blood: {medicalProfile.bloodGroup}. Police & ALS Ambulance dispatched. Live
                  GPS tracker: https://112.gov.in/track?id={incident.id}"
                </div>
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
