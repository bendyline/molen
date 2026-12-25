/**
 * Edo-Tokyo Museum, Sumida, Tokyo (Kiyonori Kikutake, 1993): a white body 163 m long with a dark hipped roof, raised
 * on four piers above a paved terrace, with two long boxes along its top, a round window in the south gable and a
 * red escalator tube that climbs from the terrace into its underside.
 *
 * Frame (footprint.json): origin in the middle of the mapped body, +Z to the west (the side with the name), +X south,
 * Y = 0 the street. Heights are written above the terrace, which lies G over the street: the published height of
 * 62.2 m less the 55.7 m that cameras fitted to three photographs give from the terrace to the top. Plan of body and
 * terrace from the map. The body is mirrored east to west and north to south. Levels: 0 skyline, 1 district,
 * 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, extrude, fan, fbox, lathe, quad4, rgb, tri, wallFace } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  panel: { slot: 'wall', graph: 'metal_painted', roughness: 0.5, metallic: 0.05 },
  concrete: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.85 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.55, metallic: 0.1 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.2, metallic: 0.05 },
  roofing: { slot: 'roof', graph: 'metal_painted', roughness: 0.6, metallic: 0.1 },
  paint: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.5 },
};

const WHITE = rgb('eef0f0'),
  WHITE2 = rgb('e1e3e4'),
  SEAM = rgb('9ea2a6'),
  STONE = rgb('cfcdc8'),
  CONCRETE = rgb('a39d94'),
  CONCRETE2 = rgb('b7b3ab'),
  PAVING = rgb('86858a'),
  CEILING = rgb('9b968f'),
  GROOVE = rgb('57534f'),
  ROOF = rgb('45444b'),
  RIB = rgb('6d6b70'),
  FLAT = rgb('8f9092'),
  GLASS = rgb('34455c'),
  DARK = rgb('2b2e33'),
  SLATE = rgb('5a616b'),
  BAR = rgb('b9bcbe'),
  FRAME = rgb('3b3e42'),
  RED = rgb('d03a26'),
  VAULT = rgb('55626a'),
  GREEN = rgb('235a4e'),
  TENT = rgb('c9ccce'),
  TAN = rgb('a39675'),
  LEAF = rgb('64744a'),
  INK = rgb('2a2c33'),
  MARK = rgb('8f5a3c');

const range = (n) => Array.from({ length: n }, (_, i) => i);
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

// ---------------------------------------------------------------- measures, heights above the terrace
const G = 6.5, // terrace over the street
  X = 33.9, // south and north faces
  Z = 81.5, // west and east faces
  H = { under: 17, arm: 19.5, body: 23.5, band: 26.7, eave: 28.7, ridge: 43.5, wall: 45, box: 48.6, top: 55.8 },
  RZ = 45.6, // head of the slope
  WZ = 44.6, // wall above it
  BZ = 51.4, // ends of the long boxes
  CX = 16.9, // half the width of the middle part
  CZ = 76.1; // foot of the roof in the middle
const SLOPE = (H.ridge - H.eave) / (Z - RZ);
const roofAt = (z) => H.eave + (Z - z) * SLOPE;
const reach = (h) => (h <= H.eave ? Z : h >= H.ridge ? RZ : Z - (h - H.eave) / SLOPE);
const LIFT = [0.14, 0.09, 0.05, 0.03];

/** Drawing in one quarter of the plan: everything is given for x, z > 0 and turned into the quarter sx, sz. */
function quarter(out, sx, sz) {
  const t = ([x, h, z]) => [x * sx, h + G, z * sz],
    turn = sx * sz < 0;
  const quad = (slot, a, b, c, d, color) => (turn ? quad4(out, slot, t(b), t(a), t(d), t(c), color) : quad4(out, slot, t(a), t(b), t(c), t(d), color));
  return {
    quad,
    tri: (slot, a, b, c, color) => (turn ? tri(out, slot, t(b), t(a), t(c), color) : tri(out, slot, t(a), t(b), t(c), color)),
    /** Facing the end (z) of the building. */
    end: (slot, x0, x1, h0, h1, z, color) => quad(slot, [x0, h0, z], [x1, h0, z], [x1, h1, z], [x0, h1, z], color),
    /** Facing the long side (x). */
    side: (slot, z0, z1, h0, h1, x, color) => quad(slot, [x, h0, z1], [x, h0, z0], [x, h1, z0], [x, h1, z1], color),
    /** Facing the middle axis. */
    inner: (slot, z0, z1, h0, h1, x, color) => quad(slot, [x, h0, z0], [x, h0, z1], [x, h1, z1], [x, h1, z0], color),
    up: (slot, x0, x1, z0, z1, h, color) => quad(slot, [x0, h, z1], [x1, h, z1], [x1, h, z0], [x0, h, z0], color),
    down: (slot, x0, x1, z0, z1, h, color) => quad(slot, [x0, h, z0], [x1, h, z0], [x1, h, z1], [x0, h, z1], color),
    box: (slot, [x0, h0, z0], [x1, h1, z1], color, bottom = true) =>
      abox(out, slot, [Math.min(x0 * sx, x1 * sx), h0 + G, Math.min(z0 * sz, z1 * sz)], [Math.max(x0 * sx, x1 * sx), h1 + G, Math.max(z0 * sz, z1 * sz)], color, { bottom }),
  };
}

