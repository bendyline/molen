// Controller descriptions (molen/controller@1) and a player's saved controls
// (molen/input-settings@1). A description names a device's physical controls and what each is
// for, so a throttle quadrant's levers map to power, propeller and mixture without the player
// learning axis numbers. Settings hold only what a player changed; everything else follows the
// engine's defaults and the description's recommended mapping.

import { z } from 'zod';
import { type InputProfile, inputProfileIssues, inputProfileSchema } from './input';
import type { ValidationIssue } from './issues';
import type { JsonValue } from './json';
import { registerSchema } from './registry';

/** What kind of device a description is for; hosts pick an icon and setup prompts from it. */
export type ControllerKind =
  | 'gamepad'
  | 'flight-gamepad'
  | 'stick'
  | 'yoke'
  | 'throttle'
  | 'hotas'
  | 'pedals'
  | 'wheel'
  | 'panel'
  | 'other';

/** The physical form of one control. Axis-like types read an axis; the rest read a button. */
export type ControllerControlType =
  | 'stick'
  | 'axis'
  | 'lever'
  | 'pedal'
  | 'trigger'
  | 'wheel'
  | 'hat'
  | 'button'
  | 'switch';

/** HID usage of an axis (Generic Desktop page): how Chromium on Windows numbers axes. */
export type ControllerHidUsage =
  | 'x'
  | 'y'
  | 'z'
  | 'rx'
  | 'ry'
  | 'rz'
  | 'slider'
  | 'dial'
  | 'wheel'
  | 'hat';

/**
 * What a control is for. Signed axes: pitch, roll, yaw, steer, look-x, look-y, trim. Levers and
 * pedals (0..1): power, propeller, mixture, flaps, vector, brake, brake-left, brake-right,
 * accelerator, clutch. Hats: look. Buttons and switches: the rest.
 */
export type ControllerRole = (typeof CONTROLLER_ROLES)[number];

/** Every role a control can declare, in the order a setup asks for them. */
export const CONTROLLER_ROLES: readonly [
  'pitch',
  'roll',
  'yaw',
  'steer',
  'power',
  'propeller',
  'mixture',
  'flaps',
  'vector',
  'trim',
  'brake',
  'brake-left',
  'brake-right',
  'accelerator',
  'clutch',
  'look',
  'look-x',
  'look-y',
  'gear',
  'gear-up',
  'gear-down',
  'flaps-up',
  'flaps-down',
  'trim-up',
  'trim-down',
  'engine',
  'parking-brake',
  'parking-brake-off',
  'throttle-up',
  'throttle-down',
  'yaw-left',
  'yaw-right',
  'view',
  'interact',
  'recover',
  'boost',
  'horn',
  'jump',
  'sprint',
  'cyclic',
] = [
  'pitch',
  'roll',
  'yaw',
  'steer',
  'power',
  'propeller',
  'mixture',
  'flaps',
  'vector',
  'trim',
  'brake',
  'brake-left',
  'brake-right',
  'accelerator',
  'clutch',
  'look',
  'look-x',
  'look-y',
  'gear',
  'gear-up',
  'gear-down',
  'flaps-up',
  'flaps-down',
  'trim-up',
  'trim-down',
  'engine',
  'parking-brake',
  'parking-brake-off',
  'throttle-up',
  'throttle-down',
  'yaw-left',
  'yaw-right',
  'view',
  'interact',
  'recover',
  'boost',
  'horn',
  'jump',
  'sprint',
  'cyclic',
];

