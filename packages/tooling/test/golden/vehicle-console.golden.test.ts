import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { type Browser, chromium } from 'playwright';
import { expect, it } from 'vitest';

// The vehicle console's touch mechanics in a real browser: an aircraft laid out as the P-51's
// cockpit (stick, one quadrant lever, a pair of pedals, the bolted-on module's gear plunger), its
// controls worked by two touches at once, a slide, a throw and a hold; and the same console for a
// device without touch, shown only while progressive keys (Shift held) move the stick or pedals.
// Pixels are not compared: the parts' look is reviewed with the World Explorer's
// capture-vehicle-console.mjs.
const page = `
  import * as THREE from 'three';
  import { applyAircraftControl, createAircraftVisual } from '@bendyline/molen-client/aircraft';
  import { createVehicleConsole } from '@bendyline/molen-client/console';
  import { NavigationInputSource } from '@bendyline/molen-client/navigation';
  import types from '../../../../content/entities/source/aircraft/p-51/entity.types.json';

  const spec = Object.values(types.types)[0].components.aircraft.spec;
  const group = (name, at = [0, 0, 0], control) => {
    const node = new THREE.Group();
    node.name = name;
    node.position.set(...at);
    if (control) node.userData.aircraftControl = control;
    return node;
  };
  const box = (name, size, at) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size, 2, 2, 2), new THREE.MeshStandardMaterial());
    mesh.name = name;
    mesh.position.set(...at);
    return mesh;
  };
  const model = group('aircraft');
  const cockpit = group('cockpit');
  const stick = group('control-stick', [0, 1.39, 0.25]);
  stick.add(box('stick-shaft', [0.02, 0.32, 0.02], [0, 0.16, 0]));
  const quadrant = group('throttle-quadrant', [0.37, 1.72, 0.21]);
  const lever = group('engine-control-0', [0, 0.03, 0.09], {
    action: 'power',
    motion: { property: 'rotation', axis: 'x', scale: 0.65 },
  });
  lever.add(box('engine-lever-0', [0.01, 0.1, 0.01], [0, 0.05, 0]));
  quadrant.add(lever);
  cockpit.add(stick, quadrant);
  for (const side of [-1, 1]) {
    const pedal = group('rudder-control-' + side, [0, 0, 0], {
      action: 'yaw',
      motion: { property: 'position', axis: 'z', scale: -side * 0.035 },
    });
    pedal.add(box('rudder-pedal-' + side, [0.16, 0.12, 0.025], [side * 0.145, 1.42, 0.465]));
    cockpit.add(pedal);
  }
  const kit = group('flight-controls');
  const plunger = group('flight-gear-common', [-0.2, 1.47, 0.46], {
    action: 'gear',
    motion: { property: 'position', axis: 'y', scale: -0.025 },
  });
  plunger.add(box('flight-gear-common-moving', [0.03, 0.02, 0.03], [0, 0, -0.03]));
  kit.add(plunger);
  model.add(cockpit, kit);
  const visual = createAircraftVisual(model, spec);

  const canvas = document.querySelector('canvas');
  const input = new NavigationInputSource({ element: canvas, profile: 'pilot' });
  const air = {
    input: { power: 0.3, pitch: 0, roll: 0, yaw: 0, engine: true, gear: true, flaps: 0, brake: false },
    state: { grounded: false, engines: {}, velocity: [0, 0, 0], rpm: 1, rotorAngle: 0 },
  };
  const vehicleConsole = createVehicleConsole(document.querySelector('main'), {
    input: input.map,
    focusTarget: canvas,
    display: window.CONSOLE_DISPLAY ?? 'touch',
  });
  vehicleConsole.setSubject({
    kind: 'aircraft',
    visual,
    spec,
    session: () => ({
      id: 'p51',
      cockpit: visual.cockpit,
      spec,
      input: air.input,
      state: air.state,
      change: (change) => {
        air.input = applyAircraftControl(air.input, change, spec, air.state);
      },
      release: () => {},
    }),
  });
  function frame(now) {
    const read = input.read(1 / 60);
    air.input = {
      ...air.input,
      pitch: -read.move.forward,
      roll: read.move.right,
      yaw: read.pilot?.yaw ?? 0,
      brake: read.jump,
    };
    visual.update(air.state, air.input, 600);
    vehicleConsole.showKeys(read.progressive);
    vehicleConsole.update(now);
    canvas.dataset.input = JSON.stringify(air.input);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  window.consoleLayout = () => Object.fromEntries(vehicleConsole.layout?.rects ?? []);
  window.consoleShowing = () => vehicleConsole.showing;
  window.consoleDrawing = () => vehicleConsole.drawing;
`;

