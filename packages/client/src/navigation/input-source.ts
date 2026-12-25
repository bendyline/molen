// One per-frame navigation input from every device: keyboard, gamepad and software controls
// through an InputMap (named actions), plus pointer gestures from a NavigationPointer. Controllers
// consume the resulting plain `NavigationInput`, so hosts, tests and agents can also synthesize it.

import { AIRCRAFT_LIGHT_ACTUATORS, type InputProfile } from '@bendyline/molen-schema';
import { type InputGamepad, InputMap, resolveAction } from '../input';
import {
  type NavigationGestures,
  NavigationPointer,
  type NavigationPointerOptions,
  type NavigationPointerSurface,
} from './pointer';
import {
  type ProgressiveAxis,
  type ProgressiveAxisKeys,
  type ProgressiveKeyState,
  ProgressiveKeys,
  type ProgressiveKeysTuning,
} from './progressive-keys';

/** Named actions the navigation profiles bind; software controls drive the same names. */
export const NAVIGATION_ACTIONS: {
  readonly forward: 'nav-forward';
  readonly back: 'nav-back';
  readonly left: 'nav-left';
  readonly right: 'nav-right';
  readonly up: 'nav-up';
  readonly down: 'nav-down';
  readonly ascend: 'nav-ascend';
  readonly descend: 'nav-descend';
  readonly lookLeft: 'nav-look-left';
  readonly lookRight: 'nav-look-right';
  readonly lookUp: 'nav-look-up';
  readonly lookDown: 'nav-look-down';
  readonly sprint: 'nav-sprint';
  readonly jump: 'nav-jump';
  readonly interact: 'nav-interact';
  readonly view: 'nav-view';
  readonly boost: 'nav-boost';
  readonly autopilot: 'nav-autopilot';
  readonly throttleUp: 'nav-throttle-up';
  readonly throttleDown: 'nav-throttle-down';
  readonly power: 'nav-power';
  readonly yawLeft: 'nav-yaw-left';
  readonly yawRight: 'nav-yaw-right';
  readonly leanLeft: 'nav-lean-left';
  readonly leanRight: 'nav-lean-right';
  readonly digIn: 'nav-dig-in';
  readonly skid: 'nav-skid';
  readonly engine: 'nav-engine';
  readonly gear: 'nav-gear';
  readonly flaps: 'nav-flaps';
  readonly vector: 'nav-vector';
  readonly cyclic: 'nav-cyclic';
  readonly recover: 'nav-recover';
  readonly uncouple: 'nav-uncouple';
  readonly handling: 'nav-handling';
  readonly horn: 'nav-horn';
  readonly propeller: 'nav-propeller';
  readonly mixture: 'nav-mixture';
  readonly flapLever: 'nav-flap-lever';
  readonly vectorLever: 'nav-vector-lever';
  readonly trim: 'nav-trim';
  readonly trimUp: 'nav-trim-up';
  readonly trimDown: 'nav-trim-down';
  readonly gearDown: 'nav-gear-down';
  readonly gearUp: 'nav-gear-up';
  readonly engineOn: 'nav-engine-on';
  readonly engineOff: 'nav-engine-off';
  readonly parkingBrakeOn: 'nav-parking-brake-on';
  readonly parkingBrakeOff: 'nav-parking-brake-off';
  readonly flapsExtend: 'nav-flaps-extend';
  readonly flapsRetract: 'nav-flaps-retract';
  readonly brakePedal: 'nav-brake-pedal';
  readonly zoomIn: 'nav-zoom-in';
  readonly zoomOut: 'nav-zoom-out';
} = {
  forward: 'nav-forward',
  back: 'nav-back',
  left: 'nav-left',
  right: 'nav-right',
  up: 'nav-up',
  down: 'nav-down',
  ascend: 'nav-ascend',
  descend: 'nav-descend',
  lookLeft: 'nav-look-left',
  lookRight: 'nav-look-right',
  lookUp: 'nav-look-up',
  lookDown: 'nav-look-down',
  sprint: 'nav-sprint',
  jump: 'nav-jump',
  interact: 'nav-interact',
  view: 'nav-view',
  boost: 'nav-boost',
  autopilot: 'nav-autopilot',
  throttleUp: 'nav-throttle-up',
  throttleDown: 'nav-throttle-down',
  power: 'nav-power',
  yawLeft: 'nav-yaw-left',
  yawRight: 'nav-yaw-right',
  leanLeft: 'nav-lean-left',
  leanRight: 'nav-lean-right',
  digIn: 'nav-dig-in',
  skid: 'nav-skid',
  engine: 'nav-engine',
  gear: 'nav-gear',
  flaps: 'nav-flaps',
  vector: 'nav-vector',
  cyclic: 'nav-cyclic',
  recover: 'nav-recover',
  uncouple: 'nav-uncouple',
  handling: 'nav-handling',
  horn: 'nav-horn',
  propeller: 'nav-propeller',
  mixture: 'nav-mixture',
  flapLever: 'nav-flap-lever',
  vectorLever: 'nav-vector-lever',
  trim: 'nav-trim',
  trimUp: 'nav-trim-up',
  trimDown: 'nav-trim-down',
  gearDown: 'nav-gear-down',
  gearUp: 'nav-gear-up',
  engineOn: 'nav-engine-on',
  engineOff: 'nav-engine-off',
  parkingBrakeOn: 'nav-parking-brake-on',
  parkingBrakeOff: 'nav-parking-brake-off',
  flapsExtend: 'nav-flaps-extend',
  flapsRetract: 'nav-flaps-retract',
  brakePedal: 'nav-brake-pedal',
  zoomIn: 'nav-zoom-in',
  zoomOut: 'nav-zoom-out',
};

