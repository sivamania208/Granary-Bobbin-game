# Granary Bobbin

A plain JavaScript 2D Canvas game (`960x600`) with zero external libraries.

## Current Phase
- **Phase 12: Level 1 Layout & Hints** — All layouts live in `js/levels.js`. Level 1 now features 3 ordered bobbins, 2 angled bumpers, an idle open hopper, generous thread (6 spools), and on-screen hints.

## Project Structure
- `index.html` — Entry page loading the canvas and scripts.
- `style.css` — Centered layout and warm granary framing.
- `js/config.js` — Canvas dimensions, theme palette, and constants.
- `js/input.js` — Keyboard input manager scaffold.
- `js/entities.js` — Visual and game entity classes (`DustMote`).
- `js/levels.js` — Planned 5-level definitions.
- `js/game.js` — Main loop and 2D title renderer.
- `js/main.js` — Bootstraps the game on `DOMContentLoaded`.
- `RULES.md` — Development rules and constraints.

## Running
Open `index.html` directly in any modern browser.
