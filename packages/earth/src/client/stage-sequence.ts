/**
 * `molen/earth-sequence@1`: a short staged scene in the Earth view, as data. A host (or a model
 * writing for one) names the cast (entity types moving along keyframed latitude/longitude paths),
 * the shots (cameras over time ranges, each on a subject), what happens to the player meanwhile,
 * and named markers to hear as it plays. `view.stage.play(doc)` performs it over the live map;
 * `view.stage.runwayDeparture` / `runwayArrival` write ones for an airliner at a runway.
 *
 * The vocabulary follows molen-stage's films where they mean the same thing: `cast`, `shots` that
 * start `at` a second and cut to the next, `on` naming a shot's subject, lints that return
 * `severity: 'notice'` issues. Where a film works in set meters, a sequence works on the Earth:
 * places are latitude/longitude, altitudes carry an explicit datum (`ground` or `sea`), angles are
 * degrees (headings compass degrees, clockwise from north) so a document reads the way people talk
 * about aircraft.
 *
 * This module is pure data and checks: the zod schema (registered with molen-schema's registry as
 * `earth-sequence`, so `validateByKind` and JSON Schema emission see it), `validateEarthSequence`
 * (schema plus cross-field rules: unknown subjects, key order), `lintEarthSequence` (what a viewer
 * would notice: subjects absent from their shot or too far to see, gaps between shots, keys under
 * the ground, implausible speeds) and the primer. Paths are evaluated in stage-path.ts, played in
 * stage.ts.
 *
 * Related: stage-path.ts, stage-shots.ts, stage-runway.ts, stage.ts, docs-src/guide/earth-staging.md.
 */

import {
  AIRCRAFT_LIGHT_GROUPS,
  type AircraftLightGroup,
  getSchema,
  type JsonValue,
  nearest,
  registerSchema,
  type ValidationIssue,
  validateByKind,
} from '@bendyline/molen-schema';
import { z } from 'zod';

/** The format id a sequence document carries. */
export const EARTH_SEQUENCE_FORMAT = 'molen/earth-sequence@1';

/** What an altitude is measured from: the drawn ground under the point, or mean sea level. */
export type EarthSequenceDatum = 'ground' | 'sea';

/** A place on the Earth, for a camera or a look target. */
export interface EarthSequencePlace {
  latitude: number;
  longitude: number;
  /** Meters above the datum (default 1.7 above the ground: a person's eyes). */
  altitude?: number;
  /** What `altitude` is measured from (default `ground`). */
  datum?: EarthSequenceDatum;
}

/** One keyframe of a cast member's path. */
export interface EarthSequenceKey {
  /** Seconds from the start of the sequence. */
  t: number;
  latitude: number;
  longitude: number;
  /** Meters above the datum (default 0). */
  altitude?: number;
  /** What `altitude` is measured from (default: the member's `datum`, else `ground`). */
  datum?: EarthSequenceDatum;
  /** Compass degrees the nose points; a path that never gives one faces its way of travel. */
  heading?: number;
  /** Degrees nose up; a path that never gives one climbs and descends along its slope. */
  pitch?: number;
  /** Degrees right wing down; a path that never gives one banks into its turns. */
  roll?: number;
  /** Landing gear from this key on (an aircraft's legs travel at its own rate). Default down. */
  gear?: 'up' | 'down';
  /** Flap setting from this key on, 0 up to 1 fully down (travels at the type's rate). */
  flaps?: number;
  /** Engine power, 0 idle to 1 full, eased between keys: propellers, fans and engine sound. */
  throttle?: number;
  /**
   * Light switches from this key on (`nav`, `beacon`, `strobe`, `landing`, `taxi`, `logo`,
   * `cabin`). Switches no key has set follow the flight as a crew would work them.
   */
  lights?: Partial<Record<AircraftLightGroup, boolean>>;
}

/** Someone or something in the sequence. */
export interface EarthSequenceCast {
  /** A name for it, used by shots. */
  id: string;
  /** Entity type from the content packs, e.g. `molen.entities.aircraft.airbus_a320neo`. */
  type: string;
  /** A variant of the type's livery component. */
  livery?: string;
  /** Less than 1 draws it see-through and without a shadow: a ghost of an earlier run (default 1). */
  opacity?: number;
  /** The datum of keys that give none (default `ground`). */
  datum?: EarthSequenceDatum;
  /** Where it is, in time order. It is drawn from its first key's time to its last's. */
  path: EarthSequenceKey[];
}

