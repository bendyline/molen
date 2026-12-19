// Biome's formatting for text a script generates, so a generated file is lint-clean as written.
//
// Biome reads its stdin from a temporary file, never from a pipe Node writes into (execFileSync's
// `input`). On macOS that piped hand-off now and then never delivers end-of-input: Biome waits on
// stdin at 0% CPU for hours, and so does the build. `cat` hangs the same way, so it is not Biome's
// doing. A file always ends.
import { execFileSync } from 'node:child_process';
import { closeSync, mkdtempSync, openSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const BIOME = join(ROOT, 'node_modules/@biomejs/biome/bin/biome');
// Biome measures the input, which JSON.stringify's indentation makes about 1.7x the formatted
// file, so this is higher than biome.json's 16 MiB limit for files on disk.
const MAX_BYTES = 64 * 1024 * 1024;
const ATTEMPTS = 2;

/**
 * `input` as `biome format` writes it, with `path` naming the file it stands for (Biome picks the
 * language and the biome.json rules by it). The largest catalog takes about 4 s; `timeoutMs` is a
 * backstop for a hung Biome, which is run once more before this throws. `biome` is for tests.
 */
export function biomeFormat(input, path, { biome = BIOME, timeoutMs = 120_000 } = {}) {
  const directory = mkdtempSync(join(tmpdir(), 'molen-format-'));
  try {
    const inputPath = join(directory, 'input');
    writeFileSync(inputPath, input);
    for (let attempt = 1; ; attempt++) {
      // Opened for each attempt: a descriptor keeps the position the last one read to.
      const stdin = openSync(inputPath, 'r');
      try {
        const output = execFileSync(
          process.execPath,
          [biome, 'format', `--files-max-size=${MAX_BYTES}`, '--stdin-file-path', path],
          {
            // Biome looks for biome.json from here, wherever the caller was started.
            cwd: ROOT,
            stdio: [stdin, 'pipe', 'inherit'],
            encoding: 'utf8',
            maxBuffer: MAX_BYTES,
            timeout: timeoutMs,
          },
        );
        // Biome can pass over oversized or ignored stdin with exit code 0. Never let a caller
        // replace a file with that.
        if (!output.trim()) throw new Error(`Biome produced no output for ${path}`);
        return output;
      } catch (error) {
        if (error.code !== 'ETIMEDOUT') throw error;
        if (attempt === ATTEMPTS)
          throw new Error(
            `Biome hung on ${path}: no result in ${timeoutMs / 1000}s, ${ATTEMPTS} times`,
            { cause: error },
          );
      } finally {
        closeSync(stdin);
      }
    }
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
}
