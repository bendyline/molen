import type { ControllerDescriptor, InputSettings } from '@bendyline/molen-schema';
import { describe, expect, it } from 'vitest';
import {
  captureControlChange,
  compileInputSettings,
  controllerDeviceKey,
  createControllerSetup,
  createControlsModel,
  describeControllerDevice,
  detectInputPlatform,
  migrateNavigationControlsV1,
  navigationControlCatalog,
  parseGamepadId,
  recognizeController,
} from '../src/controllers';
import { CONTROLLER_DATABASE } from '../src/controllers-database';
import { type InputGamepad, InputMap } from '../src/input';
import { navigationInputProfiles } from '../src/navigation/input-source';

const ECHO_ID = 'Echo Aviation Controller (Vendor: 294b Product: 190e)';
const WINDOWS_CHROME = { engine: 'chromium', os: 'windows' } as const;

/** The Honeycomb Echo as Chrome 158 on Windows read it on 2026-11-27. */
function echo(): InputGamepad {
  return {
    id: ECHO_ID,
    index: 0,
    connected: true,
    mapping: '',
    axes: [0, 0, 1, 0, 0, 1, 1, 1, 0, 1227133568],
    buttons: Array.from({ length: 25 }, (_, i) => ({
      pressed: i === 13 || i === 15,
      value: i === 13 || i === 15 ? 1 : 0,
    })),
  };
}

const TEST_ECHO: ControllerDescriptor = {
  format: 'molen/controller@1',
  id: 'test-echo',
  name: 'Test Echo',
  kind: 'flight-gamepad',
  match: [{ vendor: '294b', product: '190e' }],
  controls: [
    {
      id: 'stick-x',
      label: 'Stick left / right',
      type: 'stick',
      usage: 'x',
      rest: 'center',
      role: 'roll',
    },
    {
      id: 'stick-y',
      label: 'Stick forward / back',
      type: 'stick',
      usage: 'y',
      rest: 'center',
      role: 'pitch',
    },
    {
      id: 'throttle',
      label: 'Throttle',
      type: 'lever',
      usage: 'z',
      rest: 'max',
      role: 'power',
      invert: true,
    },
    { id: 'hat', label: 'Hat', type: 'hat', usage: 'hat', role: 'look' },
    {
      id: 'gear',
      label: 'Gear lever',
      type: 'switch',
      button: 13,
      role: 'gear-down',
      positions: { on: 'Down', off: 'Up' },
    },
  ],
  layouts: [{ when: WINDOWS_CHROME, numbering: 'hid-usage', verified: '2026-11-27' }],
  status: 'verified',
};

