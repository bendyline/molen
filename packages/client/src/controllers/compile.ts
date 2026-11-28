// From a player's settings to runnable input profiles. Each connected device is described (its
// controls and where they sit on this platform), its bindings for each mode are chosen (the
// player's, else a recommended mapping by role, else the engine's defaults) and resolved to raw
// axis and button indices for that one device.

import type {
  ControllerControlType,
  ControllerKind,
  ControllerLayout,
  ControllerRole,
  GamepadAxisBinding,
  GamepadButtonBinding,
  InputControlBinding,
  InputDevice,
  InputHatDirection,
  InputProfile,
  InputSettings,
} from '@bendyline/molen-schema';
import { controllerControlReadsAxis } from '@bendyline/molen-schema';
import type { InputGamepad } from '../input';
import {
  type ControlAction,
  type ControlCatalog,
  type ControlMode,
  controlModeActions,
  findControlAction,
  type HostControlAction,
  hostControlKeys,
} from './catalog';
import {
  type ControllerDatabase,
  type ControllerRecognition,
  controllerControlIndex,
  recognizeController,
} from './database';
import {
  controllerDeviceKey,
  type GamepadIdentity,
  type InputPlatform,
  parseGamepadId,
} from './identify';

/** One control of a described device, placed on this platform when its index is known. */
export interface ControlDeviceControl {
  id: string;
  label: string;
  type: ControllerControlType;
  role?: ControllerRole;
  rest?: 'center' | 'min' | 'max';
  invert?: boolean;
  positions?: { on: string; off: string };
  /** Axis index on this platform (axis-like controls). */
  axis?: number;
  /** Button index (buttons and switches). */
  button?: number;
  /** Not in the device's description: a bare axis or button the browser reports. */
  raw?: boolean;
}

/**
 * How well the engine knows a device.
 * - `verified`: a description checked on real hardware, with a checked layout for this platform.
 * - `confirm`: a description from specifications, or without a checked layout here; the player
 *   confirms each control before its recommended mapping applies.
 * - `custom`: the player described it with guided setup on this browser.
 * - `standard`: the browser lays it out as the standard gamepad; the engine's defaults fit it.
 * - `unknown`: nothing is known beyond its axes and buttons.
 */
export type ControlDeviceStatus = 'verified' | 'confirm' | 'custom' | 'standard' | 'unknown';

/** Everything the engine knows about one device. */
export interface ControlDeviceDescription {
  key: string;
  identity: GamepadIdentity;
  name: string;
  kind: ControllerKind;
  status: ControlDeviceStatus;
  recognition?: ControllerRecognition;
  controls: ControlDeviceControl[];
  /** What drives the device while the player has not changed its bindings in a mode. */
  mapping: 'recommended' | 'defaults';
}

export interface DescribeOptions {
  settings?: InputSettings | undefined;
  database?: ControllerDatabase | undefined;
  platform?: InputPlatform | undefined;
}

const AXIS_LABEL = (index: number): string => `Axis ${index + 1}`;
const BUTTON_LABEL = (index: number): string => `Button ${index + 1}`;

/** Parse a raw control id: `axis:3` or `button:12`. */
export function rawControl(id: string): { axis: number } | { button: number } | undefined {
  const match = /^(axis|button):(\d+)$/.exec(id);
  if (!match) return undefined;
  const index = Number(match[2]);
  return match[1] === 'axis' ? { axis: index } : { button: index };
}

/** A hat reports outside -1..1 while centred; no real axis does. */
const looksLikeHat = (value: number | undefined): boolean =>
  value !== undefined && Number.isFinite(value) && Math.abs(value) > 1.01;