/** How fast a held zoom key zooms: e-folds per second (three times as large each second). */
const ZOOM_KEY_RATE = Math.log(3);
/** The view zoom keys of the drive and pilot profiles: = zooms in, − out. */
const ZOOM_BINDINGS: Readonly<Record<string, string>> = {
  Equal: NAVIGATION_ACTIONS.zoomIn,
  Minus: NAVIGATION_ACTIONS.zoomOut,
};

/** How many engines get levers of their own (`nav-power-1` … `nav-power-4`). */
export const NAVIGATION_ENGINE_LEVERS = 4;

/**
 * The action of one engine's own lever, by engine position from 1 (the aircraft's engines in
 * spec order): `nav-power-2` is the second engine's throttle. Engines without a lever of their
 * own follow the common one (`nav-power`, `nav-propeller`, `nav-mixture`).
 */
export function navigationEngineAction(
  lever: 'power' | 'propeller' | 'mixture',
  engine: number,
): string {
  return `nav-${lever}-${engine}`;
}

/** The navigation modes with a default input profile. */
export type NavigationProfileName = 'orbit' | 'fly' | 'walk' | 'drive' | 'pilot';
const ACTUATOR_KEYS: Readonly<Record<string, string>> = {
  KeyB: 'speedBrake',
  KeyH: 'tailHook',
  KeyO: 'canopy',
  KeyK: 'wipers',
  KeyL: 'headlights',
  Digit1: 'doorFrontLeft',
  Digit2: 'doorFrontRight',
  Digit3: 'doorRearLeft',
  Digit4: 'doorRearRight',
  Digit5: 'hood',
  Digit6: 'trunk',
};
const ACTUATOR_BINDINGS: Readonly<Record<string, string>> = Object.fromEntries(
  Object.entries(ACTUATOR_KEYS).map(([key, name]) => [key, `nav-actuator-${name}`]),
);
/**
 * Every mechanism with a `nav-actuator-<name>` action: the keyed ones above, and an aircraft's
 * light switches, which only the landing lights have a key for (L, in the pilot profile) and the
 * rest wait on the controls screen for a key or button the player chooses.
 */
const ACTUATOR_ACTIONS: readonly string[] = [
  ...new Set([...Object.values(ACTUATOR_KEYS), ...Object.values(AIRCRAFT_LIGHT_ACTUATORS)]),
];

const A = NAVIGATION_ACTIONS;
const MOVE_KEYS: Record<string, string> = {
  KeyW: A.forward,
  ArrowUp: A.forward,
  KeyS: A.back,
  ArrowDown: A.back,
  KeyA: A.left,
  ArrowLeft: A.left,
  KeyD: A.right,
  ArrowRight: A.right,
  ShiftLeft: A.sprint,
  ShiftRight: A.sprint,
};
// Left stick moves, right stick looks. Axes 0 and 1 are the main stick on any controller, a
// flight stick included. Axes 2 and 3 are the right stick only on a standard-layout gamepad:
// elsewhere they are a twist, a throttle slider or a trigger, which can rest at a stop and would
// turn the view without a hand on the controller.
const STANDARD_LAYOUT = { mapping: 'standard' } as const;
const STICKS: NonNullable<InputProfile['axes']> = [
  { axis: 0, action: A.left, mode: 'negative' },
  { axis: 0, action: A.right, mode: 'positive' },
  { axis: 1, action: A.forward, mode: 'negative' },
  { axis: 1, action: A.back, mode: 'positive' },
  { axis: 2, action: A.lookLeft, mode: 'negative', device: STANDARD_LAYOUT },
  { axis: 2, action: A.lookRight, mode: 'positive', device: STANDARD_LAYOUT },
  { axis: 3, action: A.lookUp, mode: 'negative', device: STANDARD_LAYOUT },
  { axis: 3, action: A.lookDown, mode: 'positive', device: STANDARD_LAYOUT },
];

