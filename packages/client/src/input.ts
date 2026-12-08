import type {
  GamepadAxisBinding,
  InputDevice,
  InputHatDirection,
  InputProfile,
} from '@bendyline/molen-schema';
import { inputProfileIssues, inputProfileSchema } from '@bendyline/molen-schema';

type Unsubscribe = () => void;
/** With no gamepad announced, the browser's pads are still polled every this many updates. */
const IDLE_POLL = 120;
export interface InputBindings {
  bindings: Record<string, string>;
}

/** Resolve a key or Mouse<button> code to its bound action. */
export function resolveAction(bindings: Record<string, string>, code: string): string | undefined {
  return Object.hasOwn(bindings, code) ? bindings[code] : undefined;
}

/** Structural Gamepad API snapshot; also usable by custom device adapters and tests. */
export interface InputGamepad {
  id: string;
  index: number;
  connected: boolean;
  mapping: string;
  axes: readonly number[];
  buttons: readonly { pressed: boolean; value: number }[];
}

type EventTargetLike = {
  addEventListener(type: string, listener: (ev: unknown) => void): void;
  removeEventListener(type: string, listener: (ev: unknown) => void): void;
};

/** One key going down or coming up, as `InputMap.onKey` reports it. */
export interface InputKeyEvent {
  /** The key or `Mouse<button>` code. */
  code: string;
  /** The action the active profile binds it to, if any. */
  action: string | undefined;
  down: boolean;
  /**
   * When, in milliseconds: the DOM event's `timeStamp`, or `performance.now()` for a press made
   * through `press` / `release`.
   */
  time: number;
}

/** A keyboard event's timestamp, or now. */
function eventTime(event: unknown): number {
  const stamp = (event as { timeStamp?: unknown } | undefined)?.timeStamp;
  if (typeof stamp === 'number' && Number.isFinite(stamp) && stamp > 0) return stamp;
  return typeof performance !== 'undefined' ? performance.now() : Date.now();
}

export interface InputMapOptions extends InputProfile {
  profiles?: Record<string, InputProfile>;
  profile?: string;
  /** Event source (usually window); injectable for tests. */
  target?: EventTargetLike;
  /** Defaults to navigator.getGamepads. Inject an adapter for other browser facilities. */
  getGamepads?: () => readonly (InputGamepad | null)[];
}

function copyProfile(profile: InputProfile): InputProfile {
  const result = inputProfileSchema.parse(profile);
  const issues = inputProfileIssues(result);
  if (issues.length) throw new Error(issues[0]?.message);
  return result;
}

function matches(device: InputDevice | undefined, pad: InputGamepad): boolean {
  return (
    (device?.id === undefined || device.id === pad.id) &&
    (device?.index === undefined || device.index === pad.index) &&
    (device?.mapping === undefined || device.mapping === pad.mapping)
  );
}

const HAT_DIRECTIONS: Readonly<Record<InputHatDirection, readonly number[]>> = {
  up: [7, 0, 1],
  right: [1, 2, 3],
  down: [3, 4, 5],
  left: [5, 6, 7],
};

/**
 * The position of a hat switch reported as one axis, as browsers do: eight evenly spaced values
 * from -1 (up) clockwise to 1 (up-left), so 0 is up, 2 right, 4 down and 6 left. A centred hat
 * reads outside -1..1 (Chromium reports 1.29, or a huge number when the device's hat has no null
 * value) and gives undefined.
 */
export function inputHatPosition(raw: number): number | undefined {
  if (!Number.isFinite(raw) || raw < -1.01 || raw > 1.01) return undefined;
  return Math.min(7, Math.max(0, Math.round((raw + 1) * 3.5)));
}

/** Whether a hat axis reading points in `direction` (a diagonal points two ways). */
export function inputHatPoints(raw: number, direction: InputHatDirection): boolean {
  const position = inputHatPosition(raw);
  return position !== undefined && HAT_DIRECTIONS[direction].includes(position);
}

/**
 * Calibrate and shape a raw axis. Invalid/non-finite hardware readings are neutral, and so is a
 * reading well outside the calibrated range (more than a tenth of it past either end): no real
 * axis gets there, but a centred hat switch does.
 */
