// The headless controls editor: one player's settings, applied to an InputMap as they change
// and whenever a device comes or goes, with undo and change notifications. A host keeps the
// settings (`onChange` with `committed`), a screen renders and edits them.

import type {
  ControllerControl,
  ControllerKind,
  ControllerLayout,
  InputControlBinding,
  InputControlCalibration,
  InputProfile,
  InputSettings,
} from '@bendyline/molen-schema';
import { inputSettingsIssues, inputSettingsSchema } from '@bendyline/molen-schema';
import type { InputGamepad, InputMap } from '../input';
import {
  type ControlCatalog,
  type ControlMode,
  controlActionNames,
  type HostControlGroup,
  navigationControlCatalog,
} from './catalog';
import {
  applyKeyOverrides,
  type ControlDeviceDescription,
  chosenDeviceBindings,
  compileInputSettings,
  controlBindingsFromProfile,
  describeByKey,
} from './compile';
import type { ControllerDatabase } from './database';
import {
  controllerDeviceKey,
  detectInputPlatform,
  type InputPlatform,
  parseGamepadId,
} from './identify';

/** An empty settings document. */
export function emptyInputSettings(): InputSettings {
  return { format: 'molen/input-settings@1' };
}

/**
 * Settings from anything a host stored: a valid document is kept, anything else (missing,
 * damaged, from a newer engine) gives empty settings, so stored junk never blocks play.
 */
export function normalizeInputSettings(value: unknown): InputSettings {
  const parsed = inputSettingsSchema.safeParse(value);
  if (!parsed.success || inputSettingsIssues(parsed.data).length > 0) return emptyInputSettings();
  return parsed.data;
}

/** What caused a settings change. */
export type ControlsChangeSource =
  | 'keys'
  | 'keyboard'
  | 'bindings'
  | 'device'
  | 'calibration'
  | 'setup'
  | 'reset'
  | 'raw'
  | 'undo'
  | 'redo';

export interface ControlsChange {
  source: ControlsChangeSource;
  /** False while a drag is still going: hosts store only committed changes. */
  committed: boolean;
}

/** What subscribers hear: a settings change, or devices/database changing under them. */
export type ControlsEvent = ControlsChange | { source: 'devices' | 'database'; committed: false };

/** A device as a controls screen lists it. */
export interface ControlDevice extends ControlDeviceDescription {
  connected: boolean;
  /** Live readings from the last poll, while connected. */
  pad?: InputGamepad;
  /** Modes where the player changed this device's bindings. */
  customized: string[];
}

export interface ControlsModelOptions {
  /** Stored settings (repaired: anything invalid starts empty). */
  settings?: unknown;
  /** The modes and rows; default `navigationControlCatalog({ groups })`. */
  catalog?: ControlCatalog;
  /** Host action groups for the default catalog. */
  groups?: readonly HostControlGroup[];
  /** Known devices; set later with `setDatabase` when it loads lazily. */
  database?: ControllerDatabase;
  platform?: InputPlatform;
  /** The default profile per profile name; default the map's profiles when the model starts. */
  defaults?: Readonly<Record<string, InputProfile>>;
  /** Every settings change; store `settings` when `change.committed`. */
  onChange?: (settings: InputSettings, change: ControlsChange) => void;
  /**
   * The navigation input the keyboard settings apply to (a `NavigationInputSource`): progressive
   * keys go on or off with the settings, from the start.
   */
  navigation?: { setProgressiveKeys(enabled: boolean): void };
}

export interface EditOptions {
  /** false for a step in a drag; the last step commits (default true). */
  commit?: boolean;
}

