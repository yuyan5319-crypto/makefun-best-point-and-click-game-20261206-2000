// dialogue.js — every spoken line in the game. Captain Bram is
// the one NPC, and he remembers what Wren has done: each talk
// picks the lines for the story so far, never repeats the intro,
// and nudges the next step. The logbook and the lamp speak as
// the narrator ("Keeper's Log" / "Wren").

import { sayAll } from './state.js';

export function bramLines(state) {
  if (state.beamOn) {
    return [
      ['Captain Bram', 'Look at her shine, Wren! The ship will see us from ten miles out.'],
      ['Captain Bram', 'Your grandmother would be proud. She kept this light forty winters.'],
      ['Wren', 'Then let’s keep it lit. That’s the whole job, isn’t it?'],
    ];
  }
  if (state.gaveSpyglass) {
    return [
      ['Captain Bram', 'The lamp room waits at the top, Wren. Oil first, then a match, then the crank.'],
      ['Captain Bram', 'And mind the wick — she only catches once, so make it count.'],
    ];
  }
  if (state.hasSpyglass) {
    return [
      ['Captain Bram', 'That’s her! That’s my spyglass! The gulls had her all week!'],
      ['Wren', 'She’s a bit pecked, but the lens is sound.'],
      ['Captain Bram', 'You’ve the makings of a keeper, Wren. Take my key — and my matches. The lamp room is yours now.'],
    ];
  }
  if (state.metBram) {
    return [
      ['Captain Bram', 'The gulls took my spyglass to their nest, up on the east rock. No spyglass, no ship-spotting.'],
      ['Captain Bram', 'Fetch it back and I’ll give you the lighthouse key. A keeper helps a keeper.'],
    ];
  }
  return [
    ['Captain Bram', 'Wren! The lamp’s gone dark and the supply ship is due before dawn!'],
    ['Captain Bram', 'I’d climb up myself, but my knee’s older than this lighthouse.'],
    ['Captain Bram', 'The gulls stole my spyglass — it’s in their nest, east rock. Bring it back and the lighthouse key is yours.'],
  ];
}

// Talking to Bram also hands over the key and matches the first
// time Wren returns the spyglass. Returns true when a handover
// happened, so the caller can refresh the inventory strip.
export function talkToBram(state) {
  const lines = bramLines(state);
  sayAll(state, lines);
  state.metBram = true;
  if (state.hasSpyglass && !state.gaveSpyglass) {
    state.gaveSpyglass = true;
    return 'handover';
  }
  return 'talked';
}

export function logbookLines(state) {
  if (state.readLogbook) {
    return [
      ['Keeper’s Log', '“The lens drinks before it wakes. Oil in the reservoir, a match to the wick, then turn the crank.”'],
      ['Wren', 'Oil, match, crank. In that order. Got it.'],
    ];
  }
  return [
    ['Keeper’s Log', '“Night of the dark lamp. The lens drinks before it wakes. Oil in the reservoir, a match to the wick, then turn the crank — never the crank first.”'],
    ['Wren', 'Grandmother’s handwriting. Oil, match, crank. In that order.'],
  ];
}

export function nestLines(state) {
  if (state.hasSpyglass || state.gaveSpyglass) {
    return [['Wren', 'Just gulls and old fish bones now. The nest is empty.']];
  }
  return [
    ['Wren', 'There — something brass, glinting between the twigs. Bram’s spyglass!'],
    ['Wren', 'The gulls scold me, but they let me take it. Keepers look after keepers.'],
  ];
}

export function crateLines(state) {
  if (state.hasOil) {
    return [['Wren', 'Empty crate, stamped “GULL ROCK SUPPLY”. Nothing left but straw.']];
  }
  return [
    ['Wren', 'The supply crate — and there’s a full can of lamp oil inside, still sealed.'],
    ['Wren', 'One can. Exactly enough, if I don’t spill a drop.'],
  ];
}