export function normalizeInputAxis(raw: number, binding: GamepadAxisBinding): number {
  if (binding.hat !== undefined) return inputHatPoints(raw, binding.hat) ? 1 : 0;
  if (!Number.isFinite(raw)) return 0;
  const min = binding.min ?? -1;
  const max = binding.max ?? 1;
  const slack = (max - min) * 0.1;
  if (raw < min - slack || raw > max + slack) return 0;
  const center = binding.center ?? 0;
  let value =
    binding.mode === 'unit'
      ? (raw - min) / (max - min)
      : raw >= center
        ? (raw - center) / (max - center)
        : (raw - center) / (center - min);
  value = Math.max(binding.mode === 'unit' ? 0 : -1, Math.min(1, value));
  if (binding.invert) value = binding.mode === 'unit' ? 1 - value : -value;
  if (binding.mode === 'positive') value = Math.max(0, value);
  if (binding.mode === 'negative') value = Math.max(0, -value);
  const zone = binding.deadZone ?? (binding.mode === 'unit' ? 0 : 0.12);
  const magnitude = Math.max(0, (Math.abs(value) - zone) / (1 - zone));
  return Math.sign(value) * magnitude ** (binding.curve ?? 1);
}

/**
 * Keyboard/mouse + browser controllers mapped to numeric named actions. Call update() each
 * frame (applyInputRules does this on its poller). Profiles are complete replacements.
 */
export class InputMap {
  private base: InputProfile;
  private readonly profiles = new Map<string, InputProfile>();
  private current: string | undefined;
  private readonly keys = new Set<string>();
  private readonly blockedKeys = new Set<string>();
  private readonly blockedButtons = new Set<string>();
  /** Switches whose released position must change before their `release` action counts. */
  private readonly blockedReleases = new Set<string>();
  /** Pads seen in the previous update: a button held on a pad's first sight waits for release. */
  private seenPads = new Set<string>();
  private baselineButtons = false;
  private values = new Map<string, number>();
  /** The keyboard's share of `values`, and every other device's. */
  private keyValues = new Map<string, number>();
  private otherValues = new Map<string, number>();
  private padValues = new Map<string, number>();
  private capsLockOn = false;
  /** Software controls (touch joysticks, on-screen buttons): source → action → value. */
  private readonly virtualValues = new Map<string, Map<string, number>>();
  private pads: InputGamepad[] = [];
  private enabled = true;
  private disposed = false;
  private focused = true;
  private suspensions = 0;
  private revision = 0;
  private readonly pressHandlers = new Map<string, Set<(action: string) => void>>();
  private readonly releaseHandlers = new Map<string, Set<(action: string) => void>>();
  private readonly changeHandlers = new Set<() => void>();
  private readonly resetHandlers = new Set<() => void>();
  private readonly profileHandlers = new Set<() => void>();
  private readonly deviceHandlers = new Set<() => void>();
  private readonly keyHandlers = new Set<(event: InputKeyEvent) => void>();
  private deviceSignature = '';
  private readonly target: EventTargetLike | undefined;
  private readonly provider: () => readonly (InputGamepad | null)[];
  private readonly listeners: Array<[string, (ev: unknown) => void]> = [];
  private status: 'available' | 'unavailable' | 'blocked' = 'unavailable';
  /**
   * With the browser's own gamepads and a target that reports `gamepadconnected`, the pads
   * connected since (and the updates since the last poll): `navigator.getGamepads()` blocked
   * Chrome's main thread several milliseconds a frame on Windows with no gamepad attached.
   */
  private padsAnnounced: number | undefined;
  private idleUpdates = 0;

  constructor(opts: InputMapOptions) {
    // Pick only profile fields: options contain host objects/functions, never serialized data.
    this.base = copyProfile({ bindings: opts.bindings, axes: opts.axes, buttons: opts.buttons });
    for (const [name, profile] of Object.entries(opts.profiles ?? {}))
      this.profiles.set(name, copyProfile(profile));
    if (opts.profile !== undefined && !this.profiles.has(opts.profile))
      throw new Error(`Unknown input profile "${opts.profile}".`);
    this.current = opts.profile;
    this.target = opts.target;
    this.provider =
      opts.getGamepads ??
      (() =>
        typeof navigator !== 'undefined' && typeof navigator.getGamepads === 'function'
          ? navigator.getGamepads()
          : []);
    if (
      opts.getGamepads ||
      (typeof navigator !== 'undefined' && typeof navigator.getGamepads === 'function')
    )
      this.status = 'available';
    if (this.target) this.attach(this.target);
    if (opts.getGamepads === undefined && this.target && this.status === 'available') {
      this.padsAnnounced = 0;
      const add = (type: string, fn: (ev: unknown) => void): void => {
        this.target?.addEventListener(type, fn);
        this.listeners.push([type, fn]);
      };
      add('gamepadconnected', () => {
        this.padsAnnounced = (this.padsAnnounced ?? 0) + 1;
      });
      add('gamepaddisconnected', () => {
        this.padsAnnounced = Math.max(0, (this.padsAnnounced ?? 0) - 1);
      });
    }
  }