/** The headless controls editor. */
export interface ControlsModel {
  readonly input: InputMap;
  readonly catalog: ControlCatalog;
  readonly platform: InputPlatform;
  /** A detached copy of the settings. */
  settings(): InputSettings;
  /** Replace the settings from outside (a host's stored copy): no undo step, no `onChange`. */
  replaceSettings(settings: unknown): void;
  setDatabase(database: ControllerDatabase): void;
  database(): ControllerDatabase;
  /** Connected devices first, then devices the settings remember. */
  devices(): ControlDevice[];
  device(key: string): ControlDevice | undefined;
  mode(id: string): ControlMode;
  /** Key codes driving an action in a mode. */
  keys(mode: string, action: string): string[];
  /** The action a key drives in a mode, if any. */
  keyAction(mode: string, code: string): string | undefined;
  /** Whether the player changed a mode (or one device in it). */
  isCustomized(mode: string, device?: string): boolean;
  /** A device's bindings in a mode: the player's, recommended, or the defaults. */
  deviceBindings(mode: string, device: string): InputControlBinding[];
  /** Whether progressive keys are on (the default; see `InputKeyboardSettings`). */
  progressiveKeys(): boolean;
  /** Turn progressive keys on or off, in every mode. */
  setProgressiveKeys(enabled: boolean): void;
  /** Replace the keys of an action in a mode. */
  setKeys(mode: string, action: string, codes: readonly string[], options?: EditOptions): void;
  /** Give a key to an action, taking it from whatever action had it in this mode. */
  bindKey(mode: string, action: string, code: string): void;
  /** Take a key away from whatever it drives in a mode. */
  unbindKey(mode: string, code: string): void;
  /** Replace a device's bindings in a mode. */
  setDeviceBindings(
    mode: string,
    device: string,
    bindings: readonly InputControlBinding[],
    options?: EditOptions,
  ): void;
  /**
   * Add a device binding; with `replace`, other bindings of the same control (and direction) in
   * this mode go.
   */
  bindControl(
    mode: string,
    device: string,
    binding: InputControlBinding,
    options?: { replace?: boolean },
  ): void;
  /** Rows in a mode a control already drives on a device. */
  controlUses(
    mode: string,
    device: string,
    control: string,
    direction?: string,
  ): InputControlBinding[];
  /** Change one of a device's bindings in a mode (a dead zone mid-drag, a reversal). */
  updateDeviceBinding(
    mode: string,
    device: string,
    index: number,
    patch: Partial<InputControlBinding>,
    options?: EditOptions,
  ): void;
  removeDeviceBinding(mode: string, device: string, index: number): void;
  /** Describe a device's controls on this browser (guided setup or a confirmed description). */
  setDeviceDescription(
    device: string,
    custom:
      | { kind?: ControllerKind; controls: ControllerControl[]; layout: ControllerLayout }
      | undefined,
  ): void;
  /** Use (or stop using) a recognized device's recommended mapping. */
  setRecommended(device: string, recommended: boolean): void;
  setCalibration(
    device: string,
    control: string,
    calibration: InputControlCalibration | undefined,
    options?: EditOptions,
  ): void;
  /** An expert's raw profile for a mode, or undefined to go back to guided mapping. */
  setRaw(mode: string, profile: InputProfile | undefined): void;
  /** The profile a mode runs now (its first profile). */
  compiled(mode: string): InputProfile | undefined;
  resetMode(mode: string): void;
  resetDevice(device: string): void;
  resetAll(): void;
  undo(): boolean;
  redo(): boolean;
  canUndo(): boolean;
  canRedo(): boolean;
  subscribe(listener: (event: ControlsEvent) => void): () => void;
  /** Stop following devices; the input keeps its last profiles. */
  dispose(): void;
}

const clone = <T>(value: T): T => structuredClone(value);