describe('identifying controllers', () => {
  it('parses the ids Chromium, Firefox and XInput pads report', () => {
    expect(parseGamepadId(ECHO_ID)).toEqual({
      vendor: '294b',
      product: '190e',
      name: 'Echo Aviation Controller',
    });
    expect(
      parseGamepadId('Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 09cc)'),
    ).toEqual({
      vendor: '054c',
      product: '09cc',
      name: 'Wireless Controller',
    });
    expect(parseGamepadId('45e-28e-Controller (XBOX 360 For Windows)')).toEqual({
      vendor: '045e',
      product: '028e',
      name: 'Controller (XBOX 360 For Windows)',
    });
    expect(parseGamepadId('Xbox 360 Controller (XInput STANDARD GAMEPAD)')).toEqual({
      name: 'Xbox 360 Controller',
    });
    expect(controllerDeviceKey(ECHO_ID)).toBe('usb-294b-190e');
    expect(controllerDeviceKey('Xbox 360 Controller (XInput STANDARD GAMEPAD)')).toBe(
      'name-xbox-360-controller',
    );
  });

  it('tells the browser engine and operating system apart', () => {
    expect(
      detectInputPlatform({
        userAgent:
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36',
      }),
    ).toEqual(WINDOWS_CHROME);
    expect(
      detectInputPlatform({
        userAgent: 'Mozilla/5.0 (X11; Linux x86_64; rv:140.0) Gecko/20100101 Firefox/140.0',
      }),
    ).toEqual({ engine: 'gecko', os: 'linux' });
    expect(
      detectInputPlatform({
        userAgent:
          'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15',
      }),
    ).toEqual({ engine: 'webkit', os: 'mac' });
    expect(detectInputPlatform(undefined)).toEqual({});
  });

  it('recognizes a device by USB ids and places its controls by HID usage', () => {
    const found = recognizeController(echo(), [TEST_ECHO], WINDOWS_CHROME);
    expect(found?.descriptor.id).toBe('test-echo');
    expect(found?.verified).toBe(true);
    // On another platform the description matches but has no layout: it needs confirming.
    const mac = recognizeController(echo(), [TEST_ECHO], { engine: 'webkit', os: 'mac' });
    expect(mac?.layout).toBeUndefined();
    expect(mac?.verified).toBe(false);
    const described = describeControllerDevice(echo(), {
      database: [TEST_ECHO],
      platform: WINDOWS_CHROME,
    });
    expect(described.status).toBe('verified');
    expect(described.controls.find((c) => c.id === 'throttle')?.axis).toBe(2);
    expect(described.controls.find((c) => c.id === 'hat')?.axis).toBe(9);
    // Axes and buttons the description leaves out are still listed, raw.
    expect(described.controls.find((c) => c.id === 'axis:3')).toMatchObject({ raw: true });
    expect(described.controls.find((c) => c.id === 'button:0')).toMatchObject({ raw: true });
  });

  it('gives a standard gamepad its named controls but the default mapping', () => {
    const pad: InputGamepad = {
      id: 'Xbox 360 Controller (XInput STANDARD GAMEPAD)',
      index: 1,
      connected: true,
      mapping: 'standard',
      axes: [0, 0, 0, 0],
      buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })),
    };
    const described = describeControllerDevice(pad, {
      database: CONTROLLER_DATABASE,
      platform: WINDOWS_CHROME,
    });
    expect(described.status).toBe('standard');
    expect(described.mapping).toBe('defaults');
    expect(described.controls.find((c) => c.button === 0)?.label).toBe('Bottom button (A, Cross)');
  });
});

