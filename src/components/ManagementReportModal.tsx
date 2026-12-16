import React from "react";
import {
  Printer,
  Download,
  CheckCircle2,
  Star,
  Activity,
  Radio,
  Sparkles,
  ShieldAlert,
  Ambulance,
  Flame,
  HeartHandshake,
  X,
} from "lucide-react";
import { ManagementPerformanceReport, IncidentRecord } from "../types";
import { Badge, Button, Skeleton } from "./ui";

interface ManagementReportModalProps {
  darkMode: boolean;
  isOpen: boolean;
  onClose: () => void;
  report: ManagementPerformanceReport;
  incident: IncidentRecord;
  onRegenerateReport: () => void;
  isLoading: boolean;
}

export const ManagementReportModal: React.FC<ManagementReportModalProps> = ({
  isOpen,
  onClose,
  report,
  incident,
  onRegenerateReport,
  isLoading,
}) => {
  if (!isOpen) return null;

  const handlePrint = () => {
    window.print();
  };

  const handleExportJson = () => {
    const dataStr =
      "data:text/json;charset=utf-8," +
      encodeURIComponent(JSON.stringify({ report, incident }, null, 2));
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute(
      "download",
      `112_ERSS_Incident_Report_${incident.id}.json`
    );
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const agencyCards = [
    {
      name: "Police Highway Patrol (PCR-14)",
      icon: <ShieldAlert className="w-4 h-4 text-[var(--muted)]" />,
      dotColor: "bg-[var(--info)]",
      rating: report.departmentRatings?.police?.rating || 5,
      notes:
        report.departmentRatings?.police?.efficiencyNotes ||
        "Corridor secured within 6 mins.",
    },
    {
      name: "Medical ALS Ambulance (ALS-04)",
      icon: <Ambulance className="w-4 h-4 text-[var(--muted)]" />,
      dotColor: "bg-[var(--success)]",
      rating: report.departmentRatings?.medical?.rating || 5,
      notes:
        report.departmentRatings?.medical?.efficiencyNotes ||
        "Airway and vitals stabilized.",
    },
    {
      name: "Fire & Rescue Extrication (FT-09)",
      icon: <Flame className="w-4 h-4 text-[var(--muted)]" />,
      dotColor: "bg-[var(--warning)]",
      rating: report.departmentRatings?.fire?.rating || 4.8,
      notes:
        report.departmentRatings?.fire?.efficiencyNotes ||
        "Hydraulic spreader extricated driver in 9 mins.",
    },
    {
      name: "Local Mentor Volunteers",
      icon: <HeartHandshake className="w-4 h-4 text-[var(--muted)]" />,
      dotColor: "bg-[var(--accent)]",
      rating: report.departmentRatings?.localMentors?.rating || 5,
      notes:
        report.departmentRatings?.localMentors?.efficiencyNotes ||
        "Volunteer arrived in 3.2 mins for airway stabilization.",
    },
  ];

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 overflow-y-auto"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Post-Incident Performance Dossier"
    >
      <div
        className="w-full max-w-[880px] rounded-t-[24px] sm:rounded-[24px] bg-[var(--surface)] border border-[var(--border)] shadow-2xl p-5 sm:p-8 max-h-[92vh] overflow-y-auto animate-modal-sheet"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header toolbar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[var(--border)]">
          <div className="flex items-start sm:items-center gap-3">
            <span className="w-11 h-11 rounded-xl bg-[var(--accent)] text-white flex items-center justify-center font-bold text-sm tabular-nums shrink-0">
              112
            </span>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-base sm:text-lg font-semibold text-[var(--text)]">
                  Post-Incident Performance Dossier
                </h3>
                <Badge variant="success">Official Audit</Badge>
              </div>
              <p className="text-xs text-[var(--muted)] mt-0.5">
                National Emergency Response Support System (ERSS) · Inter-Agency Review
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <Button
              variant="secondary"
              size="sm"
              onClick={onRegenerateReport}
              disabled={isLoading}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{isLoading ? "Analyzing…" : "Re-Analyze"}</span>
            </Button>

            <Button variant="secondary" size="sm" onClick={handlePrint}>
              <Printer className="w-3.5 h-3.5" />
              <span>Print</span>
            </Button>

            <Button variant="secondary" size="sm" onClick={handleExportJson}>
              <Download className="w-3.5 h-3.5" />
              <span>Export JSON</span>
            </Button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close dossier"
              className="w-11 h-11 sm:w-9 sm:h-9 rounded-xl flex items-center justify-center text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--raised)] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Body Content or Skeleton Shimmer */}
        {isLoading ? (
          <div className="space-y-6 pt-6" aria-busy="true" aria-label="Generating report">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-xl bg-[var(--raised)] border border-[var(--border)]">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
            <div className="p-5 rounded-xl bg-[var(--raised)] border border-[var(--border)] space-y-2.5">
              <Skeleton className="h-4 w-48" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-11/12" />
              <Skeleton className="h-4 w-4/5" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-24 w-full" />
            </div>
          </div>
        ) : (
          <div className="space-y-6 pt-6">
            {/* Metadata Bar */}
            <div className="p-4 rounded-xl bg-[var(--raised)] border border-[var(--border)] grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div>
                <span className="text-xs text-[var(--muted)] block mb-1">
                  Incident ID
                </span>
                <span className="text-sm font-mono tabular-nums font-semibold text-[var(--accent)]">
                  #{incident.id}
                </span>
              </div>
              <div>
                <span className="text-xs text-[var(--muted)] block mb-1">
                  Sector
                </span>
                <span className="text-[13px] font-medium text-[var(--text)]">
                  {incident.location.highwayMarker}
                </span>
              </div>
              <div>
                <span className="text-xs text-[var(--muted)] block mb-1">
                  Golden Hour
                </span>
                <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[var(--success-text)]">
                  <CheckCircle2 className="w-4 h-4" />
                  {report.goldenHourCompliance}
                </span>
              </div>
              <div>
                <span className="text-xs text-[var(--muted)] block mb-1">
                  Avg Response
                </span>
                <span className="text-sm font-mono tabular-nums font-semibold text-[var(--text)]">
                  {report.averageResponseTimeMinutes} mins
                </span>
              </div>
            </div>

            {/* Executive Summary Narrative */}
            <div className="p-5 rounded-xl bg-[var(--raised)] border border-[var(--border)]">
              <h4 className="text-xs font-medium uppercase tracking-[0.08em] text-[var(--muted)] mb-2">
                Executive summary
              </h4>
              <p className="text-sm text-[var(--text)] leading-relaxed">
                {report.executiveSummary}
              </p>
            </div>

            {/* Department-by-Department Scorecard */}
            <div>
              <h4 className="text-xs font-medium uppercase tracking-[0.08em] text-[var(--muted)] mb-3">
                Agency efficiency ratings
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {agencyCards.map((agency) => (
                  <div
                    key={agency.name}
                    className="p-4 rounded-xl bg-[var(--raised)] border border-[var(--border)]"
                  >
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <div className="flex items-center gap-2 min-w-0">
                        {agency.icon}
                        <span
                          className={`w-2 h-2 rounded-full shrink-0 ${agency.dotColor}`}
                          aria-hidden="true"
                        />
                        <span className="text-[13px] font-semibold text-[var(--text)] truncate">
                          {agency.name}
                        </span>
                      </div>
                      <div className="flex items-center gap-1 text-[var(--warning-text)] text-xs font-mono tabular-nums font-semibold shrink-0">
                        <Star className="w-3.5 h-3.5 fill-[var(--warning)] text-[var(--warning)]" />
                        <span>{agency.rating}/5</span>
                      </div>
                    </div>
                    <p className="text-[13px] text-[var(--muted)] leading-relaxed">
                      {agency.notes}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* V2V Impact & LoRa Fallback Reliability */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-[var(--raised)] border border-[var(--border)]">
                <span className="text-[13px] font-semibold text-[var(--text)] flex items-center gap-2 mb-1.5">
                  <Radio className="w-4 h-4 text-[var(--info)]" />
                  V2V Collision Prevention
                </span>
                <p className="text-[13px] text-[var(--muted)] leading-relaxed">
                  {report.v2vCollisionPreventionImpact}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-[var(--raised)] border border-[var(--border)]">
                <span className="text-[13px] font-semibold text-[var(--text)] flex items-center gap-2 mb-1.5">
                  <Activity className="w-4 h-4 text-[var(--success)]" />
                  LoRa 868MHz Mesh Audit
                </span>
                <p className="text-[13px] text-[var(--muted)] leading-relaxed">
                  {report.meshFallbackEfficiency}
                </p>
              </div>
            </div>

            {/* Key Strategic Recommendations */}
            <div className="p-5 rounded-xl bg-[var(--raised)] border border-[var(--border)]">
              <h4 className="text-xs font-medium uppercase tracking-[0.08em] text-[var(--muted)] mb-2.5">
                Recommendations
              </h4>
              <ul className="space-y-2 text-[13px] text-[var(--text)]">
                {report.keyRecommendations?.map((rec, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[var(--success)] mt-0.5 shrink-0" />
                    <span>{rec}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Official Audit Verdict Sign-off */}
            <div className="p-4 rounded-xl bg-[var(--success-soft)] border border-[var(--success-border)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <span className="text-xs font-medium text-[var(--success-text)] block mb-0.5">
                  Audit verdict
                </span>
                <span className="text-sm font-semibold text-[var(--text)]">
                  {report.auditVerdict}
                </span>
              </div>
              <span className="text-xs font-mono tabular-nums text-[var(--muted)] shrink-0">
                {report.generatedAt || "2026-09-20 09:30 IST"}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
