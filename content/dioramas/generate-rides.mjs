// Writes the data-only ride dioramas: ferris-wheel/, carousel/ and fairground/ (scene.json and
// bounds.json each). Their scenes carry no scripts, so a host builds them with buildDataWorld from
// @bendyline/molen-kernel/data, without SES. Geometry and timing follow fair/scripts/fair.ts:
//
// - A wheel hub turns by a chain of short `tween`s on transform.rot, restarted by `cues` every
//   revolution; spokes and rims are its children (`parent` + `localTransform`). Gondolas follow a
//   closed circular `path` instead, so they never rotate and stay upright; riders are their children.
// - A carousel rotor turns the same way; horses are its children, each bobbing with a pingpong
//   tween on its local height, and riders sit on the horses.
// - Visitors walk the fair's loop at a constant pace. Per-visitor `cues` start one `path` leg at a
//   time; a leg's `delay` is the hold at a booth or in front of a ride. Gait comes from the motion.
//
// Edit this file, then run `node content/dioramas/generate-rides.mjs` from the repository root.
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const TAU = Math.PI * 2;
const TICK_RATE = 30;
const paint = ['#a95e50', '#5c8a9a', '#d3ae59', '#92a577'];
const skins = ['#d7a880', '#9b6548', '#e3bd9e', '#704a38'];

const r = (x, d = 4) => {
  const v = Number(x.toFixed(d));
  return Object.is(v, -0) ? 0 : v;
};
const v3 = (p, d = 4) => p.map((x) => r(x, d));
const q4 = (q) => q.map((x) => r(x, 6));
const quatZ = (a) => [0, 0, Math.sin(a / 2), Math.cos(a / 2)];
const quatY = (a) => [0, Math.sin(a / 2), 0, Math.cos(a / 2)];
const IDENT = [0, 0, 0, 1];

function primitive(size, color, ref = 'box') {
  return {
    kind: 'primitive',
    ref,
    primitive: { size: v3(size) },
    materialRef: `palette:${color}`,
    shadows: { cast: true, receive: true },
  };
}

/** A primitive entity; with `parent`, pos/rot are parent-relative and `world` is the initial world pose. */
function shape(list, id, pos, size, color, opts = {}) {
  const rot = opts.rot ?? IDENT;
  const components = {};
  if (opts.parent) {
    const world = opts.world ?? { pos, rot };
    components.transform = { pos: v3(world.pos), rot: q4(world.rot) };
    components.parent = { id: opts.parent };
    components.localTransform = { pos: v3(pos), rot: q4(rot) };
  } else {
    components.transform = { pos: v3(pos), rot: q4(rot) };
  }
  components.renderable = primitive(size, color, opts.ref ?? 'box');
  Object.assign(components, opts.extra ?? {});
  list.push({ id, components });
}

function personComponents(id, color, height, opts = {}) {
  return {
    renderable: { kind: 'figure', ref: 'procedural', lod: 1, shadows: { cast: true } },
    figure: {
      preset: opts.preset ?? 'human.adult',
      ...(opts.facing ? { facing: opts.facing } : {}),
      height,
      ...(opts.speedSource ? { speedSource: opts.speedSource } : {}),
      palette: {
        top: color,
        bottom: opts.bottom ?? '#53677b',
        skin: skins[id.length % 4],
        shoes: '#42494b',
      },
    },
    ...(opts.intent ? { figureIntent: opts.intent } : {}),
  };
}

function pad(list, w, d, ground = '#c9b98f') {
  // Buried foundation: closes the edges when the stage stands on the highest ground sample.
  shape(list, 'foundation', [0, -5.05, 0], [w, 10, d], '#a9a59c');
  // Walking surface, top at y = 0.04 so standing figures count as grounded (within 0.05 m of 0).
  shape(list, 'grounds', [0, -0.01, 0], [w - 0.2, 0.1, d - 0.2], ground);
}

// --- Ferris wheel (centre cx, cz; axle at y = 13) ---
const WHEEL_REV = 48 * TICK_RATE; // ticks per revolution
const WHEEL_STEP = 30; // ticks per hub tween (7.5 degrees)
const GONDOLA_POINTS = 36;