/** One physical control on a device. */
export interface ControllerControl {
  /** Stable within its description: settings and bindings refer to it. */
  id: string;
  /** What the control is called on the device, for people ("Throttle lever", "Gear switch"). */
  label: string;
  type: ControllerControlType;
  /** HID usage of an axis or hat; a `hid-usage` layout numbers the axis from it. */
  usage?: ControllerHidUsage;
  /** Zero-based button index (HID button usage minus 1) of a button or switch. */
  button?: number;
  /** Where an axis rests when nobody touches it. */
  rest?: 'center' | 'min' | 'max';
  /** What it is for; drives the recommended mapping. */
  role?: ControllerRole;
  /**
   * The raw value runs against the role's direction: a lever reading -1 at full power, or a
   * stick reading +1 when pushed forward.
   */
  invert?: boolean;
  /** For a switch: what each position means to a person ("Down" / "Up"). */
  positions?: { on: string; off: string };
}

/** Where a description's controls sit in the browser's axes and buttons on some platforms. */
export interface ControllerLayout {
  /** The browser engine and operating system this layout holds for; omit a field to match any. */
  when?: {
    engine?: 'chromium' | 'gecko' | 'webkit';
    os?: 'windows' | 'mac' | 'linux' | 'android' | 'ios' | 'chromeos';
  };
  /**
   * `hid-usage`: axes are numbered by HID usage (x 0, y 1, z 2, rx 3, ry 4, rz 5, slider 6,
   * dial 7, wheel 8, hat 9), as Chromium does on Windows. `explicit`: only `axes` places them.
   */
  numbering: 'hid-usage' | 'explicit';
  /** Control id to zero-based axis index; overrides `numbering` for those controls. */
  axes?: Record<string, number>;
  /** Control id to zero-based button index; overrides the control's own `button`. */
  buttons?: Record<string, number>;
  /** How many axes and buttons the browser reports: part of the device's thumbprint. */
  axisCount?: number;
  buttonCount?: number;
  /** ISO date this layout was checked on real hardware; absent while it is inferred from specs. */
  verified?: string;
}

/** One way to recognize the device from what the browser reports. */
export interface ControllerMatch {
  /** USB vendor id, four lower-case hex digits. */
  vendor?: string;
  /** USB product id, four lower-case hex digits. */
  product?: string;
  /** Text the browser's name for the device contains (case-insensitive). */
  name?: string;
  /** The browser lays it out as the standard gamepad. */
  mapping?: 'standard';
}

/** A device the engine knows: its controls, where the browser puts them and what each is for. */
export interface ControllerDescriptor {
  format: 'molen/controller@1';
  id: string;
  name: string;
  maker?: string;
  kind: ControllerKind;
  match: ControllerMatch[];
  controls: ControllerControl[];
  layouts: ControllerLayout[];
  /**
   * `verified`: names and roles were checked on the real device. `unverified`: written from
   * public specifications; a player confirms each control before the mapping applies.
   */
  status: 'verified' | 'unverified';
  /** `roles` (default) maps controls by role; `defaults` keeps the engine's default mapping. */
  recommended?: 'roles' | 'defaults';
  sources?: string[];
  notes?: string;
}

const HID_USAGES = ['x', 'y', 'z', 'rx', 'ry', 'rz', 'slider', 'dial', 'wheel', 'hat'] as const;
const CONTROL_TYPES = [
  'stick',
  'axis',
  'lever',
  'pedal',
  'trigger',
  'wheel',
  'hat',
  'button',
  'switch',
] as const;
const KINDS = [
  'gamepad',
  'flight-gamepad',
  'stick',
  'yoke',
  'throttle',
  'hotas',
  'pedals',
  'wheel',
  'panel',
  'other',
] as const;

const hex4 = z
  .string()
  .regex(/^[0-9a-f]{4}$/)
  .describe('Four lower-case hexadecimal digits.');
const controlId = z
  .string()
  .regex(/^[a-z0-9][a-z0-9-]*$/)
  .describe('Lower-case letters, digits and hyphens.');

