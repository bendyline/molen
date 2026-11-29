/**
 * Aircraft lights: the lamps a type carries (position lights, anti-collision beacons and strobes,
 * landing, taxi and logo lights, a cockpit flood), the switch groups they are wired to, and the
 * rules every host shares: which groups a crew would have on, when a flashing lamp is lit, and
 * from where a lamp can be seen.
 *
 * A type lists its lamps in `spec.visual.lights`, in model coordinates (+Z forward, +X left,
 * meters). A lamp's kind supplies its colour, the sector it is seen from, its flash pattern, its
 * switch group and the light it throws, so a type usually gives only an id, a kind and a
 * position (`resolveAircraftLight` fills in the rest). Each switch group the type uses is an
 * actuator named in `AIRCRAFT_LIGHT_ACTUATORS` and declared in `spec.actuators`, so cockpit
 * switches, keys, the controls screen and saved entities treat it like any other mechanism:
 * a group is on while its actuator stands past half travel (`aircraftLightGroupOn`).
 *
 * The sectors follow the certification rules for position and anti-collision lights (14 CFR
 * 23/25.1385–1401): the red light on the left wingtip is seen from dead ahead round to 110° on
 * the left, the green one the same on the right, the white tail light 70° either side of dead
 * astern; beacons and strobes flash 40 to 100 times a minute. Brightness is a relative scale for
 * drawing (`intensity`), not candela, except a lamp's `beam`, which is in the lamp field's units.
 *
 * Related: `aircraft.ts` (`AircraftVisualSpec.lights`), `components.ts` (validation), the client's
 * `aircraft-lights.ts` (the glows) and the Earth host's night lighting (the beams).
 */
import { z } from 'zod';
import type { ActuatorInputs, ActuatorPositions } from './actuators';
import type { JsonObject } from './json';

export const AIRCRAFT_LIGHT_KINDS = [
  'navLeft',
  'navRight',
  'navTail',
  'beacon',
  'strobe',
  'landing',
  'taxi',
  'turnoff',
  'logo',
  'formation',
  'cockpit',
] as const;
export type AircraftLightKind = (typeof AIRCRAFT_LIGHT_KINDS)[number];

/** Switch groups, in the order a cockpit's light panel lists them. */
export const AIRCRAFT_LIGHT_GROUPS = [
  'nav',
  'beacon',
  'strobe',
  'landing',
  'taxi',
  'logo',
  'cabin',
] as const;
export type AircraftLightGroup = (typeof AIRCRAFT_LIGHT_GROUPS)[number];

/** The actuator each switch group is, in `spec.actuators` and the aircraft's input and state. */
export const AIRCRAFT_LIGHT_ACTUATORS: Readonly<Record<AircraftLightGroup, string>> = {
  nav: 'navLights',
  beacon: 'beaconLights',
  strobe: 'strobeLights',
  landing: 'landingLights',
  taxi: 'taxiLights',
  logo: 'logoLights',
  cabin: 'cabinLights',
};

/** A switch group's name for a control row or a cockpit legend. */
export const AIRCRAFT_LIGHT_LABELS: Readonly<Record<AircraftLightGroup, string>> = {
  nav: 'Navigation lights',
  beacon: 'Beacon',
  strobe: 'Strobe lights',
  landing: 'Landing lights',
  taxi: 'Taxi lights',
  logo: 'Logo lights',
  cabin: 'Cabin lights',
};

/**
 * A lamp that flashes: `flashes` flashes of `on` seconds, `gap` seconds apart, starting `phase`
 * seconds into every `period`. A `sweep` rises and falls through its `on` time instead of
 * snapping on, as a rotating beacon's reflector does.
 */
export interface AircraftLightPattern extends JsonObject {
  period: number;
  on: number;
  flashes?: number;
  gap?: number;
  phase?: number;
  sweep?: boolean;
}

/**
 * The light a lamp throws on the world: a cone of `cone` degrees either side of its direction
 * (180 or more lights all round), `candela` on its axis as the renderer's lamp field takes it,
 * reaching `reach` meters, and no brighter than at `near` meters closer in.
 */