  private get accepting(): boolean {
    return this.enabled && this.focused && this.suspensions === 0;
  }
  private get profile(): InputProfile {
    return this.current === undefined
      ? this.base
      : (this.profiles.get(this.current) as InputProfile);
  }
  get activeProfile(): string | undefined {
    return this.current;
  }
  get gamepadStatus(): 'available' | 'unavailable' | 'blocked' {
    return this.status;
  }
  profileNames(): string[] {
    return [...this.profiles.keys()];
  }

  /** Detached, serializable copy for custom editors and host-managed persistence. */
  getProfile(...selection: [name?: string]): InputProfile {
    const name = selection.length === 0 ? this.current : selection[0];
    const profile = name === undefined ? this.base : this.profiles.get(name);
    if (!profile) throw new Error(`Unknown input profile "${name}".`);
    return copyProfile(profile);
  }

  /** Atomically validate and replace bindings; no held button becomes a new action. */
  defineProfile(name: string | undefined, profile: InputProfile): void {
    const next = copyProfile(profile);
    if (name === '') throw new Error('Profile names must not be empty.');
    if (name === undefined) this.base = next;
    else this.profiles.set(name, next);
    if (name === this.current) this.reset();
    for (const fn of this.profileHandlers) fn();
  }

  /** Undefined selects the root bindings. Held keys/buttons must be released before reuse. */
  setProfile(name: string | undefined): void {
    if (name !== undefined && !this.profiles.has(name))
      throw new Error(`Unknown input profile "${name}".`);
    if (name === this.current) return;
    this.current = name;
    this.reset();
    for (const fn of this.profileHandlers) fn();
  }

  /** Snapshot of all detected devices and raw values, suitable for an axis/button inspector. */
  devices(): InputGamepad[] {
    return this.pads.map((pad) => ({
      ...pad,
      axes: [...pad.axes],
      buttons: pad.buttons.map((button) => ({ ...button })),
    }));
  }

  /** Poll fresh browser objects; unplugging or losing permission releases affected controls. */
  update(): void {
    if (this.disposed) return;
    // Probe once immediately: a controller may already be connected before we attach listeners.
    // With no pad announced or found, poll only now and then in case an announcement was missed.
    const quiet =
      this.padsAnnounced === 0 && this.pads.length === 0 && this.idleUpdates++ % IDLE_POLL !== 0;
    try {
      if (quiet) this.pads = [];
      else {
        this.pads = this.provider()
          .filter((pad): pad is InputGamepad => pad?.connected === true)
          .map((pad) => ({
            id: pad.id,
            index: pad.index,
            connected: pad.connected,
            mapping: pad.mapping,
            axes: Array.from(pad.axes),
            buttons: Array.from(pad.buttons, (button) => ({
              pressed: button.pressed,
              value: button.value,
            })),
          }));
        if (this.status === 'blocked') this.status = 'available';
      }
    } catch {
      this.pads = [];
      this.status = 'blocked';
    }
    const down = new Set<string>();
    // Switch positions sitting released, for bindings with a `release` action.
    const released = new Set<string>();
    const seen = new Set<string>();
    // A button held at baseline counts only after it is released and pressed again. A switch
    // (a binding with a `release` action) also waits for a change when its pad first appears, in
    // either position, so plugging in a panel does not throw its gear lever or engine switch.
    const baseline = this.baselineButtons || !this.accepting;
    for (const pad of this.pads) {
      const padKey = JSON.stringify([pad.id, pad.index]);
      seen.add(padKey);
      const first = !this.seenPads.has(padKey);
      pad.buttons.forEach((button, index) => {
        if (!(button.pressed || button.value > 0)) return;
        const key = JSON.stringify([pad.id, pad.index, index]);
        down.add(key);
        if (baseline) this.blockedButtons.add(key);
      });
      for (const binding of this.profile.buttons ?? []) {
        if (binding.release === undefined || !matches(binding.device, pad)) continue;
        const key = JSON.stringify([pad.id, pad.index, binding.button]);
        if (pad.buttons[binding.button] === undefined) continue;
        if (down.has(key)) {
          if (first) this.blockedButtons.add(key);
          continue;
        }
        released.add(key);
        if (baseline || first) this.blockedReleases.add(key);
      }
    }
    for (const key of this.blockedButtons) if (!down.has(key)) this.blockedButtons.delete(key);
    for (const key of this.blockedReleases)
      if (!released.has(key)) this.blockedReleases.delete(key);
    this.seenPads = seen;
    this.baselineButtons = false;
    this.padValues.clear();
    if (this.accepting) {
      for (const pad of this.pads) {
        for (const binding of this.profile.axes ?? []) {
          const raw = pad.axes[binding.axis];
          if (matches(binding.device, pad) && raw !== undefined)
            this.contribute(this.padValues, binding.action, normalizeInputAxis(raw, binding));
        }
        for (const binding of this.profile.buttons ?? []) {
          const button = pad.buttons[binding.button];
          if (!matches(binding.device, pad) || !button) continue;
          const key = JSON.stringify([pad.id, pad.index, binding.button]);
          const pressed =
            button.value >= (binding.threshold ?? 0.5) ||
            (binding.threshold === undefined && button.pressed);
          if (pressed && !this.blockedButtons.has(key))
            this.contribute(this.padValues, binding.action, 1);
          if (binding.release !== undefined && released.has(key) && !this.blockedReleases.has(key))
            this.contribute(this.padValues, binding.release, 1);
        }
      }
    }
    this.recompute();
    const signature = this.pads
      .map(
        (pad) => `${pad.index}|${pad.id}|${pad.mapping}|${pad.axes.length}|${pad.buttons.length}`,
      )
      .join(';');
    if (signature !== this.deviceSignature) {
      this.deviceSignature = signature;
      for (const fn of [...this.deviceHandlers]) fn();
    }
  }

