/**
 * 21st Century Museum of Contemporary Art, Kanazawa (SANAA, 2004): a one-storey disc 112.5 m across behind a wall of
 * 122 curved panes, with a thin flat roof through which sixteen white boxes and one round room rise to different
 * heights.
 *
 * Frame (footprint.json): origin in the middle of the disc, +Z to the south (6.5 degrees west of it), +X east, Y = 0
 * the floor and the lawn at the glass. Plan of the disc and of the rooms from the map. Heights of the roof and of
 * eleven boxes from cameras fitted to five photographs with the mapped corners; the round room has its mapped height;
 * boxes 76, 82, 86 and 89 stand hidden in every photograph and are estimated. Levels: 0 skyline, 1 district,
 * 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, extrude, fan, fbox, quad4, rgb, wallFace } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  panel: { slot: 'wall', graph: 'metal_painted', roughness: 0.62 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.9 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.45, metallic: 0.2 },
  kerb: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.92 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.12, metallic: 0.1 },
  frame: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.6 },
};

const WHITE = rgb('e5e8ea'),
  JOINT = rgb('cbd0d3'),
  COPING = rgb('ced3d6'),
  DECK = rgb('c3c6c6'),
  SLAB = rgb('b3b5b0'),
  BAND = rgb('a9bcaf'),
  DEEP = rgb('41544c'),
  NEAR = rgb('93aa9c'),
  LAWN = rgb('6d8273'),
  SEAM = rgb('5b6b64'),
  DARK = rgb('2f3b37'),
  POST = rgb('c3d2c6'),
  KERB = rgb('a7a7a0'),
  STEEL = rgb('9a9a93'),
  CANOPY = rgb('c4c5c3'),
  SKYROOM = rgb('eceeee'),
  LAMP = rgb('e9ecec');

const range = (n) => Array.from({ length: n }, (_, i) => i);
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const scatter = (a, b) => {
  const v = Math.sin(a * 12.9898 + b * 78.233 + 1.9) * 43758.5453;
  return v - Math.floor(v);
};
const flat = (out, slot, F, u0, u1, y0, y1, d, color) => quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);
const LIFT = [0.16, 0.1, 0.05, 0.025];

// ---------------------------------------------------------------- plan and heights
const FOOT = -1.5,
  R = 56.25,
  CEILING = 3.7,
  ROOF = 4.3,
  PANES = 122;
/** The boxes: mapped part, x0, x1, z0, z1, height. */
const BOXES = [
  [75, 7.8, 23.6, -44.2, -34.3, 8.6],
  [76, -7.3, 2.6, -44.1, -34.7, 7],
  [77, -35.9, -8.9, -32.2, -19.8, 11.6],
  [78, -52.3, -25.5, -17.2, 9.9, 6],
  [79, 10.2, 23.1, -31.1, -20, 14.6],
  [80, 35.5, 45.5, -20, -7.6, 5.8],
  [81, 19.5, 32.2, -19.4, -7.7, 8.7],
  [82, -20.1, -11, -17, -8, 6],
  [84, -46.3, -34.4, 18.8, 31, 9.2],
  [85, -31.4, -12.8, 13.2, 44.7, 8.8],
  [86, -7, 1.7, 13.6, 19.2, 6],
  [87, 3.5, 23.7, 13.7, 32.2, 14.3],
  [88, 26, 32.2, 13.7, 32, 8.4],
  [89, 5.5, 23.8, 34.5, 44.2, 6],
  [90, -7.3, 1.9, 37.9, 43.8, 8.9],
  [91, -7, -1.2, 46.7, 52.2, 7.2],
];
const ROUND = { x: 6.4, z: 3.3, r: 7.9, h: 6 };
/** Bearings (degrees from +X towards +Z) of the four entrances, at the mapped doors. */
const DOORS = [-60.5, 1.2, 121.6, 210.1];
/** Joint of the panes nearest the bearing; the folding doors of the restaurant stand before four panes from here. */
const STEP = 360 / PANES,
  JOINT0 = -18.8;

