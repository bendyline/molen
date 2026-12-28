/**
 * Geisel Library, University of California San Diego (William L. Pereira, 1970): a concrete tree of sixteen bent
 * piers that holds up five glazed floors, the third the widest, over an open terrace.
 *
 * Frame: +X points east, +Z south; the origin is the middle of the tower. Y = 0 is the levelled ground, 118.05 m
 * above sea level; the terrace lies 0.35 m over it. Every floor is the same plan four times over: a straight bay
 * of 26 m on each side and corners that step in at right angles. Plan from OpenStreetMap, heights from USGS lidar
 * (2014).
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  extrude,
  facade,
  fan,
  fbox,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.92 },
  trim: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.85 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.95 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.16 },
};
const OVER = ['glass'];

const CONC = rgb('a49b8d'),
  LIGHT = rgb('d9d4c8'),
  UNDER = rgb('8f877a'),
  PLAZA = rgb('b9b2a4'),
  GRAVEL = rgb('8d7f6c'),
  GLASS = rgb('54788c'),
  BAR = rgb('262c31'),
  PLANT = rgb('8b8d88');

const south = facade([0, 0], [1, 0]),
  north = facade([0, 0], [-1, 0]),
  east = facade([0, 0], [0, -1]),
  west = facade([0, 0], [0, 1]);
const SIDES = [south, east, north, west];

const flat = (out, slot, F, a, b, y, Y, d, color) => quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);

/** The steps of a floor's edge from the middle of one side to the middle of the next. */
const WIDE = [13.2, 18.5, 21.4, 25.5, 32.4],
  MIDDLE = [13.2, 18.6, 25.5],
  SMALL = [13.2, 14.6, 18.6];
const T = 0.35,
  RISE = 4.1;
/** Floor level, plan and roof level (its flat part) of the five storeys. */
const FLOORS = [
  { y: 9.45, plan: SMALL, slab: true },
  { y: 13.55, plan: MIDDLE, slab: true },
  { y: 17.65, plan: WIDE, slab: true, roof: 21.75 },
  { y: 21.75, plan: MIDDLE, roof: 25.85 },
  { y: 25.85, plan: SMALL, roof: 29.95 },
];

/** One turn round a floor, every edge moved in by `by`; `round` points soften each inner corner. */
function turn(c, by, round) {
  const q = [],
    n = c.length - 1,
    k = c.map((v) => v - by),
    r = 1.15;
  for (let i = 0; i <= n; i++) {
    const j = n - i;
    q.push([k[i], k[j]]);
    if (j === 0) break;
    const [x, z] = [k[i], k[j - 1]];
    if (!round) q.push([x, z]);
    else for (let s = 0; s <= round; s++) {
      const a = (Math.PI / 2) * (s / round);
      q.push([x + r * (1 - Math.cos(a)), z + r * (1 - Math.sin(a))]);
    }
  }
  const all = [];
  let p = q;
  for (let s = 0; s < 4; s++) {
    all.push(...p);
    p = p.map(([x, z]) => [z, -x]);
  }
  return all;
}
/** Skins the bands between a floor's edges at several insets and heights, from the lowest to the highest. */
function skin(out, slot, plan, rows, round, colors) {
  const rings = rows.map(([by, y]) => turn(plan, by, round).map(([x, z]) => [x, y, z]));
  for (let i = 0; i + 1 < rings.length; i++) {
    const [a, b] = [rings[i], rings[i + 1]];
    for (let j = 0; j < a.length; j++) {
      const m = (j + 1) % a.length;
      quad4(out, slot, a[j], a[m], b[m], b[j], colors[i] ?? colors[colors.length - 1]);
    }
  }
}

