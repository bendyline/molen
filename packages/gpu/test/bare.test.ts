// three.js as a scene graph with no browser under it. molen keeps three.js as the way it
// describes a scene on the strength of this: the scene-graph half of three.js, and the mirror,
// need nothing a browser or Node provides, so the same code can run in a JavaScript engine
// embedded in a native app.
//
// The scene and the mirror are bundled into one script and run in an empty V8 context with a
// tripwire on every host global, and then in whichever bare engines this machine has: macOS's
// own JavaScriptCore with its JIT off (what a native iOS app gets) and QuickJS.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { build } from 'esbuild';
import { ACESFilmicToneMapping } from 'three';
import { beforeAll, expect, test } from 'vitest';
import { SceneMirror } from '../src/index.js';
import { shoot, shotTool } from './engine.js';
import { SHOWCASE_SIZE, showcaseScene } from './scenes/showcase.js';

/** What a browser or Node would put in the global scope. */
const HOST_GLOBALS = [
  'window',
  'self',
  'document',
  'navigator',
  'location',
  'console',
  'performance',
  'requestAnimationFrame',
  'cancelAnimationFrame',
  'setTimeout',
  'clearTimeout',
  'setInterval',
  'queueMicrotask',
  'structuredClone',
  'fetch',
  'XMLHttpRequest',
  'URL',
  'Blob',
  'TextDecoder',
  'TextEncoder',
  'crypto',
  'AbortController',
  'Image',
  'ImageData',
  'ImageBitmap',
  'createImageBitmap',
  'OffscreenCanvas',
  'HTMLCanvasElement',
  'HTMLImageElement',
  'HTMLVideoElement',
  'VideoFrame',
  'CustomEvent',
  'Event',
  'EventTarget',
  'Worker',
  'MessageChannel',
  'process',
  'Buffer',
  'global',
  'require',
  'module',
  '__THREE_DEVTOOLS__',
  'WebGLRenderingContext',
  'WebGL2RenderingContext',
  'AudioContext',
  'atob',
  'btoa',
];

interface BareResult {
  streamBytes: number;
  stillBytes: number;
  movedBytes: number;
  warnings: string[];
  firstSyncMs: number;
}

/** A JavaScript engine's command-line shell, with none of a page's globals. */
interface Shell {
  name: string;
  /** Where it is on this machine, if it is. */
  command: string | undefined;
  args: string[];
  /** Script that gives the bundle its two hooks out of what this shell has. */
  prelude: string;
}

const onPath = (name: string): string | undefined =>
  [...(process.env.PATH ?? '').split(':'), '/opt/homebrew/bin', '/usr/local/bin']
    .map((directory) => join(directory, name))
    .find((path) => existsSync(path));

const macJsc = '/System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc';

const SHELLS: Shell[] = [
  {
    // No window, document, console, fetch or timers of a page.
    name: 'JavaScriptCore without its JIT',
    command: existsSync(macJsc) ? macJsc : undefined,
    args: ['--useJIT=false'],
    prelude: 'globalThis.__emit = print; globalThis.__now = () => preciseTime() * 1000;',
  },
  {
    // An interpreter with a console and a clock, and nothing else of a page.
    name: 'QuickJS',
    command: onPath('qjs'),
    args: [],
    prelude: 'globalThis.__emit = print; globalThis.__now = () => performance.now();',
  },
];

let bundle = '';
beforeAll(async () => {
  const built = await build({
    entryPoints: [fileURLToPath(new URL('./bare/entry.js', import.meta.url))],
    bundle: true,
    format: 'iife',
    platform: 'neutral',
    mainFields: ['module', 'main'],
    target: 'es2022',
    write: false,
    logLevel: 'silent',
  });
  bundle = built.outputFiles[0]?.text ?? '';
});

function parse(lines: readonly string[]): { result: BareResult; stream: Uint8Array } {
  const result = lines.find((line) => line.startsWith('RESULT '));
  const stream = lines.find((line) => line.startsWith('STREAM '));
  if (!result || !stream)
    throw new Error(`the script did not report: ${lines.join('\n').slice(0, 400)}`);
  return {
    result: JSON.parse(result.slice(7)) as BareResult,
    stream: Uint8Array.from(Buffer.from(stream.slice(7), 'hex')),
  };
}

test('three.js and the mirror run with nothing but the language itself', () => {
  const lines: string[] = [];
  const read = new Set<string>();
  const sandbox: Record<string, unknown> = {
    __emit: (line: string) => lines.push(line),
    __now: () => performance.now(),
  };
  // Reading a host global, even behind a `typeof` guard, is recorded; each reads as undefined.
  for (const name of HOST_GLOBALS)
    Object.defineProperty(sandbox, name, {
      get: () => {
        read.add(name);
        return undefined;
      },
    });
  vm.runInContext(bundle, vm.createContext(sandbox));
  const { result } = parse(lines);
  expect(result.warnings).toEqual([]);
  expect(result.streamBytes).toBeGreaterThan(100_000);
  expect(result.stillBytes).toBe(16);
  expect(result.movedBytes).toBe(80 + 16);
  // three.js looks for two things, each behind a guard, and uses neither when it is absent: a
  // second copy of itself on `window`, and its developer tools.
  expect([...read].sort()).toEqual(['__THREE_DEVTOOLS__', 'window']);
});

for (const shell of SHELLS) {
  test.skipIf(!shell.command)(`${shell.name} builds the same scene, to the pixel`, () => {
    const directory = join(tmpdir(), 'molen-gpu-tests');
    mkdirSync(directory, { recursive: true });
    const script = join(directory, `bare-${shell.name.replaceAll(' ', '-')}.js`);
    writeFileSync(script, `${shell.prelude}\n${bundle}`);
    const out = execFileSync(shell.command as string, [...shell.args, script], {
      encoding: 'utf8',
      maxBuffer: 64 * 1024 * 1024,
    });
    const { result, stream } = parse(out.split('\n'));
    expect(result.warnings).toEqual([]);
    expect(result.stillBytes).toBe(16);
    expect(result.movedBytes).toBe(80 + 16);

    // The same scene mirrored here, in Node.
    const { scene, camera } = showcaseScene();
    const here = new SceneMirror({ toneMapping: ACESFilmicToneMapping }).sync(
      scene,
      camera,
      SHOWCASE_SIZE,
    );
    expect(stream.byteLength).toBe(here.byteLength);
    if (!shotTool) return;
    const a = shoot([here], 'bare-node');
    const b = shoot([stream], `bare-${shell.name.replaceAll(' ', '-')}`);
    let worst = 0;
    for (let i = 0; i < a.pixels.length; i++)
      worst = Math.max(worst, Math.abs((a.pixels[i] as number) - (b.pixels[i] as number)));
    // Two engines may round a sine differently in its last bit; no more than that.
    expect(worst).toBeLessThanOrEqual(1);
  });
}
