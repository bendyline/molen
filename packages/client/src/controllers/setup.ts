// Guided setup: ask the player to move each control in turn, find which axis or button it is,
// which way it runs and where it rests, and describe the device from what was found. The same
// steps confirm a description written from specifications.

import type {
  ControllerControl,
  ControllerControlType,
  ControllerKind,
  ControllerLayout,
  ControllerRole,
  InputControlCalibration,
} from '@bendyline/molen-schema';
import { controllerControlReadsAxis } from '@bendyline/molen-schema';
import type { InputGamepad } from '../input';
import { captureControlChange, snapshotGamepad } from './capture';
import type { ControlDeviceControl } from './compile';

/** What a step waits for. */
export type ControllerSetupExpect = 'centered' | 'lever' | 'hat' | 'button' | 'switch';

/** One thing guided setup asks the player to move. */
export interface ControllerSetupStep {
  /** The id the found control gets. */
  id: string;
  /** What the control is called. */
  label: string;
  /** Strings key of the instruction (`setup.prompt.<kind>`), with `{label}` to fill. */
  prompt: string;
  expect: ControllerSetupExpect;
  /** The control type the finding gets. */
  type: ControllerControlType;
  role?: ControllerRole;
  optional: boolean;
}

/** Where a step found its control and how it behaves. */
export interface ControllerSetupFinding {
  axis?: number;
  button?: number;
  rest?: 'center' | 'min' | 'max';
  invert?: boolean;
  /** Raw travel seen, for calibration. */
  min?: number;
  max?: number;
  restValue?: number;
  /** For a switch: the prompted position read pressed (`on`) or released (`off`). */
  pressed?: 'on' | 'off';
}

/** Progress through the current step. */
export interface ControllerSetupState {
  /** Index of the current step; `steps.length` once every step is answered. */
  step: number;
  /** waiting: nothing moved yet; moving: following a control; done: found it. */
  phase: 'waiting' | 'moving' | 'done';
  axis?: number;
  button?: number;
  value?: number;
  rest?: number;
  min?: number;
  max?: number;
}

/** What setup found, ready for `ControlsModel.setDeviceDescription` and calibration. */
export interface ControllerSetupResult {
  kind: ControllerKind;
  controls: ControllerControl[];
  layout: ControllerLayout;
  calibration: Record<string, InputControlCalibration>;
}

/** A running guided setup; feed it readings with `observe`. */
export interface ControllerSetup {
  readonly steps: readonly ControllerSetupStep[];
  readonly kind: ControllerKind;
  state(): ControllerSetupState;
  findings(): ReadonlyArray<ControllerSetupFinding | undefined>;
  /** Feed one reading (`now` in milliseconds); true when the state changed. */
  observe(pad: InputGamepad, now: number): boolean;
  /** Accept what is being followed now, or skip an optional step nothing moved for. */
  next(): void;
  skip(): void;
  back(): void;
  /** Start the current step over. */
  retry(): void;
  finished(): boolean;
  result(): ControllerSetupResult;
}

const step = (
  id: string,
  label: string,
  expect: ControllerSetupExpect,
  type: ControllerControlType,
  role: ControllerRole | undefined,
  optional: boolean,
): ControllerSetupStep => ({
  id,
  label,
  prompt: `setup.prompt.${role ?? expect}`,
  expect,
  type,
  ...(role ? { role } : {}),
  optional,
});

const STICK = [
  step('stick-x', 'Stick left / right', 'centered', 'stick', 'roll', false),
  step('stick-y', 'Stick forward / back', 'centered', 'stick', 'pitch', false),
];
const YOKE = [
  step('yoke-turn', 'Yoke turn', 'centered', 'stick', 'roll', false),
  step('yoke-push', 'Yoke push / pull', 'centered', 'stick', 'pitch', false),
];
const TWIST = step('rudder', 'Twist or rudder', 'centered', 'axis', 'yaw', true);
const LEVERS = (required: boolean) => [
  step('throttle', 'Throttle lever', 'lever', 'lever', 'power', !required),
  step('propeller', 'Propeller lever', 'lever', 'lever', 'propeller', true),
  step('mixture', 'Mixture lever', 'lever', 'lever', 'mixture', true),
  step('flaps', 'Flap lever', 'lever', 'lever', 'flaps', true),
];
const TRIM = step('trim', 'Trim wheel', 'centered', 'wheel', 'trim', true);
const HAT = step('hat', 'Hat switch', 'hat', 'hat', 'look', true);
const GEAR = step('gear', 'Gear lever', 'switch', 'switch', 'gear-down', true);

