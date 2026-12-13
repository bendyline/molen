// The set-piece director: which shot each beat of a staged scene plays in. Pure and seeded, so the
// same plan, seed and frame shape always give the same cut, and a test can hold it to the rules a
// person cutting a conversation keeps:
//
// - It opens on the set (an establishing shot), then goes in to the people talking.
// - It keeps to one side of the line between two people talking (the side the establishing shot
//   was on), so each always looks the same way across the frame.
// - A speaker is seen in a single (medium or close) or over the listener's shoulder; a change of
//   whom they talk to, or someone walking on, is a two-shot or a wide one; a line about a prop or
//   a vehicle cuts to it (an insert); a long line cuts away to the listener (a reaction).
// - It never cuts to the same framing, never holds a cut shorter than `minShot`, and never puts the
//   camera inside a prop or behind one (a box test against the set) or behind someone else.
// - On a portrait frame it favours singles over two-shots, which would leave the frame half empty.
// - Each new shot moves a little: a slow push in on people, a slow drift across the set.
//
// Shots are camera poses, not instructions: `from` at the beat's start and `to` at its planned
// end, so a walker is followed and a held line simply rests on `to`.

import { azimuthOf, frameBounds, type SubjectBounds, type V3, type XZ } from './framing';
import type { PlannedBeat, PlannedProp, SetPiecePlan, SetPieceShotKind } from './set-piece';

/** A camera pose with its lens. */
export interface SetPieceCameraPose {
  position: V3;
  lookAt: V3;
  /** Vertical field of view, degrees. */
  fov: number;
}

/** One shot of the cut. */
export interface SetPieceShot {
  /** The beat it belongs to (an index into the plan's beats). */
  beat: number;
  /** Seconds into the beat it starts (0 for a beat's first shot). */
  at: number;
  kind: SetPieceShotKind;
  /** The cast members and props it is on. */
  on: string[];
  /** The camera as the shot starts, and as its beat's planned time ends. */
  from: SetPieceCameraPose;
  to: SetPieceCameraPose;
  /** A cut (true), or the previous shot carrying on into this beat (false). */
  cut: boolean;
}

export interface DirectOptions {
  /** Seed for the director's choices (default the plan's). */
  seed?: string;
  /** Width over height of the frame (default 16:9). */
  aspect?: number;
  /** Shortest a cut shot may be held, seconds (default 1.6). */
  minShot?: number;
  /**
   * A host's own test that nothing stands between a camera and what it films (set-frame points):
   * a set piece filmed on location keeps its cameras out of and from behind the real buildings
   * around it, which the plan knows nothing of. False refuses the camera as a prop in the way would.
   */
  sight?: (from: V3, to: V3) => boolean;
}

/** How far a set piece's establishing shot looks down on the set, degrees. */
const ESTABLISHING_ELEVATION = 16;

const LENS: Readonly<Record<SetPieceShotKind, number>> = {
  establishing: 44,
  wide: 42,
  'two-shot': 36,
  medium: 32,
  close: 28,
  'over-the-shoulder': 34,
  insert: 36,
  reaction: 30,
  behind: 50,
};