export interface AircraftLightBeam extends JsonObject {
  candela: number;
  reach: number;
  cone: number;
  near?: number;
}

export interface AircraftLightSpec extends JsonObject {
  /** Unique within the type. */
  id: string;
  kind: AircraftLightKind;
  /** Lens centre in model coordinates (+Z forward, +X left), meters. */
  position: [number, number, number];
  /** Where the lamp points, model axes; default from its kind and side. */
  direction?: [number, number, number];
  /** Switch group; default from its kind. */
  group?: AircraftLightGroup;
  /** sRGB `#rrggbb`; default from its kind. */
  color?: string;
  /** Glow brightness as a multiple of its kind's. */
  intensity?: number;
  /** Radius of the lamp's glare at night, meters; default from its kind. */
  radius?: number;
  /** Seen within this many degrees of `direction`. */
  halfAngle?: number;
  /**
   * Seen from these bearings, degrees from the nose toward the left wing (-180..360, `from` up
   * to `to`): position lights.
   */
  azimuth?: [number, number];
  /** Flash pattern; `false` for a steady lamp of a kind that flashes. */
  pattern?: AircraftLightPattern | false;
  /** Lit only while the landing gear is down (a lamp on a gear leg or door). */
  withGear?: boolean;
  /** Collision part (`spec.collisionParts` id) the lamp leaves with when that part breaks off. */
  part?: string;
  /** The light thrown on the world; `false` for none. Default from its kind. */
  beam?: AircraftLightBeam | false;
}

/** Window panes lit at night while the cabin lights are on. */
export interface AircraftCabinLightsSpec extends JsonObject {
  /** Model material names of the cabin window glass. */
  materials: string[];
  /** sRGB `#rrggbb`; omitted mixes warm and neutral whites. */
  color?: string;
  /** Share of panes lit, 0..1. Default 0.9. */
  occupancy?: number;
}

/** How a lamp's brightness falls off the axis: a beam fades gradually, a sector at its edge. */
export type AircraftLightFalloff = 'beam' | 'edge';

export interface ResolvedAircraftLightPattern {
  period: number;
  on: number;
  flashes: number;
  gap: number;
  phase: number;
  sweep: boolean;
}

export interface ResolvedAircraftLightBeam {
  candela: number;
  reach: number;
  /** Half-angle, degrees. */
  cone: number;
  near: number;
}

/** A lamp with every default filled in. */
export interface ResolvedAircraftLight {
  id: string;
  kind: AircraftLightKind;
  position: [number, number, number];
  /** Unit length. */
  direction: [number, number, number];
  group: AircraftLightGroup;
  actuator: string;
  color: string;
  intensity: number;
  radius: number;
  halfAngle: number;
  falloff: AircraftLightFalloff;
  /** Share of its brightness a beam lamp keeps seen from the side, its lit lens. */
  side: number;
  azimuth?: [number, number];
  pattern?: ResolvedAircraftLightPattern;
  withGear: boolean;
  part?: string;
  beam?: ResolvedAircraftLightBeam;
}

interface KindDefaults {
  group: AircraftLightGroup;
  color: string;
  intensity: number;
  radius: number;
  halfAngle: number;
  falloff: AircraftLightFalloff;
  side: number;
  azimuth?: [number, number];
  pattern?: ResolvedAircraftLightPattern;
  beam?: ResolvedAircraftLightBeam;
  /** Default direction; `outward` points away from the centreline on the lamp's side. */
  direction: [number, number, number] | 'outward' | 'turnoff';
}

const FLASH: ResolvedAircraftLightPattern = {
  period: 1.2,
  on: 0.13,
  flashes: 1,
  gap: 0,
  phase: 0,
  sweep: false,
};

