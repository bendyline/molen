// Writes the data-only ride dioramas: ferris-wheel/, carousel/, fairground/ and great-wheel/
// (the Seattle Great Wheel's stand-in, in its landmark model's frame) (scene.json and
// bounds.json each). Their scenes carry no scripts, so a host builds them with buildDataWorld from
// @bendyline/molen-kernel/data, without SES. Geometry and timing follow fair/scripts/fair.ts:
//
// - A wheel hub turns by a chain of short `tween`s on transform.rot, restarted by `cues` every
//   revolution; spokes and rims are its children (`parent` + `localTransform`). Gondolas follow a
//   closed circular `path` instead, so they never rotate and stay upright; riders are their children.
// - A carousel rotor turns the same way; horses are its children, each bobbing with a pingpong
//   tween on its local height, and riders sit on the horses.
// - Rides a host's walker can board are `mountable`: every gondola has two free seats beside its
//   own rider, boarded from (and left onto) the loading deck its floor passes at the bottom of the
//   turn; every riderless horse has a saddle, boarded from (and left onto) the deck beside it. The
//   Earth view seats a rider by reading where the seat is drawn (see docs-src/guide/rides.md).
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

// --- Ferris wheel (centre cx, cz; axle at y = 12) ---
const WHEEL_REV = 48 * TICK_RATE; // ticks per revolution
const WHEEL_STEP = 30; // ticks per hub tween (7.5 degrees)
const GONDOLA_POINTS = 36;
/** A gondola's seats and boarding point, in its own frame (its tub is 2.5 × 1.2 × 2.4, centred). */
const GONDOLA_SEATS = [
  { id: 'middle', role: 'passenger', position: [0, 0.6, 0] },
  { id: 'right', role: 'passenger', position: [0.75, 0.6, 0] },
];
/** Its floor, 1.8 m out on the loading deck's side (+Z): where a rider boards and gets off. */
const GONDOLA_DOOR = [0, -0.6, 1.8];

