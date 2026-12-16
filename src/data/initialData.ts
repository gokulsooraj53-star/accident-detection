import { 
  EmergencyContact, 
  MedicalProfile, 
  IncidentRecord, 
  LocalMentor, 
  V2VAlert, 
  HospitalFacility, 
  VehicleTelemetry 
} from "../types";

export const initialMedicalProfile: MedicalProfile = {
  fullName: "Aditya R. Nair",
  age: 32,
  bloodGroup: "O+",
  allergies: ["Penicillin", "NSAIDs (Severe Urticaria)"],
  chronicConditions: ["Mild Bronchial Asthma"],
  currentMedications: ["Budesonide Inhaler 200mcg as needed"],
  organDonor: true,
  insuranceNumber: "HDFC-ERGO-992144-MED",
  insuranceProvider: "National Health Insurance / PM-JAY Linked",
  primaryPhysician: "Dr. Arvind Swaminathan, MD",
  physicianPhone: "+91 98450 12389",
  specialAssistance: "Carries Asthma Inhaler in Glove Compartment. No metal implants.",
  profileVerified: true,
  lastUpdated: "2026-09-15",
  documentsUploaded: [
    { name: "Blood_Group_Card_Certified.pdf", date: "2026-08-10", size: "1.2 MB" },
    { name: "Asthma_Prescription_Current.pdf", date: "2026-09-12", size: "840 KB" },
    { name: "Health_Insurance_Policy.pdf", date: "2026-01-05", size: "2.8 MB" }
  ]
};

export const initialEmergencyContacts: EmergencyContact[] = [
  {
    id: "c1",
    name: "Pooja Nair",
    relationship: "Spouse",
    phone: "+91 98451 90021",
    isPrimary: true,
    autoCall: true,
    autoSms: true
  },
  {
    id: "c2",
    name: "Rajesh Nair",
    relationship: "Brother",
    phone: "+91 98765 43210",
    isPrimary: false,
    autoCall: true,
    autoSms: true
  },
  {
    id: "c3",
    name: "Dr. Arvind Swaminathan",
    relationship: "Family Physician",
    phone: "+91 98450 12389",
    isPrimary: false,
    autoCall: false,
    autoSms: true
  }
];

export const initialTelemetry: VehicleTelemetry = {
  speedKmh: 78,
  gForce: 1.1,
  rolloverAngleDeg: 2.4,
  airbagDeployed: false,
  engineTemperatureC: 88,
  mainBatteryVoltage: 12.6,
  backupBatteryPct: 98,
  cellularSignalBars: 4,
  connectivityMode: "4G_LTE",
  loraMeshHops: 1,
  lastTelemetryPing: "Just now"
};

export const nearbyHospitals: HospitalFacility[] = [
  {
    id: "h1",
    name: "Govt. Central Trauma Center & Victoria Hospital",
    type: "GOVT_TERTIARY_TRAUMA",
    distanceKm: 4.8,
    icuBedsAvailable: 7,
    bloodBankO_NegUnits: 14,
    ctAngioReady: true,
    burnWardReady: true,
    contactNumber: "080-26701122",
    lat: 12.9625,
    lng: 77.5750
  },
  {
    id: "h2",
    name: "Apollo Multispecialty Emergency Care",
    type: "SUPER_SPECIALTY",
    distanceKm: 6.2,
    icuBedsAvailable: 4,
    bloodBankO_NegUnits: 8,
    ctAngioReady: true,
    burnWardReady: false,
    contactNumber: "080-40304050",
    lat: 12.9340,
    lng: 77.6101
  },
  {
    id: "h3",
    name: "St. John's Medical College & Emergency Wing",
    type: "SUPER_SPECIALTY",
    distanceKm: 8.1,
    icuBedsAvailable: 11,
    bloodBankO_NegUnits: 19,
    ctAngioReady: true,
    burnWardReady: true,
    contactNumber: "080-22065000",
    lat: 12.9290,
    lng: 77.6210
  }
];

