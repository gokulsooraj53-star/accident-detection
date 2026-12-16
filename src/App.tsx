import React, { useState, useEffect, useRef } from "react";
import { Navbar } from "./components/Navbar";
import { SosConsole } from "./components/SosConsole";
import { TacticalMap } from "./components/TacticalMap";
import { ControlRoom } from "./components/ControlRoom";
import { V2VMeshNetwork } from "./components/V2VMeshNetwork";
import { LocalMentorNetwork } from "./components/LocalMentorNetwork";
import { MedicalVault } from "./components/MedicalVault";
import { BystanderReportModal } from "./components/BystanderReportModal";
import { ManagementReportModal } from "./components/ManagementReportModal";
import { SafeTripModal } from "./components/SafeTripModal";
import { Card, CardHeader, Badge, Button, StatTile } from "./components/ui";

import {
  initialMedicalProfile,
  initialEmergencyContacts,
  initialTelemetry,
  nearbyHospitals,
  initialLocalMentors,
  initialV2VAlerts,
  mockDefaultIncident,
} from "./data/initialData";

import {
  VehicleTelemetry,
  EmergencyContact,
  MedicalProfile,
  IncidentRecord,
  LocalMentor,
  V2VAlert,
  EscortRequest,
  SafeTripSession,
  ManagementPerformanceReport,
  UnitStatus,
  BystanderReport,
} from "./types";

import {
  playEmergencySiren,
  stopEmergencySiren,
  playSuccessChime,
} from "./utils/audio";
import { PhoneCall, X, FileText, ChevronRight } from "lucide-react";

