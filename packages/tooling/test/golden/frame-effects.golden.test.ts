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
/** The ground beside the low block, away from the sun. */
const BESIDE_BLOCK = [261, 249] as const;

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

it('keeps the depth of a far street from above, and leaves one toward the horizon as drawn', async () => {
  // How many pixels the occlusion darkened, and the most it took from one.
  const taken = async (street: number): Promise<{ pixels: number; most: number }> => {
    const plain = await draw(`street-${street}`, { street });
    const occluded = await draw(`street-${street}-occluded`, { street, occlusion: true });
    let pixels = 0;
    let most = 0;
    for (let y = 0; y < HEIGHT; y++)
      for (let x = 0; x < WIDTH; x++) {
        const lost = plain.at(x, y) - occluded.at(x, y);
        if (lost !== 0) pixels++;
        most = Math.max(most, lost);
      }
    return { pixels, most };
  };
  const above = await taken(45);
  expect(above.pixels).toBeGreaterThan(200);
  expect(above.most).toBeGreaterThan(20);
  // A house is three texels wide, and the ground a texel shows is 25 m deep: what a search finds
  // there changes with every step of the camera, and flickered on far houses (frame-effects.ts).
  expect(await taken(5)).toEqual({ pixels: 0, most: 0 });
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

it('casts a short shadow of the sun beside a low block, by day and not onto open ground', async () => {
  const sunny = await draw('sunny', { sun: 3 });
  const contact = await draw('contact', { sun: 3, contact: { length: 1 } });
  for (const [x, y] of OPEN) expect(contact.at(x, y), `open at ${x}, ${y}`).toBe(sunny.at(x, y));
  // The ground at the block's foot has lost the sun, and keeps the sky.
  const [x, y] = BESIDE_BLOCK;
  expect(contact.at(x, y)).toBeLessThan(sunny.at(x, y) - 40);
  const plain = await draw('plain');
  expect(contact.at(x, y)).toBeGreaterThanOrEqual(plain.at(x, y) - 2);
  // Nothing to take where the sun gives nothing, nor after dark, when what is not sky is a lamp's.
  const dull = await draw('contact-dull', { contact: { length: 1 } });
  expect(dull.pixels).toEqual(plain.pixels);
  const night = await draw('contact-night', { sun: 3, contact: { length: 1 }, night: 1 });
  expect(night.pixels).toEqual(sunny.pixels);
}, 60_000);

it('draws no line along paving laid over the ground, and one along a slab with sides', async () => {
  // How many pixels along the side away from the sun have lost it: a sheet and a slab of one height
  // and outline.
  const shaded = async (laid: 'sheet' | 'slab'): Promise<number> => {
    const sunny = await draw(laid, { sun: 3, laid });
    const contact = await draw(`${laid}-contact`, { sun: 3, laid, contact: { length: 1 } });
    let pixels = 0;
    for (let y = 255; y < 315; y++)
      for (let x = 315; x < 375; x++) if (contact.at(x, y) < sunny.at(x, y) - 12) pixels++;
    return pixels;
  };
  expect(await shaded('sheet')).toBe(0);
  expect(await shaded('slab')).toBeGreaterThan(40);
}, 60_000);

it('leaves no dark outline round the leaves of a crown', async () => {
  // The leaves in front stand in the sun of those behind. A leaf's alpha is how much of a pixel it
  // covers, which along its edge must not be taken for how much of its light is the sun's.
  const sunny = await draw('leaves', { sun: 3, leaves: true });
  const contact = await draw('leaves-contact', { sun: 3, leaves: true, contact: { length: 1 } });
  let darker = 0;
  for (let y = 70; y < 150; y++)
    for (let x = 175; x < 305; x++) if (contact.at(x, y) < sunny.at(x, y) - 12) darker++;
  expect(darker).toBeLessThan(20);
}, 60_000);

it('shows the wall and its lamp in a polished floor, and changes nothing else', async () => {
  const plain = await draw('mirror', { mirror: true });
  const seen = await draw('mirror-seen', { mirror: true, reflections: {} });
  // The lamp hangs at 311, 150 over a wall whose foot is at 194: its image is as far below that.
  let brightest = 0;
  for (let y = 225; y < 255; y++)
    for (let x = 300; x < 335; x++) brightest = Math.max(brightest, seen.at(x, y) - plain.at(x, y));
  expect(brightest).toBeGreaterThan(40);
  // The wall itself, at the floor's shallow angles.
  expect(seen.at(300, 200)).toBeGreaterThan(plain.at(300, 200) + 10);
  // What does not reflect is as it was, but for the rounding of an edge in the renderer's own target.
  let most = 0;
  for (let y = 0; y < 185; y++)
    for (let x = 0; x < WIDTH; x++) most = Math.max(most, Math.abs(seen.at(x, y) - plain.at(x, y)));
  expect(most).toBeLessThanOrEqual(1);
}, 60_000);

it('grades the finished frame a little, and only once', async () => {
  const plain = await draw('plain');
  const graded = await draw('graded', { grade: {} });
  let most = 0;
  let changed = 0;
  for (let i = 0; i < plain.pixels.length; i++) {
    const by = Math.abs((graded.pixels[i] as number) - (plain.pixels[i] as number));
    most = Math.max(most, by);
    if (by > 0) changed++;
  }
  expect(changed).toBeGreaterThan(plain.pixels.length / 10);
  expect(most).toBeLessThan(12);
  // A lens brings its own.
  const lens = { blur: 0, vignette: 0 };
  const alone = await draw('lens-grade', { lens });
  const both = await draw('lens-grade-both', { lens, grade: {} });
  expect(both.pixels).toEqual(alone.pixels);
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