/** Schema of one physical control. */
export const controllerControlSchema: z.ZodType<ControllerControl> = z.strictObject({
  id: controlId,
  label: z.string().min(1).describe('What the control is called on the device.'),
  type: z.enum(CONTROL_TYPES).describe('Physical form; axis-like types read an axis.'),
  usage: z
    .enum(HID_USAGES)
    .describe('HID usage of an axis or hat; a hid-usage layout numbers the axis from it.')
    .optional(),
  button: z
    .int()
    .nonnegative()
    .describe('Zero-based button index (HID button usage minus 1).')
    .optional(),
  rest: z
    .enum(['center', 'min', 'max'])
    .describe('Where an axis rests when nobody touches it.')
    .optional(),
  role: z
    .enum(CONTROLLER_ROLES)
    .describe('What the control is for; drives the recommended mapping.')
    .optional(),
  invert: z
    .boolean()
    .describe("The raw value runs against the role's direction (a lever reading -1 at full).")
    .optional(),
  positions: z
    .strictObject({ on: z.string().min(1), off: z.string().min(1) })
    .describe("A switch's positions: pressed (on) and released (off).")
    .optional(),
});

/** Schema of one platform layout. */
export const controllerLayoutSchema: z.ZodType<ControllerLayout> = z.strictObject({
  when: z
    .strictObject({
      engine: z.enum(['chromium', 'gecko', 'webkit']).optional(),
      os: z.enum(['windows', 'mac', 'linux', 'android', 'ios', 'chromeos']).optional(),
    })
    .describe('Browser engine and operating system; omit a field to match any.')
    .optional(),
  numbering: z
    .enum(['hid-usage', 'explicit'])
    .describe('hid-usage numbers axes by HID usage (Chromium on Windows); explicit uses `axes`.'),
  axes: z
    .record(controlId, z.int().nonnegative())
    .describe('Control id to zero-based axis index.')
    .optional(),
  buttons: z
    .record(controlId, z.int().nonnegative())
    .describe('Control id to zero-based button index.')
    .optional(),
  axisCount: z.int().nonnegative().describe('Axes the browser reports.').optional(),
  buttonCount: z.int().nonnegative().describe('Buttons the browser reports.').optional(),
  verified: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .describe('ISO date this layout was checked on real hardware.')
    .optional(),
});

const matchSchema = z.strictObject({
  vendor: hex4.describe('USB vendor id.').optional(),
  product: hex4.describe('USB product id.').optional(),
  name: z
    .string()
    .min(1)
    .describe("Text the browser's device name contains (case-insensitive).")
    .optional(),
  mapping: z
    .literal('standard')
    .describe('The browser lays it out as the standard gamepad.')
    .optional(),
});

/** Schema of a controller description. */
export const controllerDescriptorSchema: z.ZodType<ControllerDescriptor> = z.strictObject({
  format: z.literal('molen/controller@1'),
  id: controlId.describe('Database id, e.g. "honeycomb-bravo".'),
  name: z.string().min(1).describe('Product name for people.'),
  maker: z.string().min(1).optional(),
  kind: z.enum(KINDS),
  match: z.array(matchSchema).min(1).describe('Any one of these recognizes the device.'),
  controls: z.array(controllerControlSchema),
  layouts: z.array(controllerLayoutSchema),
  status: z
    .enum(['verified', 'unverified'])
    .describe('verified: names and roles checked on the device; unverified: from public specs.'),
  recommended: z
    .enum(['roles', 'defaults'])
    .describe("roles (default) maps controls by role; defaults keeps the engine's mapping.")
    .optional(),
  sources: z.array(z.string().min(1)).describe('Where the facts came from.').optional(),
  notes: z.string().optional(),
});

const AXIS_TYPES = new Set<ControllerControlType>([
  'stick',
  'axis',
  'lever',
  'pedal',
  'trigger',
  'wheel',
  'hat',
]);

/** Whether a control of this type reads an axis (else a button). */
export function controllerControlReadsAxis(type: ControllerControlType): boolean {
  return AXIS_TYPES.has(type);
}

