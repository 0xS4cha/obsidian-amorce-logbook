import { execFile, spawn } from "node:child_process";

export const usualHelper = "/Applications/Amorce.app/Contents/Helpers/amorce-mcp";

/** Asking for the list opens Amorce when it is closed, so the regular check looks first. */
export function isRunning(): Promise<boolean> {
  return new Promise((resolve) => execFile("/usr/bin/pgrep", ["-x", "Amorce"], (error) => resolve(!error)));
}

/** Reads the list through the program Amorce keeps for that. Nothing in the list changes. */
export function readList(helper: string, days: number): Promise<string> {
  return new Promise((resolve, reject) => {
    const child = spawn(helper, [], { stdio: ["pipe", "pipe", "ignore"], timeout: 20_000 });
    const pieces: Buffer[] = [];
    child.on("error", () => reject(new Error("Amorce is not where the settings of this plugin say.")));
    child.stdin.on("error", () => {});
    child.stdout.on("data", (piece: Buffer) => pieces.push(piece));
    child.on("close", () => {
      try {
        resolve(answer(Buffer.concat(pieces).toString("utf8")));
      } catch (error) {
        reject(error as Error);
      }
    });
    const messages = [
      { id: 1, method: "initialize", params: { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "obsidian-amorce-logbook", version: "0.1.0" } } },
      { method: "notifications/initialized" },
      { id: 2, method: "tools/call", params: { name: "read_list", arguments: { done_days: days } } },
    ];
    child.stdin.end(messages.map((message) => JSON.stringify({ jsonrpc: "2.0", ...message }) + "\n").join(""));
  });
}

interface Reply {
  id?: number;
  error?: { message: string };
  result?: { isError?: boolean; content?: { text?: string }[] };
}

function answer(output: string): string {
  const reply = output.split("\n").filter(Boolean).map((line) => JSON.parse(line) as Reply).find((message) => message.id === 2);
  const text = reply?.result?.content?.[0]?.text;
  if (text === undefined) throw new Error(reply?.error?.message ?? "Amorce does not answer.");
  if (!reply?.result?.isError) return text;
  throw new Error(text.startsWith("The AI connection is off") ? "Amorce is closed to other programs. Turn on Settings › AI › Connect an AI in Amorce." : text);
}
