// shots.js — screenshot presets for the maker's own shots.
// ?shot=cover puts Wren on the cliff with Bram mid-sentence and
// two objects in the inventory; ?shot=interior shows the logbook
// scene; ?shot=lamp shows the lit lamp room. These are the same
// game code rendering the same states a player can reach —
// they only skip the clicking. Real play never needs them.

import { addItem, sayAll } from './state.js';

export function applyShotPreset(state, name) {
  if (name === 'cover') {
    state.scene = 'cliff';
    state.x = 560;
    state.facing = -1;
    addItem(state, 'spyglass');
    addItem(state, 'oilcan');
    state.hasSpyglass = true;
    state.hasOil = true;
    state.metBram = true;
    sayAll(state, [
      ['Captain Bram', 'The lamp’s gone dark and the supply ship is due before dawn! Bring back my spyglass and the lighthouse key is yours.'],
    ]);
    state.statusLine = 'The lamp is dark — the ship is coming.';
    return true;
  }
  if (name === 'interior') {
    state.scene = 'interior';
    state.x = 480;
    state.facing = 1;
    addItem(state, 'key');
    addItem(state, 'matches');
    state.hasKey = true;
    state.hasMatches = true;
    state.doorUnlocked = true;
    sayAll(state, [
      ['Keeper’s Log', '“The lens drinks before it wakes. Oil in the reservoir, a match to the wick, then turn the crank.”'],
    ]);
    state.statusLine = 'Cold stone, warm wood, lamp oil.';
    return true;
  }
  if (name === 'lamp') {
    state.scene = 'lamp';
    state.x = 760;
    state.facing = -1;
    addItem(state, 'oilcan');
    addItem(state, 'matches');
    state.hasOil = true;
    state.hasMatches = true;
    state.doorUnlocked = true;
    state.reservoirFilled = true;
    state.wickLit = true;
    state.beamOn = true;
    state.won = true;
    sayAll(state, [
      ['Wren', 'LIGHT! The beam sweeps out over the sea — the ship will see us!'],
    ]);
    state.statusLine = 'The light is lit. Gull Rock is saved.';
    return true;
  }
  return false;
}
