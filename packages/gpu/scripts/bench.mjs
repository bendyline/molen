// What a frame costs, on one scene of many separate meshes:
//
//   - the mirror, in JavaScript: the part of a frame that stays in the page (or the web view);
//   - the engine, natively: drawing what the mirror described;
//   - in a browser on the same GPU: three.js's WebGLRenderer (what the page pays today),
//     three.js's WebGPURenderer, and the WebGPU API with nothing on top of it.
//
// In the engine repository, after `pnpm --filter @bendyline/molen-gpu build` and
// `cargo build --release` in `crates/`:
//
//   node packages/gpu/scripts/bench.mjs [meshes]             this machine, Chromium
//   node packages/gpu/scripts/bench.mjs --device [meshes]    a phone or emulator
//
// With `--device` the page is served on port 8765 for a browser or web view on the device to
// open and run by itself; it posts back what it measured. Over adb the port is forwarded to
// the device, and the engine is run there too if it has been built for Android
// (`cargo build --release -p molen-gpu-shot --target aarch64-linux-android`).
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { homedir, tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ACESFilmicToneMapping } from 'three';
import { SceneMirror } from '../dist/index.mjs';
import { BENCH_SIZE, benchScene } from './bench-scene.js';

const onDevice = process.argv.includes('--device');
const count = Number(process.argv.slice(2).find((arg) => /^\d+$/.test(arg)) ?? 5000);
const FRAMES = onDevice ? 120 : 300;
const PORT = 8765;
const here = dirname(fileURLToPath(import.meta.url));
const crates = join(here, '../../../crates/target');

const micros = (milliseconds) => (milliseconds * 1000).toFixed(0);
const perDraw = (ms, draws) => `${((ms * 1000) / draws).toFixed(3)} us a draw`;
const row = (name, value) => console.log(`${name.padEnd(58)} ${value}`);
const engineRow = (engine) =>
  row(
    `engine, native (${engine.backend}, ${engine.adapter})`,
    `${engine.renderMicroseconds.toFixed(0)} us (${perDraw(engine.renderMicroseconds / 1000, engine.draws)}), ${engine.frameMicroseconds.toFixed(0)} us until the GPU finished`,
  );
const browserRow = (name, result) =>
  row(
    name,
    result.error
      ? `not run: ${result.error}`
      : `${micros(result.renderMs)} us on the page (${perDraw(result.renderMs, result.calls)}), ${micros(result.frameMs)} us until the GPU finished`,
  );
const browserRows = (results) => {
  browserRow('three.js WebGLRenderer', results.benchWebGL);
  browserRow('three.js WebGPURenderer', results.benchThreeWebGPU);
  browserRow('the WebGPU API alone, hand-written', results.benchRawWebGPU);
  if (results.benchRawWebGPU.covered !== undefined)
    row(
      '  (its picture: boxes cover this share of it)',
      `${(results.benchRawWebGPU.covered * 100).toFixed(0)}%`,
    );
  if (results.benchWebGL.gpu) row('  GPU', results.benchWebGL.gpu);
};

// --- The stream the engine draws: the scene's first frame, mirrored here.
const { scene, camera, meshes } = benchScene(count);
const mirror = new SceneMirror({ toneMapping: ACESFilmicToneMapping });
let started = performance.now();
const first = mirror.sync(scene, camera, BENCH_SIZE);
const firstMs = performance.now() - started;
const scratch = join(tmpdir(), 'molen-gpu-bench');
mkdirSync(scratch, { recursive: true });
const stream = join(scratch, 'bench.stream');
writeFileSync(stream, first);

// --- The page, served to whichever browser runs it.
const threeBuild = dirname(createRequire(import.meta.url).resolve('three'));
const roots = { three: threeBuild, scene: here, dist: join(here, '../dist') };
const page = `<!doctype html><html><head><meta charset="utf-8"><title>bench</title>
<meta name="viewport" content="width=device-width, initial-scale=1">
<script type="importmap">{ "imports": {
  "three": "/three/three.module.js",
  "three/webgpu": "/three/three.webgpu.js",
  "@bendyline/molen-gpu": "/dist/index.mjs"
} }</script></head><body><script type="module" src="/scene/bench-page.js"></script></body></html>`;
let posted = () => {};
const results = new Promise((resolve) => {
  posted = resolve;
});
const server = createServer((request, response) => {
  const path = (request.url ?? '/').split('?')[0];
  try {
    if (path === '/') return response.writeHead(200, { 'content-type': 'text/html' }).end(page);
    if (path === '/result' && request.method === 'POST') {
      const chunks = [];
      request.on('data', (chunk) => chunks.push(chunk));
      request.on('end', () => {
        response.writeHead(204).end();
        posted(JSON.parse(Buffer.concat(chunks).toString('utf8')));
      });
      return;
    }
    const [, root, file] = path.match(/^\/(three|scene|dist)\/([\w.-]+)$/) ?? [];
    if (!root) throw new Error('not served');
    response
      .writeHead(200, { 'content-type': 'text/javascript' })
      .end(readFileSync(join(roots[root], file)));
  } catch {
    response.writeHead(404).end();
  }
});
await new Promise((resolve) => server.listen(onDevice ? PORT : 0, '127.0.0.1', resolve));