interface ShotTiming {
  /** Second the shot starts; each shot cuts to the next. */
  at: number;
  /** Second it ends, when earlier than the next shot (then the view's own camera shows). */
  until?: number;
}

/** A camera behind (or around) a cast member, riding with it. */
export interface EarthSequenceFollowShot extends ShotTiming {
  kind: 'follow';
  on: string;
  /** Meters from the subject (default: by its size, about three of its lengths). */
  distance?: number;
  /** Meters above the subject (default a fifth of `distance`). */
  height?: number;
  /** Degrees around the subject from behind it: 0 behind, 90 its right side, 180 ahead. */
  angle?: number;
}

/** A camera standing at one place, turning to keep a cast member in view. */
export interface EarthSequenceSpectatorShot extends ShotTiming {
  kind: 'spectator';
  on: string;
  from: EarthSequencePlace;
}

/** A camera standing beside the subject's way ahead, watching it come and go by (the V fly-by). */
export interface EarthSequenceFlybyShot extends ShotTiming {
  kind: 'flyby';
  on: string;
}

/** A camera that does not move or turn. */
export interface EarthSequenceFixedShot extends ShotTiming {
  kind: 'fixed';
  from: EarthSequencePlace;
  /** A place to look at, or a compass heading and pitch, in degrees. */
  look: EarthSequencePlace | { heading: number; pitch?: number };
  /** The cast member it is about, for lints. */
  on?: string;
}

/** One key of a `track` shot. */
export interface EarthSequenceTrackKey extends EarthSequencePlace {
  /** Seconds from the start of the sequence. */
  t: number;
  /** Where to look from this key: a place, or (default) the shot's `on` subject. */
  look?: EarthSequencePlace;
}

/** A camera moving along keyframes of its own. */
export interface EarthSequenceTrackShot extends ShotTiming {
  kind: 'track';
  /** The cast member the camera looks at between keys that give no `look`. */
  on?: string;
  /** `smooth` (default) eases through the keys, `linear` runs straight between them. */
  easing?: 'smooth' | 'linear';
  keys: EarthSequenceTrackKey[];
}

/** A camera over a time range. */
export type EarthSequenceShot =
  | EarthSequenceFollowShot
  | EarthSequenceSpectatorShot
  | EarthSequenceFlybyShot
  | EarthSequenceFixedShot
  | EarthSequenceTrackShot;

/** A moment the host hears as a `stage` event with `marker`. */
export interface EarthSequenceMarker {
  at: number;
  name: string;
}

/** A `molen/earth-sequence@1` document. */
export interface EarthSequenceDoc {
  format: 'molen/earth-sequence@1';
  name: string;
  /** Seconds (default: the last key, shot end or marker). */
  length?: number;
  /** The view key (V) or the interact key (R) ends it early (default true). */
  skippable?: boolean;
  /**
   * `hold` (default): the walker stands where they are and travel input is swallowed while it
   * plays. `free`: the player keeps control (shots still take the camera while they run).
   */
  player?: 'hold' | 'free';
  /** Seconds the view fades from black at the start and to black at the end (needs a shade). */
  fade?: { in?: number; out?: number };
  cast: EarthSequenceCast[];
  shots?: EarthSequenceShot[];
  markers?: EarthSequenceMarker[];
}

const latitude = z.number().min(-90).max(90).describe('Degrees north.');
const longitude = z.number().min(-180).max(180).describe('Degrees east.');
const seconds = z.number().min(0).max(600).describe('Seconds from the start of the sequence.');
const datum = z
  .enum(['ground', 'sea'])
  .describe('What the altitude is measured from: the ground under the point, or sea level.');
const altitude = z.number().min(-500).max(20_000).describe('Meters above the datum.');
const placeShape = {
  latitude,
  longitude,
  altitude: altitude.optional().describe('Meters above the datum (default 1.7 above the ground).'),
  datum: datum.optional().describe('What the altitude is measured from (default ground).'),
};
const place = z.strictObject(placeShape).describe('A place on the Earth.');
const lights = z
  .partialRecord(z.enum(AIRCRAFT_LIGHT_GROUPS), z.boolean())
  .describe('Light switches from this key on: nav, beacon, strobe, landing, taxi, logo, cabin.');
