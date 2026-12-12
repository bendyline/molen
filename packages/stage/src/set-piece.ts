import {
  ENVIRONMENT_PRESETS,
  formatIssues,
  getSchema,
  type JsonObject,
  type JsonValue,
  nearest,
  registerSchema,
  type SceneManifest,
  type ValidationIssue,
  validateByKind,
} from '@bendyline/molen-schema';
import { z } from 'zod';
import {
  colorField,
  environmentFor,
  issue,
  type Look,
  lookField,
  primitive,
  round3,
  slug,
  TICK_RATE,
} from './common';
import { PROP_SHAPES, type PropShape } from './film';
import type { V3, XZ } from './framing';

// molen/set-piece@1: a short staged scene a host plays between moments of its own experience (a
// briefing, a welcome, a cutscene): a set with props, models and buildings, a cast of people, and
// a script of lines and actions in order. Nothing is timed by the author: a line lasts as long as
// it takes to read (or to speak, when a host voices it) and the host may hold each one until the
// player moves on. The compiler stages it (marks, facing, who stands where after each walk) and
// writes a data-only scene@3 with the set dressed and the cast on their marks, plus a plan of the
// script's beats that the director (director.ts) turns into shots and the player
// (@bendyline/molen-stage/client) plays.

/** A thing a person does with their hands or head while they speak or listen. */
export type SetPieceGesture = 'wave' | 'point' | 'nod' | 'shrug' | 'present' | 'beckon' | 'talk';
export const SET_PIECE_GESTURES: readonly SetPieceGesture[] = [
  'wave',
  'point',
  'nod',
  'shrug',
  'present',
  'beckon',
  'talk',
];

/** How someone feels as they say a line (a host may draw it: a face, a portrait, a tone of voice). */
export type SetPieceMood =
  | 'neutral'
  | 'happy'
  | 'delighted'
  | 'sad'
  | 'surprised'
  | 'cross'
  | 'worried';
export const SET_PIECE_MOODS: readonly SetPieceMood[] = [
  'neutral',
  'happy',
  'delighted',
  'sad',
  'surprised',
  'cross',
  'worried',
];

/** The shots a script may ask for (the director picks the rest). */
export type SetPieceShotKind =
  | 'establishing'
  | 'wide'
  | 'two-shot'
  | 'medium'
  | 'close'
  | 'over-the-shoulder'
  | 'insert'
  | 'reaction'
  | 'behind';
export const SET_PIECE_SHOT_KINDS: readonly SetPieceShotKind[] = [
  'establishing',
  'wide',
  'two-shot',
  'medium',
  'close',
  'over-the-shoulder',
  'insert',
  'reaction',
  'behind',
];

export type SetPieceGround =
  | 'grass'
  | 'plaza'
  | 'sand'
  | 'street'
  | 'wood'
  | 'snow'
  | 'dirt'
  | 'tarmac'
  | 'concrete';
/** How far each painted surface stands over the one below it, meters. */
const SURFACE_STEP_M = 0.02;

/** Where the set's haze begins and where it hides everything, meters from the camera. */
const HAZE_NEAR_M = 260;
const HAZE_FAR_M = 1100;

const GROUNDS: Readonly<Record<SetPieceGround, string>> = {
  grass: '#7fae6a',
  plaza: '#b9b1a3',
  sand: '#dcc89a',
  street: '#6e6e72',
  wood: '#a0754b',
  snow: '#f2f4f7',
  dirt: '#9b7b58',
  tarmac: '#56595e',
  concrete: '#a7a59f',
};

/** A ground point [x, z] in meters, a mark's name, or a cast member's or prop's id. */
export type SetPiecePlace = string | XZ;
/** Which way something faces: toward a place, or a compass bearing in degrees (0 faces +z). */
export type SetPieceFacing = SetPiecePlace | number;

export interface SetPieceShapeProp {
  id: string;
  shape: PropShape;
  at?: SetPiecePlace;
  size?: [number, number, number];
  color?: string;
  facing?: SetPieceFacing;
}

/** A model from the host's content packs: an entity type, drawn with its own visual. */
export interface SetPieceModelProp {
  id: string;
  /** Entity type id (e.g. `molen.entities.vehicle.sedan`). */
  model: string;
  at: SetPiecePlace;
  facing?: SetPieceFacing;
  /** Its box [width, height, length] in meters, for framing (default a car's). */
  size?: [number, number, number];
  /** Livery variant id of the type. */
  livery?: string;
  /** Body paint, where the type takes one. */
  paint?: string;
  /** Artwork placed by the type's livery roles (a company's logo on a door). */
  markings?: { role: string; graphic: JsonObject }[];
}

/** A board on a building's wall: artwork (a livery graphic) on a backing. */
export interface SetPieceBoard {
  /** The wall: front (the side the building faces), back, left or right. Default front. */
  face?: 'front' | 'back' | 'left' | 'right';
  /** Flat polygon artwork, as a livery graphic (`{ aspect?, shapes: [{ color, points }] }`). */
  graphic: JsonObject;
  /** Width in meters. */
  width: number;
  /** Height in meters (default from the artwork's aspect). */
  height?: number;
  /** Height of its center above the ground (default 62% of the wall). */
  y?: number;
  /** Offset along the wall from its middle, meters, positive to the right as seen facing the wall. */
  x?: number;
  /** The board's backing color (default none: the artwork alone). */
  background?: string;
}

/** A simple building: a box with a roof, a door, windows and boards. */
export interface SetPieceBuildingProp {
  id: string;
  building: {
    /** [width, height, depth] in meters. */
    size: [number, number, number];
    wall?: string;
    roof?: string;
    trim?: string;
    /** A door in the front wall (default true). */
    door?: boolean;
    /** A band of windows across the front (default true). */
    windows?: boolean;
    boards?: SetPieceBoard[];
  };
  at: SetPiecePlace;
  facing?: SetPieceFacing;
}

export type SetPieceProp = SetPieceShapeProp | SetPieceModelProp | SetPieceBuildingProp;

/**
 * A flat area painted on the ground: a lawn, a pad of tarmac, a path, a painted line. Never an
 * obstacle and never framed: people stand and walk on it, and the camera ignores it. Later
 * surfaces lie over earlier ones (a line on a taxiway on a lawn).
 */