// ---------------------------------------------------------------- the raised body
function body(out, detail, sx, sz) {
  const K = quarter(out, sx, sz),
    e = LIFT[detail];
  // Gable wall: up to the head of the slope, then the straight part under the long box.
  K.side('panel', 0, Z, H.body, H.eave, X, WHITE);
  K.side('panel', 0, RZ, H.eave, H.box, X, WHITE);
  K.tri('panel', [X, H.eave, Z], [X, H.eave, RZ], [X, H.ridge, RZ], WHITE);
  if (detail > 1) {
    const rows = range(7).map((k) => H.body + 3.14 * (k + 1)),
      t = detail === 3 ? 0.05 : 0.08;
    for (const h of rows) K.side('panel', 0, reach(h + t) - 0.05, h - t, h + t, X + e, SEAM);
    if (detail === 3) for (const [k, h] of [H.body, ...rows].entries()) {
      const top = k === 7 ? H.box : h + 3.14;
      for (let z = k % 2 ? 1.75 : 3.5; z < reach(top) - 0.3; z += 3.5) if (sx < 0 || z > 4.6 || k < 2 || k > 5) K.side('panel', z - 0.025, z + 0.025, h + t, Math.min(top, H.box) - t, X + e, SEAM);
    }
  }
  // A strip of windows under the long box.
  if (detail) {
    K.side('glass', 0, 28.4, 46.8, 48.5, X + e, detail > 1 ? GLASS : mix(GLASS, WHITE, 0.2));
    if (detail > 1) for (const k of range(12)) K.side('metal', 2.35 * k + 1.05, 2.35 * k + 1.3, 46.8, 48.5, X + 2 * e, BAR);
  }
  // West and east faces: the band, the corner blocks with their slits, the recess in the middle.
  K.end('panel', 0, X, H.body, H.band, Z, WHITE);
  K.end('panel', CX, X, H.band, H.eave, Z, WHITE);
  if (detail) K.end('paint', 19.3, 31.8, H.band + 0.05, 27.5, Z + e, detail > 1 ? DARK : mix(DARK, WHITE, 0.3));
  if (detail > 1) for (const k of range(9)) K.end('panel', 3.9 * k + 0.4, 3.9 * k + 0.46, H.body, H.band, Z + e, SEAM);
  if (detail > 1) K.end('panel', CX, X, H.band - 0.05, H.band + 0.02, Z + e, SEAM);
  K.inner('panel', CZ, Z, H.band - 1, H.eave, CX, WHITE2);
  K.inner('panel', CZ - 1.25, CZ + 0.02, H.band - 1, 29.6, CX, WHITE2);
  K.tri('panel', [CX, H.eave, CZ], [CX, H.eave, Z], [CX, roofAt(CZ), CZ], WHITE2);
  K.up('concrete', 0, CX, CZ - 1.2, Z, H.band - 1, FLAT);
  K.end('panel', 0, CX, H.band - 1, 29.5, CZ - 1.2, WHITE2);
  K.quad('panel', [0, 29.3, CZ + 0.35], [CX, 29.3, CZ + 0.35], [CX, roofAt(CZ), CZ], [0, roofAt(CZ), CZ], WHITE);
  K.down('panel', 0, CX, CZ - 1.2, CZ + 0.35, 29.3, SLATE);
  if (detail > 1) K.box('panel', [0, H.band - 1, Z - 0.4], [CX, H.band, Z - 0.02], WHITE2, false);
  // The slope.
  K.quad('roofing', [CX, H.eave, Z], [X, H.eave, Z], [X, H.ridge, RZ], [CX, H.ridge, RZ], ROOF);
  K.quad('roofing', [0, roofAt(CZ), CZ], [CX, roofAt(CZ), CZ], [CX, H.ridge, RZ], [0, H.ridge, RZ], ROOF);
  if (detail > 1) {
    const strip = (x, w, z0, color, lift) => K.quad('metal', [x - w, roofAt(z0) + lift, z0], [x + w, roofAt(z0) + lift, z0], [x + w, H.ridge + lift, RZ + 0.1], [x - w, H.ridge + lift, RZ + 0.1], color);
    for (const x of [0, 5.6, 11.2, 16.8]) strip(x, x ? 0.12 : 0.06, x > 16 ? CZ + 0.2 : CZ, RIB, 0.06);
    strip(31.6, 0.35, Z - 1.5, BAR, 0.08);
    K.box('metal', [29.6, H.ridge - 0.2, RZ + 0.1], [32.6, H.wall + 0.6, RZ + 2], FRAME); // window cleaning gear
  }
  // The upper wall and its ledge.
  K.end('panel', 0, X, H.ridge, H.wall, RZ, WHITE);
  K.up('panel', 0, X, WZ, RZ, H.wall, WHITE2);
  K.end('panel', 0, X, H.wall, H.box, WZ, WHITE);
  if (detail) {
    K.end('glass', 22.2, 28.2, 46.4, 48.45, WZ + e, GLASS);
    if (detail > 1) for (const k of range(5)) K.end('metal', 22.15 + 1.5 * k, 22.27 + 1.5 * k, 46.4, 48.45, WZ + 2 * e, BAR);
  }
  // Glazed gallery in the middle under a small roof of its own.
  const g = 16.6,
    z1 = 46.7,
    zr = 42;
  K.end('glass', 0, g, 46.4, 48.7, z1, GLASS);
  K.quad('glass', [0, 48.7, z1], [g, 48.7, z1], [g, 50, 45.6], [0, 50, 45.6], mix(GLASS, DARK, 0.5));
  K.quad('roofing', [0, 50, 45.6], [g, 50, 45.6], [g, 54, zr], [0, 54, zr], ROOF);
  K.down('panel', 0, g, WZ, z1, 46.4, WHITE2);
  K.side('glass', WZ, z1, 46.4, 48.6, g, GLASS);
  K.end('panel', 0, 16.8, 53.9, 56.2, zr, WHITE);
  if (detail > 1) {
    for (const k of range(7)) K.end('metal', 2.37 * k + 1.1, 2.37 * k + 1.27, 46.4, 48.7, z1 + e, FRAME);
    for (const h of [46.45, 48.05, 48.6]) K.end('metal', 0, g, h - 0.06, h + 0.06, z1 + e, FRAME);
    if (detail === 3) for (const k of range(7)) K.quad('metal', [2.37 * k + 1.1, 48.74, z1 + 0.02], [2.37 * k + 1.27, 48.74, z1 + 0.02], [2.37 * k + 1.27, 50.04, 45.62], [2.37 * k + 1.1, 50.04, 45.62], FRAME);
  }
  boxes(K, detail, e, zr);
  underside(K, detail, e);
  pier(K, detail, e);
}