export default function App() {
  // Global View & Theme state (Night Operations mode by default for eye strain reduction)
  const [activeTab, setActiveTab] = useState<string>("sos");
  const [darkMode, setDarkMode] = useState<boolean>(true);
  const [audioMuted, setAudioMuted] = useState<boolean>(false);

  // Sync .dark class on <html>
  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
  }, [darkMode]);

  // Core domain states
  const [telemetry, setTelemetry] =
    useState<VehicleTelemetry>(initialTelemetry);
  const [emergencyContacts] = useState<EmergencyContact[]>(
    initialEmergencyContacts
  );
  const [medicalProfile, setMedicalProfile] = useState<MedicalProfile>(
    initialMedicalProfile
  );
  const [incident, setIncident] = useState<IncidentRecord>(mockDefaultIncident);
  const [hospitals] = useState(nearbyHospitals);
  const [mentors, setMentors] = useState<LocalMentor[]>(initialLocalMentors);
  const [v2vAlerts, setV2VAlerts] = useState<V2VAlert[]>(initialV2VAlerts);

  // Unconfident Driver Escort Requests
  const [escortRequests, setEscortRequests] = useState<EscortRequest[]>([
    {
      id: "esc-101",
      driverName: "Sanjay Menon",
      driverPhone: "+91 94480 33190",
      currentLocation: "Sakleshpur Ghat Entry Mile 12",
      destination: "Bisle Ghat Scenic Point",
      reason: "STEEP_GHAT_UNFAMILIAR",
      status: "IN_PROGRESS",
      requestedAt: "09:05 AM",
      assignedMentor: {
        id: "m2",
        name: "Ananya Deshmukh",
        phone: "+91 97412 88390",
        vehicleType: "Mahindra Thar 4x4 (Winched Rescue)",
        etaMinutes: 4,
      },
    },
  ]);

  // Safe-Trip Session
  const [safeTrip, setSafeTrip] = useState<SafeTripSession>({
    isActive: false,
    origin: "Nelamangala Highway Toll, Bengaluru",
    destination: "Hassan Highway Junction (168 km)",
    startTime: "08:30 AM",
    estimatedArrival: "11:45 AM",
    sharedWith112ERSS: true,
    autoSosTimeoutMinutes: 15,
    lastCheckInTime: "Just now",
    checkInOverdue: false,
  });

  // Modals
  const [bystanderModalOpen, setBystanderModalOpen] = useState(false);
  const [managementReportModalOpen, setManagementReportModalOpen] =
    useState(false);
  const [safeTripModalOpen, setSafeTripModalOpen] = useState(false);
  const [quick112ModalOpen, setQuick112ModalOpen] = useState(false);

  // AI loading indicators
  const [isAiTriageLoading, setIsAiTriageLoading] = useState(false);
  const [isReportLoading, setIsReportLoading] = useState(false);

  // Management Performance Report State
  const [managementReport, setManagementReport] =
    useState<ManagementPerformanceReport>({
      executiveSummary: `Incident #IND-112-9041 response completed with exceptional inter-agency synchronization. National Highway 48 collision was detected automatically within 800ms of G-force impact sensor trigger (14.8G). Police PCR-14, Ambulance ALS-04, Fire Rescue FT-09, and Local Mentor first responders were dispatched simultaneously with exact GPS coordinates. Zero secondary collisions occurred due to active V2V hazard beaconing.`,
      goldenHourCompliance: "MET",
      averageResponseTimeMinutes: 7.2,
      departmentRatings: {
        police: {
          rating: 5,
          efficiencyNotes:
            "Traffic diverted to leftmost lane in 5.8 mins; secured 2km clear corridor for ambulance.",
        },
        medical: {
          rating: 5,
          efficiencyNotes:
            "ALS paramedic stabilized vitals and transferred patient to Victoria Trauma ICU in 28 mins total.",
        },
        fire: {
          rating: 4.8,
          efficiencyNotes:
            "Hydraulic spreader sheared A-pillar; driver extricated with zero spinal torsion.",
        },
        localMentors: {
          rating: 5,
          efficiencyNotes:
            "Motorcycle mentor arrived in 3.2 mins; maintained clear airway and applied pressure dressing.",
        },
      },
      v2vCollisionPreventionImpact:
        "18 approaching high-speed vehicles received real-time in-dashboard decelerate alerts, avoiding multi-car pileup in morning mist.",
      meshFallbackEfficiency:
        "Sub-GHz LoRa 868MHz multi-hop mesh successfully bridged 3 peer vehicles across cellular blindspot to Gateway Tower #14.",
      keyRecommendations: [
        "Scale Local Mentor volunteer deployment across National Highway accident blackspots.",
        "Integrate automated V2V gateway repeaters at all highway toll plazas.",
        "Maintain 100% Good Samaritan anonymity for bystander callers.",
      ],
      auditVerdict:
        "APPROVED - Exemplary emergency execution meeting 112 ERSS Golden Hour Standard Operating Procedures.",
      generatedAt: "2026-09-20 09:30 IST",
      totalTimeMinutes: 34,
    });

  // Trigger Emergency SOS / Crash Workflow
  const handleTriggerEmergency = (
    source: IncidentRecord["source"],
    telemetryOverride?: Partial<VehicleTelemetry>,
    locationOverride?: Partial<IncidentRecord["location"]>
  ) => {
    const updatedTelemetry = {
      ...telemetry,
      speedKmh: telemetryOverride?.speedKmh ?? 84,
      gForce: telemetryOverride?.gForce ?? 14.8,
      rolloverAngleDeg: telemetryOverride?.rolloverAngleDeg ?? 24.0,
      airbagDeployed: telemetryOverride?.airbagDeployed ?? true,
      lastTelemetryPing: "Just now",
    };
    const location = { ...incident.location, ...locationOverride };

    setTelemetry(updatedTelemetry);

    const notifications = emergencyContacts.map((c) => ({
      contactName: `${c.name} (${c.relationship})`,
      phone: c.phone,
      status: "CALL_DIALED" as const,
      timestamp: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      }),
      coordinatesSent: `${location.lat}° N, ${location.lng}° E (${location.highwayMarker})`,
    }));

    const updatedUnits = incident.departmentUnits.map((u) => ({
      ...u,
      status: "ON_SCENE" as UnitStatus,
      arrivedAt: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    }));

    setIncident((prev) => ({
      ...prev,
      status: "ACTIVE",
      severity: "CRITICAL_CODE_RED",
      source: source,
      location,
      telemetrySnapshot: updatedTelemetry,
      contactNotificationsSent: notifications,
      departmentUnits: updatedUnits,
    }));

    setV2VAlerts((prev) => [
      {
        id: `v2v-${Date.now()}`,
        timestamp: "Just now",
        type: "CRASH_AHEAD",
        sourceVehicle: "KA-05-MN-9921 (Your Vehicle)",
        distanceMeters: 200,
        speedRecommendationKmh: 30,
        lane: "Right Lane (Crash Blockage)",
        message: "EMERGENCY: Immediate vehicle crash ahead. Slow down to 30 km/h.",
        hopRelayCount: 1,
      },
      ...prev,
    ]);

    requestAiTriage(updatedTelemetry);
  };

  // ESP32 feed: poll the server; a device crash runs the SOS flow, a device reset ends it.
  const triggerRef = useRef(handleTriggerEmergency);
  triggerRef.current = handleTriggerEmergency;
  const audioMutedRef = useRef(audioMuted);
  audioMutedRef.current = audioMuted;

  useEffect(() => {
    let lastSeenId: number | null = null; // null = first poll: skip crashes from before the page opened
    let stopped = false;

    const poll = async () => {
      try {
        const res = await fetch(`/api/device/events?after=${lastSeenId ?? 0}`);
        if (!res.ok) return;
        const data: {
          latestId: number;
          events: Array<{
            id: number;
            deviceId: string;
            type: "crash" | "reset";
            gForce: number;
            speedKmh: number;
            rolloverAngleDeg: number;
            airbagDeployed: boolean;
            lat?: number;
            lng?: number;
          }>;
        } = await res.json();
        if (stopped) return;
        if (lastSeenId === null) {
          lastSeenId = data.latestId;
          return;
        }
        const latest = data.events[data.events.length - 1];
        lastSeenId = data.latestId;
        if (!latest) return;
        if (latest.type === "reset") {
          // Reset from the board (or another open dashboard): end locally, don't send it back.
          stopEmergencySiren();
          setIncident((prev) => ({ ...prev, status: "CONTAINED" }));
          return;
        }

        const location =
          latest.lat !== undefined && latest.lng !== undefined
            ? {
                lat: latest.lat,
                lng: latest.lng,
                addressText: `Live GPS from device ${latest.deviceId}`,
                highwayMarker: `Device ${latest.deviceId}`,
              }
            : undefined;
        if (!audioMutedRef.current) playEmergencySiren(Infinity); // like the ESP32 buzzer: until reset
        setActiveTab("sos");
        triggerRef.current(
          "AUTOMATIC_CRASH_SENSOR",
          {
            gForce: latest.gForce,
            speedKmh: latest.speedKmh,
            rolloverAngleDeg: latest.rolloverAngleDeg,
            airbagDeployed: latest.airbagDeployed,
          },
          location
        );
      } catch {
        // Network blip: try again on the next tick.
      }
    };

    poll();
    const timer = setInterval(poll, 3000);
    return () => {
      stopped = true;
      clearInterval(timer);
    };
  }, []);

  // Muting silences a siren that is already sounding.
  useEffect(() => {
    if (audioMuted) stopEmergencySiren();
  }, [audioMuted]);

  // Cancel / Reset Emergency
  const handleCancelEmergency = () => {
    stopEmergencySiren();
    if (!audioMuted) playSuccessChime();
    setIncident((prev) => ({
      ...prev,
      status: "CONTAINED",
    }));
    // Tell the ESP32 (and other open dashboards) to stop too.
    fetch("/api/incident/reset", { method: "POST" }).catch(() => {});
  };

  // Request AI Clinical Triage via Server API (with automatic fallback)
  const requestAiTriage = async (customTelemetry?: VehicleTelemetry) => {
    setIsAiTriageLoading(true);
    try {
      const res = await fetch("/api/ai/triage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          telemetry: customTelemetry || telemetry,
          incidentDetails: {
            id: incident.id,
            casualties: incident.casualtiesCount,
            vehicleModel: incident.vehicleModel,
          },
          medicalProfile: {
            bloodGroup: medicalProfile.bloodGroup,
            allergies: medicalProfile.allergies.join(", "),
            conditions: medicalProfile.chronicConditions.join(", "),
            specialNeeds: medicalProfile.specialAssistance,
          },
        }),
      });

      const data = await res.json();
      if (data?.success && data?.triage) {
        setIncident((prev) => ({
          ...prev,
          aiTriageSummary: data.triage,
        }));
      }
    } catch (err) {
      console.warn("AI Triage fetch fallback", err);
    } finally {
      setIsAiTriageLoading(false);
    }
  };

  // Request Consolidated Management Performance Report via Server API
  const requestManagementReport = async () => {
    setIsReportLoading(true);
    try {
      const res = await fetch("/api/ai/management-report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          incident: {
            id: incident.id,
            type: "National Highway Collision",
            location: incident.location.addressText,
            source: incident.source,
          },
          departments: {
            police: {
              dispatchTime: "09:14:20 AM",
              arrivalTime: "09:20:15 AM",
              clearanceTime: "09:35:00 AM",
              status: "RESOLVED",
            },
            ambulance: {
              dispatchTime: "09:14:22 AM",
              arrivalTime: "09:22:40 AM",
              handoverTime: "09:42:10 AM",
              status: "HOSPITAL_HANDOVER",
            },
            fire: {
              dispatchTime: "09:14:25 AM",
              arrivalTime: "09:21:50 AM",
              extricationTime: "8.5 mins",
              status: "PATIENT_EXTRICATED",
            },
            mentors: {
              arrivalMinutes: 3.2,
              notes: "Airway cleared, pressure dressing applied",
            },
          },
          metrics: {
            v2vAlertsSent: 18,
            loraHops: telemetry.loraMeshHops,
          },
        }),
      });

      const data = await res.json();
      if (data?.success && data?.report) {
        setManagementReport({
          ...data.report,
          generatedAt:
            new Date().toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            }) + " IST",
          totalTimeMinutes: 32,
        });
      }
    } catch (err) {
      console.warn("AI Report fetch fallback", err);
    } finally {
      setIsReportLoading(false);
    }
  };

  // Update Department Unit Status
  const handleUpdateUnitStatus = (
    unitId: string,
    newStatus: UnitStatus,
    note?: string
  ) => {
    setIncident((prev) => {
      const updatedUnits = prev.departmentUnits.map((u) => {
        if (u.id === unitId) {
          return {
            ...u,
            status: newStatus,
            notes: note || u.notes,
            completedAt: [
              "PATIENT_EXTRICATED",
              "HOSPITAL_HANDOVER",
              "RESOLVED",
            ].includes(newStatus)
              ? new Date().toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })
              : u.completedAt,
          };
        }
        return u;
      });

      const allDone = updatedUnits.every((u) =>
        ["PATIENT_EXTRICATED", "HOSPITAL_HANDOVER", "RESOLVED"].includes(
          u.status
        )
      );

      if (allDone) {
        requestManagementReport();
      }

      return {
        ...prev,
        departmentUnits: updatedUnits,
      };
    });
  };

  // Bystander Anonymous Report Submission
  const handleBystanderSubmit = (
    reportData: Omit<
      BystanderReport,
      "id" | "timestamp" | "status" | "anonymousReporterId"
    >
  ) => {
    if (!audioMuted) playEmergencySiren(3);

    setIncident((prev) => ({
      ...prev,
      status: "ACTIVE",
      source: "BYSTANDER_ANONYMOUS",
      location: reportData.location,
      casualtiesCount: reportData.casualtiesCount,
    }));

    const updatedUnits = incident.departmentUnits.map((u) => ({
      ...u,
      status: "DISPATCHED" as UnitStatus,
      notes: `Dispatched to anonymous bystander report: ${reportData.description}`,
    }));

    setIncident((prev) => ({
      ...prev,
      departmentUnits: updatedUnits,
    }));
  };

  // Broadcast Custom V2V Alert
  const handleBroadcastV2V = (
    newAlert: Omit<V2VAlert, "id" | "timestamp">
  ) => {
    setV2VAlerts((prev) => [
      {
        ...newAlert,
        id: `v2v-${Date.now()}`,
        timestamp: "Just now",
      },
      ...prev,
    ]);
  };

  // Register New Local Mentor
  const handleRegisterMentor = (
    mentorData: Omit<
      LocalMentor,
      "id" | "distanceKm" | "rating" | "missionsCompleted" | "activeEscortsCount"
    >
  ) => {
    const newMentor: LocalMentor = {
      ...mentorData,
      id: `m-${Date.now()}`,
      distanceKm: 1.8,
      rating: 5.0,
      missionsCompleted: 0,
      activeEscortsCount: 0,
    };
    setMentors((prev) => [newMentor, ...prev]);
  };

  // Create Escort Request
  const handleCreateEscortRequest = (
    reqData: Omit<EscortRequest, "id" | "status" | "requestedAt">
  ) => {
    const matchedMentor = mentors.find((m) => m.isAvailable) || mentors[0];
    const newReq: EscortRequest = {
      ...reqData,
      id: `esc-${Date.now()}`,
      status: "IN_PROGRESS",
      requestedAt: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
      assignedMentor: {
        id: matchedMentor.id,
        name: matchedMentor.name,
        phone: matchedMentor.phone,
        vehicleType: matchedMentor.vehicleType,
        etaMinutes: 5,
      },
    };

    setEscortRequests((prev) => [newReq, ...prev]);
  };

  const handleUpdateEscortStatus = (
    requestId: string,
    newStatus: EscortRequest["status"]
  ) => {
    setEscortRequests((prev) =>
      prev.map((r) => (r.id === requestId ? { ...r, status: newStatus } : r))
    );
  };

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)] font-sans transition-colors duration-150">
      {/* Top Navigation & Mobile Bottom Tab Bar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        darkMode={darkMode}
        setDarkMode={setDarkMode}
        audioMuted={audioMuted}
        setAudioMuted={setAudioMuted}
        telemetry={telemetry}
        activeIncidentCount={incident.status === "ACTIVE" ? 1 : 0}
        onQuick112Call={() => setQuick112ModalOpen(true)}
        onOpenBystander={() => setBystanderModalOpen(true)}
      />

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-4 py-6 sm:px-6 pb-24 md:pb-10">
        <div key={activeTab} className="animate-tab-enter">
          {activeTab === "sos" && (
            <SosConsole
              darkMode={darkMode}
              audioMuted={audioMuted}
              telemetry={telemetry}
              setTelemetry={setTelemetry}
              emergencyContacts={emergencyContacts}
              medicalProfile={medicalProfile}
              incident={incident}
              onTriggerEmergency={handleTriggerEmergency}
              onCancelEmergency={handleCancelEmergency}
              onOpenSafeTripModal={() => setSafeTripModalOpen(true)}
            />
          )}

          {activeTab === "map" && (
            <TacticalMap
              darkMode={darkMode}
              incident={incident}
              hospitals={hospitals}
              mentors={mentors}
            />
          )}

          {activeTab === "control" && (
            <ControlRoom
              darkMode={darkMode}
              incident={incident}
              onUpdateUnitStatus={handleUpdateUnitStatus}
              onOpenManagementReport={() => setManagementReportModalOpen(true)}
              onRequestAiTriage={() => requestAiTriage()}
              isAiTriageLoading={isAiTriageLoading}
            />
          )}

          {activeTab === "v2v" && (
            <V2VMeshNetwork
              darkMode={darkMode}
              telemetry={telemetry}
              setTelemetry={setTelemetry}
              v2vAlerts={v2vAlerts}
              onBroadcastV2V={handleBroadcastV2V}
            />
          )}

          {activeTab === "mentors" && (
            <LocalMentorNetwork
              darkMode={darkMode}
              mentors={mentors}
              onRegisterMentor={handleRegisterMentor}
              escortRequests={escortRequests}
              onCreateEscortRequest={handleCreateEscortRequest}
              onUpdateEscortStatus={handleUpdateEscortStatus}
            />
          )}

          {activeTab === "medical" && (
            <MedicalVault
              darkMode={darkMode}
              medicalProfile={medicalProfile}
              setMedicalProfile={setMedicalProfile}
            />
          )}

          {activeTab === "management" && (
            <div className="space-y-6">
              <Card>
                <CardHeader
                  icon={<FileText className="w-5 h-5" />}
                  eyebrow="Performance audit"
                  title="Consolidated Management Report"
                  description="Inter-agency Golden Hour tracking, department latency audits, and V2V safety impact."
                  right={
                    <Button
                      id="open-full-management-report-btn"
                      variant="primary"
                      size="md"
                      onClick={() => setManagementReportModalOpen(true)}
                    >
                      <span>Open Executive Dossier</span>
                      <ChevronRight className="w-4 h-4" />
                    </Button>
                  }
                />
              </Card>

              <Card className="space-y-5">
                <CardHeader
                  eyebrow={`Incident #${incident.id}`}
                  title="Executive Summary"
                  right={
                    <Badge variant="success" dot>
                      Compliance: {managementReport.goldenHourCompliance}
                    </Badge>
                  }
                />

                <p className="text-sm text-[var(--text)] leading-relaxed">
                  {managementReport.executiveSummary}
                </p>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 pt-4 border-t border-[var(--border)]">
                  <StatTile
                    label="Avg Response"
                    value={managementReport.averageResponseTimeMinutes}
                    unit="mins"
                    tone="success"
                  />
                  <StatTile
                    label="Police PCR"
                    value="5.0"
                    unit="/ 5"
                    tone="info"
                  />
                  <StatTile
                    label="ALS Ambulance"
                    value="5.0"
                    unit="/ 5"
                    tone="success"
                  />
                  <StatTile
                    label="V2V Alerts"
                    value="18"
                    unit="vehicles"
                    tone="default"
                  />
                </div>
              </Card>
            </div>
          )}
        </div>
      </main>

      {/* Bystander Modal */}
      <BystanderReportModal
        darkMode={darkMode}
        isOpen={bystanderModalOpen}
        onClose={() => setBystanderModalOpen(false)}
        onSubmitReport={handleBystanderSubmit}
      />

      {/* Management Performance Report Modal */}
      <ManagementReportModal
        darkMode={darkMode}
        isOpen={managementReportModalOpen}
        onClose={() => setManagementReportModalOpen(false)}
        report={managementReport}
        incident={incident}
        onRegenerateReport={requestManagementReport}
        isLoading={isReportLoading}
      />

      {/* Safe Trip Modal */}
      <SafeTripModal
        darkMode={darkMode}
        isOpen={safeTripModalOpen}
        onClose={() => setSafeTripModalOpen(false)}
        safeTrip={safeTrip}
        setSafeTrip={setSafeTrip}
      />

      {/* Quick 112 Dial Modal */}
      {quick112ModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setQuick112ModalOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Emergency Helplines"
        >
          <div
            className="w-full max-w-[480px] rounded-t-[24px] sm:rounded-[24px] bg-[var(--surface)] border border-[var(--border)] shadow-2xl p-5 sm:p-6 animate-modal-sheet"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 mb-5">
              <div className="flex items-center gap-3">
                <span className="w-10 h-10 rounded-xl bg-[var(--accent)] text-white flex items-center justify-center font-bold text-sm tabular-nums shrink-0">
                  112
                </span>
                <div>
                  <h3 className="text-base font-semibold text-[var(--text)]">
                    Emergency Helplines
                  </h3>
                  <p className="text-xs text-[var(--muted)]">
                    National ERSS one-number access
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setQuick112ModalOpen(false)}
                aria-label="Close emergency helplines"
                className="w-11 h-11 -mt-1 -mr-1 rounded-xl flex items-center justify-center text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--raised)] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2.5 mb-5">
              <a
                href="tel:112"
                className="min-h-[48px] px-4 py-3 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white font-semibold text-sm flex items-center justify-between transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  <PhoneCall className="w-4 h-4" />
                  <span>All-India Emergency</span>
                </div>
                <span className="font-mono tabular-nums text-base">112</span>
              </a>

              <a
                href="tel:108"
                className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[var(--raised)] hover:border-[var(--border-strong)] border border-[var(--border)] text-[var(--text)] text-sm font-medium flex items-center justify-between transition-colors"
              >
                <span className="flex items-center gap-2.5">
                  <span className="w-2 h-2 rounded-full bg-[var(--success)]" aria-hidden="true" />
                  <span>Ambulance Direct</span>
                </span>
                <span className="font-mono tabular-nums font-semibold text-[var(--success-text)]">
                  108
                </span>
              </a>

              <a
                href="tel:100"
                className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[var(--raised)] hover:border-[var(--border-strong)] border border-[var(--border)] text-[var(--text)] text-sm font-medium flex items-center justify-between transition-colors"
              >
                <span className="flex items-center gap-2.5">
                  <span className="w-2 h-2 rounded-full bg-[var(--info)]" aria-hidden="true" />
                  <span>Police PCR Control</span>
                </span>
                <span className="font-mono tabular-nums font-semibold text-[var(--info-text)]">
                  100
                </span>
              </a>

              <a
                href="tel:101"
                className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[var(--raised)] hover:border-[var(--border-strong)] border border-[var(--border)] text-[var(--text)] text-sm font-medium flex items-center justify-between transition-colors"
              >
                <span className="flex items-center gap-2.5">
                  <span className="w-2 h-2 rounded-full bg-[var(--warning)]" aria-hidden="true" />
                  <span>Fire & Rescue</span>
                </span>
                <span className="font-mono tabular-nums font-semibold text-[var(--warning-text)]">
                  101
                </span>
              </a>

              <a
                href="tel:1033"
                className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[var(--raised)] hover:border-[var(--border-strong)] border border-[var(--border)] text-[var(--text)] text-sm font-medium flex items-center justify-between transition-colors"
              >
                <span className="flex items-center gap-2.5">
                  <span className="w-2 h-2 rounded-full bg-[var(--muted)]" aria-hidden="true" />
                  <span>National Highway Patrol</span>
                </span>
                <span className="font-mono tabular-nums font-semibold text-[var(--text)]">
                  1033
                </span>
              </a>
            </div>

            <Button
              variant="secondary"
              size="md"
              fullWidth
              onClick={() => setQuick112ModalOpen(false)}
            >
              Cancel
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