function placed(
  controls: ReadonlyArray<{
    id: string;
    label: string;
    type: ControllerControlType;
    role?: ControllerRole;
    rest?: 'center' | 'min' | 'max';
    invert?: boolean;
    positions?: { on: string; off: string };
    usage?: string;
    button?: number;
  }>,
  layout: ControllerLayout | undefined,
): ControlDeviceControl[] {
  return controls.map((control) => {
    const index = controllerControlIndex(
      control as Parameters<typeof controllerControlIndex>[0],
      layout,
    );
    const { usage: _usage, button: _button, ...rest } = control;
    return { ...rest, ...(index ?? {}) };
  });
}

/** Add the axes and buttons the description leaves out, as raw controls. */
function withRawControls(
  controls: ControlDeviceControl[],
  pad: Pick<InputGamepad, 'axes' | 'buttons'> | undefined,
): ControlDeviceControl[] {
  if (pad === undefined) return controls;
  const axes = new Set(controls.flatMap((c) => (c.axis === undefined ? [] : [c.axis])));
  const buttons = new Set(controls.flatMap((c) => (c.button === undefined ? [] : [c.button])));
  const extra: ControlDeviceControl[] = [];
  pad.axes.forEach((value, axis) => {
    if (!axes.has(axis))
      extra.push({
        id: `axis:${axis}`,
        label: AXIS_LABEL(axis),
        type: looksLikeHat(value) ? 'hat' : 'axis',
        axis,
        raw: true,
      });
  });
  pad.buttons.forEach((_, button) => {
    if (!buttons.has(button))
      extra.push({
        id: `button:${button}`,
        label: BUTTON_LABEL(button),
        type: 'button',
        button,
        raw: true,
      });
  });
  return [...controls, ...extra];
}

/** Describe a device from what the browser reports, the player's settings and a database. */
export function describeControllerDevice(
  pad: Pick<InputGamepad, 'id' | 'mapping' | 'axes' | 'buttons'>,
  options: DescribeOptions = {},
): ControlDeviceDescription {
  const key = controllerDeviceKey(pad.id);
  const identity = parseGamepadId(pad.id);
  return describeByKey(key, identity, pad, options);
}

/**
 * Describe a device that may be unplugged: from settings and the database alone when `pad` is
 * undefined (raw controls are then unknown).
 */
export function describeByKey(
  key: string,
  identity: GamepadIdentity,
  pad: Pick<InputGamepad, 'id' | 'mapping' | 'axes' | 'buttons'> | undefined,
  options: DescribeOptions = {},
): ControlDeviceDescription {
  const saved = options.settings?.devices?.[key];
  const platform = options.platform ?? {};
  const database = options.database ?? [];
  const recognition =
    pad !== undefined
      ? recognizeController(pad, database, platform, identity)
      : (() => {
          const descriptor = database.find((d) => d.id === saved?.descriptor);
          return descriptor === undefined
            ? undefined
            : { descriptor, layout: undefined, by: 'usb' as const, verified: false };
        })();
  const name = saved?.name ?? recognition?.descriptor.name ?? identity.name;
  const recommended = saved?.recommended !== false;
  if (saved?.custom) {
    return {
      key,
      identity,
      name,
      kind: saved.custom.kind ?? recognition?.descriptor.kind ?? 'other',
      status: 'custom',
      ...(recognition ? { recognition } : {}),
      controls: withRawControls(placed(saved.custom.controls, saved.custom.layout), pad),
      mapping: recommended ? 'recommended' : 'defaults',
    };
  }
  if (recognition) {
    const standard = recognition.descriptor.recommended === 'defaults';
    const status: ControlDeviceStatus = standard
      ? 'standard'
      : recognition.verified
        ? 'verified'
        : 'confirm';
    return {
      key,
      identity,
      name,
      kind: recognition.descriptor.kind,
      status,
      recognition,
      controls: withRawControls(placed(recognition.descriptor.controls, recognition.layout), pad),
      mapping: status === 'verified' && recommended ? 'recommended' : 'defaults',
    };
  }
  return {
    key,
    identity,
    name,
    kind: pad?.mapping === 'standard' ? 'gamepad' : 'other',
    status: pad?.mapping === 'standard' ? 'standard' : 'unknown',
    controls: withRawControls([], pad),
    mapping: 'defaults',
  };
}

