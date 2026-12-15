/**
 * Compare the same streamed view on the two backends, then alternate shadow/group policy
 * inside one page. See GRAPHICS.md and docs/graphics/. Tests the built renderer.
 *
 * node test/performance/run-graphics-review.mjs phone phoneGpu --stream
 * node test/performance/run-graphics-review.mjs gl gpu full
 * node test/performance/run-graphics-review.mjs gl gpu --clouds
 * node test/performance/run-graphics-review.mjs gl gpu --sunny --sky
 * node test/performance/run-graphics-review.mjs gpu raw --sunny --alternate
 * node test/performance/run-graphics-review.mjs street keep
 * node test/performance/run-graphics-review.mjs restore --sunny
 * node test/performance/run-graphics-review.mjs street streetGpu --census
 */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { PNG } from 'pngjs';
import { createServer } from 'vite';

const root = fileURLToPath(new URL('../../', import.meta.url));
const args = process.argv.slice(2);
const cases = new Map([
  ['gl', { backend: 'webgl' }],
  ['walked', { backend: 'webgl', drawLists: 0 }],
  ['gpu', { backend: 'webgpu', compact: 1 }],
  ['full', { backend: 'webgpu' }],
  ['raw', { backend: 'webgpu', compact: 1, gpuOptimizations: 0 }],
  ['phone', { backend: 'webgl', lowMemory: 1, tier: 1 }],
  ['phoneGpu', { backend: 'webgpu', lowMemory: 1, tier: 1 }],
  ['restore', { backend: 'webgl', lowMemory: 1, tier: 1 }],
]);
const alternate = args.includes('--alternate');
const sunny = args.includes('--sunny');
const clouds = args.includes('--clouds');
const fair = clouds || args.includes('--fair');
assert(!(sunny && fair), 'Select one weather preset');
const stream = args.includes('--stream');
const census = args.includes('--census');
const sky = args.includes('--sky');
const streetCases = new Set(['street', 'streetGpu', 'keep']);
const names = args.filter(
  (a) =>
    !['--alternate', '--sunny', '--fair', '--sky', '--census', '--clouds', '--stream'].includes(a),
);
assert(
  !clouds || names.every((name) => name === 'gl' || name === 'gpu'),
  'Use gl or gpu with --clouds',
);
assert(!(alternate || sky) || sunny, 'Use --sunny for static pixel comparisons');
assert(
  !names.includes('restore') || (sunny && !sky && !alternate && names.length === 1),
  'Use restore --sunny on its own',
);
assert(
  !alternate || (!sky && names.every((n) => cases.has(n))),
  'Alternate shadow policies on Explorer cases',
);
assert(
  names.length && names.every((n) => cases.has(n) || (streetCases.has(n) && !sunny)),
  'Choose a backend or street experiment. --sunny applies to Explorer only.',
);
assert(
  !census || names.every((n) => streetCases.has(n)),
  '--census samples Earth street cases only',
);
assert.equal(new Set(names).size, names.length, 'Run each case once per invocation');
const packs = await readFile(resolve(root, 'public/packs/index.json'));
const packHash = createHash('sha256').update(packs).digest('hex');
const output = resolve(
  root,
  '.artifacts/graphics-review',
  new Date().toISOString().replaceAll(':', '-'),
);

// The intervention is deliberately local to this experiment. Fail on a changed build
// rather than silently measuring an unchanged renderer. Never write to a package's dist.
function edit(code, anchor, replacement) {
  assert.equal(code.split(anchor).length, 2, `Recheck the graphics probe at ${anchor}`);
  return code.replace(anchor, replacement);
}