/** A quarter of the long boxes along the top. */
function boxes(K, detail, e, zr) {
  const a = 16.8,
    b = 19.2,
    c = 31.9,
    back = BZ - 1.5,
    lip = 49.9;
  K.side('panel', 0, BZ, H.box, H.top, X, WHITE);
  K.inner('panel', zr, BZ, H.box, H.top, a, WHITE);
  if (detail) {
    K.end('panel', a, b, H.box, H.top, BZ, WHITE);
    K.end('panel', c, X, H.box, H.top, BZ, WHITE);
    K.end('panel', b, c, lip, H.top - 0.5, back, WHITE2);
    K.side('panel', back, BZ, H.box, H.top, b, WHITE2);
    K.inner('panel', back, BZ, H.box, H.top, c, WHITE2);
    for (const [x, turn] of [[b, 1], [c, 0]]) {
      const p = [[x, H.box, back], [x, H.box, WZ], [x, lip, back]];
      if (turn) K.tri('panel', p[0], p[1], p[2], WHITE2);
      else K.tri('panel', p[1], p[0], p[2], WHITE2);
    }
    K.quad('panel', [b, H.box, WZ], [c, H.box, WZ], [c, lip, back], [b, lip, back], WHITE2);
    K.down('panel', a, b, WZ, BZ, H.box, WHITE2);
    K.down('panel', c, X, WZ, BZ, H.box, WHITE2);
    // Flat roof behind parapets.
    K.up('roofing', a, X, 0, back, H.top - 0.9, FLAT);
    K.up('roofing', 0, a, 0, zr, H.top - 0.9, FLAT);
    K.box('panel', [X - 0.5, H.top - 1, 0], [X - 0.02, H.top, BZ - 0.02], WHITE, false);
    K.box('panel', [a, H.top - 1, back - 0.5], [X - 0.5, H.top - 0.5, back - 0.02], WHITE, false);
    K.box('panel', [0, H.top - 1, zr - 0.4], [a, H.top + 0.4, zr - 0.02], WHITE, false);
    K.box('panel', [a + 0.02, H.top - 1, zr], [a + 0.5, H.top, BZ - 0.02], WHITE, false);
    K.up('panel', b, c, back - 0.02, BZ, H.box - 0.0001, WHITE2);
    K.up('panel', a, b, back - 0.52, BZ, H.top - 0.02, WHITE2);
    K.up('panel', c, X, back - 0.52, BZ, H.top - 0.02, WHITE2);
  } else {
    K.end('panel', a, X, H.box, H.top, BZ, WHITE);
    K.down('panel', a, X, WZ, BZ, H.box, WHITE2);
    K.up('roofing', a, X, 0, BZ, H.top, FLAT);
    K.up('roofing', 0, a, 0, zr, H.top, FLAT);
  }
  if (detail < 2) return;
  const t = detail === 3 ? 0.03 : 0.06;
  for (const h of [51, 53.4]) {
    K.side('panel', 0, BZ, h - t, h + t, X + e, SEAM);
    K.end('panel', b, c, h + 0.6 - t, h + 0.6 + t, back + e, SEAM);
  }
  K.side('panel', 0, BZ, H.box - 0.02, H.box + 0.1, X + e, SEAM);
  if (detail === 3) for (const k of range(9)) K.side('panel', 5.7 * k + 2.8, 5.7 * k + 2.85, H.box + 0.1, H.top, X + e, SEAM);
}

/** What hangs under the body: the low box over the terrace, the girders in front of it, the ceilings. */
function underside(K, detail, e) {
  const [bx, bz] = [25.7, 74.7];
  K.down('concrete', 0, X, 0, Z, H.body, mix(WHITE2, GROOVE, 0.25));
  K.end('panel', 0, bx, H.under, H.body, bz, WHITE);
  K.side('panel', 0, bz, H.under, H.arm + 0.2, bx, WHITE);
  K.side('glass', 0, bz, H.arm + 0.2, H.body, bx, DARK);
  K.down('concrete', 0, bx, 0, bz, H.under, CEILING);
  // Girders.
  K.box('panel', [31.7, H.arm - 0.1, 0], [33.1, 23.2, 77.2], WHITE);
  K.box('panel', [17.7, H.arm, 75.7], [31.7, 23.2, 77.2], WHITE);
  if (detail < 2) return;
  for (const k of range(8)) K.end('panel', 3.2 * k + 1.6, 3.2 * k + 1.66, H.under, H.body, bz + e, SEAM);
  for (const k of range(12)) K.box('metal', [2.9 * k + 0.3, H.body - 0.5, bz + 0.05], [2.9 * k + 0.65, H.body - 0.01, Z - 0.3], RIB);
  // Dark joints between the ceiling panels.
  for (const x of [6.2, 18.6]) K.down('metal', x - 0.22, x + 0.22, 0, bz, H.under - e, GROOVE);
  for (let z = 4.9; z < bz - 1; z += 9.8) K.down('metal', 0, bx, z - 0.22, z + 0.22, H.under - 2 * e, GROOVE);
  if (detail === 3) {
    for (const x of [2.1, 10.3, 14.4, 22.5]) K.down('metal', x - 0.05, x + 0.05, 0, bz, H.under - 0.5 * e, GROOVE);
    for (const z of [50, 58, 66, 73.6]) {
      K.box('metal', [bx, H.arm + 0.3, z - 0.25], [31.7, H.arm + 0.8, z + 0.25], RIB);
      K.box('metal', [bx, H.body - 0.6, z - 0.2], [31.7, H.body - 0.05, z + 0.2], RIB);
    }
  }
}