const key = z.strictObject({
  t: seconds,
  latitude,
  longitude,
  altitude: altitude.optional(),
  datum: datum.optional().describe("What the altitude is measured from (default: the member's)."),
  heading: z
    .number()
    .describe('Compass degrees the nose points (default: the way it travels).')
    .optional(),
  pitch: z
    .number()
    .min(-90)
    .max(90)
    .describe('Degrees nose up (default: the path slope).')
    .optional(),
  roll: z
    .number()
    .min(-180)
    .max(180)
    .describe('Degrees right wing down (default: banks into turns).')
    .optional(),
  gear: z.enum(['up', 'down']).describe('Landing gear from this key on.').optional(),
  flaps: z
    .number()
    .min(0)
    .max(1)
    .describe('Flap setting from this key on, 0 up to 1 down.')
    .optional(),
  throttle: z
    .number()
    .min(0)
    .max(1)
    .describe('Engine power, 0 idle to 1 full, eased between keys.')
    .optional(),
  lights: lights.optional(),
});
const timing = {
  at: seconds.describe('Second the shot starts; each shot cuts to the next.'),
  until: seconds.describe('Second it ends, if before the next shot.').optional(),
};
const subject = z.string().min(1).describe('The cast member the shot is on.');
const shot = z.discriminatedUnion('kind', [
  z.strictObject({
    kind: z.literal('follow').describe('A camera riding behind the subject.'),
    ...timing,
    on: subject,
    distance: z.number().positive().max(5_000).describe('Meters from the subject.').optional(),
    height: z.number().min(-1_000).max(5_000).describe('Meters above the subject.').optional(),
    angle: z
      .number()
      .describe('Degrees around the subject from behind: 90 is its right side.')
      .optional(),
  }),
  z.strictObject({
    kind: z.literal('spectator').describe('A camera at one place, turning to watch the subject.'),
    ...timing,
    on: subject,
    from: place.describe('Where the camera stands.'),
  }),
  z.strictObject({
    kind: z.literal('flyby').describe('A camera beside the way ahead, watching the subject pass.'),
    ...timing,
    on: subject,
  }),
  z.strictObject({
    kind: z.literal('fixed').describe('A camera that does not move or turn.'),
    ...timing,
    from: place.describe('Where the camera stands.'),
    look: z
      .union([
        place,
        z.strictObject({
          heading: z.number().describe('Compass degrees.'),
          pitch: z.number().min(-90).max(90).describe('Degrees above the horizon.').optional(),
        }),
      ])
      .describe('A place to look at, or a heading and pitch.'),
    on: subject.optional(),
  }),
  z.strictObject({
    kind: z.literal('track').describe('A camera moving along keyframes of its own.'),
    ...timing,
    on: subject.describe('The cast member to look at between keys without a look.').optional(),
    easing: z
      .enum(['smooth', 'linear'])
      .describe('How it moves between keys (default smooth).')
      .optional(),
    keys: z
      .array(
        z.strictObject({
          t: seconds,
          ...placeShape,
          look: place.describe('Where to look from this key (default: the subject).').optional(),
        }),
      )
      .min(1)
      .describe('Camera keyframes in time order.'),
  }),
]);