function instrument(code, id) {
  if (id.endsWith('/world-explorer/src/main.ts')) {
    const anchor = 'probe.molenFlightProbe =';
    // The built stream keeps these as TypeScript private fields. Observe the real
    // handoffs without an extra per-frame walk over the scene.
    const monitor = stream
      ? `
      const terrain = pyramidEarth.stream;
      const fades = terrain.layerFades;
      const totals = { offered: 0, faded: 0, largestCut: 0, peakActive: 0, passes: 0 };
      if (!fades?.pending || !fades.commit) throw Error('Check stream instrumentation');
      const commit = fades.commit.bind(fades);
      fades.commit = (...args) => {
        const changed = fades.pending.length, previous = fades.size;
        const result = commit(...args);
        if (changed) {
          totals.passes++;
          totals.offered += changed;
          totals.faded += fades.size - previous;
          totals.largestCut = Math.max(totals.largestCut, changed - (fades.size - previous));
          totals.peakActive = Math.max(totals.peakActive, fades.size);
        }
        return result;
      };
      globalThis.review.handoffs = () => ({...totals});
      let sampleAt = 0;
      globalThis.review.reset = () => {
        sampleAt=0;
        for(const key of Object.keys(totals)) totals[key]=0;
      };
      globalThis.review.streaming = () => {
        const p = terrain.pressure(), q = viewer.renderer.admission;
        const now = performance.now(), measure = now >= sampleAt;
        if (measure) sampleAt = now + 200;
        return { queue: q.pendingBytes + q.reservedBytes, resident: p.residentBytes,
          displayed: p.displayedBytes, fading: fades.size,
          ...(measure ? { near:terrain.viewCoverage([3000])[0] } : {}) };
      };
    `
      : '';
    return edit(
      code,
      anchor,
      `
    globalThis.review = {
      renderer: viewer.renderer,
      gpu: () => lastGpuMs,
      terrain: () => pyramidEarth.stream.stats(),
      structures: () => worldgen?.structureStats(),
      fly: () => { autopilotClock = performance.now(); autopilot.startSeconds = 0; }
    };
    ${monitor}
    ${anchor}`,
    );
  }
}

// Mount the public Earth view with a fixed low-memory ceiling.
function streetExperiment(code, id, name) {
  if (id.endsWith('/earth-view/src/main.ts')) {
    const mount = 'const view = await mountEarthView({';
    return edit(
      code,
      mount,
      `${mount}
      backend: '${name === 'streetGpu' ? 'webgpu' : 'webgl'}',
      lowMemory: true, maxQualityLevel: 0, releaseUploadedGeometry: ${name !== 'keep'},`,
    );
  }
  if (!id.endsWith('/earth/dist/client.mjs')) return;
  const anchor = 'const renderer = viewer.renderer;';
  return edit(
    code,
    anchor,
    `${anchor}
    globalThis.budgetForReview = terrainBudget;
    globalThis.streetReview = () => ({
      backend: renderer.backend, software: renderer.softwareRasterizer,
      queuedBytes: renderer.admission.pendingBytes + renderer.admission.reservedBytes,
    });`,
  );
}

