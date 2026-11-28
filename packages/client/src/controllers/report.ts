// A controller report: what one browser saw of one device and what the player found its
// controls to be, ready to add to a controller database.

import type {
  ControllerControlType,
  ControllerKind,
  ControllerRole,
} from '@bendyline/molen-schema';
import type { ControlDeviceDescription, ControlDeviceStatus } from './compile';
import type { InputPlatform } from './identify';

/** One device as a browser reports it and as the player described it. */
export interface ControllerReport {
  format: 'molen/controller-report@1';
  /** ISO date. */
  created: string;
  device: {
    key: string;
    name: string;
    vendor?: string;
    product?: string;
    /** The browser's `Gamepad.id`. */
    id: string;
    mapping: string;
    axisCount: number;
    buttonCount: number;
  };
  platform: InputPlatform;
  kind: ControllerKind;
  status: ControlDeviceStatus;
  /** The database description it matched, if any. */
  descriptor?: string;
  /** Readings at rest: every axis, and the buttons held. */
  rest: { axes: number[]; buttons: number[] };
  controls: Array<{
    id: string;
    label: string;
    type: ControllerControlType;
    role?: ControllerRole;
    rest?: 'center' | 'min' | 'max';
    invert?: boolean;
    positions?: { on: string; off: string };
    axis?: number;
    button?: number;
  }>;
}

/** Build a report from a described device and a resting reading of it. */
export function controllerReport(
  device: ControlDeviceDescription & {
    pad?: {
      id: string;
      mapping: string;
      axes: readonly number[];
      buttons: readonly { pressed: boolean; value: number }[];
    };
  },
  platform: InputPlatform,
  created: Date = new Date(),
): ControllerReport {
  const pad = device.pad;
  const round = (value: number): number =>
    Number.isFinite(value) ? Math.round(value * 1e4) / 1e4 : value;
  return {
    format: 'molen/controller-report@1',
    created: created.toISOString().slice(0, 10),
    device: {
      key: device.key,
      name: device.name,
      ...(device.identity.vendor ? { vendor: device.identity.vendor } : {}),
      ...(device.identity.product ? { product: device.identity.product } : {}),
      id: pad?.id ?? '',
      mapping: pad?.mapping ?? '',
      axisCount: pad?.axes.length ?? 0,
      buttonCount: pad?.buttons.length ?? 0,
    },
    platform,
    kind: device.kind,
    status: device.status,
    ...(device.recognition ? { descriptor: device.recognition.descriptor.id } : {}),
    rest: {
      axes: pad ? pad.axes.map(round) : [],
      buttons: pad
        ? pad.buttons.flatMap((button, index) =>
            button.pressed || button.value >= 0.5 ? [index] : [],
          )
        : [],
    },
    controls: device.controls
      .filter((control) => !control.raw)
      .map((control) => ({
        id: control.id,
        label: control.label,
        type: control.type,
        ...(control.role ? { role: control.role } : {}),
        ...(control.rest ? { rest: control.rest } : {}),
        ...(control.invert ? { invert: true } : {}),
        ...(control.positions ? { positions: control.positions } : {}),
        ...(control.axis !== undefined ? { axis: control.axis } : {}),
        ...(control.button !== undefined ? { button: control.button } : {}),
      })),
  };
}
