// The actions a player can bind, grouped per mode for a controls screen: what each row is
// called, what kind of input suits it, and which controller roles it takes in a recommended
// mapping. Hosts append their own groups.

import {
  AIRCRAFT_LIGHT_ACTUATORS,
  AIRCRAFT_LIGHT_GROUPS,
  AIRCRAFT_LIGHT_LABELS,
  type ControllerRole,
} from '@bendyline/molen-schema';
import {
  NAVIGATION_ACTIONS as A,
  NAVIGATION_ENGINE_LEVERS,
  navigationEngineAction,
  PROGRESSIVE_KEY_AXES,
} from '../navigation/input-source';

/**
 * How an action row is driven.
 * - `axis`: a signed control. Either two actions (`negative`, `positive`), each also bound to
 *   keys, or one signed `action` (a trim wheel).
 * - `lever`: an absolute 0..1 control (`action`): a throttle, a pedal.
 * - `button`: presses (`action`).
 * - `hold`: held while down (`action`).
 */
export type ControlActionKind = 'axis' | 'lever' | 'button' | 'hold';

/** One side of an axis row. */
export interface ControlActionSide {
  action: string;
  label: string;
  /** Controller roles that bind to this side alone (a "trim up" button). */
  roles?: readonly ControllerRole[];
}

/** One bindable row. */
export interface ControlAction {
  /** Unique within its mode: the action name, or a row name for a two-sided axis (`pitch`). */
  id: string;
  label: string;
  kind: ControlActionKind;
  /** The action of a lever, button or hold row, or of a one-action axis. */
  action?: string;
  negative?: ControlActionSide;
  positive?: ControlActionSide;
  /**
   * For a position (gear down): the action the other position of a latched switch drives, so
   * binding a switch here works both ways.
   */
  release?: string;
  /** Controller roles that bind to this row in a recommended mapping. */
  roles?: readonly ControllerRole[];
  /** Hidden until asked for (per-engine levers, rarely rebound mechanisms). */
  advanced?: boolean;
  /** Short help shown with the row. */
  hint?: string;
}

/** A labelled group of rows. */
export interface ControlGroup {
  id: string;
  label: string;
  actions: ControlAction[];
}

/** A mode a player sets up separately (on foot, driving, flying, camera). */
export interface ControlMode {
  id: string;
  label: string;
  /** The input profiles this mode's settings compile into. */
  profiles: readonly string[];
  groups: ControlGroup[];
}

/**
 * Whether progressive keys work in a mode: one of its profiles is a navigation profile with
 * progressive axes (on foot, driving, flying), so a screen offers the keyboard switch there.
 */
export function controlModeProgressive(mode: ControlMode): boolean {
  return mode.profiles.some(
    (profile) =>
      Object.hasOwn(PROGRESSIVE_KEY_AXES, profile) &&
      Object.keys(PROGRESSIVE_KEY_AXES[profile as keyof typeof PROGRESSIVE_KEY_AXES]).length > 0,
  );
}

/** Every mode and its rows. */
export interface ControlCatalog {
  modes: ControlMode[];
}

/** A host's own action: a row in the host's group, with default keys. */
export interface HostControlAction extends ControlAction {
  /** Default `KeyboardEvent.code`s, added where the mode leaves the key free. */
  keys?: readonly string[];
  /**
   * The default `keys` are this action's even where a mode binds them to an engine action, which
   * keeps its other keys (a host whose map key has always won over the helicopter cyclic's M).
   * The player can still give the key back on a controls screen.
   */
  takeKeys?: boolean;
}

/** A host's own group of actions, shown in the modes it names (or every mode). */
export interface HostControlGroup {
  id: string;
  label: string;
  modes: 'all' | readonly string[];
  actions: HostControlAction[];
}

export interface ControlCatalogOptions {
  /** Host groups, appended to the modes they name. */
  groups?: readonly HostControlGroup[];
  /** Leave out modes (for a host without driving, say). */
  modes?: readonly string[];
}

const side = (
  action: string,
  label: string,
  roles?: readonly ControllerRole[],
): ControlActionSide => (roles ? { action, label, roles } : { action, label });

const LOOK_X: ControlAction = {
  id: 'look-x',
  label: 'Look left / right',
  kind: 'axis',
  negative: side(A.lookLeft, 'Look left'),
  positive: side(A.lookRight, 'Look right'),
  roles: ['look-x', 'look'],
};
const LOOK_Y: ControlAction = {
  id: 'look-y',
  label: 'Look up / down',
  kind: 'axis',
  negative: side(A.lookUp, 'Look up'),
  positive: side(A.lookDown, 'Look down'),
  roles: ['look-y', 'look'],
};

