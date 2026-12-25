type Cue = "boot" | "tick" | "select" | "page" | "warn";

const DOMAIN_TONE: Record<string, number> = {
  ground: 196,
  air: 392,
  water: 146,
  space: 523,
  humanoids: 261,
};

let context: AudioContext | null = null;
let master: GainNode | null = null;
let ambientNodes: AudioNode[] = [];
let ambientOn = false;

function ctx() {
  if (typeof window === "undefined") return null;
  if (!context) {
    const AudioCtx = window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    context = new AudioCtx();
    master = context.createGain();
    master.gain.value = 0.7;
    master.connect(context.destination);
  }
  return context;
}

export async function unlockSound() {
  const audio = ctx();
  if (!audio) return false;
  if (audio.state === "suspended") await audio.resume();
  return audio.state === "running";
}

export function setSoundMuted(muted: boolean) {
  if (!master || !context) return;
  master.gain.setTargetAtTime(muted ? 0 : 0.7, context.currentTime, 0.04);
  if (muted) stopAmbient();
}

function tone(frequency: number, duration: number, type: OscillatorType, gainValue: number, delay = 0) {
  const audio = ctx();
  if (!audio || !master || audio.state !== "running") return;
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  const now = audio.currentTime + delay;
  osc.type = type;
  osc.frequency.setValueAtTime(frequency, now);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(gainValue, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(master);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playCue(cue: Cue, domain?: string) {
  if (cue === "boot") {
    tone(110, 0.18, "sawtooth", 0.05);
    tone(220, 0.22, "triangle", 0.06, 0.08);
    tone(440, 0.28, "sine", 0.05, 0.18);
    return;
  }
  if (cue === "tick") {
    tone(880, 0.05, "square", 0.025);
    return;
  }
  if (cue === "page") {
    tone(320, 0.08, "triangle", 0.04);
    tone(480, 0.1, "sine", 0.03, 0.05);
    return;
  }
  if (cue === "warn") {
    tone(180, 0.16, "sawtooth", 0.04);
    return;
  }
  const base = DOMAIN_TONE[domain || ""] || 280;
  tone(base, 0.16, "sine", 0.06);
  tone(base * 1.5, 0.2, "triangle", 0.035, 0.06);
}

export function startAmbient(domain = "ground") {
  const audio = ctx();
  if (!audio || !master || audio.state !== "running" || ambientOn) return;
  ambientOn = true;
  const base = DOMAIN_TONE[domain] || 196;
  const filter = audio.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 420;
  const gain = audio.createGain();
  gain.gain.value = 0.028;
  const oscA = audio.createOscillator();
  const oscB = audio.createOscillator();
  oscA.type = "sine";
  oscB.type = "triangle";
  oscA.frequency.value = base / 2;
  oscB.frequency.value = base / 2 + 1.4;
  oscA.connect(filter);
  oscB.connect(filter);
  filter.connect(gain);
  gain.connect(master);
  oscA.start();
  oscB.start();
  ambientNodes = [oscA, oscB, filter, gain];
}

export function stopAmbient() {
  for (const node of ambientNodes) {
    if ("stop" in node && typeof node.stop === "function") {
      try {
        node.stop();
      } catch {
        /* already stopped */
      }
    }
    node.disconnect();
  }
  ambientNodes = [];
  ambientOn = false;
}

export function retuneAmbient(domain: string) {
  if (!ambientOn) return;
  stopAmbient();
  startAmbient(domain);
}
