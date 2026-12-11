// Parity: one scene, drawn by three.js's WebGLRenderer in a browser and by the GPU engine, and
// the two pictures compared. This is the test of "looks the same": the engine's lighting, tone
// mapping, fog and color handling are ports of three.js's, and here they are held to it.
//
// The pictures and their difference are kept under `.artifacts/gpu/` to look at.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer, type Server } from 'node:http';
import { createRequire } from 'node:module';
import type { AddressInfo } from 'node:net';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { type Browser, chromium } from 'playwright';
import { PNG } from 'pngjs';
import { ACESFilmicToneMapping } from 'three';
import { afterAll, beforeAll, expect, test } from 'vitest';
import { SceneMirror } from '../../src/index.js';
import { shoot, shotTool } from '../engine.js';
import { SHOWCASE_SIZE, showcaseScene } from '../scenes/showcase.js';

const threeBuild = dirname(createRequire(import.meta.url).resolve('three'));
const scenes = fileURLToPath(new URL('../scenes/', import.meta.url));
const kept = fileURLToPath(new URL('../../../../.artifacts/gpu/', import.meta.url));

const PAGE = `<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <title>molen-gpu parity</title>
    <script type="importmap">{ "imports": { "three": "/three/three.module.js" } }</script>
  </head>
  <body>
    <script type="module">
      import * as THREE from 'three';
      import { SHOWCASE_SIZE, showcaseScene } from '/scenes/showcase.js';
      window.renderShowcase = () => {
        const { scene, camera } = showcaseScene();
        const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
        renderer.setPixelRatio(1);
        renderer.setSize(SHOWCASE_SIZE.width, SHOWCASE_SIZE.height, false);
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.render(scene, camera);
        return renderer.domElement.toDataURL('image/png');
      };
      window.pageReady = true;
    </script>
  </body>
</html>`;

let server: Server;
let browser: Browser;
let origin = '';

beforeAll(async () => {
  // Without the engine's tool there is nothing to compare, and no reason to start a browser.
  if (!shotTool) return;
  server = createServer((request, response) => {
    const path = (request.url ?? '/').split('?')[0] as string;
    try {
      if (path === '/') {
        response.writeHead(200, { 'content-type': 'text/html' }).end(PAGE);
        return;
      }
      const [, root, file] = path.match(/^\/(three|scenes)\/([\w.-]+)$/) ?? [];
      if (!root || !file) throw new Error('not served');
      response
        .writeHead(200, { 'content-type': 'text/javascript' })
        .end(readFileSync(join(root === 'three' ? threeBuild : scenes, file)));
    } catch {
      response.writeHead(404).end();
    }
  });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  // The software rasterizer the repository's other browser suites use: the same on any machine.
  browser = await chromium.launch({
    headless: true,
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
  });
});

afterAll(async () => {
  await browser?.close();
  if (server) await new Promise((resolve) => server.close(resolve));
});

/** How far two pictures of one size are apart, in 8-bit levels. */
function compare(a: PNG, b: PNG): { mean: number; over: number; diff: PNG } {
  const diff = new PNG({ width: a.width, height: a.height });
  let sum = 0;
  let over = 0;
  for (let i = 0; i < a.data.length; i += 4) {
    let worst = 0;
    for (let k = 0; k < 3; k++) {
      const d = Math.abs((a.data[i + k] as number) - (b.data[i + k] as number));
      sum += d;
      worst = Math.max(worst, d);
      diff.data[i + k] = Math.min(255, d * 8);
    }
    diff.data[i + 3] = 255;
    if (worst > 12) over++;
  }
  const pixels = a.width * a.height;
  return { mean: sum / (pixels * 3), over: over / pixels, diff };
}

test.skipIf(!shotTool)('a lit town block looks the same as three.js draws it', async () => {
  const page = await browser.newPage({ viewport: SHOWCASE_SIZE });
  const messages: string[] = [];
  page.on('console', (message) => messages.push(message.text()));
  page.on('pageerror', (error) => messages.push(String(error)));
  await page.goto(origin);
  await page
    .waitForFunction('window.pageReady === true', undefined, { timeout: 30_000 })
    .catch((error) => {
      throw new Error(`the page did not load: ${messages.join(' | ') || error}`);
    });
  const url = (await page.evaluate('window.renderShowcase()')) as string;
  await page.close();
  const three = PNG.sync.read(Buffer.from(url.slice(url.indexOf(',') + 1), 'base64'));

  const { scene, camera } = showcaseScene();
  const mirror = new SceneMirror({ toneMapping: ACESFilmicToneMapping });
  const shot = shoot([mirror.sync(scene, camera, SHOWCASE_SIZE)], 'parity-engine', true);
  const engine = PNG.sync.read(readFileSync(shot.file));

  expect([engine.width, engine.height]).toEqual([three.width, three.height]);
  const { mean, over, diff } = compare(three, engine);
  mkdirSync(kept, { recursive: true });
  writeFileSync(join(kept, 'parity-three.png'), PNG.sync.write(three));
  writeFileSync(join(kept, 'parity-diff.png'), PNG.sync.write(diff));
  console.log(
    `parity: mean difference ${mean.toFixed(3)} levels, ${(over * 100).toFixed(2)}% of pixels over 12 levels`,
  );
  // Measured in December 2026: 0.13 levels and 0.5% of pixels. Flat areas agree to a level; what
  // differs is the edges, where the two rasterizers place their samples differently.
  expect(mean).toBeLessThan(0.5);
  expect(over).toBeLessThan(0.015);
});