/** Cross-field checks a description needs beyond its shape. */
export function controllerDescriptorIssues(
  descriptor: Pick<ControllerDescriptor, 'controls' | 'layouts'>,
  base = '',
): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const ids = new Set<string>();
  descriptor.controls.forEach((control, index) => {
    const at = `${base}/controls/${index}`;
    if (ids.has(control.id))
      issues.push({
        path: `${at}/id`,
        code: 'duplicate_id',
        message: `Duplicate control id "${control.id}".`,
      });
    ids.add(control.id);
    const axis = controllerControlReadsAxis(control.type);
    if (axis && control.button !== undefined)
      issues.push({
        path: `${at}/button`,
        code: 'axis_with_button',
        message: `A ${control.type} reads an axis; it takes a usage, not a button.`,
      });
    if (!axis && control.usage !== undefined)
      issues.push({
        path: `${at}/usage`,
        code: 'button_with_usage',
        message: `A ${control.type} reads a button; it takes a button index, not a usage.`,
      });
    if (control.type === 'hat' && control.usage !== undefined && control.usage !== 'hat')
      issues.push({
        path: `${at}/usage`,
        code: 'hat_usage',
        message: 'A hat reads the hat usage.',
      });
    if (control.positions !== undefined && control.type !== 'switch')
      issues.push({
        path: `${at}/positions`,
        code: 'positions_need_switch',
        message: 'Only a switch has positions.',
      });
  });
  descriptor.layouts.forEach((layout, index) => {
    const at = `${base}/layouts/${index}`;
    for (const [field, map] of [
      ['axes', layout.axes],
      ['buttons', layout.buttons],
    ] as const)
      for (const id of Object.keys(map ?? {}))
        if (!ids.has(id))
          issues.push({
            path: `${at}/${field}/${id}`,
            code: 'unknown_control',
            message: `Layout places unknown control "${id}".`,
          });
    for (const control of descriptor.controls) {
      const reads = controllerControlReadsAxis(control.type);
      const placed = reads
        ? layout.axes?.[control.id] !== undefined ||
          (layout.numbering === 'hid-usage' && control.usage !== undefined)
        : layout.buttons?.[control.id] !== undefined || control.button !== undefined;
      if (!placed)
        issues.push({
          path: `${at}`,
          code: 'unplaced_control',
          message: `Layout gives no ${reads ? 'axis' : 'button'} for control "${control.id}".`,
          hint: reads
            ? 'Give the control a usage (hid-usage numbering) or list it under axes.'
            : 'Give the control a button index or list it under buttons.',
        });
    }
  });
  return issues;
}

// --- Saved settings -------------------------------------------------------------------------

/** One controller binding in saved settings, by control rather than by axis number. */
export interface InputControlBinding {
  /**
   * A control id from the device's description, or a raw `axis:<n>` / `button:<n>` for a
   * device the engine does not know.
   */
  control: string;
  /** The action row it drives (`pitch`, `nav-gear`, a host's own action). */
  action: string;
  /**
   * Which part of the control drives the action: a hat's direction, or one half of an axis used
   * as a button.
   */
  direction?: 'up' | 'right' | 'down' | 'left' | 'negative' | 'positive';
  /** Reverse the control's travel for this action. */
  invert?: boolean;
  /** Rescaled dead zone in [0, 1). */
  deadZone?: number;
  /** Response exponent > 0 (1 is linear). */
  curve?: number;
  /** Press threshold for an analog button or an axis half used as a button. */
  threshold?: number;
}

/** A player's calibration of one axis: raw endpoints and centre. */
export interface InputControlCalibration {
  min?: number;
  center?: number;
  max?: number;
}

/** What a player told the engine about one device. */
export interface InputDeviceSettings {
  /** The device's name when it was last seen, for listing it while unplugged. */
  name?: string;
  /** The description id it was recognized as. */
  descriptor?: string;
  /** false: keep the engine's default mapping instead of the recommended one. */
  recommended?: boolean;
  /** Controls found by guided setup on this browser; replaces any database description. */
  custom?: {
    kind?: ControllerKind;
    controls: ControllerControl[];
    layout: ControllerLayout;
  };
  /** Per-control calibration, by control id. */
  calibration?: Record<string, InputControlCalibration>;
}