function wheel(list, cx, cz) {
  const cy = 13;
  // A-frames: each leg runs from (±7, 0) on the ground to the side of the axle (±0.3, 13).
  const bottom = 7;
  const top = 0.3;
  const rise = cy;
  const lean = Math.atan2(bottom - top, rise);
  const length = Math.hypot(bottom - top, rise) + 0.4;
  let leg = 0;
  for (const side of [-1, 1])
    for (const dz of [-3, 3])
      shape(
        list,
        `wheel-leg-${leg++}`,
        [cx + (side * (bottom + top)) / 2, rise / 2, cz + dz],
        [0.45, length, 0.45],
        '#b8bfc4',
        { rot: quatZ(side * lean) },
      );
  shape(list, 'wheel-axle', [cx, cy, cz], [1, 1, 6], '#b8bfc4');

  // The hub turns: 48 tweens of 7.5 degrees each, chained by cues that repeat every revolution.
  const hubRot = (tick) => quatZ((tick / WHEEL_REV) * TAU);
  const cues = [];
  for (let k = 0; k < WHEEL_REV / WHEEL_STEP; k++) {
    cues.push({
      tick: k * WHEEL_STEP,
      do: [
        {
          tween: {
            component: 'transform',
            path: 'rot',
            from: q4(hubRot(k * WHEEL_STEP)),
            to: q4(hubRot((k + 1) * WHEEL_STEP)),
            ticks: WHEEL_STEP,
          },
        },
      ],
    });
  }
  list.push({
    id: 'wheel-hub',
    components: {
      transform: { pos: v3([cx, cy, cz]), rot: IDENT },
      cues: { loop: WHEEL_REV, cues },
    },
  });

  for (let n = 0; n < 12; n++) {
    const a = (n * TAU) / 12;
    const spokeLocal = [Math.cos(a) * 5.25, Math.sin(a) * 5.25, 0];
    shape(list, `spoke-${n}`, spokeLocal, [0.2, 10.5, 0.2], '#d3ae59', {
      parent: 'wheel-hub',
      rot: quatZ(a - Math.PI / 2),
      world: { pos: [cx + spokeLocal[0], cy + spokeLocal[1], cz], rot: quatZ(a - Math.PI / 2) },
    });
    const mid = a + TAU / 24;
    const rimLocal = [Math.cos(mid) * 10.14, Math.sin(mid) * 10.14, 0];
    shape(list, `rim-${n}`, rimLocal, [5.5, 0.25, 0.25], '#a95e50', {
      parent: 'wheel-hub',
      rot: quatZ(mid + Math.PI / 2),
      world: { pos: [cx + rimLocal[0], cy + rimLocal[1], cz], rot: quatZ(mid + Math.PI / 2) },
    });
  }
  for (let n = 0; n < 12; n++) {
    const a = (n * TAU) / 12;
    // Gondolas hang 0.7 m below their rim point and follow a closed circle, so they stay upright.
    const at = (angle) => [cx + Math.cos(angle) * 10.5, cy + Math.sin(angle) * 10.5 - 0.7, cz];
    const points = [];
    for (let k = 1; k < GONDOLA_POINTS; k++) points.push(v3(at(a + (k * TAU) / GONDOLA_POINTS)));
    const gpos = at(a);
    shape(list, `gondola-${n}`, gpos, [2.5, 1.2, 2.4], paint[n % 4], {
      extra: { path: { points, ticks: WHEEL_REV, loop: 'loop' } },
    });
    const child = (local) => ({
      pos: [gpos[0] + local[0], gpos[1] + local[1], gpos[2] + local[2]],
      rot: IDENT,
    });
    shape(list, `canopy-${n}`, [0, 2.1, 0], [2.8, 0.18, 2.7], '#efe3c4', {
      parent: `gondola-${n}`,
      world: child([0, 2.1, 0]),
    });
    for (const [i, side] of [-1, 1].entries())
      shape(list, `gondola-post-${n}-${i}`, [side * 1.1, 1.1, 0], [0.09, 2.1, 0.09], '#b8bfc4', {
        parent: `gondola-${n}`,
        world: child([side * 1.1, 1.1, 0]),
      });
    const id = `rider-${n}`;
    list.push({
      id,
      components: {
        transform: { pos: v3(child([0, 0.6, 0]).pos), rot: IDENT },
        parent: { id: `gondola-${n}` },
        localTransform: { pos: [0, 0.6, 0], rot: IDENT },
        ...personComponents(id, paint[(n + 1) % 4], 1.5, {
          facing: 'manual',
          speedSource: 'transform',
          intent: { mode: 'sit' },
        }),
      },
    });
  }
}

// --- Carousel (centre cx, cz) ---
const CAROUSEL_REV = 18 * TICK_RATE;
const CAROUSEL_STEP = 15; // 10 degrees per tween
const BOB_HALF = 47; // ticks from low to high (a full bob is ~pi seconds, as fair.ts)