/** A floor slab: a thin lip that curves back under itself to the ribbed underside. */
function slab(out, { y, plan }, detail) {
  const round = [0, 0, 2, 3][detail];
  const rows = detail > 1 ? [[1.3, y - 1], [1.05, y - 0.8], [0.6, y - 0.5], [0.2, y - 0.33], [0, y - 0.24], [0, y - 0.04]] : [[1, y - 1], [0, y - 0.3], [0, y - 0.04]];
  skin(out, 'concrete', plan, rows, round, detail > 1 ? [UNDER, CONC, CONC, CONC, CONC] : [UNDER, CONC]);
  extrude(out, 'concrete', turn(plan, 0, round), y - 0.05, y - 0.04, CONC);
  extrude(out, 'concrete', turn(plan, detail > 1 ? 1.3 : 1, round), y - 1, y - 0.95, UNDER, { bottom: true, top: false });
  if (detail < 2) return;
  // Ribs under the slab, square to its edge.
  const reach = plan[plan.length - 1],
    step = detail === 3 ? 1.725 : 3.45;
  for (const F of SIDES) for (let u = -12.075; u < 12.2; u += step) if (Math.abs(Math.abs(u) - 3.45) > 0.6 && Math.abs(Math.abs(u) - 10.35) > 0.6) fbox(out, 'concrete', F, u - 0.13, u + 0.13, y - 1.45, y - 0.98, 9, reach - 2.1, UNDER, { bottom: true });
}
/** A roof edge: the same thin lip, curved up to a pale kerb round the gravel. */
function roof(out, { roof: y, plan }, detail) {
  const round = [0, 0, 2, 3][detail];
  const rows = detail > 1 ? [[1.35, y - 1.22], [0.7, y - 1.02], [0.25, y - 0.85], [0, y - 0.74], [0, y - 0.58], [0.28, y - 0.5], [0.66, y - 0.28], [0.95, y + 0.06], [1.6, y + 0.06]] : [[1.4, y - 1.2], [0, y - 0.75], [0, y - 0.58], [0.95, y + 0.06], [1.7, y + 0.06]];
  skin(out, 'concrete', plan, rows, round, detail > 1 ? [CONC, CONC, CONC, LIGHT, LIGHT, LIGHT, LIGHT, LIGHT] : [CONC, LIGHT, LIGHT, LIGHT]);
  extrude(out, 'roof', turn(plan, detail > 1 ? 1.55 : 1.65, round), y - 0.3, y, GRAVEL);
}
/** A storey's glass with its dark uprights. */
function storey(out, floor, detail) {
  const { y, plan } = floor,
    by = 1.15,
    top = y + RISE - (floor.roof ? 1.1 : 0.9);
  extrude(out, 'glass', turn(plan, by, 0), y - 0.06, top, GLASS, { top: false });
  if (detail < 2) return;
  const ring = turn(plan, by, 0),
    pitch = detail === 3 ? 1.37 : 2.75;
  for (let i = 0; i < ring.length; i++) {
    const [a, b] = [ring[i], ring[(i + 1) % ring.length]],
      F = wallFace(a, b);
    const n = Math.max(1, Math.round(F.length / pitch));
    for (let k = 0; k < n; k++) {
      const u = (F.length * k) / n,
        w = k ? 0.05 : 0.12;
      if (detail === 3) {
        flat(out, 'trim', F, u - w, u + w, y, top, 0.1, BAR);
        if (!k) for (const s of [-1, 1]) quad4(out, 'trim', F.P(u + s * w, y, s > 0 ? 0.1 : 0), F.P(u + s * w, y, s > 0 ? 0 : 0.1), F.P(u + s * w, top, s > 0 ? 0 : 0.1), F.P(u + s * w, top, s > 0 ? 0.1 : 0), BAR);
      } else flat(out, 'trim', F, Math.max(0, u - w), u + w, y, top, 0.12, BAR);
    }
    if (detail === 3) flat(out, 'trim', F, 0, F.length, y, y + 0.14, 0.12, BAR);
  }
}

/** One bent pier: a post, the knee and the long arm out to the edge of the widest floor. */
function pier(out, F, t, detail) {
  const h = 0.46,
    [post, knee, arm, beam] = [
      [[16.0, -1.2], [19.15, -1.2], [18.75, 5.9], [16.25, 5.9]],
      [[16.25, 5.9], [18.75, 5.9], [19.3, 6.55], [18.2, 8.55], [15.4, 8.55], [15.4, 6.75], [15.95, 6.45]],
      [[19.3, 6.55], [32.95, 16.33], [32.95, 17.55], [31.4, 17.55], [29.6, 16.75], [18.2, 8.55]],
      [[7, 6.75], [15.4, 6.75], [15.4, 8.55], [7, 8.55]],
    ];
  for (const p of [post, knee, arm, beam]) {
    fan(out, 'concrete', p.map(([d, y]) => F.P(t - h, y, d)), CONC);
    fan(out, 'concrete', p.map(([d, y]) => F.P(t + h, y, d)).reverse(), CONC);
  }
  const rim = [[7, 6.75], [15.4, 6.75], [15.95, 6.45], [16.25, 5.9], [16.0, -1.2], null, [19.15, -1.2], [18.75, 5.9], [19.3, 6.55], [32.95, 16.33], [32.95, 17.55], [31.4, 17.55], [29.6, 16.75], [18.2, 8.55], [7, 8.55]];
  for (let i = 0; i + 1 < rim.length; i++) {
    const [a, b] = [rim[i], rim[i + 1]];
    if (a && b) quad4(out, 'concrete', F.P(t - h, a[1], a[0]), F.P(t + h, a[1], a[0]), F.P(t + h, b[1], b[0]), F.P(t - h, b[1], b[0]), a[0] > 31 ? LIGHT : CONC);
  }
  if (detail === 3) fbox(out, 'concrete', F, t - 0.75, t + 0.75, 0, T + 0.12, 15.6, 19.6, PLAZA);
}