  /** Suspend while editing a form/menu; device discovery continues during update(). */
  setEnabled(enabled: boolean): void {
    if (this.enabled === enabled) return;
    this.enabled = enabled;
    this.reset();
  }

  /** Temporarily suppress gameplay while a remapping UI is open; returned release is idempotent. */
  suspend(): Unsubscribe {
    this.suspensions++;
    this.reset();
    let released = false;
    return () => {
      if (released) return;
      released = true;
      this.suspensions--;
      this.reset();
    };
  }

  private attach(target: EventTargetLike): void {
    // Keys typed into a field stay there. A checkbox only toggles: it keeps its own Space and
    // gives every other key to gameplay, since a click on one leaves focus there and the flight
    // keys must keep working. (A radio group keeps its arrows, so radios keep every key.) Pointer
    // presses on any control stay with it.
    const editable = (ev: unknown, code?: string): boolean => {
      const element = (ev as { target?: { closest?: (selector: string) => unknown } }).target;
      const control = element?.closest?.(
        'input, textarea, select, button, a, summary, [contenteditable]:not([contenteditable="false"]), [data-molen-input-editor]',
      ) as { tagName?: unknown; type?: unknown } | null | undefined;
      if (!control) return false;
      const checkbox =
        String(control.tagName).toUpperCase() === 'INPUT' &&
        String(control.type).toLowerCase() === 'checkbox';
      return !checkbox || code === undefined || code === 'Space';
    };
    const add = (type: string, fn: (ev: unknown) => void): void => {
      target.addEventListener(type, fn);
      this.listeners.push([type, fn]);
    };
    // Caps Lock is a state, not a held key: every key event carries it.
    const readCapsLock = (ev: unknown): void => {
      const state = (ev as { getModifierState?(key: string): boolean }).getModifierState?.(
        'CapsLock',
      );
      if (typeof state === 'boolean') this.capsLockOn = state;
    };
    add('keydown', (ev) => {
      const event = ev as {
        code: string;
        defaultPrevented?: boolean;
        isComposing?: boolean;
        metaKey?: boolean;
        ctrlKey?: boolean;
        altKey?: boolean;
        preventDefault?(): void;
      };
      readCapsLock(ev);
      if (editable(ev, event.code) || event.defaultPrevented || event.isComposing) return;
      // Preserve browser/assistive shortcuts while allowing a modifier itself to be bound.
      if (
        event.metaKey ||
        (event.ctrlKey &&
          !event.code.startsWith('Control') &&
          resolveAction(this.profile.bindings, 'ControlLeft') === undefined &&
          resolveAction(this.profile.bindings, 'ControlRight') === undefined) ||
        (event.altKey &&
          !event.code.startsWith('Alt') &&
          resolveAction(this.profile.bindings, 'AltLeft') === undefined &&
          resolveAction(this.profile.bindings, 'AltRight') === undefined)
      )
        return;
      if (this.accepting && resolveAction(this.profile.bindings, event.code) !== undefined)
        event.preventDefault?.();
      this.pressKey(event.code, eventTime(ev));
    });
    add('keyup', (ev) => {
      readCapsLock(ev);
      this.releaseKey((ev as { code: string }).code, eventTime(ev));
    });
    add('mousedown', (ev) => {
      if (!editable(ev)) this.press(`Mouse${(ev as { button: number }).button}`);
    });
    add('mouseup', (ev) => this.release(`Mouse${(ev as { button: number }).button}`));
    add('blur', () => {
      this.focused = false;
      this.reset();
    });
    add('focus', () => {
      this.focused = true;
      this.blockedKeys.clear();
    });
  }

