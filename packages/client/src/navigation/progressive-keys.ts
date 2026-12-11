// Progressive keys: the keyboard works a stick, wheel or pedals the way a hand does. Keys push
// their axis straight to the stop and let it spring back to centre, as they always did, unless a
// press is progressive (the host decides when a key goes down: Caps Lock on, say). A progressive
// press moves its axis gradually and the axis stays where the key lets go; a progressive tap
// (down and up within `tapMs`) eases the axis back to centre. A press keeps its kind until it is
// let go, so the order a modifier and a key come up in does not matter. Gamepads, joysticks and
// software controls are not progressive: moving one takes the axis over from the keys.

import type { InputKeyEvent } from '../input';

/** The `NavigationInput` axes progressive keys can hold. */
export type ProgressiveAxis = 'forward' | 'right' | 'yaw' | 'lean';

/** The two actions working one axis. */
export interface ProgressiveAxisKeys {
  /** The action that moves the axis toward -1 (`nav-back`, `nav-left`, ...). */
  negative: string;
  /** The action that moves the axis toward +1. */
  positive: string;
}

export interface ProgressiveKeysTuning {
  /** How fast a held key moves its axis, in full deflections per second (default 0.8). */
  rate?: number;
  /** How fast a tapped axis eases back to centre, deflections per second (default 1). */
  recenterRate?: number;
  /** The longest press that counts as a tap, milliseconds (default 200). */
  tapMs?: number;
}

/** Where progressive keys hold their axes this frame. */
export interface ProgressiveKeyState {
  /** Where the keys hold each progressive axis, -1..1 (forward, right, nose right, lean right). */
  readonly axes: Readonly<Partial<Record<ProgressiveAxis, number>>>;
  /** The axes a progressive press is moving now. */
  readonly held: readonly ProgressiveAxis[];
}

export const PROGRESSIVE_KEY_RATE = 0.8;
export const PROGRESSIVE_RECENTER_RATE = 1;
export const PROGRESSIVE_TAP_MS = 200;

interface AxisState {
  readonly name: ProgressiveAxis;
  readonly keys: ProgressiveAxisKeys;
  /** Where progressive presses left the axis (a plain press puts it back at centre). */
  position: number;
  /** A tap asked for centre: the axis eases there while no key of it is held. */
  recentering: boolean;
  /** A tap since the last step. */
  tapped: boolean;
  /** This frame's keyboard value (the position, or a stop while a plain press holds it). */
  value: number;
  /** A progressive press is moving the axis. */
  held: boolean;
}

/** Per-frame inputs of `ProgressiveKeys.step`. */
export interface ProgressiveStep {
  /** Every other device's value of an action (`InputMap.deviceValue`). */
  device(action: string): number;
}

/**
 * The state of progressive keys: feed it key events (`InputMap.onKey`) and step it once a frame
 * for each axis's value. Deterministic in `dt` and the events' times.
 */
export class ProgressiveKeys {
  private axes: AxisState[] = [];
  /** Keys down on an axis: code → its action, when it went down and whether it is progressive. */
  private readonly down = new Map<string, { action: string; time: number; progressive: boolean }>();
  private readonly rate: number;
  private readonly recenterRate: number;
  private readonly tapMs: number;

  constructor(tuning: ProgressiveKeysTuning = {}) {
    this.rate = tuning.rate ?? PROGRESSIVE_KEY_RATE;
    this.recenterRate = tuning.recenterRate ?? PROGRESSIVE_RECENTER_RATE;
    this.tapMs = tuning.tapMs ?? PROGRESSIVE_TAP_MS;
  }

  /** Which axes are progressive and their actions (a profile's); every axis starts centred. */
  configure(axes: Readonly<Partial<Record<ProgressiveAxis, ProgressiveAxisKeys>>>): void {
    this.axes = (Object.entries(axes) as Array<[ProgressiveAxis, ProgressiveAxisKeys]>).map(
      ([name, keys]) => ({
        name,
        keys,
        position: 0,
        recentering: false,
        tapped: false,
        value: 0,
        held: false,
      }),
    );
    this.down.clear();
  }

