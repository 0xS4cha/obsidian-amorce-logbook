# Contributing

Thanks for your interest in Amorce Logbook. Bug reports, ideas and pull requests are welcome.

By taking part you agree to follow the [code of conduct](CODE_OF_CONDUCT.md).

## Reporting a bug or suggesting an idea

Open an issue with the templates provided. For a bug, say what you did, what you expected and what happened, with your versions of macOS and Amorce.

Security issues are the exception: report them privately, as described in [SECURITY.md](SECURITY.md).

## Making a change

1. For anything larger than a small fix, open an issue first so we can agree on the approach.
2. Set up the project with [Getting started](docs/getting-started.md).
3. Make your change on a branch, with tests where it makes sense (`core/src/lib.rs` for what goes in a note, `test/plugin.test.mjs` for the whole plugin).
4. Run `cargo clippy --all-targets --manifest-path core/Cargo.toml -- -D warnings` and `npm test`. This is what CI runs.
5. Open a pull request that explains what changes and why.

## Conventions

- What decides is in Rust, in `core/`. The TypeScript in `src/` only talks to Obsidian and Amorce.
- Nothing outside the two marks of a note may change.
- The plugin only reads Amorce.
- No comments in the code. A reason that the code cannot show goes in [Architecture](docs/architecture.md).
- Commit messages follow [Conventional Commits](https://www.conventionalcommits.org): `feat(scope): …`, `fix(scope): …`, `docs: …`.

## License

By contributing, you agree that your contributions are licensed under the [MIT License](LICENSE).
