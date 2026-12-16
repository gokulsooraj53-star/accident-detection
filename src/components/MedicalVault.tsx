import React, { useState } from "react";
import {
  Heart,
  ShieldCheck,
  Upload,
  FileText,
  AlertCircle,
  PhoneCall,
  Plus,
  QrCode,
  CheckCircle2,
  X,
} from "lucide-react";
import { MedicalProfile } from "../types";
import { Card, CardHeader, Badge, Button, StatTile } from "./ui";

interface MedicalVaultProps {
  darkMode: boolean;
  medicalProfile: MedicalProfile;
  setMedicalProfile: React.Dispatch<React.SetStateAction<MedicalProfile>>;
}

export const MedicalVault: React.FC<MedicalVaultProps> = ({
  medicalProfile,
  setMedicalProfile,
}) => {
  const [showQrModal, setShowQrModal] = useState(false);
  const [newAllergy, setNewAllergy] = useState("");
  const [newCondition, setNewCondition] = useState("");
  const [uploadSuccess, setUploadSuccess] = useState(false);

  const handleAddAllergy = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAllergy.trim()) return;
    setMedicalProfile((prev) => ({
      ...prev,
      allergies: [...prev.allergies, newAllergy.trim()],
    }));
    setNewAllergy("");
  };

  const handleRemoveAllergy = (idx: number) => {
    setMedicalProfile((prev) => ({
      ...prev,
      allergies: prev.allergies.filter((_, i) => i !== idx),
    }));
  };

  const handleAddCondition = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCondition.trim()) return;
    setMedicalProfile((prev) => ({
      ...prev,
      chronicConditions: [...prev.chronicConditions, newCondition.trim()],
    }));
    setNewCondition("");
  };

  const handleRemoveCondition = (idx: number) => {
    setMedicalProfile((prev) => ({
      ...prev,
      chronicConditions: prev.chronicConditions.filter((_, i) => i !== idx),
    }));
  };

  const handleSimulateUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const newDoc = {
      name: file.name,
      date: new Date().toISOString().split("T")[0],
      size: `${(file.size / 1024).toFixed(1)} KB`,
    };

    setMedicalProfile((prev) => ({
      ...prev,
      documentsUploaded: [newDoc, ...prev.documentsUploaded],
      lastUpdated: new Date().toISOString().split("T")[0],
    }));

    setUploadSuccess(true);
    setTimeout(() => setUploadSuccess(false), 2500);
  };

  return (
    <div className="space-y-6">
      {/* Verification & Quick Emergency Access Banner */}
      <Card>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-[var(--accent-soft)] text-[var(--accent)] border border-[var(--accent-border)] flex items-center justify-center shrink-0">
              <Heart className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <h2 className="text-lg font-semibold text-[var(--text)]">
                  {medicalProfile.fullName}
                </h2>
                {medicalProfile.profileVerified && (
                  <Badge variant="success" dot>
                    112 ERSS Verified
                  </Badge>
                )}
              </div>
              <p className="text-[13px] text-[var(--muted)] mt-1 tabular-nums">
                Age {medicalProfile.age} · Blood group{" "}
                <strong className="text-[var(--accent)] font-semibold">
                  {medicalProfile.bloodGroup}
                </strong>{" "}
                · Updated{" "}
                <span className="font-mono">{medicalProfile.lastUpdated}</span>
              </p>
            </div>
          </div>

          <Button
            id="view-emergency-qr-btn"
            variant="secondary"
            size="md"
            onClick={() => setShowQrModal(true)}
          >
            <QrCode className="w-4 h-4 text-[var(--success)]" />
            <span>Paramedic QR & ID Card</span>
          </Button>
        </div>
      </Card>

      {/* Main Medical Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Critical Medical Attributes (7 cols) */}
        <Card className="lg:col-span-7 space-y-6">
          <CardHeader
            eyebrow="Clinical summary"
            title="Critical Emergency Profile"
          />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
            <StatTile
              label="Blood Group"
              value={medicalProfile.bloodGroup}
              tone="critical"
            />
            <StatTile
              label="Organ Donor"
              value={medicalProfile.organDonor ? "Pledged" : "No"}
              tone={medicalProfile.organDonor ? "success" : "default"}
            />
            <StatTile
              label="Insurance Policy"
              value={medicalProfile.insuranceNumber.split("-")[0]}
              trend={medicalProfile.insuranceNumber}
            />
          </div>

          {/* Special Assistance Preferences */}
          <div className="p-4 rounded-xl bg-[var(--raised)] border border-[var(--border)]">
            <div className="flex items-center gap-2 mb-1.5">
              <AlertCircle className="w-4 h-4 text-[var(--warning)] shrink-0" />
              <span className="text-[13px] font-semibold text-[var(--text)]">
                Special assistance & rescue directives
              </span>
            </div>
            <p className="text-[13px] text-[var(--muted)] leading-relaxed">
              {medicalProfile.specialAssistance}
            </p>
          </div>

          {/* Known Allergies Management */}
          <div className="pt-4 border-t border-[var(--border)]">
            <label
              htmlFor="new-allergy-input"
              className="block text-[13px] font-medium text-[var(--text)] mb-2.5"
            >
              Known drug & severe allergies
            </label>
            <div className="flex flex-wrap gap-2 mb-3">
              {medicalProfile.allergies.map((allergy, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-[var(--accent-soft)] text-[var(--accent)] border border-[var(--accent-border)]"
                >
                  <span>{allergy}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveAllergy(idx)}
                    aria-label={`Remove ${allergy}`}
                    className="w-5 h-5 rounded-full flex items-center justify-center hover:bg-[var(--accent)] hover:text-white transition-colors cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>

            <form onSubmit={handleAddAllergy} className="flex gap-2">
              <input
                id="new-allergy-input"
                type="text"
                placeholder="Add allergy (e.g. Latex, Sulfa)"
                value={newAllergy}
                onChange={(e) => setNewAllergy(e.target.value)}
                className="resq-input flex-1 px-3.5 py-2.5"
              />
              <Button
                type="submit"
                variant="secondary"
                size="md"
                aria-label="Add allergy"
              >
                <Plus className="w-4 h-4" />
                <span>Add</span>
              </Button>
            </form>
          </div>

          {/* Chronic Conditions Management */}
          <div className="pt-4 border-t border-[var(--border)]">
            <label
              htmlFor="new-condition-input"
              className="block text-[13px] font-medium text-[var(--text)] mb-2.5"
            >
              Pre-existing conditions
            </label>
            <div className="flex flex-wrap gap-2 mb-3">
              {medicalProfile.chronicConditions.map((cond, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-[var(--warning-soft)] text-[var(--warning-text)] border border-[var(--warning-border)]"
                >
                  <span>{cond}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveCondition(idx)}
                    aria-label={`Remove ${cond}`}
                    className="w-5 h-5 rounded-full flex items-center justify-center hover:bg-[var(--warning)] hover:text-white transition-colors cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>

            <form onSubmit={handleAddCondition} className="flex gap-2">
              <input
                id="new-condition-input"
                type="text"
                placeholder="Add condition (e.g. Type 2 Diabetes)"
                value={newCondition}
                onChange={(e) => setNewCondition(e.target.value)}
                className="resq-input flex-1 px-3.5 py-2.5"
              />
              <Button
                type="submit"
                variant="secondary"
                size="md"
                aria-label="Add condition"
              >
                <Plus className="w-4 h-4" />
                <span>Add</span>
              </Button>
            </form>
          </div>
        </Card>

        {/* Right: Medical Document Upload Vault & Doctor Info (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          <Card>
            <CardHeader
              eyebrow="Encrypted records"
              title="Medical Documents"
              description="Accessible to attending 112 paramedics via verified emergency token."
              className="mb-4"
            />

            <label className="block border border-dashed border-[var(--border-strong)] hover:border-[var(--accent)] rounded-xl p-5 text-center cursor-pointer transition-colors bg-[var(--raised)] mb-4">
              <Upload className="w-6 h-6 mx-auto text-[var(--muted)] mb-2" />
              <span className="text-[13px] font-medium text-[var(--text)] block">
                Click or drop medical records
              </span>
              <span className="text-xs text-[var(--muted)] block mt-1">
                PDF, JPG, or PNG · Blood card, prescriptions, insurance
              </span>
              <input
                type="file"
                className="hidden"
                accept=".pdf,.png,.jpg,.jpeg"
                onChange={handleSimulateUpload}
              />
            </label>

            {uploadSuccess && (
              <div className="mb-4 p-3 rounded-xl bg-[var(--success-soft)] border border-[var(--success-border)] text-[var(--success-text)] text-[13px] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Document securely uploaded to 112 Medical Vault.</span>
              </div>
            )}

            <div className="space-y-2.5">
              {medicalProfile.documentsUploaded.map((doc, i) => (
                <div
                  key={i}
                  className="p-3 rounded-xl bg-[var(--raised)] border border-[var(--border)] flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <FileText className="w-4 h-4 text-[var(--accent)] shrink-0" />
                    <span className="text-[13px] font-medium text-[var(--text)] truncate">
                      {doc.name}
                    </span>
                  </div>
                  <span className="text-xs text-[var(--muted)] font-mono tabular-nums whitespace-nowrap">
                    {doc.date} · {doc.size}
                  </span>
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <CardHeader
              eyebrow="Provider details"
              title="Physician & Insurance"
              className="mb-4"
            />

            <div className="space-y-3 text-[13px]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[var(--muted)]">Primary physician</span>
                <span className="font-medium text-[var(--text)] text-right">
                  {medicalProfile.primaryPhysician}
                </span>
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="text-[var(--muted)]">Doctor phone</span>
                <a
                  href={`tel:${medicalProfile.physicianPhone}`}
                  className="font-mono tabular-nums text-[var(--success-text)] hover:underline inline-flex items-center gap-1.5"
                >
                  <PhoneCall className="w-3.5 h-3.5" />
                  <span>{medicalProfile.physicianPhone}</span>
                </a>
              </div>

              <div className="flex items-center justify-between gap-2 pt-3 border-t border-[var(--border)]">
                <span className="text-[var(--muted)]">Policy number</span>
                <span className="font-mono tabular-nums text-[var(--text)]">
                  {medicalProfile.insuranceNumber}
                </span>
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="text-[var(--muted)]">Coverage</span>
                <span className="text-[var(--text)] font-medium text-right">
                  {medicalProfile.insuranceProvider}
                </span>
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* Emergency Paramedic QR & ID Card Modal */}
      {showQrModal && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setShowQrModal(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Paramedic Emergency ID Card"
        >
          <div
            className="w-full max-w-[480px] rounded-t-[24px] sm:rounded-[24px] bg-[var(--surface)] border border-[var(--border)] shadow-2xl p-6 animate-modal-sheet"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <span className="w-9 h-9 rounded-xl bg-[var(--accent)] text-white flex items-center justify-center font-bold text-xs tabular-nums">
                  112
                </span>
                <h3 className="text-base font-semibold text-[var(--text)]">
                  First-Responder Emergency ID
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowQrModal(false)}
                aria-label="Close emergency ID card"
                className="w-11 h-11 rounded-xl flex items-center justify-center text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--raised)] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-white p-4 rounded-2xl my-4 mx-auto w-48 h-48 flex items-center justify-center border border-[#E4E7EC]">
              <QrCode className="w-36 h-36 text-[#0F1218]" />
            </div>

            <p className="text-center text-[13px] text-[var(--muted)] mb-4 leading-relaxed">
              Paramedics scan this on scene to unlock verified blood group, allergies, and emergency contacts.
            </p>

            <div className="p-4 rounded-xl bg-[var(--raised)] border border-[var(--border)] text-[13px] space-y-1.5 text-[var(--text)] mb-5">
              <p>
                <span className="text-[var(--muted)]">Name: </span>
                <strong>{medicalProfile.fullName}</strong>
              </p>
              <p>
                <span className="text-[var(--muted)]">Blood group: </span>
                <strong className="text-[var(--accent)] font-mono">
                  {medicalProfile.bloodGroup}
                </strong>
              </p>
              <p>
                <span className="text-[var(--muted)]">Allergies: </span>
                <span>{medicalProfile.allergies.join(", ")}</span>
              </p>
              <p className="font-mono tabular-nums">
                <span className="font-sans text-[var(--muted)]">Emergency tel: </span>
                +91 98451 90021
              </p>
            </div>

            <Button
              variant="danger"
              size="md"
              fullWidth
              onClick={() => setShowQrModal(false)}
            >
              Close Emergency Card
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};