/** The lens zoom of a vehicle's or an aircraft's view (−/= and the wheel). */
const ZOOM: ControlAction = {
  id: 'zoom',
  label: 'Zoom out / in',
  kind: 'axis',
  negative: side(A.zoomOut, 'Zoom out'),
  positive: side(A.zoomIn, 'Zoom in'),
};

const button = (
  action: string,
  label: string,
  roles?: readonly ControllerRole[],
  extra: Partial<ControlAction> = {},
): ControlAction => ({
  id: action,
  label,
  kind: 'button',
  action,
  ...(roles ? { roles } : {}),
  ...extra,
});
const hold = (
  action: string,
  label: string,
  roles?: readonly ControllerRole[],
  extra: Partial<ControlAction> = {},
): ControlAction => ({
  id: action,
  label,
  kind: 'hold',
  action,
  ...(roles ? { roles } : {}),
  ...extra,
});
const lever = (
  action: string,
  label: string,
  roles?: readonly ControllerRole[],
  extra: Partial<ControlAction> = {},
): ControlAction => ({
  id: action,
  label,
  kind: 'lever',
  action,
  ...(roles ? { roles } : {}),
  ...extra,
});

const ACTUATORS: ReadonlyArray<[name: string, label: string]> = [
  ['speedBrake', 'Speed brake'],
  ['tailHook', 'Tail hook'],
  ['canopy', 'Canopy'],
  ['wipers', 'Wipers'],
  ['headlights', 'Lights'],
  ['doorFrontLeft', 'Front left door'],
  ['doorFrontRight', 'Front right door'],
  ['doorRearLeft', 'Rear left door'],
  ['doorRearRight', 'Rear right door'],
  ['hood', 'Hood'],
  ['trunk', 'Trunk'],
];
const actuators = (names: readonly string[]): ControlAction[] =>
  ACTUATORS.filter(([name]) => names.includes(name)).map(([name, label]) =>
    button(`nav-actuator-${name}`, label, undefined, { advanced: true }),
  );

function walkMode(): ControlMode {
  return {
    id: 'walk',
    label: 'On foot',
    profiles: ['walk'],
    groups: [
      {
        id: 'move',
        label: 'Moving',
        actions: [
          {
            id: 'move',
            label: 'Forward / back',
            kind: 'axis',
            negative: side(A.forward, 'Forward'),
            positive: side(A.back, 'Back'),
            roles: ['pitch'],
          },
          {
            id: 'strafe',
            label: 'Left / right',
            kind: 'axis',
            negative: side(A.left, 'Left'),
            positive: side(A.right, 'Right'),
            roles: ['roll', 'steer'],
          },
          LOOK_X,
          LOOK_Y,
          hold(A.sprint, 'Run', ['sprint']),
          button(A.jump, 'Jump', ['jump']),
        ],
      },
      {
        id: 'actions',
        label: 'Actions',
        actions: [
          button(A.interact, 'Board, open or use', ['interact']),
          button(A.view, 'Change view', ['view']),
          button(A.boost, 'Travel boost', ['boost']),
          button(A.autopilot, 'Autopilot: walk the footways'),
        ],
      },
    ],
  };
}

function driveMode(): ControlMode {
  return {
    id: 'drive',
    label: 'Driving',
    profiles: ['drive'],
    groups: [
      {
        id: 'drive',
        label: 'Driving',
        actions: [
          {
            id: 'drive',
            label: 'Accelerate / reverse',
            kind: 'axis',
            negative: side(A.forward, 'Accelerate'),
            positive: side(A.back, 'Reverse'),
            roles: ['pitch'],
          },
          {
            id: 'steer',
            label: 'Steer',
            kind: 'axis',
            negative: side(A.left, 'Steer left'),
            positive: side(A.right, 'Steer right'),
            roles: ['steer', 'roll'],
          },
          lever(A.forward, 'Accelerator pedal', ['accelerator', 'power'], {
            id: 'accelerator',
            hint: 'A pedal or lever from rest to full.',
          }),
          hold(A.jump, 'Brake', ['jump']),
          lever(A.brakePedal, 'Brake pedal', ['brake', 'brake-left', 'brake-right'], {
            hint: 'How hard the brake is pressed.',
          }),
          hold(A.sprint, 'Handbrake', ['sprint', 'parking-brake']),
          {
            id: 'lean',
            label: 'Lean (bikes and boards)',
            kind: 'axis',
            negative: side(A.leanLeft, 'Lean left'),
            positive: side(A.leanRight, 'Lean right'),
            roles: ['yaw'],
          },
          hold(A.digIn, 'Dig in to speed up (skis, snowboard)'),
          hold(A.skid, 'Skid to slow down (skis, snowboard)'),
        ],
      },
      {
        id: 'vehicle',
        label: 'Vehicle',
        actions: [
          button(A.interact, 'Get in or out', ['interact']),
          button(A.view, 'Change view', ['view']),
          hold(A.horn, 'Horn', ['horn']),
          button(A.recover, 'Recover', ['recover']),
          button(A.uncouple, 'Uncouple rail cars'),
          button(A.handling, 'Switch handling (sport, assisted, direct)'),
          button(A.boost, 'Travel boost', ['boost']),
          LOOK_X,
          LOOK_Y,
          ZOOM,
          ...actuators([
            'headlights',
            'wipers',
            'doorFrontLeft',
            'doorFrontRight',
            'doorRearLeft',
            'doorRearRight',
            'hood',
            'trunk',
          ]),
        ],
      },
    ],
  };
}

