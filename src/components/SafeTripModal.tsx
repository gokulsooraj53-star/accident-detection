import React, { useState } from "react";
import {
  Navigation,
  CheckCircle2,
  MapPin,
  Play,
  Square,
  X,
} from "lucide-react";
import { SafeTripSession } from "../types";
import { Badge, Button } from "./ui";

interface SafeTripModalProps {
  darkMode: boolean;
  isOpen: boolean;
  onClose: () => void;
  safeTrip: SafeTripSession;
  setSafeTrip: React.Dispatch<React.SetStateAction<SafeTripSession>>;
}

export const SafeTripModal: React.FC<SafeTripModalProps> = ({
  isOpen,
  onClose,
  safeTrip,
  setSafeTrip,
}) => {
  const [origin, setOrigin] = useState("Nelamangala Highway Toll, Bengaluru");
  const [destination, setDestination] = useState(
    "Hassan Highway Junction (168 km)"
  );
  const [timeoutMin, setTimeoutMin] = useState(15);

  if (!isOpen) return null;

  const handleStartTrip = (e: React.FormEvent) => {
    e.preventDefault();
    setSafeTrip({
      isActive: true,
      origin,
      destination,
      startTime: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
      estimatedArrival: "11:45 AM",
      sharedWith112ERSS: true,
      autoSosTimeoutMinutes: timeoutMin,
      lastCheckInTime: "Just now",
      checkInOverdue: false,
    });
  };

  const handleStopTrip = () => {
    setSafeTrip((prev) => ({
      ...prev,
      isActive: false,
    }));
  };

  const handleCheckIn = () => {
    setSafeTrip((prev) => ({
      ...prev,
      lastCheckInTime: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
      checkInOverdue: false,
    }));
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 overflow-y-auto"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="112 Safe-Trip Live Tracking"
    >
      <div
        className="w-full max-w-[480px] rounded-t-[24px] sm:rounded-[24px] bg-[var(--surface)] border border-[var(--border)] shadow-2xl p-5 sm:p-6 animate-modal-sheet"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 mb-5">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-[var(--info-soft)] text-[var(--info)] border border-[var(--info-border)] flex items-center justify-center shrink-0">
              <Navigation className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-[var(--text)]">
                Safe-Trip Live Tracking
              </h3>
              <p className="text-xs text-[var(--muted)] mt-0.5">
                Automated heartbeat monitor with family & 112 ERSS
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Safe-Trip modal"
            className="w-11 h-11 -mt-1 -mr-1 rounded-xl flex items-center justify-center text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--raised)] cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {safeTrip.isActive ? (
          <div className="space-y-4">
            <div className="p-3.5 rounded-xl bg-[var(--success-soft)] border border-[var(--success-border)] flex items-center justify-between gap-2">
              <Badge variant="success" dot dotPulse>
                Live trip sharing active
              </Badge>
              <span className="font-mono tabular-nums text-xs text-[var(--muted)]">
                Started {safeTrip.startTime}
              </span>
            </div>

            <div className="p-4 rounded-xl bg-[var(--raised)] border border-[var(--border)] space-y-3 text-[13px]">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[var(--accent)] mt-0.5 shrink-0" />
                <div>
                  <span className="text-xs text-[var(--muted)] block">
                    Origin
                  </span>
                  <span className="font-medium text-[var(--text)]">
                    {safeTrip.origin}
                  </span>
                </div>
              </div>
              <div className="flex items-start gap-2.5 border-t border-[var(--border)] pt-3">
                <Navigation className="w-4 h-4 text-[var(--info)] mt-0.5 shrink-0" />
                <div>
                  <span className="text-xs text-[var(--muted)] block">
                    Destination
                  </span>
                  <span className="font-medium text-[var(--text)]">
                    {safeTrip.destination}
                  </span>
                </div>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-[var(--raised)] border border-[var(--border)] text-[13px] flex items-center justify-between">
              <span className="text-[var(--muted)]">Last safe check-in</span>
              <span className="text-[var(--success-text)] font-medium font-mono tabular-nums">
                {safeTrip.lastCheckInTime}
              </span>
            </div>

            <div className="flex items-center gap-3 pt-1">
              <Button
                variant="primary"
                size="md"
                onClick={handleCheckIn}
                className="flex-1"
              >
                <CheckCircle2 className="w-4 h-4 text-[var(--success)]" />
                <span>I'm Safe (Check in)</span>
              </Button>

              <Button variant="secondary" size="md" onClick={handleStopTrip}>
                <Square className="w-3.5 h-3.5 text-[var(--accent)]" />
                <span>End Trip</span>
              </Button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleStartTrip} className="space-y-4">
            <div>
              <label
                htmlFor="safetrip-origin"
                className="block text-[13px] font-medium text-[var(--text)] mb-1.5"
              >
                Starting point
              </label>
              <input
                id="safetrip-origin"
                type="text"
                value={origin}
                onChange={(e) => setOrigin(e.target.value)}
                className="resq-input w-full px-3.5 py-2.5"
              />
            </div>

            <div>
              <label
                htmlFor="safetrip-destination"
                className="block text-[13px] font-medium text-[var(--text)] mb-1.5"
              >
                Destination
              </label>
              <input
                id="safetrip-destination"
                type="text"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                className="resq-input w-full px-3.5 py-2.5"
              />
            </div>

            <div>
              <span className="block text-[13px] font-medium text-[var(--text)] mb-2">
                Check-in interval
              </span>
              <div className="grid grid-cols-3 gap-2">
                {[10, 15, 30].map((mins) => (
                  <button
                    key={mins}
                    type="button"
                    onClick={() => setTimeoutMin(mins)}
                    className={`min-h-[44px] rounded-xl border text-[13px] font-medium tabular-nums transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-ring)] ${
                      timeoutMin === mins
                        ? "bg-[var(--text)] text-[var(--surface)] border-transparent"
                        : "bg-[var(--raised)] border-[var(--border)] text-[var(--muted)]"
                    }`}
                  >
                    Every {mins} min
                  </button>
                ))}
              </div>
              <p className="text-xs text-[var(--muted)] mt-2 leading-relaxed">
                If your vehicle stops unexpectedly for over 10 minutes without check-in, an automated alert notifies your contacts and nearest PCR unit.
              </p>
            </div>

            <Button type="submit" variant="primary" size="lg" fullWidth>
              <Play className="w-4 h-4" />
              <span>Start Monitored Safe Trip</span>
            </Button>
          </form>
        )}
      </div>
    </div>
  );
};