export interface SetPieceSurface {
  /** A ground's color, or `color`. */
  ground?: SetPieceGround;
  color?: string;
  /** Its middle. */
  at: SetPiecePlace;
  /** [width, length] in meters: width across its facing, length along it. */
  size: XZ;
  facing?: SetPieceFacing;
}

export interface SetPieceCastMember {
  id: string;
  /** Their name, for a host's speech bubbles. */
  name?: string;
  /** A `figure` component: a preset and anything the figures capability reads (look, palette...). */
  figure: JsonObject;
  at: SetPiecePlace;
  facing?: SetPieceFacing;
  /** Standing height in meters, for framing (default the figure's `height`, else 1.75). */
  height?: number;
  /** Starts out of shot (an `enter` brings them on). */
  offstage?: boolean;
  /** Never speaks; the director gives them no singles (a silent player character, say). */
  silent?: boolean;
}

/** A shot a beat insists on. */
export interface SetPieceShotPin {
  kind: SetPieceShotKind;
  on: string | string[];
}

export interface SetPieceLine {
  /** What they say. */
  say: string;
  who: string;
  /** Whom they say it to (default the last other speaker, else the nearest cast member). */
  to?: string;
  /** A prop or cast member the line is about: the director may cut to it. */
  focus?: string;
  gesture?: SetPieceGesture;
  mood?: SetPieceMood;
  /** How long it stays at least, seconds (default: the time it takes to read). */
  seconds?: number;
  /** A name the host hears when the beat starts. */
  cue?: string;
  shot?: SetPieceShotPin;
}

export type SetPieceActionKind = 'walk-to' | 'enter' | 'exit' | 'look-at' | 'face' | 'gesture';

export interface SetPieceAction {
  do: SetPieceActionKind;
  who: string;
  target?: SetPiecePlace;
  gesture?: SetPieceGesture;
  /** How long it takes, seconds (default its pace). */
  seconds?: number;
  /** Wait for it before the next beat (default true for walks, false for the rest). */
  wait?: boolean;
  cue?: string;
  shot?: SetPieceShotPin;
}

export interface SetPiecePause {
  pause: number;
  cue?: string;
  shot?: SetPieceShotPin;
}

export type SetPieceBeat = SetPieceLine | SetPieceAction | SetPiecePause;

export interface SetPieceDoc {
  format: 'molen/set-piece@1';
  name: string;
  look?: Look;
  /** Seed for the director's choices (default the name). */
  seed?: string;
  /** The side the camera prefers, a compass bearing in degrees from the set's middle (default -20). */
  view?: number;
  set?: { ground?: SetPieceGround; surfaces?: SetPieceSurface[]; props?: SetPieceProp[] };
  marks?: Record<string, XZ>;
  cast: SetPieceCastMember[];
  script: SetPieceBeat[];
}

// --- schema ---

const xz = z.tuple([z.number(), z.number()]);
const place = z
  .union([z.string().min(1), xz])
  .describe('A mark name, a cast member or prop id, or a ground point [x, z] in meters.');
const facing = z
  .union([z.string().min(1), xz, z.number()])
  .describe('Faces a place, or a compass bearing in degrees (0 faces +z, 90 faces +x).');
const size3 = z.tuple([z.number().positive(), z.number().positive(), z.number().positive()]);
const jsonValue: z.ZodType<JsonValue> = z.lazy(() =>
  z.union([
    z.string(),
    z.number(),
    z.boolean(),
    z.null(),
    z.array(jsonValue),
    z.record(z.string(), jsonValue),
  ]),
);
const jsonObject = z.record(z.string(), jsonValue) as unknown as z.ZodType<JsonObject>;
const graphic = jsonObject
  .refine((o) => Array.isArray(o.shapes) && o.shapes.length > 0 && o.shapes.length <= 4096, {
    message: 'a graphic has between 1 and 4096 shapes',
  })
  .describe('Flat artwork as a livery graphic: { aspect?, shapes: [{ color, points, holes? }] }.');
const shotPin = z
  .strictObject({
    kind: z
      .enum(SET_PIECE_SHOT_KINDS as [SetPieceShotKind, ...SetPieceShotKind[]])
      .describe(SET_PIECE_SHOT_KINDS.join(', ')),
    on: z.union([z.string().min(1), z.array(z.string().min(1)).min(1)]),
  })
  .describe('The shot this beat must have.');
const gesture = z
  .enum(SET_PIECE_GESTURES as [SetPieceGesture, ...SetPieceGesture[]])
  .describe(SET_PIECE_GESTURES.join(', '));
const mood = z
  .enum(SET_PIECE_MOODS as [SetPieceMood, ...SetPieceMood[]])
  .describe(SET_PIECE_MOODS.join(', '));
const cue = z.string().min(1).max(64).describe('A name the host hears when the beat starts.');

const shapeProp = z.strictObject({
  id: z.string().min(1),
  shape: z.enum(Object.keys(PROP_SHAPES) as [PropShape, ...PropShape[]]),
  at: place.optional(),
  size: size3.optional(),
  color: colorField.optional(),
  facing: facing.optional(),
});
const modelProp = z.strictObject({
  id: z.string().min(1),
  model: z.string().min(1).describe('An entity type id from the host’s content packs.'),
  at: place,
  facing: facing.optional(),
  size: size3.describe('Its box [width, height, length] in meters, for framing.').optional(),
  livery: z.string().min(1).optional(),
  paint: colorField.optional(),
  markings: z
    .array(z.strictObject({ role: z.string().min(1), graphic }))
    .max(16)
    .optional(),
});
const board = z.strictObject({
  face: z.enum(['front', 'back', 'left', 'right']).optional(),
  graphic,
  width: z.number().positive().max(60),
  height: z.number().positive().max(40).optional(),
  y: z.number().min(0).optional(),
  x: z.number().optional(),
  background: colorField.optional(),
});
const buildingProp = z.strictObject({
  id: z.string().min(1),
  building: z.strictObject({
    size: size3.describe('[width, height, depth] in meters.'),
    wall: colorField.optional(),
    roof: colorField.optional(),
    trim: colorField.optional(),
    door: z.boolean().optional(),
    windows: z.boolean().optional(),
    boards: z.array(board).max(8).optional(),
  }),
  at: place,
  facing: facing.optional(),
});