const at = (deg, r, y) => [r * Math.cos((deg * Math.PI) / 180), y, r * Math.sin((deg * Math.PI) / 180)];
const ring = (n, r, start = 0) => range(n).map((i) => { const p = at(start - (360 * i) / n, r, 0); return [p[0], p[2]]; });

/** How far the first white wall stands behind the glass on this bearing. */
function behind(deg) {
  for (let r = R; r > 20; r -= 0.5) {
    const [x, , z] = at(deg, r, 0);
    if (BOXES.some(([, x0, x1, z0, z1]) => x > x0 && x < x1 && z > z0 && z < z1)) return R - r;
  }
  return 36;
}

// ---------------------------------------------------------------- the disc
function wall(out, detail) {
  // Closeup: every pane in two flats, so that the curve reads.
  const per = detail === 3 ? 2 : 1,
    n = [32, 61, PANES, PANES * per][detail],
    step = 360 / n;
  for (const i of range(n)) {
    const a = JOINT0 + step * i,
      b = a + step,
      pane = Math.floor(i / per),
      m = JOINT0 + step * per * (pane + 0.5);
    const strip = (slot, r, y0, y1, color, a0 = a, b0 = b) => quad4(out, slot, at(b0, r, y0), at(a0, r, y0), at(a0, r, y1), at(b0, r, y1), color);
    // White rooms close behind the glass show as a paler green; open floor is dark.
    const near = Math.max(0, 1 - behind(m) / 16),
      tone = mix(mix(DEEP, NEAR, near * 0.8), DARK, 0.25 * scatter(pane, 2));
    strip('kerb', R + 0.35, FOOT, 0.08, KERB);
    quad4(out, 'kerb', at(a, R + 0.35, 0.08), at(b, R + 0.35, 0.08), at(b, R - 0.05, 0.08), at(a, R - 0.05, 0.08), KERB);
    if (detail < 2) strip('glass', R, 0.08, CEILING, mix(tone, LAWN, 0.2));
    else {
      strip('glass', R, 0.08, 1.15, mix(tone, LAWN, 0.45));
      strip('glass', R, 1.15, CEILING, tone);
    }
    strip('glass', R, CEILING, ROOF - 0.16, BAND);
    strip('metal', R + 0.12, ROOF - 0.16, ROOF, SLAB);
    quad4(out, 'metal', at(b, R - 0.05, ROOF - 0.16), at(a, R - 0.05, ROOF - 0.16), at(a, R + 0.12, ROOF - 0.16), at(b, R + 0.12, ROOF - 0.16), SLAB);
    if (detail >= 2 && i % per === 0) {
      const w = 1.4 / R;
      strip('frame', R + LIFT[detail], 0.08, ROOF - 0.17, SEAM, a - w, a + w);
      // Slim white columns stand just inside, one to every second pane.
      if (pane % 2 === 0) strip('frame', R + LIFT[detail] * 0.6, 0.08, CEILING, POST, a + step * 0.5 - 2.6 / R, a + step * 0.5 + 2.6 / R);
    }
  }
  fan(out, 'roof', ring(n, R + 0.12, JOINT0).map(([x, z]) => [x, ROOF, z]).reverse(), DECK);
}

// ---------------------------------------------------------------- the rooms
function top(out, detail, ringOut, h, inset) {
  const n = ringOut.length,
    low = h - 0.3;
  if (detail === 0) {
    fan(out, 'roof', ringOut.map(([x, z]) => [x, h, z]).reverse(), DECK);
    return;
  }
  for (const i of range(n)) {
    const a = ringOut[i],
      b = ringOut[(i + 1) % n],
      c = inset[i],
      d = inset[(i + 1) % n];
    quad4(out, 'metal', [a[0], h, a[1]], [b[0], h, b[1]], [d[0], h, d[1]], [c[0], h, c[1]], COPING);
    quad4(out, 'panel', [d[0], low, d[1]], [c[0], low, c[1]], [c[0], h, c[1]], [d[0], h, d[1]], WHITE);
  }
}
const deck = (out, inset, y, color) => fan(out, 'roof', inset.map(([x, z]) => [x, y, z]).reverse(), color);