/** Create the controls editor over an InputMap and apply the settings to it right away. */
export function createControlsModel(
  input: InputMap,
  options: ControlsModelOptions = {},
): ControlsModel {
  const catalog =
    options.catalog ?? navigationControlCatalog(options.groups ? { groups: options.groups } : {});
  const platform = options.platform ?? detectInputPlatform();
  const defaults: Record<string, InputProfile> = {};
  for (const mode of catalog.modes)
    for (const name of mode.profiles) {
      const given = options.defaults?.[name];
      if (given) defaults[name] = clone(given);
      else if (input.profileNames().includes(name)) defaults[name] = input.getProfile(name);
    }
  let settings = normalizeInputSettings(options.settings);
  let database: ControllerDatabase = options.database ?? [];
  const past: InputSettings[] = [];
  const future: InputSettings[] = [];
  let dragFrom: InputSettings | undefined;
  const listeners = new Set<(event: ControlsEvent) => void>();
  const applied = new Map<string, string>();
  /** Devices seen this session, so an unplugged one stays listed. */
  const seen = new Map<string, InputGamepad>();
  let disposed = false;

  const notify = (event: ControlsEvent): void => {
    for (const listener of [...listeners]) listener(event);
  };
  const modeOf = (id: string): ControlMode => {
    const found = catalog.modes.find((mode) => mode.id === id);
    if (!found) throw new Error(`Unknown controls mode "${id}".`);
    return found;
  };

  const apply = (): void => {
    if (disposed) return;
    options.navigation?.setProgressiveKeys(settings.keyboard?.progressive !== false);
    const pads = input.devices();
    for (const pad of pads) seen.set(controllerDeviceKey(pad.id), pad);
    const profiles = compileInputSettings({
      settings,
      defaults,
      catalog,
      devices: pads,
      database,
      platform,
    });
    for (const [name, profile] of Object.entries(profiles)) {
      const text = JSON.stringify(profile);
      if (applied.get(name) === text) continue;
      try {
        input.defineProfile(name, profile);
        applied.set(name, text);
      } catch {
        // A raw profile the map rejects keeps the profile it had.
      }
    }
  };

  const commitChange = (next: InputSettings, source: ControlsChangeSource, commit = true): void => {
    if (commit) {
      past.push(dragFrom ?? settings);
      if (past.length > 100) past.shift();
      future.length = 0;
      dragFrom = undefined;
    } else dragFrom ??= settings;
    settings = next;
    apply();
    const change: ControlsChange = { source, committed: commit };
    options.onChange?.(clone(settings), change);
    notify(change);
  };
  const edit = (
    source: ControlsChangeSource,
    mutate: (draft: InputSettings) => void,
    commit = true,
  ): void => {
    const draft = clone(settings);
    mutate(draft);
    // Empty containers are noise in a stored document.
    for (const [id, mode] of Object.entries(draft.modes ?? {})) {
      if (mode.keys && Object.keys(mode.keys).length === 0) delete mode.keys;
      if (mode.devices && Object.keys(mode.devices).length === 0) delete mode.devices;
      if (Object.keys(mode).length === 0) delete draft.modes?.[id];
    }
    if (draft.modes && Object.keys(draft.modes).length === 0) delete draft.modes;
    if (draft.keyboard && Object.keys(draft.keyboard).length === 0) delete draft.keyboard;
    if (draft.devices && Object.keys(draft.devices).length === 0) delete draft.devices;
    commitChange(draft, source, commit);
  };

  const modeSettings = (draft: InputSettings, mode: string) => {
    draft.modes ??= {};
    draft.modes[mode] ??= {};
    return draft.modes[mode];
  };

  const describe = (key: string): ControlDevice | undefined => {
    const live = input.devices().find((pad) => controllerDeviceKey(pad.id) === key);
    const remembered = live ?? seen.get(key);
    if (remembered === undefined && settings.devices?.[key] === undefined) return undefined;
    const identity = remembered
      ? parseGamepadId(remembered.id)
      : { name: settings.devices?.[key]?.name ?? key };
    const description = describeByKey(key, identity, remembered, { settings, database, platform });
    const customized = Object.entries(settings.modes ?? {})
      .filter(([, mode]) => mode.devices?.[key] !== undefined)
      .map(([id]) => id);
    return {
      ...description,
      connected: live !== undefined,
      ...(live ? { pad: live } : {}),
      customized,
    };
  };

  /** Remember a device's name and description id once the player changes it. */
  const rememberDevice = (draft: InputSettings, key: string): void => {
    const described = describe(key);
    draft.devices ??= {};
    const existing = draft.devices[key] ?? {};
    draft.devices[key] = {
      ...existing,
      ...(described ? { name: described.name } : {}),
      ...(described?.recognition ? { descriptor: described.recognition.descriptor.id } : {}),
    };
  };

  const keysOf = (mode: string): Record<string, string> => {
    const raw = settings.modes?.[mode]?.raw;
    if (raw) return { ...raw.bindings };
    const catalogMode = modeOf(mode);
    const base = defaults[catalogMode.profiles[0] ?? ''];
    return applyKeyOverrides(base?.bindings ?? {}, catalogMode, settings.modes?.[mode]?.keys);
  };
  const codesFor = (mode: string, action: string): string[] =>
    Object.entries(keysOf(mode))
      .filter(([, bound]) => bound === action)
      .map(([code]) => code);

  const deviceBindings = (mode: string, key: string): InputControlBinding[] => {
    const catalogMode = modeOf(mode);
    const device = describe(key);
    if (device === undefined) return clone(settings.modes?.[mode]?.devices?.[key] ?? []);
    const chosen = chosenDeviceBindings(device, catalogMode, settings);
    if (chosen) return clone(chosen);
    const base = defaults[catalogMode.profiles[0] ?? ''];
    if (base === undefined) return [];
    const pad = device.pad ?? seen.get(key) ?? { id: '', index: -1, mapping: '' };
    return controlBindingsFromProfile(base, pad, device, catalogMode);
  };

  const unsubscribeDevices = input.onDevicesChanged(() => {
    apply();
    notify({ source: 'devices', committed: false });
  });
  apply();

  const model: ControlsModel = {
    input,
    catalog,
    platform,
    settings: () => clone(settings),
    replaceSettings(next) {
      settings = normalizeInputSettings(next);
      past.length = 0;
      future.length = 0;
      dragFrom = undefined;
      apply();
      notify({ source: 'reset', committed: false });
    },
    setDatabase(next) {
      database = next;
      apply();
      notify({ source: 'database', committed: false });
    },
    database: () => database,
    devices() {
      const keys = new Set<string>();
      for (const pad of input.devices()) keys.add(controllerDeviceKey(pad.id));
      for (const key of seen.keys()) keys.add(key);
      for (const key of Object.keys(settings.devices ?? {})) keys.add(key);
      const list = [...keys].flatMap((key) => {
        const device = describe(key);
        return device ? [device] : [];
      });
      return list.sort((a, b) => Number(b.connected) - Number(a.connected));
    },
    device: describe,
    mode: modeOf,
    keys: codesFor,
    keyAction: (mode, code) => keysOf(mode)[code],
    progressiveKeys: () => settings.keyboard?.progressive !== false,
    setProgressiveKeys(enabled) {
      if (enabled === (settings.keyboard?.progressive !== false)) return;
      // Settings keep what differs from the defaults: on is the default.
      edit('keyboard', (draft) => {
        if (enabled) delete draft.keyboard?.progressive;
        else draft.keyboard = { ...draft.keyboard, progressive: false };
      });
    },
    isCustomized(mode, device) {
      const saved = settings.modes?.[mode];
      if (saved === undefined) return false;
      return device === undefined
        ? Object.keys(saved).length > 0
        : saved.devices?.[device] !== undefined;
    },
    deviceBindings,
    setKeys(mode, action, codes, opts) {
      edit(
        'keys',
        (draft) => {
          const target = modeSettings(draft, mode);
          target.keys ??= {};
          // Taking a key from another action changes that action's keys too.
          const current = keysOf(mode);
          for (const code of codes) {
            const other = current[code];
            if (other !== undefined && other !== action)
              target.keys[other] = codesFor(mode, other).filter((c) => c !== code);
          }
          target.keys[action] = [...new Set(codes)];
        },
        opts?.commit ?? true,
      );
    },
    bindKey(mode, action, code) {
      const codes = codesFor(mode, action);
      if (codes.includes(code)) return;
      model.setKeys(mode, action, [...codes, code]);
    },
    unbindKey(mode, code) {
      const action = keysOf(mode)[code];
      if (action === undefined) return;
      model.setKeys(
        mode,
        action,
        codesFor(mode, action).filter((c) => c !== code),
      );
    },
    setDeviceBindings(mode, device, bindings, opts) {
      edit(
        'bindings',
        (draft) => {
          const target = modeSettings(draft, mode);
          target.devices ??= {};
          target.devices[device] = clone([...bindings]);
          rememberDevice(draft, device);
        },
        opts?.commit ?? true,
      );
    },
    controlUses(mode, device, control, direction) {
      return deviceBindings(mode, device).filter(
        (binding) =>
          binding.control === control &&
          (direction === undefined ||
            binding.direction === undefined ||
            binding.direction === direction),
      );
    },
    bindControl(mode, device, binding, opts) {
      const current = deviceBindings(mode, device);
      const kept = opts?.replace
        ? current.filter(
            (b) =>
              b.control !== binding.control ||
              (binding.direction !== undefined &&
                b.direction !== undefined &&
                b.direction !== binding.direction),
          )
        : current;
      if (
        kept.some(
          (b) =>
            b.control === binding.control &&
            b.action === binding.action &&
            b.direction === binding.direction,
        )
      )
        return;
      model.setDeviceBindings(mode, device, [...kept, binding]);
    },
    updateDeviceBinding(mode, device, index, patch, opts) {
      const current = deviceBindings(mode, device);
      const target = current[index];
      if (target === undefined) return;
      const next = { ...target, ...patch };
      for (const field of Object.keys(next) as Array<keyof InputControlBinding>)
        if (next[field] === undefined) delete next[field];
      current[index] = next;
      model.setDeviceBindings(mode, device, current, opts);
    },
    removeDeviceBinding(mode, device, index) {
      const current = deviceBindings(mode, device);
      if (index < 0 || index >= current.length) return;
      current.splice(index, 1);
      model.setDeviceBindings(mode, device, current);
    },
    setDeviceDescription(device, custom) {
      edit('setup', (draft) => {
        rememberDevice(draft, device);
        const entry = draft.devices?.[device];
        if (entry === undefined) return;
        if (custom) entry.custom = clone(custom);
        else delete entry.custom;
        // A newly described device starts from its recommended mapping.
        delete entry.recommended;
      });
    },
    setRecommended(device, recommended) {
      edit('device', (draft) => {
        rememberDevice(draft, device);
        const entry = draft.devices?.[device];
        if (entry === undefined) return;
        if (recommended) delete entry.recommended;
        else entry.recommended = false;
      });
    },
    setCalibration(device, control, calibration, opts) {
      edit(
        'calibration',
        (draft) => {
          rememberDevice(draft, device);
          const entry = draft.devices?.[device];
          if (entry === undefined) return;
          entry.calibration ??= {};
          if (calibration) entry.calibration[control] = clone(calibration);
          else delete entry.calibration[control];
          if (Object.keys(entry.calibration).length === 0) delete entry.calibration;
        },
        opts?.commit ?? true,
      );
    },
    setRaw(mode, profile) {
      edit('raw', (draft) => {
        const target = modeSettings(draft, mode);
        if (profile) target.raw = clone(profile);
        else delete target.raw;
      });
    },
    compiled(mode) {
      const name = modeOf(mode).profiles[0];
      if (name === undefined || !input.profileNames().includes(name)) return undefined;
      return input.getProfile(name);
    },
    resetMode(mode) {
      edit('reset', (draft) => {
        delete draft.modes?.[mode];
      });
    },
    resetDevice(device) {
      edit('reset', (draft) => {
        delete draft.devices?.[device];
        for (const mode of Object.values(draft.modes ?? {})) delete mode.devices?.[device];
      });
    },
    resetAll() {
      edit('reset', (draft) => {
        delete draft.devices;
        delete draft.modes;
        delete draft.keyboard;
      });
    },
    undo() {
      const previous = past.pop();
      if (previous === undefined) return false;
      future.push(settings);
      settings = previous;
      dragFrom = undefined;
      apply();
      const change: ControlsChange = { source: 'undo', committed: true };
      options.onChange?.(clone(settings), change);
      notify(change);
      return true;
    },
    redo() {
      const next = future.pop();
      if (next === undefined) return false;
      past.push(settings);
      settings = next;
      apply();
      const change: ControlsChange = { source: 'redo', committed: true };
      options.onChange?.(clone(settings), change);
      notify(change);
      return true;
    },
    canUndo: () => past.length > 0,
    canRedo: () => future.length > 0,
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    dispose() {
      disposed = true;
      unsubscribeDevices();
      listeners.clear();
    },
  };
  return model;
}

/** The action names of every row in a mode (for hosts listing what a mode binds). */
export function controlModeActionNames(mode: ControlMode): string[] {
  return mode.groups.flatMap((group) => group.actions.flatMap(controlActionNames));
}