describe('compiling settings', () => {
  const catalog = navigationControlCatalog();
  const defaults = navigationInputProfiles();

  it('gives an unknown device the defaults, tied to its own id', () => {
    const stick: InputGamepad = { ...echo(), id: 'Mystery stick' };
    const profiles = compileInputSettings({
      settings: undefined,
      defaults,
      catalog,
      devices: [stick],
    });
    const pilot = profiles.pilot;
    expect(pilot?.bindings.KeyG).toBe('nav-gear');
    expect(pilot?.axes?.find((a) => a.action === 'nav-left')).toEqual({
      axis: 0,
      action: 'nav-left',
      mode: 'negative',
      device: { id: 'Mystery stick' },
    });
    // The look axes stay standard-layout only.
    expect(pilot?.axes?.some((a) => a.action === 'nav-look-up')).toBe(false);
    expect(Object.keys(profiles).sort()).toEqual(['drive', 'fly', 'orbit', 'pilot', 'walk']);
  });

  it('maps a verified device by role: levers, hats and switches', () => {
    const profiles = compileInputSettings({
      settings: undefined,
      defaults,
      catalog,
      devices: [echo()],
      database: [TEST_ECHO],
      platform: WINDOWS_CHROME,
    });
    const pilot = profiles.pilot;
    const device = { id: ECHO_ID };
    expect(pilot?.axes).toContainEqual({
      axis: 2,
      action: 'nav-power',
      mode: 'unit',
      deadZone: 0,
      device,
      invert: true,
    });
    expect(pilot?.axes).toContainEqual({ axis: 9, action: 'nav-look-up', hat: 'up', device });
    expect(pilot?.axes).toContainEqual({ axis: 9, action: 'nav-look-left', hat: 'left', device });
    expect(pilot?.buttons).toContainEqual({
      button: 13,
      action: 'nav-gear-down',
      release: 'nav-gear-up',
      device,
    });
    // The generic defaults no longer reach a recognized device.
    expect(pilot?.buttons?.some((b) => b.action === 'nav-engine')).toBe(false);
    // On foot the stick walks.
    expect(profiles.walk?.axes).toContainEqual({
      axis: 1,
      action: 'nav-forward',
      mode: 'negative',
      device,
    });
  });

  it('applies replaced keys, host keys and a raw profile', () => {
    const hosted = navigationControlCatalog({
      groups: [
        {
          id: 'host',
          label: 'Host',
          modes: 'all',
          actions: [
            {
              id: 'host-tablet',
              label: 'Tablet',
              kind: 'button',
              action: 'host-tablet',
              keys: ['KeyM', 'KeyY'],
            },
          ],
        },
      ],
    });
    const settings: InputSettings = {
      format: 'molen/input-settings@1',
      modes: {
        pilot: { keys: { 'nav-gear': ['KeyU'] } },
        camera: { raw: { bindings: { KeyX: 'nav-up' } } },
      },
    };
    const profiles = compileInputSettings({ settings, defaults, catalog: hosted, devices: [] });
    expect(profiles.pilot?.bindings.KeyU).toBe('nav-gear');
    expect(profiles.pilot?.bindings.KeyG).toBeUndefined();
    // M is the cyclic key in the pilot profile: the host's default does not take it.
    expect(profiles.pilot?.bindings.KeyM).toBe('nav-cyclic');
    expect(profiles.pilot?.bindings.KeyY).toBe('host-tablet');
    expect(profiles.walk?.bindings.KeyM).toBe('host-tablet');
    expect(profiles.fly).toEqual({ bindings: { KeyX: 'nav-up' } });

    // `takeKeys`: the host's default wins M from the cyclic, whose other keys (none) stay.
    const taking = navigationControlCatalog({
      groups: [
        {
          id: 'host',
          label: 'Host',
          modes: 'all',
          actions: [
            {
              id: 'host-tablet',
              label: 'Tablet',
              kind: 'button',
              action: 'host-tablet',
              keys: ['KeyM'],
              takeKeys: true,
            },
          ],
        },
      ],
    });
    const took = compileInputSettings({
      settings: { format: 'molen/input-settings@1' },
      defaults,
      catalog: taking,
      devices: [],
    });
    expect(took.pilot?.bindings.KeyM).toBe('host-tablet');
    expect(Object.values(took.pilot?.bindings ?? {})).not.toContain('nav-cyclic');
    expect(took.pilot?.bindings.KeyG).toBe('nav-gear');
    // The player gives M back to the cyclic: the tablet has no key while flying.
    const back = compileInputSettings({
      settings: {
        format: 'molen/input-settings@1',
        modes: { pilot: { keys: { 'nav-cyclic': ['KeyM'] } } },
      },
      defaults,
      catalog: taking,
      devices: [],
    });
    expect(back.pilot?.bindings.KeyM).toBe('nav-cyclic');
    expect(Object.values(back.pilot?.bindings ?? {})).not.toContain('host-tablet');
    expect(() =>
      navigationControlCatalog({
        groups: [
          {
            id: 'x',
            label: 'X',
            modes: 'all',
            actions: [{ id: 'nav-x', label: 'X', kind: 'button', action: 'nav-x' }],
          },
        ],
      }),
    ).toThrow(/nav- prefix/);
  });
});

