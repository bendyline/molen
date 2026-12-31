// What the data-only scene generators share (generate-construction.mjs, generate-airside.mjs): a
// small scene graph of primitives, periodic motion written as cues that start short tweens, people
// who stand, work and walk closed routes, vehicles driven along paths, and the files' output.
//
// Everything that moves is a function of the tick, sampled on a 10-tick grid (`drive` and its
// kin): each step where the value changes becomes a cue that starts one linear `tween` with an
// explicit `from` and `to`, so nothing drifts, and the cues repeat every loop. Scenes written
// this way carry no scripts, so a host builds them with buildDataWorld without SES.
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
export const TICK_RATE = 30;
export const DEG = Math.PI / 180;
export const GRID = 10; // ticks per sampled tween step
export const Y = 0.04; // walking surface

export const skins = ['#d7a880', '#9b6548', '#e3bd9e', '#704a38', '#c48d68'];

// --- numbers and quaternions ---
export const r = (x, d = 4) => {
  const v = Number(x.toFixed(d));
  return Object.is(v, -0) ? 0 : v;
};
export const v3 = (p, d = 4) => p.map((x) => r(x, d));
export const q4 = (q) => q.map((x) => r(x, 6));
export const IDENT = [0, 0, 0, 1];
export const qX = (a) => [Math.sin(a / 2), 0, 0, Math.cos(a / 2)];
export const qY = (a) => [0, Math.sin(a / 2), 0, Math.cos(a / 2)];
export const qZ = (a) => [0, 0, Math.sin(a / 2), Math.cos(a / 2)];
export function qMul(a, b) {
  return [
    a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
    a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
    a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
    a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
  ];
}
export function qRot(q, v) {
  const [x, y, z, w] = q;
  const ix = w * v[0] + y * v[2] - z * v[1];
  const iy = w * v[1] + z * v[0] - x * v[2];
  const iz = w * v[2] + x * v[1] - y * v[0];
  const iw = -x * v[0] - y * v[1] - z * v[2];
  return [
    ix * w + iw * -x + iy * -z - iz * -y,
    iy * w + iw * -y + iz * -x - ix * -z,
    iz * w + iw * -z + ix * -y - iy * -x,
  ];
}
export const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const smooth = (t) => t * t * (3 - 2 * t);
export const lerp = (a, b, t) => a + (b - a) * t;
/** Elevation of a pivot's +Z axis above its parent's horizontal (positive raises it). */
export const elev = (deg) => qX(-deg * DEG);
/** Heading of +Z, in degrees from +Z toward +X (90 faces east). */
export const yaw = (deg) => qY(deg * DEG);

/**
 * Keyframes [[tick, value], ...] as a function of the tick, eased (smoothstep) between keys and
 * held after the last one. Values may be numbers or arrays.
 */
export function keyed(keys, ease = smooth) {
  return (t) => {
    if (t <= keys[0][0]) return keys[0][1];
    for (let i = 0; i < keys.length - 1; i++) {
      const [t0, a] = keys[i];
      const [t1, b] = keys[i + 1];
      if (t <= t1) {
        const f = ease((t - t0) / (t1 - t0));
        return Array.isArray(a) ? a.map((x, k) => lerp(x, b[k], f)) : lerp(a, b, f);
      }
    }
    return keys[keys.length - 1][1];
  };
}