/** Each kind's colour, sector, pattern, switch group and beam. */
export const AIRCRAFT_LIGHT_DEFAULTS: Readonly<Record<AircraftLightKind, Readonly<KindDefaults>>> =
  {
    navLeft: {
      group: 'nav',
      color: '#ff2412',
      intensity: 1,
      radius: 0.45,
      halfAngle: 180,
      falloff: 'edge',
      side: 0,
      azimuth: [0, 110],
      direction: [1, 0, 0],
    },
    navRight: {
      group: 'nav',
      color: '#1cff84',
      intensity: 1,
      radius: 0.45,
      halfAngle: 180,
      falloff: 'edge',
      side: 0,
      azimuth: [-110, 0],
      direction: [-1, 0, 0],
    },
    navTail: {
      group: 'nav',
      color: '#fff6e6',
      intensity: 0.8,
      radius: 0.4,
      halfAngle: 180,
      falloff: 'edge',
      side: 0,
      azimuth: [110, 250],
      direction: [0, 0, -1],
    },
    beacon: {
      group: 'beacon',
      color: '#ff1a08',
      intensity: 2.2,
      radius: 0.8,
      // Mounted on top (or under) the fuselage: seen from its own side and a little past level.
      halfAngle: 100,
      falloff: 'edge',
      side: 0,
      pattern: FLASH,
      beam: { candela: 6, reach: 9, cone: 180, near: 0.6 },
      direction: [0, 1, 0],
    },
    strobe: {
      group: 'strobe',
      color: '#f2f6ff',
      intensity: 5,
      radius: 1.6,
      halfAngle: 150,
      falloff: 'edge',
      side: 0,
      // A double flash about once a second, as most wingtip strobes give.
      pattern: { period: 1.05, on: 0.05, flashes: 2, gap: 0.1, phase: 0, sweep: false },
      beam: { candela: 30, reach: 11, cone: 180, near: 0.5 },
      direction: 'outward',
    },
    landing: {
      group: 'landing',
      color: '#fff3df',
      intensity: 6,
      radius: 1.1,
      halfAngle: 14,
      falloff: 'beam',
      side: 0.1,
      beam: { candela: 2600, reach: 420, cone: 13, near: 22 },
      direction: [0, -0.1, 1],
    },
    taxi: {
      group: 'taxi',
      color: '#fff6e8',
      intensity: 3,
      radius: 0.75,
      halfAngle: 30,
      falloff: 'beam',
      side: 0.1,
      beam: { candela: 420, reach: 150, cone: 28, near: 8 },
      direction: [0, -0.2, 1],
    },
    turnoff: {
      group: 'taxi',
      color: '#fff6e8',
      intensity: 2.5,
      radius: 0.6,
      halfAngle: 35,
      falloff: 'beam',
      side: 0.1,
      beam: { candela: 300, reach: 90, cone: 32, near: 6 },
      direction: 'turnoff',
    },
    logo: {
      group: 'logo',
      color: '#fff7ec',
      intensity: 0.5,
      radius: 0.3,
      halfAngle: 80,
      falloff: 'beam',
      side: 0.15,
      beam: { candela: 60, reach: 14, cone: 45, near: 1.5 },
      direction: [0, 1, 0],
    },
    formation: {
      group: 'nav',
      color: '#c4ffd6',
      intensity: 0.35,
      radius: 0.25,
      halfAngle: 120,
      falloff: 'edge',
      side: 0,
      direction: 'outward',
    },
    cockpit: {
      group: 'cabin',
      color: '#ffd7a2',
      // Lights the flight deck; the lamp itself is not seen.
      intensity: 0,
      radius: 0,
      halfAngle: 180,
      falloff: 'edge',
      side: 0,
      beam: { candela: 0.22, reach: 1.6, cone: 180, near: 0.3 },
      direction: [0, -1, 0],
    },
  };

function unit(v: readonly number[]): [number, number, number] {
  const length = Math.hypot(v[0] ?? 0, v[1] ?? 0, v[2] ?? 0);
  return length > 0
    ? [(v[0] ?? 0) / length, (v[1] ?? 0) / length, (v[2] ?? 0) / length]
    : [0, 0, 1];
}

