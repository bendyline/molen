import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { chromium } from 'playwright';
import { preview } from 'vite';
import { expect, it } from 'vitest';

it('plays the built Worker game under a hosting subpath and restarts cleanly', async () => {
  const base = '/games/skybound/';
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
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    // As in lantern-dungeon: Playwright's page waits default to 30s, independent of vitest's budget,
    // and a screenshot returns only after the page has drawn several more software-rendered frames.
    // On 2026-12-21 this test took 42s of its 60s on a slow CI runner. This is a "definitely wedged"
    // threshold, not an expected duration.
    page.setDefaultTimeout(120_000);
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    // The player's highest point in any tick the worker reports. The page shows the world a frame
    // at a time, and a jump stays above 2 m for about 20 ticks: on a loaded runner (2026-12-14), and
    // in every run with the page's CPU throttled 12x, frames came further apart than that, and the
    // page's own readout (canvas.dataset.y) never showed a jump that peaked at 3.6 m in the ticks.
    await page.addInitScript(() => {
      const page = window as Window & { playerPeak?: number };
      const PageWorker = window.Worker;
      window.Worker = class extends PageWorker {
        constructor(url: string | URL, options?: WorkerOptions) {
          super(url, options);
          this.addEventListener('message', ({ data }: MessageEvent) => {
            const player =
              data?.type === 'delta'
                ? data.delta?.changed?.player
                : data?.type === 'keyframe'
                  ? data.keyframe?.entities?.player
                  : undefined;
            const y = player?.transform?.pos?.[1];
            if (typeof y === 'number') page.playerPeak = Math.max(page.playerPeak ?? y, y);
          });
        }
      };
    });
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
    // Jump from where the player stands, then run. A held Space jumps once, so a jump pressed
    // after the run starts is lost if the player has already run off the start island's edge
    // (about a second at 7 m/s), which a loaded CI runner managed on 2026-12-03.
    await page.evaluate(() => {
      (window as Window & { playerPeak?: number }).playerPeak = undefined;
    });
    await page.keyboard.down('Space');
    await page.waitForFunction(
      () => ((window as Window & { playerPeak?: number }).playerPeak ?? 0) > 2,
    );
    await page.keyboard.down('KeyD');
    await page.waitForFunction(() => Number(document.querySelector('canvas')?.dataset.x) > 1);
    await page.keyboard.up('Space');
    await page.keyboard.up('KeyD');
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