describe('the controls model', () => {
  function setup(database: readonly ControllerDescriptor[] = [TEST_ECHO]) {
    const pads: InputGamepad[] = [];
    const map = new InputMap({
      ...navigationInputProfiles().orbit,
      profiles: navigationInputProfiles(),
      profile: 'pilot',
      getGamepads: () => pads,
    });
    const saved: Array<{ settings: InputSettings; committed: boolean }> = [];
    const model = createControlsModel(map, {
      database,
      platform: WINDOWS_CHROME,
      onChange: (settings, change) => saved.push({ settings, committed: change.committed }),
    });
    return { pads, map, model, saved };
  }

  it('maps a device the moment it connects, and switches wait for a change', () => {
    const { pads, map, model } = setup();
    const pad = echo();
    pads.push(pad);
    map.update();
    expect(model.devices()[0]).toMatchObject({
      key: 'usb-294b-190e',
      status: 'verified',
      connected: true,
    });
    map.update();
    // Throttle lever at its rest (raw +1, inverted): idle.
    expect(map.hasAxis('nav-power')).toBe(true);
    expect(map.value('nav-power')).toBe(0);
    pad.axes = [0, 0, -1, 0, 0, 1, 1, 1, 0, 1227133568];
    map.update();
    expect(map.value('nav-power')).toBe(1);
    // The gear lever sat down when the device appeared: nothing until it moves.
    expect(map.isActive('nav-gear-down')).toBe(false);
    pad.buttons = pad.buttons.map((b, i) => (i === 13 ? { pressed: false, value: 0 } : b));
    map.update();
    expect(map.isActive('nav-gear-up')).toBe(true);
  });

  it('edits keys and device bindings, reports committed changes and undoes them', () => {
    const { pads, map, model, saved } = setup();
    pads.push(echo());
    map.update();
    model.bindKey('pilot', 'nav-gear', 'KeyU');
    expect(model.keys('pilot', 'nav-gear')).toEqual(['KeyG', 'KeyU']);
    model.bindKey('pilot', 'nav-flaps', 'KeyU');
    expect(model.keys('pilot', 'nav-gear')).toEqual(['KeyG']);
    expect(model.keyAction('pilot', 'KeyU')).toBe('nav-flaps');
    expect(map.getProfile('pilot').bindings.KeyU).toBe('nav-flaps');
    const before = model.deviceBindings('pilot', 'usb-294b-190e');
    expect(before).toContainEqual({ control: 'throttle', action: 'nav-power' });
    model.bindControl(
      'pilot',
      'usb-294b-190e',
      { control: 'throttle', action: 'nav-mixture' },
      { replace: true },
    );
    const after = model.deviceBindings('pilot', 'usb-294b-190e');
    expect(after).toContainEqual({ control: 'throttle', action: 'nav-mixture' });
    expect(after).not.toContainEqual({ control: 'throttle', action: 'nav-power' });
    expect(model.settings().devices?.['usb-294b-190e']).toEqual({
      name: 'Test Echo',
      descriptor: 'test-echo',
    });
    model.updateDeviceBinding(
      'pilot',
      'usb-294b-190e',
      after.length - 1,
      { deadZone: 0.1 },
      { commit: false },
    );
    model.updateDeviceBinding('pilot', 'usb-294b-190e', after.length - 1, { deadZone: 0.2 });
    expect(saved.map((s) => s.committed)).toEqual([true, true, true, false, true]);
    model.undo();
    expect(model.deviceBindings('pilot', 'usb-294b-190e').at(-1)).toEqual({
      control: 'throttle',
      action: 'nav-mixture',
    });
    model.undo();
    expect(model.isCustomized('pilot', 'usb-294b-190e')).toBe(false);
    expect(model.redo()).toBe(true);
    model.resetAll();
    expect(model.settings()).toEqual({ format: 'molen/input-settings@1' });
  });

  it('switches progressive keys in the settings and on the navigation input it was given', () => {
    const map = new InputMap({
      ...navigationInputProfiles().orbit,
      profiles: navigationInputProfiles(),
    });
    const navigation: boolean[] = [];
    const saved: InputSettings[] = [];
    const model = createControlsModel(map, {
      settings: { format: 'molen/input-settings@1', keyboard: { progressive: false } },
      navigation: { setProgressiveKeys: (enabled) => navigation.push(enabled) },
      onChange: (settings, change) => {
        if (change.committed) saved.push(settings);
      },
    });
    // Applied from the start.
    expect(model.progressiveKeys()).toBe(false);
    expect(navigation.at(-1)).toBe(false);
    model.setProgressiveKeys(true);
    // On is the default: the stored document leaves it out.
    expect(model.settings()).toEqual({ format: 'molen/input-settings@1' });
    expect(navigation.at(-1)).toBe(true);
    model.setProgressiveKeys(true);
    expect(saved).toHaveLength(1);
    model.setProgressiveKeys(false);
    expect(saved.at(-1)?.keyboard).toEqual({ progressive: false });
    model.undo();
    expect(model.progressiveKeys()).toBe(true);
    model.redo();
    expect(navigation.at(-1)).toBe(false);
    model.resetAll();
    expect(model.progressiveKeys()).toBe(true);
    expect(navigation.at(-1)).toBe(true);
    model.replaceSettings({ format: 'molen/input-settings@1', keyboard: { progressive: false } });
    expect(navigation.at(-1)).toBe(false);
    model.dispose();
  });

  it('keeps defaults for a device needing confirmation until setup describes it', () => {
    const unverified = { ...TEST_ECHO, status: 'unverified' as const };
    const { pads, map, model } = setup([unverified]);
    pads.push(echo());
    map.update();
    const device = model.device('usb-294b-190e');
    expect(device?.status).toBe('confirm');
    expect(model.deviceBindings('pilot', 'usb-294b-190e')).toContainEqual({
      control: 'stick-x',
      action: 'roll',
    });
    expect(map.hasAxis('nav-power')).toBe(false);
    model.setDeviceDescription('usb-294b-190e', {
      kind: 'flight-gamepad',
      controls: [
        { id: 'lever', label: 'Lever', type: 'lever', rest: 'max', role: 'power', invert: true },
      ],
      layout: { numbering: 'explicit', axes: { lever: 5 } },
    });
    map.update();
    expect(model.device('usb-294b-190e')?.status).toBe('custom');
    expect(map.hasAxis('nav-power')).toBe(true);
    expect(model.settings().devices?.['usb-294b-190e']?.custom?.layout.axes).toEqual({ lever: 5 });
  });

  it('repairs stored junk instead of failing', () => {
    const map = new InputMap({
      bindings: {},
      profiles: navigationInputProfiles(),
      getGamepads: () => [],
    });
    const model = createControlsModel(map, {
      settings: { format: 'molen/input-settings@9', x: 1 },
    });
    expect(model.settings()).toEqual({ format: 'molen/input-settings@1' });
  });
});

