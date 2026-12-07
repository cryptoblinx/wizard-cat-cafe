# Wizard Cat Cafe

A short browser 3D game. Walk a three-floor cat office, help the cats with their tasks, and approve or reject what their agents drafted.

## Features

- Third-person cat you can walk, look around, and jump with
- Three floors: orders and marketing, operations and support, then the boss
- Tasks, gadgets, and approve-or-reject decisions
- Keyboard, mouse, and on-screen touch controls
- Original cat models and a small set of sounds

## Quick Start

```bash
git clone https://github.com/cryptoblinx/wizard-cat-cafe.git
cd wizard-cat-cafe
./setup.sh
npm start
```

Open http://127.0.0.1:8811

See [CLAUDE.md](CLAUDE.md) for commands and architecture.

## Prerequisites

- Node.js 18+
- Python 3, used only as the static file server

## Configuration

The last card's link lives in `src/content/floors.js` as `https://your-domain.com/book`. Change that string if you want the ending button to go somewhere else. `npm start` serves on port 8811.

## Development

```bash
npm start     # Dev server on port 8811
npm test      # Quest and layout tests
```

## Using with Claude Code

This project includes a `CLAUDE.md` that gives Claude Code full context.

```bash
claude    # Start Claude Code — reads CLAUDE.md automatically
```

## License

MIT — see [LICENSE](LICENSE)

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md)
