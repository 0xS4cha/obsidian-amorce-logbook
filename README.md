# Amorce Logbook for Obsidian

Writes the tasks you finish in [Amorce](https://amorce.sacha-dev.me) into your daily notes, on the day you finished them.

```markdown
## Amorce
%% amorce %%
- [x] Finish the slides
	- Open the file
	- Write the outline
- [x] Call Zoe
%% /amorce %%
```

Amorce is a to-do list for Mac and iPhone with only three tasks in progress. While it is open, this plugin looks at your finished tasks
and keeps the last seven days of notes up to date.

## Features

- **Your text is safe:** only what is between the two marks ever changes. They do not show when you read the note.
- **Your daily notes as they are:** the same folder, format and template, from Daily notes or Periodic Notes.
- **Steps too:** the ones you checked go under each task, if you want.
- **The past year:** one command writes everything you finished.
- **Private:** it only reads Amorce, and nothing goes on the internet.

## Quick start

It needs a Mac, Amorce 1.7 or later, Obsidian 1.5.7 or later, Node.js 22 and [Rust](https://rustup.rs). It is not in the list of community plugins yet.

```bash
rustup target add wasm32-unknown-unknown
npm install
npm run build
```

Put `main.js` and `manifest.json` in `<your vault>/.obsidian/plugins/amorce-logbook/`, turn the plugin on in Obsidian,
and turn on **Settings › AI › Connect an AI** in Amorce.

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
