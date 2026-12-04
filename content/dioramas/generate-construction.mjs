// Writes the data-only construction-site dioramas: construction-dig-small/, construction-dig-large/,
// construction-build-small/ and construction-build-large/ (scene.json and bounds.json each). Like
// the rides (generate-rides.mjs) they carry no scripts, so a host builds them with buildDataWorld
// from @bendyline/molen-kernel/data, without SES. A host fences a block it is rebuilding and plays
// one of these inside the hoarding: groundworks first (dig), then the structure going up (build).
//
// Everything that moves is driven the same way:
//
// - A machine is a tree of `parent` + `localTransform` parts under pivots without a renderable
//   (an excavator's swing, boom, stick and bucket; a crane's slewing jib, trolley and hook).
// - Each moving value (a pivot's angle, a vehicle's position and heading, a hook's drop) is a
//   function of the tick, sampled on a 10-tick grid. Every grid step where it changes becomes a
//   cue that starts one linear `tween` from the sampled value to the next (explicit `from` and
//   `to`, so nothing drifts), and the cues repeat every loop. Angle steps stay small, because a
//   tween blends quaternions linearly. Easing comes from the sampled function (smoothstep between
//   keys), so a short step can be linear.
// - Loads appear and vanish with `set renderable.visible`, and grow with `localTransform.scale`.
// - People walk legs of a closed route with `path`, one leg per cue; a leg's `delay` is a hold.
//   Figures walk and idle on their own only within 0.05 m of y = 0, so walking surfaces stand at
//   y = 0.04 and a figure on a scaffold or lift has its `figureIntent.mode` set by cues. Digging is
//   a pingpong tween on `figureIntent.overrides.spine`, with the shovel on the `hand.r` socket.
//
// Edit this file, then run `node content/dioramas/generate-construction.mjs` from the repository
// root.
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const TICK_RATE = 30;
const DEG = Math.PI / 180;
const GRID = 10; // ticks per sampled tween step
const Y = 0.04; // walking surface

// --- palette (medium-fi: machines one construction yellow, rubber and steel neutral) ---
const C = {
  yellow: '#e0a33a',
  yellowDark: '#c58a2c',
  orange: '#d9832f',
  rubber: '#3d4043',
  steel: '#8f9397',
  steelDark: '#5f6468',
  steelLight: '#b8bfc4',
  glass: '#7890a8',
  earth: '#a58d6c',
  earthDark: '#8b7457',
  pit: '#76624c',
  spoil: '#8a6f52',
  gravel: '#b3aa98',
  concrete: '#c9c4ba',
  timber: '#c49a68',
  timberDark: '#9a7650',
  red: '#b8382e',
  white: '#ece8de',
  cone: '#e2672a',
};
const skins = ['#d7a880', '#9b6548', '#e3bd9e', '#704a38', '#c48d68'];
const hiVis = ['#e8782a', '#d6dd4a', '#e8782a', '#e8782a', '#d6dd4a'];

