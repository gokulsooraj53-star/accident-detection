import React, { useState } from "react";
import {
  HeartHandshake,
  MapPin,
  ShieldCheck,
  PhoneCall,
  Navigation,
  Compass,
  UserPlus,
  Star,
  CheckCircle2,
} from "lucide-react";
import { LocalMentor, EscortRequest } from "../types";
import { Card, CardHeader, Badge, Button } from "./ui";

interface LocalMentorNetworkProps {
  darkMode: boolean;
  mentors: LocalMentor[];
  onRegisterMentor: (
    mentor: Omit<
      LocalMentor,
      "id" | "distanceKm" | "rating" | "missionsCompleted" | "activeEscortsCount"
    >
  ) => void;
  escortRequests: EscortRequest[];
  onCreateEscortRequest: (
    req: Omit<EscortRequest, "id" | "status" | "requestedAt">
  ) => void;
  onUpdateEscortStatus: (
    requestId: string,
    newStatus: EscortRequest["status"]
  ) => void;
}

export const LocalMentorNetwork: React.FC<LocalMentorNetworkProps> = ({
  mentors,
  onRegisterMentor,
  escortRequests,
  onCreateEscortRequest,
  onUpdateEscortStatus,
}) => {
  const [subTab, setSubTab] = useState<"escort" | "directory" | "register">(
    "escort"
  );

  // Escort Request Form State
  const [driverName, setDriverName] = useState("Aditya R. Nair");
  const [driverPhone, setDriverPhone] = useState("+91 98450 99210");
  const [currLoc, setCurrLoc] = useState(
    "Nelamangala Highway Toll Post, NH-48"
  );
  const [destination, setDestination] = useState(
    "Sakleshpur Estate Ghat Road (Mile 24)"
  );
  const [reason, setReason] = useState<EscortRequest["reason"]>(
    "STEEP_GHAT_UNFAMILIAR"
  );

  // Mentor Register Form State
  const [regName, setRegName] = useState("");
  const [regPhone, setRegPhone] = useState("");
  const [regArea, setRegArea] = useState("");
  const [regPincode] = useState("");
  const [regVehicle, setRegVehicle] = useState("Hero Splendor (Two-Wheeler)");
  const [selectedSkills, setSelectedSkills] = useState<string[]>([
    "Red Cross Certified First Aid",
    "Local Terrain Escort Guide",
  ]);
  const [regSuccess, setRegSuccess] = useState(false);

  const availableSkills = [
    "Red Cross Certified First Aid",
    "Adult/Pediatric CPR",
    "Haemorrhage Tourniquet Control",
    "Automotive Recovery & Jumpstart",
    "4x4 Winched Extrication",
    "Two-Wheeler Rapid First Transit",
    "Local Terrain Escort Guide (Ghats/Fog)",
  ];

  const handleToggleSkill = (skill: string) => {
    if (selectedSkills.includes(skill)) {
      setSelectedSkills(selectedSkills.filter((s) => s !== skill));
    } else {
      setSelectedSkills([...selectedSkills, skill]);
    }
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!regName || !regPhone || !regArea) return;

    onRegisterMentor({
      name: regName,
      phone: regPhone,
      area: regArea,
      district: "Bengaluru Rural",
      pincode: regPincode || "562123",
      certifiedSkills: selectedSkills,
      vehicleType: regVehicle,
      isAvailable: true,
      isVerified: true,
    });

    setRegSuccess(true);
    setRegName("");
    setRegPhone("");
    setRegArea("");
    setTimeout(() => {
      setRegSuccess(false);
      setSubTab("directory");
    }, 1800);
  };

  const handleEscortSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onCreateEscortRequest({
      driverName,
      driverPhone,
      currentLocation: currLoc,
      destination,
      reason,
    });
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <Card>
        <CardHeader
          icon={<HeartHandshake className="w-5 h-5" />}
          eyebrow="Community response"
          title="Local Mentor & Guide Network"
          description="Trained volunteers provide first aid before ambulance arrival and route escorts for unfamiliar or hazardous stretches."
          right={
            <div className="flex items-center gap-1 p-1 rounded-xl bg-[var(--raised)] border border-[var(--border)] flex-wrap">
              <button
                id="subtab-escort-btn"
                type="button"
                onClick={() => setSubTab("escort")}
                className={`min-h-[36px] px-3 py-1.5 rounded-[9px] text-[13px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  subTab === "escort"
                    ? "bg-[var(--surface)] text-[var(--text)] shadow-xs"
                    : "text-[var(--muted)] hover:text-[var(--text)]"
                }`}
              >
                Request Escort
              </button>
              <button
                id="subtab-directory-btn"
                type="button"
                onClick={() => setSubTab("directory")}
                className={`min-h-[36px] px-3 py-1.5 rounded-[9px] text-[13px] font-medium transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                  subTab === "directory"
                    ? "bg-[var(--surface)] text-[var(--text)] shadow-xs"
                    : "text-[var(--muted)] hover:text-[var(--text)]"
                }`}
              >
                Directory ({mentors.length})
              </button>
              <button
                id="subtab-register-btn"
                type="button"
                onClick={() => setSubTab("register")}
                className={`min-h-[36px] px-3 py-1.5 rounded-[9px] text-[13px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  subTab === "register"
                    ? "bg-[var(--surface)] text-[var(--text)] shadow-xs"
                    : "text-[var(--muted)] hover:text-[var(--text)]"
                }`}
              >
                Join as Mentor
              </button>
            </div>
          }
        />
      </Card>

      {/* View 1: Unconfident Driver Escort Request */}
      {subTab === "escort" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Request Form (5 cols) */}
          <Card className="lg:col-span-5">
            <CardHeader
              icon={<Navigation className="w-5 h-5" />}
              eyebrow="Route assistance"
              title="Request Community Escort"
              description="Non-emergency travel assistance and terrain guidance"
              className="mb-5"
            />

            <form onSubmit={handleEscortSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="escort-driver-name"
                    className="block text-[13px] font-medium text-[var(--text)] mb-1.5"
                  >
                    Driver name
                  </label>
                  <input
                    id="escort-driver-name"
                    type="text"
                    value={driverName}
                    onChange={(e) => setDriverName(e.target.value)}
                    className="resq-input w-full px-3.5 py-2.5"
                  />
                </div>
                <div>
                  <label
                    htmlFor="escort-driver-phone"
                    className="block text-[13px] font-medium text-[var(--text)] mb-1.5"
                  >
                    Phone number
                  </label>
                  <input
                    id="escort-driver-phone"
                    type="text"
                    value={driverPhone}
                    onChange={(e) => setDriverPhone(e.target.value)}
                    className="resq-input w-full px-3.5 py-2.5 font-mono tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="escort-current-location"
                  className="block text-[13px] font-medium text-[var(--text)] mb-1.5"
                >
                  Current landmark
                </label>
                <input
                  id="escort-current-location"
                  type="text"
                  value={currLoc}
                  onChange={(e) => setCurrLoc(e.target.value)}
                  className="resq-input w-full px-3.5 py-2.5"
                />
              </div>

              <div>
                <label
                  htmlFor="escort-destination"
                  className="block text-[13px] font-medium text-[var(--text)] mb-1.5"
                >
                  Destination
                </label>
                <input
                  id="escort-destination"
                  type="text"
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  className="resq-input w-full px-3.5 py-2.5"
                />
              </div>

              <div>
                <label
                  htmlFor="escort-reason"
                  className="block text-[13px] font-medium text-[var(--text)] mb-1.5"
                >
                  Guidance reason
                </label>
                <select
                  id="escort-reason"
                  value={reason}
                  onChange={(e) => setReason(e.target.value as any)}
                  className="resq-input w-full px-3.5 py-2.5 font-medium"
                >
                  <option value="STEEP_GHAT_UNFAMILIAR">
                    Steep Winding Ghat Section / Hairpins
                  </option>
                  <option value="NIGHT_DRIVING_ANXIETY">
                    Dark Night Driving / Unlit Stretches
                  </option>
                  <option value="HEAVY_FOG_POOR_VISIBILITY">
                    Heavy Fog / Low Visibility Road
                  </option>
                  <option value="REMOTE_FOREST_STRETCH">
                    Remote Forest Reserve Corridor
                  </option>
                </select>
              </div>

              <Button
                type="submit"
                id="submit-escort-req-btn"
                variant="primary"
                size="md"
                fullWidth
              >
                <Compass className="w-4 h-4" />
                <span>Match with Verified Guide</span>
              </Button>
            </form>
          </Card>

          {/* Active Escort Requests & Guide Assignment (7 cols) */}
          <Card className="lg:col-span-7">
            <CardHeader
              eyebrow="Active missions"
              title="Community Guide Escorts"
              right={
                <span className="text-[13px] font-medium font-mono tabular-nums text-[var(--success-text)]">
                  {escortRequests.length} active
                </span>
              }
              className="mb-5"
            />

            <div className="space-y-4">
              {escortRequests.map((req) => (
                <div
                  key={req.id}
                  className="p-4 rounded-xl bg-[var(--raised)] border border-[var(--border)] space-y-3"
                >
                  <div className="flex items-start justify-between gap-3 flex-wrap">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-semibold text-[var(--text)]">
                          {req.driverName}
                        </span>
                        <span className="text-xs text-[var(--muted)]">
                          ·{" "}
                          {req.reason
                            .toLowerCase()
                            .replace(/_/g, " ")
                            .replace(/\b\w/g, (c) => c.toUpperCase())}
                        </span>
                      </div>
                      <p className="text-[13px] text-[var(--muted)] mt-1">
                        {req.currentLocation} → {req.destination}
                      </p>
                    </div>

                    <Badge
                      variant={
                        req.status === "SAFELY_ARRIVED" ? "success" : "info"
                      }
                      dot
                    >
                      {req.status
                        .toLowerCase()
                        .replace(/_/g, " ")
                        .replace(/\b\w/g, (c) => c.toUpperCase())}
                    </Badge>
                  </div>

                  {req.assignedMentor && (
                    <div className="p-3.5 rounded-xl bg-[var(--surface)] border border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-full bg-[var(--success-soft)] text-[var(--success-text)] flex items-center justify-center shrink-0">
                          <CheckCircle2 className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-semibold text-[var(--text)] truncate">
                              {req.assignedMentor.name}
                            </span>
                            <Badge variant="success">Verified guide</Badge>
                          </div>
                          <span className="text-xs text-[var(--muted)] font-mono tabular-nums block mt-0.5 truncate">
                            {req.assignedMentor.vehicleType} · ETA{" "}
                            {req.assignedMentor.etaMinutes} mins
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <a
                          href={`tel:${req.assignedMentor.phone}`}
                          className="min-h-[44px] sm:min-h-[36px] px-3.5 py-1.5 rounded-xl bg-[var(--raised)] hover:border-[var(--border-strong)] border border-[var(--border)] text-[var(--text)] text-[13px] font-medium flex items-center gap-1.5 transition-colors"
                        >
                          <PhoneCall className="w-3.5 h-3.5 text-[var(--success)]" />
                          <span>Call guide</span>
                        </a>

                        {req.status !== "SAFELY_ARRIVED" && (
                          <Button
                            id={`mark-arrived-${req.id}`}
                            variant="primary"
                            size="sm"
                            onClick={() =>
                              onUpdateEscortStatus(req.id, "SAFELY_ARRIVED")
                            }
                          >
                            Mark Arrived
                          </Button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {/* View 2: Verified Mentors Directory */}
      {subTab === "directory" && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {mentors.map((mentor) => (
            <Card key={mentor.id} className="flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <h4 className="text-base font-semibold text-[var(--text)] truncate">
                        {mentor.name}
                      </h4>
                      {mentor.isVerified && (
                        <span title="112 Police Verified Responder">
                          <ShieldCheck className="w-4 h-4 text-[var(--success)] shrink-0" />
                        </span>
                      )}
                    </div>
                    <p className="text-[13px] text-[var(--muted)] flex items-center gap-1.5 mt-0.5">
                      <MapPin className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" />
                      <span className="truncate">
                        {mentor.area} · {mentor.distanceKm} km
                      </span>
                    </p>
                  </div>

                  <Badge
                    variant={mentor.isAvailable ? "success" : "neutral"}
                    dot
                  >
                    {mentor.isAvailable ? "On duty" : "Offline"}
                  </Badge>
                </div>

                <div className="flex items-center gap-2.5 text-[13px] text-[var(--muted)] mb-3 tabular-nums">
                  <span className="inline-flex items-center gap-1 text-[var(--warning-text)] font-semibold">
                    <Star className="w-3.5 h-3.5 fill-[var(--warning)] text-[var(--warning)]" />
                    {mentor.rating.toFixed(1)}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{mentor.missionsCompleted} missions aided</span>
                </div>

                <div className="p-3 rounded-xl bg-[var(--raised)] border border-[var(--border)] text-[13px] text-[var(--text)] mb-4">
                  {mentor.vehicleType}
                </div>

                <div>
                  <span className="text-xs font-medium text-[var(--muted)] block mb-2">
                    Certified capabilities
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {mentor.certifiedSkills.map((skill, i) => (
                      <Badge key={i} variant="neutral">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-[var(--border)] flex items-center justify-between gap-2">
                <span className="text-xs font-mono tabular-nums text-[var(--muted)]">
                  {mentor.phone}
                </span>
                <a
                  href={`tel:${mentor.phone}`}
                  className="min-h-[44px] sm:min-h-[36px] px-3.5 py-1.5 rounded-xl bg-[var(--text)] text-[var(--surface)] hover:opacity-90 font-medium text-[13px] flex items-center gap-1.5 transition-opacity"
                >
                  <PhoneCall className="w-3.5 h-3.5" />
                  <span>Call volunteer</span>
                </a>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* View 3: Mentor Signup / Registration Form */}
      {subTab === "register" && (
        <Card className="max-w-2xl mx-auto">
          <CardHeader
            icon={<UserPlus className="w-5 h-5" />}
            eyebrow="Volunteer enrollment"
            title="Register as an Emergency Local Mentor"
            description="Receive geofenced 112 incident alerts to provide immediate first aid and traffic safety before ambulances arrive."
            className="mb-5"
          />

          {regSuccess && (
            <div className="mb-5 p-3.5 rounded-xl bg-[var(--success-soft)] border border-[var(--success-border)] text-[var(--success-text)] text-[13px] flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>
                Registration approved. You are now enrolled in the 112 Local Mentor Network.
              </span>
            </div>
          )}

          <form onSubmit={handleRegisterSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="mentor-reg-name"
                  className="block text-[13px] font-medium text-[var(--text)] mb-1.5"
                >
                  Full name
                </label>
                <input
                  id="mentor-reg-name"
                  type="text"
                  required
                  placeholder="e.g. Anand Kumar"
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  className="resq-input w-full px-3.5 py-2.5"
                />
              </div>

              <div>
                <label
                  htmlFor="mentor-reg-phone"
                  className="block text-[13px] font-medium text-[var(--text)] mb-1.5"
                >
                  Mobile phone (for 112 alerts)
                </label>
                <input
                  id="mentor-reg-phone"
                  type="tel"
                  required
                  placeholder="+91 98XXX XXXXX"
                  value={regPhone}
                  onChange={(e) => setRegPhone(e.target.value)}
                  className="resq-input w-full px-3.5 py-2.5 font-mono tabular-nums"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="mentor-reg-area"
                  className="block text-[13px] font-medium text-[var(--text)] mb-1.5"
                >
                  Operational area / highway stretch
                </label>
                <input
                  id="mentor-reg-area"
                  type="text"
                  required
                  placeholder="e.g. NH-48 Mile 140 Toll"
                  value={regArea}
                  onChange={(e) => setRegArea(e.target.value)}
                  className="resq-input w-full px-3.5 py-2.5"
                />
              </div>

              <div>
                <label
                  htmlFor="mentor-reg-vehicle"
                  className="block text-[13px] font-medium text-[var(--text)] mb-1.5"
                >
                  Vehicle type & equipment
                </label>
                <input
                  id="mentor-reg-vehicle"
                  type="text"
                  required
                  placeholder="e.g. Motorcycle with First Aid Box"
                  value={regVehicle}
                  onChange={(e) => setRegVehicle(e.target.value)}
                  className="resq-input w-full px-3.5 py-2.5"
                />
              </div>
            </div>

            <div>
              <span className="block text-[13px] font-medium text-[var(--text)] mb-2">
                Certified skills & experience
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {availableSkills.map((skill) => {
                  const checked = selectedSkills.includes(skill);
                  return (
                    <label
                      key={skill}
                      className={`min-h-[44px] px-3.5 py-2 rounded-xl border flex items-center gap-2.5 cursor-pointer text-[13px] transition-colors ${
                        checked
                          ? "bg-[var(--accent-soft)] border-[var(--accent-border)] text-[var(--text)] font-medium"
                          : "bg-[var(--raised)] border-[var(--border)] text-[var(--muted)]"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => handleToggleSkill(skill)}
                        className="w-4 h-4 rounded accent-[var(--accent)]"
                      />
                      <span>{skill}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            <Button
              type="submit"
              id="submit-mentor-registration-btn"
              variant="primary"
              size="lg"
              fullWidth
            >
              Submit Volunteer Enrollment
            </Button>
          </form>
        </Card>
      )}
    </div>
  );
};