// --- a small scene graph: parts with local poses, world poses composed on output ---
export function makeScene() {
  const nodes = [];
  const byId = new Map();
  function node(id, o = {}) {
    if (byId.has(id)) throw new Error(`duplicate id ${id}`);
    if (o.parent !== undefined && !byId.has(o.parent)) throw new Error(`${id}: unknown parent`);
    const n = {
      id,
      parent: o.parent,
      pos: o.pos ?? [0, 0, 0],
      rot: o.rot ?? IDENT,
      scale: o.scale,
      renderable: o.renderable,
      components: { ...(o.components ?? {}) },
      cues: [],
      loop: undefined,
    };
    nodes.push(n);
    byId.set(id, n);
    return n;
  }
  const prim = (ref, size, color, shadows = true) => ({
    kind: 'primitive',
    ref,
    primitive: { size: v3(size) },
    materialRef: `palette:${color}`,
    shadows: shadows ? { cast: true, receive: true } : { cast: false, receive: true },
  });
  const box = (id, pos, size, color, o = {}) =>
    node(id, { ...o, pos, renderable: prim('box', size, color, o.shadows !== false) });
  const cyl = (id, pos, size, color, o = {}) =>
    node(id, { ...o, pos, renderable: prim('cylinder', size, color, o.shadows !== false) });
  const sph = (id, pos, d, color, o = {}) =>
    node(id, { ...o, pos, renderable: prim('sphere', [d, d, d], color, o.shadows !== false) });

  function world(n) {
    if (n.world) return n.world;
    if (n.parent === undefined) {
      n.world = { pos: n.pos, rot: n.rot, scale: n.scale };
    } else {
      const p = world(byId.get(n.parent));
      const ps = p.scale ?? [1, 1, 1];
      const local = [n.pos[0] * ps[0], n.pos[1] * ps[1], n.pos[2] * ps[2]];
      const scale =
        n.scale || p.scale ? [0, 1, 2].map((k) => ps[k] * (n.scale ?? [1, 1, 1])[k]) : undefined;
      n.world = { pos: add3(p.pos, qRot(p.rot, local)), rot: qMul(p.rot, n.rot), scale };
    }
    return n.world;
  }

  function entities() {
    return nodes.map((n) => {
      const w = world(n);
      const components = {
        transform: {
          pos: v3(w.pos),
          rot: q4(w.rot),
          ...(w.scale ? { scale: v3(w.scale) } : {}),
        },
      };
      if (n.parent !== undefined) {
        components.parent = { id: n.parent };
        components.localTransform = {
          pos: v3(n.pos),
          rot: q4(n.rot),
          ...(n.scale ? { scale: v3(n.scale) } : {}),
        };
      }
      if (n.renderable) components.renderable = n.renderable;
      Object.assign(components, n.components);
      if (n.cues.length) {
        const merged = new Map();
        for (const { tick, action } of n.cues) {
          if (!merged.has(tick)) merged.set(tick, []);
          merged.get(tick).push(action);
        }
        const cues = [...merged.entries()]
          .sort((a, b) => a[0] - b[0])
          .map(([tick, actions]) => ({ tick, do: actions }));
        components.cues = { loop: n.loop, cues };
      }
      return { id: n.id, components };
    });
  }
  return { node, box, cyl, sph, byId, entities, count: () => nodes.length };
}

export function cue(n, loop, tick, action) {
  if (n.loop !== undefined && n.loop !== loop) throw new Error(`${n.id}: two loops`);
  n.loop = loop;
  n.cues.push({ tick: ((tick % loop) + loop) % loop, action });
}

/**
 * Drive one value of a node from `fn(tick)` (periodic over `loop`): every `step` ticks where it
 * changes, a cue starts a linear tween to the next sample. `as` maps a sample to the stored
 * value (a quaternion for angles). Runs of steps at one constant rate (a truck at cruising
 * speed) merge into one tween, up to `merge` ticks; angles never merge, so each blend stays
 * small. The caller sets the node's own pose to the value at tick 0.
 */