/** One of the four piers: two concrete slabs, a glazed stair and dark metal walls between them. */
function pier(K, detail, e) {
  const [z0, z1] = [28.3, 45.6],
    top = H.under;
  K.box('concrete', [32, -0.3, z0], [33.5, H.body - 0.02, z1], STONE, false);
  K.box('concrete', [17.6, -0.3, z0 + 1], [20.1, top, z1], CONCRETE, false);
  if (detail < 2) {
    K.box('metal', [20.1, -0.3, z0 + 1.5], [32, top + 6, z1 - 0.6], SLATE, false);
    return;
  }
  // Panels of the outer slab.
  for (let h = 2.4; h < 23; h += 2.6) K.side('concrete', z0, z1, h - 0.03, h + 0.03, 33.5 + e, SEAM);
  if (detail === 3) for (const z of [32.6, 36.9, 41.2]) K.side('concrete', z - 0.03, z + 0.03, 0, H.body - 0.3, 33.5 + e, SEAM);
  for (const h of [4.2, 8.5, 12.8]) for (const [f, z] of [['end', z1], ['side', 20.1]]) if (f === 'end') K.end('concrete', 17.6, 20.1, h - 0.03, h + 0.03, z + e, GROOVE);
  for (const h of [4.2, 8.5, 12.8]) K.inner('concrete', z0 + 1, z1, h - 0.03, h + 0.03, 17.6 - e, GROOVE);
  // Core with the recess at the outer end and the stair beside it.
  K.box('metal', [20.1, -0.3, z0 + 4], [28.5, top + 6, z1 - 3.5], SLATE, false);
  K.box('glass', [28.5, -0.3, z0 + 4], [32, top + 6, z1 - 0.2], mix(SLATE, GLASS, 0.5), false);
  K.box('concrete', [20.1, -0.3, z1 - 3.6], [32, 3.3, z1 + 0.6], CONCRETE2, false);
  for (let h = 4.5; h < 22; h += 2.15) K.box('metal', [28.55, h - 0.1, z1 - 0.22], [32, h + 0.1, z1 - 0.05], BAR);
  for (const h of [7.4, 11.7, 16]) K.box('metal', [20.1, h - 0.09, z1 - 3.52], [28.5, h + 0.09, z1 - 3.36], BAR);
  K.box('metal', [28.35, 3.3, z1 - 3.5], [28.6, top + 6, z1 - 0.1], BAR);
  // Inner end: galleries on both sides of a glazed strip.
  K.box('glass', [23.6, -0.3, z0 + 0.6], [28.2, top + 1, z0 + 4], mix(SLATE, GLASS, 0.4), false);
  for (let h = 3.2; h < 17; h += 3.4) {
    K.box('concrete', [20.1, h - 0.25, z0 + 0.8], [23.6, h, z0 + 4], CONCRETE2);
    K.box('concrete', [28.2, h - 0.25, z0 + 0.8], [32, h, z0 + 4], CONCRETE2);
    K.box('metal', [23.6, h - 0.12, z0 + 0.5], [28.2, h + 0.06, z0 + 0.6], BAR);
    if (detail === 3) {
      K.box('metal', [20.1, h, z0 + 0.82], [23.6, h + 1, z0 + 0.9], CONCRETE2, false);
      K.box('metal', [28.2, h, z0 + 0.82], [32, h + 1, z0 + 0.9], CONCRETE2, false);
    }
  }
}

// ---------------------------------------------------------------- name, round window, banners
/** The seven characters in strokes on a square of 10 by 10: [x0, y0, x1, y1]. */
const NAME = [
  [[0.6, 9, 2, 7.8], [0.3, 6.2, 1.8, 5.1], [0.4, 0.6, 2.2, 3.4], [3.4, 8.6, 9.6, 8.6], [6.5, 8.6, 6.5, 1], [3, 1, 10, 1]],
  [[0.8, 9.2, 9.4, 9.2], [2.2, 7.2, 8.8, 7.2], [8.8, 7.2, 8.8, 4.2], [2.2, 4.2, 8.8, 4.2], [2.2, 7.2, 2.2, 3.4], [2.2, 3.4, 0.8, 0.6]],
  [[0.6, 8.4, 9.4, 8.4], [2, 6.8, 8, 6.8], [2, 5.2, 8, 5.2], [2, 3.7, 8, 3.7], [2, 6.8, 2, 3.7], [8, 6.8, 8, 3.7], [5, 9.8, 5, 0.3], [4.6, 3.5, 0.8, 0.8], [5.4, 3.5, 9.2, 0.8]],
  [[5, 9.9, 5, 8.6], [0.6, 8.4, 9.4, 8.4], [2.2, 6.8, 7.8, 6.8], [2.2, 4.4, 7.8, 4.4], [2.2, 6.8, 2.2, 4.4], [7.8, 6.8, 7.8, 4.4], [5, 4.4, 5, 0.4], [3, 3, 1, 1], [7, 3, 9, 1]],
  [[1.8, 9.6, 1.8, 0.4], [0.2, 6.8, 3.4, 6.8], [4, 8.8, 9.8, 8.8], [4.6, 7.4, 9.2, 7.4], [4.6, 5.9, 9.2, 5.9], [4.6, 4.5, 9.2, 4.5], [4.6, 7.4, 4.6, 4.5], [9.2, 7.4, 9.2, 4.5], [6.9, 9.8, 6.9, 4.5], [3.8, 3, 10, 3], [8.2, 4.2, 8.2, 0.4], [5.2, 2.2, 6, 1.1]],
  [[0.4, 7.4, 4, 7.4], [0.2, 4, 4, 4.8], [2.2, 9.6, 2.2, 0.4], [5.4, 9.6, 4.4, 6.4], [5, 8, 9.6, 8], [9.6, 8, 8.8, 0.8], [8.8, 0.8, 7.6, 0.8], [6.8, 8, 4.8, 3], [8.2, 8, 5.8, 1.4]],
  [[2.4, 9.8, 0.2, 7.4], [2.4, 9.8, 4.6, 7.8], [0.9, 7, 4, 7], [0.9, 5.3, 4, 5.3], [0.9, 3.7, 4, 3.7], [0.9, 7, 0.9, 0.8], [4, 7, 4, 3.7], [0.9, 0.8, 4.2, 2], [5.2, 8.8, 9.9, 8.8], [5.9, 7.2, 9.2, 7.2], [5.9, 5.2, 9.2, 5.2], [5.9, 3, 9.6, 3], [5.9, 0.6, 9.6, 0.6], [5.9, 7.2, 5.9, 0.6], [9.2, 7.2, 9.2, 5.2], [9.6, 3, 9.6, 0.6]],
];
function name(out, detail) {
  const at = (x, h) => [x, h + G, Z + 0.07];
  if (detail < 2) return quad4(out, 'paint', at(-8.6, 24.5), at(11.6, 24.5), at(11.6, 25.7), at(-8.6, 25.7), mix(INK, WHITE, 0.45));
  const s = 0.205;
  for (const [k, strokes] of NAME.entries()) for (const [x0, y0, x1, y1] of strokes) {
    const l = Math.hypot(x1 - x0, y1 - y0),
      [tx, ty] = [(x1 - x0) / l, (y1 - y0) / l],
      w = 0.62;
    const p = (x, y) => at(-8.7 + 2.95 * k + x * s, 24.05 + y * s);
    quad4(out, 'paint', p(x0 - tx * w + ty * w, y0 - ty * w - tx * w), p(x1 + tx * w + ty * w, y1 + ty * w - tx * w), p(x1 + tx * w - ty * w, y1 + ty * w + tx * w), p(x0 - tx * w - ty * w, y0 - ty * w + tx * w), INK);
  }
  // The mark: an eye under a brown arch.
  const n = detail === 3 ? 16 : 8,
    c = [-11.1, 24.55];
  for (const k of range(n)) {
    const [a, b] = [k, k + 1].map((i) => 0.15 + ((Math.PI + 0.2) * i) / n),
      q = (g, r) => at(c[0] + r * Math.cos(g), c[1] + r * Math.sin(g) * 1.05);
    quad4(out, 'paint', q(a, 1.1), q(a, 1.8), q(b, 1.8), q(b, 1.1), MARK);
  }
  fan(out, 'paint', range(n).map((k) => at(c[0] + 0.35 + 0.62 * Math.cos((k / n) * 2 * Math.PI), c[1] + 0.05 + 0.62 * Math.sin((k / n) * 2 * Math.PI))), INK);
}