/** The control a binding names on a described device. */
export function findDeviceControl(
  description: Pick<ControlDeviceDescription, 'controls'>,
  id: string,
): ControlDeviceControl | undefined {
  const found = description.controls.find((control) => control.id === id);
  if (found) return found;
  const raw = rawControl(id);
  if (raw === undefined) return undefined;
  // A raw id the description now covers (after setup): the described control at that index.
  const byIndex = description.controls.find((control) =>
    'axis' in raw ? control.axis === raw.axis : control.button === raw.button,
  );
  if (byIndex) return byIndex;
  return 'axis' in raw
    ? { id, label: AXIS_LABEL(raw.axis), type: 'axis', axis: raw.axis, raw: true }
    : { id, label: BUTTON_LABEL(raw.button), type: 'button', button: raw.button, raw: true };
}

const HORIZONTAL: readonly [InputHatDirection, InputHatDirection] = ['left', 'right'];
const VERTICAL: readonly [InputHatDirection, InputHatDirection] = ['up', 'down'];
const RISING: readonly [InputHatDirection, InputHatDirection] = ['down', 'up'];
/** Which hat directions drive an axis row's negative and positive sides. */
export function controlActionHat(
  row: ControlAction,
): readonly [negative: InputHatDirection, positive: InputHatDirection] {
  if (['move', 'drive', 'pitch', 'look-y'].includes(row.id)) return VERTICAL;
  if (['vertical', 'throttle', 'trim-rate', 'nav-trim'].includes(row.id)) return RISING;
  return HORIZONTAL;
}

/** A row standing in for an action name the catalog does not list. */
function adhocRow(action: string, control: ControlDeviceControl | undefined): ControlAction {
  const axis =
    control !== undefined && controllerControlReadsAxis(control.type) && control.type !== 'hat';
  const kind: ControlAction['kind'] = axis
    ? control.type === 'lever' || control.type === 'pedal' || control.type === 'trigger'
      ? 'lever'
      : 'axis'
    : 'button';
  return { id: action, label: action, kind, action };
}

/** The row a binding drives in a mode (or a stand-in for a bare action name). */
export function bindingRow(
  mode: ControlMode,
  binding: Pick<InputControlBinding, 'action'>,
  control?: ControlDeviceControl,
): ControlAction {
  return findControlAction(mode, binding.action) ?? adhocRow(binding.action, control);
}

const isHatDirection = (value: string | undefined): value is InputHatDirection =>
  value === 'up' || value === 'right' || value === 'down' || value === 'left';