  press(code: string): void {
    this.pressKey(code, eventTime(undefined));
  }
  release(code: string): void {
    this.releaseKey(code, eventTime(undefined));
  }
  private pressKey(code: string, time: number): void {
    if (this.disposed || !this.accepting || this.blockedKeys.has(code) || this.keys.has(code))
      return;
    this.keys.add(code);
    this.recompute();
    this.emitKey(code, true, time);
  }
  private releaseKey(code: string, time: number): void {
    this.blockedKeys.delete(code);
    if (!this.keys.delete(code)) return;
    this.recompute();
    this.emitKey(code, false, time);
  }
  private emitKey(code: string, down: boolean, time: number): void {
    if (this.keyHandlers.size === 0) return;
    const event: InputKeyEvent = {
      code,
      action: resolveAction(this.profile.bindings, code),
      down,
      time,
    };
    for (const fn of [...this.keyHandlers]) fn(event);
  }

  /** Whether a key (by code, such as `ShiftLeft`) is held and taken by the map. */
  isKeyDown(code: string): boolean {
    return this.accepting && this.keys.has(code);
  }
  /** Caps Lock as the latest key event reported it (false until a key is pressed). */
  get capsLock(): boolean {
    return this.capsLockOn;
  }

  /**
   * Drive an action from a software control such as a touch joystick or an on-screen button.
   * `source` names the control so several can feed one action; like every device, the strongest
   * contribution wins. A value persists until changed, `clearVirtual`, or a reset (focus loss,
   * suspension, profile switch), and is ignored while input is not accepted.
   */
  setVirtual(source: string, action: string, value: number): void {
    if (this.disposed || !Number.isFinite(value)) return;
    let values = this.virtualValues.get(source);
    if (value === 0) {
      if (values?.delete(action) !== true) return;
      if (values.size === 0) this.virtualValues.delete(source);
    } else {
      if (!this.accepting) return;
      if (values === undefined) {
        values = new Map();
        this.virtualValues.set(source, values);
      }
      if (values.get(action) === value) return;
      values.set(action, value);
    }
    this.recompute();
  }

  /** Release every action a software control drives (all controls when `source` is omitted). */
  clearVirtual(source?: string): void {
    if (source !== undefined) {
      if (this.virtualValues.delete(source)) this.recompute();
      return;
    }
    if (this.virtualValues.size === 0) return;
    this.virtualValues.clear();
    this.recompute();
  }

  /** Numeric action value; strongest absolute contribution wins, keyboard wins ties. */
  value(action: string): number {
    return this.values.get(action) ?? 0;
  }
  /** The keyboard's (and mouse buttons') share of `value`: 1 while a key bound to it is held. */
  keyValue(action: string): number {
    return this.keyValues.get(action) ?? 0;
  }
  /** Every other device's share of `value`: gamepads, joysticks and software controls. */
  deviceValue(action: string): number {
    return this.otherValues.get(action) ?? 0;
  }
  /** Whether an enabled, connected axis supplies this action, including a zero reading. */
  hasAxis(action: string): boolean {
    return (
      !this.disposed &&
      this.accepting &&
      (this.profile.axes ?? []).some(
        (binding) =>
          binding.action === action &&
          this.pads.some(
            (pad) => matches(binding.device, pad) && Number.isFinite(pad.axes[binding.axis]),
          ),
      )
    );
  }
  isActive(action: string): boolean {
    return this.value(action) !== 0;
  }
  activeActions(): Set<string> {
    return new Set(this.values.keys());
  }