/**
 * Default key/gamepad bindings per navigation mode. Orbit and fly use Q/E for down/up (orbit
 * zooms along the view with them) and Z/C, or a gamepad's triggers, to sink and climb straight
 * down and up (`NavigationInput.ascend`), as Z/C lower and raise power when flying. Walk and
 * drive use R to interact (board or leave a vehicle), Space to jump or brake, Shift to sprint
 * or pull the handbrake, and V to switch the vehicle view; on foot Q/E step sideways as A/D do
 * (and F interacts too), and in a vehicle Q/E lean the rider of a cycle, Backspace recovers a
 * stopped vehicle, C uncouples a train's cars and G switches how a car handles; on skis or a
 * snowboard C digs in to speed up, Z skids to slow down and Q/E turn hard. H (or a
 * gamepad's B) sounds the horn while held. Pilot flies an aircraft: W/S (or ↑/↓) pitch the nose
 * down/up, A/D (or ←/→) bank, Q/E work the rudder or pedals, Z/C (or numpad −/+, Page Down/Up) lower and raise
 * throttle or collective, and Ctrl stays free for browser shortcuts such as Ctrl+W and for a
 * host's own chords. In a vehicle or an aircraft − and = zoom the view out and in while held
 * (`NavigationInput.zoom`, which the wheel adds to; see view-zoom.ts). I toggles the engine, G
 * the gear, F the flaps, L the landing and taxi lights, M a helicopter's cyclic between assisted and direct, Backspace recovers after an
 * impact, Space brakes, V switches the view and R leaves. In a car L is the headlights. The
 * other light switches have actions (`nav-actuator-navLights`, ...) but no default key. T
 * toggles travel boost in walk, drive and pilot, and X the autopilot on foot and in an aircraft
 * (`NavigationInput.autopilot`: the host walks or flies for the player). Hosts may replace
 * any profile through `InputMap.defineProfile`.
 */
export function navigationInputProfiles(): Record<NavigationProfileName, InputProfile> {
  const aerial: InputProfile = {
    bindings: {
      ...MOVE_KEYS,
      KeyE: A.up,
      PageUp: A.up,
      KeyQ: A.down,
      PageDown: A.down,
      KeyC: A.ascend,
      KeyZ: A.descend,
    },
    axes: STICKS,
    buttons: [
      { button: 5, action: A.up },
      { button: 4, action: A.down },
      { button: 7, action: A.ascend },
      { button: 6, action: A.descend },
      { button: 10, action: A.sprint },
    ],
  };
  const ground: InputProfile = {
    bindings: {
      ...MOVE_KEYS,
      Space: A.jump,
      KeyR: A.interact,
      KeyF: A.interact,
      KeyV: A.view,
      KeyT: A.boost,
    },
    axes: STICKS,
    buttons: [
      { button: 0, action: A.jump },
      { button: 2, action: A.interact },
      { button: 3, action: A.view },
      { button: 10, action: A.sprint },
    ],
  };
  const pilot: InputProfile = {
    bindings: {
      ...ACTUATOR_BINDINGS,
      // An aircraft's L is its landing lights (the taxi lights follow them), not headlights.
      KeyL: `nav-actuator-${AIRCRAFT_LIGHT_ACTUATORS.landing}`,
      KeyW: A.forward,
      ArrowUp: A.forward,
      KeyS: A.back,
      ArrowDown: A.back,
      KeyA: A.left,
      ArrowLeft: A.left,
      KeyD: A.right,
      ArrowRight: A.right,
      KeyQ: A.yawLeft,
      KeyE: A.yawRight,
      ...ZOOM_BINDINGS,
      KeyC: A.throttleUp,
      NumpadAdd: A.throttleUp,
      PageUp: A.throttleUp,
      KeyZ: A.throttleDown,
      NumpadSubtract: A.throttleDown,
      PageDown: A.throttleDown,
      Space: A.jump,
      KeyR: A.interact,
      KeyV: A.view,
      KeyT: A.boost,
      KeyX: A.autopilot,
      KeyI: A.engine,
      KeyG: A.gear,
      KeyF: A.flaps,
      KeyJ: A.vector,
      KeyM: A.cyclic,
      Backspace: A.recover,
    },
    axes: STICKS,
    buttons: [
      { button: 7, action: A.throttleUp },
      { button: 6, action: A.throttleDown },
      { button: 4, action: A.yawLeft },
      { button: 5, action: A.yawRight },
      { button: 0, action: A.jump },
      { button: 2, action: A.interact },
      { button: 3, action: A.view },
      { button: 1, action: A.engine },
    ],
  };
  return {
    orbit: aerial,
    fly: aerial,
    walk: {
      ...ground,
      bindings: { ...ground.bindings, KeyQ: A.left, KeyE: A.right, KeyX: A.autopilot },
    },
    drive: {
      ...ground,
      bindings: {
        ...ground.bindings,
        ...ACTUATOR_BINDINGS,
        ...ZOOM_BINDINGS,
        KeyQ: A.leanLeft,
        KeyE: A.leanRight,
        Backspace: A.recover,
        // One key for two hosts' uses: a train's cars let go, and a skier digs their poles in.
        KeyC: A.uncouple,
        KeyZ: A.skid,
        KeyG: A.handling,
        // No road vehicle has a tail hook; H is the horn, as in most driving games.
        KeyH: A.horn,
      },
      buttons: [...(ground.buttons ?? []), { button: 1, action: A.horn }],
    },
    pilot,
  };
}