/** Round window in the south gable with its web of bars, and the two banners on the pier below. */
function southSide(out, detail) {
  const F = wallFace([X, 4.7], [X, -4.1]),
    c = [4.4, 36.3 + G],
    n = [10, 14, 24, 36][detail],
    e = LIFT[detail];
  const P = (r, a, d) => F.P(c[0] + r * Math.cos(a), c[1] + r * Math.sin(a), d),
    ring = (r, d) => range(n).map((k) => P(r, (k / n) * 2 * Math.PI, d));
  fan(out, 'glass', ring(4.35, e), mix(GLASS, DARK, 0.35));
  if (detail > 1) {
    for (const k of range(n)) {
      const [a, b] = [(k / n) * 2 * Math.PI, ((k + 1) / n) * 2 * Math.PI];
      quad4(out, 'metal', P(4.05, a, 3 * e), P(4.45, a, 3 * e), P(4.45, b, 3 * e), P(4.05, b, 3 * e), FRAME);
    }
    // Bars of the web, on a square of 9 by 9 m.
    const web = [[0, 4.1, 0, 2.2], [-2, 1.6, 0, 2.2], [0, 2.2, 2, 1.6], [-2, 1.6, -1.6, -0.1], [2, 1.6, 1.6, -0.1], [-1.6, -0.1, 0, -0.8], [1.6, -0.1, 0, -0.8], [-2, 1.6, -3.3, 2.5], [2, 1.6, 3.3, 2.5], [-1.6, -0.1, -4.1, 0], [1.6, -0.1, 4.1, 0], [0, -0.8, 0, -2.4], [-1.1, -2.4, 1.1, -2.4], [-1.1, -2.4, -1.1, -3.9], [1.1, -2.4, 1.1, -3.9], [-1.1, -2.4, -3.3, -2.4], [1.1, -2.4, 3.3, -2.4]];
    for (const [x0, y0, x1, y1] of web) {
      const l = Math.hypot(x1 - x0, y1 - y0),
        nx = (-(y1 - y0) / l) * 0.11,
        ny = ((x1 - x0) / l) * 0.11,
        q = (x, y) => F.P(c[0] + x, c[1] + y, 2 * e);
      quad4(out, 'metal', q(x0 - nx, y0 - ny), q(x1 - nx, y1 - ny), q(x1 + nx, y1 + ny), q(x0 + nx, y0 + ny), BAR);
    }
  }
  if (!detail) return;
  const S = wallFace([33.5, 45.6], [33.5, 28.3]);
  for (const u of [6.2, 11.8]) {
    fbox(out, 'paint', S, u - 0.75, u + 0.75, 7.2 + G, 19.9 + G, 0, 0.12, INK, { bottom: true });
    if (detail < 2) continue;
    fbox(out, 'paint', S, u - 0.62, u + 0.62, 7.35 + G, 19.75 + G, 0.05, 0.16, WHITE, { bottom: true });
    if (u < 10) for (const k of range(7)) fbox(out, 'paint', S, u - 0.38, u + 0.38, 16.2 - 1.32 * k + G, 17.1 - 1.32 * k + G, 0.1, 0.19, INK, { bottom: true });
  }
}