describe('capturing and guided setup', () => {
  it('finds a hat leaving centre and a latched switch flipping off', () => {
    const before = echo();
    const hat = { ...before, axes: [...before.axes.slice(0, 9), -1] };
    expect(captureControlChange(before, hat)).toEqual({ type: 'hat', index: 9, direction: 'up' });
    const flipped = {
      ...before,
      buttons: before.buttons.map((b, i) => (i === 15 ? { pressed: false, value: 0 } : b)),
    };
    expect(captureControlChange(before, flipped)).toEqual({
      type: 'button',
      index: 15,
      released: true,
    });
  });

  it('describes a device from a player moving each control', () => {
    const setupRun = createControllerSetup({
      kind: 'flight-gamepad',
      steps: [
        {
          id: 'stick-x',
          label: 'Stick',
          prompt: 'setup.prompt.roll',
          expect: 'centered',
          type: 'stick',
          role: 'roll',
          optional: false,
        },
        {
          id: 'throttle',
          label: 'Throttle',
          prompt: 'setup.prompt.power',
          expect: 'lever',
          type: 'lever',
          role: 'power',
          optional: false,
        },
        {
          id: 'gear',
          label: 'Gear',
          prompt: 'setup.prompt.gear-down',
          expect: 'switch',
          type: 'switch',
          role: 'gear-down',
          optional: true,
        },
      ],
    });
    const pad = echo();
    let now = 0;
    const read = (axes: number[], buttons?: number[]): void => {
      pad.axes = axes;
      if (buttons)
        pad.buttons = pad.buttons.map((_, i) => ({
          pressed: buttons.includes(i),
          value: Number(buttons.includes(i)),
        }));
      now += 100;
      setupRun.observe(pad, now);
    };
    const rest = [0, 0, 1, 0, 0, 1, 1, 1, 0, 1227133568];
    read(rest);
    // Stick: left (negative raw) first, then right, then back to centre.
    read([-0.9, ...rest.slice(1)]);
    read([0.95, ...rest.slice(1)]);
    read([0.02, ...rest.slice(1)]);
    expect(setupRun.state().phase).toBe('done');
    setupRun.next();
    // Throttle on axis 5 resting at +1: pushed to full it reads -1 and is held there.
    read(rest);
    read([0, 0, 1, 0, 0, -0.98, 1, 1, 0, 1227133568]);
    for (let i = 0; i < 8; i++) read([0, 0, 1, 0, 0, -0.98, 1, 1, 0, 1227133568]);
    expect(setupRun.state().phase).toBe('done');
    setupRun.next();
    // Gear lever down releases button 13, which was held.
    read(rest, [13, 15]);
    // Up and back down first, then down: the lever settles released, and that is what counts.
    read(rest, [12, 15]);
    read(rest, [13, 15]);
    read(rest, [15]);
    expect(setupRun.state().phase).toBe('moving');
    for (let i = 0; i < 7; i++) read(rest, [15]);
    expect(setupRun.state().phase).toBe('done');
    setupRun.next();
    expect(setupRun.finished()).toBe(true);
    const result = setupRun.result();
    expect(result.layout).toEqual({
      numbering: 'explicit',
      axes: { 'stick-x': 0, throttle: 5 },
      buttons: { gear: 13 },
      axisCount: 10,
      buttonCount: 25,
    });
    expect(result.controls).toEqual([
      { id: 'stick-x', label: 'Stick', type: 'stick', rest: 'center', role: 'roll' },
      {
        id: 'throttle',
        label: 'Throttle',
        type: 'lever',
        rest: 'max',
        role: 'power',
        invert: true,
      },
      // Pressed reads "up": the switch's role and positions turn round.
      {
        id: 'gear',
        label: 'Gear',
        type: 'switch',
        role: 'gear-up',
        positions: { on: 'Up', off: 'Down' },
      },
    ]);
  });
});

