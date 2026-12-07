# Contributing

## Setup

```bash
./setup.sh
npm start
```

The game is at http://127.0.0.1:8811. Tests run with `npm test` and do not need the server.

## Branch and pull requests

- Branch from `main`
- Keep the change focused
- Run `npm test` before opening a pull request
- Describe what a player can do differently

## Code style

The game is vanilla JavaScript modules, no bundler. Match the files around your change: short comments only where the next person would otherwise guess, and dialogue in `src/content/floors.js` rather than in the loop.

## Issues

Use the bug and feature templates. Include the browser, whether you used touch or a keyboard, and which floor you were on.

## Using Claude Code

`CLAUDE.md` at the repo root is the map: port, commands, and which file owns floors, quests, and models.