// ---------------------------------------------------------------- under the body
/** The red escalator tube: a trough with a glazed vault that widens into the ceiling. */
function tube(out, detail) {
  const cx = 27,
    m = [0, 5, 7, 10][detail];
  if (!detail) return;
  // z, half width, floor, spring of the vault, crown
  const S = [[21, 2.6, 6.6, 8.9, 10.8], [12, 2.6, 6.6, 8.9, 10.8], [3.4, 2.6, 9.2, 11.4, 13.4], [-0.6, 2.6, 9.4, 11.6, 13.6], [-5.5, 3, 10.4, 12.8, 14.9], [-11, 4, 12.2, 14.4, 16.4], [-17, 5.6, 14.6, 16, 17], [-22, 7, 16.8, 16.9, 17]];
  const ring = ([z, w, h0, h1, h2]) => {
    const p = [[-w * 0.8, h0], [w * 0.8, h0], [w, h0 + 0.35 * (h1 - h0)]];
    for (const k of range(m + 1)) {
      const a = (k / m) * Math.PI;
      p.push([w * Math.cos(a), h1 + (h2 - h1) * Math.sin(a)]);
    }
    p.push([-w, h0 + 0.35 * (h1 - h0)]);
    return p.map(([x, h]) => [cx + x, h + G, z]);
  };
  const R = S.map(ring);
  for (const k of range(S.length - 1)) for (const j of range(R[0].length)) {
    const i = (j + 1) % R[0].length,
      vault = k < 3 && j > 2 && j < 3 + m;
    quad4(out, vault ? 'glass' : 'paint', R[k][j], R[k + 1][j], R[k + 1][i], R[k][i], vault ? VAULT : RED);
    if (vault && detail === 3) {
      const r = (p, q, t) => mix(p, q, t);
      quad4(out, 'metal', r(R[k][j], R[k + 1][j], 0), r(R[k][j], R[k + 1][j], 0.05), r(R[k][i], R[k + 1][i], 0.05), r(R[k][i], R[k + 1][i], 0), WHITE);
    }
  }
  abox(out, 'glass', [22.5, G - 0.1, 20.5], [31.3, G + H.under, 28.2], GREEN, { bottom: false });
  if (detail > 1) for (const F of [wallFace([31.3, 28.2], [31.3, 20.5]), wallFace([31.3, 20.5], [22.5, 20.5])]) {
    for (let h = 3.4; h < H.under; h += 3.4) fbox(out, 'metal', F, 0, F.length, G + h - 0.06, G + h + 0.06, 0, 0.06, SLATE, { bottom: true });
    for (let u = 2.2; u < F.length - 0.3; u += 2.2) fbox(out, 'metal', F, u - 0.05, u + 0.05, G, G + H.under, 0, 0.08, SLATE);
  }
}

/** White tent roofs over a glazed pavilion. */
function tents(out, detail) {
  if (!detail) return;
  const n = [0, 6, 8, 14][detail];
  for (const [x, z, r, h] of [[-10.6, 13, 3.3, 5.8], [-16.6, 14, 3.3, 5.6], [-13.2, 7.4, 3.5, 7.2], [-20.4, 8.4, 3.5, 7], [-25.2, 13.4, 3.5, 8]]) {
    lathe(out, 'glass', [x, z], [[G - 0.1, r - 0.3, r - 0.3], [G + 2.6, r - 0.3, r - 0.3]], n, mix(SLATE, VAULT, 0.5), {});
    lathe(out, 'paint', [x, z], [[G + 2.3, r, r], [G + 0.55 * h, r * 0.93, r * 0.93], [G + 0.8 * h, r * 0.62, r * 0.62], [G + h, 0.12, 0.12]], n, TENT, { capTop: true, capBottom: true });
  }
}

// ---------------------------------------------------------------- the terrace
const TERRACE = [[33.7, -81.7], [33.8, -79.3], [37.1, -70.6], [45.8, -31.8], [50.4, -0.5], [52, 16.3], [53.4, 16.3], [56.6, 131], [36.2, 131], [36.3, 124], [28.6, 124.3], [28.5, 174], [-19.8, 173.7], [-19.9, 147.6], [-21.6, 147.6], [-21.8, 128.3], [-62, 129.3], [-62, 118], [-58, 118], [-58, 98.5], [-62, 98.5], [-62, 83.2], [-20.8, 82.6],
  [-20.8, 51], [-35.6, 51], [-35.6, -43.3], [-52.6, -93.8], [-29, -102.4], [-21.4, -81.1]];
/** Edges of the terrace where a stair begins: no parapet there. */
const HEADS = [[[36.2, 131], [56.6, 131]], [[-58, 98.5], [-58, 118]], [[-20.8, 51], [-20.8, 65.5]]];
const FOOT = -1.5;

/**
 * A stair that goes down from the terrace along `F`'s outward direction, `u0` to `u1` wide. `line` lists [distance,
 * height] from the head to the foot: flights and level landings in turn.
 */
function stair(out, detail, F, u0, u1, line) {
  const across = (y, d, y1, d1, color) => quad4(out, 'concrete', F.P(u0, y1, d1), F.P(u1, y1, d1), F.P(u1, y, d), F.P(u0, y, d), color);
  for (const [k, [d1, y1]] of line.slice(1).entries()) {
    const [d0, y0] = line[k];
    if (y0 === y1) across(y0, d0, y1, d1, PAVING);
    else if (detail < 2) across(y0, d0, y1, d1, mix(CONCRETE2, PAVING, 0.5));
    else {
      const n = detail === 3 ? Math.max(2, Math.round((y0 - y1) / 0.16)) : Math.max(2, Math.round((y0 - y1) / 0.5));
      for (const j of range(n)) {
        const y = y0 + ((y1 - y0) * (j + 1)) / n,
          d = d0 + ((d1 - d0) * j) / n;
        across(y0 + ((y1 - y0) * j) / n, d, y, d, CONCRETE);
        across(y, d, y, d0 + ((d1 - d0) * (j + 1)) / n, j % 2 ? CONCRETE2 : mix(CONCRETE2, PAVING, 0.4));
      }
    }
  }
}