export function drive(n, loop, component, path, fn, as, step = GRID, merge = 120) {
  if (loop % step) throw new Error(`${n.id}: loop ${loop} is not a multiple of ${step}`);
  const same = (a, b, eps = 1e-6) =>
    Array.isArray(a) ? a.every((x, k) => Math.abs(x - b[k]) < eps) : Math.abs(a - b) < eps;
  const delta = (a, b) => (Array.isArray(a) ? a.map((x, k) => b[k] - x) : b - a);
  if (!same(fn(0), fn(loop))) throw new Error(`${n.id}.${path}: the loop does not close`);
  const runs = [];
  for (let t = 0; t < loop; t += step) {
    const a = fn(t);
    const b = fn(t + step);
    if (same(a, b)) continue;
    const last = runs[runs.length - 1];
    if (
      !as &&
      last &&
      last.end === t &&
      last.end - last.start + step <= merge &&
      same(delta(a, b), last.rate, 1e-4)
    ) {
      last.end = t + step;
      last.to = b;
      continue;
    }
    runs.push({ start: t, end: t + step, from: a, to: b, rate: delta(a, b) });
  }
  const out = (v) => {
    const m = as ? as(v) : v;
    return Array.isArray(m) ? (m.length === 4 ? q4(m) : v3(m)) : r(m);
  };
  for (const run of runs)
    cue(n, loop, run.start, {
      tween: { component, path, from: out(run.from), to: out(run.to), ticks: run.end - run.start },
    });
}

/**
 * A heading (degrees, as `yaw`) that may turn through whole circles over the loop: samples are
 * unwrapped one grid step to the next, so a tween never takes the long way round, and the loop
 * closes on the same rotation (the quaternion may come back negated, which draws the same).
 */
export function driveYaw(n, loop, component, fn) {
  const steps = loop / GRID;
  const h = [fn(0)];
  for (let i = 1; i <= steps; i++) {
    const raw = fn(i * GRID);
    const prev = h[i - 1];
    h.push(prev + ((((raw - prev) % 360) + 540) % 360) - 180);
  }
  const turns = (h[steps] - h[0]) / 360;
  if (Math.abs(turns - Math.round(turns)) > 1e-6)
    throw new Error(`${n.id}: heading does not close`);
  for (let i = 0; i < steps; i++) {
    if (Math.abs(h[i + 1] - h[i]) < 1e-6) continue;
    cue(n, loop, i * GRID, {
      tween: { component, path: 'rot', from: q4(yaw(h[i])), to: q4(yaw(h[i + 1])), ticks: GRID },
    });
  }
}

/** A child pivot's angle (degrees) about one axis: localTransform.rot = base * axis(angle). */
export function driveAngle(n, loop, fn, axis = elev, base = IDENT, step = GRID) {
  n.rot = qMul(base, axis(fn(0)));
  drive(n, loop, 'localTransform', 'rot', fn, (a) => qMul(base, axis(a)), step);
}

/** A child's local value (`pos`, `pos[1]`, `scale`...) from fn(tick); sets its tick-0 value. */
export function driveLocal(n, loop, path, fn, step = GRID) {
  const v = fn(0);
  if (path === 'pos') n.pos = v;
  else if (path === 'scale') n.scale = v;
  else if (path.startsWith('pos[')) n.pos = n.pos.map((x, k) => (k === Number(path[4]) ? v : x));
  else if (path.startsWith('scale[')) {
    n.scale = (n.scale ?? [1, 1, 1]).map((x, k) => (k === Number(path[6]) ? v : x));
  }
  drive(n, loop, 'localTransform', path, fn, undefined, step);
}

/** Spin about one local axis at a steady rate: `period` ticks a turn, `steps` tweens a turn. */
export function spin(n, period, axis, base = IDENT, steps = 12) {
  const every = period / steps;
  if (!Number.isInteger(every)) throw new Error(`${n.id}: ${period} / ${steps}`);
  n.rot = qMul(base, axis(0));
  for (let k = 0; k < steps; k++)
    cue(n, period, k * every, {
      tween: {
        component: 'localTransform',
        path: 'rot',
        from: q4(qMul(base, axis((k * 2 * Math.PI) / steps))),
        to: q4(qMul(base, axis(((k + 1) * 2 * Math.PI) / steps))),
        ticks: every,
      },
    });
}

