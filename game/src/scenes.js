// scenes.js — the three rooms of the game and everything in them
// you can click. A hotspot is { id, label, rect, walkTo, look,
// use, itemUse }. `look` talks; `use` acts with empty hands;
// `itemUse(itemId)` acts when an inventory item is armed.
// Handlers get (state) and may say lines, give items, or move
// Wren to another scene. Art reads the same definitions so the
// sparkle markers sit on the real hotspots.

import { addItem, hasItem, removeItem, say, sayAll, toast } from './state.js';
import { bramLines, crateLines, logbookLines, nestLines, talkToBram } from './dialogue.js';

function lockedDoor(state) {
  if (state.doorUnlocked) {
    state.scene = 'interior';
    state.x = 150;
    state.walkTarget = null;
    state.statusLine = 'Cold stone, warm wood, lamp oil.';
    return;
  }
  sayAll(state, [
    ['Wren', 'Locked. The lighthouse door hasn’t opened since grandmother’s last watch.'],
    ['Wren', 'Bram holds the key — but he’ll want his spyglass back first.'],
  ]);
}

export const SCENE_DEFS = {
  cliff: {
    title: 'Gull Rock — the cliff path',
    groundY: 660,
    hotspots: [
      {
        id: 'bram', label: 'Captain Bram', rect: { x: 255, y: 430, w: 110, h: 210 }, walkTo: 400,
        look(state) {
          const result = talkToBram(state);
          if (result === 'handover') {
            removeItem(state, 'spyglass');
            addItem(state, 'key');
            addItem(state, 'matches');
            state.hasKey = true;
            state.hasMatches = true;
            toast(state, 'Bram gives you the Brass Key and Matches.');
            state.statusLine = 'Key and matches in hand. The lighthouse door is next.';
          }
        },
      },
      {
        id: 'nest', label: 'Gull’s nest', rect: { x: 1020, y: 150, w: 130, h: 90 }, walkTo: 1000,
        look(state) {
          sayAll(state, nestLines(state));
          if (!state.hasSpyglass && !state.gaveSpyglass) {
            state.hasSpyglass = true;
            addItem(state, 'spyglass');
            toast(state, 'Picked up the Spyglass.');
            state.statusLine = 'Spyglass recovered. Bram will want this back.';
          }
        },
      },
      {
        id: 'crate', label: 'Supply crate', rect: { x: 120, y: 560, w: 130, h: 80 }, walkTo: 260,
        look(state) {
          sayAll(state, crateLines(state));
          if (!state.hasOil) {
            state.hasOil = true;
            addItem(state, 'oilcan');
            toast(state, 'Picked up the Oil Can.');
            state.statusLine = 'Lamp oil secured. The lamp room needs it.';
          }
        },
      },
      {
        id: 'door', label: 'Lighthouse door', rect: { x: 845, y: 300, w: 120, h: 340 }, walkTo: 850,
        look: lockedDoor,
        use: lockedDoor,
        itemUse(state, item) {
          if (item === 'key') {
            if (state.doorUnlocked) return false;
            state.doorUnlocked = true;
            removeItem(state, 'key');
            sayAll(state, [
              ['Wren', 'The key turns like it remembers the way. The door swings open.'],
              ['Wren', 'Cold stone, warm wood — and somewhere above, the dark lamp.'],
            ]);
            state.statusLine = 'The lighthouse is open. Climb, Wren.';
            return true;
          }
          return false;
        },
      },
      {
        id: 'sea', label: 'The dark sea', rect: { x: 480, y: 560, w: 260, h: 80 }, walkTo: 610,
        look(state) {
          say(state, 'Wren', 'Somewhere out there, the supply ship is steering by a light that isn’t lit. Not for long.');
        },
      },
    ],
  },

  interior: {
    title: 'Inside the lighthouse',
    groundY: 660,
    hotspots: [
      {
        id: 'logbook', label: 'Keeper’s logbook', rect: { x: 300, y: 360, w: 150, h: 120 }, walkTo: 380,
        look(state) {
          sayAll(state, logbookLines(state));
          state.readLogbook = true;
        },
      },
      {
        id: 'drawer', label: 'Workbench drawer', rect: { x: 640, y: 470, w: 140, h: 90 }, walkTo: 710,
        look(state) {
          if (state.readLogbook) {
            say(state, 'Wren', 'Rags, wicks, a spare flint. Grandmother kept everything in its place.');
          } else {
            say(state, 'Wren', 'Rags and spare wicks. The logbook on the stand might say more.');
          }
        },
      },
      {
        id: 'stairs', label: 'Winding stairs', rect: { x: 1010, y: 280, w: 130, h: 360 }, walkTo: 1010,
        look(state) {
          if (!state.doorUnlocked) return;
          state.scene = 'lamp';
          state.x = 1060;
          state.walkTarget = null;
          state.statusLine = 'The lamp room. The great lens waits in the dark.';
        },
        use(state) {
          if (!state.doorUnlocked) return;
          state.scene = 'lamp';
          state.x = 1060;
          state.walkTarget = null;
          state.statusLine = 'The lamp room. The great lens waits in the dark.';
        },
      },
      {
        id: 'window', label: 'Round window', rect: { x: 120, y: 200, w: 130, h: 130 }, walkTo: 200,
        look(state) {
          say(state, 'Wren', 'The sea, black as ink. Somewhere out there, a ship is counting on this light.');
        },
      },
      {
        id: 'exit', label: 'Back outside', rect: { x: 40, y: 480, w: 90, h: 160 }, walkTo: 90,
        look(state) {
          state.scene = 'cliff';
          state.x = 850;
          state.walkTarget = null;
          state.statusLine = 'Back on the cliff path. The sea wind is rising.';
        },
      },
    ],
  },

  lamp: {
    title: 'The lamp room',
    groundY: 660,
    hotspots: [
      {
        id: 'lens', label: 'The great lens', rect: { x: 540, y: 130, w: 200, h: 260 }, walkTo: 640,
        look(state) {
          if (state.beamOn) {
            say(state, 'Wren', 'The lens turns, and the beam sweeps the sea like a slow heartbeat.');
          } else if (state.wickLit) {
            say(state, 'Wren', 'The flame is lit! Now the crank — turn the lens and wake the beam.');
          } else if (state.reservoirFilled) {
            say(state, 'Wren', 'Oil’s in. The wick is dry, though — it needs a match.');
          } else {
            say(state, 'Wren', 'The great lens, cold and dark. Her reservoir is empty.');
          }
        },
      },
      {
        id: 'reservoir', label: 'Oil reservoir', rect: { x: 560, y: 430, w: 160, h: 110 }, walkTo: 640,
        look(state) {
          say(state, 'Wren', state.reservoirFilled
            ? 'Full to the brim. Amber oil, waiting for a spark.'
            : 'Empty. The lens drinks before it wakes — she needs oil first.');
        },
        itemUse(state, item) {
          if (item === 'oilcan' && !state.reservoirFilled) {
            state.reservoirFilled = true;
            removeItem(state, 'oilcan');
            sayAll(state, [
              ['Wren', 'Careful… careful… The reservoir fills, amber and slow.'],
              ['Wren', 'Oil’s in. Now a match to the wick.'],
            ]);
            state.statusLine = 'Reservoir full. Light the wick.';
            return true;
          }
          return false;
        },
      },
      {
        id: 'wick', label: 'The wick', rect: { x: 600, y: 380, w: 80, h: 60 }, walkTo: 640,
        look(state) {
          say(state, 'Wren', state.wickLit
            ? 'Burning steady and gold. Now — the crank.'
            : 'A dry wick, curled like a question. It needs a match, and oil behind it.');
        },
        itemUse(state, item) {
          if (item === 'matches' && state.reservoirFilled && !state.wickLit) {
            state.wickLit = true;
            removeItem(state, 'matches');
            sayAll(state, [
              ['Wren', 'One match. The wick catches — gold, all at once.'],
              ['Wren', 'She’s lit! Now the crank, before the flame can think better of it.'],
            ]);
            state.statusLine = 'The wick burns! Turn the crank.';
            return true;
          }
          if (item === 'matches' && !state.reservoirFilled) {
            say(state, 'Wren', 'No oil yet — a match would only scorch a dry wick. Oil first.');
            return true;
          }
          return false;
        },
      },
      {
        id: 'crank', label: 'Lens crank', rect: { x: 920, y: 470, w: 120, h: 120 }, walkTo: 950,
        look(state) {
          if (state.beamOn) {
            say(state, 'Wren', 'The beam is turning. Gull Rock is awake again.');
            return;
          }
          if (state.wickLit) {
            state.beamOn = true;
            state.won = true;
            sayAll(state, [
              ['Wren', 'The crank turns… the lens catches the flame…'],
              ['Wren', 'LIGHT! The beam sweeps out over the sea — the ship will see us!'],
              ['Captain Bram', 'There she is! Gull Rock is lit again, Wren. You did it.'],
            ]);
            state.statusLine = 'The light is lit. Gull Rock is saved.';
            toast(state, 'The lamp is lit — the ship is safe!');
            return;
          }
          say(state, 'Wren', 'The crank is stiff. Grandmother’s log said: never the crank first — oil, match, then crank.');
        },
        use(state) {
          // Clicking the crank with empty hands is the same as looking at it.
          SCENE_DEFS.lamp.hotspots.find((h) => h.id === 'crank').look(state);
        },
      },
      {
        id: 'window', label: 'Storm window', rect: { x: 120, y: 170, w: 140, h: 150 }, walkTo: 200,
        look(state) {
          say(state, 'Wren', state.beamOn
            ? 'Through the glass: a ship’s lantern, answering our beam. She saw us.'
            : 'Rain on the glass, black sea beyond. The ship is out there, waiting for a light.');
        },
      },
      {
        id: 'stairsdown', label: 'Stairs down', rect: { x: 40, y: 480, w: 90, h: 160 }, walkTo: 90,
        look(state) {
          state.scene = 'interior';
          state.x = 1010;
          state.walkTarget = null;
          state.statusLine = 'Back down the winding stairs.';
        },
      },
    ],
  },
};

export function currentScene(state) {
  return SCENE_DEFS[state.scene];
}

// The hotspot under a canvas point, or null. Hotspots are
// checked in definition order; the first match wins.
export function hotspotAt(state, px, py) {
  const scene = currentScene(state);
  for (const h of scene.hotspots) {
    const r = h.rect;
    if (px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h) return h;
  }
  return null;
}

// True when the armed inventory item does something to this hotspot.
export function tryItemUse(state, hotspot) {
  if (!state.selectedItem || !hotspot.itemUse) return false;
  const used = hotspot.itemUse(state, state.selectedItem);
  if (used) state.selectedItem = null;
  return used;
}

// What a click on a hotspot means: walk over, then look or use.
export function hotspotAction(state, hotspot) {
  if (state.selectedItem) {
    if (tryItemUse(state, hotspot)) return;
    say(state, 'Wren', `That doesn’t work on the ${hotspot.label.toLowerCase()}.`);
    state.selectedItem = null;
    return;
  }
  if (hotspot.use) hotspot.use(state);
  else hotspot.look(state);
}

export function bramHint(state) {
  return bramLines(state)[0][1];
}

export { hasItem };