  private contribute(values: Map<string, number>, action: string, value: number): void {
    if (Number.isFinite(value) && Math.abs(value) > Math.abs(values.get(action) ?? 0))
      values.set(action, value);
  }
  private recompute(): void {
    const keys = new Map<string, number>();
    const others = new Map<string, number>();
    if (this.accepting) {
      for (const code of this.keys) {
        const action = resolveAction(this.profile.bindings, code);
        if (action !== undefined) this.contribute(keys, action, 1);
      }
      for (const [action, value] of this.padValues) this.contribute(others, action, value);
      for (const values of this.virtualValues.values())
        for (const [action, value] of values) this.contribute(others, action, value);
    }
    const next = new Map(keys);
    for (const [action, value] of others) this.contribute(next, action, value);
    this.keyValues = keys;
    this.otherValues = others;
    this.commit(next);
  }
  private commit(next: Map<string, number>): void {
    const prev = this.values;
    this.values = next;
    const revision = ++this.revision;
    for (const action of new Set([...prev.keys(), ...next.keys()])) {
      const before = prev.get(action) ?? 0;
      const after = next.get(action) ?? 0;
      const handlers =
        before === 0 && after !== 0
          ? this.pressHandlers
          : before !== 0 && after === 0
            ? this.releaseHandlers
            : undefined;
      for (const fn of handlers?.get(action) ?? []) {
        if (this.revision !== revision) return;
        fn(action);
      }
    }
    if (this.revision !== revision) return;
    if (
      [...new Set([...prev.keys(), ...next.keys()])].some(
        (action) => prev.get(action) !== next.get(action),
      )
    ) {
      for (const fn of this.changeHandlers) fn();
    }
  }

  /** Release actions immediately; suppress held physical buttons until released. */
  reset(): void {
    for (const key of this.keys) this.blockedKeys.add(key);
    this.keys.clear();
    this.padValues.clear();
    this.virtualValues.clear();
    this.baselineButtons = true;
    this.keyValues = new Map();
    this.otherValues = new Map();
    this.commit(new Map());
    for (const fn of this.resetHandlers) fn();
  }

  private subscribe(
    map: Map<string, Set<(action: string) => void>>,
    action: string,
    handler: (action: string) => void,
  ): Unsubscribe {
    let set = map.get(action);
    if (!set) {
      set = new Set();
      map.set(action, set);
    }
    set.add(handler);
    return () => {
      set.delete(handler);
    };
  }
  onPress(action: string, handler: (action: string) => void): Unsubscribe {
    return this.subscribe(this.pressHandlers, action, handler);
  }
  onRelease(action: string, handler: (action: string) => void): Unsubscribe {
    return this.subscribe(this.releaseHandlers, action, handler);
  }
  /** Action values changed (including neutralization on reset/profile switch). */
  onChange(handler: () => void): Unsubscribe {
    this.changeHandlers.add(handler);
    return () => {
      this.changeHandlers.delete(handler);
    };
  }
  /** Explicit neutralization on reset, focus loss, suspension or profile replacement. */
  onReset(handler: () => void): Unsubscribe {
    this.resetHandlers.add(handler);
    return () => {
      this.resetHandlers.delete(handler);
    };
  }
  /**
   * The connected devices changed (one appeared, left, or reports a different layout), seen in
   * `update()`. Read them with `devices()`.
   */
  onDevicesChanged(handler: () => void): Unsubscribe {
    this.deviceHandlers.add(handler);
    return () => {
      this.deviceHandlers.delete(handler);
    };
  }
  /**
   * A key (or mouse button) the map takes went down or came up, with the action the active
   * profile binds it to. Presses the map refuses (an unfocused page, a held key's repeat, a key
   * still held from before a reset) are not reported, and a reset releases keys without a report:
   * listen with `onReset` too.
   */
  onKey(handler: (event: InputKeyEvent) => void): Unsubscribe {
    this.keyHandlers.add(handler);
    return () => {
      this.keyHandlers.delete(handler);
    };
  }
  /** Profile selection or definitions changed. */
  onProfilesChanged(handler: () => void): Unsubscribe {
    this.profileHandlers.add(handler);
    return () => {
      this.profileHandlers.delete(handler);
    };
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    if (this.target)
      for (const [type, fn] of this.listeners) this.target.removeEventListener(type, fn);
    this.listeners.length = 0;
    this.reset();
    this.pressHandlers.clear();
    this.releaseHandlers.clear();
    this.changeHandlers.clear();
    this.resetHandlers.clear();
    this.profileHandlers.clear();
    this.deviceHandlers.clear();
    this.keyHandlers.clear();
    this.pads = [];
  }
}
