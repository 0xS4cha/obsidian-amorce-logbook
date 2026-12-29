import { build } from "esbuild";

await build({
  entryPoints: ["src/main.ts"],
  outfile: "main.js",
  bundle: true,
  minify: true,
  format: "cjs",
  target: "es2022",
  loader: { ".wasm": "binary" },
  external: ["obsidian", "node:child_process"],
});
