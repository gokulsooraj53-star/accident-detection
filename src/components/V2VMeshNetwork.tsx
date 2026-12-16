import React, { useState } from "react";
import {
  Radio,
  Wifi,
  WifiOff,
  AlertTriangle,
  Send,
  Zap,
  Car,
} from "lucide-react";
import { VehicleTelemetry, V2VAlert } from "../types";
import { playV2VAlertTone } from "../utils/audio";
import { Card, CardHeader, Badge, Button, StatTile } from "./ui";

interface V2VMeshNetworkProps {
  darkMode: boolean;
  telemetry: VehicleTelemetry;
  setTelemetry: React.Dispatch<React.SetStateAction<VehicleTelemetry>>;
  v2vAlerts: V2VAlert[];
  onBroadcastV2V: (alert: Omit<V2VAlert, "id" | "timestamp">) => void;
}

export const V2VMeshNetwork: React.FC<V2VMeshNetworkProps> = ({
  telemetry,
  setTelemetry,
  v2vAlerts,
  onBroadcastV2V,
}) => {
  const [customHazardType, setCustomHazardType] =
    useState<V2VAlert["type"]>("CRASH_AHEAD");
  const [customMessage, setCustomMessage] = useState(
    "Accident ahead on lane 2. Slow down to 30 km/h."
  );
  const [lane, setLane] = useState("Right Fast Lane");
  const [speedRec, setSpeedRec] = useState(30);
  const [broadcastSent, setBroadcastSent] = useState(false);

  const isLoraFallback = telemetry.connectivityMode === "LORA_MESH_FALLBACK";

  const toggleCellularCoverage = () => {
    if (isLoraFallback) {
      setTelemetry((prev) => ({
        ...prev,
        cellularSignalBars: 4,
        connectivityMode: "4G_LTE",
        loraMeshHops: 1,
      }));
    } else {
      setTelemetry((prev) => ({
        ...prev,
        cellularSignalBars: 0,
        connectivityMode: "LORA_MESH_FALLBACK",
        loraMeshHops: 3,
      }));
    }
  };

  const handleSendBroadcast = (e: React.FormEvent) => {
    e.preventDefault();
    playV2VAlertTone();
    onBroadcastV2V({
      type: customHazardType,
      sourceVehicle: "KA-05-MN-9921 (Your Vehicle)",
      distanceMeters: 300,
      speedRecommendationKmh: speedRec,
      lane: lane,
      message: customMessage,
      hopRelayCount: 1,
    });
    setBroadcastSent(true);
    setTimeout(() => setBroadcastSent(false), 3000);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <Card>
        <CardHeader
          icon={<Radio className="w-5 h-5" />}
          eyebrow="Mesh & C-V2X radio"
          title="Vehicle-to-Vehicle Safety & LoRa Fallback"
          description="Direct C-V2X short-range warnings for trailing traffic and sub-GHz LoRa mesh hopping across cellular blindspots."
          right={
            <Button
              id="toggle-cellular-blindspot-btn"
              variant="secondary"
              size="md"
              onClick={toggleCellularCoverage}
            >
              {isLoraFallback ? (
                <>
                  <WifiOff className="w-4 h-4 text-[var(--warning)]" />
                  <span>Restore 4G Cellular</span>
                </>
              ) : (
                <>
                  <Wifi className="w-4 h-4 text-[var(--success)]" />
                  <span>Simulate 4G Outage</span>
                </>
              )}
            </Button>
          }
        />
      </Card>

      {/* Network & Power Status Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Connectivity Mode Panel */}
        <Card className="flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-center justify-between gap-2 mb-4">
              <span className="text-xs font-medium uppercase tracking-[0.08em] text-[var(--muted)]">
                Uplink mode
              </span>
              <Badge variant={isLoraFallback ? "warning" : "success"} dot>
                {isLoraFallback ? "Failover active" : "Primary normal"}
              </Badge>
            </div>

            <div className="flex items-center gap-3 mb-3">
              <div className="w-11 h-11 rounded-xl bg-[var(--raised)] border border-[var(--border)] flex items-center justify-center shrink-0">
                {isLoraFallback ? (
                  <Radio className="w-5 h-5 text-[var(--warning)]" />
                ) : (
                  <Wifi className="w-5 h-5 text-[var(--success)]" />
                )}
              </div>
              <div>
                <h4 className="text-sm font-semibold text-[var(--text)]">
                  {isLoraFallback ? "LoRa 868MHz Mesh Relay" : "4G LTE / VoLTE"}
                </h4>
                <p className="text-xs font-mono tabular-nums text-[var(--muted)] mt-0.5">
                  {isLoraFallback
                    ? `Routing via ${telemetry.loraMeshHops} peer vehicles`
                    : `Signal: ${telemetry.cellularSignalBars}/4 bars · -78 dBm`}
                </p>
              </div>
            </div>
          </div>

          <p className="text-[13px] text-[var(--muted)] leading-relaxed">
            In valleys with zero cellular coverage, emergency packets hop across nearby vehicles to the nearest highway RF gateway.
          </p>
        </Card>

        {/* Dual Battery & Backup-Power Status */}
        <Card className="flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-center justify-between gap-2 mb-4">
              <span className="text-xs font-medium uppercase tracking-[0.08em] text-[var(--muted)]">
                Power redundancy
              </span>
              <Badge variant="success" dot>
                Dual isolated
              </Badge>
            </div>

            <div className="space-y-3">
              <div>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="text-[var(--muted)]">Main battery</span>
                  <span className="font-mono tabular-nums font-medium text-[var(--text)]">
                    {telemetry.mainBatteryVoltage}V DC
                  </span>
                </div>
                <div className="w-full bg-[var(--raised)] rounded-full h-1.5 overflow-hidden">
                  <div className="bg-[var(--info)] h-full rounded-full" style={{ width: "90%" }} />
                </div>
              </div>

              <div className="pt-2 border-t border-[var(--border)]">
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="text-[var(--muted)]">IoT LiPo backup</span>
                  <span className="font-mono tabular-nums font-medium text-[var(--success-text)]">
                    {telemetry.backupBatteryPct}% (72h)
                  </span>
                </div>
                <div className="w-full bg-[var(--raised)] rounded-full h-1.5 overflow-hidden">
                  <div
                    className="bg-[var(--success)] h-full rounded-full"
                    style={{ width: `${telemetry.backupBatteryPct}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          <p className="text-[13px] text-[var(--muted)] leading-relaxed">
            Internal supercapacitor keeps GPS and LoRa active even if the main battery disconnects on impact.
          </p>
        </Card>

        {/* V2V Collision Prevention KPI */}
        <Card className="flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-center justify-between gap-2 mb-4">
              <span className="text-xs font-medium uppercase tracking-[0.08em] text-[var(--muted)]">
                Collision prevention
              </span>
              <Badge variant="info" dot>
                C-V2X active
              </Badge>
            </div>

            <StatTile
              label="Approaching vehicles warned"
              value="18"
              unit="vehicles"
              trend="100ms beacon interval · 1km range"
              tone="info"
            />
          </div>

          <p className="text-[13px] text-[var(--muted)] leading-relaxed">
            Trailing drivers receive immediate dashboard alerts and audio cues to decelerate smoothly.
          </p>
        </Card>
      </div>

      {/* Mesh Fallback Flow Visualization */}
      <Card>
        <CardHeader
          eyebrow="Routing topology"
          title="LoRa 868MHz Multi-Hop Telemetry Path"
          className="mb-5"
        />

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div className="p-4 rounded-xl bg-[var(--raised)] border border-[var(--accent-border)] text-center">
            <span className="text-xs font-medium text-[var(--accent)] block">
              Source vehicle
            </span>
            <div className="w-10 h-10 rounded-full bg-[var(--accent-soft)] text-[var(--accent)] mx-auto my-2.5 flex items-center justify-center">
              <Car className="w-5 h-5" />
            </div>
            <p className="text-sm font-semibold font-mono tabular-nums text-[var(--text)]">
              KA-05-MN-9921
            </p>
            <span className="text-xs text-[var(--muted)] font-mono tabular-nums block mt-0.5">
              0 bars 4G · LoRa TX
            </span>
          </div>

          <div className="p-4 rounded-xl bg-[var(--raised)] border border-[var(--border)] text-center">
            <span className="text-xs font-medium text-[var(--muted)] block">
              Hop 1 (+320m)
            </span>
            <div className="w-10 h-10 rounded-full bg-[var(--surface)] border border-[var(--border)] text-[var(--success)] mx-auto my-2.5 flex items-center justify-center">
              <Radio className="w-5 h-5" />
            </div>
            <p className="text-sm font-semibold font-mono tabular-nums text-[var(--text)]">
              KA-04-E-1011
            </p>
            <span className="text-xs text-[var(--muted)] block mt-0.5">
              Mesh peer forwarder
            </span>
          </div>

          <div className="p-4 rounded-xl bg-[var(--raised)] border border-[var(--border)] text-center">
            <span className="text-xs font-medium text-[var(--muted)] block">
              Hop 2 (+840m)
            </span>
            <div className="w-10 h-10 rounded-full bg-[var(--surface)] border border-[var(--border)] text-[var(--success)] mx-auto my-2.5 flex items-center justify-center">
              <Radio className="w-5 h-5" />
            </div>
            <p className="text-sm font-semibold font-mono tabular-nums text-[var(--text)]">
              KA-51-M-4429
            </p>
            <span className="text-xs text-[var(--muted)] block mt-0.5">
              High-mast LoRa antenna
            </span>
          </div>

          <div className="p-4 rounded-xl bg-[var(--raised)] border border-[var(--warning-border)] text-center">
            <span className="text-xs font-medium text-[var(--warning-text)] block">
              RF Gateway
            </span>
            <div className="w-10 h-10 rounded-full bg-[var(--warning-soft)] text-[var(--warning)] mx-auto my-2.5 flex items-center justify-center">
              <Zap className="w-5 h-5" />
            </div>
            <p className="text-sm font-semibold text-[var(--text)]">
              Tower #14 (NH-48)
            </p>
            <span className="text-xs text-[var(--success-text)] block mt-0.5">
              Fiber uplink to 112
            </span>
          </div>
        </div>
      </Card>

      {/* Broadcast Custom V2V Hazard & Active V2V Alert Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Broadcast Form (5 cols) */}
        <Card className="lg:col-span-5">
          <CardHeader
            icon={<AlertTriangle className="w-5 h-5 text-[var(--warning)]" />}
            eyebrow="Transmit beacon"
            title="Broadcast Hazard Alert"
            description="Warn nearby vehicles within 1.5 km directly"
            className="mb-5"
          />

          <form onSubmit={handleSendBroadcast} className="space-y-4">
            <div>
              <label
                htmlFor="v2v-hazard-type"
                className="block text-[13px] font-medium text-[var(--text)] mb-1.5"
              >
                Hazard category
              </label>
              <select
                id="v2v-hazard-type"
                value={customHazardType}
                onChange={(e) => setCustomHazardType(e.target.value as any)}
                className="resq-input w-full px-3.5 py-2.5 font-medium"
              >
                <option value="CRASH_AHEAD">Crash Ahead / Lane Blockage</option>
                <option value="EMERGENCY_CORRIDOR_YIELD">
                  Emergency Corridor Approaching (Yield)
                </option>
                <option value="SLIPPERY_BLACK_ICE">
                  Slippery Road / Oil Spill / Fog
                </option>
                <option value="SUDDEN_BRAKING_PILEUP_WARNING">
                  Sudden Emergency Braking Warning
                </option>
                <option value="BLIND_CURVE_HAZARD">Blind Curve Obstacle</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="v2v-target-lane"
                  className="block text-[13px] font-medium text-[var(--text)] mb-1.5"
                >
                  Target lane
                </label>
                <input
                  id="v2v-target-lane"
                  type="text"
                  value={lane}
                  onChange={(e) => setLane(e.target.value)}
                  className="resq-input w-full px-3.5 py-2.5"
                />
              </div>
              <div>
                <label
                  htmlFor="v2v-speed-rec"
                  className="block text-[13px] font-medium text-[var(--text)] mb-1.5"
                >
                  Advisory speed (km/h)
                </label>
                <input
                  id="v2v-speed-rec"
                  type="number"
                  value={speedRec}
                  onChange={(e) => setSpeedRec(Number(e.target.value))}
                  className="resq-input w-full px-3.5 py-2.5 font-mono tabular-nums"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="v2v-message"
                className="block text-[13px] font-medium text-[var(--text)] mb-1.5"
              >
                Advisory message
              </label>
              <textarea
                id="v2v-message"
                value={customMessage}
                onChange={(e) => setCustomMessage(e.target.value)}
                rows={3}
                className="resq-input w-full px-3.5 py-2.5 min-h-[88px]"
              />
            </div>

            <Button
              type="submit"
              id="broadcast-v2v-btn"
              variant="danger"
              size="md"
              fullWidth
            >
              <Send className="w-4 h-4" />
              <span>
                {broadcastSent
                  ? "V2V Beacon Transmitted"
                  : "Transmit V2V Hazard Beacon"}
              </span>
            </Button>
          </form>
        </Card>

        {/* Live V2V Feed (7 cols) */}
        <Card className="lg:col-span-7">
          <CardHeader
            eyebrow="5.9 GHz C-V2X"
            title="Live Radio Intercepts"
            right={
              <Badge variant="success" dot>
                DSRC Ch 172
              </Badge>
            }
            className="mb-5"
          />

          <div className="space-y-3">
            {v2vAlerts.map((alert) => (
              <div
                key={alert.id}
                className="p-4 rounded-xl bg-[var(--raised)] border border-[var(--border)] space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-2.5">
                    <Badge variant="warning">
                      {alert.type
                        .toLowerCase()
                        .replace(/_/g, " ")
                        .replace(/\b\w/g, (c) => c.toUpperCase())}
                    </Badge>
                    <span className="text-xs font-mono tabular-nums font-medium text-[var(--text)]">
                      {alert.distanceMeters}m ahead
                    </span>
                  </div>
                  <span className="text-xs text-[var(--muted)] font-mono tabular-nums">
                    {alert.timestamp}
                  </span>
                </div>

                <p className="text-sm font-medium text-[var(--text)] leading-relaxed">
                  {alert.message}
                </p>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs text-[var(--muted)] pt-2.5 border-t border-[var(--border)] font-mono tabular-nums">
                  <span>Source: {alert.sourceVehicle}</span>
                  <span className="text-[var(--warning-text)] font-medium">
                    Advise {alert.speedRecommendationKmh} km/h · {alert.lane}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};