function easeQuadInOut(t) {
  return t < 0.5 ? 2 * t * t : 1 - ((-2 * t + 2) * (-2 * t + 2)) / 2;
}

function carousel(list, cx, cz) {
  shape(list, 'carousel-step', [cx, 0.12, cz], [15, 0.24, 15], '#8f7458', { ref: 'cylinder' });
  shape(list, 'carousel-deck', [cx, 0.4, cz], [14, 0.5, 14], '#b98c67', { ref: 'cylinder' });
  shape(list, 'carousel-roof', [cx, 4.5, cz], [15, 0.4, 15], '#a95e50', { ref: 'cylinder' });
  shape(list, 'carousel-roof-tier', [cx, 5, cz], [10, 0.6, 10], '#efe3c4', { ref: 'cylinder' });
  shape(list, 'carousel-roof-crown', [cx, 5.6, cz], [5, 0.7, 5], '#a95e50', { ref: 'cylinder' });
  shape(list, 'carousel-finial', [cx, 6.25, cz], [0.7, 0.7, 0.7], '#d3ae59', { ref: 'sphere' });
  shape(list, 'carousel-mast', [cx, 2.4, cz], [0.5, 4.8, 0.5], '#d3ae59', { ref: 'cylinder' });
  shape(list, 'carousel-drum', [cx, 3.7, cz], [3.2, 1.2, 3.2], '#5c8a9a', { ref: 'cylinder' });
  for (let k = 0; k < 24; k++) {
    const a = (k * TAU) / 24;
    shape(
      list,
      `carousel-valance-${k}`,
      [cx + Math.cos(a) * 7.45, 4.05, cz + Math.sin(a) * 7.45],
      [1.95, 0.55, 0.1],
      k % 2 ? '#efe3c4' : '#a95e50',
      { rot: quatY(-(a + Math.PI / 2)) },
    );
  }
  // The rotor turns the horses: yaw falls by 10 degrees every 15 ticks (clockwise from above, as fair.ts).
  const rotorRot = (tick) => quatY(-(tick / CAROUSEL_REV) * TAU);
  const cues = [];
  for (let k = 0; k < CAROUSEL_REV / CAROUSEL_STEP; k++)
    cues.push({
      tick: k * CAROUSEL_STEP,
      do: [
        {
          tween: {
            component: 'transform',
            path: 'rot',
            from: q4(rotorRot(k * CAROUSEL_STEP)),
            to: q4(rotorRot((k + 1) * CAROUSEL_STEP)),
            ticks: CAROUSEL_STEP,
          },
        },
      ],
    });
  list.push({
    id: 'carousel-rotor',
    components: {
      transform: { pos: v3([cx, 0, cz]), rot: IDENT },
      cues: { loop: CAROUSEL_REV, cues },
    },
  });
  for (let n = 0; n < 12; n++) {
    const a = (n * TAU) / 12;
    const color = paint[n % 4];
    const x = Math.cos(a) * 5;
    const z = Math.sin(a) * 5;
    const yaw = quatY(-a);
    shape(list, `carousel-pole-${n}`, [x, 2.5, z], [0.08, 4, 0.08], '#d3ae59', {
      parent: 'carousel-rotor',
      rot: yaw,
      world: { pos: [cx + x, 2.5, cz + z], rot: yaw },
    });
    // Bob: a pingpong tween on the horse's height, quarter phases around the ring.
    const quarter = n % 4;
    const rising = quarter < 2;
    const elapsed = quarter % 2 === 1 ? Math.round(BOB_HALF / 2) : 0;
    const from = rising ? 1.0 : 1.6;
    const to = rising ? 1.6 : 1.0;
    const y = from + (to - from) * easeQuadInOut(elapsed / BOB_HALF);
    const seat = `carousel-seat-${n}`;
    shape(list, seat, [x, y, z], [0.55, 0.55, 1.5], color, {
      parent: 'carousel-rotor',
      rot: yaw,
      world: { pos: [cx + x, y, cz + z], rot: yaw },
      extra: {
        tween: {
          tweens: [
            {
              id: 'bob',
              component: 'localTransform',
              path: 'pos[1]',
              from,
              to,
              ticks: BOB_HALF,
              easing: 'quadInOut',
              loop: 'pingpong',
              ...(elapsed > 0 ? { elapsed } : {}),
            },
          ],
        },
      },
    });
    // Children of the seat; their initial world poses are refined by the hierarchy on tick 0.
    const fwd = [-Math.sin(a), Math.cos(a)]; // seat-local +Z in world XZ
    const right = [Math.cos(a), Math.sin(a)]; // seat-local +X in world XZ
    const childWorld = (l) => ({
      pos: [
        cx + x + right[0] * l[0] + fwd[0] * l[2],
        y + l[1],
        cz + z + right[1] * l[0] + fwd[1] * l[2],
      ],
      rot: yaw,
    });
    shape(list, `carousel-neck-${n}`, [0, 0.45, 0.62], [0.32, 0.8, 0.32], color, {
      parent: seat,
      world: childWorld([0, 0.45, 0.62]),
    });
    shape(list, `carousel-head-${n}`, [0, 0.82, 0.86], [0.3, 0.32, 0.62], color, {
      parent: seat,
      world: childWorld([0, 0.82, 0.86]),
    });
    shape(list, `carousel-saddle-${n}`, [0, 0.3, -0.05], [0.6, 0.08, 0.55], '#efe3c4', {
      parent: seat,
      world: childWorld([0, 0.3, -0.05]),
    });
    if (n % 2) continue;
    // Every other horse carries a rider.
    const id = `carousel-rider-${n / 2}`;
    list.push({
      id,
      components: {
        transform: { pos: v3(childWorld([0, 0.4, 0]).pos), rot: q4(yaw) },
        parent: { id: seat },
        localTransform: { pos: [0, 0.4, 0], rot: IDENT },
        ...personComponents(id, paint[(n + 1) % 4], 1.25, {
          facing: 'manual',
          speedSource: 'transform',
          intent: { mode: 'sit' },
        }),
      },
    });
  }
}