// --- numbers and quaternions ---
const r = (x, d = 4) => {
  const v = Number(x.toFixed(d));
  return Object.is(v, -0) ? 0 : v;
};
const v3 = (p, d = 4) => p.map((x) => r(x, d));
const q4 = (q) => q.map((x) => r(x, 6));
const IDENT = [0, 0, 0, 1];
const qX = (a) => [Math.sin(a / 2), 0, 0, Math.cos(a / 2)];
const qY = (a) => [0, Math.sin(a / 2), 0, Math.cos(a / 2)];
const qZ = (a) => [0, 0, Math.sin(a / 2), Math.cos(a / 2)];
function qMul(a, b) {
  return [
    a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
    a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
    a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
    a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
  ];
}
function qRot(q, v) {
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
const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const smooth = (t) => t * t * (3 - 2 * t);
const lerp = (a, b, t) => a + (b - a) * t;
/** Elevation of a pivot's +Z axis above its parent's horizontal (positive raises it). */
const elev = (deg) => qX(-deg * DEG);
/** Heading of +Z, in degrees from +Z toward +X (90 faces east). */
const yaw = (deg) => qY(deg * DEG);

/**
 * Keyframes [[tick, value], ...] as a function of the tick, eased (smoothstep) between keys and
 * held after the last one. Values may be numbers or arrays.
 */
function keyed(keys, ease = smooth) {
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
function makeScene() {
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

function cue(n, loop, tick, action) {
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
function drive(n, loop, component, path, fn, as, step = GRID, merge = 120) {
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
function driveYaw(n, loop, component, fn) {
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
function driveAngle(n, loop, fn, axis = elev, base = IDENT, step = GRID) {
  n.rot = qMul(base, axis(fn(0)));
  drive(n, loop, 'localTransform', 'rot', fn, (a) => qMul(base, axis(a)), step);
}

/** A child's local value (`pos`, `pos[1]`, `scale`...) from fn(tick); sets its tick-0 value. */
function driveLocal(n, loop, path, fn, step = GRID) {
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
function spin(n, period, axis, base = IDENT, steps = 12) {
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

function setVisible(n, loop, tick, visible) {
  cue(n, loop, tick, { set: { component: 'renderable', path: 'visible', value: visible } });
}

// --- the ground: a buried foundation under an earth slab, with pits cut out of both ---
function ground(s, w, d, opts = {}) {
  const holes = opts.holes ?? [];
  const slabTop = 0.04;
  const color = opts.color ?? C.earth;
  // Cut the pad into rectangles around the holes (one hole per row of the cut is enough here).
  const rects = [{ x0: -w / 2, x1: w / 2, z0: -d / 2, z1: d / 2 }];
  for (const h of holes) {
    const next = [];
    for (const q of rects) {
      if (h.x1 <= q.x0 || h.x0 >= q.x1 || h.z1 <= q.z0 || h.z0 >= q.z1) {
        next.push(q);
        continue;
      }
      if (h.z0 > q.z0) next.push({ ...q, z1: h.z0 });
      if (h.z1 < q.z1) next.push({ ...q, z0: h.z1 });
      const z0 = Math.max(q.z0, h.z0);
      const z1 = Math.min(q.z1, h.z1);
      if (h.x0 > q.x0) next.push({ x0: q.x0, x1: h.x0, z0, z1 });
      if (h.x1 < q.x1) next.push({ x0: h.x1, x1: q.x1, z0, z1 });
    }
    rects.splice(0, rects.length, ...next);
  }
  rects.forEach((q, i) => {
    const cx = (q.x0 + q.x1) / 2;
    const cz = (q.z0 + q.z1) / 2;
    const sx = q.x1 - q.x0;
    const sz = q.z1 - q.z0;
    // Buried foundation, top just below 0: closes the edges where the stage stands on the
    // highest of its ground samples, and is the wall of any pit beside it.
    s.box(`foundation-${i}`, [cx, -5.05, cz], [sx, 10, sz], C.earthDark);
    // Walking surface, top at y = 0.04 so standing figures count as grounded.
    const inset = (edge, lo) => (Math.abs(edge - lo) < 1e-6 ? 0.1 : 0);
    const x0 = q.x0 + inset(q.x0, -w / 2);
    const x1 = q.x1 - inset(q.x1, w / 2);
    const z0 = q.z0 + inset(q.z0, -d / 2);
    const z1 = q.z1 - inset(q.z1, d / 2);
    s.box(
      `ground-${i}`,
      [(x0 + x1) / 2, slabTop - 0.05, (z0 + z1) / 2],
      [x1 - x0, 0.1, z1 - z0],
      color,
    );
  });
  holes.forEach((h, i) => {
    const cx = (h.x0 + h.x1) / 2;
    const cz = (h.z0 + h.z1) / 2;
    s.box(`pit-floor-${i}`, [cx, -h.depth - 5, cz], [h.x1 - h.x0, 10, h.z1 - h.z0], C.pit);
  });
}

/** A low mound: a half-buried, flattened sphere (scale gives its radii). */
function mound(s, id, pos, radii, color = C.spoil) {
  s.sph(id, pos, 1, color, { scale: [radii[0] * 2, radii[1] * 2, radii[2] * 2] });
}

// --- people ---
let workerCount = 0;
function workerFigure(color, height, opts = {}) {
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
function standing(s, id, pos, face, color, height, opts = {}) {
  const heading = Math.atan2(face[0] - pos[0], face[2] - pos[2]);
  return s.node(id, {
    pos,
    rot: qY(heading),
    components: workerFigure(color, height, { facing: 'manual', ...opts }),
  });
}

/**
 * A shovel held in the right hand: handle and blade on the `hand.r` socket, tilted `tilt`
 * degrees forward of the hanging hand (a hand hangs about plumb even when the back bends).
 */
function shovel(s, figureId, tilt = 30) {
  const rot = qX(-tilt * DEG);
  for (const [part, pos, size, color] of [
    ['handle', [0, -0.12, 0.03], [0.04, 1.35, 0.04], C.timberDark],
    ['blade', [0, -0.86, 0.05], [0.24, 0.3, 0.03], C.steelDark],
  ]) {
    const at = qRot(rot, pos);
    // Until the first tick poses it, the part waits about where a hanging right hand is.
    s.box(`${figureId}-shovel-${part}`, add3([-0.22, 0.78, 0.05], at), size, color, {
      parent: figureId,
      rot,
      components: { figureAttachment: { socket: 'hand.r', offset: { pos: v3(at), rot: q4(rot) } } },
    });
  }
}

/** Bend at the waist and back up, `period` ticks a stroke, as a digger with a shovel does. */
function digging(n, period, deep = 38, phase = 0, hands = true) {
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
function walkers(s, prefix, route, count, speed, make, opts = {}) {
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

/** A plank carried on the right shoulder, steadied by the right hand. */
function shoulderPlank(s, figureId, color = C.timber) {
  s.box(`${figureId}-plank`, [-0.17, 0.1, 0.2], [0.2, 0.08, 2.6], color, {
    parent: figureId,
    components: { figureAttachment: { socket: 'neck', offset: { pos: [-0.17, 0.1, 0.2] } } },
  });
}

// --- props ---
function cone(s, id, x, z) {
  s.box(`${id}-base`, [x, 0.06, z], [0.4, 0.04, 0.4], C.rubber);
  s.cyl(`${id}`, [x, 0.42, z], [0.26, 0.7, 0.26], C.cone);
  s.cyl(`${id}-band`, [x, 0.5, z], [0.24, 0.12, 0.24], C.white, { shadows: false });
}

/** Red and white barrier boards on trestles from (x0, z0) to (x1, z1). */
function barrier(s, id, a, b) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const heading = Math.atan2(b[0] - a[0], b[1] - a[1]);
  const n = Math.max(1, Math.round(len / 2.4));
  for (let i = 0; i < n; i++) {
    const f = (i + 0.5) / n;
    const x = lerp(a[0], b[0], f);
    const z = lerp(a[1], b[1], f);
    s.box(`${id}-${i}`, [x, 0.95, z], [0.05, 0.16, len / n - 0.1], i % 2 ? C.white : C.red, {
      rot: qY(heading),
    });
  }
  for (let i = 0; i <= n; i++) {
    const f = i / n;
    const x = lerp(a[0], b[0], f);
    const z = lerp(a[1], b[1], f);
    s.box(`${id}-post-${i}`, [x, 0.55, z], [0.06, 1.0, 0.06], C.steelDark, { rot: qY(heading) });
    s.box(`${id}-foot-${i}`, [x, 0.08, z], [0.55, 0.08, 0.14], C.rubber, { rot: qY(heading) });
  }
}

function pallet(s, id, x, z, load, loadColor, loadHeight = 0.8, heading = 0) {
  s.box(`${id}`, [x, 0.12, z], [1.2, 0.16, 1.0], C.timberDark, { rot: qY(heading) });
  if (load)
    s.box(`${id}-load`, [x, 0.2 + loadHeight / 2, z], [1.1, loadHeight, 0.92], loadColor, {
      rot: qY(heading),
    });
}

function shed(s, id, x, z, heading = 0) {
  s.box(`${id}`, [x, 1.25, z], [3.2, 2.4, 2.4], '#8a9884', { rot: qY(heading) });
  s.box(`${id}-roof`, [x, 2.52, z], [3.5, 0.14, 2.7], C.steelDark, { rot: qY(heading) });
  const door = qRot(qY(heading), [0.6, 0, -1.21]);
  s.box(`${id}-door`, [x + door[0], 1.05, z + door[2]], [0.9, 2.0, 0.04], '#6b7866', {
    rot: qY(heading),
  });
}

function toilet(s, id, x, z, heading = 0) {
  s.box(`${id}`, [x, 1.17, z], [1.1, 2.26, 1.1], '#4f78a8', { rot: qY(heading) });
  s.box(`${id}-roof`, [x, 2.34, z], [1.16, 0.1, 1.16], C.white, { rot: qY(heading) });
}

/** A stack of pipes lying along X: `rows` of decreasing count. */
function pipes(s, id, x, z, length, d, color, rows = [3, 2]) {
  let k = 0;
  rows.forEach((count, row) => {
    for (let i = 0; i < count; i++) {
      const off = (i - (count - 1) / 2) * d;
      s.cyl(`${id}-${k++}`, [x, 0.04 + d / 2 + row * d * 0.86, z + off], [d, length, d], color, {
        rot: qZ(Math.PI / 2),
      });
    }
  });
}

/** A timber or steel stack: `layers` of boards along X. */
function boards(s, id, x, z, length, width, layers, color) {
  for (let i = 0; i < layers; i++)
    s.box(`${id}-${i}`, [x, 0.12 + 0.11 + i * 0.22, z], [length, 0.2, width], color);
  s.box(`${id}-bearer-0`, [x - length * 0.35, 0.08, z], [0.12, 0.1, width + 0.1], C.timberDark);
  s.box(`${id}-bearer-1`, [x + length * 0.35, 0.08, z], [0.12, 0.1, width + 0.1], C.timberDark);
}

// =====================================================================================
// Machines
// =====================================================================================

/**
 * A tracked excavator. Its swing (the upper house) turns about Y; the boom, stick and bucket
 * pivots pitch about their local X. Local axes: +Z forward, +X left, origin at ground center.
 * Returns the pivot nodes.
 */
function excavator(s, id, pos, heading) {
  const base = s.node(`${id}-base`, { pos, rot: yaw(heading) });
  const P = { parent: base.id };
  for (const side of [-1, 1]) {
    s.box(
      `${id}-track-${side < 0 ? 'r' : 'l'}`,
      [side * 1.1, 0.47, 0],
      [0.62, 0.86, 4.4],
      C.rubber,
      P,
    );
    s.box(
      `${id}-track-frame-${side < 0 ? 'r' : 'l'}`,
      [side * 1.1, 0.5, 0],
      [0.4, 0.5, 3.4],
      C.steelDark,
      P,
    );
  }
  s.box(`${id}-carbody`, [0, 0.72, 0], [1.6, 0.4, 2.0], C.steelDark, P);
  s.cyl(`${id}-ring`, [0, 0.96, 0], [1.9, 0.14, 1.9], C.rubber, P);
  const swing = s.node(`${id}-swing`, { parent: base.id, pos: [0, 1.0, 0] });
  const S = { parent: swing.id };
  s.box(`${id}-house`, [0, 0.55, -0.95], [2.5, 1.1, 1.7], C.yellow, S);
  s.box(`${id}-hood`, [-0.15, 1.18, -1.05], [2.1, 0.16, 1.3], C.yellowDark, S);
  s.box(`${id}-counterweight`, [0, 0.5, -2.05], [2.5, 0.9, 0.5], C.yellowDark, S);
  s.box(`${id}-deck`, [-0.55, 0.3, 0.45], [1.4, 0.6, 1.3], C.yellow, S);
  s.box(`${id}-cab`, [0.72, 0.98, 0.5], [1.02, 1.96, 1.5], C.yellow, S);
  s.box(`${id}-cab-front`, [0.72, 1.32, 1.255], [0.86, 1.04, 0.04], C.glass, S);
  s.box(`${id}-cab-side`, [1.235, 1.32, 0.5], [0.04, 0.95, 1.2], C.glass, S);
  s.cyl(`${id}-exhaust`, [-0.75, 1.45, -1.3], [0.12, 0.55, 0.12], C.rubber, S);
  const boom = s.node(`${id}-boom`, { parent: swing.id, pos: [-0.35, 0.65, 1.0] });
  const B = { parent: boom.id };
  // A bent ("banana") boom in two straight pieces, with its lift ram below it.
  s.box(`${id}-boom-0`, [0, 0.728, 1.369], [0.5, 0.6, 3.25], C.yellow, { ...B, rot: elev(28) });
  s.box(`${id}-boom-1`, [0, 0.993, 4.006], [0.46, 0.52, 2.85], C.yellow, { ...B, rot: elev(-20) });
  s.box(`${id}-boom-ram`, [0, 0.15, 1.5], [0.2, 0.2, 2.3], C.steelLight, { ...B, rot: elev(22) });
  s.box(`${id}-stick-ram`, [0, 1.38, 3.6], [0.18, 0.18, 2.1], C.steelLight, {
    ...B,
    rot: elev(-12),
  });
  const stick = s.node(`${id}-stick`, { parent: boom.id, pos: [0, 0.532, 5.274] });
  const K = { parent: stick.id };
  s.box(`${id}-stick-arm`, [0, 0, 1.2], [0.38, 0.46, 3.3], C.yellow, K);
  const bucket = s.node(`${id}-bucket`, { parent: stick.id, pos: [0, 0, 2.9] });
  const U = { parent: bucket.id };
  // Bucket frame: its back runs from the pivot along +Z; the cavity opens toward -Y.
  s.box(`${id}-bucket-back`, [0, 0.04, 0.5], [1.0, 0.08, 1.05], C.rubber, U);
  s.box(`${id}-bucket-lip`, [0, -0.3, 1.0], [1.0, 0.62, 0.08], C.rubber, U);
  s.box(`${id}-bucket-teeth`, [0, -0.64, 1.04], [0.92, 0.12, 0.12], C.steelLight, U);
  for (const side of [-1, 1])
    s.box(
      `${id}-bucket-side-${side < 0 ? 'r' : 'l'}`,
      [side * 0.5, -0.28, 0.5],
      [0.06, 0.62, 1.05],
      C.rubber,
      U,
    );
  const load = s.box(`${id}-bucket-load`, [0, -0.26, 0.5], [0.88, 0.42, 0.85], C.spoil, U);
  return { base, swing, boom, stick, bucket, load };
}

/**
 * A rigid dump truck: local +Z forward, origin on the ground at the middle of the vehicle. The
 * bed tips about its rear hinge; `load` grows in it with localTransform scale.
 */
function dumpTruck(s, id, pos, heading) {
  const truck = s.node(id, { pos, rot: yaw(heading) });
  const T = { parent: id };
  s.box(`${id}-chassis`, [0, 0.82, -0.2], [1.1, 0.34, 6.6], C.rubber, T);
  for (const [k, z] of [2.4, -1.5, -2.75].entries())
    for (const side of [-1, 1])
      s.cyl(
        `${id}-wheel-${k}${side < 0 ? 'r' : 'l'}`,
        [side * 1.0, 0.54, z],
        [1.06, 0.44, 1.06],
        C.rubber,
        {
          ...T,
          rot: qZ(Math.PI / 2),
        },
      );
  s.box(`${id}-cab`, [0, 1.86, 2.45], [2.3, 1.46, 1.5], C.yellow, T);
  s.box(`${id}-hood`, [0, 1.32, 3.42], [2.2, 0.82, 0.5], C.yellow, T);
  s.box(`${id}-grille`, [0, 1.3, 3.68], [1.5, 0.5, 0.04], C.rubber, T);
  s.box(`${id}-bumper`, [0, 0.82, 3.66], [2.4, 0.24, 0.16], C.rubber, T);
  s.box(`${id}-windscreen`, [0, 2.12, 3.2], [2.0, 0.66, 0.04], C.glass, T);
  for (const side of [-1, 1])
    s.box(
      `${id}-window-${side < 0 ? 'r' : 'l'}`,
      [side * 1.155, 2.12, 2.45],
      [0.04, 0.6, 1.1],
      C.glass,
      T,
    );
  const bed = s.node(`${id}-bed`, { parent: id, pos: [0, 1.0, -3.35] });
  const D = { parent: bed.id };
  s.box(`${id}-bed-floor`, [0, 0.08, 2.3], [2.4, 0.14, 4.6], C.orange, D);
  for (const side of [-1, 1])
    s.box(
      `${id}-bed-side-${side < 0 ? 'r' : 'l'}`,
      [side * 1.17, 0.6, 2.3],
      [0.08, 0.95, 4.6],
      C.orange,
      D,
    );
  s.box(`${id}-bed-front`, [0, 0.75, 4.56], [2.4, 1.3, 0.1], C.orange, D);
  s.box(`${id}-bed-canopy`, [0, 1.38, 5.0], [2.4, 0.08, 0.9], C.orange, D);
  // Empty until the first bucket; the scene sets its tick-0 pose, scale and visibility.
  const load = s.box(`${id}-load`, [0, 0.15, 2.3], [2.2, 0.9, 4.3], C.spoil, {
    ...D,
    scale: [1, 0.02, 1],
  });
  load.renderable.visible = false;
  return { truck, bed, load };
}

// A path through the plane as a function of distance: straight legs and arcs, each piece
// returning a point and heading (degrees, as `yaw`) at distance `d` into it.
function line(a, b) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const h = Math.atan2(b[0] - a[0], b[1] - a[1]) / DEG;
  return { len, at: (d) => ({ p: [lerp(a[0], b[0], d / len), lerp(a[1], b[1], d / len)], h }) };
}
/** An arc about `c` of radius `rad` from angle `a0` (degrees, atan2(x, z) convention) by `sweep`. */
function arc(c, rad, a0, sweep, headingOffset) {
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
function route(pieces) {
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
function driveProfile(len, cruise, accel = 1.1) {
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
function vehicleTimeline(plan, loop, cruise) {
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

/**
 * A backhoe loader: loader bucket lowered in front, stabilisers down at the rear, and a backhoe
 * arm on a swing post behind. Local +Z forward. The backhoe swing's +Z points back over the
 * rear (swing 0), and turns toward the machine's left for positive angles.
 */
function backhoe(s, id, pos, heading) {
  const body = s.node(id, { pos, rot: yaw(heading) });
  const B = { parent: id };
  s.box(`${id}-frame`, [0, 0.95, -0.1], [1.5, 0.55, 3.9], C.yellow, B);
  s.box(`${id}-hood`, [0, 1.45, 1.15], [1.15, 0.75, 1.5], C.yellow, B);
  s.box(`${id}-grille`, [0, 1.4, 1.91], [0.95, 0.6, 0.03], C.rubber, B);
  s.box(`${id}-cab`, [0, 2.05, -0.55], [1.55, 1.55, 1.55], C.yellowDark, B);
  s.box(`${id}-cab-glass-f`, [0, 2.2, 0.235], [1.35, 1.0, 0.04], C.glass, B);
  s.box(`${id}-cab-glass-l`, [0.785, 2.2, -0.55], [0.04, 1.0, 1.3], C.glass, B);
  s.box(`${id}-cab-glass-r`, [-0.785, 2.2, -0.55], [0.04, 1.0, 1.3], C.glass, B);
  s.box(`${id}-roof`, [0, 2.88, -0.55], [1.75, 0.1, 1.8], C.yellow, B);
  s.cyl(`${id}-exhaust`, [-0.4, 2.15, 1.5], [0.1, 0.6, 0.1], C.rubber, B);
  for (const side of [-1, 1]) {
    const tag = side < 0 ? 'r' : 'l';
    s.cyl(`${id}-wheel-f${tag}`, [side * 0.85, 0.45, 1.35], [0.86, 0.36, 0.86], C.rubber, {
      ...B,
      rot: qZ(Math.PI / 2),
    });
    s.cyl(`${id}-wheel-r${tag}`, [side * 0.92, 0.7, -0.85], [1.36, 0.48, 1.36], C.rubber, {
      ...B,
      rot: qZ(Math.PI / 2),
    });
    // Loader arms down to the bucket resting on the ground in front.
    s.box(`${id}-loader-arm-${tag}`, [side * 0.88, 1.0, 1.75], [0.14, 0.24, 2.3], C.yellow, {
      ...B,
      rot: elev(-24),
    });
    // Stabiliser legs splayed out at the rear.
    s.box(`${id}-stabiliser-${tag}`, [side * 1.0, 0.55, -2.05], [0.18, 1.1, 0.24], C.yellowDark, {
      ...B,
      rot: qZ(side * 0.32),
    });
    s.box(`${id}-pad-${tag}`, [side * 1.2, 0.08, -2.05], [0.4, 0.06, 0.4], C.steelDark, B);
  }
  s.box(`${id}-loader-bucket`, [0, 0.38, 2.85], [2.1, 0.66, 0.7], C.yellowDark, B);
  s.box(`${id}-loader-edge`, [0, 0.08, 3.12], [2.1, 0.06, 0.3], C.steelDark, B);
  s.box(`${id}-kingpost`, [0, 1.0, -2.15], [0.7, 0.9, 0.4], C.yellowDark, B);
  const swing = s.node(`${id}-swing`, { parent: id, pos: [0, 1.1, -2.3], rot: yaw(180) });
  // The swing casting the boom foot pins into; it turns with the arm.
  s.box(`${id}-swing-casting`, [0, 0.15, 0.2], [0.5, 0.55, 0.55], C.yellowDark, {
    parent: swing.id,
  });
  const boom = s.node(`${id}-boom`, { parent: swing.id, pos: [0, 0.35, 0.35] });
  const M = { parent: boom.id };
  // A curved boom in two straight pieces (end at [0.264, 2.362]).
  s.box(`${id}-boom-0`, [0, 0.482, 0.575], [0.32, 0.36, 1.6], C.yellow, { ...M, rot: elev(40) });
  s.box(`${id}-boom-1`, [0, 0.614, 1.756], [0.3, 0.32, 1.5], C.yellow, { ...M, rot: elev(-30) });
  s.box(`${id}-boom-ram`, [0, 0.05, 0.75], [0.14, 0.14, 1.3], C.steelLight, {
    ...M,
    rot: elev(30),
  });
  const stick = s.node(`${id}-stick`, { parent: boom.id, pos: [0, 0.264, 2.362] });
  s.box(`${id}-stick-arm`, [0, 0, 0.72], [0.26, 0.3, 1.95], C.yellow, { parent: stick.id });
  const bucket = s.node(`${id}-bucket`, { parent: stick.id, pos: [0, 0, 1.7] });
  const U = { parent: bucket.id };
  s.box(`${id}-bucket-back`, [0, 0.03, 0.3], [0.6, 0.06, 0.62], C.rubber, U);
  s.box(`${id}-bucket-lip`, [0, -0.2, 0.6], [0.6, 0.42, 0.06], C.rubber, U);
  for (const side of [-1, 1])
    s.box(
      `${id}-bucket-side-${side < 0 ? 'r' : 'l'}`,
      [side * 0.3, -0.18, 0.3],
      [0.04, 0.42, 0.62],
      C.rubber,
      U,
    );
  s.box(`${id}-bucket-teeth`, [0, -0.42, 0.62], [0.56, 0.08, 0.08], C.steelLight, U);
  const load = s.box(`${id}-bucket-load`, [0, -0.17, 0.3], [0.5, 0.28, 0.5], C.spoil, U);
  return { body, swing, boom, stick, bucket, load };
}

/**
 * A hammerhead tower crane: lattice mast, slewing jib with counter-jib and tie bars, a trolley
 * running out along the jib, and a hook block on a cable. The cable is a unit box under a
 * scaled pivot, so one scale tween sets its length. Returns the moving nodes.
 */
function towerCrane(s, id, x, z, mastHeight, jibLength) {
  s.box(`${id}-footing`, [x, 0.12, z], [3.4, 0.36, 3.4], C.concrete);
  const half = 0.7;
  for (const [i, [dx, dz]] of [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ].entries())
    s.box(
      `${id}-chord-${i}`,
      [x + dx * half, mastHeight / 2 + 0.3, z + dz * half],
      [0.16, mastHeight, 0.16],
      C.yellow,
    );
  const sections = Math.round(mastHeight / 2.8);
  const sh = mastHeight / sections;
  const lean = Math.atan2(2 * half, sh);
  const len = Math.hypot(2 * half, sh);
  for (let k = 0; k < sections; k++) {
    const y = 0.3 + (k + 0.5) * sh;
    const sign = k % 2 ? 1 : -1;
    // One diagonal per face per section, zigzagging up the mast.
    s.box(`${id}-brace-${k}-n`, [x, y, z - half], [0.08, len, 0.08], C.yellow, {
      rot: qZ(sign * lean),
    });
    s.box(`${id}-brace-${k}-s`, [x, y, z + half], [0.08, len, 0.08], C.yellow, {
      rot: qZ(-sign * lean),
    });
    s.box(`${id}-brace-${k}-e`, [x + half, y, z], [0.08, len, 0.08], C.yellow, {
      rot: qX(sign * lean),
    });
    s.box(`${id}-brace-${k}-w`, [x - half, y, z], [0.08, len, 0.08], C.yellow, {
      rot: qX(-sign * lean),
    });
  }
  const top = mastHeight + 0.3;
  const slew = s.node(`${id}-slew`, { pos: [x, top + 0.4, z] });
  const S = { parent: slew.id };
  s.box(`${id}-turntable`, [0, 0, 0], [1.9, 0.7, 1.9], C.yellowDark, S);
  s.box(`${id}-cab`, [1.15, -0.2, 1.05], [1.1, 1.5, 1.3], C.yellow, S);
  s.box(`${id}-cab-glass`, [1.15, -0.1, 1.71], [0.95, 0.9, 0.04], C.glass, S);
  // Jib: two bottom chords the trolley runs on, a top chord and a zigzag between them.
  const j0 = 0.9;
  for (const side of [-1, 1])
    s.box(
      `${id}-jib-chord-${side < 0 ? 'r' : 'l'}`,
      [side * 0.45, 0.4, j0 + jibLength / 2],
      [0.14, 0.16, jibLength],
      C.yellow,
      S,
    );
  s.box(
    `${id}-jib-top`,
    [0, 1.45, j0 + jibLength / 2 - 0.5],
    [0.14, 0.14, jibLength - 1],
    C.yellow,
    S,
  );
  const bays = Math.round(jibLength / 2);
  const bay = jibLength / bays;
  for (let k = 0; k < bays; k++) {
    const up = k % 2 === 0;
    const z0 = j0 + k * bay;
    const a = Math.atan2(1.05, bay) / DEG;
    s.box(
      `${id}-jib-lace-${k}`,
      [0, 0.925, z0 + bay / 2],
      [0.08, 0.08, Math.hypot(1.05, bay)],
      C.yellow,
      {
        ...S,
        rot: elev(up ? a : -a),
      },
    );
  }
  // Counter-jib, ballast and winch behind.
  s.box(`${id}-counter-jib`, [0, 0.4, -3.6], [1.3, 0.3, 5.6], C.yellow, S);
  s.box(`${id}-ballast`, [0, -0.25, -5.6], [1.6, 1.5, 1.3], C.concrete, S);
  s.box(`${id}-winch`, [0, 0.95, -2.6], [0.9, 0.8, 1.1], C.steelDark, S);
  // The apex and its tie bars to the jib and the counter-jib.
  s.box(`${id}-apex`, [0, 2.45, 0], [0.5, 4.2, 0.5], C.yellow, S);
  const tie = (name, a, b) => {
    const mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
    const len2 = Math.hypot(b[1] - a[1], b[2] - a[2]);
    const e = Math.atan2(b[1] - a[1], b[2] - a[2]) / DEG;
    s.box(`${id}-tie-${name}`, mid, [0.07, 0.07, len2], C.steelLight, { ...S, rot: elev(e) });
  };
  tie('jib', [0, 4.45, 0], [0, 1.5, j0 + jibLength * 0.62]);
  tie('counter', [0, 4.45, 0], [0, 0.6, -6.1]);
  const trolley = s.node(`${id}-trolley`, { parent: slew.id, pos: [0, 0.15, 6] });
  s.box(`${id}-trolley-body`, [0, 0, 0], [1.1, 0.35, 0.9], C.steelDark, { parent: trolley.id });
  const cable = s.node(`${id}-cable`, { parent: trolley.id, pos: [0, -0.18, 0], scale: [1, 4, 1] });
  s.box(`${id}-cable-line`, [0, -0.5, 0], [0.08, 1, 0.08], C.rubber, {
    parent: cable.id,
    shadows: false,
  });
  const hook = s.node(`${id}-hook`, { parent: trolley.id, pos: [0, -4.5, 0] });
  s.box(`${id}-hook-block`, [0, 0, 0], [0.5, 0.6, 0.32], C.yellow, { parent: hook.id });
  s.box(`${id}-hook-hook`, [0, -0.45, 0], [0.1, 0.32, 0.1], C.steelDark, { parent: hook.id });
  return { slew, trolley, cable, hook, top };
}

/** A concrete mixer truck with a striped drum turning on a tilted axis. Local +Z forward. */
function mixerTruck(s, id, pos, heading) {
  s.node(id, { pos, rot: yaw(heading) });
  const T = { parent: id };
  s.box(`${id}-chassis`, [0, 0.82, -0.3], [1.1, 0.34, 7.2], C.rubber, T);
  for (const [k, z] of [2.6, -1.6, -2.9].entries())
    for (const side of [-1, 1])
      s.cyl(
        `${id}-wheel-${k}${side < 0 ? 'r' : 'l'}`,
        [side * 1.0, 0.54, z],
        [1.06, 0.44, 1.06],
        C.rubber,
        {
          ...T,
          rot: qZ(Math.PI / 2),
        },
      );
  s.box(`${id}-cab`, [0, 1.85, 2.85], [2.3, 1.5, 1.6], C.white, T);
  s.box(`${id}-windscreen`, [0, 2.15, 3.66], [2.0, 0.66, 0.04], C.glass, T);
  s.box(`${id}-bumper`, [0, 0.85, 3.75], [2.4, 0.3, 0.2], C.rubber, T);
  s.box(`${id}-pedestal`, [0, 1.55, -3.15], [1.2, 1.4, 0.4], C.steelDark, T);
  s.box(`${id}-chute`, [0, 1.25, -3.95], [0.45, 0.12, 1.5], C.steelDark, { ...T, rot: elev(28) });
  const mount = s.node(`${id}-drum-mount`, { parent: id, pos: [0, 2.35, -0.55], rot: elev(-13) });
  const drum = s.node(`${id}-drum`, { parent: mount.id });
  const D = { parent: drum.id };
  const along = qX(Math.PI / 2); // a cylinder's axis (Y) along the drum's Z
  s.cyl(`${id}-drum-body`, [0, 0, 0], [2.2, 3.6, 2.2], C.orange, { ...D, rot: along });
  s.cyl(`${id}-drum-rear`, [0, 0, -2.2], [1.5, 0.9, 1.5], C.orange, { ...D, rot: along });
  s.cyl(`${id}-drum-nose`, [0, 0, 2.0], [1.6, 0.5, 1.6], C.white, { ...D, rot: along });
  for (const [k, a] of [0, 120, 240].entries()) {
    const q = qZ(a * DEG);
    s.box(`${id}-drum-stripe-${k}`, qRot(q, [0, 1.1, 0]), [0.42, 0.06, 3.5], C.white, {
      ...D,
      rot: q,
    });
  }
  return { drum };
}

/** A small scissor lift: three stages of crossed links under a railed platform. */
function scissorLift(s, id, pos, heading, L = 2.2) {
  s.node(id, { pos, rot: yaw(heading) });
  const T = { parent: id };
  s.box(`${id}-chassis`, [0, 0.45, 0], [1.2, 0.46, 2.5], C.yellow, T);
  for (const side of [-1, 1])
    for (const end of [-1, 1])
      s.cyl(
        `${id}-wheel-${side < 0 ? 'r' : 'l'}${end < 0 ? 'b' : 'f'}`,
        [side * 0.55, 0.2, end * 0.85],
        [0.38, 0.2, 0.38],
        C.rubber,
        {
          ...T,
          rot: qZ(Math.PI / 2),
        },
      );
  const stages = [];
  for (let k = 0; k < 3; k++) {
    const stage = s.node(`${id}-stage-${k}`, { parent: id, pos: [0, 1, 0] });
    const pairs = [];
    for (const [p, sign] of [
      ['a', 1],
      ['b', -1],
    ]) {
      const pair = s.node(`${id}-stage-${k}${p}`, { parent: stage.id });
      for (const side of [-1, 1])
        s.box(
          `${id}-link-${k}${p}${side < 0 ? 'r' : 'l'}`,
          [side * 0.5 + sign * 0.04, 0, 0],
          [0.07, 0.12, L],
          C.steelDark,
          {
            parent: pair.id,
          },
        );
      pairs.push({ node: pair, sign });
    }
    stages.push({ stage, pairs });
  }
  const platform = s.node(`${id}-platform`, { parent: id, pos: [0, 1.3, 0] });
  const P = { parent: platform.id };
  s.box(`${id}-deck`, [0, 0, 0], [1.3, 0.12, 2.6], C.yellow, P);
  for (const side of [-1, 1]) {
    s.box(
      `${id}-rail-${side < 0 ? 'r' : 'l'}`,
      [side * 0.62, 1.05, 0],
      [0.05, 0.05, 2.55],
      C.yellowDark,
      P,
    );
    s.box(
      `${id}-rail-${side < 0 ? 'b' : 'f'}`,
      [0, 1.05, side * 1.27],
      [1.25, 0.05, 0.05],
      C.yellowDark,
      P,
    );
    for (const end of [-1, 1])
      s.box(
        `${id}-post-${side < 0 ? 'r' : 'l'}${end < 0 ? 'b' : 'f'}`,
        [side * 0.62, 0.55, end * 1.27],
        [0.05, 1.0, 0.05],
        C.yellowDark,
        P,
      );
  }
  return { stages, platform, L, base: 0.7 };
}

/** A portable cement mixer: a tipped drum turning on a two-wheeled stand. */
function cementMixer(s, id, pos, heading) {
  s.node(id, { pos, rot: yaw(heading) });
  const T = { parent: id };
  s.box(`${id}-frame`, [0, 0.55, 0], [0.12, 0.12, 1.4], C.orange, T);
  for (const side of [-1, 1]) {
    s.cyl(
      `${id}-wheel-${side < 0 ? 'r' : 'l'}`,
      [side * 0.42, 0.25, -0.35],
      [0.42, 0.12, 0.42],
      C.rubber,
      {
        ...T,
        rot: qZ(Math.PI / 2),
      },
    );
    s.box(
      `${id}-leg-${side < 0 ? 'r' : 'l'}`,
      [side * 0.3, 0.3, 0.45],
      [0.06, 0.6, 0.06],
      C.orange,
      T,
    );
  }
  s.box(`${id}-motor`, [0, 0.72, -0.5], [0.34, 0.3, 0.34], C.steelDark, T);
  s.box(`${id}-handle`, [0, 0.85, -0.9], [0.5, 0.05, 0.05], C.steelDark, T);
  // The drum's mouth tips up and forward.
  const mount = s.node(`${id}-drum-mount`, { parent: id, pos: [0, 1.0, 0.1], rot: elev(-50) });
  const drum = s.node(`${id}-drum`, { parent: mount.id });
  const D = { parent: drum.id };
  s.cyl(`${id}-drum-body`, [0, 0, 0], [0.8, 0.6, 0.8], C.orange, D);
  s.cyl(`${id}-drum-mouth`, [0, 0.42, 0], [0.5, 0.26, 0.5], C.orange, D);
  s.cyl(`${id}-drum-base`, [0, -0.36, 0], [0.55, 0.14, 0.55], C.steelDark, D);
  for (const [k, a] of [0, 180].entries()) {
    const q = qY(a * DEG);
    s.box(`${id}-drum-rib-${k}`, qRot(q, [0.41, 0, 0]), [0.06, 0.56, 0.12], C.white, {
      ...D,
      rot: q,
    });
  }
  return { drum };
}

/** Scaffold along X at depth z (front face), from x0 to x1, with board lifts at `lifts`. */
function scaffold(s, id, x0, x1, z, lifts) {
  const n = Math.round((x1 - x0) / 2.4);
  const height = lifts[lifts.length - 1] + 1.1;
  for (let i = 0; i <= n; i++) {
    const x = lerp(x0, x1, i / n);
    for (const [line, dz] of [
      ['i', 0.55],
      ['o', -0.55],
    ])
      s.box(
        `${id}-standard-${i}${line}`,
        [x, height / 2 + 0.05, z + dz],
        [0.06, height, 0.06],
        C.steelLight,
      );
  }
  const mid = (x0 + x1) / 2;
  const len = x1 - x0;
  lifts.forEach((y, k) => {
    s.box(`${id}-board-${k}`, [mid, y - 0.03, z], [len + 0.3, 0.06, 1.2], C.timber);
    s.box(`${id}-ledger-${k}o`, [mid, y - 0.1, z - 0.55], [len, 0.06, 0.06], C.steelLight);
    s.box(`${id}-ledger-${k}i`, [mid, y - 0.1, z + 0.55], [len, 0.06, 0.06], C.steelLight);
    s.box(`${id}-guard-${k}`, [mid, y + 1.0, z - 0.55], [len, 0.06, 0.06], C.steelLight);
  });
  // One long brace across the outer face.
  const rise = lifts[lifts.length - 1];
  s.box(
    `${id}-brace`,
    [mid, rise / 2 + 0.1, z - 0.6],
    [0.05, Math.hypot(len, rise), 0.05],
    C.steelLight,
    {
      rot: qZ(-Math.atan2(len, rise)),
    },
  );
}

// =====================================================================================
// Pretty JSON and output (as generate-rides.mjs)
// =====================================================================================
function inline(v) {
  if (Array.isArray(v)) return `[${v.map(inline).join(', ')}]`;
  if (v !== null && typeof v === 'object')
    return `{ ${Object.entries(v)
      .map(([k, x]) => `${JSON.stringify(k)}: ${inline(x)}`)
      .join(', ')} }`.replace('{  }', '{}');
  return JSON.stringify(v);
}
function pretty(v, indent = 0, prefix = '') {
  const one = inline(v);
  if (indent + prefix.length + one.length <= 100 || v === null || typeof v !== 'object') return one;
  const pad = ' '.repeat(indent + 2);
  const close = ' '.repeat(indent);
  if (Array.isArray(v))
    return `[\n${v.map((x) => pad + pretty(x, indent + 2)).join(',\n')}\n${close}]`;
  const rows = Object.entries(v).map(([k, x]) => {
    const key = `${JSON.stringify(k)}: `;
    return pad + key + pretty(x, indent + 2, key);
  });
  return `{\n${rows.join(',\n')}\n${close}}`;
}

function write(name, scene, bounds) {
  const dir = resolve(root, name);
  mkdirSync(dir, { recursive: true });
  writeFileSync(resolve(dir, 'scene.json'), `${pretty(scene)}\n`);
  writeFileSync(
    resolve(dir, 'bounds.json'),
    `{\n  "min": ${inline(bounds.min)},\n  "max": ${inline(bounds.max)}\n}\n`,
  );
  console.log(`${name}: ${scene.entities.length} entities`);
}

// =====================================================================================
// construction-dig-large: 28 x 22 m. Excavator loading two dump trucks in turn.
// =====================================================================================
{
  workerCount = 0;
  const s = makeScene();
  const W = 28;
  const D = 22;
  const pit = { x0: 6.0, x1: 12.4, z0: 0.0, z1: 5.5, depth: 1.2 };
  ground(s, W, D, { holes: [pit] });
  // Compacted gravel haul area between the gate (-Z) and the pit.
  s.box('haul-road', [0.2, 0.0, -5.85], [17.2, 0.1, 9.3], C.gravel);
  // The spoil heap in the front-left corner, where the trucks tip.
  // Three flattened layers stack into a rough cone.
  mound(s, 'heap-0', [-10.8, 0, -8.7], [3.0, 0.65, 2.2]);
  mound(s, 'heap-1', [-11.1, 0, -8.9], [1.9, 1.25, 1.5], C.earthDark);
  mound(s, 'heap-2', [-11.35, 0, -9.05], [0.95, 1.75, 0.8]);

  // --- the excavator: one dig-swing-dump cycle every 540 ticks (18 s) ---
  const CYCLE = 540;
  // Tracks point east at the pit; swing 0 faces it, 120 the loading bay to the north-west.
  const ex = excavator(s, 'ex', [3.0, 0.02, 2.5], 90);
  const swing = keyed([
    [0, 0],
    [190, 0],
    [320, 120],
    [420, 120],
    [525, 0],
    [540, 0],
  ]);
  ex.swing.rot = yaw(swing(0));
  drive(ex.swing, CYCLE, 'localTransform', 'rot', swing, (a) => yaw(a));
  // [tick, boom, stick, bucket] in degrees of elevation (see the header of excavator()).
  const arm = [
    [0, 13, -75, -25],
    [45, -1, -62.5, -37],
    [135, -4.3, -112.7, -73],
    [175, 12, -112, -80],
    [265, 47.7, -108.2, -124.5],
    [335, 45.6, -95.1, -135.5],
    [390, 45.6, -85, -10.5],
    [420, 45.6, -85, -10.5],
    [525, 13, -75, -25],
    [540, 13, -75, -25],
  ];
  driveAngle(ex.boom, CYCLE, keyed(arm.map((k) => [k[0], k[1]])));
  driveAngle(ex.stick, CYCLE, keyed(arm.map((k) => [k[0], k[2]])));
  driveAngle(ex.bucket, CYCLE, keyed(arm.map((k) => [k[0], k[3]])));
  ex.load.renderable.visible = false;
  setVisible(ex.load, CYCLE, 120, true);
  setVisible(ex.load, CYCLE, 365, false);

  // --- two dump trucks taking turns at the loading bay ---
  // Each is loaded for three cycles, drives round the west end to tip on the heap, waits at the
  // north lane and comes round the east end to load again; the other truck is half a loop behind.
  const LOOP = CYCLE * 6; // 3240 ticks, 108 s
  const laneS = -2.96; // loading lane (south side of the haul area)
  const laneN = -8.67; // return lane (north side, by the gate)
  const rad = (laneS - laneN) / 2;
  const mid = (laneS + laneN) / 2;
  const L = [-1.25, laneS]; // bed under the bucket at swing 210
  const westX = -4.6;
  const eastX = 5.0;
  const T = [-3.4, laneN]; // tipping spot: rear toward the heap
  const Q = [4.4, laneN]; // waiting spot
  const toTip = route([
    line(L, [westX, laneS]),
    arc([westX, mid], rad, 0, -180, -90),
    line([westX, laneN], T),
  ]);
  const toQueue = route([line(T, Q)]);
  const toBay = route([
    line(Q, [eastX, laneN]),
    arc([eastX, mid], rad, 180, -180, -90),
    line([eastX, laneS], L),
  ]);
  // Truck-local timeline (u = 0 when the first bucket of its three is about to come).
  const plan = [
    { at: 1490, route: toTip }, // leaves after the third bucket
    { at: 2060, route: toQueue }, // after tipping
    { at: 3140, route: toBay }, // as the other truck leaves the bay
  ];
  const path = vehicleTimeline(plan, LOOP, 2.4);
  // Bed: raise 1745-1865, hold, lower 1925-2045 (degrees).
  const tip = keyed([
    [0, 0],
    [1745, 0],
    [1865, 52],
    [1925, 52],
    [2045, 0],
    [LOOP, 0],
  ]);
  // Load height fraction: a third per bucket (buckets empty at 375 + 540k), gone while tipping.
  const fill = keyed([
    [0, 0.02],
    [372, 0.02],
    [400, 0.4],
    [912, 0.4],
    [940, 0.72],
    [1452, 0.72],
    [1480, 1],
    [1790, 1],
    [1900, 0.02],
    [LOOP, 0.02],
  ]);
  // The load slides toward the hinge as it pours out.
  const slide = keyed([
    [0, 2.3],
    [1790, 2.3],
    [1900, 0.6],
    [1930, 2.3],
    [LOOP, 2.3],
  ]);
  for (const [k, offset] of [0, 1620].entries()) {
    const at = (tick) => path(tick - offset);
    const p0 = at(0);
    const id = `truck-${k}`;
    const t = dumpTruck(s, id, [p0[0], 0.02, p0[1]], p0[2]);
    drive(t.truck, LOOP, 'transform', 'pos', (tick) => {
      const p = at(tick);
      return [p[0], 0.02, p[1]];
    });
    // The truck turns once round per loop; driveYaw unwraps its heading.
    driveYaw(t.truck, LOOP, 'transform', (tick) => at(tick)[2]);
    const local = (f) => (tick) => f((((tick - offset) % LOOP) + LOOP) % LOOP);
    driveAngle(t.bed, LOOP, local(tip));
    const loadAt = (tick) => {
      const u = (((tick - offset) % LOOP) + LOOP) % LOOP;
      const f = fill(u);
      return [0, 0.15 + 0.45 * f, slide(u)];
    };
    t.load.pos = loadAt(0);
    t.load.scale = [1, fill((((0 - offset) % LOOP) + LOOP) % LOOP), 1];
    drive(t.load, LOOP, 'localTransform', 'pos', loadAt);
    drive(t.load, LOOP, 'localTransform', 'scale', (tick) => [1, local(fill)(tick), 1]);
    const visibleAt = (u) => fill(u) > 0.03;
    t.load.renderable.visible = visibleAt((((0 - offset) % LOOP) + LOOP) % LOOP);
    setVisible(t.load, LOOP, 374 + offset, true);
    setVisible(t.load, LOOP, 1900 + offset, false);
    // Spoil pouring off the tail onto the heap while the bed is up.
    const pour = s.box(`${id}-pour`, [T[0] - 4.05, 0.7, T[1]], [0.9, 1.3, 1.6], C.spoil);
    pour.renderable.visible = false;
    setVisible(pour, LOOP, 1800 + offset, true);
    setVisible(pour, LOOP, 1895 + offset, false);
  }

  // --- the pit's edge: cones by the haul road, barriers where people walk ---
  for (const [i, x] of [6.4, 8.2, 10.0, 11.8].entries()) cone(s, `cone-${i}`, x, -0.55);
  cone(s, 'cone-4', 13.0, 0.6);
  barrier(s, 'barrier-s', [6.2, 6.1], [12.8, 6.1]);
  barrier(s, 'barrier-e', [13.25, 0.4], [13.25, 5.4]);

  // --- people ---
  standing(s, 'banksman', [5.6, Y, -1.2], [8.5, 0, 2.5], hiVis[1], 1.78, {
    intent: { lookAt: { entity: 'ex-bucket' }, ik: { 'hand.r': [-0.32, 2.02, 0.28] } },
  });
  // Trimming the far end of the pit, clear of the bucket's reach.
  const digger = standing(s, 'digger', [12.75, Y, 3.2], [10.0, 0, 3.0], hiVis[0], 1.74);
  digging(digger, 80);
  shovel(s, 'digger');
  // Surveyor at a level on a tripod, sighting across the pit.
  const tri = [-7.0, 3.4];
  for (let i = 0; i < 3; i++) {
    const a = (i * 120 + 30) * DEG;
    const foot = [tri[0] + Math.sin(a) * 0.45, tri[1] + Math.cos(a) * 0.45];
    s.box(
      `tripod-leg-${i}`,
      [(tri[0] + foot[0]) / 2, 0.7, (tri[1] + foot[1]) / 2],
      [0.04, 1.42, 0.04],
      C.timber,
      {
        rot: qMul(qY(a), qX(-17 * DEG)),
      },
    );
  }
  s.box('tripod-head', [tri[0], 1.43, tri[1]], [0.18, 0.06, 0.18], C.steelDark);
  s.box('level', [tri[0], 1.56, tri[1]], [0.16, 0.18, 0.3], C.yellow, { rot: yaw(90) });
  standing(s, 'surveyor', [tri[0] - 0.55, Y, tri[1]], [tri[0] + 5, 0, tri[1]], hiVis[2], 1.7, {
    intent: {
      lookAt: { entity: 'level' },
      overrides: { spine: q4(qX(16 * DEG)) },
      ik: { 'hand.l': [0.08, 1.5, 0.42], 'hand.r': [-0.1, 1.48, 0.42] },
    },
  });
  // Materials along the south side, and two labourers fetching from them to the pit.
  pallet(s, 'blocks-0', -3.8, 8.9, true, C.concrete);
  pallet(s, 'blocks-1', -2.4, 8.9, true, C.concrete, 0.6);
  pipes(s, 'pipes', 1.6, 9.4, 4.0, 0.62, C.concrete);
  boards(s, 'shoring', -6.6, 9.2, 3.2, 1.0, 4, C.timber);
  shed(s, 'shed', -11.6, 9.0);
  toilet(s, 'toilet', -8.9, 9.7);
  s.box('skip', [-12.0, 0.7, 3.6], [1.9, 1.3, 3.6], C.orange);
  s.box('skip-fill', [-12.0, 1.3, 3.6], [1.6, 0.2, 3.2], C.spoil, { shadows: false });
  const walk = walkers(
    s,
    'labourer',
    [
      [-5.4, 7.7, 90],
      [0.0, 7.3],
      [5.4, 6.8],
      [8.6, 6.75, 120],
      [4.2, 7.5],
      [-1.0, 7.9],
    ],
    2,
    1.25,
    (_id, k) => workerFigure(hiVis[3 + k], 1.72 + k * 0.08),
  );
  shoulderPlank(s, 'labourer-0');

  const entities = s.entities();
  write(
    'construction-dig-large',
    {
      format: 'molen/scene@3',
      name: 'Construction site: groundworks (large)',
      seed: 'construction-dig-large-1',
      tickRate: TICK_RATE,
      camera: { mode: 'fixed', position: [16, 20, 30], lookAt: [0, 0, 0] },
      entities,
    },
    { min: [-14.5, -8, -11.5], max: [14.5, 12, 11.5] },
  );
  console.log(`  excavator cycle ${CYCLE}, trucks ${LOOP}, labourers ${walk.period}`);
}

// =====================================================================================
// construction-dig-small: 12 x 12 m. A backhoe loader digging a trench beside a spoil pile.
// =====================================================================================
{
  workerCount = 0;
  const s = makeScene();
  const trench = { x0: -1.65, x1: -0.75, z0: 1.6, z1: 5.4, depth: 1.1 };
  ground(s, 12, 12, { holes: [trench] });
  s.box('hardstanding', [-1.2, 0.0, -3.4], [3.6, 0.1, 4.6], C.gravel);
  mound(s, 'pile-0', [1.75, 0, 1.25], [1.35, 0.8, 1.1]);
  mound(s, 'pile-1', [2.3, 0, 0.5], [0.8, 0.5, 0.7], C.earthDark);

  // Front toward the gate (-Z); the backhoe digs behind it, along the trench to the south.
  const CYCLE = 360;
  const bh = backhoe(s, 'backhoe', [-1.2, 0.02, -2.2], 180);
  // Swing 0 digs straight back; 70 turns over the pile.
  driveAngle(
    bh.swing,
    CYCLE,
    keyed([
      [0, 0],
      [130, 0],
      [210, 70],
      [265, 70],
      [345, 0],
      [360, 0],
    ]),
    yaw,
    yaw(180),
  );
  // [tick, boom, stick, bucket] elevations, as the excavator's.
  const arm = [
    [0, 15.6, -90.6, -20],
    [30, -10.8, -48.7, -35.5],
    [95, -13.7, -90.8, -85.5],
    [120, 10, -100, -95],
    [175, 53.7, -117.2, -121.5],
    [215, 46.8, -99.8, -132],
    [250, 46.8, -90, -10],
    [265, 46.8, -90, -10],
    [345, 15.6, -90.6, -20],
    [360, 15.6, -90.6, -20],
  ];
  driveAngle(bh.boom, CYCLE, keyed(arm.map((k) => [k[0], k[1]])));
  driveAngle(bh.stick, CYCLE, keyed(arm.map((k) => [k[0], k[2]])));
  driveAngle(bh.bucket, CYCLE, keyed(arm.map((k) => [k[0], k[3]])));
  bh.load.renderable.visible = false;
  setVisible(bh.load, CYCLE, 85, true);
  setVisible(bh.load, CYCLE, 235, false);

  for (const [i, [x, z]] of [
    [-2.1, 1.4],
    [-0.3, 1.4],
    [-2.3, 5.75],
    [-0.1, 5.75],
  ].entries())
    cone(s, `cone-${i}`, x, z);
  // Pipes waiting to be laid, along the west side.
  for (let i = 0; i < 2; i++)
    s.cyl(`pipe-${i}`, [-3.0 - i * 0.62, 0.35, 3.4], [0.6, 3.0, 0.6], C.concrete, {
      rot: qX(Math.PI / 2),
    });
  s.cyl('pipe-2', [-3.31, 0.86, 3.4], [0.6, 3.0, 0.6], C.concrete, { rot: qX(Math.PI / 2) });
  pallet(s, 'bricks', 3.9, -3.8, true, C.red, 0.7);
  s.box('toolbox', [4.4, 0.25, 4.6], [0.8, 0.4, 0.45], C.red);

  // Two diggers trimming the trench, out of the bucket's way.
  const d0 = standing(s, 'digger-0', [-1.2, Y, 5.85], [-1.2, 0, 3.5], hiVis[0], 1.76);
  digging(d0, 84);
  shovel(s, 'digger-0');
  const d1 = standing(s, 'digger-1', [-2.15, Y, 4.75], [0, 0, 4.75], hiVis[1], 1.68);
  digging(d1, 76, 34, 30);
  shovel(s, 'digger-1');
  // A barrow run from the trench to the pile and back; hands on the handles.
  const run = walkers(
    s,
    'barrow',
    [
      [-0.2, 4.9, 120],
      [1.3, 3.4],
      [2.75, 2.75, 60],
      [1.6, 3.9],
    ],
    1,
    1.0,
    () =>
      workerFigure(hiVis[2], 1.74, {
        intent: { ik: { 'hand.r': [-0.26, 0.74, 0.34], 'hand.l': [0.26, 0.74, 0.34] } },
      }),
  );
  const W = { parent: 'barrow' };
  s.box('barrow-tray', [0, 0.55, 0.85], [0.62, 0.3, 0.8], C.steelDark, W);
  s.cyl('barrow-wheel', [0, 0.19, 1.32], [0.36, 0.08, 0.36], C.rubber, {
    ...W,
    rot: qZ(Math.PI / 2),
  });
  for (const side of [-1, 1])
    s.box(
      `barrow-handle-${side < 0 ? 'r' : 'l'}`,
      [side * 0.26, 0.6, 0.62],
      [0.04, 0.04, 0.85],
      C.timberDark,
      {
        ...W,
        rot: elev(-14),
      },
    );
  const soil = s.box('barrow-soil', [0, 0.66, 0.85], [0.5, 0.16, 0.66], C.spoil, W);
  // Full from the end of the hold at the trench until it is tipped at the pile.
  const legs = run.segments;
  const off = run.offsets[0];
  const fullFrom = legs[0].start + legs[0].hold - 20;
  const fullTo = legs[2].start + 30;
  setVisible(soil, run.period, fullFrom - off, true);
  setVisible(soil, run.period, fullTo - off, false);
  soil.renderable.visible = off >= fullFrom && off < fullTo;

  write(
    'construction-dig-small',
    {
      format: 'molen/scene@3',
      name: 'Construction site: groundworks (small)',
      seed: 'construction-dig-small-1',
      tickRate: TICK_RATE,
      camera: { mode: 'fixed', position: [9, 8, 12], lookAt: [-0.5, 0.5, 0.5] },
      entities: s.entities(),
    },
    { min: [-6.5, -8, -6.5], max: [6.5, 8, 6.5] },
  );
  console.log(`  backhoe cycle ${CYCLE}, barrow ${run.period}`);
}

// =====================================================================================
// construction-build-large: 28 x 22 m. A tower crane lifting steel onto a rising frame.
// =====================================================================================
{
  workerCount = 0;
  const s = makeScene();
  ground(s, 28, 22);
  s.box('hardstanding', [3.0, 0.0, -6.8], [21.0, 0.1, 7.8], C.gravel);
  // --- the frame: 12 columns on a 4 x 4.5 m grid, a deck over the west two bays ---
  const steel = C.steel;
  const xs = [-11, -7, -3, 1];
  const zs = [-1, 3.5, 8];
  const deckY = 3.79;
  s.box('slab', [-5, 0.0, 3.5], [12.8, 0.11, 9.8], C.concrete);
  for (const x of xs)
    for (const z of zs) s.box(`column-${x}-${z}`, [x, 1.83, z], [0.3, 3.6, 0.3], steel);
  for (const z of zs) s.box(`beam-x-${z}`, [-5, 3.42, z], [12.3, 0.42, 0.24], steel);
  for (const x of xs) s.box(`beam-z-${x}`, [x, 3.42, 3.5], [0.24, 0.42, 9.3], steel);
  s.box('deck', [-7, deckY - 0.08, 3.5], [8.3, 0.16, 9.3], C.concrete);
  // The storey above: west columns up, the first beams across.
  for (const [x, z] of [
    [-11, -1],
    [-11, 3.5],
    [-11, 8],
    [-7, -1],
    [-7, 3.5],
  ])
    s.box(`column-up-${x}-${z}`, [x, deckY + 1.8, z], [0.3, 3.6, 0.3], steel);
  s.box('beam-up-x-0', [-9, deckY + 3.4, -1], [4.3, 0.42, 0.24], steel);
  s.box('beam-up-x-1', [-9, deckY + 3.4, 3.5], [4.3, 0.42, 0.24], steel);
  s.box('beam-up-z-0', [-11, deckY + 3.4, 3.5], [0.24, 0.42, 9.3], steel);
  // Cross bracing in the open east bay.
  const bl = Math.hypot(4, 3.4);
  s.box('brace-0', [-1, 1.8, 8], [0.12, bl, 0.12], steel, { rot: qZ(-Math.atan2(4, 3.4)) });
  s.box('brace-1', [-1, 1.8, 8], [0.12, bl, 0.12], steel, { rot: qZ(Math.atan2(4, 3.4)) });
  // Scaffold along the front face, its top lift level with the deck.
  scaffold(s, 'scaffold', -11.3, -3.3, -1.95, [1.85, 3.7]);

  // --- the tower crane: one lift from the stack to the deck and back every 64 s ---
  const LOOP = 1920;
  const STEP = 20;
  const cx = 6.0;
  const cz = 4.5;
  const crane = towerCrane(s, 'crane', cx, cz, 16.5, 14);
  const slewY = crane.top + 0.4;
  const below = 1.55; // bundle centre under the hook block
  const stack = [9.4, -7.2];
  const drop = [-6.2, 2.0];
  const bearing = (p) => Math.atan2(p[0] - cx, p[1] - cz) / DEG;
  const thS = bearing(stack);
  let thD = bearing(drop);
  if (thD < thS) thD += 360;
  const rS = Math.hypot(stack[0] - cx, stack[1] - cz);
  const rD = Math.hypot(drop[0] - cx, drop[1] - cz);
  const stackTop = 0.16 + 3 * 0.32;
  const sY = stackTop + 0.16;
  const dY = deckY + 0.16;
  const hookAt = (y) => slewY + 0.15 - below - y; // hoist length that sets a bundle at y
  const high = 4.0;
  const slew = keyed([
    [0, thS],
    [540, thS],
    [1020, thD],
    [1440, thD],
    [1920, thS],
  ]);
  const reach = keyed([
    [0, rS],
    [560, rS],
    [1000, rD],
    [1460, rD],
    [1900, rS],
    [1920, rS],
  ]);
  const hoist = keyed([
    [0, high],
    [240, hookAt(sY)],
    [330, hookAt(sY)],
    [540, high],
    [1020, high],
    [1200, hookAt(dY)],
    [1290, hookAt(dY)],
    [1440, high],
    [1920, high],
  ]);
  crane.slew.rot = yaw(slew(0));
  drive(crane.slew, LOOP, 'transform', 'rot', slew, (a) => yaw(a), STEP);
  driveLocal(crane.trolley, LOOP, 'pos[2]', reach, STEP);
  driveLocal(crane.hook, LOOP, 'pos[1]', (t) => -hoist(t), STEP);
  driveLocal(crane.cable, LOOP, 'scale[1]', (t) => hoist(t) - 0.48, STEP);
  // The carried bundle and its slings hang under the hook from pick-up to set-down.
  const red = '#8f5843';
  const carried = [
    s.box('bundle', [0, -below, 0], [0.9, 0.32, 4.2], red, { parent: crane.hook.id }),
  ];
  const sling = Math.hypot(0.75, 1.6);
  for (const [k, end] of [-1, 1].entries())
    carried.push(
      s.box(`sling-${k}`, [0, -1.0, end * 0.8], [0.04, 0.04, sling], C.rubber, {
        parent: crane.hook.id,
        rot: elev(end * (Math.atan2(0.75, 1.6) / DEG)),
        shadows: false,
      }),
    );
  for (const n of carried) {
    n.renderable.visible = false;
    setVisible(n, LOOP, 300, true);
    setVisible(n, LOOP, 1230, false);
  }
  // The stack it comes from, and the bundle set down on the deck.
  const atStack = qY(thS * DEG);
  for (const [k, end] of [-1.4, 1.4].entries())
    s.box(
      `stack-bearer-${k}`,
      add3([stack[0], 0.1, stack[1]], qRot(atStack, [0, 0, end])),
      [1.2, 0.12, 0.14],
      C.timberDark,
      {
        rot: atStack,
      },
    );
  for (let i = 0; i < 3; i++)
    s.box(
      `stack-${i}`,
      [stack[0], 0.32 + i * 0.32, stack[1]],
      [0.95, 0.3, 4.2],
      i === 1 ? C.steelDark : red,
      {
        rot: atStack,
      },
    );
  // The next bundle on the stack: lifted away at 300, a fresh one settles on at 1700-1800.
  const next = s.box('stack-next', [stack[0], sY, stack[1]], [0.9, 0.32, 4.2], red, {
    rot: atStack,
  });
  setVisible(next, LOOP, 300, false);
  setVisible(next, LOOP, 1700, true);
  const nextScale = keyed([
    [0, 1],
    [320, 1],
    [340, 0.05],
    [1700, 0.05],
    [1800, 1],
    [1920, 1],
  ]);
  next.scale = [1, 1, 1];
  drive(next, LOOP, 'transform', 'scale', (t) => [1, nextScale(t), 1], undefined, STEP);
  drive(
    next,
    LOOP,
    'transform',
    'pos',
    (t) => [stack[0], stackTop + 0.16 * nextScale(t), stack[1]],
    undefined,
    STEP,
  );
  // Set down at 1230; the steel is taken into the frame (flattens away) at 1500-1580.
  const atDeck = qY(thD * DEG);
  const placed = s.box('placed', [drop[0], dY, drop[1]], [0.9, 0.32, 4.2], red, { rot: atDeck });
  placed.renderable.visible = false;
  setVisible(placed, LOOP, 1230, true);
  setVisible(placed, LOOP, 1580, false);
  const placedScale = keyed([
    [0, 1],
    [1500, 1],
    [1580, 0.05],
    [1600, 1],
    [1920, 1],
  ]);
  placed.scale = [1, 1, 1];
  drive(placed, LOOP, 'transform', 'scale', (t) => [1, placedScale(t), 1], undefined, STEP);
  drive(
    placed,
    LOOP,
    'transform',
    'pos',
    (t) => [drop[0], deckY + 0.16 * placedScale(t), drop[1]],
    undefined,
    STEP,
  );
  // Safety fencing round the crane base.
  for (const [k, [x, z, along]] of [
    [cx, cz - 2.6, 'x'],
    [cx, cz + 2.6, 'x'],
    [cx - 2.6, cz, 'z'],
    [cx + 2.6, cz, 'z'],
  ].entries())
    s.box(`fence-${k}`, [x, 0.6, z], along === 'x' ? [5.2, 1.0, 0.04] : [0.04, 1.0, 5.2], C.cone, {
      shadows: false,
    });
  for (const [k, [dx, dz]] of [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ].entries())
    s.box(`fence-post-${k}`, [cx + dx * 2.6, 0.62, cz + dz * 2.6], [0.08, 1.2, 0.08], C.steelDark);

  // --- the mixer truck by the frame, drum turning ---
  const mixer = mixerTruck(s, 'mixer', [-4.8, 0.02, -6.0], 90);
  spin(mixer.drum, 180, qZ, IDENT, 12);
  s.box('concrete-skip', [-9.7, 0.45, -6.0], [1.2, 0.8, 1.2], C.steelDark);

  // --- people ---
  standing(s, 'slinger', [8.0, Y, -5.9], [9.4, 0, -7.2], hiVis[1], 1.75, {
    intent: { lookAt: { entity: 'crane-hook' } },
  });
  standing(s, 'deckhand', [-4.4, deckY, 0.3], [-6.2, deckY, 2.0], hiVis[0], 1.72, {
    intent: { mode: 'idle', lookAt: { entity: 'crane-hook' } },
  });
  // A welder at the corner column on the deck, sparks flickering at the joint.
  standing(s, 'welder', [-10.35, deckY, 7.3], [-11, deckY, 8], hiVis[2], 1.7, {
    intent: {
      mode: 'idle',
      lookAt: { entity: 'weld-flash' },
      overrides: { spine: q4(qX(24 * DEG)) },
      ik: { 'hand.r': [-0.12, 1.05, 0.5], 'hand.l': [0.1, 1.1, 0.46] },
    },
  });
  // The arc: a blue-white point at the joint and an orange spray of sparks below it, flickering
  // for two seconds in every five. (Palette colors only: in a dark scene it will not glow.)
  const flash = s.box('weld-flash', [-10.8, deckY + 1.0, 7.8], [0.2, 0.2, 0.2], '#f2faff', {
    shadows: false,
  });
  const sparks = s.box('weld-sparks', [-10.72, deckY + 0.7, 7.72], [0.3, 0.45, 0.3], '#ffb347', {
    shadows: false,
  });
  const FLASH = 150;
  for (const n of [flash, sparks]) {
    n.renderable.visible = false;
    for (const [on, off] of [
      [0, 5],
      [8, 14],
      [17, 21],
      [25, 34],
      [37, 41],
      [44, 52],
      [55, 60],
    ]) {
      setVisible(n, FLASH, on, true);
      setVisible(n, FLASH, off, false);
    }
  }
  // Two on the scaffold's top lift, walking it and stopping at each end.
  walkers(
    s,
    'scaffolder',
    [
      [-10.6, -1.95, 120],
      [-4.0, -1.95, 90],
    ],
    2,
    1.1,
    (_id, k) => workerFigure(hiVis[3 + k], 1.72 + k * 0.06),
    { y: 3.7, raised: true },
  );
  // Three on the ground, fetching and carrying.
  boards(s, 'timber', 11.4, 9.4, 3.4, 1.1, 4, C.timber);
  boards(s, 'formwork', 12.0, 3.0, 2.6, 1.3, 5, '#c9b07a');
  toilet(s, 'toilet', 12.6, -9.4);
  walkers(
    s,
    'carrier',
    [
      [11.0, 8.3, 90],
      [6.0, 8.7],
      [2.2, 7.5, 90],
      [6.0, 8.5],
    ],
    1,
    1.2,
    () => workerFigure(hiVis[0], 1.8),
  );
  shoulderPlank(s, 'carrier');
  walkers(
    s,
    'labourer',
    [
      [8.2, -5.0, 90],
      [1.6, -3.5],
      [-1.8, -3.5, 75],
      [2.0, -3.9],
    ],
    1,
    1.25,
    () => workerFigure(hiVis[1], 1.66),
  );
  walkers(
    s,
    'fixer',
    [
      [12.4, -1.0, 120],
      [9.6, 0.6],
      [2.1, 0.5, 90],
      [9.6, 0.2],
    ],
    1,
    1.15,
    () => workerFigure(hiVis[4], 1.74),
  );

  write(
    'construction-build-large',
    {
      format: 'molen/scene@3',
      name: 'Construction site: structure (large)',
      seed: 'construction-build-large-1',
      tickRate: TICK_RATE,
      camera: { mode: 'fixed', position: [22, 20, -30], lookAt: [0, 5, 0] },
      entities: s.entities(),
    },
    { min: [-14.5, -8, -11.5], max: [14.5, 24, 11.5] },
  );
  console.log(`  crane ${LOOP}, drum 180, flash ${FLASH}`);
}

// =====================================================================================
// construction-build-small: 12 x 12 m. A scissor lift at a timber frame, a cement mixer.
// =====================================================================================
{
  workerCount = 0;
  const s = makeScene();
  ground(s, 12, 12);
  s.box('slab', [-2.2, 0.0, 2.1], [6.2, 0.11, 5.6], C.concrete);
  // --- the frame: sole plates, studs, top plates on two walls, one wall half up ---
  const x0 = -5.1;
  const x1 = 0.7;
  const z0 = -0.5;
  const z1 = 4.7;
  const H = 2.5;
  const stud = [0.1, H, 0.14];
  const plate = 0.1;
  s.box('sole-n', [(x0 + x1) / 2, 0.11, z0], [x1 - x0, 0.1, 0.14], C.timber);
  s.box('sole-s', [(x0 + x1) / 2, 0.11, z1], [x1 - x0, 0.1, 0.14], C.timber);
  s.box('sole-w', [x0, 0.11, (z0 + z1) / 2], [0.14, 0.1, z1 - z0], C.timber);
  s.box('sole-e', [x1, 0.11, (z0 + z1) / 2], [0.14, 0.1, z1 - z0], C.timber);
  const studY = 0.16 + H / 2;
  for (let i = 0; i <= 6; i++)
    s.box(`stud-n-${i}`, [lerp(x0, x1, i / 6), studY, z0], stud, C.timber);
  s.box('top-n', [(x0 + x1) / 2, 0.16 + H + plate / 2, z0], [x1 - x0, plate, 0.14], C.timber);
  for (let i = 1; i <= 5; i++)
    s.box(`stud-w-${i}`, [x0, studY, lerp(z0, z1, i / 5)], [0.14, H, 0.1], C.timber);
  s.box('top-w', [x0, 0.16 + H + plate / 2, (z0 + z1) / 2], [0.14, plate, z1 - z0], C.timber);
  for (let i = 1; i <= 3; i++)
    s.box(`stud-s-${i}`, [lerp(x0, x1, i / 6), studY, z1], stud, C.timber);
  s.box('stud-e-1', [x1, studY, z1], [0.14, H, 0.1], C.timber);
  const bLen = Math.hypot(2.4, H);
  s.box('brace-n', [x0 + 1.4, studY, z0 + 0.09], [0.06, bLen, 0.04], C.timberDark, {
    rot: qZ(-Math.atan2(2.4, H)),
  });
  // Two roof trusses set on the west end.
  for (const [k, x] of [x0 + 0.1, x0 + 0.7].entries()) {
    const span = z1 - z0;
    const rise = 1.3;
    const top = 0.16 + H + plate;
    const rl = Math.hypot(span / 2, rise);
    const pitch = Math.atan2(rise, span / 2) / DEG;
    s.box(`truss-${k}-tie`, [x, top + 0.05, (z0 + z1) / 2], [0.08, 0.1, span], C.timber);
    s.box(`truss-${k}-n`, [x, top + rise / 2, z0 + span / 4], [0.08, 0.12, rl], C.timber, {
      rot: elev(pitch),
    });
    s.box(`truss-${k}-s`, [x, top + rise / 2, z1 - span / 4], [0.08, 0.12, rl], C.timber, {
      rot: elev(-pitch),
    });
  }

  // --- the scissor lift by the front wall: up, hold while its rider works, down ---
  const LOOP = 900; // 30 s
  const STEP = 30;
  const lift = scissorLift(s, 'lift', [-1.6, 0.02, -1.85], 90);
  const alpha = keyed([
    [0, 4],
    [120, 4],
    [390, 13],
    [690, 13],
    [870, 4],
    [900, 4],
  ]);
  const stageY = (k) => (t) => lift.base + (k + 0.5) * lift.L * Math.sin(alpha(t) * DEG);
  lift.stages.forEach(({ stage, pairs }, k) => {
    driveLocal(stage, LOOP, 'pos[1]', stageY(k), STEP);
    for (const { node, sign } of pairs)
      driveAngle(node, LOOP, (t) => sign * alpha(t), elev, IDENT, STEP);
  });
  driveLocal(
    lift.platform,
    LOOP,
    'pos[1]',
    (t) => lift.base + 3 * lift.L * Math.sin(alpha(t) * DEG) + 0.06,
    STEP,
  );
  const rider = s.node('lift-rider', {
    parent: lift.platform.id,
    pos: [-0.3, 0.06, 0.2],
    rot: qY(-Math.PI / 2),
    components: workerFigure(hiVis[0], 1.74, {
      facing: 'manual',
      speedSource: 'transform',
      intent: { mode: 'idle', lookAt: { pos: [-1.6, 2.9, z0] } },
    }),
  });
  // At the top the rider reaches forward to the wall plate; hands down on the way down.
  const hands = { 'hand.r': [-0.2, 1.08, 0.5], 'hand.l': [0.22, 1.12, 0.48] };
  cue(rider, LOOP, 400, { set: { component: 'figureIntent', path: 'ik', value: hands } });
  cue(rider, LOOP, 680, { set: { component: 'figureIntent', path: 'ik', value: {} } });

  // --- the cement mixer, its drum turning, and a labourer shovelling sand into it ---
  const cm = cementMixer(s, 'cement-mixer', [-3.2, 0.02, -3.4], 135);
  spin(cm.drum, 90, qY, IDENT, 6);
  mound(s, 'sand', [-4.9, 0, -4.7], [0.95, 0.5, 0.8], '#cdb487');
  pallet(s, 'cement', -1.4, -4.9, true, '#d9d4c6', 0.5);
  const shoveller = standing(s, 'shoveller', [-4.05, Y, -3.95], [-4.9, 0, -4.7], hiVis[1], 1.7);
  digging(shoveller, 70, 36);
  shovel(s, 'shoveller');

  // --- a carpenter fetching studs from the timber stack to the open east wall ---
  boards(s, 'timber', 3.6, -3.9, 3.0, 1.0, 4, C.timber);
  const carp = walkers(
    s,
    'carpenter',
    [
      [3.0, -2.9, 90],
      [2.4, -0.4],
      [1.45, 2.0, 90],
      [2.6, -0.2],
    ],
    1,
    1.15,
    () => workerFigure(hiVis[2], 1.78),
  );
  shoulderPlank(s, 'carpenter');
  s.box('sawhorse', [2.4, 0.45, 3.4], [1.0, 0.08, 0.12], C.timberDark);
  for (const dx of [-0.4, 0.4])
    s.box(
      `sawhorse-leg-${dx < 0 ? 'w' : 'e'}`,
      [2.4 + dx, 0.22, 3.4],
      [0.06, 0.44, 0.4],
      C.timberDark,
    );

  write(
    'construction-build-small',
    {
      format: 'molen/scene@3',
      name: 'Construction site: structure (small)',
      seed: 'construction-build-small-1',
      tickRate: TICK_RATE,
      camera: { mode: 'fixed', position: [8, 7, -11], lookAt: [-1, 1.2, 0.5] },
      entities: s.entities(),
    },
    { min: [-6.5, -8, -6.5], max: [6.5, 8, 6.5] },
  );
  console.log(`  lift ${LOOP}, carpenter ${carp.period}, drum 90`);
}