const FORWARD_KEYS: ProgressiveAxisKeys = { negative: A.back, positive: A.forward };
const RIGHT_KEYS: ProgressiveAxisKeys = { negative: A.left, positive: A.right };

/**
 * The axes progressive keys work in each profile: on foot the walk stick (W/S and A/D, with Q/E
 * stepping sideways as A/D do), in a vehicle the wheel or handlebars and the gas and brake (W/S)
 * and a rider's lean (Q/E), in an aircraft the stick (W/S pitch, A/D roll) and the rudder pedals
 * (Q/E). The free and orbit cameras have none.
 */
export const PROGRESSIVE_KEY_AXES: Readonly<
  Record<NavigationProfileName, Readonly<Partial<Record<ProgressiveAxis, ProgressiveAxisKeys>>>>
> = {
  orbit: {},
  fly: {},
  walk: { forward: FORWARD_KEYS, right: RIGHT_KEYS },
  drive: {
    forward: FORWARD_KEYS,
    right: RIGHT_KEYS,
    lean: { negative: A.leanLeft, positive: A.leanRight },
  },
  pilot: {
    forward: FORWARD_KEYS,
    right: RIGHT_KEYS,
    yaw: { negative: A.yawLeft, positive: A.yawRight },
  },
};

/**
 * Held with a movement key, these make the press progressive in a profile that binds them to
 * nothing: Shift in an aircraft, not on foot (where it runs) or in a vehicle (the handbrake).
 */
export const PROGRESSIVE_MODIFIER_KEYS: readonly string[] = ['ShiftLeft', 'ShiftRight'];

/** Flight controls beyond pitch (`-move.forward`) and roll (`move.right`), in the pilot profile. */
export interface PilotInput {
  /** Absolute throttle/collective, 0..1, only while a mapped hardware axis is connected. */
  power?: number;
  /** Held throttle or collective change, -1..1 (more power positive). */
  throttle: number;
  /** Held rudder or pedals, -1..1 (right positive). */
  yaw: number;
  /** Presses since the previous frame (edge-triggered). */
  engine: number;
  gear: number;
  flaps: number;
  /** Powered-lift lever advances through 0, 25, 50, 75, 100 percent on each press. */
  vector?: number;
  /** Helicopter cyclic toggles between assisted and direct (full authority). */
  cyclic?: number;
  recover: number;
  /**
   * Absolute propeller and mixture levers, 0..1, each present only while a mapped hardware
   * control is connected (like `power`).
   */
  propeller?: number;
  mixture?: number;
  /** Flap lever, 0 (up) to 1 (full), present while a mapped lever is connected. */
  flapLever?: number;
  /** Nozzle or nacelle lever, 0 (forward) to 1 (vertical), present while mapped. */
  vectorLever?: number;
  /**
   * One engine's own levers, by engine position (index 0 is the first engine in the aircraft's
   * spec); an entry exists while any of its levers is mapped. Engines without one follow the
   * common levers.
   */
  engines?: Array<{ power?: number; propeller?: number; mixture?: number } | undefined>;
  /**
   * A trim wheel's position, -1..1 (nose up positive), present while mapped. The flight model
   * trims at a rate, so hosts turn the wheel's movement into trim.
   */
  trim?: number;
  /** Held trim, -1..1 (nose up positive), present while a trim key or button is held. */
  trimRate?: number;
  /** Where a switch put the gear since the previous frame (the latest move wins). */
  gearCommand?: 'up' | 'down';
  /** Where a switch put the engines since the previous frame. */
  engineCommand?: 'on' | 'off';
  /** Where a switch put the parking brake since the previous frame. */
  parkingBrakeCommand?: 'on' | 'off';
  /** Flap settings stepped since the previous frame: positive extends, negative retracts. */
  flapSteps?: number;
}

