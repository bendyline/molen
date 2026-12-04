import { mkdir, readFile } from 'node:fs/promises';
import { build } from 'esbuild';
import { chromium, type Page } from 'playwright';
import { expect, it } from 'vitest';

const OUTPUT = 'test/golden/__output__';

async function open(
  query = '',
): Promise<{ page: Page; errors: string[]; close: () => Promise<void> }> {
  const bundle = await build({
    entryPoints: ['test/fixtures/controls.tsx'],
    bundle: true,
    write: false,
    format: 'esm',
    jsx: 'automatic',
  });
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1100, height: 900 } });
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.setContent('<main><div id="root"></div></main>');
  if (query) await page.evaluate(() => Object.assign(window, { withMystery: true }));
  await page.addStyleTag({ content: await readFile('src/style.css', 'utf8') });
  await page.addScriptTag({ type: 'module', content: bundle.outputFiles[0]?.text ?? '' });
  await page.getByRole('heading', { name: 'Controls', exact: true }).waitFor();
  return { page, errors, close: () => browser.close() };
}

const move = (page: Page, axes: number[]): Promise<void> =>
  page.evaluate((next) => {
    const pad = window.pads[0];
    if (pad) pad.axes = next;
  }, axes);

it('recognizes a controller, shows its mapping live, and binds by moving and pressing', async () => {
  const { page, errors, close } = await open();
  await mkdir(OUTPUT, { recursive: true });
  try {
    const rest = [0, 0, 1, 0, 0, 1, 1, 1, 0, 1227133568];
    await page.getByRole('button', { name: /Test Echo.*Recognized/ }).waitFor();
    // The recommended mapping: the throttle lever drives the throttle row.
    const throttle = page.locator('[data-part="row"]', { hasText: 'Throttle or collective' });
    await throttle.getByText('Lever 1').waitFor();
    await move(page, [0, 0, -1, ...rest.slice(3)]);
    await throttle.locator('[data-part="meter"][data-active]').waitFor();
    await move(page, rest);
    // At idle the lever (resting at raw +1, reversed) reads 0.
    await throttle.locator('[data-part="meter"]:not([data-active])').waitFor();
    await page.screenshot({ path: `${OUTPUT}/controls-flying.png`, fullPage: true });

    // Bind the mixture to the second lever by moving it to full.
    const mixture = page.locator('[data-part="row"]', { hasText: /^Mixture/ });
    await mixture.getByRole('button', { name: 'Add a binding for Mixture' }).click();
    await page.getByRole('dialog', { name: 'Binding Mixture' }).waitFor();
    await move(page, [0, 0, 1, 0, 0, -1, 1, 1, 0, 1227133568]);
    await mixture.getByText('Lever 2').waitFor();
    await mixture.locator('[data-part="meter"][data-active]').waitFor();
    expect(
      await page.evaluate(() =>
        window.saved
          .at(-1)
          ?.modes?.pilot?.devices?.['usb-294b-190e']?.find((b) => b.action === 'nav-mixture'),
      ),
    ).toEqual({ control: 'lever-2', action: 'nav-mixture', invert: true });
    await move(page, rest);
    // Wait for the panel (it reads every 50 ms) to see the lever back at rest. A capture started
    // sooner takes the lever at full as its rest, sees it come back and offers Lever 2 to the
    // gear ("already drives Mixture"), and a key pressed then is ignored.
    await mixture.locator('[data-part="meter"]:not([data-active])').waitFor();

    // Keys: U for the gear; G already drives the gear, so taking it for the engine asks first.
    const gear = page.locator('[data-part="row"]', { hasText: 'Landing gear up / down' });
    await gear.getByRole('button', { name: /Add a binding/ }).click();
    await page.keyboard.press('u');
    await gear.getByRole('button', { name: 'Edit Key U' }).waitFor();
    const engine = page.locator('[data-part="row"]', { hasText: 'Engine on / off' });
    await engine.getByRole('button', { name: /Add a binding/ }).click();
    await page.keyboard.press('g');
    // The conflict names the row, not the action's name.
    await page.getByRole('alert').getByText('G already drives Landing gear up / down').waitFor();
    // Cancel keeps the prompt; a click on + again still takes the next key (focus comes back).
    await page.getByRole('dialog').getByRole('button', { name: 'Cancel' }).click();
    await engine.getByRole('button', { name: /Add a binding/ }).click();
    await page.keyboard.press('g');
    await page.getByRole('alert').getByText('G already drives').waitFor();
    await page.getByRole('button', { name: 'Move G here' }).click();
    await engine.getByRole('button', { name: 'Edit Key G' }).waitFor();
    expect(await page.evaluate(() => window.controls.getProfile('pilot').bindings.KeyG)).toBe(
      'nav-engine',
    );

    // Undo puts G back on the gear.
    await page.getByRole('button', { name: 'Undo' }).click();
    expect(await page.evaluate(() => window.controls.getProfile('pilot').bindings.KeyG)).toBe(
      'nav-gear',
    );

    // Host actions show in every mode with their default key.
    await page.getByRole('tab', { name: 'On foot' }).click();
    await page
      .locator('[data-part="row"]', { hasText: 'Open the tablet' })
      .getByText('Y')
      .waitFor();

    // Editing does not fly the aircraft: gameplay input is suspended.
    await move(page, [0, -1, -1, ...rest.slice(3)]);
    expect(await page.evaluate(() => window.controls.value('nav-forward'))).toBe(0);
    await move(page, rest);

    // The device page lists its controls live.
    await page
      .getByRole('navigation')
      .getByRole('button', { name: /Test Echo/ })
      .click();
    await page.getByRole('heading', { name: 'Test Echo' }).waitFor();
    await page.getByText('Hat switch').waitFor();
    await page.screenshot({ path: `${OUTPUT}/controls-device.png`, fullPage: true });

    await page.setViewportSize({ width: 360, height: 800 });
    await page.getByRole('button', { name: 'Back to actions' }).click();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
    ).toBe(true);
    await page.screenshot({ path: `${OUTPUT}/controls-phone.png`, fullPage: true });
    expect(errors).toEqual([]);
  } finally {
    await close();
  }
}, 60_000);