function wheel(list, cx, cz) {
  // Low enough that a gondola's floor passes 0.2 m over the ground at the bottom of the turn.
  const cy = 12;
  // The loading deck, beside the bottom of the turn on the riders' side, its top level with a
  // gondola's floor there: riders board from it and get off onto it.
  shape(list, 'wheel-deck', [cx, 0.14, cz + 2.5], [4.4, 0.2, 2.6], '#9a8f7d');
  // A-frames: each leg runs from (±7, 0) on the ground to the side of the axle (±0.3, 12).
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
      extra: {
        path: { points, ticks: WHEEL_REV, loop: 'loop' },
        mountable: {
          title: 'Ferris wheel',
          seats: GONDOLA_SEATS,
          entries: [GONDOLA_DOOR],
          exits: [GONDOLA_DOOR],
          reach: 3,
        },
      },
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
    // The gondola's own rider sits on the left, leaving its free seats to boarding riders.
    const id = `rider-${n}`;
    list.push({
      id,
      components: {
        transform: { pos: v3(child([-0.75, 0.6, 0]).pos), rot: IDENT },
        parent: { id: `gondola-${n}` },
        localTransform: { pos: [-0.75, 0.6, 0], rot: IDENT },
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
        // A riderless horse can be ridden: boarded from the deck on its outer side (local +X is
        // out from the mast), whose top is 0.65 m up while the horse's back bobs 1 to 1.6 m.
        ...(n % 2
          ? {
              mountable: {
                title: 'Carousel',
                seats: [{ id: 'saddle', role: 'passenger', position: [0, 0.4, 0] }],
                entries: [[1.2, -0.65, 0]],
                exits: [[1.2, -0.65, 0]],
                reach: 2.5,
              },
            }
          : {}),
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

// --- The Seattle Great Wheel (a landmark's stand-in) ---
// Drawn in the landmark model's own frame (content/worldgen/source/places/c2/c23/
// a11_seattle_great_wheel/models/generate-seattle-great-wheel.mjs): the wheel in the X-Y plane with
// its axle along Z, hub 28.5 m over the deck (top 0.25 m), gondola pivots on a 25 m circle, 42
// enclosed gondolas, k = 0 at the bottom between the two boarding platforms. The placement plays it
// near the viewer in the model's place (`StructurePlacement.scene`), so the dimensions and colours
// follow the model; it is drawn from primitives, so it is plainer up close.
const GW = {
  deckY: 0.25,
  hubY: 28.5,
  rim: 22.5,
  pivots: 25,
  chordZ: 1.3,
  gondolas: 42,
  rev: 120 * TICK_RATE, // two minutes a turn
  step: 30, // ticks per hub tween (3 degrees)
  points: 60, // a gondola's path round its circle
  steel: '#e3e5e2',
  shade: '#d2d5d3',
  glass: '#2a4566',
  canopy: '#a7c0cb',
  deck: '#857867',
  pile: '#5e5244',
  rail: '#3b4043',
  plinth: '#a9a79f',
};
const quatX = (a) => [Math.sin(a / 2), 0, 0, Math.cos(a / 2)];
/** The rotation taking +Y to `dir` (a primitive's long axis along a strut). */
function quatAlongY(dir) {
  const length = Math.hypot(...dir) || 1;
  const [x, y, z] = dir.map((v) => v / length);
  if (y < -0.99999) return [1, 0, 0, 0];
  const q = [z, 0, -x, 1 + y];
  const n = Math.hypot(...q);
  return q.map((v) => v / n);
}
/** A strut from `a` to `b` (a box or cylinder `thick` across), optionally a child of `parent`. */
function strut(list, id, a, b, thick, color, opts = {}) {
  const dir = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
  const rot = quatAlongY(dir);
  const size = [thick, Math.hypot(...dir), thick];
  if (opts.parent) {
    const origin = opts.origin ?? [0, 0, 0];
    shape(list, id, mid, size, color, {
      ref: opts.ref,
      parent: opts.parent,
      rot,
      world: { pos: [origin[0] + mid[0], origin[1] + mid[1], origin[2] + mid[2]], rot },
    });
  } else shape(list, id, mid, size, color, { ref: opts.ref, rot });
}
/** A gondola's seats and its door onto the boarding platform (+Z), in its own frame. */
const GW_SEATS = [
  // Two rows facing the front glass (+Z), set back so a seated rider's legs stay inside.
  { id: 'front-left', role: 'passenger', position: [-0.55, -0.5, 0.0] },
  { id: 'front-right', role: 'passenger', position: [0.55, -0.5, 0.0] },
  { id: 'back-left', role: 'passenger', position: [-0.55, -0.5, -0.5] },
  { id: 'back-right', role: 'passenger', position: [0.55, -0.5, -0.5] },
];
const GW_DOOR = [0, -0.9, 1.5];

function greatWheel(list) {
  const { deckY, hubY } = GW;
  // The pier-end deck, piles at its water end and sides, and its railings.
  shape(list, 'gw-deck', [0.15, -0.1, 0.75], [24.9, 0.7, 19.9], GW.deck);
  let pile = 0;
  for (let x = -10.7; x < 12.6; x += 4.6)
    for (const z of [-8.7, 10.2])
      shape(list, `gw-pile-${pile++}`, [x, -2.5, z], [0.5, 4.1, 0.5], GW.pile, { ref: 'cylinder' });
  shape(list, 'gw-rail-0', [12.5, deckY + 1.1, 0.75], [0.08, 0.08, 19.9], GW.rail);
  shape(list, 'gw-rail-1', [1.15, deckY + 1.1, -9.1], [22.9, 0.08, 0.08], GW.rail);
  shape(list, 'gw-rail-2', [1.15, deckY + 1.1, 10.6], [22.9, 0.08, 0.08], GW.rail);
  // Two splayed A-frames on plinths, carrying the axle's bearings.
  let leg = 0;
  for (const s of [-1, 1]) {
    shape(
      list,
      `gw-bearing-${s < 0 ? 0 : 1}`,
      [0, hubY - 0.05, s * 4.1],
      [1.8, 1.9, 1.4],
      GW.shade,
    );
    for (const x of [-11, 11]) {
      shape(list, `gw-plinth-${leg}`, [x, deckY + 0.25, s * 7.6], [2.2, 0.7, 2.2], GW.plinth);
      strut(list, `gw-leg-${leg++}`, [x, deckY, s * 7.6], [0, hubY, s * 4.1], 1.5, GW.steel, {
        ref: 'cylinder',
      });
    }
  }
  shape(list, 'gw-axle', [0, hubY, 0], [0.65, 9.2, 0.65], GW.shade, {
    ref: 'cylinder',
    rot: quatX(Math.PI / 2),
  });
  shape(list, 'gw-barrel', [0, hubY, 0], [2.4, 6.8, 2.4], GW.shade, {
    ref: 'cylinder',
    rot: quatX(Math.PI / 2),
  });
  for (const s of [-1, 1])
    shape(list, `gw-cover-${s < 0 ? 0 : 1}`, [0, hubY, s * 3.55], [3.2, 0.35, 3.2], GW.steel, {
      ref: 'cylinder',
      rot: quatX(Math.PI / 2),
    });

  // The hub turns (3 degrees a tween, a turn in two minutes); spokes and rim are its children.
  const hubRot = (tick) => quatZ((tick / GW.rev) * TAU);
  const cues = [];
  for (let k = 0; k < GW.rev / GW.step; k++)
    cues.push({
      tick: k * GW.step,
      do: [
        {
          tween: {
            component: 'transform',
            path: 'rot',
            from: q4(hubRot(k * GW.step)),
            to: q4(hubRot((k + 1) * GW.step)),
            ticks: GW.step,
          },
        },
      ],
    });
  list.push({
    id: 'gw-hub',
    components: { transform: { pos: v3([0, hubY, 0]), rot: IDENT }, cues: { loop: GW.rev, cues } },
  });
  const hub = [0, hubY, 0];
  const step = TAU / GW.gondolas;
  const angle = (k) => -Math.PI / 2 + k * step;
  const local = (r, a, z) => [r * Math.cos(a), r * Math.sin(a), z];
  // The rim: an outer chord on each face, in 21 straight runs.
  for (const s of [-1, 1])
    for (let i = 0; i < GW.gondolas / 2; i++) {
      const a0 = angle(2 * i);
      strut(
        list,
        `gw-rim-${s < 0 ? 'a' : 'b'}-${i}`,
        local(GW.rim, a0, s * GW.chordZ),
        local(GW.rim, a0 + 2 * step, s * GW.chordZ),
        0.45,
        GW.steel,
        {
          parent: 'gw-hub',
          origin: hub,
        },
      );
    }
  // Twenty-one spokes on each face, from the hub flanges out to the rim.
  for (const s of [-1, 1])
    for (let j = 0; j < GW.gondolas / 2; j++) {
      const a = angle(2 * j) + step / 2;
      strut(
        list,
        `gw-spoke-${s < 0 ? 'a' : 'b'}-${j}`,
        local(2.3, a, s * 3.0),
        local(GW.rim - 0.3, a, s * GW.chordZ),
        0.3,
        GW.steel,
        {
          parent: 'gw-hub',
          origin: hub,
        },
      );
    }
  // Gondolas hang from pivots on a 25 m circle and follow it upright; each is a ride.
  for (let k = 0; k < GW.gondolas; k++) {
    const at = (a) => [GW.pivots * Math.cos(a), hubY + GW.pivots * Math.sin(a) - 1.75, 0];
    const points = [];
    for (let p = 1; p < GW.points; p++) points.push(v3(at(angle(k) + (p * TAU) / GW.points)));
    const gpos = at(angle(k));
    const id = `gw-gondola-${k}`;
    shape(list, id, gpos, [2.28, 1.8, 1.6], GW.glass, {
      extra: {
        path: { points, ticks: GW.rev, loop: 'loop' },
        mountable: {
          title: 'Seattle Great Wheel',
          seats: GW_SEATS,
          entries: [GW_DOOR],
          exits: [GW_DOOR],
          reach: 3,
        },
      },
    });
    for (const [part, y] of [
      ['roof', 1.075],
      ['floor', -1.075],
    ])
      shape(list, `gw-${part}-${k}`, [0, y, 0], [2.4, 0.35, 1.72], GW.steel, {
        parent: id,
        world: { pos: [gpos[0], gpos[1] + y, gpos[2]], rot: IDENT },
      });
  }
  // The two boarding platforms beside the bottom gondola, level with its floor, and the
  // glass-roofed canopy over the one riders board from (+Z).
  shape(list, 'gw-platform-0', [0, (deckY + 0.95) / 2, 3.7], [9, 0.95 - deckY, 5.4], GW.deck);
  shape(list, 'gw-platform-1', [0, (deckY + 0.95) / 2, -2.3], [9, 0.95 - deckY, 2.6], GW.deck);
  shape(list, 'gw-canopy', [0, 4.6, 4.0], [15.4, 0.2, 5.0], GW.canopy);
  let post = 0;
  for (const x of [-7.5, -3.75, 0, 3.75, 7.5])
    for (const z of [1.6, 6.4])
      shape(
        list,
        `gw-canopy-post-${post++}`,
        [x, (deckY + 4.5) / 2, z],
        [0.14, 4.5 - deckY, 0.14],
        GW.steel,
      );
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

// Pretty JSON that keeps anything fitting in 100 columns on one line (points, poses, cues), as
// Biome formats it: the comma after an element or entry counts toward the 100 (`tail`).
function inline(v) {
  if (Array.isArray(v)) return `[${v.map(inline).join(', ')}]`;
  if (v !== null && typeof v === 'object')
    return `{ ${Object.entries(v)
      .map(([k, x]) => `${JSON.stringify(k)}: ${inline(x)}`)
      .join(', ')} }`.replace('{  }', '{}');
  return JSON.stringify(v);
}
function pretty(v, indent = 0, prefix = '', tail = 0) {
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
// great-wheel: the Seattle Great Wheel's stand-in, played in the landmark's place
// (seattle.great-wheel's `scene` in content/earth/source/placements).
{
  const list = [];
  greatWheel(list);
  write(
    'great-wheel',
    {
      format: 'molen/scene@3',
      name: 'Seattle Great Wheel',
      seed: 'great-wheel-1',
      tickRate: TICK_RATE,
      camera: { mode: 'fixed', position: [62, 22, 48], lookAt: [0, 26, 0] },
      entities: list,
    },
    { min: [-30, -8, -12], max: [30, 56, 12] },
  );
}
