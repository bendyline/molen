// From a control the player just moved to a binding for an action row: which control it is on
// the described device, which way it runs, and which part of it drives the row.

import type { InputControlBinding } from '@bendyline/molen-schema';
import type { ControlCapture } from './capture';
import type { ControlAction } from './catalog';
import type { ControlDeviceControl, ControlDeviceDescription } from './compile';

/** The described control a capture moved (a raw control when the description lacks it). */
export function capturedControl(
  description: Pick<ControlDeviceDescription, 'controls'>,
  capture: ControlCapture,
): ControlDeviceControl {
  const found = description.controls.find((control) =>
    capture.type === 'button' ? control.button === capture.index : control.axis === capture.index,
  );
  if (found) return found;
  return capture.type === 'button'
    ? {
        id: `button:${capture.index}`,
        label: `Button ${capture.index + 1}`,
        type: 'button',
        button: capture.index,
        raw: true,
      }
    : {
        id: `axis:${capture.index}`,
        label: `Axis ${capture.index + 1}`,
        type: capture.type === 'hat' ? 'hat' : 'axis',
        axis: capture.index,
        raw: true,
      };
}

/**
 * A binding for `row` from a captured movement. The player was asked to move the control toward
 * the row's negative side (an axis row: "toward Nose down"), to full (a lever), toward the
 * positive end (a one-action axis such as nose-up trim), or to press it (a button row); `side`
 * picks one side of an axis row for a button. Undefined when the control cannot drive the row (a
 * button for a lever).
 */
export function controlBindingFromCapture(
  capture: ControlCapture,
  control: ControlDeviceControl,
  row: ControlAction,
  side?: 'negative' | 'positive',
): InputControlBinding | undefined {
  const pair = row.negative !== undefined && row.positive !== undefined;
  const base = { control: control.id, action: row.id };
  if (capture.type === 'button') {
    if (row.kind === 'lever') return undefined;
    if (pair) return { ...base, direction: side ?? 'positive' };
    if (row.kind === 'axis') return undefined;
    return base;
  }
  if (capture.type === 'hat') {
    if (row.kind === 'lever') return undefined;
    return pair || row.kind === 'axis' ? base : { ...base, direction: capture.direction };
  }
  const rising = capture.to > capture.from;
  const described = control.invert ?? false;
  const invert = (needed: boolean): Partial<InputControlBinding> =>
    needed !== described ? { invert: true } : {};
  const atEnd =
    control.rest === 'min' ||
    control.rest === 'max' ||
    control.type === 'lever' ||
    control.type === 'pedal' ||
    control.type === 'trigger' ||
    (control.rest === undefined && Math.abs(capture.from) > 0.5);
  if (pair) {
    // An axis drives both sides. Toward the negative side reads negative unless it runs
    // backwards; asked for the positive side, the player moved it the other way.
    return { ...base, ...invert(side === 'positive' ? !rising : rising) };
  }
  if (row.kind === 'axis') return { ...base, ...invert(!rising) };
  if (row.kind === 'lever') return { ...base, ...invert(!rising) };
  // A button or hold row: a lever or pedal over its travel, or one half of a stick.
  if (atEnd) return { ...base, ...invert(!rising) };
  return { ...base, direction: rising ? 'positive' : 'negative' };
}