it('sets up an unknown controller by asking for each control', async () => {
  const { page, errors, close } = await open('?mystery');
  try {
    await page.getByRole('button', { name: /Mystery Pedals.*Not set up yet/ }).click();
    await page.getByRole('button', { name: 'Set up this controller' }).click();
    await page.getByLabel('What kind of controller is it?').selectOption('pedals');
    await page.getByRole('button', { name: 'Start' }).click();
    const setPedals = (axes: number[]) =>
      page.evaluate((next) => {
        const pad = window.pads[1];
        if (pad) pad.axes = next;
      }, axes);
    await page.getByText('Press the left side of Rudder pedals').waitFor();
    for (const x of [0, -0.9, 0.9, 0]) {
      await setPedals([x, 1, 1]);
      await page.waitForTimeout(120);
    }
    await page.getByText('Found: Axis 1').waitFor();
    await page.getByRole('button', { name: 'Next' }).click();
    // Each step takes the first reading after it starts as its rest (the panel reads every 50 ms):
    // hold still for a beat first, as a player would, or the press itself becomes the baseline.
    await page.waitForTimeout(120);
    // Left toe brake on axis 2, resting at +1, pressed to -1 and held.
    await setPedals([0, -1, 1]);
    await page.getByText('Found: Axis 2').waitFor({ timeout: 5000 });
    await page.getByRole('button', { name: 'Next' }).click();
    await setPedals([0, 1, 1]);
    await page.getByRole('button', { name: 'Skip' }).click();
    await page.getByRole('button', { name: 'Save setup' }).click();
    await page.getByText('Setup saved').waitFor();
    expect(
      await page.evaluate(
        () => window.saved.at(-1)?.devices?.['usb-1234-abcd']?.custom?.layout.axes,
      ),
    ).toEqual({ rudder: 0, 'brake-left': 1 });
    // Its toe brake now brakes the aircraft.
    expect(
      await page.evaluate(() =>
        window.controls.getProfile('pilot').axes?.find((a) => a.action === 'nav-jump'),
      ),
    ).toMatchObject({ axis: 1, mode: 'unit', invert: true });
    expect(errors).toEqual([]);
  } finally {
    await close();
  }
}, 60_000);