function pilotMode(): ControlMode {
  const engines: ControlAction[] = [];
  for (let engine = 1; engine <= NAVIGATION_ENGINE_LEVERS; engine++)
    for (const [leverName, label] of [
      ['power', 'throttle'],
      ['propeller', 'propeller'],
      ['mixture', 'mixture'],
    ] as const)
      engines.push(
        lever(navigationEngineAction(leverName, engine), `Engine ${engine} ${label}`, undefined, {
          advanced: true,
        }),
      );
  return {
    id: 'pilot',
    label: 'Flying',
    profiles: ['pilot'],
    groups: [
      {
        id: 'flight',
        label: 'Flight controls',
        actions: [
          {
            id: 'pitch',
            label: 'Pitch',
            kind: 'axis',
            negative: side(A.forward, 'Nose down'),
            positive: side(A.back, 'Nose up'),
            roles: ['pitch'],
          },
          {
            id: 'roll',
            label: 'Roll',
            kind: 'axis',
            negative: side(A.left, 'Bank left'),
            positive: side(A.right, 'Bank right'),
            roles: ['roll'],
          },
          {
            id: 'rudder',
            label: 'Rudder',
            kind: 'axis',
            negative: side(A.yawLeft, 'Left rudder', ['yaw-left']),
            positive: side(A.yawRight, 'Right rudder', ['yaw-right']),
            roles: ['yaw'],
          },
          {
            id: A.trim,
            label: 'Trim wheel',
            kind: 'axis',
            action: A.trim,
            roles: ['trim'],
            hint: 'Nose-up trim is positive.',
          },
          {
            id: 'trim-rate',
            label: 'Trim nose down / up',
            kind: 'axis',
            negative: side(A.trimDown, 'Trim nose down', ['trim-down']),
            positive: side(A.trimUp, 'Trim nose up', ['trim-up']),
          },
          hold(A.jump, 'Wheel brakes', ['brake', 'brake-left', 'brake-right', 'jump']),
        ],
      },
      {
        id: 'power',
        label: 'Power and engines',
        actions: [
          lever(A.power, 'Throttle or collective', ['power'], {
            hint: 'A lever from idle to full. While it is connected the throttle keys wait.',
          }),
          {
            id: 'throttle',
            label: 'Less / more power',
            kind: 'axis',
            negative: side(A.throttleDown, 'Less power', ['throttle-down']),
            positive: side(A.throttleUp, 'More power', ['throttle-up']),
          },
          lever(A.propeller, 'Propeller', ['propeller']),
          lever(A.mixture, 'Mixture', ['mixture']),
          button(A.engine, 'Engine on / off', ['engine']),
          button(A.engineOn, 'Engine on', undefined, { release: A.engineOff, advanced: true }),
          button(A.engineOff, 'Engine off', undefined, { release: A.engineOn, advanced: true }),
          lever(A.vectorLever, 'Nozzle or nacelle lever', ['vector']),
          button(A.vector, 'Nozzles or nacelles, next step'),
          ...engines,
        ],
      },
      {
        id: 'systems',
        label: 'Gear, flaps and brakes',
        actions: [
          button(A.gear, 'Landing gear up / down', ['gear']),
          button(A.gearDown, 'Gear down', ['gear-down'], { release: A.gearUp }),
          button(A.gearUp, 'Gear up', ['gear-up'], { release: A.gearDown }),
          button(A.flaps, 'Flaps, next setting'),
          button(A.flapsExtend, 'Flaps down one step', ['flaps-down']),
          button(A.flapsRetract, 'Flaps up one step', ['flaps-up']),
          lever(A.flapLever, 'Flap lever', ['flaps']),
          button(A.parkingBrakeOn, 'Parking brake on', ['parking-brake'], {
            release: A.parkingBrakeOff,
          }),
          button(A.parkingBrakeOff, 'Parking brake off', ['parking-brake-off'], {
            release: A.parkingBrakeOn,
            advanced: true,
          }),
          button(A.cyclic, 'Helicopter cyclic: assisted / direct', ['cyclic']),
          ...actuators(['speedBrake', 'tailHook', 'canopy', 'wipers']),
        ],
      },
      {
        id: 'lights',
        label: 'Lights',
        // The crew works them by flight phase; a switch the pilot uses stays as set until the
        // engine is shut down.
        actions: AIRCRAFT_LIGHT_GROUPS.map((group) =>
          button(
            `nav-actuator-${AIRCRAFT_LIGHT_ACTUATORS[group]}`,
            group === 'landing' ? 'Landing and taxi lights' : AIRCRAFT_LIGHT_LABELS[group],
            undefined,
            group === 'landing' ? {} : { advanced: true },
          ),
        ),
      },
      {
        id: 'view',
        label: 'View and aircraft',
        actions: [
          button(A.view, 'Change view', ['view']),
          LOOK_X,
          LOOK_Y,
          ZOOM,
          button(A.interact, 'Leave the aircraft', ['interact']),
          button(A.recover, 'Recover after a crash', ['recover']),
          button(A.boost, 'Travel boost', ['boost']),
          button(A.autopilot, 'Autopilot: hold heading and height'),
        ],
      },
    ],
  };
}