/** What a player changed in one mode (walk, drive, pilot, camera or a host's own). */
export interface InputModeSettings {
  /** Keys per action name, replacing that action's default keys; [] leaves it without keys. */
  keys?: Record<string, string[]>;
  /** The complete bindings of each device in this mode, by device key, replacing the defaults. */
  devices?: Record<string, InputControlBinding[]>;
  /** An expert's complete raw profile for this mode; when present everything above is ignored. */
  raw?: InputProfile;
}

/** How the keyboard works, across every mode. */
export interface InputKeyboardSettings {
  /**
   * Progressive keys (default true). Movement keys push to the stop and spring back; with Caps
   * Lock on, or Shift held where a mode leaves Shift free (in an aircraft), a held movement key
   * moves its stick, wheel, pedals or walk gradually instead, which stays where the key lets go,
   * and a tap eases it back to centre. false: Caps Lock and Shift change nothing.
   */
  progressive?: boolean;
}

/** A player's saved controls: hosts store this document and pass it back. */
export interface InputSettings {
  format: 'molen/input-settings@1';
  devices?: Record<string, InputDeviceSettings>;
  modes?: Record<string, InputModeSettings>;
  keyboard?: InputKeyboardSettings;
}

const bindingSchema: z.ZodType<InputControlBinding> = z.strictObject({
  control: z
    .string()
    .regex(/^(?:[a-z0-9][a-z0-9-]*|axis:\d+|button:\d+)$/)
    .describe('Control id from the description, or raw axis:<n> / button:<n>.'),
  action: z.string().min(1).describe('Action row id or action name.'),
  direction: z
    .enum(['up', 'right', 'down', 'left', 'negative', 'positive'])
    .describe("A hat's direction, or the half of an axis used as a button.")
    .optional(),
  invert: z.boolean().optional(),
  deadZone: z.number().min(0).lt(1).optional(),
  curve: z.number().positive().optional(),
  threshold: z.number().positive().max(1).optional(),
});

const calibrationSchema: z.ZodType<InputControlCalibration> = z.strictObject({
  min: z.number().optional(),
  center: z.number().optional(),
  max: z.number().optional(),
});

const deviceSettingsSchema: z.ZodType<InputDeviceSettings> = z.strictObject({
  name: z.string().optional(),
  descriptor: z.string().optional(),
  recommended: z.boolean().optional(),
  custom: z
    .strictObject({
      kind: z.enum(KINDS).optional(),
      controls: z.array(controllerControlSchema),
      layout: controllerLayoutSchema,
    })
    .optional(),
  calibration: z.record(z.string().min(1), calibrationSchema).optional(),
});

const modeSettingsSchema: z.ZodType<InputModeSettings> = z.strictObject({
  keys: z
    .record(z.string().min(1), z.array(z.string().min(1)))
    .describe("Key codes per action name, replacing that action's defaults.")
    .optional(),
  devices: z
    .record(z.string().min(1), z.array(bindingSchema))
    .describe('Complete bindings per device key.')
    .optional(),
  raw: inputProfileSchema.optional(),
});

/** Schema of saved input settings. */
export const inputSettingsSchema: z.ZodType<InputSettings> = z.strictObject({
  format: z.literal('molen/input-settings@1'),
  devices: z.record(z.string().min(1), deviceSettingsSchema).optional(),
  modes: z.record(z.string().min(1), modeSettingsSchema).optional(),
  keyboard: z
    .strictObject({
      progressive: z
        .boolean()
        .describe(
          'Progressive movement keys (default true): with Caps Lock on, or Shift held in an aircraft, held keys move the stick gradually and it stays; a tap centres it.',
        )
        .optional(),
    })
    .optional(),
});

