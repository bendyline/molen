// Aircraft lights: a 737 and a DA42 on a dark apron (aircraft-lights.ts), on WebGL and WebGPU.
// Checks that the red light shows on the left wingtip and the green on the right, that the
// landing lights light the runway ahead without burning it white, that strobes flash, that the
// lamps still show from 2.5 km, and that by day they are small. Frames go to .artifacts.
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PNG } from 'pngjs';
import { createServer } from 'vite';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '../../../..');
const { chromium } = createRequire(resolve(root, 'packages/tooling/package.json'))('playwright');
const out = resolve(root, '.artifacts/aircraft-lights');
await mkdir(out, { recursive: true });
const server = await createServer({
  configFile: false,
  root: here,
  publicDir: false,
  server: { host: '127.0.0.1', port: 0, fs: { allow: [root] } },
});
const WIDTH = 960;
const ALL = ['nav', 'beacon', 'strobe', 'landing', 'taxi', 'logo', 'cabin'];
const AHEAD = { position: [0, 14, 95], lookAt: [0, 3, 0] };
let browser;
const results = [];
try {
  await server.listen();
  browser = await chromium.launch({
    headless: true,
    ...(process.env.PLAYWRIGHT_EXECUTABLE_PATH
      ? { executablePath: process.env.PLAYWRIGHT_EXECUTABLE_PATH }
      : {}),
    args: [
      '--enable-unsafe-webgpu',
      '--use-webgpu-adapter=swiftshader',
      '--use-angle=swiftshader',
      '--enable-unsafe-swiftshader',
    ],
  });
  const port = server.httpServer.address().port;
  for (const backend of process.env.MOLEN_SKIP_WEBGPU === '1' ? ['webgl'] : ['webgl', 'webgpu']) {
    const page = await browser.newPage({
      viewport: { width: WIDTH, height: 700 },
      deviceScaleFactor: 1,
    });
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    if (backend === 'webgpu') {
      await page.route('**/gpu-probe', (route) =>
        route.fulfill({ contentType: 'text/html', body: '<title>GPU probe</title>' }),
      );
      await page.goto(`http://127.0.0.1:${port}/gpu-probe`);
      if (!(await page.evaluate(async () => !!(await navigator.gpu?.requestAdapter())))) {
        results.push({ backend, skipped: 'No WebGPU adapter' });
        await page.close();
        continue;
      }
    }
    await page.goto(`http://127.0.0.1:${port}/aircraft-lights.html?backend=${backend}`);
    await page
      .waitForFunction(() => !!window.aircraftLightsQA, undefined, { timeout: 90000 })
      .catch((e) => {
        throw Error(`${backend}: ${errors.join('; ')}; ${e.message}`);
      });
    const view = (options) => page.evaluate((o) => window.aircraftLightsQA.view(o), options);
    // A moment the strobes are lit, and one between flashes (each aircraft has its own phase).
    let lit;
    let dark;
    for (let t = 10; t < 12.2 && (lit === undefined || dark === undefined); t += 1 / 60) {
      const state = await view({ altitude: -20, groups: ['strobe'], camera: AHEAD, time: t });
      if (state.levels['strobe-left'] > 0) lit ??= t;
      else if (lit !== undefined) dark ??= t + 0.3;
    }
    assert(lit !== undefined && dark !== undefined, 'The strobes flash within a second or two');
    const frames = {};
    const states = {};
    for (const [name, options] of [
      ['night', { altitude: -20, groups: ALL, camera: AHEAD, time: lit }],
      ['night-off', { altitude: -20, groups: [], camera: AHEAD, time: lit }],
      [
        'night-no-landing',
        {
          altitude: -20,
          groups: ['nav', 'beacon', 'strobe', 'logo', 'cabin'],
          camera: AHEAD,
          time: lit,
        },
      ],
      ['night-strobe-dark', { altitude: -20, groups: ALL, camera: AHEAD, time: dark }],
      [
        'night-left',
        {
          altitude: -20,
          groups: ALL,
          camera: { position: [70, 12, 85], lookAt: [0, 3, 0] },
          time: dark,
        },
      ],
      [
        'night-left-off',
        {
          altitude: -20,
          groups: [],
          camera: { position: [70, 12, 85], lookAt: [0, 3, 0] },
          time: dark,
        },
      ],
      [
        'night-right',
        {
          altitude: -20,
          groups: ALL,
          camera: { position: [-70, 12, 85], lookAt: [0, 3, 0] },
          time: dark,
        },
      ],
      [
        'night-right-off',
        {
          altitude: -20,
          groups: [],
          camera: { position: [-70, 12, 85], lookAt: [0, 3, 0] },
          time: dark,
        },
      ],
      [
        'night-behind',
        {
          altitude: -20,
          groups: ALL,
          camera: { position: [25, 12, -90], lookAt: [0, 4, 0] },
          time: dark,
        },
      ],
      [
        'night-far',
        {
          altitude: -20,
          groups: ALL,
          camera: { position: [0, 25, 2500], lookAt: [0, 5, 0], fov: 30 },
          time: lit,
        },
      ],
      [
        'night-cockpit',
        {
          altitude: -20,
          groups: ALL,
          camera: { position: [0.45, 4.0, 17.4], lookAt: [0, 0, 220] },
          time: dark,
        },
      ],
      [
        'night-close',
        {
          altitude: -20,
          groups: ALL,
          camera: { position: [38, 9, 42], lookAt: [4, 4, -6] },
          time: lit,
        },
      ],
      [
        'night-tail',
        {
          altitude: -20,
          groups: ALL,
          camera: { position: [-22, 14, -48], lookAt: [0, 7, -16] },
          time: dark,
        },
      ],
      ['day', { altitude: 30, groups: ALL, camera: AHEAD, time: lit }],
      ['day-off', { altitude: 30, groups: [], camera: AHEAD, time: lit }],
    ]) {
      const state = await view(options);
      assert.equal(state.backend, backend);
      states[name] = state;
      const bytes = await page.screenshot({ path: resolve(out, `${backend}-${name}.png`) });
      frames[name] = PNG.sync.read(bytes).data;
    }
    // Mean colour of a box round a screen point.
    const mean = (pixels, [x, y], r = 3) => {
      const sum = [0, 0, 0];
      let n = 0;
      for (let dy = -r; dy <= r; dy++)
        for (let dx = -r; dx <= r; dx++) {
          const px = Math.round(x + dx),
            py = Math.round(y + dy);
          if (px < 0 || py < 0 || px >= WIDTH || py >= 700) continue;
          const i = (py * WIDTH + px) * 4;
          for (let k = 0; k < 3; k++) sum[k] += pixels[i + k];
          n++;
        }
      return sum.map((s) => s / Math.max(1, n));
    };
    const gain = (a, b, at, r) => {
      const [x, y, z] = mean(frames[a], at, r);
      const [u, v, w] = mean(frames[b], at, r);
      return [x - u, y - v, z - w];
    };
    const { lamps } = states.night;
    // Ahead and to the aircraft's left only the red light is in its sector; to its right, the
    // green. Dead ahead both spill across the nose, dimmer.
    const red = gain('night-left', 'night-left-off', states['night-left'].lamps['nav-left'], 2);
    const green = gain(
      'night-right',
      'night-right-off',
      states['night-right'].lamps['nav-right'],
      2,
    );
    const ahead = gain('night-strobe-dark', 'night-off', lamps['nav-left'], 2);
    console.log(JSON.stringify({ backend, red, green, ahead }));
    assert(red[0] > 40 && red[0] > red[1] + 15, `A red light on the left wingtip: ${red}`);
    assert(
      green[1] > 40 && green[1] > green[0] + 15,
      `A green light on the right wingtip: ${green}`,
    );
    assert(ahead[0] > 8 && ahead[0] > ahead[1], `The red light spills across the nose: ${ahead}`);
    // The landing lights light the runway ahead, and leave it detail.
    const runway = gain('night', 'night-no-landing', states.night.runway, 6);
    const lit60 = mean(frames.night, states.night.runway, 6);
    console.log(JSON.stringify({ backend, runway, lit60 }));
    assert(runway.reduce((a, b) => a + b) / 3 > 4, `Landing lights reach the runway: ${runway}`);
    assert(Math.min(...lit60) < 245, `The runway keeps its detail under the lights: ${lit60}`);
    // Strobes flash: lit and dark frames differ at the wingtip.
    const flash = gain('night', 'night-strobe-dark', lamps['strobe-left'], 4);
    console.log(JSON.stringify({ backend, flash }));
    assert(flash.reduce((a, b) => a + b) / 3 > 20, `The strobe flashes: ${flash}`);
    // From 2.5 km the aircraft is its lights: bright points in the middle of a dark frame.
    let farBright = 0;
    for (let i = 0; i < frames['night-far'].length; i += 4)
      if (frames['night-far'][i] + frames['night-far'][i + 1] + frames['night-far'][i + 2] > 300)
        farBright++;
    console.log(JSON.stringify({ backend, farBright }));
    assert(farBright > 8, `Lamps show from 2.5 km: ${farBright} bright pixels`);
    // By day the lamps add little but the strobe.
    let dayChanged = 0;
    let nightChanged = 0;
    for (let i = 0; i < frames.day.length; i += 4) {
      if (Math.abs(frames.day[i] - frames['day-off'][i]) > 30) dayChanged++;
      if (Math.abs(frames.night[i] - frames['night-off'][i]) > 30) nightChanged++;
    }
    console.log(JSON.stringify({ backend, dayChanged, nightChanged }));
    assert(
      dayChanged < nightChanged / 3,
      `Lamps are small by day: ${dayChanged} vs ${nightChanged}`,
    );
    assert.deepEqual(errors, []);
    results.push({ backend, red, green, runway, flash, farBright, dayChanged, nightChanged });
    await page.close();
  }
  await writeFile(resolve(out, 'capture.json'), JSON.stringify({ ok: true, results }, null, 2));
  console.log(JSON.stringify({ ok: true, out, results }));
} finally {
  await browser?.close();
  await server.close();
}
