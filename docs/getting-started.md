# Getting started

## What you need

- a Mac with Amorce 1.7 or later
- Obsidian 1.5.7 or later

## Install

The plugin is not in the list of community plugins yet.

1. From the folder of your vault, download it:

   ```bash
   mkdir -p .obsidian/plugins/amorce-logbook && cd .obsidian/plugins/amorce-logbook
   curl -fLO https://github.com/0xS4cha/obsidian-amorce-logbook/releases/latest/download/main.js
   curl -fLO https://github.com/0xS4cha/obsidian-amorce-logbook/releases/latest/download/manifest.json
   ```

2. In Obsidian, open Settings › Community plugins and turn on **Amorce Logbook**. Restart Obsidian if it is not there.
3. In Amorce, turn on **Settings › AI › Connect an AI**. The plugin goes through the same door as the AI apps, only to read.

With the [BRAT](https://github.com/TfTHacker/obsidian42-brat) plugin, add `0xS4cha/obsidian-amorce-logbook` instead: it also follows the new versions.

## Build

It takes Node.js 22 and [Rust](https://rustup.rs) 1.88 or later.

```bash
git clone https://github.com/0xS4cha/obsidian-amorce-logbook
cd obsidian-amorce-logbook
rustup target add wasm32-unknown-unknown
npm install
npm run build
```

Then copy `main.js` and `manifest.json` to `.obsidian/plugins/amorce-logbook/` in a vault made for tests.

## Everyday commands

| Command | What it does |
|---|---|
| `npm run core` | builds the Rust part to WebAssembly |
| `npm run build` | the same, then checks the types and writes `main.js` |
| `npm test` | tests the Rust part, builds, then runs `main.js` with notes in memory |

The tests need neither Obsidian nor Amorce. `test/obsidian.mjs` stands for the first, and `test/helper.mjs` for the second.

To run `main.js` against a real `amorce-mcp`, with the notes still in memory, set its path. It only reads the list:

```bash
AMORCE_MCP=/Applications/Amorce.app/Contents/Helpers/amorce-mcp node --test test/plugin.test.mjs
```

## Problems

| Message | What to do |
|---|---|
| `Amorce is not where the settings of this plugin say` | change **Where Amorce is** in the settings of the plugin |
| `Amorce is closed to other programs` | turn on Settings › AI › Connect an AI in Amorce |
| `One of the marks … is missing` | remove the mark that is left in this note |

Problems of the regular check go to the developer console only, with `Amorce Logbook:` in front.
