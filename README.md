# Island Paradise

A cosy isometric island-farming game for the browser, built from scratch in plain JavaScript and Canvas 2D. Its look is flat cartoon art: bright grass on raised tiles, sandy beaches, and turquoise lagoons with animated surf. The painted assets in `References/` are cut into sprites in `img/` by the scripts in `tools/`; everything else is drawn in code. The beach and shallows are a WebGL2 shader. All sound is synthesized with WebAudio.

## Play

- Open `index.html` in a browser, **or**
- open `dist/island-paradise.html`, a single self-contained file you can copy anywhere.

After changing anything in `img/`, `js/` or `css/`, run `node build.js`. It regenerates `js/assets.js` (the images as data URLs) and `dist/island-paradise.html`.

Progress saves automatically in the browser's localStorage, and timers keep running while you're away.

## What's in it

- **Farming**: plow plots, plant 10 crops (raspberries to vanilla), harvest before they wilt, re-plow and replant.
- **Your islander** walks to each job. Clicks queue up to 16 jobs, shown with numbered markers.
- **Trees** (8 fruit trees, plus shade trees and bamboo) and **animals** (8 kinds) that produce on a timer. Animals roam near their spot.
- **Inventory and market**: sell goods. Two "market buzz" items sell for +40% and rotate every 15 minutes.
- **Orders** from islanders, who pay well above market price.
- **Cooking pots and a cookbook** with 12 recipes that turn produce into valuable dishes.
- **Beach finds**: shells, starfish, bottles and treasure chests wash up on the sand.
- **Pearls** finish any timer instantly.
- **Progression**: XP and levels unlock new items. 12 island expansions grow the island, and wild plants spawn on new land. 5 barn upgrades raise animal capacity.
- **Goals**: a 14-step tutorial chain, followed by endless goals.
- **Decor**: over 25 decorations, including flowers, tiki statues, hammocks, a lighthouse and a pirate ship.
- **Camera**: drag to pan, wheel or pinch to zoom, rotate in 4 directions.
- **Customization**: change your islander's colours.

## Controls

Drag to pan · scroll or pinch to zoom · **Q/E** rotate · **1–5** tools (select, plow, plant, move, remove) · **S** shop · **I** inventory · **C** cookbook · **H** find your islander · **Esc** or right-click to cancel.

## Code layout

| File | Purpose |
| --- | --- |
| `js/data.js` | All balancing: crops, items, recipes, expansions, barn levels, goals |
| `js/world.js` | Grid, island coastline shape, isometric projection and rotation, A* pathfinding |
| `js/art.js` | Every sprite and icon, drawn as vector paths |
| `js/art2.js` | Second art pass matching the reference look: soil and seeds, crops, chicken, sheep, crop icons, sailing ship, shop tiki |
| `js/game.js` | Game state, economy, the action queue, orders, cooking, saving and loading |
| `js/sim.js` | Islander movement and actions, animal wandering |
| `js/render.js` | Camera, cached terrain (pixel-shaded coast, vector grass), scene sorting, picking |
| `js/ui.js` | HUD, toolbar, shop, inventory, orders, cookbook, barn, customization, dialogs |
| `js/audio.js` | Synthesized sound effects, ocean ambience and a generated ukulele-style tune |
| `js/main.js` | Startup, game loop, mouse, touch and keyboard input |

After editing, run `node build.js` to regenerate `dist/island-paradise.html`.

## Notes

The live web version (islaparadiso.vercel.app) and the original Facebook game served as references for mechanics only. No code or art was copied from either. Every value, drawing and line of code here is new.