/** Everything a navigation controller reads in one frame. */
export interface NavigationInput {
  /** Repair presses in the drive profile (Backspace); the host requires a stopped vehicle. */
  recover?: number;
  /** Presses of the rail uncoupling key in the drive profile (C); only trains have a use for it. */
  uncouple?: number;
  /**
   * Presses of the handling key in the drive profile (G): each switches a car to the next of
   * `sport`, `assisted` and `direct` (`VehicleInputData.controlMode`). Other vehicles have none.
   */
  handling?: number;
  /**
   * Held rider lean in the drive profile (Q/E), -1..1 (right positive), present while held.
   * It is for ridden machines (a cycle, a board); hosts ignore it in a car. On skis or a
   * snowboard it is a hard turn (`VehicleInputData.pivot`).
   */
  lean?: number;
  /**
   * true while a skier or boarder digs in to speed up in the drive profile (C held, which a press
   * of also counts in `uncouple`; or `nav-dig-in`). See `VehicleInputData.dig`.
   */
  dig?: boolean;
  /**
   * How far a skier or boarder throws them across the way to slow down in the drive profile (Z),
   * 0..1, present while held. See `VehicleInputData.skid`.
   */
  skid?: number;
  /** Edge-triggered model mechanism toggles; unsupported mechanisms are ignored by hosts. */
  actuators?: Record<string, number>;
  /**
   * How hard the brake pedal is pressed in the drive profile, 0..1, present while a mapped
   * pedal is connected; hosts brake when it is pressed as they do for `jump`.
   */
  brakePedal?: number;
  /** true while the horn is held in the drive profile (H, gamepad B). Sound only. */
  horn?: boolean;
  /** Movement intent, each -1..1 (forward, right, up). */
  move: { forward: number; right: number; up: number };
  /**
   * Held straight-up movement, -1..1 (up positive), present while held: C/Z and a gamepad's
   * triggers in the `orbit` and `fly` profiles. Orbit raises and lowers the camera over the same
   * ground, keeping its heading and tilt (where `move.up` zooms along the view); the free camera
   * climbs and sinks as with `move.up`.
   */
  ascend?: number;
  /** Look delta in CSS-pixel equivalents (pointer drag plus scaled gamepad stick). */
  look: [number, number];
  /** Pan delta in CSS pixels (secondary-button, shift or two-finger drag). */
  pan: [number, number];
  /** Log-scale zoom (wheel, pinch and held zoom keys); positive zooms in. */
  zoom: number;
  /** Two-finger twist in radians, clockwise positive. */
  twist: number;
  sprint: boolean;
  /** Held jump / brake. */
  jump: boolean;
  /** Presses of interact since the previous frame (edge-triggered). */
  interact: number;
  /** Presses of the view toggle since the previous frame (edge-triggered). */
  view: number;
  /** Presses of the 4× travel boost toggle (T), edge-triggered. */
  boost?: number;
  /**
   * Presses of the autopilot toggle (X, in the `walk` and `pilot` profiles), edge-triggered. What
   * an autopilot does is the host's: the Earth view walks the footways or holds an airplane's
   * heading and height.
   */
  autopilot?: number;
  /** Clicks/taps in element-relative CSS pixels. */
  taps: Array<{ x: number; y: number }>;
  /** Flight controls, present while the `pilot` profile is active. */
  pilot?: PilotInput;
  /**
   * Where progressive keys hold their axes, present while a progressive press is moving one or
   * has left one off centre (see `NavigationInputSourceOptions.progressiveKeys`). The values are
   * already in `move`, `lean` and `pilot.yaw`; this says which came from progressive presses,
   * for a host that shows the stick or wheel they move.
   */
  progressive?: ProgressiveKeyState;
}

/** An input with no intent; controllers treat it as "hold still". */
export function idleNavigationInput(): NavigationInput {
  return {
    move: { forward: 0, right: 0, up: 0 },
    look: [0, 0],
    pan: [0, 0],
    zoom: 0,
    twist: 0,
    sprint: false,
    jump: false,
    interact: 0,
    view: 0,
    taps: [],
  };
}

/** Structural event target for keyboard and focus events (a canvas, a document, a fake). */
export interface NavigationKeyTarget {
  addEventListener(type: string, listener: (event: unknown) => void): void;
  removeEventListener(type: string, listener: (event: unknown) => void): void;
}