/** The steps guided setup asks for a kind of device it does not know. */
export function controllerSetupSteps(kind: ControllerKind): ControllerSetupStep[] {
  switch (kind) {
    case 'stick':
      return [...STICK, TWIST, step('throttle', 'Throttle', 'lever', 'lever', 'power', true), HAT];
    case 'hotas':
      return [...STICK, TWIST, ...LEVERS(true), HAT];
    case 'yoke':
      return [...YOKE, ...LEVERS(false), TRIM, HAT, GEAR];
    case 'throttle':
      return [...LEVERS(true), TRIM, GEAR];
    case 'pedals':
      return [
        step('rudder', 'Rudder pedals', 'centered', 'pedal', 'yaw', false),
        step('brake-left', 'Left toe brake', 'lever', 'pedal', 'brake-left', true),
        step('brake-right', 'Right toe brake', 'lever', 'pedal', 'brake-right', true),
      ];
    case 'wheel':
      return [
        step('wheel', 'Steering wheel', 'centered', 'wheel', 'steer', false),
        step('accelerator', 'Accelerator pedal', 'lever', 'pedal', 'accelerator', false),
        step('brake', 'Brake pedal', 'lever', 'pedal', 'brake', true),
        step('clutch', 'Clutch pedal', 'lever', 'pedal', 'clutch', true),
      ];
    default:
      return [...STICK, TWIST, ...LEVERS(false), TRIM, HAT, GEAR];
  }
}

const CENTERED_ROLES = new Set<ControllerRole>([
  'pitch',
  'roll',
  'yaw',
  'steer',
  'trim',
  'look-x',
  'look-y',
]);

/** Steps that check each control of a description, in its own words. */
export function confirmationSteps(
  controls: readonly ControlDeviceControl[],
): ControllerSetupStep[] {
  const steps: ControllerSetupStep[] = [];
  for (const control of controls) {
    if (control.raw) continue;
    const reads = controllerControlReadsAxis(control.type);
    const expect: ControllerSetupExpect =
      control.type === 'hat'
        ? 'hat'
        : control.type === 'switch'
          ? 'switch'
          : !reads
            ? 'button'
            : control.rest === 'center' ||
                (control.rest === undefined &&
                  (control.role === undefined || CENTERED_ROLES.has(control.role)))
              ? 'centered'
              : 'lever';
    const prompt =
      expect === 'button'
        ? 'setup.prompt.button'
        : expect === 'switch'
          ? control.role !== undefined && SWITCH_PROMPTS.has(control.role)
            ? `setup.prompt.${control.role}`
            : 'setup.prompt.switch'
          : `setup.prompt.${control.role ?? expect}`;
    steps.push({
      id: control.id,
      label: control.label,
      prompt,
      expect,
      type: control.type,
      ...(control.role ? { role: control.role } : {}),
      // Axes are what a mapping needs; buttons can be checked later by binding them.
      optional: expect === 'button' || expect === 'switch' || expect === 'hat',
    });
  }
  return steps;
}

const OPPOSITE: Partial<Record<ControllerRole, ControllerRole>> = {
  'gear-down': 'gear-up',
  'gear-up': 'gear-down',
  'parking-brake': 'parking-brake-off',
  'parking-brake-off': 'parking-brake',
};
const POSITIONS: Partial<Record<ControllerRole, [string, string]>> = {
  'gear-down': ['Down', 'Up'],
  'gear-up': ['Up', 'Down'],
  'parking-brake': ['Set', 'Released'],
  'parking-brake-off': ['Released', 'Set'],
};
/** Switch roles with a prompt naming the position to put the switch in. */
const SWITCH_PROMPTS = new Set<string>(Object.keys(POSITIONS));

export interface ControllerSetupOptions {
  kind: ControllerKind;
  /** Default `controllerSetupSteps(kind)`. */
  steps?: readonly ControllerSetupStep[];
  /**
   * A description being confirmed: its controls are kept, and controls a step did not find keep
   * their placement here.
   */
  base?: readonly ControlDeviceControl[];
  /** How long a lever must hold still at full before its step completes (default 600 ms). */
  holdMs?: number;
}