/** The terrace, the core with its rounded corners, the plant on the roof. */
function rest(out, detail) {
  extrude(out, 'concrete', [[-38.2, -37.2], [17.4, -37.2], [17.4, -21.2], [26.4, -21.2], [26.4, -17.4], [37.8, -17.4], [37.8, 30], [-38.2, 30]], -6, T, CONC, { topColor: PLAZA });
  const ring = [];
  const n = [1, 1, 3, 6][detail];
  for (let q = 0; q < 4; q++) for (let i = 0; i <= n; i++) {
    const a = (Math.PI / 2) * (q + i / n);
    const [sx, sz] = [[1, 1], [-1, 1], [-1, -1], [1, -1]][q];
    ring.push([sx * 5.2 + 2.8 * Math.sin(Math.PI / 2 - a), sz * 5.2 + 2.8 * Math.sin(a)]);
  }
  extrude(out, 'concrete', ring, 0, 9, CONC, { top: false });
  if (detail) for (const F of SIDES.slice(1, 3)) fbox(out, 'trim', F, -1.7, 1.7, T, 3.4, 7.9, 8.12, BAR, { bottom: false });
  // Lift and air plant.
  const y = 29.9;
  if (detail < 1) return abox(out, 'roof', [-7, y, -8.5], [8, y + 2.2, 8], PLANT, { bottom: false });
  for (const [x0, z0, x1, z1] of [[-6.4, -8, 0, -2], [-3.2, -3, 8, 0.8], [5, 0.6, 9, 6.4], [-6.4, -2.2, -3, 2.6], [-1.2, 3.8, 5.2, 6], [3.2, -9.6, 6.4, -2.8]]) abox(out, 'roof', [x0, y, z0], [x1, y + 2.2 - (x0 > 3 && z0 < -5 ? 0.35 : 0), z1], PLANT, { bottom: false });
}

function build(out, detail) {
  for (const f of FLOORS) {
    storey(out, f, detail);
    if (f.slab) slab(out, f, detail);
    if (f.roof) roof(out, f, detail);
  }
  for (const F of SIDES) for (const t of [-10.35, -3.45, 3.45, 10.35]) pier(out, F, t, detail);
  rest(out, detail);
}
/** From far away: five solid floors with cut corners on sixteen plain blades. */
function skyline(out) {
  const eight = (c, by) => {
    const [a, b] = [c[0] - by * 0.4, c[c.length - 1] - by];
    return [[a, b], [b, a], [b, -a], [a, -b], [-a, -b], [-b, -a], [-b, a], [-a, b]];
  };
  for (const f of FLOORS) {
    extrude(out, 'glass', eight(f.plan, 1.1), f.y, f.y + RISE - 0.8, GLASS, { top: false });
    if (f.slab) extrude(out, 'concrete', eight(f.plan, 0), f.y - 0.8, f.y + 0.05, CONC, { bottom: true });
    if (f.roof) extrude(out, 'concrete', eight(f.plan, 0), f.roof - 0.85, f.roof, LIGHT, { bottom: true, topSlot: 'roof', topColor: GRAVEL });
  }
  for (const F of SIDES) for (const t of [-10.35, -3.45, 3.45, 10.35]) {
    const h = 0.6;
    for (const p of [[[16, 0], [19, 0], [19, 6.5], [16, 6.5]], [[16, 6.4], [19, 6.4], [32.9, 16.4], [32.9, 17.4], [29.6, 16.7]]]) {
      fan(out, 'concrete', p.map(([d, y]) => F.P(t - h, y, d)), CONC);
      fan(out, 'concrete', p.map(([d, y]) => F.P(t + h, y, d)).reverse(), CONC);
    }
    for (const [a, b] of [[[16, 6.5], [16, 0]], [[19, 0], [19, 6.4]], [[19, 6.4], [32.9, 16.4]], [[32.9, 16.4], [32.9, 17.4]], [[29.6, 16.7], [16, 6.4]]]) quad4(out, 'concrete', F.P(t - h, a[1], a[0]), F.P(t + h, a[1], a[0]), F.P(t + h, b[1], b[0]), F.P(t - h, b[1], b[0]), CONC);
  }
  rest(out, 0);
}


const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: OVER });
const raw = {
  skyline,
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export { raw };
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);