export interface NavigationInputSourceOptions extends NavigationPointerOptions {
  /** Element receiving pointer gestures, usually the canvas. */
  element: NavigationPointerSurface;
  /**
   * Keyboard/focus event target. Defaults to `element`, which then needs to be focusable
   * (`tabindex="0"` on a canvas); presses focus it automatically.
   */
  keyTarget?: NavigationKeyTarget;
  /** Starting profile (default `'orbit'`). */
  profile?: NavigationProfileName;
  /** Gamepad look speed, CSS-pixel equivalents per second at full deflection (default 900). */
  gamepadLookSpeed?: number;
  /** Gamepad source; injectable for tests. */
  getGamepads?: () => readonly (InputGamepad | null)[];
  /**
   * Progressive keys (default true). Movement keys (W A S D, the arrows, Q/E) push to the stop
   * and spring back. With Shift held where the profile leaves Shift free (in an aircraft, unless
   * the bindings change), a press moves its stick, wheel, pedals or walk gradually instead, which
   * stays where the key lets go, and such a tap eases it back to centre. False turns that off:
   * Shift changes nothing. See `PROGRESSIVE_KEY_AXES`, `PROGRESSIVE_MODIFIER_KEYS` and
   * `setProgressiveKeys`.
   */
  progressiveKeys?: boolean;
  /** Rates and the tap length of progressive keys. */
  progressiveTuning?: ProgressiveKeysTuning;
}

/**
 * Combines an InputMap (keys, gamepad, software controls) with pointer gestures into one
 * `NavigationInput` per frame. Switch profiles with `setProfile(mode)` when navigation changes.
 */
export class NavigationInputSource {
  readonly map: InputMap;
  readonly pointer: NavigationPointer;
  private interactPresses = 0;
  private viewPresses = 0;
  private boostPresses = 0;
  private autopilotPresses = 0;
  private uncouplePresses = 0;
  private handlingPresses = 0;
  private actuatorPresses: Record<string, number> = {};
  private profile: NavigationProfileName;
  private readonly pilotPresses = {
    engine: 0,
    gear: 0,
    flaps: 0,
    vector: 0,
    cyclic: 0,
    recover: 0,
  };
  /** Switch positions and flap steps since the last read (edge-triggered, latest wins). */
  private commands: {
    gear?: 'up' | 'down';
    engine?: 'on' | 'off';
    parkingBrake?: 'on' | 'off';
    flapSteps: number;
  } = { flapSteps: 0 };
  private readonly lookSpeed: number;
  private readonly unsubscribe: Array<() => void>;
  private readonly keyAxes: ProgressiveKeys;
  private progressiveOn: boolean;
  /** The `PROGRESSIVE_MODIFIER_KEYS` the active profile binds to nothing. */
  private modifierKeys: readonly string[] = [];

  constructor(options: NavigationInputSourceOptions) {
    const profiles = navigationInputProfiles();
    this.map = new InputMap({
      ...profiles.orbit,
      profiles,
      profile: options.profile ?? 'orbit',
      target: options.keyTarget ?? (options.element as unknown as NavigationKeyTarget),
      ...(options.getGamepads !== undefined ? { getGamepads: options.getGamepads } : {}),
    });
    this.pointer = new NavigationPointer(options.element, options);
    this.lookSpeed = options.gamepadLookSpeed ?? 900;
    this.profile = options.profile ?? 'orbit';
    this.progressiveOn = options.progressiveKeys !== false;
    this.keyAxes = new ProgressiveKeys(options.progressiveTuning);
    this.configureKeyAxes();
    this.readModifierKeys();
    this.unsubscribe = [
      this.map.onKey((event) => {
        if (this.progressiveOn) this.keyAxes.key(event, event.down && this.progressivePress());
      }),
      this.map.onProfilesChanged(() => this.readModifierKeys()),
      ...ACTUATOR_ACTIONS.map((name) =>
        this.map.onPress(`nav-actuator-${name}`, () => {
          this.actuatorPresses[name] = (this.actuatorPresses[name] ?? 0) + 1;
        }),
      ),
      ...(['engine', 'gear', 'flaps', 'vector', 'cyclic', 'recover'] as const).map((name) =>
        this.map.onPress(A[name], () => {
          this.pilotPresses[name]++;
        }),
      ),
      ...(
        [
          [A.gearDown, 'gear', 'down'],
          [A.gearUp, 'gear', 'up'],
          [A.engineOn, 'engine', 'on'],
          [A.engineOff, 'engine', 'off'],
          [A.parkingBrakeOn, 'parkingBrake', 'on'],
          [A.parkingBrakeOff, 'parkingBrake', 'off'],
        ] as const
      ).map(([action, field, position]) =>
        this.map.onPress(action, () => {
          (this.commands as Record<string, unknown>)[field] = position;
        }),
      ),
      this.map.onPress(A.flapsExtend, () => {
        this.commands.flapSteps++;
      }),
      this.map.onPress(A.flapsRetract, () => {
        this.commands.flapSteps--;
      }),
      this.map.onPress(A.interact, () => {
        this.interactPresses++;
      }),
      this.map.onPress(A.view, () => {
        this.viewPresses++;
      }),
      this.map.onPress(A.boost, () => {
        this.boostPresses++;
      }),
      this.map.onPress(A.autopilot, () => {
        this.autopilotPresses++;
      }),
      this.map.onPress(A.uncouple, () => {
        this.uncouplePresses++;
      }),
      this.map.onPress(A.handling, () => {
        this.handlingPresses++;
      }),
      this.map.onReset(() => {
        this.keyAxes.reset();
        this.pointer.reset();
        this.interactPresses = 0;
        this.viewPresses = 0;
        this.boostPresses = 0;
        this.autopilotPresses = 0;
        this.uncouplePresses = 0;
        this.handlingPresses = 0;
        this.actuatorPresses = {};
        this.pilotPresses.engine = 0;
        this.pilotPresses.gear = 0;
        this.pilotPresses.flaps = 0;
        this.pilotPresses.vector = 0;
        this.pilotPresses.cyclic = 0;
        this.pilotPresses.recover = 0;
        this.commands = { flapSteps: 0 };
      }),
    ];
    this.pointer.setPointerLock(this.profile === 'walk');
    // A focused canvas does not receive the window's blur when the user changes apps.
    const document = options.element.ownerDocument;
    const reset = (): void => this.map.reset();
    document?.defaultView?.addEventListener('blur', reset);
    document?.addEventListener?.('visibilitychange', reset);
    document?.addEventListener?.('pointerlockchange', reset);
    this.unsubscribe.push(() => {
      document?.defaultView?.removeEventListener('blur', reset);
      document?.removeEventListener?.('visibilitychange', reset);
      document?.removeEventListener?.('pointerlockchange', reset);
    });
  }

