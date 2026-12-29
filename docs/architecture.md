# Architecture

```
Obsidian ── src/ (TypeScript) ──starts──▶ amorce-mcp ──asks──▶ Amorce
                 │   ▲
     list, note  ▼   │  days, new note
              core/ (Rust, as WebAssembly inside main.js)
```

Obsidian only loads JavaScript, so the TypeScript part talks to Obsidian and to Amorce. What decides is in Rust and touches no file, which makes it easy to test.

## Files

| File | What it does |
|---|---|
| `core/src/lib.rs` | sorts the finished tasks by day, and gives the new text of a note |
| `core/src/door.rs` | how JavaScript calls the Rust part |
| `src/main.ts` | the plugin: commands, timer, settings |
| `src/amorce.ts` | starts `amorce-mcp` and reads the list |
| `src/notes.ts` | finds or creates the daily note |
| `src/core.ts` | loads the WebAssembly and calls it |
| `build.mjs` | puts everything in `main.js`, the only code file Obsidian loads |

## From Amorce to a note

1. `readList` starts `amorce-mcp`, a small program inside the app that speaks the [Model Context Protocol](https://modelcontextprotocol.io), and calls `read_list`.
   The file of the list is never opened: the App Store version of Amorce keeps it where macOS closes it to other programs.
2. `Core.days` groups the tasks by the day in `done_at`, which is in the user's time.
3. For each day, `Core.write` gives the new text of the note. When nothing changed, nothing is written.
4. `vault.process` reads the note again just before writing, so that nothing typed meanwhile is lost.

## Calling Rust

Texts go through the memory of the WebAssembly module, as JSON.

1. `reserve(length)` gives room for the question. JavaScript writes it there.
2. `run(address, length)` takes that room back and returns the answer: its address in the high 32 bits, its length in the low 32.
3. `release(address, length)` frees the answer, once.

The answer is `{"ok": …}` or `{"problem": "…"}`.

## Good to know

- **It asks for one day more than it writes.** Amorce counts back in hours, so the oldest day it gives is cut in half.
- **Seven days are read each time.** A finished task can still change for a while: put back in the list, or synced late from the iPhone.
- **Older days are never emptied.** Amorce gives a year at most, so a missing task there proves nothing.
- **The regular check looks for Amorce with `pgrep` first.** Asking for the list would open the app.
- **The settings of Daily notes are not in the official API of Obsidian.** `src/notes.ts` reads them from its internals, and uses `YYYY-MM-DD` when they are not there.
- **Titles are put on one line, and `%%` becomes `%`.** A title cannot close the block early.
