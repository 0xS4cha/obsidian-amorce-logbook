import { build } from "esbuild";

await build({
  entryPoints: ["src/main.ts"],
  outfile: "main.js",
  bundle: true,
  minify: true,
  format: "cjs",
  target: "es2022",
  // Obsidian loads one file, so the Rust part travels inside it.
  loader: { ".wasm": "binary" },
  external: ["obsidian", "node:child_process"],
});
