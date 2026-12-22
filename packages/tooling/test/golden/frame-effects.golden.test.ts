import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { build } from 'esbuild';
import { type Browser, chromium, type Page } from 'playwright';
import { PNG } from 'pngjs';
import { afterAll, beforeAll, expect, it } from 'vitest';
import { type CaptureServer, startCaptureServer } from '../../src/capture-server';
import type { FrameEffectsFrame, FrameEffectsOptions } from '../fixtures/frame-effects-harness';

// One courtyard drawn with and without screen effects, and compared with itself: no reference image.
const OUT = join(process.cwd(), 'test/golden/__output__/frame-effects');
const WIDTH = 480;
const HEIGHT = 320;
let browser: Browser;
let server: CaptureServer;
let page: Page;
const errors: string[] = [];

beforeAll(async () => {
  await mkdir(OUT, { recursive: true });
  await build({
    entryPoints: ['test/fixtures/frame-effects-harness.ts'],
    bundle: true,
    format: 'esm',
    platform: 'browser',
    target: 'es2022',
    outfile: join(OUT, 'harness.js'),
  });
  await writeFile(
    join(OUT, 'capture.html'),
    '<!doctype html><html><head><link rel="icon" href="data:,"></head><body><canvas></canvas><script type="module" src="./harness.js"></script></body></html>',
  );
  server = await startCaptureServer(OUT);
  browser = await chromium.launch({
    headless: true,
    args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
  });
  page = await browser.newPage({ viewport: { width: WIDTH, height: HEIGHT } });
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  await page.goto(server.url);
  await page.waitForFunction(() => window.frameEffectsQA !== undefined);
}, 60_000);

afterAll(async () => {
  await browser?.close();
  await server?.close();
});

interface Picture extends FrameEffectsFrame {
  /** The red channel (the courtyard is grey), from the top left. */
  at(x: number, y: number): number;
}

async function draw(name: string, options: FrameEffectsOptions = {}): Promise<Picture> {
  const frame = await page.evaluate((o) => window.frameEffectsQA(o), options);
  const png = new PNG({ width: WIDTH, height: HEIGHT });
  for (let y = 0; y < HEIGHT; y++)
    png.data.set(
      frame.pixels.slice((HEIGHT - 1 - y) * WIDTH * 4, (HEIGHT - y) * WIDTH * 4),
      y * WIDTH * 4,
    );
  await writeFile(join(OUT, `${name}.png`), PNG.sync.write(png));
  expect(frame.error, `${name}: no WebGL error`).toBe(0);
  expect(frame.available, `${name}: effects can be drawn`).toBe(true);
  return { ...frame, at: (x, y) => png.data[(y * WIDTH + x) * 4] as number };
}

/** Open ground, both walls away from any edge, and the sky. */
const OPEN = [
  [240, 290],
  [230, 110],
  [20, 90],
  [440, 40],
] as const;
/** Where the walls meet, and the foot of the back wall. */
const CORNER = [135, 140] as const;
const FOOT = [260, 194] as const;

it('undoes every tone curve it says it can', async () => {
  const steps = await page.evaluate(() => window.curveQA());
  expect(Object.keys(steps)).toEqual(['none', 'aces', 'agx', 'neutral']);
  // Shown, turned back into light and shown again: less than half a step of 8 bits away.
  for (const [curve, step] of Object.entries(steps)) {
    expect(step, curve).toBeGreaterThanOrEqual(0);
    expect(step, curve).toBeLessThan(0.5);
  }
});

it('takes sky light from corners only, and none of the sun', async () => {
  const plain = await draw('plain');
  const occluded = await draw('occluded', { occlusion: true });
  for (const [x, y] of OPEN) expect(occluded.at(x, y), `open at ${x}, ${y}`).toBe(plain.at(x, y));
  const lost = (before: Picture, after: Picture, [x, y]: readonly [number, number]): number =>
    1 - after.at(x, y) / before.at(x, y);
  expect(lost(plain, occluded, CORNER)).toBeGreaterThan(0.2);
  expect(lost(plain, occluded, FOOT)).toBeGreaterThan(0.15);

  const sunny = await draw('sunny', { sun: 3 });
  const sunnyOccluded = await draw('sunny-occluded', { sun: 3, occlusion: true });
  expect(sunny.at(...FOOT)).toBeGreaterThan(plain.at(...FOOT) + 40);
  for (const [x, y] of OPEN) expect(sunnyOccluded.at(x, y)).toBe(sunny.at(x, y));
  expect(lost(sunny, sunnyOccluded, FOOT)).toBeLessThan(lost(plain, occluded, FOOT) / 2);
}, 60_000);

it('glows round a lamp, not round a pin, and leaves the rest as drawn', async () => {
  const plain = await draw('plain');
  const bloom = await draw('bloom', { bloom: {} });
  // The lamp is 8 pixels across at 311, 150.
  expect(plain.at(311, 150)).toBeGreaterThan(250);
  expect(bloom.at(311, 150)).toBeGreaterThan(250);
  expect(bloom.at(318, 150)).toBeGreaterThan(plain.at(318, 150) + 3);
  expect(bloom.at(318, 150)).toBeGreaterThan(bloom.at(324, 150));
  for (const [x, y] of OPEN) expect(bloom.at(x, y), `far at ${x}, ${y}`).toBe(plain.at(x, y));

  const pinned = await draw('pinned', { bloom: {}, pin: true });
  // Its middle is white, and beside it the wall is what it is without the pin.
  expect(pinned.at(338, 147)).toBe(255);
  for (const x of [354, 360, 370]) expect(pinned.at(x, 147)).toBe(bloom.at(x, 147));
}, 60_000);

it('draws the same through the lens, and through a target the renderer had from the start', async () => {
  const both = await draw('both', { occlusion: true, bloom: {} });
  const offscreen = await draw('offscreen', { occlusion: true, bloom: {}, offscreenFrame: true });
  expect(both.canvasSamples).toBeGreaterThan(1);
  expect(offscreen.canvasSamples).toBe(0);
  let worst = 0;
  for (let i = 0; i < both.pixels.length; i++)
    worst = Math.max(worst, Math.abs((both.pixels[i] as number) - (offscreen.pixels[i] as number)));
  expect(worst).toBeLessThanOrEqual(1);

  // The lens over the same scene darkens the picture's edges; the corner is in it already.
  const lens = { blur: 0, vignette: 0.5, saturation: 1, vibrance: 0, contrast: 1, splitTone: 0 };
  const seen = await draw('lens', { lens });
  const all = await draw('lens-both', { occlusion: true, bloom: {}, lens });
  expect(seen.at(5, 300)).toBeLessThan(both.at(5, 300) - 5);
  expect(all.at(...CORNER) / seen.at(...CORNER)).toBeLessThan(0.85);
  expect(Math.abs(all.at(230, 110) - seen.at(230, 110))).toBeLessThanOrEqual(1);
}, 60_000);

it('reports nothing to the console', () => {
  expect(errors).toEqual([]);
});
