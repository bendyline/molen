/**
 * From examples/world-explorer after a library build, run
 * node test/performance/run-graphics-effects.mjs [night canal wake hills fade visibility]
 * Exercises production shaders in hardware Chrome. Captures stay local.
 */
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { chromium } from 'playwright';
import { PNG } from 'pngjs';
import { createServer } from 'vite';

const output = resolve(
  '.artifacts/graphics-effects',
  new Date().toISOString().replaceAll(':', '-'),
);
await mkdir(output, { recursive: true });
console.log(output);
const requested = process.argv.slice(2);
const scenes = ['night', 'canal', 'wake', 'hills', 'fade', 'visibility'];
for (const s of requested) assert(scenes.includes(s), s);
const w = 1080,
  h = 600;
const server = await createServer({
  root: process.cwd(),
  server: { port: 0, host: '127.0.0.1', watch: null },
  logLevel: 'error',
  plugins: [
    {
      name: 'effects',
      configureServer(s) {
        s.middlewares.use((req, res, next) => {
          if (req.url !== '/study') return next();
          res.setHeader('Content-Type', 'text/html');
          res.end(
            '<link rel="icon" href="data:,"><style>body{margin:0}</style><canvas></canvas><script type=module>import {setup} from "/test/performance/graphics-scenes.mjs";window.setup=setup;</script>',
          );
        });
      },
    },
  ],
});
const browser = await chromium.launch({
  headless: true,
  channel: 'chrome',
  args: ['--enable-unsafe-webgpu', '--ignore-gpu-blocklist', '--use-angle=d3d11'],
});
const report = [];
try {
  await server.listen();
  for (const scene of requested.length ? requested : scenes) {
    for (const backend of scene === 'visibility' ? ['webgpu'] : ['webgl', 'webgpu']) {
      const page = await browser.newPage({ viewport: { width: w, height: h } });
      const errors = [];
      page.on('pageerror', (e) => {
        errors.push(e.message);
        console.error(e.message);
      });
      page.on('console', (m) => {
        if (m.type() === 'error' || /validation error/i.test(m.text())) {
          errors.push(m.text());
          console.error(m.text());
        }
      });
      await page.goto(`http://127.0.0.1:${server.httpServer.address().port}/study`);
      await page.waitForFunction(() => window.setup !== undefined);
      await page.evaluate(
        async (args) => {
          window.pass = await window.setup(args);
        },
        { backend, w, h, scene },
      );
      const images = [],
        results = [];
      for (const on of [false, true]) {
        results.push(await page.evaluate((enable) => window.pass(enable), on));
        images.push(
          PNG.sync.read(
            await page.screenshot({
              path: resolve(output, `${scene}-${backend}-${on ? 'after' : 'before'}.png`),
            }),
          ).data,
        );
      }
      const [a, b] = images;
      let changed = 0;
      for (let i = 0; i < a.length; i += 4) {
        if (
          Math.max(
            Math.abs(a[i] - b[i]),
            Math.abs(a[i + 1] - b[i + 1]),
            Math.abs(a[i + 2] - b[i + 2]),
          ) > 3
        )
          changed++;
      }
      const stats = { scene, backend, changed };
      if (scene === 'canal') {
        // A scoping mistake in the nested TSL grid loops kept only the
        // first (or last) reflection despite all four diffuse lights.
        const lift = (x, channel) => {
          let sum = 0;
          for (let row = 390; row < 505; row++)
            for (let col = x; col < x + 130; col++) {
              const i = (row * w + col) * 4 + channel;
              sum += b[i] - a[i];
            }
          return sum / (115 * 130);
        };
        stats.warm = lift(185, 0);
        stats.cool = lift(780, 2);
        assert(stats.warm > 20 && stats.cool > 12, JSON.stringify(stats));
      }
      if (scene === 'fade') {
        stats.coverage = images.map((bytes) => {
          let count = 0,
            gaps = 0;
          for (let i = 0; i < bytes.length; i += 4) {
            count += Number(bytes[i] > 127);
            gaps += Number(bytes[i] <= 127 && bytes[i + 2] <= 127);
          }
          assert.equal(gaps, 0, 'LOD handover exposed the background');
          return count / (w * h);
        });
        stats.coverage.forEach((share, i) => {
          assert(Math.abs(share - (i ? 0.75 : 0.25)) < 0.002, JSON.stringify(stats));
        });
      } else if (scene === 'visibility') {
        stats.draws = results;
        assert(results[1].visible > 0 && results[1].visible < results[0].visible / 4);
        assert.deepEqual(a.equals(b), true, 'Visibility lost or changed pixels');
      } else assert(changed > 100, JSON.stringify(stats));
      assert.deepEqual(errors, []);
      console.log(stats);
      report.push(stats);
      await page.close();
    }
  }
  await writeFile(resolve(output, 'results.json'), JSON.stringify(report, null, 2));
} finally {
  await browser.close();
  await server.close();
}
