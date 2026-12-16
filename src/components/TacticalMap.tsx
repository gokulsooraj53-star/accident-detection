import React, { useState, useEffect } from "react";
import { Crosshair, X } from "lucide-react";
import {
  IncidentRecord,
  HospitalFacility,
  LocalMentor,
} from "../types";
import { Card, CardHeader, Badge } from "./ui";

interface TacticalMapProps {
  darkMode: boolean;
  incident: IncidentRecord;
  hospitals: HospitalFacility[];
  mentors: LocalMentor[];
}

export const TacticalMap: React.FC<TacticalMapProps> = ({
  darkMode,
  incident,
  hospitals,
}) => {
  const [showResponders, setShowResponders] = useState(true);
  const [showHospitals, setShowHospitals] = useState(true);
  const [showGateways, setShowGateways] = useState(true);
  const [showV2VNodes, setShowV2VNodes] = useState(true);
  const [selectedEntity, setSelectedEntity] = useState<any | null>(null);

  const [simTick, setSimTick] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setSimTick((prev) => (prev + 1) % 100);
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  const incidentPoint = { x: 400, y: 250 };

  const mapUnits = incident.departmentUnits.map((unit) => {
    let baseX = 400;
    let baseY = 250;

    if (unit.department === "police") {
      baseX = unit.status === "ON_SCENE" ? 350 : 260 + (simTick % 40) * 3;
      baseY = unit.status === "ON_SCENE" ? 215 : 180 + (simTick % 20);
    } else if (unit.department === "medical") {
      baseX = unit.status === "ON_SCENE" ? 450 : 530 - (simTick % 30) * 4;
      baseY = unit.status === "ON_SCENE" ? 222 : 340 - (simTick % 15);
    } else if (unit.department === "fire") {
      baseX = unit.status === "ON_SCENE" ? 352 : 310;
      baseY = unit.status === "ON_SCENE" ? 292 : 390;
    } else if (unit.department === "mentors") {
      baseX = 458;
      baseY = 312;
    }

    return { ...unit, x: baseX, y: baseY };
  });

  const hospitalPoints = [
    { ...hospitals[0], x: 170, y: 130 },
    { ...hospitals[1], x: 670, y: 160 },
    { ...hospitals[2], x: 640, y: 410 },
  ];

  const gatewayTowers = [
    {
      id: "gw-14",
      name: "NH-48 LoRa Gateway Tower #14",
      freq: "868.1 MHz",
      x: 230,
      y: 240,
      status: "ONLINE",
    },
    {
      id: "gw-15",
      name: "NH-48 LoRa Gateway Tower #15",
      freq: "868.3 MHz",
      x: 490,
      y: 260,
      status: "ONLINE",
    },
    {
      id: "gw-16",
      name: "Ghat Toll Repeater Tower",
      freq: "868.5 MHz",
      x: 720,
      y: 290,
      status: "ONLINE",
    },
  ];

  const v2vVehicles = [
    { id: "v1", plate: "KA-04-E-1011", dist: "320m", x: 320, y: 240 },
    { id: "v2", plate: "KA-51-M-4429", dist: "480m", x: 470, y: 270 },
    { id: "v3", plate: "DL-01-A-9012", dist: "710m", x: 290, y: 210 },
    { id: "v4", plate: "MH-12-Q-3310", dist: "890m", x: 530, y: 290 },
  ];

  const mapColors = darkMode
    ? {
        bg: "#0D0F14",
        dot: "#252A36",
        highway: "#232834",
        highwayLine: "#3B4354",
        arterial: "#191D26",
        label: "#CBD5E1",
        subLabel: "#9AA3B2",
        hospitalFill: "#141D2E",
        hospitalStroke: "#3B82F6",
      }
    : {
        bg: "#F1F3F6",
        dot: "#CBD5E1",
        highway: "#D6DCE6",
        highwayLine: "#94A3B8",
        arterial: "#E2E6EE",
        label: "#0F1218",
        subLabel: "#5B6474",
        hospitalFill: "#FFFFFF",
        hospitalStroke: "#3B82F6",
      };

  const layerChips = [
    {
      id: "responders",
      label: `Responders (${incident.departmentUnits.length})`,
      active: showResponders,
      onToggle: () => setShowResponders((v) => !v),
      dotColor: "bg-[var(--accent)]",
    },
    {
      id: "hospitals",
      label: `Hospitals (${hospitals.length})`,
      active: showHospitals,
      onToggle: () => setShowHospitals((v) => !v),
      dotColor: "bg-[var(--info)]",
    },
    {
      id: "gateways",
      label: `Gateways (${gatewayTowers.length})`,
      active: showGateways,
      onToggle: () => setShowGateways((v) => !v),
      dotColor: "bg-[var(--warning)]",
    },
    {
      id: "v2v",
      label: `V2V (${v2vVehicles.length})`,
      active: showV2VNodes,
      onToggle: () => setShowV2VNodes((v) => !v),
      dotColor: "bg-[var(--success)]",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header Toolbar */}
      <Card padding="compact" className="sm:p-6">
        <CardHeader
          icon={<Crosshair className="w-5 h-5" />}
          eyebrow="Spatial telemetry"
          title="112 Live Incident & Tactical Map"
          description="GPS tracking for responders, trauma centers, and LoRa RF mesh nodes"
          right={
            <span className="text-xs font-mono tabular-nums text-[var(--muted)]">
              WGS-84 · {incident.location.lat.toFixed(4)}° N, {incident.location.lng.toFixed(4)}° E
            </span>
          }
        />
      </Card>

      {/* Main Tactical Canvas Container */}
      <div className="relative rounded-[20px] border border-[var(--border)] overflow-hidden bg-[var(--surface)] shadow-[var(--card-shadow)]">
        {/* Top-Left Sector Pill */}
        <div
          className="hidden sm:flex absolute top-4 left-4 z-10 px-3.5 py-2 rounded-full border border-[var(--border)] backdrop-blur-md items-center gap-2.5 text-xs"
          style={{ backgroundColor: "var(--glass-bg)" }}
        >
          <span className="w-2 h-2 rounded-full bg-[var(--success)]" aria-hidden="true" />
          <span className="font-semibold font-mono tabular-nums text-[var(--text)]">
            {incident.location.highwayMarker}
          </span>
          <span className="text-[var(--muted)]">· Uplink active</span>
        </div>

        {/* Top-Right Layer Toggles as Pill Chips */}
        <div className="sm:absolute sm:top-4 sm:right-4 z-10 p-3 sm:p-0 flex items-center gap-2 flex-wrap border-b sm:border-b-0 border-[var(--border)] bg-[var(--surface)] sm:bg-transparent">
          {layerChips.map((chip) => (
            <button
              key={chip.id}
              type="button"
              onClick={chip.onToggle}
              aria-pressed={chip.active}
              className={`min-h-[36px] px-3 py-1.5 rounded-full text-xs font-medium border flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-all duration-150 backdrop-blur-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-ring)] ${
                chip.active
                  ? "border-[var(--border-strong)] text-[var(--text)]"
                  : "border-[var(--border)] text-[var(--muted)] opacity-65"
              }`}
              style={{ backgroundColor: "var(--glass-bg)" }}
            >
              <span
                className={`w-2 h-2 rounded-full ${chip.dotColor} ${
                  chip.active ? "opacity-100" : "opacity-40"
                }`}
                aria-hidden="true"
              />
              <span>{chip.label}</span>
            </button>
          ))}
        </div>

        {/* Selected Entity Inspector Card */}
        {selectedEntity && (
          <div
            className="absolute top-16 right-4 z-20 rounded-2xl border border-[var(--border)] p-4 backdrop-blur-md shadow-xl max-w-xs w-[calc(100%-2rem)] text-[13px]"
            style={{ backgroundColor: "var(--glass-bg)" }}
          >
            <div className="flex items-start justify-between gap-2 mb-2">
              <span className="font-semibold text-[var(--text)] leading-snug">
                {selectedEntity.title || selectedEntity.name || selectedEntity.unitCode}
              </span>
              <button
                type="button"
                onClick={() => setSelectedEntity(null)}
                aria-label="Close inspector"
                className="w-8 h-8 -mt-1 -mr-1 rounded-lg flex items-center justify-center text-[var(--muted)] hover:text-[var(--text)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-1.5 text-xs text-[var(--muted)]">
              {selectedEntity.type && (
                <p>
                  Type: <span className="text-[var(--text)]">{selectedEntity.type}</span>
                </p>
              )}
              {selectedEntity.status && (
                <p className="flex items-center gap-2">
                  Status: <Badge variant="success">{selectedEntity.status}</Badge>
                </p>
              )}
              {selectedEntity.distanceKm !== undefined && (
                <p className="font-mono tabular-nums">
                  Distance: <span className="text-[var(--text)]">{selectedEntity.distanceKm} km</span>
                </p>
              )}
              {selectedEntity.icuBedsAvailable !== undefined && (
                <p className="font-mono tabular-nums">
                  ICU Beds:{" "}
                  <span className="text-[var(--text)] font-medium">
                    {selectedEntity.icuBedsAvailable}
                  </span>
                </p>
              )}
              {selectedEntity.bloodBankO_NegUnits !== undefined && (
                <p className="font-mono tabular-nums">
                  O-Neg Blood Units:{" "}
                  <span className="text-[var(--accent)] font-medium">
                    {selectedEntity.bloodBankO_NegUnits}
                  </span>
                </p>
              )}
              {selectedEntity.responderName && (
                <p>
                  Crew: <span className="text-[var(--text)]">{selectedEntity.responderName}</span>
                </p>
              )}
              {selectedEntity.notes && (
                <p className="text-[var(--text)] pt-2 mt-2 border-t border-[var(--border)] leading-relaxed">
                  {selectedEntity.notes}
                </p>
              )}
            </div>
          </div>
        )}

        {/* Interactive Tactical SVG */}
        <div className="w-full aspect-[16/10] sm:aspect-[16/9] min-h-[340px] sm:min-h-[460px] max-h-[620px] select-none">
          <svg viewBox="0 0 800 500" className="w-full h-full">
            <defs>
              <pattern
                id="tacticalDotGrid"
                width="24"
                height="24"
                patternUnits="userSpaceOnUse"
              >
                <circle cx="12" cy="12" r="1" fill={mapColors.dot} />
              </pattern>
            </defs>

            <rect width="800" height="500" fill={mapColors.bg} />
            <rect width="800" height="500" fill="url(#tacticalDotGrid)" />

            {/* Service Arterial Roads (soft strokes) */}
            <path
              d="M 180 90 L 220 225 L 360 440"
              fill="none"
              stroke={mapColors.arterial}
              strokeWidth="8"
              strokeLinecap="round"
            />
            <path
              d="M 620 90 L 600 280 L 650 450"
              fill="none"
              stroke={mapColors.arterial}
              strokeWidth="8"
              strokeLinecap="round"
            />

            {/* National Highway 48 Route Ribbon (soft calm stroke) */}
            <path
              d="M 50 180 Q 240 230, 400 250 T 750 310"
              fill="none"
              stroke={mapColors.highway}
              strokeWidth="24"
              strokeLinecap="round"
            />
            <path
              d="M 50 180 Q 240 230, 400 250 T 750 310"
              fill="none"
              stroke={mapColors.highwayLine}
              strokeWidth="1.5"
              strokeDasharray="10 10"
              opacity="0.7"
            />

            {/* 1km V2V Mesh Communication Perimeter */}
            {showV2VNodes && (
              <circle
                cx={incidentPoint.x}
                cy={incidentPoint.y}
                r="160"
                fill="none"
                stroke="#22C55E"
                strokeWidth="1.2"
                strokeDasharray="6 6"
                opacity="0.45"
              />
            )}

            {/* Mesh Link Lines */}
            {showGateways && showV2VNodes && (
              <g stroke="#3B82F6" strokeWidth="1" strokeDasharray="3 4" opacity="0.4">
                <line
                  x1={gatewayTowers[0].x}
                  y1={gatewayTowers[0].y}
                  x2={incidentPoint.x}
                  y2={incidentPoint.y}
                />
                <line
                  x1={incidentPoint.x}
                  y1={incidentPoint.y}
                  x2={gatewayTowers[1].x}
                  y2={gatewayTowers[1].y}
                />
                <line
                  x1={gatewayTowers[1].x}
                  y1={gatewayTowers[1].y}
                  x2={gatewayTowers[2].x}
                  y2={gatewayTowers[2].y}
                />
              </g>
            )}

            {/* LoRa Gateway Towers */}
            {showGateways &&
              gatewayTowers.map((gw) => (
                <g
                  key={gw.id}
                  className="cursor-pointer"
                  onClick={() =>
                    setSelectedEntity({
                      title: gw.name,
                      type: "LoRa 868MHz Mesh Gateway",
                      status: gw.status,
                      notes: `Operating on ${gw.freq}, high-elevation repeater with battery backup.`,
                    })
                  }
                >
                  <circle cx={gw.x} cy={gw.y} r="14" fill="#F59E0B" fillOpacity="0.14" />
                  <circle cx={gw.x} cy={gw.y} r="5.5" fill="#F59E0B" />
                  <text
                    x={gw.x}
                    y={gw.y - 12}
                    textAnchor="middle"
                    fill={mapColors.label}
                    fontSize="12"
                    fontWeight="600"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {gw.id.toUpperCase()}
                  </text>
                </g>
              ))}

            {/* Nearby V2V Vehicles */}
            {showV2VNodes &&
              v2vVehicles.map((v) => (
                <g
                  key={v.id}
                  className="cursor-pointer"
                  onClick={() =>
                    setSelectedEntity({
                      title: `V2V Node: ${v.plate}`,
                      type: "Nearby Connected Civilian Vehicle",
                      notes: `Relaying emergency telemetry at ${v.dist} from crash footprint.`,
                    })
                  }
                >
                  {/* Plate shown on hover/click only, to keep the incident cluster readable */}
                  <title>{`${v.plate} · ${v.dist}`}</title>
                  <circle cx={v.x} cy={v.y} r="10" fill="transparent" />
                  <circle cx={v.x} cy={v.y} r="5" fill="#22C55E" />
                </g>
              ))}

            {/* Hospitals */}
            {showHospitals &&
              hospitalPoints.map((hosp) => (
                <g
                  key={hosp.id}
                  className="cursor-pointer"
                  onClick={() => setSelectedEntity(hosp)}
                >
                  <rect
                    x={hosp.x - 28}
                    y={hosp.y - 18}
                    width="56"
                    height="36"
                    rx="10"
                    fill={mapColors.hospitalFill}
                    stroke={mapColors.hospitalStroke}
                    strokeWidth="1.5"
                  />
                  <text
                    x={hosp.x}
                    y={hosp.y - 1}
                    textAnchor="middle"
                    fill="#3B82F6"
                    fontSize="12"
                    fontWeight="700"
                  >
                    H
                  </text>
                  <text
                    x={hosp.x}
                    y={hosp.y + 13}
                    textAnchor="middle"
                    fill={mapColors.subLabel}
                    fontSize="12"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    ICU {hosp.icuBedsAvailable}
                  </text>
                  <text
                    x={hosp.x}
                    y={hosp.y + 34}
                    textAnchor="middle"
                    fill={mapColors.label}
                    fontSize="12"
                    fontWeight="500"
                  >
                    {hosp.name.split(" ")[0]} ({hosp.distanceKm}km)
                  </text>
                </g>
              ))}

            {/* Responding Emergency Units */}
            {showResponders &&
              mapUnits.map((u) => {
                let color = "#E5383B";
                let code = "M";
                if (u.department === "police") {
                  color = "#3B82F6";
                  code = "P";
                } else if (u.department === "medical") {
                  color = "#22C55E";
                  code = "A";
                } else if (u.department === "fire") {
                  color = "#F59E0B";
                  code = "F";
                }

                return (
                  <g
                    key={u.id}
                    className="cursor-pointer"
                    onClick={() => setSelectedEntity(u)}
                  >
                    <circle
                      cx={u.x}
                      cy={u.y}
                      r="11"
                      fill={color}
                      stroke={darkMode ? "#0D0F14" : "#FFFFFF"}
                      strokeWidth="2"
                    />
                    <text
                      x={u.x}
                      y={u.y + 4}
                      textAnchor="middle"
                      fill="#FFFFFF"
                      fontSize="12"
                      fontWeight="700"
                    >
                      {code}
                    </text>
                    <text
                      x={u.x}
                      y={u.y - 16}
                      textAnchor="middle"
                      fill={mapColors.label}
                      fontSize="12"
                      fontWeight="600"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      {u.unitCode.split("-")[0]}
                    </text>
                  </g>
                );
              })}

            {/* Incident Marker with a Single Pulsing Red Ring */}
            <g
              className="cursor-pointer"
              onClick={() =>
                setSelectedEntity({
                  title: "Incident Epicenter",
                  type: "National Highway Collision",
                  status: incident.status,
                  notes: `${incident.location.highwayMarker}. Telemetry: ${incident.telemetrySnapshot?.gForce}G impact, Airbags deployed, ${incident.casualtiesCount} casualties.`,
                })
              }
            >
              <circle
                cx={incidentPoint.x}
                cy={incidentPoint.y}
                r="24"
                fill="none"
                stroke="#E5383B"
                strokeWidth="2"
                className="animate-map-ping"
                style={{
                  transformOrigin: `${incidentPoint.x}px ${incidentPoint.y}px`,
                }}
              />
              <circle
                cx={incidentPoint.x}
                cy={incidentPoint.y}
                r="14"
                fill="#E5383B"
                stroke="#FFFFFF"
                strokeWidth="2.5"
              />
              <circle cx={incidentPoint.x} cy={incidentPoint.y} r="4" fill="#FFFFFF" />
              <text
                x={incidentPoint.x}
                y={incidentPoint.y + 34}
                textAnchor="middle"
                fill="#E5383B"
                fontSize="12"
                fontWeight="700"
              >
                Incident
              </text>
            </g>
          </svg>
        </div>

        {/* Floating Glass Pill Legend Bottom-Left */}
        <div
          className="sm:absolute sm:bottom-4 sm:left-4 z-10 px-4 py-2.5 sm:rounded-full border-t sm:border border-[var(--border)] backdrop-blur-md flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[var(--text)]"
          style={{ backgroundColor: "var(--glass-bg)" }}
        >
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[var(--accent)]" aria-hidden="true" />
            <span>Incident</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[var(--info)]" aria-hidden="true" />
            <span>Police</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[var(--success)]" aria-hidden="true" />
            <span>Ambulance</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[var(--warning)]" aria-hidden="true" />
            <span>Fire</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[var(--muted)]" aria-hidden="true" />
            <span>Mentor</span>
          </span>
        </div>
      </div>
    </div>
  );
};