/** Bundle the page and open it in a fresh browser with a console of the given display. */
async function open(display: 'touch' | 'keys', options: Parameters<Browser['newContext']>[0]) {
  const bundle = await build({
    stdin: {
      contents: page,
      resolveDir: fileURLToPath(new URL('.', import.meta.url)),
      loader: 'js',
    },
    bundle: true,
    write: false,
    format: 'esm',
    loader: { '.json': 'json' },
  });
  const browser = await chromium.launch({
    headless: true,
    args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
  });
  const context = await browser.newContext(options);
  const tab = await context.newPage();
  const errors: string[] = [];
  tab.on('pageerror', (error) => errors.push(error.message));
  await tab.setContent(`<!doctype html>
    <html><head><meta name="viewport" content="width=device-width, initial-scale=1"></head>
    <body style="margin:0"><main style="position:relative;width:100vw;height:100vh">
      <canvas tabindex="0" aria-label="World view" style="display:block;width:100%;height:100%"></canvas>
    </main></body></html>`);
  await tab.evaluate((shown) => {
    (window as unknown as { CONSOLE_DISPLAY: string }).CONSOLE_DISPLAY = shown;
  }, display);
  await tab.addScriptTag({ type: 'module', content: bundle.outputFiles[0]?.text ?? '' });
  await tab.waitForFunction(() => document.querySelector('canvas')?.dataset.input);
  const read = async () =>
    JSON.parse((await tab.locator('canvas[tabindex]').getAttribute('data-input')) ?? '{}');
  return { browser, context, tab, errors, read };
}

it('works an aircraft console with two touches at once, a slide, a throw and a hold', async () => {
  const { browser, context, tab, errors, read } = await open('touch', {
    viewport: { width: 852, height: 393 },
    hasTouch: true,
    isMobile: true,
  });
  try {
    type Rect = { left: number; top: number; width: number; height: number };
    const rects = (await tab.evaluate('window.consoleLayout()')) as Record<string, Rect>;
    for (const id of ['stick', 'pedals', 'throttle', 'gear', 'brakes'])
      expect(rects[id], id).toBeDefined();
    // The touch stick's box is where the plain stick's always was.
    const stick = await tab.locator('.molen-touch-joystick').boundingBox();
    // 144 px and a 2 px border, 24 px in from the corner.
    expect(stick).toMatchObject({ x: 24, y: 393 - 24 - 148, width: 148, height: 148 });
    const touch = await context.newCDPSession(tab);
    const send = (type: string, touchPoints: { x: number; y: number; id: number }[]) =>
      touch.send('Input.dispatchTouchEvent', { type, touchPoints });
    const center = (r: Rect) => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 });

    // Two thumbs: stick forward and throttle up at once.
    const s = { x: 24 + 72, y: 393 - 24 - 72 };
    const t = center(rects.throttle as Rect);
    await send('touchStart', [{ ...s, id: 1 }]);
    await send('touchStart', [
      { ...s, id: 1 },
      { ...t, id: 2 },
    ]);
    for (let step = 1; step <= 6; step++) {
      await send('touchMove', [
        { x: s.x, y: s.y - step * 8, id: 1 },
        { x: t.x, y: t.y - step * 10, id: 2 },
      ]);
    }
    await expect.poll(async () => (await read()).pitch).toBeLessThan(-0.3);
    expect((await read()).power).toBeGreaterThan(0.5);
    await send('touchEnd', []);
    await expect.poll(async () => (await read()).pitch).toBe(0);
    const power = (await read()).power;
    expect(power).toBeGreaterThan(0.5);

    // The rudder slides and centers.
    const p = center(rects.pedals as Rect);
    await send('touchStart', [{ ...p, id: 3 }]);
    await send('touchMove', [{ x: p.x + 40, y: p.y, id: 3 }]);
    await expect.poll(async () => (await read()).yaw).toBeGreaterThan(0.4);
    await send('touchEnd', []);
    await expect.poll(async () => (await read()).yaw).toBe(0);

    // The gear handle throws up past halfway; the brakes work while held.
    const g = center(rects.gear as Rect);
    await send('touchStart', [{ ...g, id: 4 }]);
    await send('touchMove', [{ x: g.x, y: g.y - 60, id: 4 }]);
    await send('touchEnd', []);
    await expect.poll(async () => (await read()).gear).toBe(false);
    const b = center(rects.brakes as Rect);
    await send('touchStart', [{ ...b, id: 5 }]);
    await expect.poll(async () => (await read()).brake).toBe(true);
    await send('touchEnd', []);
    await expect.poll(async () => (await read()).brake).toBe(false);
    expect((await read()).power).toBe(power);
    // The page never scrolled or zoomed under the touches.
    expect(await tab.evaluate(() => scrollY)).toBe(0);
    expect(errors).toEqual([]);
  } finally {
    await browser.close();
  }
});