function cameraMode(): ControlMode {
  return {
    id: 'camera',
    label: 'Camera',
    profiles: ['fly', 'orbit'],
    groups: [
      {
        id: 'camera',
        label: 'Camera',
        actions: [
          {
            id: 'move',
            label: 'Forward / back',
            kind: 'axis',
            negative: side(A.forward, 'Forward'),
            positive: side(A.back, 'Back'),
            roles: ['pitch'],
          },
          {
            id: 'strafe',
            label: 'Left / right',
            kind: 'axis',
            negative: side(A.left, 'Left'),
            positive: side(A.right, 'Right'),
            roles: ['roll', 'steer'],
          },
          {
            id: 'vertical',
            label: 'Down / up',
            kind: 'axis',
            negative: side(A.down, 'Down'),
            positive: side(A.up, 'Up'),
            hint: 'The orbit camera zooms in and out along the view.',
          },
          {
            id: 'ascend',
            label: 'Straight down / up',
            kind: 'axis',
            negative: side(A.descend, 'Straight down'),
            positive: side(A.ascend, 'Straight up'),
            hint: 'The orbit camera sinks or rises over the same ground, keeping its view.',
          },
          LOOK_X,
          LOOK_Y,
          hold(A.sprint, 'Faster', ['sprint']),
        ],
      },
    ],
  };
}

/**
 * The engine's actions for the navigation profiles: On foot (`walk`), Driving (`drive`), Flying
 * (`pilot`) and Camera (`fly` and `orbit`), plus any host groups.
 */
export function navigationControlCatalog(options: ControlCatalogOptions = {}): ControlCatalog {
  const modes = [walkMode(), driveMode(), pilotMode(), cameraMode()].filter(
    (mode) => options.modes === undefined || options.modes.includes(mode.id),
  );
  for (const group of options.groups ?? []) {
    for (const action of group.actions)
      if (action.id.startsWith('nav-') || action.action?.startsWith('nav-'))
        throw new Error(`Host action "${action.id}" must not use the engine's nav- prefix.`);
    for (const mode of modes)
      if (group.modes === 'all' || group.modes.includes(mode.id))
        mode.groups.push({ id: group.id, label: group.label, actions: [...group.actions] });
  }
  return { modes };
}

/** The action names an action row drives, negative side first. */
export function controlActionNames(row: ControlAction): string[] {
  return [row.negative?.action, row.action, row.positive?.action].filter(
    (name): name is string => name !== undefined,
  );
}

/** Every row of a mode, in screen order. */
export function controlModeActions(mode: ControlMode): ControlAction[] {
  return mode.groups.flatMap((group) => group.actions);
}

/** Find a row by id, or the row driving an action name. */
export function findControlAction(mode: ControlMode, id: string): ControlAction | undefined {
  const rows = controlModeActions(mode);
  return (
    rows.find((row) => row.id === id) ?? rows.find((row) => controlActionNames(row).includes(id))
  );
}

/** Default keys host rows bring, per action name. */
export function hostControlKeys(mode: ControlMode): Map<string, readonly string[]> {
  const keys = new Map<string, readonly string[]>();
  for (const row of controlModeActions(mode)) {
    const host = row as HostControlAction;
    if (host.keys !== undefined && host.action !== undefined) keys.set(host.action, host.keys);
  }
  return keys;
}