export function setVisible(n, loop, tick, visible) {
  cue(n, loop, tick, { set: { component: 'renderable', path: 'visible', value: visible } });
}

// --- people ---
let workerCount = 0;
/** Start a scene: its people are varied in the order they are made. */
export function resetPeople() {
  workerCount = 0;
}
export function workerFigure(color, height, opts = {}) {
  const n = workerCount++;
  return {
    renderable: { kind: 'figure', ref: 'procedural', lod: 1, shadows: { cast: true } },
    figure: {
      preset: 'human.adult',
      height,
      ...(opts.facing ? { facing: opts.facing } : {}),
      ...(opts.speedSource ? { speedSource: opts.speedSource } : {}),
      features: {
        top: 'jacket',
        sleeves: 'long',
        legs: 'long',
        footwear: 'boot',
        headwear: 'cap',
        ...(opts.form ? { form: opts.form } : {}),
      },
      palette: {
        outer: color,
        top: '#5d666e',
        bottom: opts.bottom ?? '#4a5866',
        skin: skins[n % skins.length],
        shoes: '#5b4a3a',
        headwear: opts.hat ?? '#f0c43a',
      },
    },
    ...(opts.intent ? { figureIntent: opts.intent } : {}),
  };
}

/** A standing worker facing `face` (a point), with an optional intent. */
export function standing(s, id, pos, face, color, height, opts = {}) {
  const heading = Math.atan2(face[0] - pos[0], face[2] - pos[2]);
  return s.node(id, {
    pos,
    rot: qY(heading),
    components: workerFigure(color, height, { facing: 'manual', ...opts }),
  });
}

/** Bend at the waist and back up, `period` ticks a stroke, as a digger with a shovel does. */
export function digging(n, period, deep = 38, phase = 0, hands = true) {
  const half = period / 2;
  const from = q4(qX(4 * DEG));
  const to = q4(qX(deep * DEG));
  const h = n.components.figure.height / 1.75;
  n.components.figureIntent = {
    ...(n.components.figureIntent ?? {}),
    overrides: { spine: from },
    // Both hands forward on the handle (figure-local goals: +X left, +Z forward).
    ...(hands
      ? {
          ik: {
            'hand.r': v3([-0.16 * h, 0.8 * h, 0.36 * h]),
            'hand.l': v3([0.06 * h, 1.04 * h, 0.3 * h]),
          },
        }
      : {}),
  };
  n.components.tween = {
    tweens: [
      {
        id: 'dig',
        component: 'figureIntent',
        path: 'overrides.spine',
        from,
        to,
        ticks: half,
        easing: 'quadInOut',
        loop: 'pingpong',
        ...(phase > 0 ? { delay: phase } : {}),
      },
    ],
  };
}

/**
 * Walkers on a closed route: points [x, z, holdTicks?] at walking height. Each walker's cues
 * start one `path` leg at a time; a leg's `delay` is the hold before it. Walkers are spread
 * evenly around the loop. Returns the loop length in ticks.
 */