async function streetSample(page, start, name) {
  await page.waitForFunction(
    () =>
      !!window.__earthView ||
      document.querySelector('#message')?.innerText.includes('could not load'),
    undefined,
    { timeout: 60000 },
  );
  const budget = await page.evaluate(() => window.budgetForReview());
  console.log(
    'Tile and layer concurrency',
    budget.maxConcurrentLoads,
    budget.maxConcurrentLayerLoads,
  );
  const trace = [];
  let idle = 0;
  while (idle < 5 && Date.now() - start < 120000) {
    // Full scene walks affect timing. Request them only in a separate memory run.
    const row = await page.evaluate((sampleOwners) => {
      const s = window.__earthView.stats({ resources: sampleOwners });
      return {
        at: performance.now(),
        level: s.worldQualityLevel,
        tiles: s.displayedTiles,
        triangles: s.triangles,
        loading: s.loadingTiles + (s.structures?.loading ?? 0) + (s.structures?.queued ?? 0),
        displayedBytes: s.terrainMemory?.displayedBytes,
        residentBytes: s.terrainMemory?.residentBytes,
        ...window.streetReview(),
        heap: performance.memory?.usedJSHeapSize,
        ...(sampleOwners ? { resources: s.resources } : {}),
      };
    }, census);
    trace.push(row);
    idle = row.tiles && row.loading === 0 && row.triangles > 20000 ? idle + 1 : 0;
    await page.waitForTimeout(500);
  }
  assert.equal(idle, 5, 'Unsettled street');
  await page.waitForTimeout(5200);
  const result = await page.evaluate(() => ({
    stats: window.__earthView.stats({ resources: true }),
    camera: window.__earthView.getCamera(),
  }));
  const s = result.stats;
  assert.equal(s.mode, 'walk');
  assert.equal(s.worldQualityLevel, 0);
  assert.equal(s.loadingTiles + s.failedTiles + (s.structures?.failed ?? 0), 0);
  assert.equal(budget.maxConcurrentLoads, 4);
  assert.equal(budget.maxConcurrentLayerLoads, 6);
  assert.equal(budget.maxPendingBytes, 4 * 1048576);
  assert.equal(budget.maxSpeculativeTiles, 16);
  assert.equal(trace.at(-1).backend, name === 'streetGpu' ? 'webgpu' : 'webgl');
  assert.equal(trace.at(-1).software, false);
  console.log(name, s.drawCalls, s.triangles, 'CPU buffers (MiB)', mib(s.resources.cpuBufferBytes));
  const image = PNG.sync.read(
    await page.screenshot({ path: resolve(output, `${name}.png`), scale: 'css' }),
  );
  // A small change in the ground under this walker once buried the front steps.
  // Count dark stair risers and the blue shop sign in two unobscured CSS-pixel crops.
  const count = (x, y, w, h, test) => {
    let n = 0;
    for (let row = y; row < y + h; row++)
      for (let col = x; col < x + w; col++) {
        const i = 4 * (row * image.width + col);
        if (test(image.data[i], image.data[i + 2])) n++;
      }
    return n;
  };
  const frontage = {
    steps: count(235, 220, 55, 55, (r) => r < 130),
    sign: count(230, 0, 360, 15, (r, b) => b - r > 45),
  };
  assert(frontage.steps > 300 && frontage.sign > 900, 'Check storefront, street height and steps');
  const draws = await page.evaluate(async () => {
    const values = [];
    for (let i = 0; i < 20; i++) {
      await new Promise((resolve) => setTimeout(resolve, 100));
      values.push(window.__earthView.stats().drawCalls);
    }
    return values;
  });
  const settledDraws = quantile(draws, 0.5);
  console.log(frontage, { settledDraws });
  return { ...result, budget, trace, frontage, draws, settledDraws, census };
}

const round = (x) => Number(x.toFixed(2));
const mean = (a) => a.reduce((s, v) => s + v, 0) / a.length;
const quantile = (a, q) => round([...a].sort((a, b) => a - b)[Math.floor(a.length * q)]);
const mib = (x) => round(x / 1048576);