const lineSchema = z.strictObject({
  say: z.string().min(1).max(400).describe('What they say.'),
  who: z.string().min(1),
  to: z.string().min(1).optional(),
  focus: z.string().min(1).optional(),
  gesture: gesture.optional(),
  mood: mood.optional(),
  seconds: z.number().positive().max(30).optional(),
  cue: cue.optional(),
  shot: shotPin.optional(),
});
const actionSchema = z.strictObject({
  do: z.enum(['walk-to', 'enter', 'exit', 'look-at', 'face', 'gesture']),
  who: z.string().min(1),
  target: place.optional(),
  gesture: gesture.optional(),
  seconds: z.number().positive().max(30).optional(),
  wait: z.boolean().optional(),
  cue: cue.optional(),
  shot: shotPin.optional(),
});
const pauseSchema = z.strictObject({
  pause: z.number().positive().max(10).describe('Seconds of nothing said.'),
  cue: cue.optional(),
  shot: shotPin.optional(),
});

export const setPieceSchema: z.ZodType<SetPieceDoc> = z.strictObject({
  format: z.literal('molen/set-piece@1').describe("Always 'molen/set-piece@1'."),
  name: z.string().min(1).max(120),
  look: lookField.optional(),
  seed: z.string().min(1).max(120).optional(),
  view: z.number().min(-360).max(360).optional(),
  set: z
    .strictObject({
      ground: z.enum(Object.keys(GROUNDS) as [SetPieceGround, ...SetPieceGround[]]).optional(),
      surfaces: z
        .array(
          z.strictObject({
            ground: z
              .enum(Object.keys(GROUNDS) as [SetPieceGround, ...SetPieceGround[]])
              .optional(),
            color: colorField.optional(),
            at: place,
            size: z
              .tuple([z.number().positive().max(2000), z.number().positive().max(2000)])
              .describe('[width, length] in meters.'),
            facing: facing.optional(),
          }),
        )
        .max(64)
        .describe(
          'Flat areas painted on the ground (a lawn, a pad, a path, a line), never obstacles; later ones lie over earlier ones.',
        )
        .optional(),
      props: z
        .array(z.union([shapeProp, modelProp, buildingProp]))
        .max(48)
        .optional(),
    })
    .optional(),
  marks: z.record(z.string(), xz).optional(),
  cast: z
    .array(
      z.strictObject({
        id: z.string().min(1),
        name: z.string().min(1).max(80).optional(),
        figure: jsonObject.describe('A figure component: { preset, height?, palette?, ... }.'),
        at: place,
        facing: facing.optional(),
        height: z.number().min(0.2).max(3).optional(),
        offstage: z.boolean().optional(),
        silent: z.boolean().optional(),
      }),
    )
    .min(1)
    .max(8),
  script: z
    .array(z.union([lineSchema, actionSchema, pauseSchema]))
    .min(1)
    .max(64),
});

const SET_PIECE_EXAMPLE: SetPieceDoc = {
  format: 'molen/set-piece@1',
  name: 'Welcome aboard',
  look: 'morning',
  set: {
    ground: 'tarmac',
    props: [
      { id: 'office', building: { size: [14, 6.5, 11] }, at: [0, -9], facing: 0 },
      { id: 'car', shape: 'car', at: [-6, 1], facing: 0 },
    ],
  },
  marks: { door: [0, -3] },
  cast: [
    {
      id: 'chief',
      name: 'Crew chief',
      figure: { preset: 'human.adult' },
      at: [1.2, 0],
      facing: 'you',
    },
    {
      id: 'you',
      figure: { preset: 'human.adult' },
      at: [-1.2, 1.5],
      facing: 'chief',
      silent: true,
    },
  ],
  script: [
    {
      say: 'You must be the new boss. Welcome aboard.',
      who: 'chief',
      gesture: 'wave',
      mood: 'happy',
    },
    { say: 'That is your car. Look after it.', who: 'chief', focus: 'car', gesture: 'point' },
    { do: 'walk-to', who: 'chief', target: 'door' },
  ],
};

if (getSchema('set-piece') === undefined) {
  registerSchema('set-piece', setPieceSchema, {
    id: 'molen/set-piece@1',
    title: 'Set piece',
    description:
      'A short staged scene a host plays between moments of its experience: a set, a cast and a script of lines and actions, compiled by @bendyline/molen-stage into a data-only scene and a plan of beats that its director shoots and its player plays.',
    examples: [SET_PIECE_EXAMPLE as unknown as JsonValue],
    docsRef: 'guide/set-pieces.md',
  });
}

// --- the plan ---

/** A cast member as staged. */
export interface PlannedCast {
  id: string;
  name?: string;
  height: number;
  silent: boolean;
  /** Where they stand when the piece starts, and which way they face (radians; 0 faces +z). */
  start: XZ;
  yaw: number;
  offstage: boolean;
}

/** A prop as staged: its footprint for framing and for keeping cameras out of it. */
export interface PlannedProp {
  id: string;
  kind: 'shape' | 'model' | 'building';
  at: XZ;
  /** Height of its base. */
  y: number;
  /** [width, height, depth] in meters before its yaw. */
  size: V3;
  /** Radians; 0 faces +z. */
  yaw: number;
}

/** A model the player draws from the host's content. */
export interface PlannedModel {
  id: string;
  type: string;
  at: XZ;
  yaw: number;
  size: V3;
  livery?: string;
  paint?: string;
  markings?: { role: string; graphic: JsonObject }[];
}

/** A board the player draws on a building's wall. */
export interface PlannedBoard {
  id: string;
  building: string;
  /** Its center, a few centimeters out from the wall. */
  position: V3;
  /** Which way it faces, radians (0 faces +z). */
  yaw: number;
  width: number;
  height: number;
  graphic: JsonObject;
  background?: string;
}

/** Something a cast member does during a beat, from the beat's start. */
export type PlannedAct =
  | { who: string; act: 'walk'; from: XZ; to: XZ; seconds: number; at: number; hide?: boolean }
  | { who: string; act: 'look'; target: string | V3 | null; at: number }
  | { who: string; act: 'turn'; yaw: number; seconds: number; at: number }
  | {
      who: string;
      act: 'gesture';
      gesture: SetPieceGesture;
      seconds: number;
      at: number;
      target?: V3;
    }
  | { who: string; act: 'show'; at: number };

