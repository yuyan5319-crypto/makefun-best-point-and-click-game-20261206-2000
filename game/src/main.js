// main.js — boot, game loop and input for "The Last Light of
// Gull Rock". Clicks route in this order: a dialogue line open
// means the click advances it; an inventory slot arms an item;
// a hotspot walks Wren over and acts; bare ground walks Wren.
// Hovering a hotspot shows its label and a pointer cursor.
// Nothing here loads over the network: the whole game is local.

import { drawFrame } from './art.js';
import { advanceDialogue, currentLine, freshState } from './state.js';
import { clickSlot, slotAt, STRIP } from './inventory.js';
import { currentScene, hotspotAction, hotspotAt } from './scenes.js';
import { startWalk, stepWalk } from './walk.js';
import { applyShotPreset } from './shots.js';
import {
  ensureAudio, playClick, playDoor, playGull, playLit, playPickup, playStep,
} from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const state = freshState();

let pendingHotspot = null; // hotspot Wren is walking toward

// The lamp arpeggio fires once, the moment the beam comes on.
function noteBeamChange(wasBeam) {
  if (!wasBeam && state.beamOn) playLit();
}

// A screenshot preset (?shot=cover etc.) renders a reachable
// game state for the maker's own screenshots. It never runs in
// normal play, where the URL has no query.
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) {
  const help = document.querySelector('.help');
  if (help) help.style.display = 'none';
  applyShotPreset(state, shot);
  // Freeze the typewriter so the dialogue line is fully visible.
  const line = currentLine(state);
  if (line) state.dialogueShown = line.text.length;
}

function toCanvas(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (canvas.width / rect.width),
    y: (event.clientY - rect.top) * (canvas.height / rect.height),
  };
}

function afterSceneChange() {
  pendingHotspot = null;
}

canvas.addEventListener('pointermove', (event) => {
  const p = toCanvas(event);
  state.mouseX = p.x;
  state.mouseY = p.y;
  const scene = currentScene(state);
  const hotspot = hotspotAt(state, p.x, p.y);
  if (state.dialogue.length > 0) {
    state.hoverLabel = '';
    canvas.style.cursor = 'pointer';
    return;
  }
  if (p.y >= STRIP.y && slotAt(state, p.x, p.y) >= 0) {
    state.hoverLabel = '';
    canvas.style.cursor = 'pointer';
    return;
  }
  if (hotspot) {
    state.hoverLabel = state.selectedItem
      ? `Use ${state.selectedItem} on ${hotspot.label}`
      : hotspot.label;
    canvas.style.cursor = 'pointer';
  } else {
    state.hoverLabel = '';
    canvas.style.cursor = state.selectedItem ? 'crosshair' : 'default';
  }
});

canvas.addEventListener('pointerdown', (event) => {
  ensureAudio();
  const p = toCanvas(event);
  playClick();

  // The win screen: any click starts a fresh game.
  if (state.won && state.dialogue.length === 0) {
    const keep = freshState();
    Object.assign(state, keep);
    return;
  }

  // Dialogue open: the click advances it.
  if (state.dialogue.length > 0) {
    advanceDialogue(state);
    return;
  }

  // Inventory strip: arm or disarm an item.
  if (p.y >= STRIP.y) {
    const slot = slotAt(state, p.x, p.y);
    if (slot >= 0) {
      clickSlot(state, slot);
      playPickup();
    }
    return;
  }

  const scene = currentScene(state);
  const hotspot = hotspotAt(state, p.x, p.y);
  if (hotspot) {
    pendingHotspot = hotspot;
    startWalk(state, hotspot.walkTo);
    // Already standing on it: act at once.
    if (!state.walking) {
      pendingHotspot = null;
      const wasBeam = state.beamOn;
      hotspotAction(state, hotspot);
      noteBeamChange(wasBeam);
      if (hotspot.id === 'door' || hotspot.id === 'stairs') playDoor();
      if (hotspot.id === 'nest') playGull();
    }
    return;
  }

  // Bare ground: just walk there.
  pendingHotspot = null;
  startWalk(state, p.x);
});

// Keyboard: Space/Enter advances dialogue, M mutes, R restarts.
window.addEventListener('keydown', (event) => {
  if (event.key === ' ' || event.key === 'Enter') {
    event.preventDefault();
    if (state.dialogue.length > 0) advanceDialogue(state);
  }
});

let last = performance.now();
let stepAccumulator = 0;

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  state.time += dt;

  // Footstep ticks while walking.
  if (state.walking) {
    stepAccumulator += dt;
    if (stepAccumulator > 0.32) {
      stepAccumulator = 0;
      playStep();
    }
  }

  // Typewriter: reveal the dialogue line over ~1.2s.
  const line = currentLine(state);
  if (line && state.dialogueShown < line.text.length) {
    state.dialogueShown = Math.min(
      line.text.length,
      state.dialogueShown + dt * 55,
    );
  }

  stepWalk(state, dt, () => {
    if (!pendingHotspot) return;
    const hotspot = pendingHotspot;
    pendingHotspot = null;
    const before = state.scene;
    const wasBeam = state.beamOn;
    hotspotAction(state, hotspot);
    noteBeamChange(wasBeam);
    if (hotspot.id === 'door' || hotspot.id === 'stairs') playDoor();
    if (hotspot.id === 'nest') playGull();
    if (state.scene !== before) afterSceneChange();
  });

  drawFrame(ctx, state, currentScene(state));
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
