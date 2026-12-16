/**
 * Web Audio API synthesizer for emergency sirens, crash countdowns, and V2V alerts.
 * Uses pure procedural synthesis - no external audio files required.
 */

let audioCtx: AudioContext | null = null;
let sirenOscillator: OscillatorNode | null = null;
let sirenGain: GainNode | null = null;
let sirenInterval: any = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === "suspended") {
    audioCtx.resume();
  }
  return audioCtx;
}

// Browsers keep audio silent until the user taps the page once; unlock on that first tap
// so a siren triggered later by the ESP32 (no tap of its own) can actually be heard.
if (typeof window !== "undefined") {
  const unlock = () => getAudioContext();
  window.addEventListener("pointerdown", unlock, { once: true });
  window.addEventListener("keydown", unlock, { once: true });
}

export function playCountdownBeep(frequency = 880, duration = 0.12) {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.type = "sine";
    osc.frequency.setValueAtTime(frequency, ctx.currentTime);
    gain.gain.setValueAtTime(0.15, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + duration);
  } catch (e) {
    console.debug("Audio play error", e);
  }
}

export function playEmergencySiren(durationSeconds = 4) {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    stopEmergencySiren();

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sawtooth";

    gain.gain.setValueAtTime(0.1, ctx.currentTime);
    osc.connect(gain);
    gain.connect(ctx.destination);

    // Modulate pitch between 600Hz and 950Hz
    let up = true;
    let freq = 650;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);

    sirenInterval = setInterval(() => {
      if (!ctx || !osc) return;
      freq = up ? 960 : 620;
      up = !up;
      try {
        osc.frequency.setTargetAtTime(freq, ctx.currentTime, 0.2);
      } catch {
        // ignore if stopped
      }
    }, 450);

    osc.start();
    sirenOscillator = osc;
    sirenGain = gain;

    // Infinity = keep sounding until stopEmergencySiren() (setTimeout would fire at once)
    if (Number.isFinite(durationSeconds)) {
      setTimeout(() => {
        stopEmergencySiren();
      }, durationSeconds * 1000);
    }
  } catch (e) {
    console.debug("Audio play error", e);
  }
}

export function stopEmergencySiren() {
  if (sirenInterval) {
    clearInterval(sirenInterval);
    sirenInterval = null;
  }
  if (sirenOscillator) {
    try {
      sirenOscillator.stop();
      sirenOscillator.disconnect();
    } catch {
      // already stopped
    }
    sirenOscillator = null;
  }
  if (sirenGain) {
    try {
      sirenGain.disconnect();
    } catch {
      // ignored
    }
    sirenGain = null;
  }
}

export function playV2VAlertTone() {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "triangle";
    osc.frequency.setValueAtTime(520, ctx.currentTime);
    osc.frequency.setValueAtTime(780, ctx.currentTime + 0.1);
    osc.frequency.setValueAtTime(1040, ctx.currentTime + 0.2);

    gain.gain.setValueAtTime(0.2, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + 0.35);
  } catch (e) {
    console.debug("Audio play error", e);
  }
}

export function playSuccessChime() {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(587.33, ctx.currentTime); // D5
    osc.frequency.setValueAtTime(880, ctx.currentTime + 0.15); // A5

    gain.gain.setValueAtTime(0.12, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + 0.5);
  } catch (e) {
    console.debug("Audio play error", e);
  }
}