/** Raw bindings for one device-level binding; empty when the control is not placed here. */
export function resolveControlBinding(
  binding: InputControlBinding,
  control: ControlDeviceControl | undefined,
  row: ControlAction,
  device: InputDevice,
  calibration?: { min?: number; center?: number; max?: number },
): { axes: GamepadAxisBinding[]; buttons: GamepadButtonBinding[] } {
  const axes: GamepadAxisBinding[] = [];
  const buttons: GamepadButtonBinding[] = [];
  if (control === undefined) return { axes, buttons };
  const sides = row.negative && row.positive ? [row.negative, row.positive] : undefined;
  if (control.axis !== undefined) {
    const axis = control.axis;
    if (control.type === 'hat' || isHatDirection(binding.direction)) {
      const hat = controlActionHat(row);
      if (sides) {
        sides.forEach((s, i) => {
          const direction = hat[i] as InputHatDirection;
          if (!isHatDirection(binding.direction) || binding.direction === direction)
            axes.push({ axis, action: s.action, hat: direction, device });
        });
      } else if (row.action !== undefined)
        axes.push({
          axis,
          action: row.action,
          hat: isHatDirection(binding.direction) ? binding.direction : 'up',
          device,
        });
      return { axes, buttons };
    }
    const invert = (control.invert ?? false) !== (binding.invert ?? false);
    const min = calibration?.min;
    const max = calibration?.max;
    const center =
      calibration?.center ??
      (min !== undefined || max !== undefined ? ((min ?? -1) + (max ?? 1)) / 2 : undefined);
    const shape = {
      device,
      ...(invert ? { invert: true } : {}),
      ...(binding.curve !== undefined ? { curve: binding.curve } : {}),
      ...(min !== undefined ? { min } : {}),
      ...(center !== undefined ? { center } : {}),
      ...(max !== undefined ? { max } : {}),
    };
    const zone = binding.deadZone !== undefined ? { deadZone: binding.deadZone } : {};
    const atEnd = control.rest === 'min' || control.rest === 'max';
    if (row.kind === 'axis') {
      if (sides) {
        const [negative, positive] = sides as [typeof row.negative & {}, typeof row.positive & {}];
        if (binding.direction !== 'positive')
          axes.push({ axis, action: negative.action, mode: 'negative', ...shape, ...zone });
        if (binding.direction !== 'negative')
          axes.push({ axis, action: positive.action, mode: 'positive', ...shape, ...zone });
      } else if (row.action !== undefined)
        axes.push({ axis, action: row.action, mode: 'signed', ...shape, ...zone });
    } else if (row.kind === 'lever' && row.action !== undefined) {
      axes.push({
        axis,
        action: row.action,
        mode: 'unit',
        deadZone: binding.deadZone ?? 0,
        ...shape,
      });
    } else if (row.action !== undefined) {
      // An axis pressed like a button: a lever or pedal over its travel, or one half of a stick.
      const threshold = binding.threshold ?? (row.kind === 'hold' ? 0.15 : 0.5);
      const half = binding.direction === 'negative' ? 'negative' : 'positive';
      axes.push(
        atEnd || control.type === 'lever' || control.type === 'pedal' || control.type === 'trigger'
          ? { axis, action: row.action, mode: 'unit', deadZone: threshold, ...shape }
          : { axis, action: row.action, mode: half, deadZone: threshold, ...shape },
      );
    }
    return { axes, buttons };
  }
  if (control.button !== undefined) {
    const button = control.button;
    const threshold = binding.threshold !== undefined ? { threshold: binding.threshold } : {};
    if (sides) {
      const chosen = binding.direction === 'negative' ? sides[0] : sides[1];
      if (chosen) buttons.push({ button, action: chosen.action, device, ...threshold });
    } else if (row.action !== undefined && row.kind !== 'lever') {
      const release =
        control.type === 'switch' && row.release !== undefined ? { release: row.release } : {};
      buttons.push({ button, action: row.action, device, ...threshold, ...release });
    }
  }
  return { axes, buttons };
}

/**
 * The recommended bindings of a described device in a mode, by role: each control with a role
 * drives the first row taking that role (a hat drives every look row).
 */
export function recommendedControlBindings(
  description: Pick<ControlDeviceDescription, 'controls'>,
  mode: ControlMode,
): InputControlBinding[] {
  const rows = controlModeActions(mode);
  const out: InputControlBinding[] = [];
  for (const control of description.controls) {
    const role = control.role;
    if (role === undefined) continue;
    const taking = rows.filter((row) => row.roles?.includes(role));
    if (control.type === 'hat') {
      for (const row of taking) out.push({ control: control.id, action: row.id });
      continue;
    }
    const row = taking[0];
    if (row) {
      out.push({ control: control.id, action: row.id });
      continue;
    }
    // A button for one side of an axis row ("trim nose up").
    for (const candidate of rows) {
      const direction = candidate.negative?.roles?.includes(role)
        ? 'negative'
        : candidate.positive?.roles?.includes(role)
          ? 'positive'
          : undefined;
      if (direction) {
        out.push({ control: control.id, action: candidate.id, direction });
        break;
      }
    }
  }
  return out;
}

