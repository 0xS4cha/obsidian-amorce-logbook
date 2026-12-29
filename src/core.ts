import bytes from "../core/target/wasm32-unknown-unknown/release/amorce_logbook.wasm";

export interface Task {
  title: string;
  done_at: string;
  steps_done: string[];
}

interface Exports {
  memory: WebAssembly.Memory;
  reserve(length: number): number;
  run(text: number, length: number): bigint;
  release(text: number, length: number): void;
}

/** The Rust part, in core/: it decides, and this plugin reads and writes the notes. */
export class Core {
  private constructor(private readonly rust: Exports) {}

  static async load(): Promise<Core> {
    const { instance } = await WebAssembly.instantiate(bytes);
    return new Core(instance.exports as unknown as Exports);
  }

  days(list: string): Record<string, Task[]> {
    return this.ask({ days: list }) as Record<string, Task[]>;
  }

  write(page: { note: string; heading: string; tasks: Task[]; steps: boolean }): string {
    return this.ask({ write: page }) as string;
  }

  private ask(question: unknown): unknown {
    const text = new TextEncoder().encode(JSON.stringify(question));
    const start = this.rust.reserve(text.length);
    new Uint8Array(this.rust.memory.buffer, start, text.length).set(text);
    const where = BigInt.asUintN(64, this.rust.run(start, text.length));
    const [address, length] = [Number(where >> 32n), Number(where & 0xffffffffn)];
    const answer = JSON.parse(new TextDecoder().decode(new Uint8Array(this.rust.memory.buffer, address, length))) as { ok?: unknown; problem?: string };
    this.rust.release(address, length);
    if (answer.problem !== undefined) throw new Error(answer.problem);
    return answer.ok;
  }
}