/** A lamp's kind defaults applied to what the type gives. */
export function resolveAircraftLight(light: AircraftLightSpec): ResolvedAircraftLight {
  const kind = AIRCRAFT_LIGHT_DEFAULTS[light.kind];
  const side = Math.sign(light.position[0]);
  const direction =
    light.direction ??
    (kind.direction === 'outward'
      ? side === 0
        ? [0, 0, -1]
        : [side, 0, 0]
      : kind.direction === 'turnoff'
        ? [side * 0.57, -0.1, 0.82]
        : kind.direction);
  const group = light.group ?? kind.group;
  const pattern =
    light.pattern === false
      ? undefined
      : light.pattern === undefined
        ? kind.pattern
        : {
            period: light.pattern.period,
            on: light.pattern.on,
            flashes: light.pattern.flashes ?? 1,
            gap: light.pattern.gap ?? 0,
            phase: light.pattern.phase ?? 0,
            sweep: light.pattern.sweep ?? false,
          };
  const beam =
    light.beam === false
      ? undefined
      : light.beam === undefined
        ? kind.beam
        : {
            candela: light.beam.candela,
            reach: light.beam.reach,
            cone: light.beam.cone,
            near: light.beam.near ?? Math.min(light.beam.reach / 10, 20),
          };
  const azimuth = light.azimuth ?? kind.azimuth;
  return {
    id: light.id,
    kind: light.kind,
    position: [light.position[0], light.position[1], light.position[2]],
    direction: unit(direction),
    group,
    actuator: AIRCRAFT_LIGHT_ACTUATORS[group],
    color: light.color ?? kind.color,
    intensity: (light.intensity ?? 1) * kind.intensity,
    radius: light.radius ?? kind.radius,
    halfAngle: light.halfAngle ?? kind.halfAngle,
    falloff: kind.falloff,
    side: kind.side,
    ...(azimuth === undefined ? {} : { azimuth: [azimuth[0], azimuth[1]] }),
    ...(pattern === undefined ? {} : { pattern }),
    withGear: light.withGear ?? false,
    ...(light.part === undefined ? {} : { part: light.part }),
    ...(beam === undefined ? {} : { beam }),
  };
}

/** Every lamp of a type, resolved; none when it lists none. */
export function resolveAircraftLights(spec: {
  visual: { lights?: readonly AircraftLightSpec[] | undefined };
}): ResolvedAircraftLight[] {
  return (spec.visual.lights ?? []).map(resolveAircraftLight);
}

/** The switch groups a type's lamps are wired to, in panel order. */
export function aircraftLightGroups(spec: {
  visual: { lights?: readonly AircraftLightSpec[] | undefined };
}): AircraftLightGroup[] {
  const used = new Set(
    (spec.visual.lights ?? []).map(
      (light) => light.group ?? AIRCRAFT_LIGHT_DEFAULTS[light.kind].group,
    ),
  );
  return AIRCRAFT_LIGHT_GROUPS.filter((group) => used.has(group));
}

/** The switch group a light actuator name belongs to, if it is one. */
export function aircraftLightGroupOf(actuator: string): AircraftLightGroup | undefined {
  return AIRCRAFT_LIGHT_GROUPS.find((group) => AIRCRAFT_LIGHT_ACTUATORS[group] === actuator);
}

/**
 * Whether a switch group is on: its actuator's position past half travel, or the input's switch
 * where the state has no position yet (a host that only animates).
 */
export function aircraftLightGroupOn(
  group: AircraftLightGroup,
  positions: ActuatorPositions | undefined,
  inputs: ActuatorInputs | undefined,
): boolean {
  const name = AIRCRAFT_LIGHT_ACTUATORS[group];
  const position = positions?.[name];
  if (position !== undefined) return position > 0.5;
  const input = inputs?.[name];
  return input === true || (typeof input === 'number' && input > 0.5);
}

const smoothstep = (edge0: number, edge1: number, x: number): number => {
  if (edge1 <= edge0) return x < edge0 ? 0 : 1;
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
};

/** A rotating beacon's sweep at `u` seconds into its period: up and down through its on time. */
function sweepAt(u: number, on: number): number {
  return u >= 0 && u <= on ? Math.sin((Math.PI * u) / on) ** 2 : 0;
}

/**
 * How lit a flashing lamp is over the frame from `from` to `to` seconds: 1 if any flash falls in
 * it, so a strobe of 50 ms shows even at 14 frames a second, where sampling each frame's instant
 * would miss most flashes. A sweep gives its brightest moment in the frame. A steady lamp (no
 * pattern) is 1. Without `from`, or after more than a period, the instant `to` is sampled.
 */
