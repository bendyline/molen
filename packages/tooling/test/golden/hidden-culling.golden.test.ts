import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { build } from 'esbuild';
import { type Browser, chromium } from 'playwright';
import { PNG } from 'pngjs';
import { afterAll, beforeAll, expect, it } from 'vitest';
import { type CaptureServer, startCaptureServer } from '../../src/capture-server';
import type { HiddenCullingFrame } from '../fixtures/hidden-culling-harness';

// The same view with what is hidden drawn and left out, compared with itself: no reference image.
const OUT = join(process.cwd(), 'test/golden/__output__/hidden-culling');
let browser: Browser;
let server: CaptureServer;

beforeAll(async () => {
  await mkdir(OUT, { recursive: true });
  await build({
    entryPoints: ['test/fixtures/hidden-culling-harness.ts'],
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
}, 60_000);

afterAll(async () => {
  await browser?.close();
  await server?.close();
});

it('leaves out what stands behind a house and draws the far street coarser, changing no pixel', async () => {
  const page = await browser.newPage({ viewport: { width: 480, height: 320 } });
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  await page.goto(server.url);
  await page.waitForFunction(() => window.hiddenCullingQA !== undefined);
  const frames: HiddenCullingFrame[] = [];
  for (const cullHidden of [false, true]) {
    const frame = await page.evaluate((on) => window.hiddenCullingQA(on), cullHidden);
    const png = new PNG({ width: 480, height: 320 });
    for (let y = 0; y < 320; y++)
      png.data.set(frame.pixels.slice((319 - y) * 480 * 4, (320 - y) * 480 * 4), y * 480 * 4);
    await writeFile(join(OUT, cullHidden ? 'culled.png' : 'whole.png'), PNG.sync.write(png));
    frames.push(frame);
  }
  await page.close();
  expect(errors).toEqual([]);
  const [whole, culled] = frames as [HiddenCullingFrame, HiddenCullingFrame];

  // All 24 sheds behind the house go; the one beside it stays, and so does the house.
  expect(whole.hidden).toBeUndefined();
  expect(culled.hidden).toBeGreaterThanOrEqual(24);
  expect(whole.draws - culled.draws).toBeGreaterThanOrEqual(22);
  // Strips of 5,000 triangles are drawn as two each from 60 m on (0.6 of a pixel is 10 cm from
  // 46 m in so small a view), until they are narrow enough to be hidden by the house.
  expect(culled.coarse).toBeGreaterThanOrEqual(3);
  expect(culled.triangles).toBeLessThan(whole.triangles * 0.5);
  // Only for the frame: whatever else reads the mesh has it as built.
  expect(culled.range).toBe(culled.built);

  // The shadow map takes everything, once, as built: the sheds' shadows still fall into view past
  // the house's corner.
  expect(whole.shadowTriangles).toBeGreaterThan(whole.built / 3);
  expect(culled.shadowTriangles).toBe(whole.shadowTriangles);
  let worst = 0;
  const tones = new Set<number>();
  for (let i = 0; i < whole.pixels.length; i++) {
    worst = Math.max(worst, Math.abs((whole.pixels[i] as number) - (culled.pixels[i] as number)));
    if (i % 4 === 0) tones.add(whole.pixels[i] as number);
  }
  expect(tones.size, 'the view is lit and has things in it').toBeGreaterThan(4);
  expect(worst).toBeLessThanOrEqual(1);
});