async function sample(page, seconds, fly = false) {
  // Count time in animation callbacks, including an occasional
  // second callback on the same refresh. Exclude the partial frame at each end.
  const shadow = () => page.evaluate(() => window.review.renderer.shadowHoldInfo);
  const beforeShadow = await shadow();
  const samples = await page.evaluate(
    async ({ seconds, fly }) => {
      const { renderer: r, gpu } = window.review;
      window.review.reset?.();
      if (fly) window.review.fly();
      const rows = [];
      const start = performance.now();
      const original = window.requestAnimationFrame;
      let previous,
        work = 0;
      return new Promise((resolve, reject) => {
        const timeout = setTimeout(
          () => {
            window.requestAnimationFrame = original;
            reject(new Error('Frame loop stopped during the measurement'));
          },
          seconds * 1000 + 10000,
        );
        window.requestAnimationFrame = (callback) =>
          original.call(window, (t) => {
            if (t !== previous) {
              if (previous !== undefined)
                rows.push({
                  interval: t - previous,
                  work,
                  gpu: gpu(),
                  ...r.stats(),
                  ...window.review.streaming?.(),
                });
              work = 0;
              previous = t;
              if (performance.now() - start >= seconds * 1000) {
                clearTimeout(timeout);
                window.requestAnimationFrame = original;
                resolve(rows.slice(1));
              }
            }
            const before = performance.now();
            try {
              callback(t);
            } finally {
              work += performance.now() - before;
            }
          });
      });
    },
    { seconds, fly },
  );
  assert(samples.length > 1, 'Too few frames');
  const dt = samples.map((s) => s.interval),
    work = samples.map((s) => s.work);
  const gpu = samples.map((s) => s.gpu).filter(Number.isFinite);
  const state = await page.evaluate(() => window.molenFlightProbe());
  const { resources, scene, stats } = await page.evaluate(() => window.molenFlightReport());
  assert.equal(stats.failed + stats.failedLayers, 0, 'Failed tiles or layers');
  const afterShadow = await shadow();
  const summary = {
    shadowFrames: afterShadow.frames - beforeShadow.frames,
    shadowDraws: afterShadow.draws - beforeShadow.draws,
    peakInFlightMiB: mib(resources.peakInFlightBytes),
    peakDetailMiB: mib(resources.peakDetailBytes),
    frames: dt.length,
    fps: round(1000 / mean(dt)),
    frameP95: quantile(dt, 0.95),
    over33: dt.filter((t) => t > 33.4).length,
    workMs: round(mean(work)),
    workP95: quantile(work, 0.95),
    gpuMedian: gpu.length ? quantile(gpu, 0.5) : null,
    meanDraws: round(mean(samples.map((s) => s.drawCalls))),
    meanTriangles: Math.round(mean(samples.map((s) => s.triangles))),
    displayedMiB: mib(state.pressure.displayedBytes),
    cpuMiB: mib(resources.cpuBufferBytes),
    potentialGpuMiB: mib(resources.gpuBufferBytes),
  };
  if (stream) {
    summary.handoffs = await page.evaluate(() => window.review.handoffs());
    const near = samples.filter((s) => s.near);
    const sum = (key) => near.reduce((total, s) => total + s.near[key], 0);
    const count = sum('tiles');
    summary.near = {
      samples: near.length,
      tiles: count,
      missing: sum('empty'),
      bare: sum('bare'),
      coarse: sum('stale'),
      readyPct: count ? round((100 * sum('complete')) / count) : null,
    };
    const peaks = samples.map((s) => s.queue + s.resident);
    summary.peakCombinedMiB = mib(Math.max(...peaks));
    summary.p95CombinedMiB = mib(quantile(peaks, 0.95));
    summary.peakResidentMiB = mib(Math.max(...samples.map((s) => s.resident)));
    summary.queueP95MiB = mib(
      quantile(
        samples.map((s) => s.queue),
        0.95,
      ),
    );
  }
  console.log(summary);
  return { summary, state, resources, scene, stats, samples };
}

function difference(a, b) {
  const x = PNG.sync.read(a),
    y = PNG.sync.read(b);
  assert.equal(x.data.length, y.data.length);
  let changed = 0,
    over8 = 0,
    max = 0;
  for (let i = 0; i < x.data.length; i += 4) {
    let d = 0;
    for (let c = i; c < i + 3; c++) d = Math.max(d, Math.abs(x.data[c] - y.data[c]));
    if (d > 0) changed++;
    if (d > 8) over8++;
    max = Math.max(d, max);
  }
  return { pixels: x.width * x.height, changed, over8, max };
}

