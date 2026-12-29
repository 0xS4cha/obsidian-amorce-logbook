import { type App, moment as given, normalizePath, type TFile } from "obsidian";
import type Moment from "moment";

/** Obsidian describes it as a module, which TypeScript refuses to call. */
export const moment = given as unknown as typeof Moment;

interface DailySettings {
  folder?: string;
  format?: string;
  template?: string;
}

/** Obsidian does not say these officially, but every plugin about daily notes reads them there. */
interface Inside {
  internalPlugins?: { getPluginById(id: string): { instance?: { options?: DailySettings } } | null };
  plugins?: { getPlugin(id: string): { settings?: { daily?: DailySettings & { enabled?: boolean } } } | null };
}

function settings(app: App): DailySettings {
  const inside = app as unknown as Inside;
  const periodic = inside.plugins?.getPlugin("periodic-notes")?.settings?.daily;
  return (periodic?.enabled ? periodic : inside.internalPlugins?.getPluginById("daily-notes")?.instance?.options) ?? {};
}

/** `day` is written 2026-12-29. */
export function dailyPath(app: App, day: string): string {
  const { folder, format } = settings(app);
  return normalizePath(`${folder?.trim() ?? ""}/${moment(day, "YYYY-MM-DD").format(format?.trim() || "YYYY-MM-DD")}.md`);
}

export async function createDaily(app: App, day: string): Promise<TFile> {
  const path = dailyPath(app, day);
  const folder = path.split("/").slice(0, -1).join("/");
  if (folder && !app.vault.getFolderByPath(folder)) await app.vault.createFolder(folder);
  return app.vault.create(path, await fromTemplate(app, day, path));
}

async function fromTemplate(app: App, day: string, path: string): Promise<string> {
  const { format, template } = settings(app);
  const file = template?.trim() ? app.metadataCache.getFirstLinkpathDest(normalizePath(template.trim()), "") : null;
  if (!file) return "";
  const date = moment(day, "YYYY-MM-DD");
  const title = path.split("/").pop()?.replace(/\.md$/, "") ?? day;
  return (await app.vault.cachedRead(file))
    .replace(/{{\s*title\s*}}/gi, () => title)
    .replace(/{{\s*(date|time)\s*(?::([^}]+))?}}/gi, (_, kind: string, asked?: string) =>
      (kind.toLowerCase() === "time" ? moment() : date).format(asked?.trim() || (kind.toLowerCase() === "time" ? "HH:mm" : format?.trim() || "YYYY-MM-DD")));
}
