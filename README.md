# Granary Bobbin

A plain JavaScript 2D Canvas game (`960x600`) with zero external libraries.

## Current Phase
- **Phase 13: Level 2 Layout & Time Limit** — Level 2 now features 4 ordered bobbins, 2 cycling `OPEN`/`CLOGGED` hoppers, 3 angled bumpers, 6 spools, and a `100s` countdown timer.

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
