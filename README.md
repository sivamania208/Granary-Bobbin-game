# Granary Bobbin

A plain JavaScript 2D Canvas game (`960x600`) with zero external libraries or audio files.

## How to Run
Open `index.html` directly in any modern web browser. No build step, server, or internet connection is required.

## Controls
- **Mouse Drag & Release** — Aim with the dotted preview and launch a thread shuttle
- **Arrow Keys** — Adjust launch angle (Up/Down) and power (Left/Right)
- **Space** — Launch a thread shuttle using the current keyboard aim
- **Enter** — Start selected level from menu / advance after `WIN` / retry after `LOSE`
- **1–5** — Select and start an unlocked level from the menu
- **P** — Pause / Resume
- **R** — Reset current level (thread, spools, bobbins, hoppers, seam, and timer)
- **M** — Mute / Unmute Web Audio beeps
- **H** — Open / Close the How to Play screen

## Levels (5)
1. **Threshing Floor** — 3 ordered bobbins, 2 angled bumpers, 1 idle open hopper, 6 generous spools, on-screen hints.
2. **Timber Loft** — 4 ordered bobbins, 3 angled bumpers, 2 cycling hoppers (`OPEN`/`CLOGGED`), 6 spools, `100s` time limit.
3. **Spool Rafters** — 5 ordered bobbins, 3 angled bumpers, 2 cycling hoppers moving on visible rails, 7 spools.
4. **Silo Crosswind** — 5 ordered bobbins, 1 static + 1 rotating bumper, gentle crosswind (with `WIND` arrow and wind-adjusted aim preview), 2 cycling hoppers, 7 spools.
5. **Grand Loom** — 6 ordered bobbins, 2 rotating bumpers + static backboard, 2 moving rail hoppers, gentle wind, 8 limited spools.

Progress (unlock order and best scores) is saved locally in `localStorage` inside `try/catch`.

## Project Structure
- `index.html` — Entry page loading the `960x600` canvas and scripts.
- `style.css` — Centered layout and warm granary framing.
- `js/config.js` — Canvas dimensions, physics constants, game states, storage key, and palette.
- `js/input.js` — Scaled mouse drag, keyboard handling, edge-triggered presses, and `blur` reset.
- `js/entities.js` — `DustMote`, `GrainParticle`, `Bobbin`, `ThreadSpool`, `Launcher`, `ThreadShuttle`, and `Hopper`.
- `js/levels.js` — Layouts for all 5 levels.
- `js/game.js` — Single `requestAnimationFrame` loop (`0.033 s` dt cap, `1/240 s` fixed physics substeps), state machine, Web Audio synthesizer, HUD, overlays, and 2D renderer.
- `js/main.js` — Bootstraps the game on `DOMContentLoaded`.
- `RULES.md` — Project rules and constraints.