export interface PlannedBeat {
  /** Index in the script. */
  index: number;
  kind: 'line' | 'action' | 'pause';
  who?: string;
  /** For a line: whom it is said to. */
  to?: string;
  text?: string;
  focus?: string;
  gesture?: SetPieceGesture;
  mood?: SetPieceMood;
  cue?: string;
  shot?: SetPieceShotPin;
  /** Seconds before the player may move on (a tap during them is held until they pass). */
  minSeconds: number;
  /** Seconds the beat lasts when nobody moves it on. */
  seconds: number;
  acts: PlannedAct[];
  /** Where everyone stands when the beat starts and when its acts are done. */
  before: Record<string, XZ>;
  after: Record<string, XZ>;
  /** Which way everyone faces when its acts are done, radians (0 faces +z). */
  yaw: Record<string, number>;
  /** Who is on stage once the beat has started (an `enter` brings someone on, an `exit` takes them off). */
  onStage: string[];
}

export interface SetPiecePlan {
  name: string;
  seed: string;
  /** Compass bearing the camera prefers, degrees. */
  view: number;
  scene: SceneManifest;
  cast: PlannedCast[];
  props: PlannedProp[];
  models: PlannedModel[];
  boards: PlannedBoard[];
  beats: PlannedBeat[];
  /** The marks, resolved. */
  marks: Record<string, XZ>;
}

export interface SetPieceInfo {
  beats: number;
  lines: number;
  /** Seconds the piece lasts when nobody moves it on. */
  seconds: number;
  cast: string[];
}

export type CompileSetPieceResult =
  | { ok: true; scene: SceneManifest; plan: SetPiecePlan; info: SetPieceInfo }
  | { ok: false; issues: ValidationIssue[]; formatted: string };

/** Reading time for a line: a breath to start, then about three words a second. */
export function readingSeconds(text: string): number {
  const words = text
    .trim()
    .split(/\s+/)
    .filter((w) => w.length > 0).length;
  return Math.max(1.8, Math.min(12, 0.9 + words * 0.33));
}

/** How long a gesture plays, seconds. */
export const GESTURE_SECONDS: Readonly<Record<SetPieceGesture, number>> = {
  wave: 1.8,
  point: 2.2,
  nod: 0.9,
  shrug: 1.4,
  present: 2.4,
  beckon: 1.6,
  talk: 3.2,
};

/** A walk across the set, meters a second; a longer one is a brisker walk, so none takes more than WALK_MAX_SECONDS. */
const WALK_SPEED = 1.25;
const WALK_MAX_SECONDS = 7;
const TURN_SECONDS = 0.6;
const hyp = (a: XZ, b: XZ): number => Math.hypot(a[0] - b[0], a[1] - b[1]);
const yawToward = (from: XZ, to: XZ): number => Math.atan2(to[0] - from[0], to[1] - from[1]);
const round6 = (v: number): number => Math.round(v * 1e6) / 1e6;
const yawQuat = (yaw: number): [number, number, number, number] => [
  0,
  round6(Math.sin(yaw / 2)),
  0,
  round6(Math.cos(yaw / 2)),
];

function isModel(p: SetPieceProp): p is SetPieceModelProp {
  return 'model' in p;
}
function isBuilding(p: SetPieceProp): p is SetPieceBuildingProp {
  return 'building' in p;
}