export function aircraftLightFlash(
  pattern: ResolvedAircraftLightPattern | undefined,
  from: number | undefined,
  to: number,
): number {
  if (pattern === undefined) return 1;
  const { period, on, flashes, gap, phase, sweep } = pattern;
  if (!(period > 0) || on >= period) return 1;
  const start = from !== undefined && from <= to && to - from < period ? from : to;
  let lit = 0;
  for (let k = 0; k < flashes; k++) {
    const offset = phase + k * (on + gap);
    const a = start - offset;
    const b = to - offset;
    // The flash windows are [m·period, m·period + on]; any that meets [a, b]?
    const first = Math.ceil((a - on) / period - 1e-9);
    const last = Math.floor(b / period + 1e-9);
    if (first > last) continue;
    if (!sweep) return 1;
    for (let m = first; m <= last; m++) {
      const peak = m * period + on / 2;
      if (peak >= a && peak <= b) return 1;
      lit = Math.max(lit, sweepAt(a - m * period, on), sweepAt(b - m * period, on));
    }
  }
  return lit;
}

/** Degrees a bearing lies outside `[from, to]` (0 inside), bearings in degrees. */
function outsideBearings(bearing: number, from: number, to: number): number {
  const span = to - from;
  if (span >= 360) return 0;
  const along = (((bearing - from) % 360) + 360) % 360;
  if (along <= span) return 0;
  return Math.min(along - span, 360 - along);
}

/**
 * How a position light spills past its sector's edge (14 CFR 25.1393): up to a tenth of its
 * strength for 10° into the next sector, and a fortieth for 10° more. So both wingtips show from
 * dead ahead, dimmer, where each lamp sees the viewer a few degrees across the nose.
 */
export const AIRCRAFT_LIGHT_SECTOR_OVERLAP: Readonly<{
  /** Degrees over which a lamp falls from full to its first spill. */
  edge: number;
  /** Share of its strength within `near` degrees past the edge, then `farShare` out to `far`. */
  nearShare: number;
  near: number;
  farShare: number;
  far: number;
}> = { edge: 1.5, nearShare: 0.12, near: 10, farShare: 0.03, far: 20 };

/**
 * How much of a lamp is seen from `toViewer` (unit vector from the lamp toward the viewer, model
 * axes), 0..1: its bearing sector with the spill `AIRCRAFT_LIGHT_SECTOR_OVERLAP` allows past its
 * edge, and its cone. A beam lamp fades gradually off its axis and keeps `side` of its
 * brightness, its lit lens, out to the side. Nothing behind a lamp's own surface is decided here:
 * the depth buffer hides lamps behind the airframe up close, and the sectors stand in for that
 * farther out, where the glow outgrows it.
 */
export function aircraftLightVisibility(
  light: Pick<ResolvedAircraftLight, 'azimuth' | 'direction' | 'halfAngle' | 'falloff' | 'side'>,
  toViewer: readonly [number, number, number],
): number {
  let seen = 1;
  if (light.azimuth !== undefined) {
    const [x, , z] = toViewer;
    // Straight above or below, every bearing lamp is seen.
    if (Math.hypot(x, z) > 1e-6) {
      const bearing = (Math.atan2(x, z) * 180) / Math.PI;
      const outside = outsideBearings(bearing, light.azimuth[0], light.azimuth[1]);
      const overlap = AIRCRAFT_LIGHT_SECTOR_OVERLAP;
      const spill =
        outside <= overlap.near
          ? overlap.nearShare
          : overlap.farShare * (1 - smoothstep(overlap.far - 2, overlap.far, outside));
      seen *= spill + (1 - spill) * (1 - smoothstep(0, overlap.edge, outside));
    }
  }
  if (light.halfAngle < 180) {
    const [dx, dy, dz] = light.direction;
    const cosine = Math.max(
      -1,
      Math.min(1, dx * toViewer[0] + dy * toViewer[1] + dz * toViewer[2]),
    );
    const angle = (Math.acos(cosine) * 180) / Math.PI;
    const core =
      light.falloff === 'beam'
        ? 1 - smoothstep(0, light.halfAngle, angle)
        : 1 -
          smoothstep(light.halfAngle - Math.min(light.halfAngle * 0.4, 8), light.halfAngle, angle);
    const lens = light.side > 0 ? light.side * (1 - smoothstep(92, 102, angle)) : 0;
    seen *= Math.max(core, lens);
  }
  return seen;
}