/** A wall beside or on a stair: it follows `line` at `up` metres above the steps. */
function cheek(out, F, u0, u1, line, up) {
  for (const [k, [d1, y1]] of line.slice(1).entries()) {
    const [d0, y0] = line[k],
      [h0, h1] = [y0 + up, y1 + up];
    quad4(out, 'concrete', F.P(u0, h1, d1), F.P(u1, h1, d1), F.P(u1, h0, d0), F.P(u0, h0, d0), CONCRETE2);
    quad4(out, 'concrete', F.P(u1, FOOT, d0), F.P(u1, h0, d0), F.P(u1, h1, d1), F.P(u1, FOOT, d1), CONCRETE2);
    quad4(out, 'concrete', F.P(u0, FOOT, d1), F.P(u0, h1, d1), F.P(u0, h0, d0), F.P(u0, FOOT, d0), CONCRETE2);
  }
  const [d, y] = line[line.length - 1];
  quad4(out, 'concrete', F.P(u0, FOOT, d), F.P(u1, FOOT, d), F.P(u1, y + up, d), F.P(u0, y + up, d), CONCRETE2);
  quad4(out, 'concrete', F.P(u1, line[0][1] - 0.1, line[0][0]), F.P(u0, line[0][1] - 0.1, line[0][0]), F.P(u0, line[0][1] + up, line[0][0]), F.P(u1, line[0][1] + up, line[0][0]), CONCRETE2);
}

/** Upright block whose top is wider than its foot: [x0, z0, x1, z1] at y0 and at y1. */
function flared(out, a, y0, b, y1, color) {
  const ring = ([x0, z0, x1, z1], y) => [[x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0]],
    [lo, hi] = [ring(a, y0), ring(b, y1)];
  for (const i of range(4)) quad4(out, 'concrete', lo[i], lo[(i + 1) % 4], hi[(i + 1) % 4], hi[i], color);
  fan(out, 'concrete', hi, mix(color, PAVING, 0.35));
}

/** The three stairs, measured in photographs 8 and 10 on the mapped plan. */
function stairs(out, detail) {
  // From the station square: three flights, a long landing and a few steps at the head.
  const main = [[0, G], [2.4, 5.2], [15.6, 5.2], [22, 3.5], [26.8, 3.5], [33, 1.75], [37.6, 1.75], [42.6, 0.02]],
    M = wallFace([36.2, 131], [56.6, 131]);
  stair(out, detail, M, 0.6, 18.5, main);
  cheek(out, M, 0, 0.6, main, 1);
  cheek(out, M, 18.5, M.length, main, 1.4);
  // To the garden on the north side, between two small towers.
  const north = [[0, G], [7.4, 3.3], [10, 3.3], [17.6, 0.02]],
    N = wallFace([-58, 98.5], [-58, 118]);
  stair(out, detail, N, 0.5, 19, north);
  cheek(out, N, 0, 0.5, north, 0.9);
  cheek(out, N, 19, N.length, north, 0.9);
  if (detail) cheek(out, N, 11.8, 12.2, north, 0.7);
  // Under the body, to the drive.
  const drive = [[0, G], [4.2, 4.9], [7, 4.9], [11.2, 3.25], [14, 3.25], [18.2, 1.6], [21, 1.6], [25.2, 0.02]],
    D = wallFace([-20.8, 51], [-20.8, 65.5]);
  stair(out, detail, D, 0.5, 14, drive);
  cheek(out, D, 0, 0.5, drive, 0.9);
  cheek(out, D, 14, D.length, drive, 0.9);
}

/** The buildings on the terrace, placed by the same photographs. */
function houses(out, detail) {
  // Pump station: a tower on a flared foot, a low house with a flared top.
  abox(out, 'concrete', [23, G, 162.6], [28.4, 8.7, 173.4], CONCRETE2, { bottom: false });
  flared(out, [23, 162.6, 28.4, 173.4], 8.7, [22.1, 161.7, 29.3, 174.2], 11.6, CONCRETE2);
  abox(out, 'concrete', [23.4, 11.5, 163], [28.2, 24, 172.9], CONCRETE2, { bottom: false });
  abox(out, 'concrete', [18.2, G, 128.2], [27.4, 9.2, 139.4], CONCRETE2, { bottom: false });
  flared(out, [18.2, 128.2, 27.4, 139.4], 9.2, [17.3, 127.3, 28.3, 140.3], 10.9, CONCRETE2);
  // Small towers and ledges beside the north stair.
  abox(out, 'concrete', [-68.6, FOOT, 82.4], [-60, 12.5, 90.5], CONCRETE2, { bottom: false });
  abox(out, 'concrete', [-69, FOOT, 119.1], [-60, 12, 127.6], CONCRETE2, { bottom: false });
  abox(out, 'concrete', [-71, FOOT, 82.2], [-61.5, 3.2, 98], CONCRETE2, { bottom: false });
  abox(out, 'concrete', [-75, FOOT, 118.6], [-61.5, 3, 129], CONCRETE2, { bottom: false });
  if (!detail) return;
  // House with a long sloping roof at the edge of the garden, and the flat one beside it.
  abox(out, 'concrete', [-19.4, G, 121.2], [-9.8, 10.8, 126.1], CONCRETE, { bottom: false });
  const line = [[-10, G], [-10, 11.4], [-14, 11.4], [-23.5, 9.3], [-21.4, 8.6], [-21.4, G]];
  for (const k of range(line.length - 1)) {
    const [[x0, y0], [x1, y1]] = [line[k], line[k + 1]];
    quad4(out, 'concrete', [x0, y0, 147], [x0, y0, 126], [x1, y1, 126], [x1, y1, 147], k === 2 ? STONE : CONCRETE2);
  }
  fan(out, 'concrete', line.map(([x, y]) => [x, y, 147]), CONCRETE2);
  fan(out, 'concrete', line.map(([x, y]) => [x, y, 126]).reverse(), CONCRETE2);
  // Openings under the terrace on the side of the drive, and the way in at the end of the slot.
  const N = wallFace([-20.8, 82.6], [-62, 83.2]),
    S = wallFace([28.6, 124.3], [36.3, 124]),
    T = wallFace([-68.6, 82.4], [-68.6, 90.5]),
    dark = (F, u0, u1, y0, y1) => quad4(out, 'glass', F.P(u0, y0, LIFT[detail]), F.P(u1, y0, LIFT[detail]), F.P(u1, y1, LIFT[detail]), F.P(u0, y1, LIFT[detail]), DARK);
  for (const [u0, u1] of [[0.8, 11], [12.6, 27], [28.8, 38.8]]) dark(N, u0, u1, 0.02, 4.7);
  dark(S, 1.2, 6.4, 0.02, 3.4);
  dark(T, 1.2, 6.9, 8.6, 11.3);
  // Planted beds on both sides of the northern part.
  for (const [a, b] of [[[-51, 84.4], [-23, 91]], [[-54, 122.6], [-22.4, 127.9]]]) {
    abox(out, 'concrete', [a[0], G, a[1]], [b[0], G + 0.45, b[1]], CONCRETE2, { bottom: false });
    abox(out, 'paint', [a[0] + 0.4, G + 0.4, a[1] + 0.4], [b[0] - 0.4, G + 1.1, b[1] - 0.4], LEAF, { bottom: false });
  }
}

