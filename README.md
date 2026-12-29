# Amorce Logbook for Obsidian

Writes the tasks you finish in [Amorce](https://amorce.sacha-dev.me) into your daily notes, on the day you finished them.

<p align="center"><img src="docs/screenshots/note.png" width="600" alt="A daily note with a heading, Amorce, and three finished tasks under it, one with its two steps"></p>

Amorce is a to-do list for Mac and iPhone with only three tasks in progress. While it is open, this plugin looks at your finished tasks
and keeps the last seven days of notes up to date.

> Amorce is not in the shop yet. Its [website](https://amorce.sacha-dev.me) can tell you when it is out.

## Features

- **Your text is safe:** the plugin only changes what is between its two marks, which do not show when you read the note.
- **Your daily notes as they are:** the same folder, format and template, from Daily notes or Periodic Notes.
- **Steps too:** the ones you checked go under each task, if you want.
- **The past year:** one command writes everything you finished.
- **Private:** it starts `amorce-mcp`, the small program inside the app, only to read your tasks. Nothing goes on the internet.

## Quick start

It needs a Mac, Amorce 1.7 or later (a paid app), and Obsidian 1.5.7 or later. It is not in the list of community plugins yet.

1. From the folder of your vault:

   ```bash
   mkdir -p .obsidian/plugins/amorce-logbook && cd .obsidian/plugins/amorce-logbook
   curl -fLO https://github.com/0xS4cha/obsidian-amorce-logbook/releases/latest/download/main.js
   curl -fLO https://github.com/0xS4cha/obsidian-amorce-logbook/releases/latest/download/manifest.json
   ```

2. In Obsidian, turn on **Amorce Logbook** in Settings › Community plugins.
3. In Amorce, turn on **Settings › AI › Connect an AI**.

## Documentation

- [Getting started](docs/getting-started.md): install, build, test
- [Using it](docs/usage.md): commands, settings, what happens to your notes
- [Architecture](docs/architecture.md): the Rust and TypeScript parts
- [Releasing](docs/releasing.md): publishing a version

## Built with

Rust compiled to WebAssembly, TypeScript, [esbuild](https://esbuild.github.io) and the [Obsidian API](https://github.com/obsidianmd/obsidian-api).
Inspired by [Things Logbook](https://github.com/liamcain/obsidian-things-logbook), without any of its code.

## Contributing

Bug reports, ideas and pull requests are welcome: read [CONTRIBUTING](CONTRIBUTING.md) and the [code of conduct](CODE_OF_CONDUCT.md).
Report a security problem privately, as described in [SECURITY](SECURITY.md).

## License

[MIT](LICENSE)
