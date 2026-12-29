# Releasing

Obsidian takes a plugin from a GitHub release named exactly after the version, without a `v`.

1. Change the version in `manifest.json` and `package.json`, and in `clientInfo` in `src/amorce.ts`.
2. If the plugin needs a newer Obsidian, change `minAppVersion` in `manifest.json`. Add the version to `versions.json`.
3. Run `npm test`, commit, then push a tag:

   ```bash
   git tag 0.2.0
   git push origin 0.2.0
   ```

4. CI runs the tests, then makes a draft release with `main.js` and `manifest.json`. Read it, and publish it.