type Rng = () => number;
/** A small seeded generator (mulberry32 over an FNV-1a hash of the seed). */
function rngFor(seed: string): Rng {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  let a = h >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const round3 = (v: number): number => Math.round(v * 1000) / 1000;
const r3 = (v: V3): V3 => [round3(v[0]), round3(v[1]), round3(v[2])];
const sub2 = (a: XZ, b: XZ): XZ => [a[0] - b[0], a[1] - b[1]];
const len2 = (a: XZ): number => Math.hypot(a[0], a[1]);
const norm2 = (a: XZ): XZ => {
  const l = len2(a) || 1;
  return [a[0] / l, a[1] / l];
};

/** A cast member's box at a ground point. */
function personBounds(at: XZ, height: number): SubjectBounds {
  return { c: [at[0], height / 2, at[1]], w: 0.55, depth: 0.45, h: height, minY: 0 };
}

/** A prop's axis-aligned box (its turned footprint). */
function propBounds(p: PlannedProp): SubjectBounds {
  const c = Math.abs(Math.cos(p.yaw));
  const s = Math.abs(Math.sin(p.yaw));
  const w = p.size[0] * c + p.size[2] * s;
  const d = p.size[0] * s + p.size[2] * c;
  return { c: [p.at[0], p.y + p.size[1] / 2, p.at[1]], w, depth: d, h: p.size[1], minY: p.y };
}

function unionBounds(list: SubjectBounds[]): SubjectBounds {
  let minX = Number.POSITIVE_INFINITY;
  let maxX = Number.NEGATIVE_INFINITY;
  let minZ = Number.POSITIVE_INFINITY;
  let maxZ = Number.NEGATIVE_INFINITY;
  let minY = Number.POSITIVE_INFINITY;
  let maxY = Number.NEGATIVE_INFINITY;
  for (const b of list) {
    minX = Math.min(minX, b.c[0] - b.w / 2);
    maxX = Math.max(maxX, b.c[0] + b.w / 2);
    minZ = Math.min(minZ, b.c[2] - b.depth / 2);
    maxZ = Math.max(maxZ, b.c[2] + b.depth / 2);
    minY = Math.min(minY, b.minY);
    maxY = Math.max(maxY, b.minY + b.h);
  }
  return {
    c: [(minX + maxX) / 2, (minY + maxY) / 2, (minZ + maxZ) / 2],
    w: maxX - minX,
    depth: maxZ - minZ,
    h: maxY - minY,
    minY,
  };
}

/** Does the segment from `a` to `b` pass through the prop's turned box (grown by `pad`)? */
function segmentHitsProp(p: PlannedProp, a: V3, b: V3, pad = 0): boolean {
  const c = Math.cos(p.yaw);
  const s = Math.sin(p.yaw);
  const toLocal = (q: V3): V3 => {
    const dx = q[0] - p.at[0];
    const dz = q[2] - p.at[1];
    return [dx * c - dz * s, q[1] - (p.y + p.size[1] / 2), dx * s + dz * c];
  };
  const A = toLocal(a);
  const B = toLocal(b);
  const h: V3 = [p.size[0] / 2 + pad, p.size[1] / 2 + pad, p.size[2] / 2 + pad];
  let t0 = 0;
  let t1 = 1;
  for (let k = 0; k < 3; k++) {
    const d = (B[k] as number) - (A[k] as number);
    const lo = -(h[k] as number);
    const hi = h[k] as number;
    if (Math.abs(d) < 1e-9) {
      if ((A[k] as number) < lo || (A[k] as number) > hi) return false;
      continue;
    }
    let u = (lo - (A[k] as number)) / d;
    let v = (hi - (A[k] as number)) / d;
    if (u > v) [u, v] = [v, u];
    t0 = Math.max(t0, u);
    t1 = Math.min(t1, v);
    if (t0 > t1) return false;
  }
  return true;
}

/** Is the point inside the prop's turned box (grown by `pad`)? */
function insideProp(p: PlannedProp, q: V3, pad: number): boolean {
  return segmentHitsProp(p, q, q, pad);
}

/** Does someone stand between the camera and a point (a cylinder of radius r)? */
function personBlocks(at: XZ, height: number, a: V3, b: V3, r = 0.28): boolean {
  const ax = a[0] - at[0];
  const az = a[2] - at[1];
  const dx = b[0] - a[0];
  const dz = b[2] - a[2];
  const dd = dx * dx + dz * dz;
  const t = dd < 1e-9 ? 0 : Math.max(0, Math.min(1, -(ax * dx + az * dz) / dd));
  if (t <= 0.02 || t >= 0.98) return false;
  const px = ax + dx * t;
  const pz = az + dz * t;
  const y = a[1] + (b[1] - a[1]) * t;
  return px * px + pz * pz < r * r && y > 0 && y < height;
}

interface Stage {
  plan: SetPiecePlan;
  beat: PlannedBeat;
  where: Record<string, XZ>;
  /** The host's sight test (DirectOptions.sight). */
  sight?: ((from: V3, to: V3) => boolean) | undefined;
}

/** Everyone's box (people and props) by id at a moment of a beat. */
function boundsOf(stage: Stage, id: string): SubjectBounds | undefined {
  const at = stage.where[id];
  const cast = stage.plan.cast.find((c) => c.id === id);
  if (cast !== undefined && at !== undefined) return personBounds(at, cast.height);
  const prop = stage.plan.props.find((p) => p.id === id);
  return prop !== undefined ? propBounds(prop) : undefined;
}

function heightOf(plan: SetPiecePlan, id: string): number {
  return plan.cast.find((c) => c.id === id)?.height ?? 1.75;
}

/** Whether a camera pose is clear: not inside a prop or a person, nothing between it and its subjects' heads. */
function clear(
  stage: Stage,
  pose: { position: V3; lookAt?: V3 },
  subjects: string[],
  kind?: SetPieceShotKind,
): boolean {
  const { plan, where } = stage;
  // In a shot on people (not over someone's shoulder, which is meant to show it), nobody else
  // stands much nearer the camera inside the frame: a stranger's back is not a two-shot.
  if (
    pose.lookAt !== undefined &&
    kind !== 'over-the-shoulder' &&
    kind !== 'wide' &&
    kind !== 'establishing' &&
    kind !== 'behind'
  ) {
    const fx = pose.lookAt[0] - pose.position[0];
    const fz = pose.lookAt[2] - pose.position[2];
    const reach = Math.hypot(fx, fz) || 1;
    for (const c of plan.cast) {
      const at = where[c.id];
      if (at === undefined || subjects.includes(c.id) || !stage.beat.onStage.includes(c.id))
        continue;
      const vx = at[0] - pose.position[0];
      const vz = at[1] - pose.position[2];
      const depth = (vx * fx + vz * fz) / reach;
      const across = Math.abs(vx * fz - vz * fx) / reach;
      if (depth > 0.3 && depth < reach * 0.8 && across < depth * 0.55) return false;
    }
  }
  for (const p of plan.props) if (insideProp(p, pose.position, 0.35)) return false;
  if (pose.position[1] < 0.4) return false;
  for (const c of plan.cast) {
    const at = where[c.id];
    if (at === undefined || !stage.beat.onStage.includes(c.id)) continue;
    if (
      Math.hypot(pose.position[0] - at[0], pose.position[2] - at[1]) < 0.45 &&
      pose.position[1] < c.height + 0.2
    )
      return false;
  }
  for (const id of subjects) {
    const b = boundsOf(stage, id);
    if (b === undefined) continue;
    const isPerson = plan.cast.some((c) => c.id === id);
    const target: V3 = isPerson ? [b.c[0], b.minY + b.h * 0.88, b.c[2]] : b.c;
    for (const p of plan.props) {
      if (p.id === id) continue;
      if (segmentHitsProp(p, pose.position, target, -0.05)) return false;
    }
    for (const c of plan.cast) {
      if (c.id === id || subjects.includes(c.id) || !stage.beat.onStage.includes(c.id)) continue;
      const at = where[c.id];
      if (at !== undefined && personBlocks(at, c.height, pose.position, target)) return false;
    }
    if (stage.sight !== undefined && !stage.sight(pose.position, target)) return false;
  }
  return true;
}

/** The unit normal of the line from a to b on the given side (+1 or -1). */
function sideNormal(a: XZ, b: XZ, side: number): XZ {
  const d = norm2(sub2(b, a));
  return [-d[1] * side, d[0] * side];
}

/** Turn unit direction `d` toward unit side vector `n` by `angle` radians. */
function bend(d: XZ, n: XZ, angle: number): XZ {
  return norm2([
    d[0] * Math.cos(angle) + n[0] * Math.sin(angle),
    d[1] * Math.cos(angle) + n[1] * Math.sin(angle),
  ]);
}

interface Candidate {
  kind: SetPieceShotKind;
  on: string[];
  pose: { position: V3; lookAt: V3 };
}

/**
 * Shoot a plan: one or more shots per beat (a beat carried on from the one before by a shot with
 * `cut: false`; a beat with no time of its own has none). See the file comment for the rules.
 */
export function directSetPiece(plan: SetPiecePlan, options: DirectOptions = {}): SetPieceShot[] {
  const rng = rngFor(`${options.seed ?? plan.seed}|${plan.name}`);
  const aspect = options.aspect ?? 16 / 9;
  const portrait = aspect < 1;
  const minShot = options.minShot ?? 1.6;
  const shots: SetPieceShot[] = [];
  /** The side of each pair's line the camera keeps to (+1 or -1), by "a|b" sorted. */
  const sides = new Map<string, number>();
  const pairKey = (a: string, b: string): string => (a < b ? `${a}|${b}` : `${b}|${a}`);
  const preferAz = plan.view;
  const preferDir: XZ = [
    Math.sin((preferAz * Math.PI) / 180),
    Math.cos((preferAz * Math.PI) / 180),
  ];
  let previous: SetPieceShot | undefined;

  const lensOf = (kind: SetPieceShotKind): number =>
    portrait ? Math.min(60, LENS[kind] * 1.35) : LENS[kind];
  const frameOpts = (kind: SetPieceShotKind) => ({ fov: lensOf(kind), aspect });

  /** The side of a pair's line the camera keeps to, fixed the first time the pair is shot. */
  const sideFor = (a: string, b: string, where: Record<string, XZ>): number => {
    const key = pairKey(a, b);
    const known = sides.get(key);
    if (known !== undefined) return known;
    const [first, second] = a < b ? [a, b] : [b, a];
    const pa = where[first] as XZ;
    const pb = where[second] as XZ;
    const n = sideNormal(pa, pb, 1);
    // The side the camera has been looking from (the establishing shot's), else the plan's view.
    const cam = previous?.from.position;
    const mid: XZ = [(pa[0] + pb[0]) / 2, (pa[1] + pb[1]) / 2];
    const look: XZ = cam !== undefined ? norm2(sub2([cam[0], cam[2]], mid)) : preferDir;
    const side = look[0] * n[0] + look[1] * n[1] >= 0 ? 1 : -1;
    sides.set(key, side);
    return side;
  };
  /** The side normal for a pair, pointing from the line to the camera's side. */
  const normalFor = (a: string, b: string, where: Record<string, XZ>): XZ => {
    const [first, second] = a < b ? [a, b] : [b, a];
    return sideNormal(where[first] as XZ, where[second] as XZ, sideFor(a, b, where));
  };

  const establishing = (stage: Stage): Candidate => {
    const people = stage.beat.onStage
      .map((id) => boundsOf(stage, id))
      .filter((b): b is SubjectBounds => b !== undefined);
    const set = stage.plan.props
      .filter((p) => p.kind !== 'shape' || p.size[1] > 1.5)
      .map(propBounds);
    const all = unionBounds([...people, ...set]);
    const kind: SetPieceShotKind = 'establishing';
    // Look at the people with the set behind them: the box is the set's, the aim is shifted to the cast.
    // Lower than a film's establishing shot (28 degrees): looking that far down on a set tens of
    // meters across, the frame held only ground, a stage in a void; at 16 the sky shows over it.
    const wideSet = !(people.length > 0 && all.w < 30);
    const pose = frameBounds(all, wideSet ? 'establishing' : 'wide', preferAz, {
      ...frameOpts(kind),
      ...(wideSet ? { elevation: ESTABLISHING_ELEVATION } : {}),
    });
    return { kind, on: stage.beat.onStage, pose };
  };

  /** Everyone named, from the side the camera has been on (the plan's view to begin with). */
  const wide = (stage: Stage, ids: string[], jitter = 0): Candidate => {
    const list = ids
      .map((id) => boundsOf(stage, id))
      .filter((b): b is SubjectBounds => b !== undefined);
    const box = unionBounds(list);
    const az =
      (previous !== undefined
        ? azimuthOf([previous.from.position[0], previous.from.position[2]], [box.c[0], box.c[2]])
        : preferAz) + jitter;
    return { kind: 'wide', on: ids, pose: frameBounds(box, 'wide', az, frameOpts('wide')) };
  };

  /**
   * Two people from square to the line between them (turned `jitter` degrees), chest up, with room
   * beside each so neither is cut by the frame's edge.
   */
  const twoShot = (stage: Stage, a: string, b: string, jitter: number): Candidate => {
    const where = stage.where;
    const pa = where[a] as XZ;
    const pb = where[b] as XZ;
    const n = normalFor(a, b, where);
    const turn = (jitter * Math.PI) / 180;
    const dir: XZ = [
      n[0] * Math.cos(turn) - n[1] * Math.sin(turn),
      n[0] * Math.sin(turn) + n[1] * Math.cos(turn),
    ];
    const ha = heightOf(stage.plan, a);
    const hb = heightOf(stage.plan, b);
    const h = (ha + hb) / 2;
    const fov = lensOf('two-shot');
    const tanH = Math.tan((fov * Math.PI) / 360);
    const sep = Math.hypot(pa[0] - pb[0], pa[1] - pb[1]);
    const frameH = portrait ? h * 0.95 : h * 0.68;
    const frameW = sep + 1.6;
    const d = Math.max(frameH / (2 * tanH), frameW / (2 * tanH * aspect), 1.8);
    const mid: XZ = [(pa[0] + pb[0]) / 2, (pa[1] + pb[1]) / 2];
    const eye = Math.max(ha, hb) * 0.93;
    return {
      kind: 'two-shot',
      on: [a, b],
      pose: {
        position: r3([mid[0] + dir[0] * d, eye, mid[1] + dir[1] * d]),
        lookAt: r3([mid[0], h * (portrait ? 0.66 : 0.74), mid[1]]),
      },
    };
  };

  /** A single on `who` (talking to `other`), from the camera's side of their line, `angle` off it. */
  const single = (
    stage: Stage,
    who: string,
    other: string | undefined,
    kind: 'medium' | 'close' | 'reaction',
    angle: number,
  ): Candidate => {
    const where = stage.where;
    const at = where[who] as XZ;
    const h = heightOf(stage.plan, who);
    const fov = lensOf(kind);
    const tanH = Math.tan((fov * Math.PI) / 360);
    const frameH = kind === 'medium' ? h * 0.62 : h * 0.34;
    const d = Math.max(1.1, frameH / (2 * tanH));
    let dir: XZ;
    if (other !== undefined && where[other] !== undefined) {
      const toward = norm2(sub2(where[other] as XZ, at));
      dir = bend(toward, normalFor(who, other, where), angle);
    } else {
      dir = bend(preferDir, [preferDir[1], -preferDir[0]], 0);
    }
    const eye = h * 0.93;
    const target: V3 = [at[0], kind === 'medium' ? h * 0.74 : h * 0.89, at[1]];
    const position: V3 = [at[0] + dir[0] * d, eye - 0.05, at[1] + dir[1] * d];
    return {
      kind: kind === 'reaction' ? 'reaction' : kind,
      on: [who],
      pose: { position: r3(position), lookAt: r3(target) },
    };
  };

  /** Over the listener's shoulder at the speaker (`jitter` moves the camera out along the shoulder). */
  const overShoulder = (stage: Stage, speaker: string, listener: string, jitter = 0): Candidate => {
    const where = stage.where;
    const s = where[speaker] as XZ;
    const l = where[listener] as XZ;
    const toSpeaker = norm2(sub2(s, l));
    const n = normalFor(speaker, listener, where);
    const hl = heightOf(stage.plan, listener);
    const hs = heightOf(stage.plan, speaker);
    const out = 0.48 + Math.abs(jitter) * 0.01;
    const position: V3 = [
      l[0] - toSpeaker[0] * 0.85 + n[0] * out,
      hl * 0.95 + 0.06,
      l[1] - toSpeaker[1] * 0.85 + n[1] * out,
    ];
    const lookAt: V3 = [s[0] + n[0] * 0.12, hs * 0.86, s[1] + n[1] * 0.12];
    return {
      kind: 'over-the-shoulder',
      on: [speaker, listener],
      pose: { position: r3(position), lookAt: r3(lookAt) },
    };
  };

  const insert = (stage: Stage, id: string, from: string | undefined): Candidate => {
    const b = boundsOf(stage, id) as SubjectBounds;
    if (stage.plan.cast.some((c) => c.id === id)) return single(stage, id, from, 'close', 0.4);
    // From the people's side of it, a little above.
    const people = stage.beat.onStage
      .map((p) => stage.where[p])
      .filter((p): p is XZ => p !== undefined);
    const mid: XZ =
      people.length > 0
        ? [
            people.reduce((a, p) => a + p[0], 0) / people.length,
            people.reduce((a, p) => a + p[1], 0) / people.length,
          ]
        : preferDir;
    const az = azimuthOf(mid, [b.c[0], b.c[2]]);
    const big = Math.max(b.w, b.depth) > 6;
    return {
      kind: 'insert',
      on: [id],
      pose: frameBounds(b, big ? 'wide' : 'medium', az + 18, frameOpts('insert')),
    };
  };

  const behind = (stage: Stage, who: string): Candidate => {
    const at = stage.where[who] as XZ;
    const yaw = stage.beat.yaw[who] ?? 0;
    const f: XZ = [Math.sin(yaw), Math.cos(yaw)];
    const right: XZ = [-f[1], f[0]];
    const h = heightOf(stage.plan, who);
    const position: V3 = [
      at[0] - f[0] * 3.2 + right[0] * 0.7,
      h + 0.55,
      at[1] - f[1] * 3.2 + right[1] * 0.7,
    ];
    const lookAt: V3 = [at[0] + f[0] * 9, h * 0.75, at[1] + f[1] * 9];
    return { kind: 'behind', on: [who], pose: { position: r3(position), lookAt: r3(lookAt) } };
  };

  const pinned = (stage: Stage, kind: SetPieceShotKind, on: string[]): Candidate => {
    const [a, b] = on;
    const beat = stage.beat;
    switch (kind) {
      case 'establishing':
        return establishing(stage);
      case 'wide':
        return wide(stage, on);
      case 'two-shot':
        return twoShot(
          stage,
          a as string,
          b ?? beat.to ?? (stage.beat.onStage.find((id) => id !== a) as string),
          0,
        );
      case 'medium':
      case 'close':
      case 'reaction':
        return single(
          stage,
          a as string,
          b ?? (a === beat.who ? beat.to : beat.who),
          kind,
          kind === 'close' ? 0.3 : 0.45,
        );
      case 'over-the-shoulder':
        return overShoulder(
          stage,
          a as string,
          b ?? beat.to ?? (stage.beat.onStage.find((id) => id !== a) as string),
        );
      case 'insert':
        return insert(stage, a as string, beat.who);
      case 'behind':
        return behind(stage, a as string);
    }
  };

  /** Try a candidate and its turned alternatives until one is clear; undefined when none is. */
  const firstClear = (stage: Stage, make: (jitter: number) => Candidate): Candidate | undefined => {
    for (const jitter of [0, 14, -14, 28, -28]) {
      const c = make(jitter);
      if (clear(stage, c.pose, c.on, c.kind)) return c;
    }
    return undefined;
  };

  /** Same kind on the same subjects (in order for singles and shoulders; any order for group shots). */
  const sameFraming = (
    a: SetPieceShot | undefined,
    kind: SetPieceShotKind,
    on: string[],
  ): boolean => {
    if (a === undefined || a.kind !== kind || a.on.length !== on.length) return false;
    const group = kind === 'two-shot' || kind === 'wide' || kind === 'establishing';
    const x = group ? [...a.on].sort() : a.on;
    const y = group ? [...on].sort() : on;
    return x.every((id, i) => y[i] === id);
  };

  /** A slow move inside a shot: a push in on people, a drift across a set. */
  const moveFor = (
    kind: SetPieceShotKind,
    pose: { position: V3; lookAt: V3 },
  ): { position: V3; lookAt: V3 } => {
    const d: V3 = [
      pose.lookAt[0] - pose.position[0],
      pose.lookAt[1] - pose.position[1],
      pose.lookAt[2] - pose.position[2],
    ];
    if (kind === 'establishing' || kind === 'wide' || kind === 'behind') {
      const across = norm2([-d[2], d[0]]);
      const k = (kind === 'behind' ? 0.25 : 0.9) * (rng() < 0.5 ? -1 : 1);
      return {
        position: r3([
          pose.position[0] + across[0] * k,
          pose.position[1],
          pose.position[2] + across[1] * k,
        ]),
        lookAt: r3([
          pose.lookAt[0] + across[0] * k * 0.4,
          pose.lookAt[1],
          pose.lookAt[2] + across[1] * k * 0.4,
        ]),
      };
    }
    const push = kind === 'insert' ? 0.08 : 0.045 + rng() * 0.03;
    return {
      position: r3([
        pose.position[0] + d[0] * push,
        pose.position[1] + d[1] * push,
        pose.position[2] + d[2] * push,
      ]),
      lookAt: pose.lookAt,
    };
  };

  const emit = (
    beat: PlannedBeat,
    at: number,
    c: Candidate,
    endStage: Stage | undefined,
    forceCut: boolean,
  ): void => {
    if (!forceCut && previous !== undefined && sameFraming(previous, c.kind, c.on)) {
      // The same framing carries on: no cut, the camera rests where the last shot ended.
      const hold = endStage !== undefined ? reframe(endStage, c) : previous.to;
      shots.push({
        beat: beat.index,
        at,
        kind: c.kind,
        on: c.on,
        from: previous.to,
        to: { ...hold, fov: previous.to.fov },
        cut: false,
      });
      previous = shots[shots.length - 1];
      return;
    }
    const fov = lensOf(c.kind);
    const end = endStage !== undefined ? reframe(endStage, c) : moveFor(c.kind, c.pose);
    shots.push({
      beat: beat.index,
      at,
      kind: c.kind,
      on: c.on,
      from: { ...c.pose, fov },
      to: { ...end, fov },
      cut: true,
    });
    previous = shots[shots.length - 1];
  };

  /** The same shot framed again where everyone stands at the end of a beat (a walk followed). */
  const reframe = (stage: Stage, c: Candidate): { position: V3; lookAt: V3 } => {
    const again = pinned(stage, c.kind, c.on);
    return again.pose;
  };

  const lineCandidates = (
    stage: Stage,
    beat: PlannedBeat,
    lastLine: PlannedBeat | undefined,
  ): Candidate[] => {
    const who = beat.who as string;
    const to = beat.to;
    const out: Candidate[] = [];
    const listenerSilent =
      to !== undefined && stage.plan.cast.find((c) => c.id === to)?.silent === true;
    const newPair =
      to !== undefined &&
      (lastLine === undefined ||
        pairKey(lastLine.who ?? '', lastLine.to ?? '') !== pairKey(who, to));
    const add = (make: (jitter: number) => Candidate): void => {
      const c = firstClear(stage, make);
      if (c !== undefined) out.push(c);
    };
    if (to === undefined) {
      add(() => single(stage, who, undefined, 'medium', 0));
      add(() => single(stage, who, undefined, 'close', 0));
      return out;
    }
    if (newPair && !portrait) add((j) => twoShot(stage, who, to, j));
    const roll = rng();
    const prevKind = previous?.kind;
    const order: ((j: number) => Candidate)[] = [];
    const ots = (j: number) => overShoulder(stage, who, to, j);
    const med = (j: number) =>
      single(stage, who, to, 'medium', ((listenerSilent ? 32 : 26) + j) * (Math.PI / 180));
    const close = (j: number) => single(stage, who, to, 'close', (20 + j) * (Math.PI / 180));
    if (prevKind === 'close') order.push(roll < 0.5 ? ots : med, roll < 0.5 ? med : ots, close);
    else if (prevKind === 'medium')
      order.push(roll < 0.55 ? close : ots, roll < 0.55 ? ots : close, med);
    else if (prevKind === 'over-the-shoulder')
      order.push(roll < 0.6 ? close : med, roll < 0.6 ? med : close, ots);
    else order.push(roll < 0.4 ? ots : roll < 0.75 ? med : close, med, close, ots);
    for (const make of order) add(make);
    if (!newPair && !portrait) add((j) => twoShot(stage, who, to, j));
    return out;
  };

  let lastLine: PlannedBeat | undefined;
  plan.beats.forEach((beat) => {
    if (beat.seconds <= 0) return; // nothing of its own: the next beat's shot covers it
    const startStage: Stage = { plan, beat, where: beat.before, sight: options.sight };
    const endStage: Stage | undefined =
      beat.kind === 'action' && beat.acts.some((a) => a.act === 'walk')
        ? { plan, beat, where: beat.after, sight: options.sight }
        : undefined;
    const first = shots.length === 0;
    // A shot the script pinned.
    if (beat.shot !== undefined) {
      const on = [beat.shot.on].flat();
      emit(beat, 0, pinned(startStage, beat.shot.kind, on), endStage, true);
      if (beat.kind === 'line') lastLine = beat;
      return;
    }
    if (first) {
      emit(beat, 0, establishing(startStage), endStage, true);
      // A first line long enough goes in to the people talking partway through.
      if (beat.kind === 'line' && beat.seconds >= 3) {
        const into = lineCandidates(startStage, beat, undefined)[0];
        if (into !== undefined)
          emit(
            beat,
            Math.round(Math.min(2.2, beat.seconds * 0.45) * 100) / 100,
            into,
            undefined,
            true,
          );
      }
      if (beat.kind === 'line') lastLine = beat;
      return;
    }
    if (beat.kind === 'pause') {
      if (previous !== undefined)
        emit(
          beat,
          0,
          { kind: previous.kind, on: previous.on, pose: previous.to },
          undefined,
          false,
        );
      return;
    }
    if (beat.kind === 'action') {
      const walk = beat.acts.find((a) => a.act === 'walk');
      if (walk === undefined) {
        if (previous !== undefined)
          emit(
            beat,
            0,
            { kind: previous.kind, on: previous.on, pose: previous.to },
            undefined,
            false,
          );
        return;
      }
      // Someone walks: hold them and whoever they walk toward in a wide shot that follows.
      const ids = [...new Set([walk.who, ...beat.onStage])];
      const opening: Stage = { plan, beat, where: beat.before, sight: options.sight };
      const framed = firstClear(opening, (j) => wide(opening, ids, j)) ?? wide(opening, ids);
      emit(beat, 0, framed, endStage, false);
      return;
    }
    // A line.
    const short = beat.seconds < minShot;
    const candidates = lineCandidates(startStage, beat, lastLine);
    let chosen = candidates.find((c) => !sameFraming(previous, c.kind, c.on)) ?? candidates[0];
    if (chosen === undefined) chosen = wide(startStage, beat.onStage);
    // A line too short to hold a cut stays in the shot before, when that one holds the speaker.
    if (short && previous?.on.includes(beat.who as string)) {
      emit(beat, 0, { kind: previous.kind, on: previous.on, pose: previous.to }, undefined, false);
    } else emit(beat, 0, chosen, undefined, false);
    // A line about a prop cuts to it partway (or at once, when the line is short).
    if (beat.focus !== undefined) {
      const at = beat.seconds >= 3.4 ? Math.round(beat.seconds * 0.42 * 100) / 100 : 0;
      const c = firstClear(startStage, () => insert(startStage, beat.focus as string, beat.who));
      if (c !== undefined) {
        if (at === 0) shots.pop();
        previous = shots[shots.length - 1];
        emit(beat, at, c, undefined, true);
      }
    } else if (beat.to !== undefined && beat.seconds >= 6 && !portrait) {
      // A long line cuts away to the listener and back.
      const reaction = firstClear(startStage, (j) =>
        single(startStage, beat.to as string, beat.who, 'reaction', ((24 + j) * Math.PI) / 180),
      );
      if (reaction !== undefined) {
        const back = previous;
        emit(beat, Math.round(beat.seconds * 0.55 * 100) / 100, reaction, undefined, true);
        if (back !== undefined && beat.seconds >= 7.5) {
          emit(
            beat,
            Math.round(beat.seconds * 0.78 * 100) / 100,
            { kind: back.kind, on: back.on, pose: back.from },
            undefined,
            true,
          );
        }
      }
    }
    lastLine = beat;
  });
  return shots;
}

/** The camera pose of a shot `u` of the way through it (0 to 1, eased; past 1 it rests). */
export function shotPose(shot: SetPieceShot, u: number): SetPieceCameraPose {
  const t = Math.max(0, Math.min(1, u));
  const k = t * t * (3 - 2 * t);
  const lerp = (a: V3, b: V3): V3 => [
    a[0] + (b[0] - a[0]) * k,
    a[1] + (b[1] - a[1]) * k,
    a[2] + (b[2] - a[2]) * k,
  ];
  return {
    position: lerp(shot.from.position, shot.to.position),
    lookAt: lerp(shot.from.lookAt, shot.to.lookAt),
    fov: shot.from.fov + (shot.to.fov - shot.from.fov) * k,
  };
}

/** Exposed for tests and hosts that draw their own overlays: the side rule. */
export function sameSide(a: XZ, b: XZ, camera: XZ, other: XZ): boolean {
  const n = sideNormal(a, b, 1);
  const mid: XZ = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const s1 = (camera[0] - mid[0]) * n[0] + (camera[1] - mid[1]) * n[1];
  const s2 = (other[0] - mid[0]) * n[0] + (other[1] - mid[1]) * n[1];
  return s1 * s2 >= 0;
}
