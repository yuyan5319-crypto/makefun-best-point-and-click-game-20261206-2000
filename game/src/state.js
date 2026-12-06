// state.js — the single source of truth for a playthrough of
// "The Last Light of Gull Rock". Flags are plain booleans so any
// system (dialogue, hotspots, art) can read them without imports
// going in circles. Nothing here touches the DOM or the canvas.

export const SCENES = {
  CLIFF: 'cliff',
  INTERIOR: 'interior',
  LAMP: 'lamp',
};

export function freshState() {
  return {
    scene: SCENES.CLIFF,
    // Wren's position on the ground line of the current scene.
    x: 640,
    facing: 1, // 1 = right, -1 = left
    walking: false,
    walkTarget: null,

    // Story flags. Bram (the NPC) remembers each of these.
    metBram: false,
    hasSpyglass: false,
    gaveSpyglass: false,
    hasKey: false,
    hasMatches: false,
    hasOil: false,
    readLogbook: false,
    doorUnlocked: false,
    reservoirFilled: false,
    wickLit: false,
    beamOn: false,
    won: false,

    // Inventory is an ordered list of item ids. The strip shows
    // them in this order; two or more are on screen from the
    // first screenshot onwards.
    inventory: [],
    selectedItem: null, // id of the inventory item armed for use

    // Dialogue queue: { speaker, text } entries, shown one at a
    // time in the dialogue box. Empty means no dialogue is open.
    dialogue: [],
    dialogueIndex: 0,
    dialogueShown: 0, // characters of the current line revealed

    // One-line narration shown above the inventory strip.
    statusLine: 'The lamp is dark — the ship is coming.',
    hoverLabel: '',
    message: '', // transient toast, e.g. "Picked up the spyglass."
    messageUntil: 0,
    time: 0, // seconds since the game started (drives animation)
  };
}

// Add an item once; returns true when it was new.
export function addItem(state, id) {
  if (state.inventory.includes(id)) return false;
  state.inventory.push(id);
  return true;
}

export function removeItem(state, id) {
  const at = state.inventory.indexOf(id);
  if (at === -1) return false;
  state.inventory.splice(at, 1);
  if (state.selectedItem === id) state.selectedItem = null;
  return true;
}

export function hasItem(state, id) {
  return state.inventory.includes(id);
}

export function say(state, speaker, text) {
  state.dialogue.push({ speaker, text });
}

export function sayAll(state, lines) {
  for (const [speaker, text] of lines) say(state, speaker, text);
}

// The line currently on screen, or null when no dialogue is open.
export function currentLine(state) {
  if (state.dialogueIndex >= state.dialogue.length) return null;
  return state.dialogue[state.dialogueIndex];
}

// Advance the dialogue: finish the typewriter first, then next line.
export function advanceDialogue(state) {
  const line = currentLine(state);
  if (!line) return false;
  if (state.dialogueShown < line.text.length) {
    state.dialogueShown = line.text.length;
    return true;
  }
  state.dialogueIndex += 1;
  state.dialogueShown = 0;
  if (state.dialogueIndex >= state.dialogue.length) {
    state.dialogue = [];
    state.dialogueIndex = 0;
  }
  return true;
}

export function toast(state, text, ms = 2600) {
  state.message = text;
  state.messageUntil = state.time * 1000 + ms;
}