function plan(
  doc: unknown,
): { ok: true; plan: SetPiecePlan } | { ok: false; issues: ValidationIssue[] } {
  const v = validateByKind('set-piece', doc);
  if (!v.ok) return { ok: false, issues: v.issues };
  const d = v.value as SetPieceDoc;
  const errors: ValidationIssue[] = [];
  const marks: Record<string, XZ> = { ...(d.marks ?? {}) };
  const props = d.set?.props ?? [];
  const ids = new Set<string>();
  const claim = (id: string, ptr: string): void => {
    if (ids.has(id) || marks[id] !== undefined)
      errors.push(issue(ptr, 'duplicate_id', `"${id}" is used twice.`));
    ids.add(id);
  };
  props.forEach((p, i) => {
    claim(p.id, `/set/props/${i}/id`);
  });
  d.cast.forEach((c, i) => {
    claim(c.id, `/cast/${i}/id`);
  });
  const castById = new Map(d.cast.map((c) => [c.id, c]));
  const propById = new Map(props.map((p) => [p.id, p]));
  const known = [...ids, ...Object.keys(marks)];
  const unknown = (ptr: string, name: string, kinds = 'a cast member, prop or mark'): void => {
    const near = nearest(name, known);
    errors.push(
      issue(
        ptr,
        'unknown_name',
        `"${name}" is not ${kinds}.`,
        near !== undefined ? `did you mean "${near}"?` : undefined,
      ),
    );
  };

  // Where things stand at the start: marks and points, then props, then the cast.
  const point = (where: SetPiecePlace, ptr: string, depth = 0): XZ => {
    if (Array.isArray(where)) return [where[0], where[1]];
    const mark = marks[where];
    if (mark !== undefined) return [mark[0], mark[1]];
    if (depth > 4) {
      errors.push(issue(ptr, 'circular_place', `"${where}" is placed at itself.`));
      return [0, 0];
    }
    const p = propById.get(where);
    if (p !== undefined)
      return 'at' in p && p.at !== undefined ? point(p.at, ptr, depth + 1) : [0, 0];
    const c = castById.get(where);
    if (c !== undefined) return point(c.at, ptr, depth + 1);
    unknown(ptr, where);
    return [0, 0];
  };

  const plannedProps: PlannedProp[] = [];
  const models: PlannedModel[] = [];
  const boards: PlannedBoard[] = [];
  const facingOf = (f: SetPieceFacing | undefined, from: XZ, ptr: string): number => {
    if (f === undefined) return 0;
    if (typeof f === 'number') return (f * Math.PI) / 180;
    const to = point(f, ptr);
    return hyp(from, to) < 1e-6 ? 0 : yawToward(from, to);
  };
  // Props stand first: the cast's facing may name one.
  const propAt = new Map<string, XZ>();
  props.forEach((p, i) => {
    propAt.set(p.id, p.at !== undefined ? point(p.at, `/set/props/${i}/at`) : [0, 0]);
  });
  props.forEach((p, i) => {
    const at = propAt.get(p.id) as XZ;
    const yaw = facingOf(p.facing, at, `/set/props/${i}/facing`);
    if (isModel(p)) {
      const size: V3 = (p.size as V3 | undefined) ?? [1.9, 1.5, 4.6];
      plannedProps.push({ id: p.id, kind: 'model', at, y: 0, size, yaw });
      models.push({
        id: p.id,
        type: p.model,
        at,
        yaw,
        size,
        ...(p.livery !== undefined ? { livery: p.livery } : {}),
        ...(p.paint !== undefined ? { paint: p.paint } : {}),
        ...(p.markings !== undefined ? { markings: p.markings } : {}),
      });
    } else if (isBuilding(p)) {
      const size = p.building.size as V3;
      plannedProps.push({ id: p.id, kind: 'building', at, y: 0, size, yaw });
      (p.building.boards ?? []).forEach((b, k) => {
        const face = b.face ?? 'front';
        const aspect =
          typeof b.graphic.aspect === 'number' && b.graphic.aspect > 0 ? b.graphic.aspect : 3;
        const height = b.height ?? b.width / aspect;
        // Wall frame: the front faces +z local (the building's facing), its left side +x local.
        // `x` runs along the wall as seen standing in front of that wall, positive to the right.
        const [w, h, dp] = size;
        const half = face === 'front' || face === 'back' ? dp / 2 : w / 2;
        const out = half + 0.06;
        const along = b.x ?? 0;
        const local: XZ =
          face === 'front'
            ? [along, out]
            : face === 'back'
              ? [-along, -out]
              : face === 'left'
                ? [out, -along]
                : [-out, along];
        const faceYaw =
          yaw +
          (face === 'front'
            ? 0
            : face === 'back'
              ? Math.PI
              : face === 'left'
                ? Math.PI / 2
                : -Math.PI / 2);
        const cos = Math.cos(yaw);
        const sin = Math.sin(yaw);
        const world: XZ = [
          at[0] + local[0] * cos + local[1] * sin,
          at[1] - local[0] * sin + local[1] * cos,
        ];
        boards.push({
          id: `${p.id}-board-${k}`,
          building: p.id,
          position: [round3(world[0]), round3(b.y ?? h * 0.62), round3(world[1])],
          yaw: faceYaw,
          width: b.width,
          height,
          graphic: b.graphic,
          ...(b.background !== undefined ? { background: b.background } : {}),
        });
      });
    } else {
      const size = (p.size ?? PROP_SHAPES[p.shape].size) as V3;
      plannedProps.push({ id: p.id, kind: 'shape', at, y: 0, size, yaw });
    }
  });
  // Surfaces: flat paint on the ground, placed like props but never standing in anyone's way.
  const surfaces = (d.set?.surfaces ?? []).map((s, i) => {
    const at = point(s.at, `/set/surfaces/${i}/at`);
    return {
      at,
      size: s.size,
      yaw: facingOf(s.facing, at, `/set/surfaces/${i}/facing`),
      color: s.color ?? GROUNDS[s.ground ?? 'tarmac'],
    };
  });

  // The cast on their marks, out of every prop, facing what they were told to.
  const outsideProps = (q: XZ): XZ => {
    let r = q;
    for (const b of plannedProps) {
      const hx = b.size[0] / 2 + 0.45;
      const hz = b.size[2] / 2 + 0.45;
      const c = Math.cos(b.yaw);
      const s = Math.sin(b.yaw);
      const dx = r[0] - b.at[0];
      const dz = r[1] - b.at[1];
      const lx = dx * c - dz * s;
      const lz = dx * s + dz * c;
      if (Math.abs(lx) >= hx || Math.abs(lz) >= hz) continue;
      const k =
        Math.min(hx / Math.max(Math.abs(lx), 1e-9), hz / Math.max(Math.abs(lz), 1e-9)) * 1.001;
      const nx = lx * k;
      const nz = lz * k;
      r = [b.at[0] + nx * c + nz * s, b.at[1] - nx * s + nz * c];
    }
    return r;
  };
  const cast: PlannedCast[] = d.cast.map((c, i) => {
    const start = outsideProps(point(c.at, `/cast/${i}/at`));
    const height = c.height ?? (typeof c.figure.height === 'number' ? c.figure.height : 1.75);
    if (typeof c.figure.preset !== 'string')
      errors.push(
        issue(
          `/cast/${i}/figure/preset`,
          'missing_preset',
          'a figure names its preset, e.g. "human.adult".',
        ),
      );
    return {
      id: c.id,
      ...(c.name !== undefined ? { name: c.name } : {}),
      height,
      silent: c.silent === true,
      start,
      yaw: 0,
      offstage: c.offstage === true,
    };
  });
  const castPlanned = new Map(cast.map((c) => [c.id, c]));
  d.cast.forEach((c, i) => {
    const planned = castPlanned.get(c.id) as PlannedCast;
    planned.yaw = facingOf(c.facing, planned.start, `/cast/${i}/facing`);
  });

  // The script, beat by beat: who stands where before and after, what everyone does.
  const here = new Map<string, XZ>(cast.map((c) => [c.id, c.start]));
  const yawNow = new Map<string, number>(cast.map((c) => [c.id, c.yaw]));
  const facings = (): Record<string, number> => Object.fromEntries(yawNow.entries());
  const onStage = new Set(cast.filter((c) => !c.offstage).map((c) => c.id));
  const beats: PlannedBeat[] = [];
  let lastSpeaker: string | undefined;
  /** Turn `who` to face `toward` when they stand more than `limit` radians off it. */
  const turnToward = (
    acts: PlannedAct[],
    who: string,
    toward: XZ,
    at: number,
    limit: number,
  ): void => {
    const from = here.get(who) as XZ;
    if (hyp(from, toward) < 0.2) return;
    const yaw = yawToward(from, toward);
    const off = Math.abs(((yaw - (yawNow.get(who) ?? 0) + 3 * Math.PI) % (2 * Math.PI)) - Math.PI);
    if (off <= limit) return;
    acts.push({ who, act: 'turn', yaw, seconds: TURN_SECONDS, at });
    yawNow.set(who, yaw);
  };
  const nearestTo = (who: string): string | undefined => {
    const p = here.get(who);
    if (p === undefined) return undefined;
    let best: string | undefined;
    let dist = Number.POSITIVE_INFINITY;
    for (const id of onStage) {
      if (id === who) continue;
      const q = here.get(id) as XZ;
      const dd = hyp(p, q);
      if (dd < dist) {
        dist = dd;
        best = id;
      }
    }
    return best;
  };
  /** Distance from point p to the segment a-b. */
  const toSegment = (p: XZ, a: XZ, b: XZ): number => {
    const dx = b[0] - a[0];
    const dz = b[1] - a[1];
    const dd = dx * dx + dz * dz;
    const t =
      dd < 1e-9 ? 0 : Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / dd));
    return Math.hypot(p[0] - (a[0] + dx * t), p[1] - (a[1] + dz * t));
  };
  /**
   * Where `who`, walking from `from`, stops to join `target`: 1.2 m from them, clear of everyone
   * else on stage by a meter and of the line between the target and each of them, as near the
   * way they came as that allows.
   */
  const standBeside = (who: string, target: string, from: XZ): XZ => {
    const t = here.get(target) as XZ;
    const others = [...onStage]
      .filter((id) => id !== who && id !== target)
      .map((id) => here.get(id) as XZ);
    const approach = Math.atan2(from[0] - t[0], from[1] - t[1]);
    let best: XZ = t;
    let score = Number.NEGATIVE_INFINITY;
    for (let k = 0; k < 24; k++) {
      const a = approach + (k % 2 === 0 ? 1 : -1) * Math.ceil(k / 2) * (Math.PI / 12);
      const p = outsideProps([t[0] + Math.sin(a) * 1.2, t[1] + Math.cos(a) * 1.2]);
      let clear = 3;
      for (const o of others) clear = Math.min(clear, hyp(p, o) - 0.2, toSegment(p, t, o) + 0.2);
      const s2 = Math.min(clear, 1.4) * 4 - Math.abs(a - approach) * 0.35;
      if (s2 > score) {
        score = s2;
        best = p;
      }
    }
    return best;
  };
  const targetPoint = (target: SetPiecePlace, ptr: string): V3 => {
    if (typeof target === 'string' && castById.has(target)) {
      const p = here.get(target) as XZ;
      const h = castPlanned.get(target)?.height ?? 1.75;
      return [p[0], h * 0.93, p[1]];
    }
    if (typeof target === 'string' && propById.has(target)) {
      const p = plannedProps.find((q) => q.id === target) as PlannedProp;
      return [p.at[0], Math.min(p.size[1] * 0.5, 2.2), p.at[1]];
    }
    const q = point(target, ptr);
    return [q[0], 1.2, q[1]];
  };
  const checkShot = (pin: SetPieceShotPin | undefined, ptr: string): void => {
    if (pin === undefined) return;
    for (const id of [pin.on].flat())
      if (!castById.has(id) && !propById.has(id))
        unknown(`${ptr}/shot/on`, id, 'a cast member or prop');
  };

  d.script.forEach((beat, index) => {
    const ptr = `/script/${index}`;
    const before = Object.fromEntries([...here.entries()].map(([k, v]) => [k, [v[0], v[1]] as XZ]));
    const acts: PlannedAct[] = [];
    if ('say' in beat) {
      if (!castById.has(beat.who)) unknown(`${ptr}/who`, beat.who, 'a cast member');
      else if (castById.get(beat.who)?.silent === true)
        errors.push(
          issue(`${ptr}/who`, 'silent_speaks', `"${beat.who}" is silent and has no lines.`),
        );
      if (beat.to !== undefined && !castById.has(beat.to))
        unknown(`${ptr}/to`, beat.to, 'a cast member');
      if (beat.focus !== undefined && !castById.has(beat.focus) && !propById.has(beat.focus))
        unknown(`${ptr}/focus`, beat.focus, 'a cast member or prop');
      checkShot(beat.shot, ptr);
      const to =
        beat.to ??
        (lastSpeaker !== undefined && lastSpeaker !== beat.who && onStage.has(lastSpeaker)
          ? lastSpeaker
          : nearestTo(beat.who));
      const read = readingSeconds(beat.say);
      const seconds = Math.max(
        beat.seconds ?? read,
        beat.gesture !== undefined ? Math.min(GESTURE_SECONDS[beat.gesture], 3) : 0,
      );
      // The speaker looks at whom they speak to, and turns to them when they stand well off to
      // one side; they look back (and turn, when the speaker is behind them).
      if (to !== undefined && castById.has(beat.who) && castById.has(to)) {
        acts.push({ who: beat.who, act: 'look', target: to, at: 0 });
        turnToward(acts, beat.who, here.get(to) as XZ, 0, (50 * Math.PI) / 180);
        acts.push({ who: to, act: 'look', target: beat.who, at: 0 });
        turnToward(acts, to, here.get(beat.who) as XZ, 0.2, (80 * Math.PI) / 180);
      }
      if (beat.gesture !== undefined && castById.has(beat.who)) {
        const target =
          beat.focus !== undefined
            ? targetPoint(beat.focus, `${ptr}/focus`)
            : to !== undefined
              ? targetPoint(to, `${ptr}/to`)
              : undefined;
        acts.push({
          who: beat.who,
          act: 'gesture',
          gesture: beat.gesture,
          seconds: Math.min(GESTURE_SECONDS[beat.gesture], seconds),
          at: 0.15,
          ...(target !== undefined ? { target } : {}),
        });
      }
      beats.push({
        index,
        kind: 'line',
        who: beat.who,
        ...(to !== undefined ? { to } : {}),
        text: beat.say,
        ...(beat.focus !== undefined ? { focus: beat.focus } : {}),
        ...(beat.gesture !== undefined ? { gesture: beat.gesture } : {}),
        ...(beat.mood !== undefined ? { mood: beat.mood } : {}),
        ...(beat.cue !== undefined ? { cue: beat.cue } : {}),
        ...(beat.shot !== undefined ? { shot: beat.shot } : {}),
        minSeconds: Math.min(1.1, seconds),
        seconds,
        acts,
        before,
        after: before,
        yaw: facings(),
        onStage: [...onStage],
      });
      lastSpeaker = beat.who;
      return;
    }
    if ('pause' in beat) {
      checkShot(beat.shot, ptr);
      beats.push({
        index,
        kind: 'pause',
        ...(beat.cue !== undefined ? { cue: beat.cue } : {}),
        ...(beat.shot !== undefined ? { shot: beat.shot } : {}),
        minSeconds: Math.min(0.6, beat.pause),
        seconds: beat.pause,
        acts,
        before,
        after: before,
        yaw: facings(),
        onStage: [...onStage],
      });
      return;
    }
    // An action.
    checkShot(beat.shot, ptr);
    if (!castById.has(beat.who)) {
      unknown(`${ptr}/who`, beat.who, 'a cast member');
      return;
    }
    const who = beat.who;
    const from = here.get(who) as XZ;
    let seconds = 0;
    let wait = beat.wait;
    switch (beat.do) {
      case 'walk-to':
      case 'enter':
      case 'exit': {
        if (beat.target === undefined) {
          errors.push(
            issue(
              `${ptr}/target`,
              'missing_target',
              `"${beat.do}" needs a target: a mark, a cast member, a prop or [x, z].`,
            ),
          );
          return;
        }
        let to = point(beat.target, `${ptr}/target`);
        // Stop short of a prop instead of walking into it; beside a person, at a spot that joins
        // them without standing in anyone's way (never between two people, nor on top of one).
        if (typeof beat.target === 'string' && castById.has(beat.target)) {
          to = standBeside(who, beat.target, from);
        } else if (typeof beat.target === 'string' && propById.has(beat.target)) {
          const size = plannedProps.find((q) => q.id === beat.target)?.size ?? [1, 1, 1];
          const gap = Math.max(size[0], size[2]) / 2 + 0.7;
          const dd = hyp(from, to);
          to =
            dd > gap
              ? [to[0] + ((from[0] - to[0]) / dd) * gap, to[1] + ((from[1] - to[1]) / dd) * gap]
              : from;
        }
        to = outsideProps(to);
        seconds =
          beat.seconds ??
          Math.min(
            Math.max(0.6, hyp(from, to) / WALK_SPEED),
            Math.max(WALK_MAX_SECONDS, hyp(from, to) / 2.2),
          );
        if (beat.do === 'enter') {
          onStage.add(who);
          acts.push({ who, act: 'show', at: 0 });
        }
        acts.push({
          who,
          act: 'walk',
          from,
          to,
          seconds,
          at: 0,
          ...(beat.do === 'exit' ? { hide: true } : {}),
        });
        // Walking, they face the way they go; arrived, they face whoever they walked to.
        if (hyp(from, to) > 0.1) yawNow.set(who, yawToward(from, to));
        here.set(who, to);
        if (typeof beat.target === 'string' && castById.has(beat.target)) {
          acts.push({ who, act: 'look', target: beat.target, at: seconds });
          turnToward(acts, who, here.get(beat.target) as XZ, seconds, 0.05);
        }
        if (beat.do === 'exit') onStage.delete(who);
        wait ??= true;
        break;
      }
      case 'look-at': {
        acts.push({
          who,
          act: 'look',
          target:
            beat.target === undefined
              ? null
              : typeof beat.target === 'string' && castById.has(beat.target)
                ? beat.target
                : targetPoint(beat.target, `${ptr}/target`),
          at: 0,
        });
        seconds = beat.seconds ?? 0.4;
        wait ??= false;
        break;
      }
      case 'face': {
        if (beat.target === undefined) {
          errors.push(issue(`${ptr}/target`, 'missing_target', '"face" needs a target.'));
          return;
        }
        const to = point(beat.target, `${ptr}/target`);
        seconds = beat.seconds ?? TURN_SECONDS;
        const yaw = hyp(from, to) < 1e-6 ? (yawNow.get(who) ?? 0) : yawToward(from, to);
        acts.push({ who, act: 'turn', yaw, seconds, at: 0 });
        yawNow.set(who, yaw);
        wait ??= false;
        break;
      }
      case 'gesture': {
        if (beat.gesture === undefined) {
          errors.push(
            issue(
              `${ptr}/gesture`,
              'missing_gesture',
              `"gesture" names one: ${SET_PIECE_GESTURES.join(', ')}.`,
            ),
          );
          return;
        }
        seconds = beat.seconds ?? GESTURE_SECONDS[beat.gesture];
        acts.push({
          who,
          act: 'gesture',
          gesture: beat.gesture,
          seconds,
          at: 0,
          ...(beat.target !== undefined
            ? { target: targetPoint(beat.target, `${ptr}/target`) }
            : {}),
        });
        wait ??= false;
        break;
      }
    }
    const after = Object.fromEntries([...here.entries()].map(([k, v]) => [k, [v[0], v[1]] as XZ]));
    const length = wait ? seconds : 0;
    beats.push({
      index,
      kind: 'action',
      who,
      ...(beat.cue !== undefined ? { cue: beat.cue } : {}),
      ...(beat.shot !== undefined ? { shot: beat.shot } : {}),
      // A walk can be moved on early: the walker is put where they were going.
      minSeconds: Math.min(0.6, length),
      seconds: length,
      acts,
      before,
      after,
      yaw: facings(),
      onStage: [...onStage],
    });
  });
  if (errors.length > 0) return { ok: false, issues: errors };

  // --- the scene: the set dressed, the cast on their marks ---
  const entities: { id: string; components: JsonObject }[] = [];
  const add = (id: string, components: JsonObject): void => {
    entities.push({ id, components });
  };
  // Haze in the sky's own color, and ground running out past it: the ground's far edge, or its
  // corner, read as the end of the world against the sky.
  const env = environmentFor(d.look) as { environment: JsonObject };
  const sky = ENVIRONMENT_PRESETS[d.look ?? 'noon']?.background;
  add('env', {
    environment: {
      ...env.environment,
      ...(sky !== undefined ? { fog: { color: sky, near: HAZE_NEAR_M, far: HAZE_FAR_M } } : {}),
    },
  });
  let extent = HAZE_FAR_M + 200;
  for (const p of [
    ...cast.map((c) => c.start),
    ...plannedProps.map((p) => p.at),
    ...Object.values(marks),
  ])
    extent = Math.max(extent, Math.abs(p[0]) + 30, Math.abs(p[1]) + 30);
  // With surfaces, the ground lies one step down, so the first surface (the stage people stand on:
  // an apron, a plaza) is at their feet; each later one a step over the last. Millimeters apart,
  // they flickered through one another and the ground on a GPU (the apron vanished at 70 m).
  const groundTop = surfaces.length > 0 ? -SURFACE_STEP_M : 0;
  add('ground', {
    transform: { pos: [0, round3(groundTop - 0.05), 0] },
    renderable: {
      ...primitive('box', [extent * 2, 0.1, extent * 2], GROUNDS[d.set?.ground ?? 'tarmac']),
      shadows: { receive: true },
    },
  });
  surfaces.forEach((s, i) => {
    const top = SURFACE_STEP_M * i;
    const height = top - groundTop;
    add(`surface-${i}`, {
      transform: {
        pos: [round3(s.at[0]), round3(groundTop + height / 2), round3(s.at[1])],
        ...(s.yaw !== 0 ? { rot: yawQuat(s.yaw) } : {}),
      },
      renderable: {
        ...primitive('box', [s.size[0], round3(height), s.size[1]], s.color),
        shadows: { receive: true },
      },
    });
  });
  const prim = (
    id: string,
    ref: 'box' | 'sphere' | 'cylinder',
    size: [number, number, number],
    pos: [number, number, number],
    color: string,
    yaw = 0,
  ): void =>
    add(id, {
      transform: { pos: pos.map(round3), ...(yaw !== 0 ? { rot: yawQuat(yaw) } : {}) },
      renderable: { ...primitive(ref, size, color), shadows: { cast: true, receive: true } },
    });
  // A point in a prop's own frame (x right of its facing is -x local; z toward its facing).
  const inFrame = (
    p: PlannedProp,
    lx: number,
    ly: number,
    lz: number,
  ): [number, number, number] => {
    const c = Math.cos(p.yaw);
    const s = Math.sin(p.yaw);
    return [p.at[0] + lx * c + lz * s, ly, p.at[1] - lx * s + lz * c];
  };
  for (const raw of props) {
    const p = plannedProps.find((q) => q.id === raw.id) as PlannedProp;
    if (isModel(raw)) continue; // drawn by the player from the host's content
    if (isBuilding(raw)) {
      const [w, h, dp] = p.size;
      const wall = raw.building.wall ?? '#d9d4c7';
      const roof = raw.building.roof ?? '#4a4f57';
      const trim = raw.building.trim ?? '#2f3338';
      prim(raw.id, 'box', [w, h, dp], inFrame(p, 0, h / 2, 0), wall, p.yaw);
      prim(
        `${raw.id}-roof`,
        'box',
        [w + 0.5, 0.35, dp + 0.5],
        inFrame(p, 0, h + 0.17, 0),
        roof,
        p.yaw,
      );
      prim(
        `${raw.id}-plinth`,
        'box',
        [w + 0.08, 0.3, dp + 0.08],
        inFrame(p, 0, 0.15, 0),
        trim,
        p.yaw,
      );
      if (raw.building.windows !== false) {
        prim(
          `${raw.id}-windows`,
          'box',
          [w * 0.72, Math.min(1.6, h * 0.28), 0.08],
          inFrame(p, w * 0.08, Math.min(1.6, h * 0.28) / 2 + 0.9, dp / 2 + 0.03),
          '#3d5566',
          p.yaw,
        );
      }
      if (raw.building.door !== false) {
        prim(
          `${raw.id}-door`,
          'box',
          [1.2, 2.3, 0.1],
          inFrame(p, -w * 0.36, 1.15, dp / 2 + 0.04),
          trim,
          p.yaw,
        );
      }
      continue;
    }
    const s = p.size;
    const color = raw.color ?? PROP_SHAPES[raw.shape].color;
    const [x, , zz] = [p.at[0], 0, p.at[1]];
    const ref = ['sphere', 'ball', 'rock'].includes(raw.shape)
      ? 'sphere'
      : ['cylinder', 'tower', 'fountain', 'lamp'].includes(raw.shape)
        ? 'cylinder'
        : 'box';
    if (raw.shape === 'tree') {
      prim(
        `${raw.id}-trunk`,
        'cylinder',
        [s[0] * 0.15, s[1] * 0.5, s[2] * 0.15],
        [x, s[1] * 0.25, zz],
        '#7a5230',
      );
      prim(raw.id, 'sphere', [s[0], s[1] * 0.55, s[2]], [x, s[1] * 0.72, zz], color);
    } else prim(raw.id, ref, s, [x, s[1] / 2, zz], color, p.yaw);
  }
  for (const c of cast) {
    const raw = castById.get(c.id) as SetPieceCastMember;
    add(c.id, {
      transform: { pos: [round3(c.start[0]), 0, round3(c.start[1])], rot: yawQuat(c.yaw) },
      renderable: { kind: 'figure', ref: 'figure', lod: 0, shadows: { cast: true, receive: true } },
      figure: raw.figure,
    });
  }
  const scene: SceneManifest = {
    format: 'molen/scene@3',
    name: slug(d.name, 'set-piece'),
    seed: d.seed ?? d.name,
    tickRate: TICK_RATE,
    lateCommands: 'rewrite',
    keyframeInterval: 60,
    prefabs: {},
    entities: entities as SceneManifest['entities'],
    scripts: [],
    commands: {},
    components: {},
    camera: { mode: 'fixed', position: [0, 6, 16], lookAt: [0, 1, 0], fov: 40 },
  };
  return {
    ok: true,
    plan: {
      name: d.name,
      seed: d.seed ?? d.name,
      view: d.view ?? -20,
      scene,
      cast,
      props: plannedProps,
      models,
      boards,
      beats,
      marks,
    },
  };
}