  setProfile(profile: NavigationProfileName): void {
    const changed = profile !== this.profile;
    this.profile = profile;
    this.map.setProfile(profile);
    if (changed) this.configureKeyAxes();
    this.pointer.setPointerLock(profile === 'walk');
  }

  /** Whether progressive keys are on (see `NavigationInputSourceOptions.progressiveKeys`). */
  get progressiveKeys(): boolean {
    return this.progressiveOn;
  }

  /** Turn progressive keys on or off; either way every axis the keys hold returns to centre. */
  setProgressiveKeys(enabled: boolean): void {
    if (enabled === this.progressiveOn) return;
    this.progressiveOn = enabled;
    this.configureKeyAxes();
  }

  private configureKeyAxes(): void {
    this.keyAxes.configure(this.progressiveOn ? PROGRESSIVE_KEY_AXES[this.profile] : {});
  }

  private readModifierKeys(): void {
    const { bindings } = this.map.getProfile();
    this.modifierKeys = PROGRESSIVE_MODIFIER_KEYS.filter(
      (code) => resolveAction(bindings, code) === undefined,
    );
  }

  /** Whether a key going down now is progressive: a modifier the profile leaves free is held. */
  private progressivePress(): boolean {
    return this.modifierKeys.some((code) => this.map.isKeyDown(code));
  }

  /**
   * Centre every axis progressive keys hold, as a hand let go of the stick. The source does this
   * itself when the autopilot or recover key is pressed.
   */
  centreKeys(): void {
    this.keyAxes.centre();
  }