it('outlines its controls while its context is lost, and draws them again once it is back', async () => {
  const { browser, context, tab, errors, read } = await open('touch', {
    viewport: { width: 852, height: 393 },
    hasTouch: true,
    isMobile: true,
  });
  try {
    type Rect = { left: number; top: number; width: number; height: number };
    const drawing = () => tab.evaluate('window.consoleDrawing()') as Promise<boolean>;
    // A lost console shows each control's zone as an outline labelled with its id.
    const outlined = () => tab.getByText('throttle', { exact: true }).count();
    const stripDisplay = () =>
      tab.locator('canvas.molen-console-strip').evaluate((e) => (e as HTMLElement).style.display);
    // The strip's own context, as WebKit takes every context of a page at once (an iPad in flight).
    const loseContext = (action: 'loseContext' | 'restoreContext') =>
      tab.evaluate((call) => {
        const strip = document.querySelector('canvas.molen-console-strip') as HTMLCanvasElement;
        const gl = strip.getContext('webgl2') as WebGL2RenderingContext;
        const extension = gl.getExtension('WEBGL_lose_context') as WEBGL_lose_context;
        (window as unknown as { loseStrip?: WEBGL_lose_context }).loseStrip ??= extension;
        (window as unknown as { loseStrip: WEBGL_lose_context }).loseStrip[call]();
      }, action);
    expect(await drawing()).toBe(true);
    expect(await outlined()).toBe(0);

    await loseContext('loseContext');
    await expect.poll(drawing).toBe(false);
    expect(await outlined()).toBe(1);
    expect(await stripDisplay()).toBe('none');

    await loseContext('restoreContext');
    await expect.poll(drawing).toBe(true);
    expect(await outlined()).toBe(0);
    expect(await stripDisplay()).toBe('');

    // Built again, the controls still work: the brakes while held.
    const rects = (await tab.evaluate('window.consoleLayout()')) as Record<string, Rect>;
    const brakes = rects.brakes as Rect;
    const touch = await context.newCDPSession(tab);
    const at = { x: brakes.left + brakes.width / 2, y: brakes.top + brakes.height / 2, id: 1 };
    await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [at] });
    await expect.poll(async () => (await read()).brake).toBe(true);
    await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await expect.poll(async () => (await read()).brake).toBe(false);
    expect(errors).toEqual([]);
  } finally {
    await browser.close();
  }
});

it('shows a console without touch only while progressive keys move the stick or pedals', async () => {
  const { browser, tab, errors, read } = await open('keys', {
    viewport: { width: 1280, height: 720 },
  });
  try {
    const showing = async () =>
      ((await tab.evaluate('window.consoleShowing()')) as string[]).slice().sort();
    await tab.focus('canvas[tabindex]');
    // Nothing on show, nothing to press, and the host's layout untouched.
    expect(await showing()).toEqual([]);
    expect(Object.keys((await tab.evaluate('window.consoleLayout()')) as object).sort()).toEqual([
      'pedals',
      'stick',
    ]);
    expect(await tab.locator('.molen-console-button').count()).toBe(0);
    expect(
      await tab.locator('.molen-touch-joystick').evaluate((e) => getComputedStyle(e).pointerEvents),
    ).toBe('none');
    const consoleHeight = () =>
      tab.evaluate(() =>
        document.querySelector('main')?.style.getPropertyValue('--molen-console-height'),
      );
    expect(await consoleHeight()).toBe('0px');

    // A plain key pushes the pedals to the stop and lets them spring back, with nothing shown.
    await tab.keyboard.down('KeyE');
    await expect.poll(async () => (await read()).yaw).toBe(1);
    await tab.waitForTimeout(200);
    expect(await showing()).toEqual([]);
    await tab.keyboard.up('KeyE');
    await expect.poll(async () => (await read()).yaw).toBe(0);

    // Shift+D held banks the stick over gradually: it shows, and stays where D lets go, whichever
    // comes up first. A held key moves 0.8 deflections a second and the page steps 1/60 s a frame,
    // so 0.3 takes 23 frames: within a second at 60 a second, several on a software-rendered CI
    // runner (one drew 7 frames in the poll's default second).
    await tab.keyboard.down('Shift');
    await tab.keyboard.down('KeyD');
    await expect.poll(async () => (await read()).roll, { timeout: 8000 }).toBeGreaterThan(0.3);
    expect(await showing()).toEqual(['stick']);
    // It comes and goes over the view: the host's layout stays put.
    expect(await consoleHeight()).toBe('0px');
    await tab.keyboard.up('Shift');
    await tab.keyboard.up('KeyD');
    const banked = (await read()).roll;
    expect(banked).toBeLessThan(1);
    await tab.waitForTimeout(400);
    expect((await read()).roll).toBe(banked);
    expect(await showing()).toEqual(['stick']);

    // A Shift+D tap eases it back to centre; a couple of seconds later the stick fades away.
    // Easing back takes up to 60 frames (one deflection a second, 1/60 s a frame), which a
    // software-rendered CI runner draws in several seconds.
    await tab.keyboard.down('Shift');
    await tab.keyboard.press('KeyD');
    await tab.keyboard.up('Shift');
    await expect.poll(async () => (await read()).roll, { timeout: 8000 }).toBe(0);
    expect(await showing()).toEqual(['stick']);
    await expect.poll(showing, { timeout: 8000 }).toEqual([]);

    // Shift+E brings the pedals out the same way.
    await tab.keyboard.down('Shift');
    await tab.keyboard.down('KeyE');
    await expect.poll(async () => (await read()).yaw, { timeout: 8000 }).toBeGreaterThan(0.2);
    expect(await showing()).toEqual(['pedals']);
    await tab.keyboard.up('KeyE');
    await tab.keyboard.up('Shift');
    expect(errors).toEqual([]);
  } finally {
    await browser.close();
  }
});