async function run(name) {
  const street = streetCases.has(name);
  const params = new URLSearchParams(
    street
      ? { lat: 47.6092, lon: -122.3372, mode: 'walk', range: 80 }
      : {
          lat: 47.6,
          lon: -122.22,
          alt: 900,
          yaw: -Math.PI / 2,
          dive: clouds ? -0.16 : 0.12,
          ...(clouds ? { freeze: 1 } : {}),
          date: '2026-09-15T19:00:00Z',
          radius: 4000,
          speed: 250,
          start: 1e6,
          autopilot: 'circle',
          mode: 'human',
          tier: 3,
          hud: 0,
          ...(sunny ? { weather: 'sunny' } : fair ? { weather: 'fair' } : {}),
          ...cases.get(name),
        },
  );
  const server = await createServer({
    root: street ? resolve(root, '../earth-view') : root,
    server: { host: '127.0.0.1', port: 0, watch: null },
    logLevel: 'error',
    plugins: [
      {
        name: 'graphics-review',
        enforce: 'pre',
        configureServer(server) {
          server.middlewares.use((req, res, next) => {
            if (req.url !== '/packs/index.json') return next();
            res.setHeader('Content-Type', 'application/json');
            res.end(packs);
          });
        },
        transform: (source, id) =>
          street ? streetExperiment(source, id, name) : instrument(source, id),
      },
    ],
  });
  let browser;
  try {
    await server.listen();
    browser = await chromium.launch({
      headless: true,
      channel: 'chrome',
      args: [
        '--enable-unsafe-webgpu',
        '--ignore-gpu-blocklist',
        '--use-angle=d3d11',
        '--enable-precise-memory-info',
      ],
    });
    const system = await (await browser.newBrowserCDPSession()).send('SystemInfo.getInfo');
    const page = await browser.newPage({
      viewport: street ? { width: 844, height: 390 } : { width: 1440, height: 900 },
      deviceScaleFactor: street ? 3 : 1,
      hasTouch: street,
    });
    const errors = new Set();
    page.on('pageerror', (err) => errors.add(err.message));
    page.on('response', (res) => {
      if (res.status() >= 400 && !res.url().endsWith('/favicon.ico')) errors.add(res.url());
    });
    console.log(name, String(params));
    const start = Date.now();
    await page.goto(`http://127.0.0.1:${server.httpServer.address().port}/?${params}`, {
      waitUntil: 'domcontentloaded',
    });
    if (street) {
      const result = await streetSample(page, start, name);
      await writeFile(
        resolve(output, `${name}.json`),
        JSON.stringify({
          name,
          params: String(params),
          packHash,
          chrome: browser.version(),
          gpu: system.gpu.devices[0],
          ...result,
          errors: [...errors],
        }),
      );
      assert.deepEqual([...errors], []);
      return;
    }
    await page.waitForFunction(
      () => !!window.review || !!document.querySelector('#error'),
      undefined,
      {
        timeout: 60000,
      },
    );
    const actual = await page.evaluate(() => {
      const r = window.review?.renderer;
      if (!r) throw Error(document.querySelector('#error').textContent);
      return {
        backend: r.backend,
        software: r.softwareRasterizer,
        scheduling: r.holdShadows && r.cullGroups,
      };
    });
    assert.equal(actual.backend, params.get('backend'));
    assert(!actual.software, 'Software adapter');
    assert(actual.scheduling, 'Shadow and visibility scheduling disabled');
    let idle = 0,
      settled;
    while (idle < 5 && Date.now() - start < 120000) {
      const ready = await page.evaluate(() => {
        const { loading, rendered } = window.molenFlightProbe();
        const landmarks = window.review.structures();
        return (
          rendered.triangles > 10000 &&
          loading.tiles + loading.layers === 0 &&
          !loading.morphing &&
          !landmarks?.loading &&
          !landmarks?.queued &&
          !landmarks?.failed
        );
      });
      idle = ready ? idle + 1 : 0;
      if (idle === 1) settled = round((Date.now() - start) / 1000);
      await page.waitForTimeout(450);
    }
    assert.equal(idle, 5, 'Unsettled view');
    if (clouds) await page.evaluate(() => window.review.renderer.setCloudQuality('high'));
    const result = {
      name,
      params: String(params),
      actual,
      settled,
      packHash,
      chrome: browser.version(),
      gpu: system.gpu.devices[0],
      still: await sample(page, 6),
      windows: [],
    };
    const shot = (label) => page.screenshot({ path: resolve(output, `${name}-${label}.png`) });
    const still = await shot('still');
    if (name === 'restore') {
      assert(
        result.still.resources.releasedUploadBytes > 0,
        'No upload arrays released before loss',
      );
      await page.evaluate(
        () =>
          new Promise((resolve, reject) => {
            const gl = window.review.renderer.three.getContext();
            const extension = gl.getExtension('WEBGL_lose_context');
            if (!extension) throw Error('No context loss extension');
            const timer = setTimeout(() => reject(Error('No WebGL context restoration')), 12000);
            gl.canvas.addEventListener(
              'webglcontextlost',
              (e) => {
                e.preventDefault();
                setTimeout(() => extension.restoreContext(), 200);
              },
              { once: true },
            );
            gl.canvas.addEventListener(
              'webglcontextrestored',
              () => {
                clearTimeout(timer);
                resolve();
              },
              { once: true },
            );
            extension.loseContext();
          }),
      );
      await page.waitForFunction(
        () => {
          const stats = window.review.terrain();
          const { loading } = window.molenFlightProbe();
          return (
            stats.refreshedLayers > 0 &&
            stats.refreshingLayers === 0 &&
            !loading.tiles &&
            !loading.layers
          );
        },
        undefined,
        { timeout: 90000, polling: 1000 },
      );
      result.restored = await sample(page, 3);
      result.diff = difference(still, await shot('restored'));
      console.log(result.diff);
      assert(
        result.restored.summary.meanTriangles > 0.9 * result.still.summary.meanTriangles,
        'Missing scene after restoration',
      );
      assert(result.diff.over8 < 0.05 * result.diff.pixels, 'Large change after restoration');
    } else if (sky) {
      // On this fixed, clear view a missing surface normal makes the lake brown
      // and leaves much of the sunlit town almost black. Check both backends.
      const image = PNG.sync.read(still);
      assert.deepEqual([image.width, image.height], [1440, 900]);
      const region = (x, y, w, h) => {
        let red = 0,
          green = 0,
          blue = 0,
          dark = 0;
        for (let row = y; row < y + h; row++)
          for (let column = x; column < x + w; column++) {
            const i = (row * image.width + column) * 4;
            const r = image.data[i],
              g = image.data[i + 1],
              b = image.data[i + 2];
            red += r;
            green += g;
            blue += b;
            if ((Math.min(r, g, b) + Math.max(r, g, b)) / 510 < 0.08) dark++;
          }
        return {
          rgb: [red, green, blue].map((v) => round(v / (w * h))),
          dark: round((100 * dark) / (w * h)),
        };
      };
      result.daylight = { water: region(45, 805, 200, 65), town: region(630, 570, 400, 150) };
      console.log(result.daylight);
      const [r, , b] = result.daylight.water.rgb;
      assert(
        b > r + 10 && result.daylight.town.dark < 5,
        'Check the lake reflection and daylight normals',
      );
    } else if (alternate) {
      const shots = new Map();
      for (const kind of ['base', 'hold', 'both', 'both', 'hold', 'base', 'both', 'base', 'hold']) {
        await page.evaluate((kind) => {
          const r = window.review.renderer;
          r.holdShadows = kind !== 'base';
          r.cullGroups = kind === 'both';
        }, kind);
        await page.waitForTimeout(450);
        console.log(kind);
        result.windows.push({ kind, ...(await sample(page, 2.4)) });
        if (!shots.has(kind)) shots.set(kind, await shot(kind));
      }
      result.diff = difference(shots.get('base'), shots.get('both'));
      console.log(result.diff);
      if (actual.backend === 'webgpu') {
        const scheduled = result.windows.filter((w) => w.kind === 'both');
        assert(
          scheduled.every(
            (w) => w.summary.shadowFrames > w.summary.shadowDraws && w.summary.shadowDraws > 0,
          ),
          'No shadow reuse or refresh',
        );
        assert(
          result.diff.over8 < result.diff.pixels * 0.001,
          'Unexpected shadow or culling difference',
        );
      }
    } else if (!sky && !clouds) {
      result.flight = await sample(page, 18, true);
    }
    result.errors = [...errors];
    await writeFile(resolve(output, `${name}.json`), JSON.stringify(result));
    assert.deepEqual(result.errors, []);
  } finally {
    await browser?.close();
    await server.close();
  }
}

await mkdir(output, { recursive: true });
console.log(output);
for (const name of names) await run(name);
