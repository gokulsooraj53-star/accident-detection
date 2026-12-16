import React, { useState } from "react";
import {
  Users,
  MapPin,
  CheckCircle2,
  Shield,
  Send,
  X,
} from "lucide-react";
import { BystanderReport } from "../types";
import { Badge, Button } from "./ui";

interface BystanderReportModalProps {
  darkMode: boolean;
  isOpen: boolean;
  onClose: () => void;
  onSubmitReport: (
    report: Omit<
      BystanderReport,
      "id" | "timestamp" | "status" | "anonymousReporterId"
    >
  ) => void;
}

export const BystanderReportModal: React.FC<BystanderReportModalProps> = ({
  isOpen,
  onClose,
  onSubmitReport,
}) => {
  const [address, setAddress] = useState(
    "NH-48 Highway, Mile Marker 142.4 Southbound"
  );
  const [lat, setLat] = useState(12.9716);
  const [lng, setLng] = useState(77.5946);
  const [casualties, setCasualties] = useState(2);
  const [vehiclesInvolved, setVehiclesInvolved] = useState<string[]>([
    "Car / SUV",
    "Two-Wheeler",
  ]);
  const [apparentSeverity, setApparentSeverity] = useState<
    "HIGH" | "MODERATE" | "LOW"
  >("HIGH");
  const [hazards, setHazards] = useState<string[]>([
    "Trapped Driver",
    "Fuel Spill",
  ]);
  const [description, setDescription] = useState(
    "High speed collision between car and bike. Smoke visible from engine. Driver trapped."
  );
  const [isDetectingGps, setIsDetectingGps] = useState(false);
  const [submittedReceiptId, setSubmittedReceiptId] = useState<string | null>(
    null
  );

  if (!isOpen) return null;

  const vehicleOptions = [
    "Car / SUV",
    "Two-Wheeler",
    "Commercial Truck",
    "Passenger Bus",
    "Auto Rickshaw",
    "Pedestrian",
  ];
  const hazardOptions = [
    "Trapped Driver",
    "Fuel Spill",
    "Vehicle Fire / Smoke",
    "Fallen in Ravine",
    "Power Cable Down",
  ];

  const handleToggleVehicle = (v: string) => {
    if (vehiclesInvolved.includes(v)) {
      setVehiclesInvolved(vehiclesInvolved.filter((item) => item !== v));
    } else {
      setVehiclesInvolved([...vehiclesInvolved, v]);
    }
  };

  const handleToggleHazard = (h: string) => {
    if (hazards.includes(h)) {
      setHazards(hazards.filter((item) => item !== h));
    } else {
      setHazards([...hazards, h]);
    }
  };

  const handleFetchCurrentGps = () => {
    if (!navigator.geolocation) return;
    setIsDetectingGps(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLat(pos.coords.latitude);
        setLng(pos.coords.longitude);
        setIsDetectingGps(false);
      },
      (err) => {
        console.warn("GPS error", err);
        setIsDetectingGps(false);
      },
      { timeout: 6000 }
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const mockId = `BYST-112-${Math.floor(1000 + Math.random() * 9000)}`;

    onSubmitReport({
      location: {
        lat,
        lng,
        addressText: address,
        district: "Bengaluru Rural",
        state: "Karnataka",
        pincode: "562123",
        highwayMarker: "NH-48 Km 142.4",
      },
      casualtiesCount: casualties,
      vehiclesInvolved,
      apparentSeverity,
      description: `${description} [Hazards: ${hazards.join(", ")}]`,
      hasAudioNote: false,
    });

    setSubmittedReceiptId(mockId);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 overflow-y-auto"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Anonymous Bystander Crash Report"
    >
      <div
        className="w-full max-w-[480px] rounded-t-[24px] sm:rounded-[24px] bg-[var(--surface)] border border-[var(--border)] shadow-2xl p-5 sm:p-6 max-h-[92vh] overflow-y-auto animate-modal-sheet"
        onClick={(e) => e.stopPropagation()}
      >
        {submittedReceiptId ? (
          <div className="text-center py-4 space-y-5">
            <div className="w-14 h-14 rounded-full bg-[var(--success-soft)] text-[var(--success)] mx-auto flex items-center justify-center">
              <CheckCircle2 className="w-7 h-7" />
            </div>

            <div className="space-y-2">
              <h3 className="text-xl font-semibold text-[var(--text)]">
                Report Transmitted to 112
              </h3>
              <p className="text-[13px] text-[var(--muted)] leading-relaxed">
                Your anonymous report was routed directly to the nearest Police PCR and ALS Ambulance units with exact coordinates.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-[var(--raised)] border border-[var(--border)] text-[13px] text-left space-y-1.5 text-[var(--text)]">
              <p>
                <span className="text-[var(--muted)]">Dispatch Ref: </span>
                <strong className="font-mono tabular-nums">#{submittedReceiptId}</strong>
              </p>
              <p>
                <span className="text-[var(--muted)]">Status: </span>
                <strong>Emergency Units Mobilized</strong>
              </p>
              <p className="text-[var(--success-text)]">
                Good Samaritan Law: Full anonymity & legal protection active.
              </p>
            </div>

            <Button
              id="close-bystander-modal-btn"
              variant="danger"
              size="md"
              fullWidth
              onClick={() => {
                setSubmittedReceiptId(null);
                onClose();
              }}
            >
              Return to Dashboard
            </Button>
          </div>
        ) : (
          <div>
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-3 mb-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-[var(--warning-soft)] text-[var(--warning-text)] border border-[var(--warning-border)] flex items-center justify-center shrink-0">
                  <Users className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-base font-semibold text-[var(--text)]">
                      Anonymous Bystander Report
                    </h3>
                    <Badge variant="neutral">No login</Badge>
                  </div>
                  <p className="text-xs text-[var(--muted)] mt-0.5">
                    Direct dispatch alert to Police, Fire, Ambulance & Mentors
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="w-11 h-11 -mt-1 -mr-1 rounded-xl flex items-center justify-center text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--raised)] cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Good Samaritan Notice */}
            <div className="mb-5 p-3.5 rounded-xl bg-[var(--success-soft)] border border-[var(--success-border)] text-[var(--success-text)] text-xs flex items-start gap-2.5 leading-relaxed">
              <Shield className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                Protected by Good Samaritan Law: No registration, identity verification, or follow-up questioning required.
              </span>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* GPS & Location */}
              <div>
                <label
                  htmlFor="bystander-address"
                  className="block text-[13px] font-medium text-[var(--text)] mb-1.5"
                >
                  Accident location
                </label>
                <div className="flex gap-2">
                  <input
                    id="bystander-address"
                    type="text"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="resq-input flex-1 px-3.5 py-2.5"
                  />
                  <Button
                    type="button"
                    variant="secondary"
                    size="md"
                    onClick={handleFetchCurrentGps}
                  >
                    <MapPin className="w-4 h-4 text-[var(--accent)]" />
                    <span>{isDetectingGps ? "Locating…" : "GPS"}</span>
                  </Button>
                </div>
                <span className="text-xs font-mono tabular-nums text-[var(--muted)] mt-1.5 block">
                  {lat.toFixed(4)}° N, {lng.toFixed(4)}° E
                </span>
              </div>

              {/* Casualties count & Apparent Severity */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <span className="block text-[13px] font-medium text-[var(--text)] mb-1.5">
                    Injured / casualties
                  </span>
                  <div className="grid grid-cols-4 gap-1.5">
                    {[1, 2, 3, "4+"].map((num) => {
                      const active =
                        (num === "4+" && casualties >= 4) || casualties === num;
                      return (
                        <button
                          key={String(num)}
                          type="button"
                          onClick={() =>
                            setCasualties(typeof num === "number" ? num : 4)
                          }
                          className={`min-h-[44px] rounded-xl border text-sm font-semibold tabular-nums transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-ring)] ${
                            active
                              ? "bg-[var(--accent)] text-white border-[var(--accent)]"
                              : "bg-[var(--raised)] border-[var(--border)] text-[var(--text)]"
                          }`}
                        >
                          {num}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="bystander-severity"
                    className="block text-[13px] font-medium text-[var(--text)] mb-1.5"
                  >
                    Apparent severity
                  </label>
                  <select
                    id="bystander-severity"
                    value={apparentSeverity}
                    onChange={(e) => setApparentSeverity(e.target.value as any)}
                    className="resq-input w-full px-3.5 py-2.5 font-medium"
                  >
                    <option value="HIGH">High / Critical (Trapped)</option>
                    <option value="MODERATE">Moderate (Injured)</option>
                    <option value="LOW">Low (Minor / No bleed)</option>
                  </select>
                </div>
              </div>

              {/* Vehicles Involved */}
              <div>
                <span className="block text-[13px] font-medium text-[var(--text)] mb-2">
                  Vehicles involved
                </span>
                <div className="flex flex-wrap gap-2">
                  {vehicleOptions.map((v) => {
                    const active = vehiclesInvolved.includes(v);
                    return (
                      <button
                        key={v}
                        type="button"
                        onClick={() => handleToggleVehicle(v)}
                        className={`min-h-[36px] px-3 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-ring)] ${
                          active
                            ? "bg-[var(--warning-soft)] text-[var(--warning-text)] border-[var(--warning-border)]"
                            : "bg-[var(--raised)] border-[var(--border)] text-[var(--muted)]"
                        }`}
                      >
                        {v}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Immediate Hazards */}
              <div>
                <span className="block text-[13px] font-medium text-[var(--text)] mb-2">
                  Visible hazards
                </span>
                <div className="flex flex-wrap gap-2">
                  {hazardOptions.map((h) => {
                    const active = hazards.includes(h);
                    return (
                      <button
                        key={h}
                        type="button"
                        onClick={() => handleToggleHazard(h)}
                        className={`min-h-[36px] px-3 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-ring)] ${
                          active
                            ? "bg-[var(--accent-soft)] text-[var(--accent)] border-[var(--accent-border)]"
                            : "bg-[var(--raised)] border-[var(--border)] text-[var(--muted)]"
                        }`}
                      >
                        {h}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Quick Description */}
              <div>
                <label
                  htmlFor="bystander-notes"
                  className="block text-[13px] font-medium text-[var(--text)] mb-1.5"
                >
                  Observations / landmark note
                </label>
                <textarea
                  id="bystander-notes"
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Mention any landmark, trapped passengers, or fire hazard..."
                  className="resq-input w-full px-3.5 py-2.5 min-h-[76px]"
                />
              </div>

              <div className="pt-1">
                <Button
                  type="submit"
                  id="submit-bystander-report-btn"
                  variant="danger"
                  size="lg"
                  fullWidth
                >
                  <Send className="w-4 h-4" />
                  <span>Transmit Anonymous Report to 112</span>
                </Button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