export const initialLocalMentors: LocalMentor[] = [
  {
    id: "m1",
    name: "Vikram K. Shettigar",
    phone: "+91 98450 77112",
    area: "Nelamangala Highway Junction",
    district: "Bengaluru Rural",
    pincode: "562123",
    distanceKm: 2.1,
    certifiedSkills: ["Red Cross Certified First Aid", "Adult/Pediatric CPR", "Two-Wheeler Rapid Transit"],
    vehicleType: "Bajaj Pulsar 220 (Rapid First Responder Kit)",
    isAvailable: true,
    isVerified: true,
    rating: 4.9,
    missionsCompleted: 28,
    activeEscortsCount: 1
  },
  {
    id: "m2",
    name: "Ananya Deshmukh",
    phone: "+91 97412 88390",
    area: "Ghat Section Mile 18",
    district: "Bengaluru Rural",
    pincode: "562123",
    distanceKm: 3.4,
    certifiedSkills: ["Certified Paramedic Volunteer", "Haemorrhage Tourniquet Control", "Local Terrain Escort"],
    vehicleType: "Mahindra Thar 4x4 (Winched Rescue)",
    isAvailable: true,
    isVerified: true,
    rating: 5.0,
    missionsCompleted: 42,
    activeEscortsCount: 0
  },
  {
    id: "m3",
    name: "Rameshwar Rao",
    phone: "+91 94481 66201",
    area: "Toll Plaza Approach",
    district: "Bengaluru Rural",
    pincode: "562123",
    distanceKm: 4.9,
    certifiedSkills: ["Automotive Mechanical Recovery", "Traffic Safety Baton", "Night Escort Guide"],
    vehicleType: "Force Trax Cruiser",
    isAvailable: true,
    isVerified: true,
    rating: 4.8,
    missionsCompleted: 19,
    activeEscortsCount: 0
  }
];

export const initialV2VAlerts: V2VAlert[] = [
  {
    id: "v-101",
    timestamp: "2 mins ago",
    type: "CRASH_AHEAD",
    sourceVehicle: "KA-04-ME-4820 (Sensored SUV)",
    distanceMeters: 450,
    speedRecommendationKmh: 35,
    lane: "Right Lane (Fast Track)",
    message: "CAUTION: Heavy impact detected 450m ahead. Reduce speed immediately.",
    hopRelayCount: 2
  },
  {
    id: "v-102",
    timestamp: "6 mins ago",
    type: "EMERGENCY_CORRIDOR_YIELD",
    sourceVehicle: "KA-01-G-1120 (ALS Ambulance 04)",
    distanceMeters: 900,
    speedRecommendationKmh: 45,
    lane: "All Lanes",
    message: "ALS-04 approaching rapidly with siren. Please move safely to left shoulder.",
    hopRelayCount: 3
  },
  {
    id: "v-103",
    timestamp: "18 mins ago",
    type: "SLIPPERY_BLACK_ICE",
    sourceVehicle: "KA-51-B-3319 (Commercial Hauler)",
    distanceMeters: 1400,
    speedRecommendationKmh: 40,
    lane: "Ghat Sharp Hairpin Curve #4",
    message: "Diesel spillage detected on curve. ABS brake intervention triggered.",
    hopRelayCount: 4
  }
];