/** The zod schema of `molen/earth-sequence@1`. */
export const earthSequenceSchema: z.ZodType<EarthSequenceDoc> = z.strictObject({
  format: z.literal(EARTH_SEQUENCE_FORMAT).describe("Always 'molen/earth-sequence@1'."),
  name: z.string().min(1).describe('What it shows, e.g. "Departure from runway 16R".'),
  length: z
    .number()
    .positive()
    .max(600)
    .describe('Seconds (default: its last key, shot or marker).')
    .optional(),
  skippable: z
    .boolean()
    .describe('The view key or the interact key ends it early (default true).')
    .optional(),
  player: z
    .enum(['hold', 'free'])
    .describe(
      'hold (default): the walker stands still and travel input is swallowed; free: the player keeps control.',
    )
    .optional(),
  fade: z
    .strictObject({
      in: z.number().min(0).max(10).describe('Seconds from black at the start.').optional(),
      out: z.number().min(0).max(10).describe('Seconds to black at the end.').optional(),
    })
    .describe('Fades through black over a shade element.')
    .optional(),
  cast: z
    .array(
      z.strictObject({
        id: z.string().min(1).describe('A name for it, used by shots.'),
        type: z.string().min(1).describe('Entity type from the content packs.'),
        livery: z.string().min(1).describe('A variant of the type’s livery.').optional(),
        opacity: z
          .number()
          .min(0.05)
          .max(1)
          .describe('Less than 1 draws it see-through and without a shadow (default 1).')
          .optional(),
        datum: datum.optional().describe('Datum of keys that give none (default ground).'),
        path: z.array(key).min(1).max(512).describe('Keyframes in time order.'),
      }),
    )
    .max(16)
    .describe('What moves.'),
  shots: z.array(shot).max(64).describe('Cameras over time, in order of `at`.').optional(),
  markers: z
    .array(
      z.strictObject({
        at: seconds.describe('Second it is reached.'),
        name: z.string().min(1).describe('What the host hears.'),
      }),
    )
    .max(64)
    .describe('Moments the host hears as stage events.')
    .optional(),
}) as unknown as z.ZodType<EarthSequenceDoc>;

/** The length a sequence plays for, in seconds. */
export function earthSequenceLength(doc: EarthSequenceDoc): number {
  if (doc.length !== undefined) return doc.length;
  let end = 0;
  for (const member of doc.cast) end = Math.max(end, member.path.at(-1)?.t ?? 0);
  for (const shot of doc.shots ?? []) {
    end = Math.max(end, shot.until ?? shot.at);
    if (shot.kind === 'track') end = Math.max(end, shot.keys.at(-1)?.t ?? 0);
  }
  for (const marker of doc.markers ?? []) end = Math.max(end, marker.at);
  return end;
}

/** The time a shot ends: its `until`, the next shot's `at`, or the end of the sequence. */
export function earthShotEnd(doc: EarthSequenceDoc, index: number): number {
  const shots = doc.shots ?? [];
  const shot = shots[index];
  if (shot === undefined) return 0;
  const next = shots[index + 1]?.at ?? earthSequenceLength(doc);
  return Math.min(shot.until ?? next, next);
}

function issue(path: string, code: string, message: string, hint?: string): ValidationIssue {
  return { path, code, message, ...(hint !== undefined ? { hint } : {}) };
}

/** Rules zod cannot say: names that must exist, keys in time order, shots in order. */
function crossIssues(data: unknown): ValidationIssue[] {
  const doc = data as EarthSequenceDoc;
  const out: ValidationIssue[] = [];
  const ids = new Set<string>();
  doc.cast.forEach((member, i) => {
    if (ids.has(member.id))
      out.push(issue(`/cast/${i}/id`, 'duplicate_id', `"${member.id}" is in the cast twice.`));
    ids.add(member.id);
    member.path.forEach((k, j) => {
      const previous = member.path[j - 1];
      if (previous !== undefined && !(k.t > previous.t))
        out.push(
          issue(
            `/cast/${i}/path/${j}/t`,
            'keys_out_of_order',
            `key ${j} of "${member.id}" at ${k.t} s does not come after key ${j - 1} at ${previous.t} s`,
            'give each key a later t than the one before',
          ),
        );
    });
  });
  const known = [...ids];
  const unknown = (path: string, name: string): void => {
    const near = nearest(name, known);
    out.push(
      issue(
        path,
        'unknown_name',
        `"${name}" is not in the cast.`,
        near !== undefined ? `did you mean "${near}"?` : undefined,
      ),
    );
  };
  (doc.shots ?? []).forEach((shot, i) => {
    if (shot.on !== undefined && !ids.has(shot.on)) unknown(`/shots/${i}/on`, shot.on);
    const previous = doc.shots?.[i - 1];
    if (previous !== undefined && shot.at < previous.at)
      out.push(
        issue(
          `/shots/${i}/at`,
          'shots_out_of_order',
          `shot ${i} at ${shot.at} s starts before shot ${i - 1} at ${previous.at} s`,
          'list shots in the order they start',
        ),
      );
    if (shot.until !== undefined && !(shot.until > shot.at))
      out.push(issue(`/shots/${i}/until`, 'empty_shot', `shot ${i} ends before it starts`));
    if (shot.kind === 'track')
      shot.keys.forEach((k, j) => {
        const before = shot.keys[j - 1];
        if (before !== undefined && !(k.t > before.t))
          out.push(
            issue(
              `/shots/${i}/keys/${j}/t`,
              'keys_out_of_order',
              `camera key ${j} at ${k.t} s does not come after key ${j - 1} at ${before.t} s`,
            ),
          );
        if (k.look === undefined && shot.on === undefined)
          out.push(
            issue(
              `/shots/${i}/keys/${j}/look`,
              'nothing_to_look_at',
              `camera key ${j} has no look, and the shot is on nobody`,
              'give the key a look, or the shot an on',
            ),
          );
      });
  });
  return out;
}

