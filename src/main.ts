import { type App, Notice, Plugin, PluginSettingTab, Setting } from "obsidian";
import { isRunning, readList, usualHelper } from "./amorce";
import { Core, type Task } from "./core";
import { createDaily, dailyPath, moment } from "./notes";

interface Settings {
  heading: string;
  steps: boolean;
  /** Minutes. 0 for never. */
  every: number;
  helper: string;
}

const usual: Settings = { heading: "## Amorce", steps: true, every: 30, helper: usualHelper };
/** Finished tasks can still change for a while: undone, or synced late from the iPhone. */
const recentDays = 7;
/** Amorce gives a year at most. */
const allDays = 364;

export default class AmorceLogbook extends Plugin {
  settings = usual;
  private core?: Core;
  private timer?: number;
  private isBusy = false;

  async onload(): Promise<void> {
    this.settings = { ...usual, ...((await this.loadData()) as Partial<Settings> | null) };
    this.core = await Core.load();
    this.addSettingTab(new SettingsTab(this.app, this));
    this.addCommand({ id: "sync", name: "Write the finished tasks of the last days", callback: () => void this.sync(recentDays) });
    this.addCommand({ id: "sync-all", name: "Write every finished task of the last year", callback: () => void this.sync(allDays) });
    this.app.workspace.onLayoutReady(() => {
      this.plan();
      void this.syncQuietly();
    });
  }

  plan(): void {
    if (this.timer !== undefined) window.clearInterval(this.timer);
    this.timer = undefined;
    if (this.settings.every > 0) this.timer = this.registerInterval(window.setInterval(() => void this.syncQuietly(), this.settings.every * 60_000));
  }

  async save(change: Partial<Settings>): Promise<void> {
    this.settings = { ...this.settings, ...change };
    await this.saveData(this.settings);
  }

  /** On its own: Amorce stays closed when it is closed, and a problem goes to the console only. */
  private async syncQuietly(): Promise<void> {
    if (this.settings.every === 0 || !(await isRunning())) return;
    try {
      await this.write(recentDays);
    } catch (error) {
      console.warn("Amorce Logbook:", error);
    }
  }

  private async sync(days: number): Promise<void> {
    try {
      const count = await this.write(days);
      new Notice(count === 0 ? "Amorce: your notes are up to date." : `Amorce: ${count} ${count === 1 ? "note" : "notes"} written.`);
    } catch (error) {
      new Notice(`Amorce: ${(error as Error).message}`, 10_000);
    }
  }

  /** How many notes changed. */
  async write(days: number): Promise<number> {
    if (!this.core || this.isBusy) return 0;
    this.isBusy = true;
    try {
      // One day more than needed: Amorce counts in hours, so the oldest day it gives is cut in half.
      const list = await readList(this.settings.helper, days + 1);
      const tasks = this.core.days(list);
      const wanted = Array.from({ length: days }, (_, back) => moment().subtract(back, "days").format("YYYY-MM-DD"));
      let count = 0;
      const problems: string[] = [];
      for (const day of wanted) {
        try {
          // A day that lost its tasks is only cleaned up while it is recent.
          if (tasks[day] || days === recentDays) count += (await this.writeDay(this.core, day, tasks[day] ?? [])) ? 1 : 0;
        } catch (error) {
          problems.push(`${day}: ${(error as Error).message}`);
        }
      }
      if (problems.length > 0) throw new Error(problems.join("\n"));
      return count;
    } finally {
      this.isBusy = false;
    }
  }

  private async writeDay(core: Core, day: string, tasks: Task[]): Promise<boolean> {
    const page = (note: string) => core.write({ note, heading: this.settings.heading, tasks, steps: this.settings.steps });
    const file = this.app.vault.getFileByPath(dailyPath(this.app, day)) ?? (tasks.length > 0 ? await createDaily(this.app, day) : null);
    if (!file) return false;
    const note = await this.app.vault.read(file);
    if (page(note) === note) return false;
    // Reads it again by itself, so that nothing typed meanwhile is lost.
    await this.app.vault.process(file, page);
    return true;
  }
}

class SettingsTab extends PluginSettingTab {
  constructor(app: App, private readonly plugin: AmorceLogbook) {
    super(app, plugin);
  }

  display(): void {
    const { containerEl, plugin } = this;
    containerEl.empty();
    new Setting(containerEl)
      .setName("Heading")
      .setDesc("The tasks go under it. It is added at the end of the note when the note does not have it.")
      .addText((text) => text.setPlaceholder(usual.heading).setValue(plugin.settings.heading).onChange((heading) => plugin.save({ heading })));
    new Setting(containerEl)
      .setName("Steps")
      .setDesc("Write the steps you checked under each task.")
      .addToggle((toggle) => toggle.setValue(plugin.settings.steps).onChange((steps) => plugin.save({ steps })));
    new Setting(containerEl)
      .setName("How often")
      .setDesc("Only while Amorce is open.")
      .addDropdown((menu) =>
        menu
          .addOptions({ "10": "Every 10 minutes", "30": "Every 30 minutes", "60": "Every hour", "0": "Only when I ask" })
          .setValue(String(plugin.settings.every))
          .onChange(async (every) => {
            await plugin.save({ every: Number(every) });
            plugin.plan();
          }));
    new Setting(containerEl)
      .setName("Where Amorce is")
      .setDesc("Change it only when the app is not in the Applications folder.")
      .addText((text) => text.setPlaceholder(usualHelper).setValue(plugin.settings.helper).onChange((helper) => plugin.save({ helper: helper.trim() || usualHelper })));
  }
}