/**
 * A profile's raw axis and button bindings that reach `pad`, expressed as device bindings in a
 * mode's rows: how the engine's defaults look on one device.
 */
export function controlBindingsFromProfile(
  profile: Pick<InputProfile, 'axes' | 'buttons'>,
  pad: Pick<InputGamepad, 'id' | 'index' | 'mapping'>,
  description: Pick<ControlDeviceDescription, 'controls'>,
  mode: ControlMode,
): InputControlBinding[] {
  const reaches = (device: InputDevice | undefined): boolean =>
    (device?.id === undefined || device.id === pad.id) &&
    (device?.index === undefined || device.index === pad.index) &&
    (device?.mapping === undefined || device.mapping === pad.mapping);
  const controlAt = (where: { axis: number } | { button: number }): string =>
    description.controls.find((c) =>
      'axis' in where ? c.axis === where.axis : c.button === where.button,
    )?.id ?? ('axis' in where ? `axis:${where.axis}` : `button:${where.button}`);
  const rows = controlModeActions(mode);
  const out: InputControlBinding[] = [];
  const pairs = new Map<string, InputControlBinding>();
  for (const binding of profile.axes ?? []) {
    if (!reaches(binding.device)) continue;
    const control = controlAt({ axis: binding.axis });
    const row = rows.find(
      (r) =>
        r.negative?.action === binding.action ||
        r.positive?.action === binding.action ||
        r.action === binding.action,
    );
    const extra = {
      ...(binding.invert ? { invert: true } : {}),
      ...(binding.deadZone !== undefined ? { deadZone: binding.deadZone } : {}),
      ...(binding.curve !== undefined ? { curve: binding.curve } : {}),
    };
    if (row === undefined) {
      out.push({ control, action: binding.action, ...extra });
      continue;
    }
    if (binding.hat !== undefined) {
      const key = `${control}|${row.id}|hat`;
      if (!pairs.has(key)) {
        const entry: InputControlBinding = { control, action: row.id };
        pairs.set(key, entry);
        out.push(entry);
      }
      continue;
    }
    const sideOf =
      row.negative?.action === binding.action
        ? 'negative'
        : row.positive?.action === binding.action
          ? 'positive'
          : undefined;
    if (sideOf === undefined || binding.mode === 'signed' || binding.mode === undefined) {
      if (row.kind === 'axis' || row.kind === 'lever')
        out.push({ control, action: row.id, ...extra });
      else
        out.push({
          control,
          action: row.id,
          direction: binding.mode === 'negative' ? 'negative' : 'positive',
          ...extra,
        });
      continue;
    }
    // Two half-axis bindings of one axis row make one binding.
    const key = `${control}|${row.id}`;
    const existing = pairs.get(key);
    if (existing) {
      delete existing.direction;
      continue;
    }
    const entry: InputControlBinding = { control, action: row.id, direction: sideOf, ...extra };
    pairs.set(key, entry);
    out.push(entry);
  }
  for (const binding of profile.buttons ?? []) {
    if (!reaches(binding.device)) continue;
    const control = controlAt({ button: binding.button });
    const row =
      rows.find((r) => r.action === binding.action) ??
      rows.find(
        (r) => r.negative?.action === binding.action || r.positive?.action === binding.action,
      );
    const threshold = binding.threshold !== undefined ? { threshold: binding.threshold } : {};
    if (row === undefined) out.push({ control, action: binding.action, ...threshold });
    else if (row.action === binding.action) out.push({ control, action: row.id, ...threshold });
    else
      out.push({
        control,
        action: row.id,
        direction: row.negative?.action === binding.action ? 'negative' : 'positive',
        ...threshold,
      });
  }
  return out;
}

