# Sunhaven Atlas — Open World Archipelago

[![make.fun bounty](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/ferdizi/sunhaven-atlas-open-world/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/ferdizi/sunhaven-atlas-open-world/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)

An original open-world archipelago game in plain canvas JavaScript: five islands, twelve labelled landmarks with live distances, a quest board, a golden route to the active quest, a minimap and a full parchment chart, named NPCs with dialogue, a sailboat, a horse cart and a chart balloon to board, swimming, collectible coins and gems, a day/night clock and rain.

Play Mira the cartographer: follow the golden route from Port Solace, sail north-east and light the Beacon of Gull Rock, then keep exploring — race the cart to Ember Farm, dive for the Sunken Bell, befriend the volcano hermit.

## Run locally

Serve the game folder with any static server and open it in a desktop browser:

```
python3 -m http.server 8080 --directory game
```

Then visit http://localhost:8080/ — WASD or click to move, Shift to sprint, E to talk or board a vehicle, M for the chart, F for the lantern, Space to hop.

## Layout

- `game/index.html` — page, HUD panels, quest board, hotbar, chart overlay
- `game/src/world-data-islands-landmarks.js` — islands, landmarks, roads, people, vehicles, quests
- `game/src/render-world-terrain-towns.js` — sea, terrain, towns, landmarks, people, weather
- `game/src/hud-minimap-chart-quests.js` — minimap, big chart, landmark distances, clock
- `game/src/main-game-loop.js` — movement, vehicles, day/night, quest completion
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to the output and writes the dossier
- `screenshots/` — four real renders of the game (cover, chart, night rain, beacon lit)

Entered in the make.fun bounty [Make the best open world game](https://make.fun/bounty/best-open-world-game-20261224-0000). MIT licensed.
