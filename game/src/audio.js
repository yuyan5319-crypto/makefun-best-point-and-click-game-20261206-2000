// audio.js — all sound is synthesized with WebAudio, so the
// game ships no audio files and makes no network request. A
// tiny original chime for picking things up, a soft blip for
// clicks, a low thunk for doors, and a warm arpeggio when the
// lamp is lit. Everything is guarded: no AudioContext exists
// until the player's first click, and a missing audio device
// never breaks the game.

let ctx = null;
let muted = false;

export function ensureAudio() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  } catch {
    ctx = null;
  }
  return ctx;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

function tone(freq, start, dur, type = 'sine', gain = 0.12) {
  const ac = ensureAudio();
  if (!ac || muted) return;
  try {
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    g.gain.setValueAtTime(0, ac.currentTime + start);
    g.gain.linearRampToValueAtTime(gain, ac.currentTime + start + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + start + dur);
    osc.connect(g).connect(ac.destination);
    osc.start(ac.currentTime + start);
    osc.stop(ac.currentTime + start + dur + 0.05);
  } catch {
    // Sound is garnish; a failure here must never stop the game.
  }
}

export function playClick() {
  tone(620, 0, 0.07, 'triangle', 0.06);
}

export function playPickup() {
  tone(523.25, 0, 0.12, 'sine', 0.1);
  tone(783.99, 0.08, 0.18, 'sine', 0.1);
}

export function playDoor() {
  tone(110, 0, 0.25, 'triangle', 0.12);
  tone(82.4, 0.05, 0.3, 'sine', 0.1);
}

export function playStep() {
  tone(180, 0, 0.05, 'sine', 0.025);
}

export function playLit() {
  // The lamp arpeggio: C major rising, slow and warm.
  [261.63, 329.63, 392.0, 523.25, 659.25, 783.99].forEach((f, i) => {
    tone(f, i * 0.12, 0.5, 'sine', 0.1);
  });
}

export function playGull() {
  tone(880, 0, 0.12, 'sawtooth', 0.03);
  tone(1174.66, 0.1, 0.16, 'sawtooth', 0.025);
}
