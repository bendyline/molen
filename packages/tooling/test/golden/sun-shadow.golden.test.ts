import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { build } from 'esbuild';
import { type Browser, chromium, type Page } from 'playwright';
import { PNG } from 'pngjs';
import { afterAll, beforeAll, expect, it } from 'vitest';
import { type CaptureServer, startCaptureServer } from '../../src/capture-server';
import type { SunShadowFrame, SunShadowOptions } from '../fixtures/sun-shadow-harness';

// One wall and some ground in the sun, drawn with and without the near shadow map: no reference image.
const OUT = join(process.cwd(), 'test/golden/__output__/sun-shadow');
const WIDTH = 640;
const HEIGHT = 400;
let browser: Browser;
let server: CaptureServer;
let page: Page;
const errors: string[] = [];

beforeAll(async () => {
  await mkdir(OUT, { recursive: true });
  await build({
    entryPoints: ['test/fixtures/sun-shadow-harness.ts'],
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
  await page.waitForFunction(() => window.sunShadowQA !== undefined);
}, 60_000);

afterAll(async () => {
  await browser?.close();
  await server?.close();
});

interface Picture extends SunShadowFrame {
  /** The red channel (the scene is grey), from the top left. */
  at(x: number, y: number): number;
}

async function draw(name: string, options: SunShadowOptions = {}): Promise<Picture> {
  const frame = await page.evaluate((o) => window.sunShadowQA(o), options);
  const png = new PNG({ width: WIDTH, height: HEIGHT });
  for (let y = 0; y < HEIGHT; y++)
    png.data.set(
      frame.pixels.slice((HEIGHT - 1 - y) * WIDTH * 4, (HEIGHT - y) * WIDTH * 4),
      y * WIDTH * 4,
    );
  await writeFile(join(OUT, `${name}.png`), PNG.sync.write(png));
  expect(frame.error, `${name}: no WebGL error`).toBe(0);
  return { ...frame, at: (x, y) => png.data[(y * WIDTH + x) * 4] as number };
}

/** Rows of the picture where the ledge's shadow ends on the wall, for each column across it. */
function shadowEnd(picture: Picture): number[] {
  const rows: number[] = [];
  for (let x = 200; x <= 390; x++) {
    let y = 150;
    while (y < 240 && picture.at(x, y) < 96) y++;
    rows.push(y);
  }
  return rows;
}

const spread = (rows: readonly number[]): number => Math.max(...rows) - Math.min(...rows);
/** The darkest pixel of the rail's shadow, on ground lit to about 120. */
const rail = (picture: Picture): number =>
  Math.min(...Array.from({ length: 24 }, (_, i) => picture.at(150, 318 + i)));

it('draws what is near from a finer map, without a comb under the ledge', async () => {
  const one = await draw('focused', { near: false });
  const nested = await draw('nested');
  expect(one.nearTexel).toBeUndefined();
  expect(one.texel).toBeCloseTo(0.039, 3);
  expect(nested.texel).toBe(one.texel);
  expect(nested.nearTexel).toBeCloseTo(0.013, 3);
  // The sun runs almost along the wall: three's own lookup ended the shadow in teeth 12 pixels long.
  expect(spread(shadowEnd(nested))).toBeLessThanOrEqual(4);
  expect(nested.at(300, 160)).toBeLessThan(50);
  expect(nested.at(300, 230)).toBeGreaterThan(140);
  // A rail 3 cm thick is less than a texel of the focused map, and more than two of the near one.
  expect(rail(one)).toBeGreaterThan(85);
  expect(rail(nested)).toBeLessThan(75);
  // Away from edges the two agree: lit ground in and beyond the near map, and the slab's shadow.
  for (const [x, y] of [
    [100, 380],
    [500, 380],
    [60, 215],
    [600, 215],
    [480, 268],
  ] as const)
    expect(Math.abs(nested.at(x, y) - one.at(x, y)), `at ${x}, ${y}`).toBeLessThanOrEqual(1);
}, 60_000);

it('draws the same with standard depth, into maps of depth alone', async () => {
  const reversed = await draw('nested');
  const standard = await draw('standard', { reversed: false });
  expect([reversed.depthOnly, standard.depthOnly]).toEqual([true, true]);
  let apart = 0;
  for (let i = 0; i < reversed.pixels.length; i += 4)
    if (Math.abs((reversed.pixels[i] as number) - (standard.pixels[i] as number)) > 4) apart++;
  // A few pixels on edges, where the two depth buffers round apart.
  expect(apart).toBeLessThan(WIDTH * HEIGHT * 0.001);
}, 60_000);

it('casts small things near the camera from a batch that casts nothing itself', async () => {
  const plain = await draw('posts-plain', { posts: 'plain' });
  const marked = await draw('posts-marked', { posts: 'marked' });
  expect(plain.posts).toEqual([0, 0]);
  // The far post stands past what the near map takes in.
  expect(marked.posts).toEqual([1, 2]);
  expect(marked.scene[1]).toBe(marked.scene[0]);
  /** Pixels the mark darkens and lightens in a part of the picture. */
  const changed = (x0: number, x1: number, y0: number, y1: number): [number, number] => {
    let darker = 0,
      lighter = 0;
    for (let y = y0; y < y1; y++)
      for (let x = x0; x < x1; x++) {
        const by = marked.at(x, y) - plain.at(x, y);
        if (by < -20) darker++;
        else if (by > 4) lighter++;
      }
    return [darker, lighter];
  };
  const [near] = changed(200, WIDTH, HEIGHT / 2 + 40, HEIGHT);
  const [far] = changed(0, 178, 0, HEIGHT / 2 + 40);
  expect(near, 'the near post on the ground').toBeGreaterThan(100);
  expect(far, 'the far post on the ground').toBeGreaterThan(8);
  expect(changed(0, WIDTH, 0, HEIGHT)[1]).toBe(0);
}, 60_000);

it('blurs an edge by how far off it is cast, and leaves a near one sharp', async () => {
  const sharp = await draw('plate-sharp', { plate: true });
  const soft = await draw('plate-soft', { plate: true, soft: 1 });
  /** Pixels between dark and lit across the plate's edge, along a row of the ground. */
  const width = (picture: Picture): number => {
    let count = 0;
    const row = Array.from({ length: 300 }, (_, i) => picture.at(330 + i, 380));
    const [low, high] = [Math.min(...row), Math.max(...row)];
    expect(high - low).toBeGreaterThan(60);
    for (const v of row) if (v > low + (high - low) * 0.1 && v < high - (high - low) * 0.1) count++;
    return count;
  };
  expect(width(sharp)).toBeLessThan(12);
  expect(width(soft)).toBeGreaterThan(width(sharp) * 3);
  // The rail and the ledge stand close to what they shade, and a sharp shadow is all they have.
  expect(rail(soft)).toBe(rail(sharp));
  const clear = (picture: Picture): number[] => shadowEnd(picture).slice(0, 120);
  expect(clear(soft)).toEqual(clear(sharp));
  // Where the plate's edge crosses the ledge's shadow, hardly any light gets in between the two
  // (the wall is 46 in the shade and 148 in the sun).
  for (let x = 320; x < 400; x++) expect(soft.at(x, 165), `under the ledge, ${x}`).toBeLessThan(75);
}, 60_000);

it('reports nothing to the console', () => {
  expect(errors).toEqual([]);
});
