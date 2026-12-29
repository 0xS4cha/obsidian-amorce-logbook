import assert from "node:assert/strict";
import { createRequire } from "node:module";
import test, { afterEach } from "node:test";
import { fileURLToPath } from "node:url";
import moment from "moment";
import * as obsidian from "./obsidian.mjs";

// The file Obsidian loads, with the notes above in place of the real ones.
const require = createRequire(import.meta.url);
const Module = require("node:module");
const load = Module._load;
Module._load = (name, ...rest) => (name === "obsidian" ? obsidian : load(name, ...rest));
const { readFileSync } = require("node:fs");
const module = { exports: {} };
new Function("module", "exports", "require", readFileSync(fileURLToPath(new URL("../main.js", import.meta.url)), "utf8"))(module, module.exports, require);
const AmorceLogbook = module.exports.default;

const helper = process.env.AMORCE_MCP ?? fileURLToPath(new URL("helper.mjs", import.meta.url));
const today = moment().format("YYYY-MM-DD"), yesterday = moment().subtract(1, "day").format("YYYY-MM-DD"), old = moment().subtract(60, "days").format("YYYY-MM-DD");

async function start(options) {
  const app = obsidian.makeApp({ data: { helper }, ...options });
  const plugin = new AmorceLogbook(app);
  await plugin.onload();
  return { app, plugin };
}
const finished = (...tasks) => { process.env.FAKE_LIST = JSON.stringify({ done: tasks }); };
afterEach(() => { delete process.env.FAKE_LIST; obsidian.notices.length = 0; });

test("each day gets its tasks, once", { skip: !!process.env.AMORCE_MCP }, async () => {
  finished({ title: "Slides", done_at: `${today}T10:00`, steps_done: ["Open the file"] }, { title: "Appeler Léa", done_at: `${yesterday}T18:00` }, { title: "Rent", done_at: `${old}T09:00` });
  const { app, plugin } = await start({ daily: { folder: "Journal", template: "Day" }, notes: { "Day.md": "# {{title}} {{date:YYYY}}\n\n## Amorce\n\n## Notes\n" } });
  assert.equal(await plugin.write(7), 2);
  assert.equal(app.files.get(`Journal/${today}.md`), `# ${today} ${today.slice(0, 4)}\n\n## Amorce\n%% amorce %%\n- [x] Slides\n\t- Open the file\n%% /amorce %%\n\n## Notes\n`);
  assert.match(app.files.get(`Journal/${yesterday}.md`), /- \[x\] Appeler Léa\n/);
  assert.equal(app.files.size, 3, "sixty days ago waits to be asked");
  assert.equal(await plugin.write(7), 0);
  await plugin.commands["sync-all"].callback();
  await new Promise((done) => setTimeout(done, 1500));
  assert.match(app.files.get(`Journal/${old}.md`), /Rent/);
});

test("a task undone leaves its note, and the rest of it stays", { skip: !!process.env.AMORCE_MCP }, async () => {
  const { app, plugin } = await start({ notes: { [`${today}.md`]: "Mine.\n" } });
  finished({ title: "Slides", done_at: `${today}T10:00` });
  await plugin.write(7);
  app.files.set(`${today}.md`, app.files.get(`${today}.md`) + "After.\n");
  finished();
  await plugin.write(7);
  assert.equal(app.files.get(`${today}.md`), "Mine.\n\n## Amorce\n%% amorce %%\n%% /amorce %%\nAfter.\n");
  assert.equal(app.files.size, 1);
});

test("problems are said, and nothing is written", { skip: !!process.env.AMORCE_MCP }, async () => {
  const { app, plugin } = await start({});
  await assert.rejects(plugin.write(7), /Connect an AI/);
  plugin.settings = { ...plugin.settings, helper: "/nowhere/amorce-mcp" };
  await assert.rejects(plugin.write(7), /not where/);
  assert.equal(app.files.size, 0);
});

// AMORCE_MCP=…/build/try/Amorce.app/Contents/Helpers/amorce-mcp npm test
test("with the real app", { skip: !process.env.AMORCE_MCP }, async () => {
  const { app, plugin } = await start({});
  await plugin.write(7);
  console.log([...app.files.entries()]);
});
