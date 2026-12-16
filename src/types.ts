export type EmergencySeverity = "CRITICAL_CODE_RED" | "URGENT_CODE_YELLOW" | "MINOR_CODE_GREEN";

export type DepartmentType = "police" | "medical" | "fire" | "mentors";

export type UnitStatus = "PENDING" | "DISPATCHED" | "EN_ROUTE" | "ON_SCENE" | "PATIENT_EXTRICATED" | "HOSPITAL_HANDOVER" | "RESOLVED";

export interface VehicleTelemetry {
  speedKmh: number;
  gForce: number;
  rolloverAngleDeg: number;
  airbagDeployed: boolean;
  engineTemperatureC: number;
  mainBatteryVoltage: number;
  backupBatteryPct: number;
  cellularSignalBars: number; // 0-4
  connectivityMode: "4G_LTE" | "5G_NR" | "LORA_MESH_FALLBACK" | "RF_SATELLITE_HYBRID";
  loraMeshHops: number;
  lastTelemetryPing: string;
}

export interface EmergencyContact {
  id: string;
  name: string;
  relationship: string;
  phone: string;
  isPrimary: boolean;
  autoCall: boolean;
  autoSms: boolean;
}

export interface MedicalProfile {
  fullName: string;
  age: number;
  bloodGroup: "O+" | "O-" | "A+" | "A-" | "B+" | "B-" | "AB+" | "AB-";
  allergies: string[];
  chronicConditions: string[];
  currentMedications: string[];
  organDonor: boolean;
  insuranceNumber: string;
  insuranceProvider: string;
  primaryPhysician: string;
  physicianPhone: string;
  specialAssistance: string; // e.g., Wheelchair user, Hearing impairment, Cardiac pacemaker
  profileVerified: boolean;
  lastUpdated: string;
  documentsUploaded: { name: string; date: string; size: string }[];
}

export interface DepartmentUnit {
  id: string;
  department: DepartmentType;
  unitCode: string;
  responderName: string;
  vehicleType: string;
  status: UnitStatus;
  etaMinutes: number;
  dispatchedAt: string;
  arrivedAt?: string;
  completedAt?: string;
  currentCoordinates: { lat: number; lng: number };
  notes: string;
  specialEquipment?: string[];
}

export interface IncidentLocation {
  lat: number;
  lng: number;
  addressText: string;
  highwayMarker?: string;
  district: string;
  state: string;
  pincode: string;
}

export interface IncidentRecord {
  id: string;
  timestamp: string;
  source: "AUTOMATIC_CRASH_SENSOR" | "SOS_MANUAL_BUTTON" | "BYSTANDER_ANONYMOUS" | "V2V_TRIGGER";
  severity: EmergencySeverity;
  status: "ACTIVE" | "CONTAINED" | "RESOLVED";
  location: IncidentLocation;
  telemetrySnapshot?: VehicleTelemetry;
  vehiclePlate: string;
  vehicleModel: string;
  casualtiesCount: number;
  trappedOccupants: boolean;
  fireHazard: boolean;
  aiTriageSummary?: {
    triageLevel: "CODE_RED" | "CODE_YELLOW" | "CODE_GREEN";
    priorityScore: number;
    injuryRiskProfile: string[];
    recommendedEquipment: string[];
    firstResponderAdvice: string;
    hospitalPrep: string;
    goldenHourUrgency: string;
  };
  contactNotificationsSent: {
    contactName: string;
    phone: string;
    status: "CALL_DIALED" | "SMS_DELIVERED" | "ACKNOWLEDGED";
    timestamp: string;
    coordinatesSent: string;
  }[];
  departmentUnits: DepartmentUnit[];
}

export interface LocalMentor {
  id: string;
  name: string;
  phone: string;
  area: string;
  district: string;
  pincode: string;
  distanceKm: number;
  certifiedSkills: string[];
  vehicleType: string;
  isAvailable: boolean;
  isVerified: boolean;
  rating: number;
  missionsCompleted: number;
  activeEscortsCount: number;
}

export interface V2VAlert {
  id: string;
  timestamp: string;
  type: "CRASH_AHEAD" | "EMERGENCY_CORRIDOR_YIELD" | "SLIPPERY_BLACK_ICE" | "SUDDEN_BRAKING_PILEUP_WARNING" | "BLIND_CURVE_HAZARD";
  sourceVehicle: string;
  distanceMeters: number;
  speedRecommendationKmh: number;
  lane: string;
  message: string;
  hopRelayCount: number;
}

export interface BystanderReport {
  id: string;
  timestamp: string;
  anonymousReporterId: string;
  location: IncidentLocation;
  casualtiesCount: number;
  vehiclesInvolved: string[];
  apparentSeverity: "HIGH" | "MODERATE" | "LOW";
  description: string;
  photoUrl?: string;
  hasAudioNote: boolean;
  status: "RECEIVED" | "VERIFIED" | "UNITS_DISPATCHED";
}

export interface EscortRequest {
  id: string;
  driverName: string;
  driverPhone: string;
  currentLocation: string;
  destination: string;
  reason: "NIGHT_DRIVING_ANXIETY" | "STEEP_GHAT_UNFAMILIAR" | "HEAVY_FOG_POOR_VISIBILITY" | "REMOTE_FOREST_STRETCH";
  status: "SEARCHING" | "ACCEPTED" | "IN_PROGRESS" | "SAFELY_ARRIVED";
  requestedAt: string;
  assignedMentor?: {
    id: string;
    name: string;
    phone: string;
    vehicleType: string;
    etaMinutes: number;
  };
}

export interface SafeTripSession {
  isActive: boolean;
  origin: string;
  destination: string;
  startTime: string;
  estimatedArrival: string;
  sharedWith112ERSS: boolean;
  autoSosTimeoutMinutes: number;
  lastCheckInTime: string;
  checkInOverdue: boolean;
}

export interface HospitalFacility {
  id: string;
  name: string;
  type: "GOVT_TERTIARY_TRAUMA" | "SUPER_SPECIALTY" | "DISTRICT_HOSPITAL";
  distanceKm: number;
  icuBedsAvailable: number;
  bloodBankO_NegUnits: number;
  ctAngioReady: boolean;
  burnWardReady: boolean;
  contactNumber: string;
  lat: number;
  lng: number;
}

export interface ManagementPerformanceReport {
  executiveSummary: string;
  goldenHourCompliance: "MET" | "NEAR_MISS" | "BREACHED";
  averageResponseTimeMinutes: number;
  departmentRatings: {
    police: { rating: number; efficiencyNotes: string };
    medical: { rating: number; efficiencyNotes: string };
    fire: { rating: number; efficiencyNotes: string };
    localMentors: { rating: number; efficiencyNotes: string };
  };
  v2vCollisionPreventionImpact: string;
  meshFallbackEfficiency: string;
  keyRecommendations: string[];
  auditVerdict: string;
  generatedAt: string;
  totalTimeMinutes: number;
}