describe('migrating the old dialog', () => {
  it("turns each device's saved bindings into that device's bindings", () => {
    const profiles = navigationInputProfiles();
    const pilot = structuredClone(profiles.pilot);
    pilot.axes = [
      ...(pilot.axes ?? []).filter((a) => a.axis !== 3),
      {
        axis: 5,
        action: 'nav-power',
        mode: 'unit',
        deadZone: 0,
        device: { id: ECHO_ID },
        invert: true,
      },
    ];
    const settings = migrateNavigationControlsV1(
      { pilot, walk: profiles.walk },
      navigationControlCatalog(),
    );
    const bindings = settings?.modes?.pilot?.devices?.['usb-294b-190e'];
    expect(bindings).toContainEqual({
      control: 'axis:5',
      action: 'nav-power',
      invert: true,
      deadZone: 0,
    });
    expect(bindings).toContainEqual({ control: 'axis:0', action: 'roll' });
    expect(settings?.devices?.['usb-294b-190e']).toEqual({ name: 'Echo Aviation Controller' });
    expect(settings?.modes?.walk).toBeUndefined();
    expect(migrateNavigationControlsV1(null, navigationControlCatalog())).toBeUndefined();
  });
});

describe('the controller database', () => {
  it('is valid, and knows the Echo from the readings of a real unit', () => {
    const ids = new Set(CONTROLLER_DATABASE.map((d) => d.id));
    expect(ids.size).toBe(CONTROLLER_DATABASE.length);
    const echoDevice = describeControllerDevice(echo(), {
      database: CONTROLLER_DATABASE,
      platform: WINDOWS_CHROME,
    });
    expect(echoDevice.name).toBe('Honeycomb Echo');
    // From its specifications: a player checks its controls before the recommended mapping.
    expect(echoDevice.status).toBe('confirm');
    expect(echoDevice.mapping).toBe('defaults');
    const at = (id: string) => echoDevice.controls.find((c) => c.id === id);
    expect([
      at('lever-2')?.axis,
      at('lever-3')?.axis,
      at('lever-4')?.axis,
      at('hat')?.axis,
    ]).toEqual([5, 7, 6, 9]);
    expect(at('gear')?.button).toBe(13);
    // Every axis and button the browser reports is described.
    expect(echoDevice.controls.filter((c) => c.raw).map((c) => c.id)).toEqual(['axis:4', 'axis:8']);
  });
});