/** What the automatic switching needs to know of an aircraft. */
export interface AircraftLightSituation {
  /** The engine (master) switch is on. */
  engine: boolean;
  grounded: boolean;
  /** Speed over the ground, m/s. */
  groundSpeed: number;
  /** Height above the ground, m. */
  altitudeAGL: number;
  /** Landing gear down (or fixed). */
  gearDown: boolean;
  /** Someone is aboard. */
  occupied: boolean;
  /** Artificial-light factor, 0 by day to 1 at night (`earthNightFactor`). */
  night: number;
  crashed?: boolean;
}

/** Thresholds of the automatic switching. */
export const AIRCRAFT_LIGHT_RULES = {
  /** Faster than this on the ground is a takeoff or landing roll, m/s. */
  rollSpeed: 15,
  /** Faster than this on the ground is taxiing, m/s. */
  taxiSpeed: 0.5,
  /** Landing lights stay on below this height, m (10,000 ft). */
  landingBelow: 3000,
  /** Taxi lights come on with the gear down below this height, m. */
  approachBelow: 300,
  /** Night factor past which cabin and logo lights come on. */
  nightFrom: 0.25,
} as const;

/**
 * The switch groups a crew would have on, by flight phase: the beacon whenever the engine
 * switch is on; position lights then too, and at night with anyone aboard; strobes airborne and
 * on the runway; landing lights for the takeoff and landing roll and below 10,000 ft; taxi lights
 * moving on the ground and on final with the gear down; logo and cabin lights at night. A parked,
 * shut-down aircraft and a wreck are dark.
 */
export function automaticAircraftLights(
  situation: AircraftLightSituation,
): Record<AircraftLightGroup, boolean> {
  const rules = AIRCRAFT_LIGHT_RULES;
  const { engine, grounded, groundSpeed, altitudeAGL, gearDown, occupied } = situation;
  if (situation.crashed)
    return {
      nav: false,
      beacon: false,
      strobe: false,
      landing: false,
      taxi: false,
      logo: false,
      cabin: false,
    };
  const night = situation.night >= rules.nightFrom;
  const airborne = !grounded;
  const rolling = grounded && groundSpeed > rules.rollSpeed;
  const taxiing = grounded && groundSpeed > rules.taxiSpeed;
  const powered = engine || occupied;
  return {
    nav: engine || (occupied && night),
    beacon: engine,
    strobe: engine && (airborne || rolling),
    landing: engine && ((airborne && altitudeAGL < rules.landingBelow) || rolling),
    taxi: engine && (taxiing || (airborne && gearDown && altitudeAGL < rules.approachBelow)),
    logo: night && powered && (grounded || altitudeAGL < rules.landingBelow),
    cabin: night && powered,
  };
}