function standing(list, id, pos, color, height, lookAt, preset) {
  const yaw = Math.atan2(-pos[0], -pos[2]);
  list.push({
    id,
    components: {
      transform: { pos: v3(pos), rot: q4(quatY(yaw)) },
      ...personComponents(id, color, height, {
        facing: 'manual',
        preset,
        ...(lookAt ? { intent: { lookAt: { entity: lookAt } } } : {}),
      }),
    },
  });
}

// --- Booths, vendors and visitors (fairground) ---
function booth(list, id, x, z, color) {
  shape(list, `${id}-counter`, [x, 0.9, z], [4.8, 1.6, 2.3], '#be9569');
  let post = 0;
  for (const dx of [-2.4, 2.4])
    for (const dz of [-1.4, 1.4])
      shape(list, `${id}-post-${post++}`, [x + dx, 1.9, z + dz], [0.12, 3.8, 0.12], '#ddd7c7');
  for (let stripe = 0; stripe < 6; stripe++) {
    const c = stripe % 2 ? '#efe3c4' : color;
    shape(list, `${id}-roof-${stripe}`, [x - 2.5 + stripe, 3.7, z], [1.02, 0.18, 3.8], c);
    shape(list, `${id}-valance-${stripe}`, [x - 2.5 + stripe, 3.45, z + 1.9], [1.02, 0.5, 0.12], c);
  }
}

const WALK = 1.3; // m/s
const Y = 0.04;
function visitorRoute() {
  const P = (x, z) => [x, Y, z];
  const pts = [];
  const holds = []; // hold (ticks) before leaving pts[i]
  const add = (p, hold = 0) => {
    pts.push(p);
    holds.push(hold);
  };
  add(P(-30, 7));
  add(P(-30, 17));
  for (const xb of [-20, 0, 20]) {
    add(P(xb - 1.2, 17));
    add(P(xb, 19.4), 90); // browse the booth for 3 s, facing its vendor
    add(P(xb + 1.2, 17));
  }
  add(P(30, 17));
  add(P(30, 7));
  for (const xr of [16, -15]) {
    add(P(xr + 1, 7));
    add(P(xr, 5.5), 75); // watch the ride for 2.5 s
    add(P(xr - 1, 7));
  }
  const segments = pts.map((from, i) => {
    const to = pts[(i + 1) % pts.length];
    const len = Math.hypot(to[0] - from[0], to[2] - from[2]);
    return { from, to, hold: holds[i], move: Math.max(1, Math.round((len / WALK) * TICK_RATE)) };
  });
  let start = 0;
  for (const s of segments) {
    s.start = start;
    start += s.hold + s.move;
  }
  return { segments, period: start };
}