/** Start guided setup. */
export function createControllerSetup(options: ControllerSetupOptions): ControllerSetup {
  const steps = [...(options.steps ?? controllerSetupSteps(options.kind))];
  const holdMs = options.holdMs ?? 600;
  const findings: Array<ControllerSetupFinding | undefined> = steps.map(() => undefined);
  let index = 0;
  let phase: ControllerSetupState['phase'] = 'waiting';
  let baseline: InputGamepad | undefined;
  let lastPad: InputGamepad | undefined;
  /** A switch step: buttons that changed, the state they show, and when that last changed. */
  let flips: { changed: Set<number>; state: string; at: number } | undefined;
  let follow:
    | {
        axis?: number;
        button?: number;
        rest: number;
        min: number;
        max: number;
        value: number;
        first: number;
        farthest: number;
        steadySince: number;
      }
    | undefined;

  const begin = (): void => {
    phase = 'waiting';
    baseline = undefined;
    follow = undefined;
    flips = undefined;
  };
  const used = (): { axes: Set<number>; buttons: Set<number> } => {
    const axes = new Set<number>();
    const buttons = new Set<number>();
    findings.forEach((finding, i) => {
      if (i === index || finding === undefined) return;
      if (finding.axis !== undefined) axes.add(finding.axis);
      if (finding.button !== undefined) buttons.add(finding.button);
    });
    return { axes, buttons };
  };
  const settle = (finding: ControllerSetupFinding): void => {
    findings[index] = finding;
    phase = 'done';
  };
  const finishAxis = (): void => {
    const current = steps[index];
    if (!current || !follow || follow.axis === undefined) return;
    const { rest, min, max } = follow;
    const span = max - min;
    const calibrated = span < 1.9 && span > 0.2;
    if (current.expect === 'lever') {
      const full = follow.farthest;
      settle({
        axis: follow.axis,
        rest: rest > 0.5 ? 'max' : rest < -0.5 ? 'min' : 'center',
        ...(full < rest ? { invert: true } : {}),
        restValue: rest,
        ...(calibrated ? { min, max } : {}),
      });
    } else {
      settle({
        axis: follow.axis,
        rest: 'center',
        // Every prompt asks for the negative side first: left, forward, nose down, up.
        ...(follow.first > 0 ? { invert: true } : {}),
        restValue: rest,
        ...(calibrated ? { min, max } : {}),
      });
    }
  };
  /**
   * A lever may hold one of two buttons, and a player may move it away and back: follow every
   * button that changes and read where the lever settles.
   */
  const observeSwitch = (
    pad: InputGamepad,
    from: InputGamepad,
    ignore: ReadonlySet<number>,
    now: number,
  ): boolean => {
    const down = (reading: InputGamepad, index: number): boolean => {
      const button = reading.buttons[index];
      return button !== undefined && (button.pressed || button.value >= 0.5);
    };
    pad.buttons.forEach((_, index) => {
      if (ignore.has(index) || down(pad, index) === down(from, index)) return;
      flips ??= { changed: new Set(), state: '', at: now };
      flips.changed.add(index);
    });
    if (flips === undefined) return false;
    const changed = [...flips.changed];
    const state = changed.map((index) => (down(pad, index) ? 1 : 0)).join('');
    if (state !== flips.state) {
      flips.state = state;
      flips.at = now;
      phase = 'moving';
      return true;
    }
    if (now - flips.at < holdMs) return false;
    const pressed = changed.find((index) => down(pad, index) && !down(from, index));
    const released = changed.find((index) => !down(pad, index) && down(from, index));
    if (pressed !== undefined) settle({ button: pressed, pressed: 'on' });
    else if (released !== undefined) settle({ button: released, pressed: 'off' });
    else {
      // Moved and came back where it began: wait for it again.
      flips = undefined;
      phase = 'waiting';
    }
    return true;
  };
  const advance = (): void => {
    index = Math.min(steps.length, index + 1);
    begin();
  };

  const setup: ControllerSetup = {
    steps,
    kind: options.kind,
    state() {
      return {
        step: index,
        phase,
        ...(follow?.axis !== undefined ? { axis: follow.axis } : {}),
        ...(follow?.button !== undefined ? { button: follow.button } : {}),
        ...(follow
          ? { value: follow.value, rest: follow.rest, min: follow.min, max: follow.max }
          : {}),
      };
    },
    findings: () => findings,
    observe(pad, now) {
      lastPad = pad;
      const current = steps[index];
      if (!current) return false;
      if (baseline === undefined) {
        baseline = snapshotGamepad(pad);
        return false;
      }
      if (phase === 'done') return false;
      if (follow && follow.axis !== undefined) {
        const value = pad.axes[follow.axis];
        if (value === undefined || !Number.isFinite(value)) return false;
        const changed = value !== follow.value;
        follow.value = value;
        follow.min = Math.min(follow.min, value);
        follow.max = Math.max(follow.max, value);
        if (Math.abs(value - follow.rest) > Math.abs(follow.farthest - follow.rest)) {
          follow.farthest = value;
          follow.steadySince = now;
        } else if (Math.abs(value - follow.farthest) > 0.03) follow.steadySince = now;
        let finished = false;
        if (current.expect === 'centered') {
          const both = follow.max - follow.rest > 0.5 && follow.rest - follow.min > 0.5;
          finished = both && Math.abs(value - follow.rest) < 0.2;
        } else
          finished =
            Math.abs(follow.farthest - follow.rest) > 0.8 && now - follow.steadySince >= holdMs;
        if (finished) finishAxis();
        return changed || finished;
      }
      const { axes, buttons } = used();
      if (current.expect === 'switch') return observeSwitch(pad, baseline, buttons, now);
      const capture = captureControlChange(baseline, pad, { ignore: { axes, buttons } });
      if (capture === undefined) return false;
      if (current.expect === 'hat') {
        if (capture.type !== 'hat') return false;
        settle({ axis: capture.index });
        return true;
      }
      if (current.expect === 'button') {
        if (capture.type !== 'button' || capture.released) return false;
        settle({ button: capture.index });
        return true;
      }
      if (capture.type !== 'axis') return false;
      follow = {
        axis: capture.index,
        rest: capture.from,
        min: Math.min(capture.from, capture.to),
        max: Math.max(capture.from, capture.to),
        value: capture.to,
        first: Math.sign(capture.to - capture.from),
        farthest: capture.to,
        steadySince: now,
      };
      phase = 'moving';
      return true;
    },
    next() {
      const current = steps[index];
      if (!current) return;
      if (phase === 'moving') {
        if (current.expect === 'switch') {
          if (lastPad && baseline) observeSwitch(lastPad, baseline, used().buttons, Infinity);
        } else finishAxis();
        return;
      }
      if (phase === 'done' || current.optional) advance();
    },
    skip() {
      findings[index] = undefined;
      advance();
    },
    back() {
      if (index === 0) return;
      index -= 1;
      findings[index] = undefined;
      begin();
    },
    retry() {
      findings[index] = undefined;
      begin();
    },
    finished: () => index >= steps.length,
    result() {
      const controls: ControllerControl[] = [];
      const axes: Record<string, number> = {};
      const buttons: Record<string, number> = {};
      const calibration: Record<string, InputControlCalibration> = {};
      const found = new Map(steps.map((s, i) => [s.id, { step: s, finding: findings[i] }]));
      const base = options.base ?? [];
      const ids = new Set<string>();
      const add = (
        control: ControllerControl,
        placement: ControllerSetupFinding | undefined,
        fallback?: ControlDeviceControl,
      ): void => {
        ids.add(control.id);
        const axis = placement?.axis ?? fallback?.axis;
        const button = placement?.button ?? fallback?.button;
        if (axis !== undefined) axes[control.id] = axis;
        if (button !== undefined) buttons[control.id] = button;
        if (placement?.min !== undefined && placement.max !== undefined)
          calibration[control.id] = {
            min: placement.min,
            max: placement.max,
            ...(control.rest === 'center' && placement.restValue !== undefined
              ? { center: placement.restValue }
              : {}),
          };
        controls.push(control);
      };
      const describe = (
        s: ControllerSetupStep,
        finding: ControllerSetupFinding,
        from?: ControlDeviceControl,
      ): ControllerControl => {
        let role = s.role ?? from?.role;
        let positions = from?.positions;
        if (finding.pressed === 'off' && role !== undefined) {
          const flipped = OPPOSITE[role];
          if (flipped) role = flipped;
        }
        if (s.expect === 'switch' && role !== undefined && positions === undefined) {
          const named = POSITIONS[role];
          if (named) positions = { on: named[0], off: named[1] };
        } else if (finding.pressed === 'off' && positions)
          positions = { on: positions.off, off: positions.on };
        return {
          id: s.id,
          label: s.label,
          type: s.type,
          ...(finding.rest ? { rest: finding.rest } : from?.rest ? { rest: from.rest } : {}),
          ...(role ? { role } : {}),
          ...(finding.invert ? { invert: true } : {}),
          ...(positions ? { positions } : {}),
        };
      };
      for (const control of base) {
        if (control.raw) continue;
        const entry = found.get(control.id);
        const { axis: _a, button: _b, raw: _r, ...meta } = control;
        if (entry?.finding) add(describe(entry.step, entry.finding, control), entry.finding);
        else if (control.axis !== undefined || control.button !== undefined)
          add(meta, undefined, control);
      }
      steps.forEach((s, i) => {
        const finding = findings[i];
        if (finding && !ids.has(s.id)) add(describe(s, finding), finding);
      });
      return {
        kind: options.kind,
        controls,
        layout: {
          numbering: 'explicit',
          ...(Object.keys(axes).length ? { axes } : {}),
          ...(Object.keys(buttons).length ? { buttons } : {}),
          ...(lastPad
            ? { axisCount: lastPad.axes.length, buttonCount: lastPad.buttons.length }
            : {}),
        },
        calibration,
      };
    },
  };
  return setup;
}