const finite = z.number().finite();
const vec3 = z.tuple([finite, finite, finite]);
const colorHex = z.string().regex(/^#[0-9a-fA-F]{6}$/, { error: 'must be "#rrggbb"' });

const patternSchema = z
  .strictObject({
    period: finite.positive().describe('Seconds from one flash sequence to the next.'),
    on: finite.positive().describe('Seconds each flash lasts (a sweep: rises and falls through).'),
    flashes: z.int().min(1).max(4).optional().describe('Flashes in each sequence. Default 1.'),
    gap: finite.nonnegative().optional().describe('Seconds between flashes. Default 0.'),
    phase: finite.optional().describe('Seconds into the period the first flash starts. Default 0.'),
    sweep: z
      .boolean()
      .optional()
      .describe('Rise and fall through each flash, as a rotating beacon does. Default false.'),
  })
  .refine(
    (p) => p.on * (p.flashes ?? 1) + (p.gap ?? 0) * ((p.flashes ?? 1) - 1) <= p.period,
    'The flashes must fit in the period.',
  );

const beamSchema = z
  .strictObject({
    candela: finite.positive().describe('Light on the axis, in the lamp field’s candela.'),
    reach: finite.positive().describe('Meters past which it lights nothing.'),
    cone: finite
      .positive()
      .max(180)
      .describe(
        'Degrees either side of the direction where it has faded out; 180 lights all round.',
      ),
    near: finite
      .positive()
      .optional()
      .describe(
        'Meters closer than which it stops brightening. Default a tenth of the reach, at most 20.',
      ),
  })
  .refine((b) => (b.near ?? 0) < b.reach, 'near must be inside the reach.');

export const aircraftLightSchema: z.ZodType<AircraftLightSpec> = z
  .strictObject({
    id: z
      .string()
      .regex(/^[a-zA-Z][a-zA-Z0-9_-]*$/)
      .describe('Unique lamp id within the type.'),
    kind: z
      .enum(AIRCRAFT_LIGHT_KINDS)
      .describe(
        'navLeft (red, left wingtip), navRight (green), navTail (white), beacon, strobe, landing, taxi, turnoff, logo, formation or cockpit (flight-deck flood). Supplies every default.',
      ),
    position: vec3.describe('Lens centre in model coordinates (+Z forward, +X left), meters.'),
    direction: vec3
      .refine((v) => Math.hypot(...v) > 1e-6, 'Expected a nonzero direction.')
      .optional()
      .describe('Where the lamp points, model axes. Default from its kind and side.'),
    group: z
      .enum(AIRCRAFT_LIGHT_GROUPS)
      .optional()
      .describe(
        'Switch group: nav, beacon, strobe, landing, taxi, logo or cabin. Default from its kind.',
      ),
    color: colorHex.optional().describe('sRGB colour. Default from its kind.'),
    intensity: finite
      .nonnegative()
      .optional()
      .describe('Glow brightness as a multiple of its kind’s. Default 1.'),
    radius: finite
      .nonnegative()
      .optional()
      .describe('Glare radius at night, meters. Default from its kind.'),
    halfAngle: finite
      .positive()
      .max(180)
      .optional()
      .describe('Seen within this many degrees of its direction. Default from its kind.'),
    azimuth: z
      .tuple([finite.min(-180).max(360), finite.min(-180).max(360)])
      .refine(
        ([from, to]) => from <= to && to - from <= 360,
        'Expected from <= to, at most 360 apart.',
      )
      .optional()
      .describe(
        'Seen from these bearings, degrees from the nose toward the left wing. Position lights default to their certified sectors.',
      ),
    pattern: z
      .union([patternSchema, z.literal(false)])
      .optional()
      .describe('Flash pattern, or false for a steady lamp. Beacons and strobes flash by default.'),
    withGear: z
      .boolean()
      .optional()
      .describe('Lit only with the landing gear down. Default false.'),
    part: z
      .string()
      .min(1)
      .optional()
      .describe('Collision part id the lamp leaves with when that part breaks off.'),
    beam: z
      .union([beamSchema, z.literal(false)])
      .optional()
      .describe('Light thrown on the world, or false for none. Default from its kind.'),
  })
  .describe('One lamp on the airframe.');

export const aircraftLightsSchema: z.ZodType<AircraftLightSpec[]> = z
  .array(aircraftLightSchema)
  .max(64)
  .describe(
    'The lamps the aircraft carries, each wired to a switch group whose actuator (navLights, beaconLights, strobeLights, landingLights, taxiLights, logoLights, cabinLights) spec.actuators declares.',
  );

export const aircraftCabinLightsSchema: z.ZodType<AircraftCabinLightsSpec> = z
  .strictObject({
    materials: z
      .array(z.string().min(1))
      .min(1)
      .describe('Model material names of the cabin window glass.'),
    color: colorHex.optional().describe('sRGB colour; omitted mixes warm and neutral whites.'),
    occupancy: finite.min(0).max(1).optional().describe('Share of panes lit. Default 0.9.'),
  })
  .describe('Cabin windows lit at night while the cabinLights actuator is on.');