/** Cross-field checks: calibration order, custom descriptions and raw profiles. */
export function inputSettingsIssues(settings: InputSettings): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  for (const [key, device] of Object.entries(settings.devices ?? {})) {
    if (device.custom)
      issues.push(
        ...controllerDescriptorIssues(
          { controls: device.custom.controls, layouts: [device.custom.layout] },
          `/devices/${key}/custom`,
        ).map((issue) => ({ ...issue, path: issue.path.replace('/layouts/0', '/layout') })),
      );
    for (const [id, calibration] of Object.entries(device.calibration ?? {})) {
      const min = calibration.min ?? -1;
      const max = calibration.max ?? 1;
      const center = calibration.center;
      if (!(min < max) || (center !== undefined && !(min < center && center < max)))
        issues.push({
          path: `/devices/${key}/calibration/${id}`,
          code: 'invalid_axis_calibration',
          message: 'Calibration requires min < center < max.',
        });
    }
  }
  for (const [mode, settingsForMode] of Object.entries(settings.modes ?? {}))
    if (settingsForMode.raw)
      for (const issue of inputProfileIssues(settingsForMode.raw))
        issues.push({
          path: `/modes/${mode}/raw/axes/${issue.axis}`,
          code: 'invalid_axis_calibration',
          message: issue.message,
        });
  return issues;
}

const CONTROLLER_EXAMPLE = {
  format: 'molen/controller@1',
  id: 'example-throttle',
  name: 'Example throttle quadrant',
  kind: 'throttle',
  match: [{ vendor: '1234', product: 'abcd' }],
  controls: [
    { id: 'lever-1', label: 'Throttle', type: 'lever', usage: 'x', rest: 'min', role: 'power' },
    {
      id: 'lever-2',
      label: 'Propeller',
      type: 'lever',
      usage: 'y',
      rest: 'min',
      role: 'propeller',
    },
    {
      id: 'gear',
      label: 'Gear lever',
      type: 'switch',
      button: 30,
      role: 'gear-down',
      positions: { on: 'Down', off: 'Up' },
    },
  ],
  layouts: [{ when: { engine: 'chromium', os: 'windows' }, numbering: 'hid-usage' }],
  status: 'unverified',
  sources: ['https://example.com/manual.pdf'],
} satisfies ControllerDescriptor;

const SETTINGS_EXAMPLE = {
  format: 'molen/input-settings@1',
  devices: {
    'usb-1234-abcd': {
      name: 'Example throttle quadrant',
      descriptor: 'example-throttle',
    },
  },
  modes: {
    pilot: {
      keys: { 'nav-gear': ['KeyG', 'KeyU'] },
      devices: {
        'usb-1234-abcd': [
          { control: 'lever-1', action: 'nav-power' },
          { control: 'lever-2', action: 'nav-propeller' },
        ],
      },
    },
  },
} satisfies InputSettings;

registerSchema('controller', controllerDescriptorSchema, {
  id: 'molen/controller@1',
  title: 'Controller description',
  description:
    "A game controller the engine recognizes: how to match it from what the browser reports (USB vendor and product ids, name, mapping), its physical controls with their names and roles, and where each sits in the browser's axes and buttons per browser engine and operating system. Roles give a recommended mapping, so a throttle quadrant's levers drive power, propeller and mixture without the player learning axis numbers.",
  examples: [CONTROLLER_EXAMPLE as unknown as JsonValue],
  docsRef: 'guide/controllers.md',
  validate: (data) => controllerDescriptorIssues(data as ControllerDescriptor),
});

registerSchema('input-settings', inputSettingsSchema, {
  id: 'molen/input-settings@1',
  title: 'Input settings',
  description:
    "A player's saved controls, owned and stored by the host: keys per action, each device's bindings per mode by control rather than axis number, calibration, and devices described by guided setup. Only what the player changed is kept; everything else follows the engine's defaults and each recognized device's recommended mapping.",
  examples: [SETTINGS_EXAMPLE as unknown as JsonValue],
  docsRef: 'guide/controllers.md',
  validate: (data) => inputSettingsIssues(data as InputSettings),
});