/** Keys of a profile with host defaults and a player's per-action replacements applied. */
export function applyKeyOverrides(
  bindings: Readonly<Record<string, string>>,
  mode: ControlMode,
  overrides: Readonly<Record<string, readonly string[]>> | undefined,
): Record<string, string> {
  const out: Record<string, string> = { ...bindings };
  // Host actions marked `takeKeys` win their default keys from the engine's actions.
  const taking = new Set<string>();
  for (const row of controlModeActions(mode))
    if ((row as HostControlAction).takeKeys === true && row.action !== undefined)
      taking.add(row.action);
  for (const [action, codes] of hostControlKeys(mode))
    for (const code of codes)
      if (taking.has(action) || !Object.hasOwn(out, code)) out[code] = action;
  for (const [action, codes] of Object.entries(overrides ?? {})) {
    for (const code of Object.keys(out)) if (out[code] === action) delete out[code];
    for (const code of codes) out[code] = action;
  }
  return out;
}

export interface CompileInputSettingsOptions extends DescribeOptions {
  /** The engine's default profile for each profile name (`navigationInputProfiles()`). */
  defaults: Readonly<Record<string, InputProfile>>;
  catalog: ControlCatalog;
  /** Connected devices (`InputMap.devices()`). */
  devices: readonly InputGamepad[];
}

/** The bindings a device gets in a mode before resolving: the player's, recommended or none. */
export function chosenDeviceBindings(
  description: ControlDeviceDescription,
  mode: ControlMode,
  settings: InputSettings | undefined,
): InputControlBinding[] | undefined {
  const saved = settings?.modes?.[mode.id]?.devices?.[description.key];
  if (saved !== undefined) return saved;
  return description.mapping === 'recommended'
    ? recommendedControlBindings(description, mode)
    : undefined;
}

/**
 * Compile settings into one complete profile per profile name in the catalog's modes. Devices
 * the player has not changed keep the defaults, or a recommended mapping when the engine knows
 * them well; every device binding names that device's exact `Gamepad.id`.
 */
export function compileInputSettings(
  options: CompileInputSettingsOptions,
): Record<string, InputProfile> {
  const out: Record<string, InputProfile> = {};
  const settings = options.settings;
  const described = options.devices.map((pad) => ({
    pad,
    description: describeControllerDevice(pad, options),
  }));
  for (const mode of options.catalog.modes) {
    const modeSettings = settings?.modes?.[mode.id];
    for (const profileName of mode.profiles) {
      if (modeSettings?.raw) {
        out[profileName] = structuredClone(modeSettings.raw);
        continue;
      }
      const base = options.defaults[profileName];
      if (base === undefined) continue;
      const axes: GamepadAxisBinding[] = [];
      const buttons: GamepadButtonBinding[] = [];
      for (const { pad, description } of described) {
        const chosen = chosenDeviceBindings(description, mode, settings);
        if (chosen === undefined) {
          const reach = (device: InputDevice | undefined): boolean =>
            (device?.id === undefined || device.id === pad.id) &&
            (device?.index === undefined || device.index === pad.index) &&
            (device?.mapping === undefined || device.mapping === pad.mapping);
          for (const binding of base.axes ?? [])
            if (reach(binding.device))
              axes.push({ ...binding, device: { ...binding.device, id: pad.id } });
          for (const binding of base.buttons ?? [])
            if (reach(binding.device))
              buttons.push({ ...binding, device: { ...binding.device, id: pad.id } });
          continue;
        }
        const calibrations = settings?.devices?.[description.key]?.calibration;
        for (const binding of chosen) {
          const control = findDeviceControl(description, binding.control);
          const resolved = resolveControlBinding(
            binding,
            control,
            bindingRow(mode, binding, control),
            { id: pad.id },
            control ? calibrations?.[control.id] : undefined,
          );
          axes.push(...resolved.axes);
          buttons.push(...resolved.buttons);
        }
      }
      out[profileName] = {
        bindings: applyKeyOverrides(base.bindings, mode, modeSettings?.keys),
        ...(axes.length ? { axes } : {}),
        ...(buttons.length ? { buttons } : {}),
      };
    }
  }
  return out;
}
