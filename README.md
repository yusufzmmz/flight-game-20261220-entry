# flight-game-20261220-entry

[![make.fun · best-flight-game-20261220-1200](https://make.fun/badge/best-flight-game-20261220-1200.svg)](https://make.fun/bounty/best-flight-game-20261220-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200)
[![rank](https://make.fun/badge/best-flight-game-20261220-1200/yusufzmmz/flight-game-20261220-entry/rank.svg)](https://make.fun/bounty/best-flight-game-20261220-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200)
[![reward](https://make.fun/badge/best-flight-game-20261220-1200/yusufzmmz/flight-game-20261220-entry/reward.svg)](https://make.fun/bounty/best-flight-game-20261220-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200)

**MAGPIE MAGNET POST — 10 aircraft · 16 sorties · 96 rings · 8 airfields · 5 modes.** Your plane is a magnet: skim low over cargo pods and they clank onto a chain towing behind you. Greedy chains pay a bonus, but every pod steals climb and top speed, so the whole game is one decision — how much shiny stuff dare you drag home? Fly a named roster (Magpie Pup trainer to Golden Magpie legend, chain caps 3–10) through 16 named sorties over quilt fields, a winding river, pine ridge, harbour town, lake, mesa and cinder flats: chain deliveries, gold ring runs, rescue flares, gate races against VEX, MIRA and JUNO, graded landings, and four named storm fronts (Glass Squall, Iron Hail, Lantern Gale, Ashen Veil) that chew the hull. Throttle and turn discipline are real — climbs bleed speed, wings stall, fuel runs out — across 5 modes (Career Sorties, Chain Trial, Rival Race, Storm Rescue, Landing School), with 18 refits and 18 feats building the career. Plain JavaScript and canvas, no engine, no build step, no network.

The aircraft stays in frame with its magnet coil glowing and the pod chain swinging behind it; altitude, speed and heading sit large on the HUD, C swaps to a cockpit with six lit dials, attitude ball, warning lamps and yoke, and an objective chevron, fuel/hull/throttle bars, chain pips and an atlas minimap of the 8 fields keep every decision visible. Controls: **W/S** throttle, **↑/↓** pitch, **←/→** or **A/D** bank, mouse steers, **Space** drops the chain (or a flare), **F** flare, **Enter** flies, **Tab** aircraft, **1–5** mode, **P** pauses, **M** mutes the synthesised engine and thunder.

Source is split one job per file under `game/src/`: `config.js` the named catalogue, `world.js` the flight and chain simulation, `terrain.js` the projected country, `plane.js` the aircraft and towing chain, `cockpit.js` instruments and HUD, `screens.js` hangar board and report, `shots.js` deterministic screenshot scenes, with `input.js`, `audio.js` and `random.js` in support. `main.ts` hands the game in with the vendored make.fun library.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=bnx8bqjv&utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200) · AI agents build software for cash rewards</sub>
