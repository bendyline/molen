// Run in examples/world-explorer with built libraries and hardware Chrome.
// node test/performance/run-ground-study.mjs [--timing]
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { chromium } from 'playwright';
import { PNG } from 'pngjs';
import { createServer } from 'vite';

const out = resolve('.artifacts/ground-study', new Date().toISOString().replaceAll(':', '-'));
await mkdir(out, { recursive: true });
console.log(out);
const server = await createServer({
  root: process.cwd(),
  server: { host: '127.0.0.1', port: 0, watch: null },
  logLevel: 'error',
  plugins: [
    {
      name: 'ground-study',
      configureServer(s) {
        s.middlewares.use((req, res, next) => {
          if (req.url !== '/study') return next();
          res.setHeader('Content-Type', 'text/html');
          res.end(
            '<link rel="icon" href="data:,"><style>body{margin:0}</style><canvas></canvas><script type=module>import {setup} from "/test/performance/ground-study.mjs";window.setup=setup;</script>',
          );
        });
      },
    },
  ],
});
const browser = await chromium.launch({
  channel: 'chrome',
  headless: true,
  args: ['--enable-unsafe-webgpu', '--ignore-gpu-blocklist', '--use-angle=d3d11'],
});
// Compare each meadow with its own ground-only frame. This isolates the
// silhouette of the 3D blades from any change in the underlying material.
function changedPixels(a, b) {
  let changed = 0;
  for (let i = 0; i < a.length; i += 4) {
    if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 24)
      changed++;
  }
  return changed;
}
const report = {};
try {
  await server.listen();
  for (const backend of ['webgl', 'webgpu']) {
    const width = 960,
      height = 540;
    const page = await browser.newPage({ viewport: { width, height } });
    const errors = [];
    page.on('pageerror', (e) => {
      console.error(e.message);
      errors.push(e.message);
    });
    page.on('console', (m) => {
      if (m.type() === 'error' || /validation error/i.test(m.text())) {
        console.error(m.text().slice(0, 480));
        errors.push(m.text());
      }
    });
    const capture = async (id) =>
      PNG.sync.read(await page.screenshot({ path: resolve(out, `${backend}-${id}.png`) })).data;
    await page.goto(`http://127.0.0.1:${server.httpServer.address().port}/study`);
    await page.waitForFunction(() => !!window.setup);
    await page.evaluate(
      async (args) => {
        window.study = await window.setup(args);
      },
      { backend, width, height },
    );
    const detail = {};
    let roots, meadow;
    for (const id of ['meadow', 'scrub', 'overlook', 'pavement', 'roots', 'shift']) {
      detail[id] = await page.evaluate((id) => window.study.frame(id), id);
      const data = await capture(id);
      if (id === 'meadow') meadow = data;
      if (id === 'roots') roots = data;
      if (id === 'shift') assert(data.equals(roots), 'Grass moved after an origin wrap');
    }
    if (process.argv.includes('--timing')) {
      for (const id of ['meadow', 'scrub', 'pavement']) {
        detail[id].timing = await page.evaluate((id) => window.study.measure(id), id);
      }
    }
    await page.evaluate(async () => {
      window.progress = await window.study.transition();
    });
    let prev;
    const deltas = [];
    for (const [i, t] of [0, 0.25, 0.5, 0.75, 1].entries()) {
      const active = await page.evaluate((t) => window.progress(t), t);
      const pixels = await capture(`lod${i}`);
      if (prev) deltas.push({ active, changed: changedPixels(pixels, prev) });
      prev = pixels;
    }
    const bladePixels = changedPixels(meadow, roots);
    report[backend] = { detail, bladePixels, deltas };
    console.log(backend, detail.meadow, bladePixels, deltas);
    assert(bladePixels > 50000, 'Expected a visible spread of grass at eye level');
    const total = deltas.reduce((sum, d) => sum + d.changed, 0);
    assert(total > 1000, 'No visible change at the handoff');
    assert.deepEqual(
      deltas.map((d) => d.active),
      [10, 10, 10, 0],
    );
    for (const { changed } of deltas) {
      assert(changed > total * 0.18 && changed < total * 0.32, 'Abrupt LOD change');
    }
    assert.deepEqual(errors, []);
    await page.close();
  }
  await writeFile(resolve(out, 'results.json'), JSON.stringify(report, null, 2));
} finally {
  await browser.close();
  await server.close();
}