function box(out, detail, [id, x0, x1, z0, z1, h]) {
  const corners = (e) => [[x0 + e, z1 - e], [x1 - e, z1 - e], [x1 - e, z0 + e], [x0 + e, z0 + e]],
    outer = corners(0),
    inner = corners(0.28);
  for (const i of range(4)) {
    const F = wallFace(outer[i], outer[(i + 1) % 4]);
    flat(out, 'panel', F, 0, F.length, ROOF - 0.3, h, 0, WHITE);
    if (detail >= 2) {
      // Panels about 1.6 m wide, counted on the tall box and on the low box by the restaurant.
      const n = Math.round(F.length / 1.63);
      for (const k of range(n - 1)) {
        const u = (F.length * (k + 1)) / n;
        flat(out, 'panel', F, u - 0.02, u + 0.02, ROOF, h - 0.02, LIFT[detail] * 0.6, JOINT);
      }
    }
  }
  top(out, detail, outer, h, inner);
  if (detail === 0) return;
  if (id !== 84 || detail < 2) {
    deck(out, inner, h - 0.3, DECK);
    return;
  }
  // The room of James Turrell's Blue Planet Sky: a square opening in the ceiling.
  const cx = (x0 + x1) / 2,
    cz = (z0 + z1) / 2,
    s = 2.8,
    hole = [[cx - s, cz + s], [cx + s, cz + s], [cx + s, cz - s], [cx - s, cz - s]];
  for (const i of range(4)) {
    const a = inner[i],
      b = inner[(i + 1) % 4],
      c = hole[i],
      d = hole[(i + 1) % 4],
      y = h - 0.3;
    quad4(out, 'roof', [a[0], y, a[1]], [b[0], y, b[1]], [d[0], y, d[1]], [c[0], y, c[1]], DECK);
    quad4(out, 'panel', [d[0], 0.5, d[1]], [c[0], 0.5, c[1]], [c[0], y, c[1]], [d[0], y, d[1]], SKYROOM);
  }
  deck(out, hole, 0.5, SKYROOM);
}

function roundRoom(out, detail) {
  const n = [12, 24, 36, 48][detail],
    make = (r) => ring(n, r).map(([x, z]) => [x + ROUND.x, z + ROUND.z]),
    outer = make(ROUND.r),
    inner = make(ROUND.r - 0.28);
  extrude(out, 'panel', outer, ROOF - 0.3, ROUND.h, WHITE, { top: false });
  top(out, detail, outer, ROUND.h, inner);
  if (detail > 0) deck(out, inner, ROUND.h - 0.3, DECK);
}

// ---------------------------------------------------------------- doors and small parts
function entrance(out, detail, deg) {
  const p = (r, u) => { const [x, , z] = at(deg, r, 0), t = (deg * Math.PI) / 180; return [x + u * Math.sin(t), z - u * Math.cos(t)]; };
  const F = wallFace(p(R, -2.9), p(R, 2.9)),
    out0 = 3;
  fbox(out, 'metal', F, 0, 5.8, 2.25, 2.62, -0.4, out0, CANOPY, { bottom: true });
  if (detail < 2) return;
  for (const u of [0.25, 5.45]) fbox(out, 'metal', F, u, u + 0.1, -0.4, 2.26, out0 - 0.35, out0 - 0.25, LAMP);
  // Paving in front of the doors, then two pairs of glazed leaves in slim frames.
  fbox(out, 'kerb', F, 0.3, 5.5, -0.6, 0.1, 0.1, out0 + 0.6, KERB);
  for (const u of [0.8, 2.95]) {
    flat(out, 'glass', F, u, u + 2.05, 0.1, 2.05, 0.12, mix(DEEP, NEAR, 0.35));
    fbox(out, 'metal', F, u - 0.05, u + 2.1, 2.02, 2.26, -0.2, 0.2, STEEL, { bottom: true });
    if (detail === 3) for (const k of [0, 1, 2]) fbox(out, 'metal', F, u + k * 0.99, u + k * 0.99 + 0.07, 0.1, 2.03, 0, 0.18, STEEL);
  }
}