const EXAMPLE: EarthSequenceDoc = {
  format: EARTH_SEQUENCE_FORMAT,
  name: 'A low pass over the field',
  cast: [
    {
      id: 'plane',
      type: 'molen.entities.aircraft.p51d',
      datum: 'ground',
      path: [
        { t: 0, latitude: 47.53, longitude: -122.3, altitude: 120, gear: 'up', throttle: 0.9 },
        { t: 8, latitude: 47.545, longitude: -122.3, altitude: 40 },
        { t: 14, latitude: 47.56, longitude: -122.3, altitude: 150 },
      ],
    },
  ],
  shots: [
    {
      at: 0,
      kind: 'spectator',
      on: 'plane',
      from: { latitude: 47.546, longitude: -122.297, altitude: 2 },
    },
    { at: 10, kind: 'follow', on: 'plane', distance: 40 },
  ],
  markers: [{ at: 8, name: 'overhead' }],
};

if (getSchema('earth-sequence') === undefined)
  registerSchema('earth-sequence', earthSequenceSchema, {
    id: EARTH_SEQUENCE_FORMAT,
    title: 'Earth sequence',
    description:
      'A staged scene for the Earth view: cast members on keyframed latitude/longitude paths, camera shots over time, player handling and markers, played by view.stage.',
    examples: [EXAMPLE as unknown as JsonValue],
    docsRef: 'guide/earth-staging.md',
    validate: crossIssues,
  });

/** What `validateEarthSequence` returns. */
export type EarthSequenceValidation =
  | { ok: true; value: EarthSequenceDoc }
  | { ok: false; issues: ValidationIssue[]; formatted: string };

/**
 * Check a document against the schema and the cross-field rules (every shot's subject in the
 * cast, keys and shots in time order). The value comes back parsed when it is valid.
 */
export function validateEarthSequence(doc: unknown): EarthSequenceValidation {
  const result = validateByKind('earth-sequence', doc);
  if (!result.ok) return { ok: false, issues: result.issues, formatted: result.formatted };
  return { ok: true, value: result.value as EarthSequenceDoc };
}

// --- lints: what a viewer would notice ---

const EARTH_RADIUS_M = 6_371_008.8;
const RAD = Math.PI / 180;

/** Meters between two places, on a sphere. */
function meters(a: { latitude: number; longitude: number }, b: typeof a): number {
  const dLat = (b.latitude - a.latitude) * RAD;
  const dLng = (b.longitude - a.longitude) * RAD;
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(a.latitude * RAD) * Math.cos(b.latitude * RAD) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_M * Math.asin(Math.min(1, Math.sqrt(h)));
}

/** A member's place at a time, linearly between keys (enough for lints). */
function placeAt(member: EarthSequenceCast, t: number): { latitude: number; longitude: number } {
  const path = member.path;
  const first = path[0] as EarthSequenceKey;
  if (t <= first.t) return first;
  for (let i = 1; i < path.length; i++) {
    const b = path[i] as EarthSequenceKey;
    if (t > b.t) continue;
    const a = path[i - 1] as EarthSequenceKey;
    const f = (t - a.t) / (b.t - a.t);
    return {
      latitude: a.latitude + (b.latitude - a.latitude) * f,
      longitude: a.longitude + (b.longitude - a.longitude) * f,
    };
  }
  return path.at(-1) as EarthSequenceKey;
}

