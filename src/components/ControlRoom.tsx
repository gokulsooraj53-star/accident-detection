import React from "react";
import {
  ShieldAlert,
  Ambulance,
  Flame,
  HeartHandshake,
  CheckCircle2,
  FileText,
  Sparkles,
  ChevronRight,
} from "lucide-react";
import {
  IncidentRecord,
  DepartmentType,
  UnitStatus,
  DepartmentUnit,
} from "../types";
import { Card, CardHeader, Badge, Button, Skeleton } from "./ui";

interface ControlRoomProps {
  darkMode: boolean;
  incident: IncidentRecord;
  onUpdateUnitStatus: (
    unitId: string,
    newStatus: UnitStatus,
    note?: string
  ) => void;
  onOpenManagementReport: () => void;
  onRequestAiTriage: () => void;
  isAiTriageLoading: boolean;
}

export const ControlRoom: React.FC<ControlRoomProps> = ({
  incident,
  onUpdateUnitStatus,
  onOpenManagementReport,
  onRequestAiTriage,
  isAiTriageLoading,
}) => {
  const allDepartmentsCompleted = incident.departmentUnits.every((unit) =>
    ["PATIENT_EXTRICATED", "HOSPITAL_HANDOVER", "RESOLVED"].includes(unit.status)
  );

  const getDepartmentMeta = (dept: DepartmentType) => {
    switch (dept) {
      case "police":
        return {
          title: "Police Highway Patrol / PCR",
          icon: <ShieldAlert className="w-4 h-4 text-[var(--muted)]" />,
          dotClass: "bg-[var(--info)]",
        };
      case "medical":
        return {
          title: "Medical ALS Ambulance",
          icon: <Ambulance className="w-4 h-4 text-[var(--muted)]" />,
          dotClass: "bg-[var(--success)]",
        };
      case "fire":
        return {
          title: "Fire & Rescue Tender",
          icon: <Flame className="w-4 h-4 text-[var(--muted)]" />,
          dotClass: "bg-[var(--warning)]",
        };
      case "mentors":
        return {
          title: "Local Mentor Network",
          icon: <HeartHandshake className="w-4 h-4 text-[var(--muted)]" />,
          dotClass: "bg-[var(--accent)]",
        };
    }
  };

  const getStatusBadgeVariant = (status: UnitStatus) => {
    switch (status) {
      case "PENDING":
        return "neutral" as const;
      case "DISPATCHED":
        return "info" as const;
      case "EN_ROUTE":
        return "warning" as const;
      case "ON_SCENE":
        return "critical" as const;
      case "PATIENT_EXTRICATED":
      case "HOSPITAL_HANDOVER":
      case "RESOLVED":
        return "success" as const;
    }
  };

  const formatStatusLabel = (status: UnitStatus) =>
    status
      .toLowerCase()
      .replace(/_/g, " ")
      .replace(/\b\w/g, (c) => c.toUpperCase());

  const getTimelineSteps = (unit: DepartmentUnit) => {
    const terminalLabel =
      unit.status === "PATIENT_EXTRICATED"
        ? "Patient extricated"
        : unit.status === "HOSPITAL_HANDOVER"
        ? "Hospital handover"
        : "Resolved";

    const statusRank: Record<UnitStatus, number> = {
      PENDING: 0,
      DISPATCHED: 1,
      EN_ROUTE: 2,
      ON_SCENE: 3,
      PATIENT_EXTRICATED: 4,
      HOSPITAL_HANDOVER: 4,
      RESOLVED: 4,
    };

    const currentRank = statusRank[unit.status];

    return [
      {
        label: "Dispatched",
        time: unit.dispatchedAt,
        done: currentRank >= 1,
        active: currentRank === 1,
      },
      {
        label: "En route",
        time: currentRank >= 2 ? "Active" : "Pending",
        done: currentRank >= 2,
        active: currentRank === 2,
      },
      {
        label: "On scene",
        time: unit.arrivedAt || (currentRank >= 3 ? "Arrived" : "Pending"),
        done: currentRank >= 3,
        active: currentRank === 3,
      },
      {
        label: terminalLabel,
        time: unit.completedAt || (currentRank >= 4 ? "Cleared" : "Pending"),
        done: currentRank >= 4,
        active: currentRank === 4,
      },
    ];
  };

  const formattedTimestamp = new Date(incident.timestamp).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });

  const priorityScore = incident.aiTriageSummary?.priorityScore ?? 0;

  return (
    <div className="space-y-6">
      {/* Hero Incident Summary Strip */}
      <Card>
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2 min-w-0">
            <div className="flex items-center gap-2.5 flex-wrap">
              <Badge variant="critical" dot dotPulse={incident.status === "ACTIVE"}>
                {incident.severity === "CRITICAL_CODE_RED"
                  ? "Code Red"
                  : incident.severity.replace(/_/g, " ")}
              </Badge>
              <span className="text-xs font-mono tabular-nums text-[var(--muted)]">
                #{incident.id}
              </span>
              <span className="text-xs text-[var(--muted)]" aria-hidden="true">
                ·
              </span>
              <span className="text-xs text-[var(--muted)]">
                {incident.source.toLowerCase().replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())}
              </span>
              <span className="text-xs text-[var(--muted)]" aria-hidden="true">
                ·
              </span>
              <span className="text-xs font-mono tabular-nums text-[var(--muted)]">
                {formattedTimestamp}
              </span>
            </div>

            <h1 className="text-xl sm:text-2xl font-semibold text-[var(--text)] tracking-tight text-balance">
              {incident.location.addressText}
            </h1>

            <p className="text-[13px] text-[var(--muted)] font-mono tabular-nums">
              {incident.location.lat.toFixed(4)}° N, {incident.location.lng.toFixed(4)}° E ·{" "}
              <span className="font-sans">
                {incident.vehicleModel} ({incident.vehiclePlate})
              </span>
            </p>
          </div>

          <div className="shrink-0">
            <Button
              id="view-management-report-btn"
              variant={allDepartmentsCompleted ? "primary" : "secondary"}
              size="md"
              onClick={onOpenManagementReport}
            >
              <FileText className="w-4 h-4" />
              <span>
                {allDepartmentsCompleted
                  ? "Generate Performance Report"
                  : "View Management Report"}
              </span>
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </Card>

      {/* AI Triage Card (with skeleton shimmer loading state) */}
      {(incident.aiTriageSummary || isAiTriageLoading) && (
        <Card>
          <CardHeader
            icon={<Sparkles className="w-5 h-5" />}
            eyebrow="Clinical assessment"
            title="AI Emergency Triage"
            description="Multi-factor crash injury severity and trauma center preparation"
            right={
              <Button
                id="re-triage-ai-btn"
                variant="secondary"
                size="sm"
                onClick={onRequestAiTriage}
                disabled={isAiTriageLoading}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{isAiTriageLoading ? "Analyzing…" : "Re-Run Triage"}</span>
              </Button>
            }
          />

          {isAiTriageLoading ? (
            <div className="mt-6 space-y-5" aria-busy="true" aria-label="Loading AI triage">
              <div className="space-y-2">
                <div className="flex justify-between">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-4 w-16" />
                </div>
                <Skeleton className="h-2.5 w-full" />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4 border-t border-[var(--border)]">
                <div className="space-y-2">
                  <Skeleton className="h-4 w-28" />
                  <Skeleton className="h-8 w-24" />
                  <Skeleton className="h-4 w-full" />
                </div>
                <div className="space-y-2">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-5/6" />
                  <Skeleton className="h-4 w-4/5" />
                </div>
                <div className="space-y-2">
                  <Skeleton className="h-4 w-36" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-4/5" />
                </div>
              </div>
            </div>
          ) : (
            incident.aiTriageSummary && (
              <div className="mt-6 space-y-6">
                {/* 0–100 Severity Meter */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[13px] font-medium text-[var(--muted)]">
                      Urgency severity index
                    </span>
                    <span className="text-sm font-semibold font-mono tabular-nums text-[var(--text)]">
                      {priorityScore} / 100
                    </span>
                  </div>
                  <div
                    className="w-full h-2 rounded-full bg-[var(--raised)] border border-[var(--border)] overflow-hidden"
                    role="progressbar"
                    aria-valuenow={priorityScore}
                    aria-valuemin={0}
                    aria-valuemax={100}
                  >
                    <div
                      className="h-full rounded-full bg-[var(--accent)] transition-all duration-300"
                      style={{ width: `${Math.min(100, Math.max(0, priorityScore))}%` }}
                    />
                  </div>
                </div>

                {/* Three Clear Columns */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-5 border-t border-[var(--border)]">
                  <div>
                    <p className="text-xs font-medium text-[var(--muted)] mb-2">
                      Triage Level
                    </p>
                    <Badge variant="critical" dot>
                      {incident.aiTriageSummary.triageLevel.replace(/_/g, " ")}
                    </Badge>
                    <p className="text-[13px] text-[var(--text)] mt-3 leading-relaxed">
                      {incident.aiTriageSummary.goldenHourUrgency}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-medium text-[var(--muted)] mb-2">
                      Predicted Injury Risks
                    </p>
                    <ul className="space-y-1.5 text-[13px] text-[var(--text)] leading-relaxed">
                      {incident.aiTriageSummary.injuryRiskProfile.map((risk, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span
                            className="w-1.5 h-1.5 rounded-full bg-[var(--accent)] mt-2 shrink-0"
                            aria-hidden="true"
                          />
                          <span>{risk}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <p className="text-xs font-medium text-[var(--muted)] mb-2">
                      Trauma Prep & Responder Directive
                    </p>
                    <p className="text-[13px] text-[var(--text)] leading-relaxed">
                      {incident.aiTriageSummary.hospitalPrep}
                    </p>
                    <p className="text-[13px] text-[var(--muted)] mt-2.5 pt-2.5 border-t border-[var(--border)] leading-relaxed">
                      <span className="font-medium text-[var(--text)]">Directive: </span>
                      {incident.aiTriageSummary.firstResponderAdvice}
                    </p>
                  </div>
                </div>
              </div>
            )
          )}
        </Card>
      )}

      {/* Multi-Department Coordinated Dispatch Matrix */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-semibold text-[var(--text)]">
              Dispatched Units
            </h2>
            <p className="text-[13px] text-[var(--muted)]">
              Coordinated multi-agency response with exact GPS coordinates
            </p>
          </div>
          <span className="text-[13px] font-medium text-[var(--success-text)] tabular-nums">
            All 4 units dispatched in &lt; 20s
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {incident.departmentUnits.map((unit) => {
            const meta = getDepartmentMeta(unit.department);
            const isCompleted = [
              "PATIENT_EXTRICATED",
              "HOSPITAL_HANDOVER",
              "RESOLVED",
            ].includes(unit.status);
            const timelineSteps = getTimelineSteps(unit);

            return (
              <Card key={unit.id} className="flex flex-col justify-between gap-5">
                {/* Unit Header */}
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-[var(--raised)] border border-[var(--border)] flex items-center justify-center shrink-0 relative">
                        {meta.icon}
                        <span
                          className={`w-2 h-2 rounded-full ${meta.dotClass} absolute -top-0.5 -right-0.5 ring-2 ring-[var(--surface)]`}
                          aria-hidden="true"
                        />
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-sm font-semibold text-[var(--text)] flex items-center gap-2">
                          <span className="truncate">{meta.title}</span>
                        </h3>
                        <p className="text-xs font-mono tabular-nums text-[var(--muted)] mt-0.5 truncate">
                          {unit.unitCode} · {unit.responderName}
                        </p>
                      </div>
                    </div>

                    <Badge variant={getStatusBadgeVariant(unit.status)} dot>
                      {formatStatusLabel(unit.status)}
                    </Badge>
                  </div>

                  {/* Vertical Status Timeline */}
                  <div className="mt-5 pl-1 space-y-3">
                    {timelineSteps.map((step, index) => (
                      <div key={step.label} className="relative flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="relative flex flex-col items-center">
                            <span
                              className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                                step.done
                                  ? "bg-[var(--success)]"
                                  : "bg-[var(--border-strong)]"
                              }`}
                              aria-hidden="true"
                            />
                            {index < timelineSteps.length - 1 && (
                              <span
                                className="w-px h-5 bg-[var(--border)] absolute top-3"
                                aria-hidden="true"
                              />
                            )}
                          </div>
                          <span
                            className={`text-[13px] ${
                              step.done
                                ? "font-medium text-[var(--text)]"
                                : "text-[var(--muted)]"
                            }`}
                          >
                            {step.label}
                          </span>
                        </div>
                        <span className="text-xs font-mono tabular-nums text-[var(--muted)]">
                          {step.time}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Responder Notes */}
                  <div className="mt-5 p-3.5 rounded-xl bg-[var(--raised)] border border-[var(--border)]">
                    <p className="text-xs font-medium text-[var(--muted)] mb-1">
                      Responder notes
                    </p>
                    <p className="text-[13px] text-[var(--text)] leading-relaxed">
                      {unit.notes}
                    </p>
                  </div>
                </div>

                {/* Status Update Actions */}
                <div className="pt-4 border-t border-[var(--border)] flex items-center justify-between gap-2 flex-wrap">
                  <span className="text-xs font-medium text-[var(--muted)]">
                    Update status
                  </span>

                  <div className="flex items-center gap-2 flex-wrap">
                    {unit.status !== "ON_SCENE" && !isCompleted && (
                      <Button
                        id={`mark-onscene-${unit.id}`}
                        variant="secondary"
                        size="sm"
                        onClick={() =>
                          onUpdateUnitStatus(
                            unit.id,
                            "ON_SCENE",
                            "Unit arrived at incident perimeter."
                          )
                        }
                      >
                        Mark On-Scene
                      </Button>
                    )}

                    {unit.department === "fire" && unit.status === "ON_SCENE" && (
                      <Button
                        id={`mark-extricated-${unit.id}`}
                        variant="primary"
                        size="sm"
                        onClick={() =>
                          onUpdateUnitStatus(
                            unit.id,
                            "PATIENT_EXTRICATED",
                            "Hydraulic cutters successfully disentangled victim."
                          )
                        }
                      >
                        Confirm Extrication
                      </Button>
                    )}

                    {unit.department === "medical" && unit.status === "ON_SCENE" && (
                      <Button
                        id={`mark-hospital-${unit.id}`}
                        variant="primary"
                        size="sm"
                        onClick={() =>
                          onUpdateUnitStatus(
                            unit.id,
                            "HOSPITAL_HANDOVER",
                            "Patient transferred to Victoria Trauma ICU."
                          )
                        }
                      >
                        Confirm Handover
                      </Button>
                    )}

                    {unit.status !== "RESOLVED" && (
                      <Button
                        id={`mark-resolved-${unit.id}`}
                        variant="secondary"
                        size="sm"
                        onClick={() =>
                          onUpdateUnitStatus(
                            unit.id,
                            "RESOLVED",
                            "Department duties completed and corridor restored."
                          )
                        }
                      >
                        Resolve Unit
                      </Button>
                    )}

                    {isCompleted && (
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--success-text)]">
                        <CheckCircle2 className="w-4 h-4" />
                        Operation cleared
                      </span>
                    )}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
};