function terrace(out, detail) {
  const ring = TERRACE.slice().reverse();
  extrude(out, 'concrete', ring, FOOT, G, CONCRETE2, { topSlot: 'concrete', topColor: PAVING });
  stairs(out, detail);
  houses(out, detail);
  // Round glass hall on the north side, in rings.
  const fanOf = (t) => [[-35.5, 38], [-45.6, 38], [-54.3, 48.3], [-59, 42.7], [-61.3, 36], [-61.4, 29.3], [-59.3, 22.8], [-54.4, 17.2], [-45.4, 26.7], [-35.5, 26.6]].map(([x, z]) => [-41 + (x + 41) * t, 32.4 + (z - 32.4) * t]);
  const clip = (r) => r.map(([x, z]) => [Math.min(x, -35.5), z]);
  for (const [t, y0, y1] of detail ? [[1, FOOT, 3.4], [0.8, 3.4, 5], [0.6, 5, 6.4]] : [[1, FOOT, 5]]) {
    const r = clip(fanOf(t)).reverse();
    extrude(out, 'glass', r, y0, y1, mix(GLASS, DARK, 0.4), { topSlot: 'metal', topColor: mix(SLATE, VAULT, 0.5) });
    if (detail > 1) for (const k of range(r.length)) {
      const F = wallFace(r[k], r[(k + 1) % r.length]);
      if (F.length > 0.5 && F.P(0, 0, 0)[0] < -36) fbox(out, 'metal', F, 0, F.length, y1 - 0.25, y1 + 0.08, -0.1, 0.12, BAR, { bottom: true });
    }
  }
  if (!detail) return;
  // Parapets, left open where the stairs begin.
  for (const k of range(TERRACE.length)) {
    const a = ring[k],
      F = wallFace(a, ring[(k + 1) % ring.length]),
      end = F.P(F.length, 0, 0),
      t = [(end[0] - a[0]) / F.length, (end[2] - a[1]) / F.length];
    if (F.length < 3) continue;
    const gap = HEADS.map((h) => h.map((p) => [(p[0] - a[0]) * t[0] + (p[1] - a[1]) * t[1], Math.abs((p[0] - a[0]) * t[1] - (p[1] - a[1]) * t[0])])).find((h) => h.every(([u, off]) => off < 0.3 && u > -0.3 && u < F.length + 0.3));
    const [g0, g1] = gap ? [Math.min(gap[0][0], gap[1][0]), Math.max(gap[0][0], gap[1][0])] : [F.length, F.length];
    for (const [u0, u1] of [[0, g0], [g1, F.length]]) {
      if (u1 - u0 < 0.6) continue;
      fbox(out, 'concrete', F, u0, u1, G - 0.05, G + 1.05, -0.35, 0, CONCRETE2);
      if (detail > 1) for (let u = u0 + 6; u < u1 - 1; u += 6) quad4(out, 'concrete', F.P(u - 0.04, 0, LIFT[detail]), F.P(u + 0.04, 0, LIFT[detail]), F.P(u + 0.04, G + 1, LIFT[detail]), F.P(u - 0.04, G + 1, LIFT[detail]), SEAM);
    }
  }
  // Covered way along the south edge.
  const way = [[37.2, -68], [45.4, -31.8], [50, -0.5], [52.4, 17], [55.74, 130.2]];
  for (const k of range(way.length - 1)) {
    const F = wallFace(way[k + 1], way[k]);
    fbox(out, 'metal', F, 0, F.length, G + 2.8, G + 3.05, -4.2, 0, TAN, { bottom: true });
    if (detail > 1) for (let u = 1; u < F.length; u += detail === 3 ? 4 : 8) for (const d of [-0.5, -3.7]) fbox(out, 'metal', F, u - 0.12, u + 0.12, G, G + 2.8, d - 0.12, d + 0.12, CONCRETE2);
  }
  // White vents on short stems.
  if (detail > 1) for (const [x, z] of [[-6.4, 118.4], [-11.2, 117.2], [-7.6, 113.6], [10.6, 134.6], [13.6, 139.6], [-2.6, 160.4]]) {
    lathe(out, 'metal', [x, z], [[G - 0.1, 1.5, 1.5], [G + 1.9, 1.5, 1.5]], detail === 3 ? 12 : 8, SLATE, {});
    lathe(out, 'paint', [x, z], [[G + 1.8, 1.9, 1.9], [G + 3.9, 1.8, 1.8], [G + 5, 1.3, 1.3], [G + 5.6, 0.3, 0.3]], detail === 3 ? 12 : 8, TENT, { capTop: true, capBottom: true });
  }
}

function build(out, detail) {
  for (const sx of [1, -1]) for (const sz of [1, -1]) body(out, detail, sx, sz);
  if (detail) name(out, detail);
  southSide(out, detail);
  tube(out, detail);
  tents(out, detail);
  terrace(out, detail);
}
const wrap = (detail, maxTriangles) => layered(outward((out) => build(out, detail), { maxTriangles }), { over: ['concrete', 'panel', 'roofing', 'glass', 'metal', 'paint'] });
export const buildSkyline = wrap(0, 1000);
export const buildDistrict = wrap(1, 4000);
export const buildStreet = wrap(2, 16000);
export const buildCloseup = wrap(3, 64000);