function label(doc: unknown): string {
  const name = (doc as { name?: unknown } | null)?.name;
  return typeof name === 'string' ? `set piece "${name}"` : 'set piece';
}

/**
 * Validate a set piece and stage it: a data-only scene@3 with the set dressed and the cast on
 * their marks (no camera track: the director shoots it), and the plan of its beats.
 */
export function compileSetPiece(doc: unknown): CompileSetPieceResult {
  const r = plan(doc);
  if (!r.ok) return { ok: false, issues: r.issues, formatted: formatIssues(label(doc), r.issues) };
  const p = r.plan;
  return {
    ok: true,
    scene: p.scene,
    plan: p,
    info: {
      beats: p.beats.length,
      lines: p.beats.filter((b) => b.kind === 'line').length,
      seconds: Math.round(p.beats.reduce((sum, b) => sum + b.seconds, 0) * 10) / 10,
      cast: p.cast.map((c) => c.id),
    },
  };
}

/** Seconds a plan lasts when nobody moves it on. */
export function setPieceSeconds(plan: Pick<SetPiecePlan, 'beats'>): number {
  return plan.beats.reduce((sum, b) => sum + b.seconds, 0);
}

/** Ticks per second the compiled scene runs at. */
export const SET_PIECE_TICK_RATE: number = TICK_RATE;
