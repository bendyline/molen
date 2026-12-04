// Recognizing a device from a controller database, and finding where each of its controls sits
// in the browser's axes and buttons on this platform.

import {
  type ControllerControl,
  type ControllerDescriptor,
  type ControllerHidUsage,
  type ControllerLayout,
  controllerControlReadsAxis,
} from '@bendyline/molen-schema';
import type { InputGamepad } from '../input';
import { type GamepadIdentity, type InputPlatform, parseGamepadId } from './identify';

/** A set of controller descriptions; hosts may add their own to the engine's. */
export type ControllerDatabase = readonly ControllerDescriptor[];

/** Axis index of each HID usage where a layout numbers by usage (Chromium on Windows). */
export const HID_USAGE_AXIS: Readonly<Record<ControllerHidUsage, number>> = {
  x: 0,
  y: 1,
  z: 2,
  rx: 3,
  ry: 4,
  rz: 5,
  slider: 6,
  dial: 7,
  wheel: 8,
  hat: 9,
};

/** A device found in a database. */
export interface ControllerRecognition {
  descriptor: ControllerDescriptor;
  /** The layout for this platform, when the description has one. */
  layout: ControllerLayout | undefined;
  /** How it matched: USB ids are certain, a name or the standard mapping less so. */
  by: 'usb' | 'name' | 'mapping';
  /** Names, roles and this platform's layout were all checked on real hardware. */
  verified: boolean;
}

/** Pick the layout that fits a platform best (both fields matched beats one beats none). */
export function controllerLayoutFor(
  layouts: readonly ControllerLayout[],
  platform: InputPlatform,
  pad?: Pick<InputGamepad, 'axes' | 'buttons'>,
): ControllerLayout | undefined {
  let best: ControllerLayout | undefined;
  let bestScore = -1;
  for (const layout of layouts) {
    const { engine, os } = layout.when ?? {};
    if (engine !== undefined && engine !== platform.engine) continue;
    if (os !== undefined && os !== platform.os) continue;
    // A layout whose counts disagree with the device describes another firmware or mode.
    if (pad && layout.axisCount !== undefined && layout.axisCount !== pad.axes.length) continue;
    if (pad && layout.buttonCount !== undefined && layout.buttonCount !== pad.buttons.length)
      continue;
    const score =
      (engine !== undefined ? 2 : 0) + (os !== undefined ? 2 : 0) + (layout.verified ? 1 : 0);
    if (score > bestScore) {
      best = layout;
      bestScore = score;
    }
  }
  return best;
}

/** Find a device in a database: USB ids first, then name, then the standard mapping. */
export function recognizeController(
  pad: Pick<InputGamepad, 'id' | 'mapping' | 'axes' | 'buttons'>,
  database: ControllerDatabase,
  platform: InputPlatform,
  identity: GamepadIdentity = parseGamepadId(pad.id),
): ControllerRecognition | undefined {
  const name = identity.name.toLowerCase();
  const tiers: Array<[ControllerRecognition['by'], (descriptor: ControllerDescriptor) => boolean]> =
    [
      [
        'usb',
        (d) =>
          identity.vendor !== undefined &&
          d.match.some(
            (m) =>
              m.vendor === identity.vendor &&
              m.product !== undefined &&
              m.product === identity.product,
          ),
      ],
      [
        'name',
        (d) =>
          d.match.some(
            (m) =>
              m.name !== undefined &&
              m.vendor === undefined &&
              m.mapping === undefined &&
              name.includes(m.name.toLowerCase()),
          ),
      ],
      [
        'mapping',
        (d) => pad.mapping === 'standard' && d.match.some((m) => m.mapping === 'standard'),
      ],
    ];
  for (const [by, test] of tiers) {
    const descriptor = database.find(test);
    if (descriptor === undefined) continue;
    const layout = controllerLayoutFor(descriptor.layouts, platform, pad);
    return {
      descriptor,
      layout,
      by,
      verified: descriptor.status === 'verified' && layout?.verified !== undefined,
    };
  }
  return undefined;
}

/** Where a control sits under a layout: an axis or a button index, or undefined if unplaced. */
export function controllerControlIndex(
  control: ControllerControl,
  layout: ControllerLayout | undefined,
): { axis: number } | { button: number } | undefined {
  if (controllerControlReadsAxis(control.type)) {
    const placed = layout?.axes?.[control.id];
    if (placed !== undefined) return { axis: placed };
    if (layout?.numbering === 'hid-usage' && control.usage !== undefined)
      return { axis: HID_USAGE_AXIS[control.usage] };
    return undefined;
  }
  const placed = layout?.buttons?.[control.id] ?? control.button;
  return placed === undefined ? undefined : { button: placed };
}
