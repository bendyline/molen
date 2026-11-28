// Which control a player just moved: the first newly pressed (or flipped) button, a hat pushed
// out of centre, or the axis that travelled furthest from where it rested.

import type { InputHatDirection } from '@bendyline/molen-schema';
import { type InputGamepad, inputHatPosition } from '../input';

/** A control the player moved since a baseline reading. */
export type ControlCapture =
  | {
      type: 'button';
      index: number;
      /** The button let go of a position it rested in: a latched switch flipped off. */
      released: boolean;
    }
  | { type: 'hat'; index: number; direction: InputHatDirection }
  | { type: 'axis'; index: number; from: number; to: number };

const inRange = (value: number | undefined): value is number =>
  value !== undefined && Number.isFinite(value) && Math.abs(value) <= 1.01;
const isDown = (button: { pressed: boolean; value: number } | undefined): boolean =>
  button !== undefined && (button.pressed || button.value >= 0.5);
const HAT_PRIMARY: readonly InputHatDirection[] = [
  'up',
  'right',
  'right',
  'down',
  'down',
  'left',
  'left',
  'up',
];

/** The hat direction a reading points (diagonals lean clockwise), or undefined when centred. */
export function hatDirection(value: number): InputHatDirection | undefined {
  const position = inputHatPosition(value);
  return position === undefined ? undefined : HAT_PRIMARY[position];
}

export interface CaptureOptions {
  /** How far an axis must travel from its baseline (default 0.5). */
  threshold?: number;
  /** Axes and buttons to ignore (already found, or known noise). */
  ignore?: { axes?: ReadonlySet<number>; buttons?: ReadonlySet<number> };
}

/** The control moved between two readings of one pad, if any. */
export function captureControlChange(
  before: Pick<InputGamepad, 'axes' | 'buttons'>,
  after: Pick<InputGamepad, 'axes' | 'buttons'>,
  options: CaptureOptions = {},
): ControlCapture | undefined {
  const ignoreButtons = options.ignore?.buttons;
  for (let index = 0; index < after.buttons.length; index++) {
    if (ignoreButtons?.has(index)) continue;
    const was = isDown(before.buttons[index]);
    const now = isDown(after.buttons[index]);
    if (now && !was) return { type: 'button', index, released: false };
  }
  for (let index = 0; index < after.buttons.length; index++) {
    if (ignoreButtons?.has(index)) continue;
    if (isDown(before.buttons[index]) && !isDown(after.buttons[index]))
      return { type: 'button', index, released: true };
  }
  const ignoreAxes = options.ignore?.axes;
  const threshold = options.threshold ?? 0.5;
  let best: ControlCapture | undefined;
  let travel = threshold;
  for (let index = 0; index < after.axes.length; index++) {
    if (ignoreAxes?.has(index)) continue;
    const from = before.axes[index];
    const to = after.axes[index];
    // A centred hat reads out of range; pushed, it reads in range.
    if (from !== undefined && !inRange(from) && inRange(to)) {
      const direction = hatDirection(to);
      if (direction) return { type: 'hat', index, direction };
      continue;
    }
    if (!inRange(from) || !inRange(to)) continue;
    const moved = Math.abs(to - from);
    if (moved > travel) {
      travel = moved;
      best = { type: 'axis', index, from, to };
    }
  }
  return best;
}

/** A detached reading of a pad, for a capture baseline. */
export function snapshotGamepad(pad: InputGamepad): InputGamepad {
  return {
    ...pad,
    axes: [...pad.axes],
    buttons: pad.buttons.map((button) => ({ pressed: button.pressed, value: button.value })),
  };
}