function visitors(list, count) {
  const { segments, period } = visitorRoute();
  const dir = (s) => Math.atan2(s.to[0] - s.from[0], s.to[2] - s.from[2]);
  for (let n = 0; n < count; n++) {
    const id = `visitor-${n}`;
    const offset = Math.round((n * period) / count);
    const c = offset % period;
    const j = segments.findIndex((s) => c >= s.start && c < s.start + s.hold + s.move);
    const seg = segments[j];
    const prev = segments[(j - 1 + segments.length) % segments.length];
    const u = c - seg.start;
    let pos;
    let yaw;
    let initialPath;
    if (u === 0) {
      pos = seg.from;
      yaw = seg.hold > 0 ? dir(prev) : dir(seg);
    } else if (u < seg.hold) {
      pos = seg.from;
      yaw = dir(prev);
      initialPath = { points: [v3(seg.to)], ticks: seg.move, delay: seg.hold - u };
    } else {
      const e = u - seg.hold;
      const f = e / seg.move;
      pos = seg.from.map((v, i) => v + (seg.to[i] - v) * f);
      yaw = dir(seg);
      initialPath = { points: [v3(seg.to)], ticks: seg.move - e };
    }
    const cues = segments.map((s) => ({
      tick: (((s.start - offset) % period) + period) % period,
      do: [
        {
          path: {
            points: [v3(s.to)],
            ticks: s.move,
            ...(s.hold > 0 ? { delay: s.hold } : {}),
          },
        },
      ],
    }));
    cues.sort((a, b) => a.tick - b.tick);
    list.push({
      id,
      components: {
        transform: { pos: v3(pos), rot: q4(quatY(yaw)) },
        ...personComponents(id, paint[n % 4], 1.3 + (n % 4) * 0.15),
        cues: { loop: period, cues },
        ...(initialPath ? { path: initialPath } : {}),
      },
    });
  }
  return period;
}

// Pretty JSON that keeps anything fitting in 100 columns on one line (points, poses, cues).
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

// ferris-wheel
{
  const list = [];
  pad(list, 24, 12);
  wheel(list, 0, 0);
  write(
    'ferris-wheel',
    {
      format: 'molen/scene@3',
      name: 'Ferris wheel',
      seed: 'ferris-wheel-1',
      tickRate: TICK_RATE,
      camera: { mode: 'fixed', position: [20, 12, 34], lookAt: [0, 11, 0] },
      entities: list,
    },
    { min: [-13, -8, -7], max: [13, 27, 7] },
  );
}
// carousel
{
  const list = [];
  pad(list, 16, 16);
  carousel(list, 0, 0);
  standing(list, 'onlooker-0', [6.3, Y, 6.1], '#5c8a9a', 1.72, 'carousel-rider-0');
  standing(list, 'onlooker-1', [-6.5, Y, 6.0], '#d3ae59', 1.15, 'carousel-rider-2', 'human.child');
  standing(list, 'onlooker-2', [-6.2, Y, -6.3], '#92a577', 1.64);
  standing(list, 'onlooker-3', [6.0, Y, -6.4], '#a95e50', 1.68, undefined, 'human.elder');
  write(
    'carousel',
    {
      format: 'molen/scene@3',
      name: 'Carousel',
      seed: 'carousel-1',
      tickRate: TICK_RATE,
      camera: { mode: 'fixed', position: [14, 8, 17], lookAt: [0, 2.2, 0] },
      entities: list,
    },
    { min: [-9, -8, -9], max: [9, 8, 9] },
  );
}
// fairground
{
  const list = [];
  pad(list, 80, 64);
  wheel(list, -15, -8);
  carousel(list, 16, -9);
  for (let n = 0; n < 3; n++) {
    booth(list, `booth-${n}`, -20 + n * 20, 23, paint[n]);
    const id = `vendor-${n}`;
    list.push({
      id,
      components: {
        // In front of the stall, facing the walkway and the browsing visitors.
        transform: { pos: v3([-20 + n * 20, Y, 21]), rot: q4(quatY(Math.PI)) },
        ...personComponents(id, '#efe3c4', 1.7, { facing: 'manual' }),
      },
    });
  }
  const period = visitors(list, 22);
  console.log(`visitor loop: ${period} ticks (${(period / TICK_RATE).toFixed(1)} s)`);
  write(
    'fairground',
    {
      format: 'molen/scene@3',
      name: 'The fairground',
      seed: 'fairground-1',
      tickRate: TICK_RATE,
      camera: { mode: 'fixed', position: [65, 44, 72], lookAt: [0, 2, 0] },
      entities: list,
    },
    { min: [-41, -8, -33], max: [41, 28, 33] },
  );
}
