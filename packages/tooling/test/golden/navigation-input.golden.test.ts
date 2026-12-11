import { build } from 'esbuild';
import { chromium } from 'playwright';
import { expect, it } from 'vitest';

it('keeps navigation usable after HUD focus and releases a hidden or cancelled joystick', async () => {
  const bundle = await build({
    stdin: {
      contents: `
        import { NavigationInputSource, createTouchJoystick } from '@bendyline/molen-client/navigation';
        const canvas = document.querySelector('canvas');
        const source = new NavigationInputSource({ element: canvas });
        const joystick = createTouchJoystick(document.querySelector('main'), source.map, { focusTarget: canvas });
        document.querySelector('button').onclick = () => joystick.setVisible(false);
        function frame() {
          canvas.dataset.forward = String(source.read(0).move.forward);
          requestAnimationFrame(frame);
        }
        frame();
      `,
      resolveDir: process.cwd(),
    },
    bundle: true,
    write: false,
    format: 'esm',
  });
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage();
    await page.setContent(`
      <main style="position:relative;height:500px">
        <canvas tabindex="0" aria-label="World view"></canvas>
        <button>Hide joystick</button>
      </main><div style="height:1500px"></div>
    `);
    await page.addScriptTag({ type: 'module', content: bundle.outputFiles[0]?.text ?? '' });
    const canvas = page.locator('canvas');
    await canvas.focus();
    await page.getByRole('button').focus();
    const stick = page.locator('.molen-touch-joystick');
    const box = await stick.boundingBox();
    if (!box) throw new Error('Missing joystick');
    const centerX = box.x + box.width / 2;
    const centerY = box.y + box.height / 2;
    await page.mouse.move(centerX, centerY);
    await page.mouse.down();
    await page.mouse.move(centerX, centerY - 50);
    await expect.poll(() => canvas.getAttribute('data-forward')).not.toBe('0');
    expect(await canvas.evaluate((element) => document.activeElement === element)).toBe(true);
    await stick.dispatchEvent('lostpointercapture', { pointerId: 1 });
    await expect.poll(() => canvas.getAttribute('data-forward')).toBe('0');
    await page.mouse.up();
    await page.mouse.move(centerX, centerY);
    await page.mouse.down();
    await page.mouse.move(centerX, centerY - 50);
    await expect.poll(() => canvas.getAttribute('data-forward')).not.toBe('0');
    await page.getByRole('button').press('Enter');
    await page.mouse.up();
    await expect.poll(() => canvas.getAttribute('data-forward')).toBe('0');
    expect(await stick.isVisible()).toBe(false);
    await canvas.press('ArrowDown');
    expect(await page.evaluate(() => scrollY)).toBe(0);
  } finally {
    await browser.close();
  }
});

it('keeps a held stick while other fingers come and go, and lets go when the page is hidden', async () => {
  const bundle = await build({
    stdin: {
      contents: `
        import { NavigationInputSource, createTouchJoystick } from '@bendyline/molen-client/navigation';
        const canvas = document.querySelector('canvas');
        const source = new NavigationInputSource({ element: canvas });
        createTouchJoystick(document.querySelector('main'), source.map, { focusTarget: canvas });
        function frame() {
          canvas.dataset.forward = String(source.read(0).move.forward);
          requestAnimationFrame(frame);
        }
        frame();
      `,
      resolveDir: process.cwd(),
    },
    bundle: true,
    write: false,
    format: 'esm',
  });
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage({ hasTouch: true });
    await page.setContent(`
      <main style="position:relative;height:500px">
        <canvas tabindex="0" aria-label="World view" style="width:600px;height:300px;touch-action:none"></canvas>
      </main>
    `);
    await page.addScriptTag({ type: 'module', content: bundle.outputFiles[0]?.text ?? '' });
    const canvas = page.locator('canvas');
    const forward = () => canvas.getAttribute('data-forward');
    const box = await page.locator('.molen-touch-joystick').boundingBox();
    if (!box) throw new Error('Missing joystick');
    const thumb = { id: 1, x: box.x + box.width / 2, y: box.y + box.height / 2 - 50 };
    const look = { id: 2, x: 400, y: 100 };
    // Real touches: each event lists every finger on the screen, as a phone's do.
    const cdp = await page.context().newCDPSession(page);
    const touch = (type: string, touchPoints: { id: number; x: number; y: number }[]) =>
      cdp.send('Input.dispatchTouchEvent', { type, touchPoints });

    await touch('touchStart', [{ ...thumb, y: thumb.y + 50 }]);
    await touch('touchMove', [thumb]);
    await expect.poll(forward).not.toBe('0');
    // Another finger looks around and lifts while the thumb walks: the stick keeps walking.
    await touch('touchStart', [thumb, look]);
    await touch('touchMove', [thumb, { ...look, x: look.x + 40 }]);
    await touch('touchMove', [thumb]);
    await page.waitForTimeout(100);
    expect(await forward()).not.toBe('0');

    // A touch event that no longer lists the thumb (its lift never reached the page): let go.
    await page.evaluate(() => document.dispatchEvent(new TouchEvent('touchend', { touches: [] })));
    await expect.poll(forward).toBe('0');
    // With that finger still down as far as the browser knows, a new press takes the stick.
    const again = { ...thumb, id: 3 };
    await touch('touchStart', [thumb, { ...again, y: again.y + 50 }]);
    await touch('touchMove', [thumb, again]);
    await expect.poll(forward).not.toBe('0');

    // The page goes off screen under the thumb (an app taking its web view out of the window for
    // a moment sends it nothing else): the stick lets go at once.
    await page.evaluate(() => {
      Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true });
      document.dispatchEvent(new Event('visibilitychange'));
      Object.defineProperty(document, 'visibilityState', { value: 'visible', configurable: true });
      document.dispatchEvent(new Event('visibilitychange'));
    });
    await expect.poll(forward).toBe('0');
    await touch('touchEnd', []);
    // And it works as ever after.
    await touch('touchStart', [{ ...thumb, y: thumb.y + 50 }]);
    await touch('touchMove', [thumb]);
    await expect.poll(forward).not.toBe('0');
    await touch('touchEnd', []);
    await expect.poll(forward).toBe('0');
  } finally {
    await browser.close();
  }
});
