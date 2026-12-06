# The Last Light of Gull Rock

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/yuyan5319-crypto/makefun-best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/yuyan5319-crypto/makefun-best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)


A point-and-click adventure. You are **Wren**, apprentice keeper of the Gull Rock lighthouse. The lamp has gone dark, and the supply ship is due before dawn.

## How to play

- **Click the ground** to walk there. Wren walks to whatever you click.
- **Click a glowing spot** to look at it, take it, or talk to whoever stands there.
- **Click an inventory item**, then click something in the scene, to use the item there.
- **Space / Enter** advances dialogue. **M** mutes the sound.

## The story

Captain Bram lost his spyglass to the gulls. The lighthouse door is locked, the lamp room is dark, and the great lens drinks oil before it wakes. Help Bram, climb the tower, and light the lamp — oil, match, crank, in that order — before the ship reaches the rocks.

Bram remembers everything you do for him, and the keeper's logbook remembers what your grandmother wrote.

## The game

- Three hand-painted scenes: the cliff path at dusk, the lighthouse interior, and the lamp room — all drawn in code on a canvas, no image files.
- One NPC with a memory, a three-step puzzle chain, and a win state with a sweeping beam.
- Original synthesized sound (WebAudio): footsteps, chimes, gulls, and the lamp arpeggio. No audio files, no network requests.

## Play it

Serve `game/` with any static server and open `game/index.html`, for example:

```sh
node serve.ts   # serves game/ on http://localhost:8080
```

Or open `game/index.html` directly from disk — every file it loads lives under `game/`.

## License

MIT — see [LICENSE](LICENSE).