/** Beyond this, an airliner is a few pixels on screen. */
const FAR_SUBJECT_M = 2_500;
/** Faster than this, nothing in the packs flies. */
const FAST_M_S = 350;
/** Faster than this on the ground, no airliner rolls. */
const FAST_GROUND_M_S = 110;

/**
 * What a viewer would notice: a shot's subject missing from part of it (before its first key or
 * after its last) or too far from a standing camera to see, stretches no shot covers (the view's
 * own camera shows there), keys under the ground, and speeds nothing reaches. Notices only (the
 * document plays either way); the validation issues when it does not validate.
 */
export function lintEarthSequence(doc: unknown): ValidationIssue[] {
  const checked = validateEarthSequence(doc);
  if (!checked.ok) return checked.issues;
  const sequence = checked.value;
  const out: ValidationIssue[] = [];
  const notice = (path: string, code: string, message: string, hint: string): void => {
    out.push({ path, code, message, hint, severity: 'notice' });
  };
  const length = earthSequenceLength(sequence);
  const cast = new Map(sequence.cast.map((member) => [member.id, member]));
  sequence.cast.forEach((member, i) => {
    member.path.forEach((k, j) => {
      const keyDatum = k.datum ?? member.datum ?? 'ground';
      if (keyDatum === 'ground' && (k.altitude ?? 0) < -0.5)
        notice(
          `/cast/${i}/path/${j}/altitude`,
          'underground',
          `"${member.id}" is ${-(k.altitude ?? 0)} m under the ground at ${k.t} s`,
          'give it an altitude of 0 or more above the ground',
        );
      const previous = member.path[j - 1];
      if (previous === undefined) return;
      const speed = meters(previous, k) / (k.t - previous.t);
      const onGround =
        (previous.datum ?? member.datum ?? 'ground') === 'ground' &&
        keyDatum === 'ground' &&
        (previous.altitude ?? 0) < 0.5 &&
        (k.altitude ?? 0) < 0.5;
      if (speed > FAST_M_S || (onGround && speed > FAST_GROUND_M_S))
        notice(
          `/cast/${i}/path/${j}`,
          'implausible_speed',
          `"${member.id}" moves ${Math.round(speed)} m/s${onGround ? ' on the ground' : ''} between ${previous.t} s and ${k.t} s`,
          'space the keys further apart in time, or closer in place',
        );
    });
  });
  const shots = sequence.shots ?? [];
  let covered = 0;
  shots.forEach((shot, i) => {
    const end = earthShotEnd(sequence, i);
    if (shot.at > covered + 0.05 && sequence.player !== 'free')
      notice(
        `/shots/${i}/at`,
        'camera_gap',
        `no shot runs from ${covered.toFixed(1)} s to ${shot.at.toFixed(1)} s: the view's own camera shows`,
        'start this shot earlier, or end the one before later',
      );
    covered = Math.max(covered, end);
    if (shot.at >= length)
      notice(
        `/shots/${i}/at`,
        'shot_past_end',
        `shot ${i} starts after the end (${length} s)`,
        'drop it, or lengthen the sequence',
      );
    const member = shot.on !== undefined ? cast.get(shot.on) : undefined;
    if (member === undefined) return;
    const first = member.path[0]?.t ?? 0;
    const last = member.path.at(-1)?.t ?? 0;
    if (shot.at < first - 0.05 || end > last + 0.05)
      notice(
        `/shots/${i}`,
        'subject_absent',
        `"${member.id}" is not there for all of the ${shot.kind} shot from ${shot.at} s to ${end.toFixed(1)} s (its path runs ${first} s to ${last} s)`,
        'start the shot later, end it sooner, or extend the path',
      );
    const from = shot.kind === 'spectator' || shot.kind === 'fixed' ? shot.from : undefined;
    if (from === undefined) return;
    let far = 0;
    let samples = 0;
    for (let t = shot.at; t <= end; t += Math.max(0.25, (end - shot.at) / 16)) {
      samples++;
      if (meters(from, placeAt(member, t)) > FAR_SUBJECT_M) far++;
    }
    if (samples > 0 && far / samples > 0.5)
      notice(
        `/shots/${i}/from`,
        'subject_far',
        `"${member.id}" is over ${FAR_SUBJECT_M / 1000} km from the camera for most of the ${shot.kind} shot at ${shot.at} s`,
        'stand the camera closer, or follow the subject',
      );
  });
  if (shots.length > 0 && covered < length - 0.05 && sequence.player !== 'free')
    notice(
      '/shots',
      'camera_gap',
      `no shot runs from ${covered.toFixed(1)} s to the end (${length.toFixed(1)} s): the view's own camera shows`,
      'end the last shot later',
    );
  (sequence.markers ?? []).forEach((marker, i) => {
    if (marker.at > length)
      notice(
        `/markers/${i}/at`,
        'marker_past_end',
        `marker "${marker.name}" comes after the end`,
        'move it inside the sequence',
      );
  });
  return out;
}