  /** Poll devices and drain this frame's gestures and presses. `dt` is in seconds. */
  read(dt: number): NavigationInput {
    this.map.update();
    // The autopilot takes the controls, and a recovered vehicle starts again: the keys let go.
    if (this.autopilotPresses > 0 || this.pilotPresses.recover > 0) this.keyAxes.centre();
    const v = (action: string): number => this.map.value(action);
    const gestures: NavigationGestures = this.pointer.consume();
    const stickX = v(A.lookRight) - v(A.lookLeft);
    const stickY = v(A.lookDown) - v(A.lookUp);
    const keyed = this.keyAxes.step(dt, { device: (action) => this.map.deviceValue(action) });
    const keys = this.keyAxes.active ? this.keyAxes.state() : undefined;
    const lean = this.profile === 'drive' ? (keyed.lean ?? v(A.leanRight) - v(A.leanLeft)) : 0;
    const riding = this.profile === 'drive';
    const dig = riding && (v(A.digIn) !== 0 || v(A.uncouple) !== 0);
    const skid = riding ? Math.min(1, v(A.skid)) : 0;
    const ascend = v(A.ascend) - v(A.descend);
    const input: NavigationInput = {
      move: {
        forward: keyed.forward ?? v(A.forward) - v(A.back),
        right: keyed.right ?? v(A.right) - v(A.left),
        up: v(A.up) - v(A.down),
      },
      ...(ascend !== 0 ? { ascend } : {}),
      look: [
        gestures.look[0] + stickX * this.lookSpeed * dt,
        gestures.look[1] + stickY * this.lookSpeed * dt,
      ],
      pan: gestures.pan,
      zoom: gestures.zoom + (v(A.zoomIn) - v(A.zoomOut)) * ZOOM_KEY_RATE * dt,
      twist: gestures.twist,
      sprint: v(A.sprint) !== 0,
      jump: v(A.jump) !== 0,
      interact: this.interactPresses,
      view: this.viewPresses,
      ...(this.boostPresses > 0 ? { boost: this.boostPresses } : {}),
      ...(this.autopilotPresses > 0 ? { autopilot: this.autopilotPresses } : {}),
      taps: gestures.taps,
      ...(Object.keys(this.actuatorPresses).length
        ? { actuators: { ...this.actuatorPresses } }
        : {}),
      ...(this.profile === 'drive' && this.pilotPresses.recover > 0
        ? { recover: this.pilotPresses.recover }
        : {}),
      ...(this.profile === 'drive' && this.uncouplePresses > 0
        ? { uncouple: this.uncouplePresses }
        : {}),
      ...(this.profile === 'drive' && this.handlingPresses > 0
        ? { handling: this.handlingPresses }
        : {}),
      ...(lean !== 0 ? { lean } : {}),
      ...(dig ? { dig } : {}),
      ...(skid > 0 ? { skid } : {}),
      ...(this.profile === 'drive' && v(A.horn) !== 0 ? { horn: true } : {}),
      ...(this.profile === 'drive' && this.map.hasAxis(A.brakePedal)
        ? { brakePedal: v(A.brakePedal) }
        : {}),
      ...(this.profile === 'pilot' ? { pilot: this.readPilot(v, keyed.yaw) } : {}),
      ...(keys !== undefined ? { progressive: keys } : {}),
    };
    this.interactPresses = 0;
    this.viewPresses = 0;
    this.boostPresses = 0;
    this.autopilotPresses = 0;
    this.uncouplePresses = 0;
    this.handlingPresses = 0;
    this.pilotPresses.engine = 0;
    this.pilotPresses.gear = 0;
    this.pilotPresses.flaps = 0;
    this.pilotPresses.vector = 0;
    this.pilotPresses.cyclic = 0;
    this.pilotPresses.recover = 0;
    this.actuatorPresses = {};
    this.commands = { flapSteps: 0 };
    return input;
  }

  private readPilot(v: (action: string) => number, keyedYaw: number | undefined): PilotInput {
    const mapped = (action: string): number | undefined =>
      this.map.hasAxis(action) ? v(action) : undefined;
    const levers: Partial<
      Record<'propeller' | 'mixture' | 'flapLever' | 'vectorLever' | 'trim', number>
    > = {};
    for (const name of ['propeller', 'mixture', 'flapLever', 'vectorLever', 'trim'] as const) {
      const value = mapped(A[name]);
      if (value !== undefined) levers[name] = value;
    }
    const engines: NonNullable<PilotInput['engines']> = [];
    for (let engine = 1; engine <= NAVIGATION_ENGINE_LEVERS; engine++) {
      const entry: { power?: number; propeller?: number; mixture?: number } = {};
      for (const lever of ['power', 'propeller', 'mixture'] as const) {
        const value = mapped(navigationEngineAction(lever, engine));
        if (value !== undefined) entry[lever] = value;
      }
      if (Object.keys(entry).length) engines[engine - 1] = entry;
    }
    const trimRate = v(A.trimUp) - v(A.trimDown);
    const { gear, engine, parkingBrake, flapSteps } = this.commands;
    return {
      ...(this.map.hasAxis(A.power) ? { power: v(A.power) } : {}),
      throttle: v(A.throttleUp) - v(A.throttleDown),
      yaw: keyedYaw ?? v(A.yawRight) - v(A.yawLeft),
      ...this.pilotPresses,
      ...levers,
      ...(engines.length ? { engines } : {}),
      ...(trimRate !== 0 ? { trimRate } : {}),
      ...(gear ? { gearCommand: gear } : {}),
      ...(engine ? { engineCommand: engine } : {}),
      ...(parkingBrake ? { parkingBrakeCommand: parkingBrake } : {}),
      ...(flapSteps !== 0 ? { flapSteps } : {}),
    };
  }

  dispose(): void {
    for (const unsubscribe of this.unsubscribe) unsubscribe();
    this.pointer.dispose();
    this.map.dispose();
  }
}
