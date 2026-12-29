#!/usr/bin/env node
// Stands for amorce-mcp: answers with the list in FAKE_LIST, or refuses when there is none.
import { createInterface } from "node:readline";

for await (const line of createInterface({ input: process.stdin })) {
  const message = JSON.parse(line);
  if (message.id === undefined) continue;
  const list = process.env.FAKE_LIST;
  const text = list ?? "The AI connection is off. The user can turn it on in Amorce, in Settings › AI.";
  const result = message.method === "tools/call" ? { isError: list === undefined, content: [{ type: "text", text }] } : {};
  console.log(JSON.stringify({ jsonrpc: "2.0", id: message.id, result }));
}