export function walkers(s, prefix, route, count, speed, make, opts = {}) {
  const y = opts.y ?? Y;
  const P = route.map(([x, z, hold = 0]) => ({ p: [x, y, z], hold }));
  const segments = P.map((a, i) => {
    const b = P[(i + 1) % P.length];
    const len = Math.hypot(b.p[0] - a.p[0], b.p[2] - a.p[2]);
    return {
      from: a.p,
      to: b.p,
      hold: a.hold,
      move: Math.max(1, Math.round((len / speed) * TICK_RATE)),
    };
  });
  let start = 0;
  for (const seg of segments) {
    seg.start = start;
    start += seg.hold + seg.move;
  }
  const period = opts.period ?? start;
  if (period < start) throw new Error(`${prefix}: period ${period} < route ${start}`);
  // Any slack waits at the first point.
  segments[0].hold += period - start;
  if (period > start) {
    let t = 0;
    for (const seg of segments) {
      seg.start = t;
      t += seg.hold + seg.move;
    }
  }
  const dir = (seg) => Math.atan2(seg.to[0] - seg.from[0], seg.to[2] - seg.from[2]);
  const ids = [];
  const offsets = [];
  for (let k = 0; k < count; k++) {
    const id = count === 1 ? prefix : `${prefix}-${k}`;
    const offset = Math.round(((opts.phase ?? 0) + (k * period) / count) % period);
    const c = offset;
    const j = segments.findIndex((seg) => c >= seg.start && c < seg.start + seg.hold + seg.move);
    const seg = segments[j];
    const prev = segments[(j - 1 + segments.length) % segments.length];
    const u = c - seg.start;
    let pos;
    let heading;
    let initialPath;
    if (u === 0) {
      pos = seg.from;
      heading = seg.hold > 0 ? dir(prev) : dir(seg);
    } else if (u < seg.hold) {
      pos = seg.from;
      heading = dir(prev);
      initialPath = { points: [v3(seg.to)], ticks: seg.move, delay: seg.hold - u };
    } else {
      const e = u - seg.hold;
      const f = e / seg.move;
      pos = seg.from.map((v, i) => v + (seg.to[i] - v) * f);
      heading = dir(seg);
      initialPath = { points: [v3(seg.to)], ticks: seg.move - e };
    }
    const n = s.node(id, { pos, rot: qY(heading), components: make(id, k) });
    for (const sg of segments) {
      const tick = sg.start - offset;
      cue(n, period, tick, {
        path: { points: [v3(sg.to)], ticks: sg.move, ...(sg.hold > 0 ? { delay: sg.hold } : {}) },
      });
      if (opts.raised) {
        // Off the ground the figure's mode is forced: idle through a hold, walking on a leg.
        if (sg.hold > 0) cue(n, period, tick, { figure: { mode: 'idle' } });
        cue(n, period, tick + sg.hold, { figure: { mode: 'walk' } });
      }
    }
    if (initialPath) n.components.path = initialPath;
    if (opts.raised) {
      const walking = u >= seg.hold;
      n.components.figureIntent = {
        ...(n.components.figureIntent ?? {}),
        mode: walking ? 'walk' : 'idle',
      };
    }
    ids.push(id);
    offsets.push(offset);
  }
  return { period, ids, segments, offsets };
}

// A path through the plane as a function of distance: straight legs and arcs, each piece
// returning a point and heading (degrees, as `yaw`) at distance `d` into it.
export function line(a, b) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const h = Math.atan2(b[0] - a[0], b[1] - a[1]) / DEG;
  return { len, at: (d) => ({ p: [lerp(a[0], b[0], d / len), lerp(a[1], b[1], d / len)], h }) };
}
/** An arc about `c` of radius `rad` from angle `a0` (degrees, atan2(x, z) convention) by `sweep`. */
export function arc(c, rad, a0, sweep, headingOffset) {
  const len = Math.abs(sweep * DEG) * rad;
  return {
    len,
    at: (d) => {
      const a = a0 + (sweep * d) / len;
      return {
        p: [c[0] + rad * Math.sin(a * DEG), c[1] + rad * Math.cos(a * DEG)],
        h: a + headingOffset,
      };
    },
  };
}

export function route(pieces) {
  const total = pieces.reduce((n, p) => n + p.len, 0);
  return {
    len: total,
    at(d) {
      let left = Math.max(0, Math.min(total, d));
      for (const p of pieces) {
        if (left <= p.len + 1e-9) return p.at(left);
        left -= p.len;
      }
      return pieces[pieces.length - 1].at(pieces[pieces.length - 1].len);
    },
  };
}