/**
 * A short primer for a language model writing a sequence: the fields, the conventions, one
 * example. Reply-ready like molen-stage's film primer.
 */
export const EARTH_SEQUENCE_PRIMER: string = `### Writing an Earth sequence (molen/earth-sequence@1)

A sequence is one JSON document that the Earth view plays over the live map: things move along paths, cameras cut between shots, the host hears markers. Places are latitude/longitude. Times are seconds from the start. Angles are degrees; headings are compass degrees (0 north, 90 east).

\`\`\`json
{ "format": "molen/earth-sequence@1", "name": "Title",
  "cast": [], "shots": [], "markers": [] }
\`\`\`

- \`cast\`: each \`{ "id", "type", "livery"?, "opacity"?, "datum"?, "path": [keys] }\`. \`type\` is an entity type from the content packs (an aircraft type animates gear, flaps, lights and engines). It is drawn from its first key's time to its last's.
- A key: \`{ "t", "latitude", "longitude", "altitude", "datum", "heading", "pitch", "roll", "gear", "flaps", "throttle", "lights" }\`; only \`t\`, \`latitude\` and \`longitude\` are required. \`altitude\` is meters above the \`datum\`: \`ground\` (the default: 0 is on the ground) or \`sea\`. Heading, pitch and roll follow the path when no key gives them. \`gear\` ("up"/"down"), \`flaps\` (0-1) and \`lights\` ({ "landing": true }) hold from their key on; \`throttle\` (0-1) eases between keys. Keys about a second apart move smoothly.
- \`shots\`: each starts \`at\` a second and cuts to the next (\`until\` ends one early). Kinds: \`follow\` (rides behind \`on\`; \`distance\`, \`height\`, \`angle\`), \`spectator\` (stands at \`from\` and turns to watch \`on\`), \`flyby\` (beside the way ahead of \`on\`), \`fixed\` (\`from\` and \`look\`: a place or { "heading", "pitch" }), \`track\` (\`keys\` of camera places, each looking at its \`look\` or at \`on\`).
- \`player\`: "hold" (default; the walker waits and keys are swallowed) or "free". \`skippable\` (default true): V or R ends it. \`fade\`: { "in": 0.5, "out": 0.5 } seconds through black.
- \`markers\`: { "at", "name" } moments the host hears.

Example: a light aircraft passes low over a field, watched from beside it, then followed.

\`\`\`json
{ "format": "molen/earth-sequence@1", "name": "Low pass",
  "cast": [ { "id": "plane", "type": "molen.entities.aircraft.p51d", "path": [
    { "t": 0, "latitude": 47.53, "longitude": -122.3, "altitude": 120, "gear": "up", "throttle": 0.9 },
    { "t": 8, "latitude": 47.545, "longitude": -122.3, "altitude": 40 },
    { "t": 14, "latitude": 47.56, "longitude": -122.3, "altitude": 150 } ] } ],
  "shots": [
    { "at": 0, "kind": "spectator", "on": "plane", "from": { "latitude": 47.546, "longitude": -122.297, "altitude": 2 } },
    { "at": 10, "kind": "follow", "on": "plane", "distance": 40 } ],
  "markers": [ { "at": 8, "name": "overhead" } ] }
\`\`\`

Reply with the JSON only, in \`\`\`json fences.
`;