export const mockDefaultIncident: IncidentRecord = {
  id: "IND-112-9041",
  timestamp: new Date(Date.now() - 8 * 60000).toISOString(),
  source: "AUTOMATIC_CRASH_SENSOR",
  severity: "CRITICAL_CODE_RED",
  status: "ACTIVE",
  location: {
    lat: 12.9716,
    lng: 77.5946,
    addressText: "National Highway 48, Elevated Expressway, Pillar 142.4",
    highwayMarker: "NH-48 Km 142.4 Southbound",
    district: "Bengaluru City / Western Corridor",
    state: "Karnataka",
    pincode: "560001"
  },
  vehiclePlate: "KA-05-MN-9921",
  vehicleModel: "Hyundai Creta SX (O) Turbo",
  casualtiesCount: 2,
  trappedOccupants: true,
  fireHazard: false,
  telemetrySnapshot: {
    speedKmh: 82,
    gForce: 14.8,
    rolloverAngleDeg: 18.2,
    airbagDeployed: true,
    engineTemperatureC: 104,
    mainBatteryVoltage: 11.2,
    backupBatteryPct: 96,
    cellularSignalBars: 2,
    connectivityMode: "LORA_MESH_FALLBACK",
    loraMeshHops: 3,
    lastTelemetryPing: "Just now"
  },
  aiTriageSummary: {
    triageLevel: "CODE_RED",
    priorityScore: 94,
    injuryRiskProfile: [
      "High G-force Deceleration Impact (14.8G)",
      "High Probability Cervical Spine Whiplash",
      "Driver Leg Trap Under Crushed Steering Column",
      "Trauma Airbag Facial Contusion"
    ],
    recommendedEquipment: [
      "ALS Ambulance with Ventilator & Defibrillator",
      "Fire Rescue Tender with Hydraulic Cutters (Jaws of Life)",
      "Police PCR for Highway Fast-Lane Cordination"
    ],
    firstResponderAdvice: "Do not move patients without cervical stabilization. Keep engine turned OFF. Keep crowd clear of leaking fluids.",
    hospitalPrep: "Victoria Hospital Trauma Bay 1 on Code Red alert. 4 units O+ blood cross-matching primed.",
    goldenHourUrgency: "EXTREME (Target On-Scene < 9 Minutes)"
  },
  contactNotificationsSent: [
    {
      contactName: "Pooja Nair (Spouse)",
      phone: "+91 98451 90021",
      status: "CALL_DIALED",
      timestamp: "09:14:12 AM",
      coordinatesSent: "12.9716° N, 77.5946° E (NH-48 Km 142.4)"
    },
    {
      contactName: "Rajesh Nair (Brother)",
      phone: "+91 98765 43210",
      status: "SMS_DELIVERED",
      timestamp: "09:14:15 AM",
      coordinatesSent: "12.9716° N, 77.5946° E (NH-48 Km 142.4)"
    },
    {
      contactName: "Dr. Arvind Swaminathan",
      phone: "+91 98450 12389",
      status: "SMS_DELIVERED",
      timestamp: "09:14:18 AM",
      coordinatesSent: "12.9716° N, 77.5946° E"
    }
  ],
  departmentUnits: [
    {
      id: "u-pol-1",
      department: "police",
      unitCode: "PCR-112-PATROL-14",
      responderName: "Sub-Inspector M. Kulkarni",
      vehicleType: "Toyota Innova PCR Interceptor",
      status: "ON_SCENE",
      etaMinutes: 0,
      dispatchedAt: "09:14:20 AM",
      arrivedAt: "09:20:15 AM",
      currentCoordinates: { lat: 12.9718, lng: 77.5948 },
      notes: "Traffic diverted to leftmost lane. Flares deployed. Crash perimeter secured.",
      specialEquipment: ["Traffic Cones", "Breathalyzer", "Highway Flares"]
    },
    {
      id: "u-med-1",
      department: "medical",
      unitCode: "ALS-AMBULANCE-04",
      responderName: "Paramedic S. Roy (EMT-P)",
      vehicleType: "Force Traveller ALS ICU Unit",
      status: "ON_SCENE",
      etaMinutes: 0,
      dispatchedAt: "09:14:22 AM",
      arrivedAt: "09:22:40 AM",
      currentCoordinates: { lat: 12.9715, lng: 77.5944 },
      notes: "IV access secured. Cervical collar applied. Driver conscious, vitals stable (BP 132/84, SpO2 97%).",
      specialEquipment: ["Zoll X-Series Defibrillator", "Hamilton T1 Transport Ventilator", "Vacuum Spine Mattress"]
    },
    {
      id: "u-fir-1",
      department: "fire",
      unitCode: "FIRE-TENDER-FT-09",
      responderName: "Station Officer K. Patil",
      vehicleType: "Rosenbauer Hydraulic Extrication Tender",
      status: "PATIENT_EXTRICATED",
      etaMinutes: 0,
      dispatchedAt: "09:14:25 AM",
      arrivedAt: "09:21:50 AM",
      completedAt: "09:27:10 AM",
      currentCoordinates: { lat: 12.9720, lng: 77.5942 },
      notes: "Hydraulic spreader deployed. Driver door A-pillar sheared. Occupant safely disentangled with zero spinal torsion.",
      specialEquipment: ["Holmatro Hydraulic Cutters", "Foam Nozzle Unit", "High-Pressure Air Bags"]
    },
    {
      id: "u-men-1",
      department: "mentors",
      unitCode: "MENTOR-FIRST-RESP-12",
      responderName: "Vikram K. Shettigar (Volunteer ID #4490)",
      vehicleType: "Motorcycle First Aid Responder",
      status: "ON_SCENE",
      etaMinutes: 0,
      dispatchedAt: "09:14:16 AM",
      arrivedAt: "09:17:30 AM",
      currentCoordinates: { lat: 12.9716, lng: 77.5946 },
      notes: "Arrived within 3.2 mins on scene. Cleared passenger airway, stopped bleeding with pressure dressing until ambulance arrived.",
      specialEquipment: ["Red Cross Trauma Trauma Kit", "Tourniquet C-A-T Gen 7", "CPR Mask"]
    }
  ]
};