/** Distance along a drive of `len` metres after `t` ticks: accelerate, cruise, brake. */
export function driveProfile(len, cruise, accel = 1.1) {
  const ta = cruise / accel; // seconds to cruise speed
  const da = (accel * ta * ta) / 2;
  let tc;
  let peak = cruise;
  if (2 * da > len) {
    peak = Math.sqrt(len * accel);
    tc = 0;
  } else tc = (len - 2 * da) / cruise;
  const t1 = peak / accel;
  const total = 2 * t1 + tc;
  return {
    ticks: Math.ceil((total * TICK_RATE) / GRID) * GRID,
    at(ticks) {
      const t = Math.min(total, ticks / TICK_RATE);
      if (t < t1) return (accel * t * t) / 2;
      const d1 = (accel * t1 * t1) / 2;
      if (t < t1 + tc) return d1 + peak * (t - t1);
      const u = t - t1 - tc;
      return d1 + peak * tc + peak * u - (accel * u * u) / 2;
    },
  };
}

/**
 * Turn a timeline of drives and holds into a periodic pose function. `plan` is a list of
 * { at: tick, drive: route } (drive starts at `at`) over a loop; between drives the vehicle
 * stands where the last one ended. Returns fn(tick) -> [x, z, heading].
 */
export function vehicleTimeline(plan, loop, cruise) {
  const legs = plan.map((p) => {
    const prof = driveProfile(p.route.len, p.cruise ?? cruise);
    return { start: p.at, end: p.at + prof.ticks, route: p.route, prof };
  });
  // Unwrap headings so each leg continues the last one's turning.
  const poseAt = (leg, ticks) => {
    const q = leg.route.at(leg.prof.at(ticks));
    return [q.p[0], q.p[1], q.h];
  };
  return (tick) => {
    const t = ((tick % loop) + loop) % loop;
    // The last leg that started at or before t (wrapping).
    let best;
    let bestAge = Infinity;
    for (const leg of legs) {
      const age = (((t - leg.start) % loop) + loop) % loop;
      if (age < bestAge) {
        bestAge = age;
        best = leg;
      }
    }
    return poseAt(best, Math.min(bestAge, best.end - best.start));
  };
}

// =====================================================================================
// Pretty JSON and output (as generate-rides.mjs)
// =====================================================================================
export function inline(v) {
  if (Array.isArray(v)) return `[${v.map(inline).join(', ')}]`;
  if (v !== null && typeof v === 'object')
    return `{ ${Object.entries(v)
      .map(([k, x]) => `${JSON.stringify(k)}: ${inline(x)}`)
      .join(', ')} }`.replace('{  }', '{}');
  return JSON.stringify(v);
}
// Keeps anything fitting in 100 columns on one line, as Biome formats it: the comma after an
// element or entry counts toward the 100 (`tail`).
export function pretty(v, indent = 0, prefix = '', tail = 0) {
  const one = inline(v);
  if (indent + prefix.length + one.length + tail <= 100 || v === null || typeof v !== 'object')
    return one;
  const pad = ' '.repeat(indent + 2);
  const close = ' '.repeat(indent);
  const comma = (i, n) => (i < n - 1 ? 1 : 0);
  if (Array.isArray(v))
    return `[\n${v.map((x, i) => pad + pretty(x, indent + 2, '', comma(i, v.length))).join(',\n')}\n${close}]`;
  const entries = Object.entries(v);
  const rows = entries.map(([k, x], i) => {
    const key = `${JSON.stringify(k)}: `;
    return pad + key + pretty(x, indent + 2, key, comma(i, entries.length));
  });
  return `{\n${rows.join(',\n')}\n${close}}`;
}

export function write(name, scene, bounds) {
  const dir = resolve(root, name);
  mkdirSync(dir, { recursive: true });
  writeFileSync(resolve(dir, 'scene.json'), `${pretty(scene)}\n`);
  writeFileSync(
    resolve(dir, 'bounds.json'),
    `{\n  "min": ${inline(bounds.min)},\n  "max": ${inline(bounds.max)}\n}\n`,
  );
  console.log(`${name}: ${scene.entities.length} entities`);
}