/** Folding doors of the restaurant: eight leaves in grey frames before four panes. */
function restaurant(out, detail) {
  for (const k of range(8)) {
    const a = at(JOINT0 - (STEP / 2) * k, R + 0.05, 0),
      b = at(JOINT0 - (STEP / 2) * (k + 1), R + 0.05, 0),
      F = wallFace([a[0], a[2]], [b[0], b[2]]);
    fbox(out, 'metal', F, 0, F.length, 1.92, 2.03, -0.05, 0.14, STEEL, { bottom: true });
    fbox(out, 'metal', F, -0.05, 0.07, 0.08, 2.03, -0.05, 0.18, STEEL);
    if (detail === 3) fbox(out, 'metal', F, 0.07, F.length, 0.08, 0.2, -0.05, 0.14, STEEL);
    if (k === 7) fbox(out, 'metal', F, F.length - 0.07, F.length + 0.05, 0.08, 2.03, -0.05, 0.18, STEEL);
  }
}

function fittings(out) {
  // Hoops of the ladders at the south-east corner of the tall box and the south-west corner of the southern one.
  for (const [x, z, h] of [[22.6, -20.5, 14.6], [4, 31.7, 14.3]])
    for (const e of [-0.3, 0.3]) {
      abox(out, 'metal', [x + e - 0.03, h - 0.4, z - 0.03], [x + e + 0.03, h + 1, z + 0.03], STEEL);
      abox(out, 'metal', [x + e - 0.03, h + 0.94, z - 0.7], [x + e + 0.03, h + 1, z + 0.03], STEEL);
      abox(out, 'metal', [x + e - 0.03, h - 0.4, z - 0.73], [x + e + 0.03, h + 1, z - 0.67], STEEL);
    }
  // Two low pipes with pairs of lamps on the roof above the restaurant.
  for (const x of [41.8, 44]) {
    abox(out, 'metal', [x - 0.04, ROOF + 0.3, -36.2], [x + 0.04, ROOF + 0.38, -30.4], STEEL);
    for (const z of [-36.1, -33.3, -30.5]) abox(out, 'metal', [x - 0.03, ROOF - 0.05, z - 0.03], [x + 0.03, ROOF + 0.32, z + 0.03], STEEL);
    for (const z of [-36, -35.3, -31.3, -30.6]) abox(out, 'metal', [x - 0.16, ROOF + 0.36, z - 0.14], [x + 0.16, ROOF + 0.66, z + 0.14], LAMP);
  }
}

function build(out, detail) {
  wall(out, detail);
  for (const b of BOXES) box(out, detail, b);
  roundRoom(out, detail);
  if (detail === 0) return;
  for (const deg of DOORS) entrance(out, detail, deg);
  if (detail >= 2) restaurant(out, detail);
  if (detail === 3) fittings(out);
}

const LIMITS = [1000, 4000, 16000, 64000];
const recipe = (detail) => layered(outward((out) => build(out, detail), { maxTriangles: LIMITS[detail] }), { over: ['kerb', 'roof', 'panel', 'glass', 'metal', 'frame'] });

export const buildSkyline = recipe(0);
export const buildDistrict = recipe(1);
export const buildStreet = recipe(2);
export const buildCloseup = recipe(3);