if (onDevice) {
  // --- A phone or emulator. WebGPU needs a trusted address, which 127.0.0.1 is: over adb the
  // device's own port 8765 is forwarded here.
  const adb = [
    process.env.ANDROID_HOME && join(process.env.ANDROID_HOME, 'platform-tools/adb'),
    join(homedir(), 'Library/Android/sdk/platform-tools/adb'),
  ].find((path) => path && existsSync(path));
  const run = (...args) => execFileSync(adb, args, { encoding: 'utf8' });
  let engine;
  if (adb && /\tdevice/.test(run('devices'))) {
    run('reverse', `tcp:${PORT}`, `tcp:${PORT}`);
    const tool = join(crates, 'aarch64-linux-android/release/molen-gpu-shot');
    if (existsSync(tool)) {
      run('push', tool, '/data/local/tmp/molen-gpu-shot');
      run('push', stream, '/data/local/tmp/bench.stream');
      const out = run(
        'shell',
        `cd /data/local/tmp && chmod +x molen-gpu-shot && ./molen-gpu-shot bench.stream bench.png --frames ${FRAMES}`,
      );
      engine = JSON.parse(out.trim().split('\n').pop());
    }
  }
  console.log(
    `Open http://127.0.0.1:${PORT}/?auto=${count}&frames=${FRAMES} in a browser or web view on the device. Waiting for it to report...`,
  );
  const report = await results;
  server.close();
  console.log(`\n${report.count} meshes, ${report.frames} frames each. Times are per frame.`);
  console.log(`${report.agent}\n`);
  const mirrored = report.results.benchMirror;
  if (mirrored.error) row('mirror', `not run: ${mirrored.error}`);
  else {
    row(
      'mirror: nothing changed',
      `${micros(mirrored.stillMs)} us  (${((mirrored.stillMs * 1000) / report.count).toFixed(3)} us a mesh)`,
    );
    row('mirror: every mesh moved', `${micros(mirrored.movingMs)} us`);
  }
  if (engine) engineRow(engine);
  else row('engine, native', 'not run: no Android build of molen-gpu-shot, or no device on adb');
  console.log('\nin the browser or web view on the device:');
  browserRows(report.results);
} else {
  // --- This machine. The mirror in Node (V8, as in Chromium and Electron).
  const tool = join(crates, 'release/molen-gpu-shot');
  if (!existsSync(tool))
    throw new Error('build the engine first: cargo build --release in crates/');
  for (let i = 0; i < 50; i++) mirror.sync(scene, camera, BENCH_SIZE);
  started = performance.now();
  for (let i = 0; i < FRAMES; i++) mirror.sync(scene, camera, BENCH_SIZE);
  const stillMs = (performance.now() - started) / FRAMES;

  // Every mesh moves every frame: the worst case for a scene of this size.
  let movedBytes = 0;
  started = performance.now();
  for (let i = 0; i < FRAMES; i++) {
    for (const mesh of meshes) mesh.position.y = Math.sin(i * 0.1 + mesh.position.x) * 0.2;
    movedBytes = mirror.sync(scene, camera, BENCH_SIZE).byteLength;
  }
  const movingMs = (performance.now() - started) / FRAMES;

  // What three.js itself spends keeping matrices current for those moves, with no mirror.
  started = performance.now();
  for (let i = 0; i < FRAMES; i++) {
    for (const mesh of meshes) mesh.position.y = Math.sin(i * 0.1 + mesh.position.x) * 0.2;
    scene.updateMatrixWorld();
  }
  const matricesMs = (performance.now() - started) / FRAMES;

  const engine = JSON.parse(
    execFileSync(tool, [stream, join(scratch, 'bench.png'), '--frames', String(FRAMES)], {
      encoding: 'utf8',
    }),
  );

  // Chromium on the real GPU, a tab for each renderer so one does not weigh on the next.
  const { chromium } = await import('playwright');
  const browser = await chromium.launch({
    headless: true,
    args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--enable-unsafe-webgpu'],
  });
  const problems = [];
  const inBrowser = async (name) => {
    const tab = await browser.newPage({ viewport: BENCH_SIZE });
    tab.on('pageerror', (error) => problems.push(String(error)));
    await tab.goto(`http://127.0.0.1:${server.address().port}`);
    await tab.waitForFunction('window.pageReady === true');
    const result = await tab.evaluate(
      ([fn, n, frames]) => window[fn](n, frames),
      [name, count, FRAMES],
    );
    await tab.close();
    return result;
  };
  const inPage = {};
  for (const name of ['benchWebGL', 'benchThreeWebGPU', 'benchRawWebGPU'])
    inPage[name] = await inBrowser(name);
  await browser.close();
  server.close();

  console.log(
    `${count} meshes, ${engine.draws} draws, ${FRAMES} frames each. Times are per frame.\n`,
  );
  row(
    'mirror: first frame (everything crosses)',
    `${firstMs.toFixed(1)} ms, ${(first.byteLength / 1024).toFixed(0)} KiB`,
  );
  row(
    'mirror: nothing changed',
    `${micros(stillMs)} us  (${((stillMs * 1000) / count).toFixed(3)} us a mesh)`,
  );
  row('mirror: every mesh moved', `${micros(movingMs)} us, ${(movedBytes / 1024).toFixed(0)} KiB`);
  row('  of which three.js updating its own matrices', `${micros(matricesMs)} us`);
  engineRow(engine);
  console.log('\nin Chromium, on the same GPU:');
  browserRows(inPage);
  if (problems.length > 0) console.log(`\npage errors: ${problems.join(' | ')}`);
}