  /** Centre every axis; a key still held moves its axis on from centre. */
  centre(): void {
    for (const axis of this.axes) {
      axis.position = 0;
      axis.value = 0;
      axis.recentering = false;
      axis.tapped = false;
    }
  }

  /** Centre every axis and forget held keys (focus lost, a profile change, a reset). */
  reset(): void {
    for (const axis of this.axes) {
      axis.position = 0;
      axis.value = 0;
      axis.recentering = false;
      axis.tapped = false;
      axis.held = false;
    }
    this.down.clear();
  }

  private axisOf(action: string | undefined): AxisState | undefined {
    if (action === undefined) return undefined;
    return this.axes.find((axis) => axis.keys.negative === action || axis.keys.positive === action);
  }

  private holds(action: string): boolean {
    for (const key of this.down.values()) if (key.action === action) return true;
    return false;
  }

  /**
   * A key went down or came up. `progressive` says whether a key going down works its axis
   * gradually (for its whole press) or pushes it to the stop; it is not read on release.
   */
  key(event: InputKeyEvent, progressive = false): void {
    if (event.down) {
      if (this.axisOf(event.action) && event.action !== undefined)
        this.down.set(event.code, { action: event.action, time: event.time, progressive });
      return;
    }
    const press = this.down.get(event.code);
    if (press === undefined) return;
    this.down.delete(event.code);
    const axis = this.axisOf(press.action);
    // A plain press already let its axis go back to centre.
    if (axis === undefined || !press.progressive || event.time - press.time >= this.tapMs) return;
    // A tap while the axis's other key is held is part of that hold, not a call for centre.
    if (this.holds(axis.keys.negative) || this.holds(axis.keys.positive)) return;
    axis.tapped = true;
  }

  /** Advance `dt` seconds; returns each axis's value with the other devices' taken in. */
  step(dt: number, frame: ProgressiveStep): Partial<Record<ProgressiveAxis, number>> {
    const values: Partial<Record<ProgressiveAxis, number>> = {};
    const span = Math.max(0, dt);
    for (const axis of this.axes) {
      let negative = false;
      let positive = false;
      let plain = false;
      for (const key of this.down.values()) {
        if (key.action === axis.keys.negative) negative = true;
        else if (key.action === axis.keys.positive) positive = true;
        else continue;
        if (!key.progressive) plain = true;
      }
      const direction = (positive ? 1 : 0) - (negative ? 1 : 0);
      const pressed = negative || positive;
      axis.held = pressed && !plain;
      if (pressed) {
        axis.recentering = false;
        axis.tapped = false;
        if (plain) {
          // As keys always worked: the stop while held, centre once let go.
          axis.position = 0;
          axis.value = direction;
        } else {
          axis.position = clamp(axis.position + direction * this.rate * span);
          axis.value = axis.position;
        }
      } else {
        if (axis.tapped) {
          axis.tapped = false;
          axis.recentering = axis.position !== 0;
        }
        if (axis.recentering) {
          const step = this.recenterRate * span;
          axis.position =
            Math.abs(axis.position) <= step ? 0 : axis.position - Math.sign(axis.position) * step;
          if (axis.position === 0) axis.recentering = false;
        }
        axis.value = axis.position;
      }
      const device = frame.device(axis.keys.positive) - frame.device(axis.keys.negative);
      if (device !== 0 && !pressed) {
        // A stick, wheel or touch control moved: it has the axis, and the keys let go of it.
        axis.position = 0;
        axis.value = 0;
        axis.recentering = false;
      }
      values[axis.name] =
        device !== 0 && Math.abs(device) > Math.abs(axis.value) ? device : axis.value;
    }
    return values;
  }

  /** Where progressive presses hold each axis after the latest step (a plain press counts as 0). */
  state(): ProgressiveKeyState {
    const axes: Partial<Record<ProgressiveAxis, number>> = {};
    const held: ProgressiveAxis[] = [];
    for (const axis of this.axes) {
      axes[axis.name] = axis.position;
      if (axis.held) held.push(axis.name);
    }
    return { axes, held };
  }

  /** Whether a progressive press is moving an axis or left one off centre. */
  get active(): boolean {
    return this.axes.some((axis) => axis.held || axis.position !== 0);
  }
}

function clamp(value: number): number {
  return Math.max(-1, Math.min(1, value));
}
