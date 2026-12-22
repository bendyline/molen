import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { chromium } from 'playwright';
import { preview } from 'vite';
import { expect, it } from 'vitest';

it('plays the built Worker game under a hosting subpath and restarts cleanly', async () => {
  const base = '/games/city-courier/';
  const server = await preview({
    base,
    root: resolve('.'),
    logLevel: 'error',
    preview: { host: '127.0.0.1', port: 0 },
  });
  const address = server.httpServer.address();
  if (address === null || typeof address === 'string') throw new Error('No preview address');
  const browser = await chromium.launch({
    headless: true,
    args: [
      '--use-gl=angle',
      '--use-angle=swiftshader',
      '--enable-unsafe-swiftshader',
      '--no-sandbox',
    ],
  });
  try {
    // As in lantern-dungeon: a software rasterizer cannot drive 1280x800 and keep the page
    // responsive on a 4-core CI runner. On 2026-12-14, with this suite's other files still running
    // browsers beside it, a Release run spent Playwright's whole 30s on the 'playing' screenshot,
    // waiting for a frame, at 85% CPU pressure. The later resize still turns the view to portrait.
    const page = await browser.newPage({ viewport: { width: 640, height: 400 } });
    // Playwright's page waits default to 30s, independent of vitest's budget, and a passing CI run
    // took 56s across this test's waits. This is a "definitely wedged" threshold, not an expected
    // duration.
    page.setDefaultTimeout(120_000);
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(`http://127.0.0.1:${address.port}${base}`);
    await page.waitForFunction(() => Number(document.querySelector('canvas')?.dataset.tick) > 3);
    // Model a page-cache round trip; teardown must only happen for a discarded document.
    const cachedTick = await page.evaluate(() => {
      dispatchEvent(new PageTransitionEvent('pagehide', { persisted: true }));
      dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true }));
      return Number(document.querySelector('canvas')?.dataset.tick);
    });
    await page.waitForFunction(
      (tick) => Number(document.querySelector('canvas')?.dataset.tick) > tick,
      cachedTick,
    );
    await mkdir('.artifacts', { recursive: true });
    await page.screenshot({ path: '.artifacts/start.png' });
    await page.keyboard.down('KeyW');
    await page.waitForFunction(() => Number(document.querySelector('canvas')?.dataset.z) < 10);
    await page.keyboard.down('KeyD');
    await page.waitForFunction(
      () => Math.abs(Number(document.querySelector('canvas')?.dataset.yaw)) > 0.2,
    );
    await page.keyboard.up('KeyD');
    await page.keyboard.up('KeyW');
    await page.keyboard.down('Space');
    await page.keyboard.up('Space');
    await page.screenshot({ path: '.artifacts/playing.png' });
    await page.keyboard.press('KeyR');
    await page.waitForFunction(
      () =>
        Math.abs(Number(document.querySelector('canvas')?.dataset.x)) < 0.01 &&
        document.querySelector('canvas')?.dataset.status === 'playing',
    );
    expect(await page.locator('#diagnostic').innerText()).toBe('');
    expect(errors).toEqual([]);
    // Resize exercises follow-camera projection and the responsive HUD.
    await page.setViewportSize({ width: 720, height: 900 });
    await page.screenshot({ path: '.artifacts/narrow.png' });
  } finally {
    await browser.close();
    await new Promise<void>((done, reject) =>
      server.httpServer.close((error) => (error ? reject(error) : done())),
    );
  }
});
