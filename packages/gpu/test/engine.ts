// Test support: draw a scene stream with the engine's headless tool and read the picture back.
//
// The tool is a Rust binary (`crates/molen-gpu-shot`), built with `cargo build --release` in
// `crates/`. A checkout that has not built it skips the tests that need it.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PNG } from 'pngjs';

const crates = fileURLToPath(new URL('../../../crates/', import.meta.url));

/** The headless tool, or undefined where it has not been built. */
export const shotTool: string | undefined = [
  process.env.MOLEN_GPU_SHOT,
  join(crates, 'target/release/molen-gpu-shot'),
  join(crates, 'target/debug/molen-gpu-shot'),
].find((path): path is string => path !== undefined && existsSync(path));

/** What the tool reports about a frame. */
export interface ShotStats {
  width: number;
  height: number;
  commands: number;
  commits: number;
  draws: number;
  triangles: number;
  culled: number;
  pipelines: number;
  milliseconds: number;
  backend: string;
  adapter: string;
}

export interface Shot {
  stats: ShotStats;
  width: number;
  height: number;
  /** RGBA8, rows from the top. */
  pixels: Uint8Array;
  /** The color at a place given as fractions of the picture's width and height. */
  at(u: number, v: number): [number, number, number, number];
  /** Where the picture was written. */
  file: string;
}

const scratch = join(tmpdir(), 'molen-gpu-tests');
/** Pictures worth looking at are kept under the repository's ignored `.artifacts`. */
const kept = fileURLToPath(new URL('../../../.artifacts/gpu/', import.meta.url));

/**
 * Draw the scene a run of stream chunks builds. `name` names the picture; `keep` writes it under
 * `.artifacts/gpu/` instead of the system's temporary directory.
 */
export function shoot(chunks: readonly Uint8Array[], name: string, keep = false): Shot {
  if (!shotTool) throw new Error('molen-gpu-shot is not built');
  const directory = keep ? kept : scratch;
  mkdirSync(directory, { recursive: true });
  mkdirSync(scratch, { recursive: true });
  const stream = join(scratch, `${name}.stream`);
  const file = join(directory, `${name}.png`);
  writeFileSync(stream, Buffer.concat(chunks));
  const stats = JSON.parse(
    execFileSync(shotTool, [stream, file], { encoding: 'utf8' }),
  ) as ShotStats;
  const png = PNG.sync.read(readFileSync(file));
  const pixels = new Uint8Array(png.data.buffer, png.data.byteOffset, png.data.byteLength);
  return {
    stats,
    width: png.width,
    height: png.height,
    pixels,
    file,
    at(u, v) {
      const x = Math.min(png.width - 1, Math.max(0, Math.floor(u * png.width)));
      const y = Math.min(png.height - 1, Math.max(0, Math.floor(v * png.height)));
      const i = (y * png.width + x) * 4;
      return [
        pixels[i] as number,
        pixels[i + 1] as number,
        pixels[i + 2] as number,
        pixels[i + 3] as number,
      ];
    },
  };
}

/** The commands in a stream chunk, in order: each opcode and its payload's length in bytes. */
export function commands(chunk: Uint8Array): { op: number; length: number }[] {
  const view = new DataView(chunk.buffer, chunk.byteOffset, chunk.byteLength);
  const out: { op: number; length: number }[] = [];
  for (let at = 0; at < chunk.byteLength; ) {
    const length = view.getUint32(at + 4, true);
    out.push({ op: view.getUint16(at, true), length });
    at = (at + 8 + length + 7) & ~7;
  }
  return out;
}

/** The opcodes of the commands in a stream chunk, in order. */
export function opcodes(chunk: Uint8Array): number[] {
  return commands(chunk).map((command) => command.op);
}
