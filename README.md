# Amorce Logbook for Obsidian

Writes the tasks you finish in [Amorce](https://amorce.sacha-dev.me) into your daily notes, on the day you finished them.

```markdown
## Amorce
%% amorce %%
- [x] Finish the slides
	- Open the file
	- Write the outline
- [x] Call Lea
%% /amorce %%
```

The two marks do not show when you read the note. **Only what is between them ever changes.** Everything else you write stays as it is.

## Install

It needs a Mac, Amorce 1.7 or later, and Obsidian 1.5.7 or later. It is not in the list of community plugins yet.

1. Build it (below), then put `main.js` and `manifest.json` in `<your vault>/.obsidian/plugins/amorce-logbook/`.
2. In Obsidian: Settings › Community plugins, turn on **Amorce Logbook**.
3. In Amorce: **Settings › AI › Connect an AI**. The plugin goes through the same door, only to read.

## Use

While Amorce is open, the plugin looks at the last seven days every 30 minutes, and creates a daily note only for a day with finished tasks.
It follows the folder, the format and the template of Daily notes, or of the Periodic Notes plugin.

| Command | What it does |
|---|---|
| Write the finished tasks of the last days | the same thing, right now. Opens Amorce if needed |
| Write every finished task of the last year | can create many notes: back up your vault first |

| Setting | Usual value |
|---|---|
| Heading | `## Amorce`. If your template has it, the tasks go under it |
| Steps | on: the steps you checked go under each task |
| How often | every 30 minutes |
| Where Amorce is | the Applications folder |

A task you put back in the list leaves its note, for seven days. Nothing in Amorce changes, and nothing goes on the internet.

## Build

It takes Node.js 22 and [Rust](https://rustup.rs).

```bash
rustup target add wasm32-unknown-unknown
npm install
npm test        # builds main.js, then runs it with invented notes
```

Obsidian only loads JavaScript. What decides is in Rust (`core/`), compiled to WebAssembly and put inside `main.js`. The TypeScript in `src/`
reads Amorce, finds the notes and shows the settings.

Inspired by [Things Logbook](https://github.com/liamcain/obsidian-things-logbook), without any of its code. [MIT](LICENSE).
