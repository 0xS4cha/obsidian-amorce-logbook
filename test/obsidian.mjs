// Just enough of Obsidian to run the plugin: notes in memory.
import moment from "moment";

export { moment };
export const notices = [];
export const normalizePath = (path) => path.replace(/\/+/g, "/").replace(/^\/|\/$/g, "");
export class Notice { constructor(text) { notices.push(text); } }
export class PluginSettingTab {}
export class Setting {}
export class Plugin {
  commands = {};
  constructor(app) { this.app = app; }
  async loadData() { return this.app.data; }
  addSettingTab() {}
  addCommand(command) { this.commands[command.id] = command; }
  registerInterval(id) { return id; }
}

export function makeApp({ data, daily = {}, notes = {} }) {
  const files = new Map(Object.entries(notes));
  const folders = new Set();
  return {
    data, files, folders,
    writes: 0,
    internalPlugins: { getPluginById: (id) => (id === "daily-notes" ? { instance: { options: daily } } : null) },
    plugins: { getPlugin: () => null },
    workspace: { onLayoutReady() {} },
    metadataCache: { getFirstLinkpathDest: (path) => (files.has(`${path}.md`) ? { path: `${path}.md` } : null) },
    vault: {
      getFileByPath: (path) => (files.has(path) ? { path } : null),
      getFolderByPath: (path) => (folders.has(path) ? { path } : null),
      async createFolder(path) { folders.add(path); },
      async create(path, text) { files.set(path, text); return { path }; },
      async read(file) { return files.get(file.path); },
      async cachedRead(file) { return files.get(file.path); },
      async process(file, change) { files.set(file.path, change(files.get(file.path))); },
    },
  };
}
