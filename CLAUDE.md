# Wizard Cat Cafe

**Version:** 1.0.0 | **Port:** 8811 | **Stack:** vanilla JS, Three.js 0.170, Python static server

## What

A short third-person browser game. You play an orange cat wizard in a three-floor shop called Paw & Parcel, talk to the other cats, finish their tasks, and approve or reject what the agents drafted.

## Quick Start

```bash
./setup.sh              # First-time setup
npm start               # Serves the game on port 8811
npm test                # Run tests
```

Open http://127.0.0.1:8811

## Commands

```bash
npm install             # Install three
npm start               # python bin/serve.py 8811
npm test                # node --test
node bin/build.mjs      # Pack a static copy into var/dist/game/
python bin/serve.py     # Same server, default port 5173
```

`var/` is gitignored. The packed build copies only the models the game loads, plus a local three.js.

## Architecture

```
src/index.html          Page, HUD, import map for three
src/main.js             Loop, interaction, floor changes
src/content/floors.js   Rooms, dialogue, tasks, ending card
src/game/               World, cats, quests, UI, audio, touch
src/assets/             GLB models and short sounds
bin/serve.py            Static server (repo root, redirects / to /src/)
bin/build.mjs           Static packager
lib/blender/            Offline scripts that bake lower-poly GLBs
test/                   Node tests for quests and layout
```

`main.js` reads `FLOORS`, asks `quests.js` what the objective is, and asks `world.js` to build the room. Cat models load through `characters.js`. The ending card link is a constant in `floors.js`, not an environment variable.

## Key Files

```
src/main.js             Game loop and interaction
src/content/floors.js   All three floors and the ending card
src/game/quests.js      Task state machine
src/game/world.js       Room, props, elevator
src/game/characters.js  GLB cats and animation
bin/serve.py            Local server
bin/build.mjs           Deployable static copy
```

## Configuration

There is no `.env`. The game is static.

| Setting | Where | Description |
|---------|-------|-------------|
| Ending link | `src/content/floors.js` | Placeholder `https://your-domain.com/book` on the last card. |
| Port | `package.json` | `npm start` uses 8811. `python bin/serve.py` alone uses 5173. |

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).
