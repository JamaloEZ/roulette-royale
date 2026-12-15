/**
 * Retro casino sound engine built on the Web Audio API.
 * No audio files — every effect is synthesized from oscillators and noise.
 * The AudioContext is created lazily on the first user gesture.
 */

export type SoundName = 'chip' | 'remove' | 'click' | 'spin' | 'tick' | 'win' | 'lose' | 'bankrupt';

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let muted = false;

function audioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const Ctor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    ctx = new Ctor();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.5;
    master.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

export function setMuted(value: boolean): void {
  muted = value;
  if (master && ctx) {
    master.gain.setTargetAtTime(value ? 0 : 0.5, ctx.currentTime, 0.01);
  }
}

export function isMuted(): boolean {
  return muted;
}

interface ToneOptions {
  freq: number;
  endFreq?: number;
  duration: number;
  type?: OscillatorType;
  gain?: number;
  delay?: number;
}

function tone({ freq, endFreq, duration, type = 'sine', gain = 0.2, delay = 0 }: ToneOptions): void {
  const ac = audioContext();
  if (!ac || !master) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const env = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (endFreq !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(1, endFreq), t0 + duration);
  }
  env.gain.setValueAtTime(0, t0);
  env.gain.linearRampToValueAtTime(gain, t0 + 0.008);
  env.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
  osc.connect(env).connect(master);
  osc.start(t0);
  osc.stop(t0 + duration + 0.05);
}

function noise(duration: number, gain = 0.15, delay = 0, filterFreq = 2000): void {
  const ac = audioContext();
  if (!ac || !master) return;
  const t0 = ac.currentTime + delay;
  const len = Math.max(1, Math.floor(ac.sampleRate * duration));
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = filterFreq;
  filter.Q.value = 0.8;
  const env = ac.createGain();
  env.gain.setValueAtTime(gain, t0);
  env.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
  src.connect(filter).connect(env).connect(master);
  src.start(t0);
}

const sounds: Record<SoundName, () => void> = {
  /** Chip placed on the felt. */
  chip() {
    tone({ freq: 1900, endFreq: 1400, duration: 0.07, type: 'square', gain: 0.12 });
    noise(0.04, 0.08, 0, 3500);
  },
  /** Chip removed / refunded. */
  remove() {
    tone({ freq: 900, endFreq: 500, duration: 0.09, type: 'triangle', gain: 0.14 });
  },
  /** Generic UI click. */
  click() {
    tone({ freq: 700, duration: 0.05, type: 'triangle', gain: 0.12 });
  },
  /** Wheel spin: whoosh + ratchet ticks. */
  spin() {
    noise(1.4, 0.22, 0, 900);
    noise(0.5, 0.12, 0.9, 2400);
    for (let i = 0; i < 9; i++) {
      noise(0.025, 0.1, 0.15 + i * 0.32, 4200);
    }
  },
  /** Ball rattling around the rim — call repeatedly while spinning. */
  tick() {
    noise(0.02, 0.07, 0, 5200);
    tone({ freq: 2400, duration: 0.02, type: 'square', gain: 0.03 });
  },
  /** Winning jingle. */
  win() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((f, i) => {
      tone({ freq: f, duration: 0.22, type: 'triangle', gain: 0.18, delay: i * 0.09 });
      tone({ freq: f * 2, duration: 0.18, type: 'sine', gain: 0.06, delay: i * 0.09 });
    });
    tone({ freq: 1318.5, duration: 0.5, type: 'triangle', gain: 0.16, delay: 0.4 });
  },
  /** Losing tone. */
  lose() {
    tone({ freq: 220, endFreq: 110, duration: 0.55, type: 'sawtooth', gain: 0.12 });
    tone({ freq: 164.8, endFreq: 82.4, duration: 0.6, type: 'triangle', gain: 0.1, delay: 0.08 });
  },
  /** Bankrupt fanfare-down. */
  bankrupt() {
    const seq = [392, 311.1, 261.6, 196];
    seq.forEach((f, i) => {
      tone({ freq: f, duration: 0.3, type: 'triangle', gain: 0.16, delay: i * 0.18 });
    });
  },
};

/** Plays a synthesized sound; silently no-ops when muted or unavailable. */
export function playSound(name: SoundName): void {
  if (muted) return;
  try {
    sounds[name]();
  } catch {
    /* audio must never break gameplay */
  }
}
