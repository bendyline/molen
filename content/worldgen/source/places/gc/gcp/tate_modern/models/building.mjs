/**
 * Tate Modern: Giles Gilbert Scott's brick Bankside Power Station with its 99 m chimney on the river
 * axis, tall slit windows between proud brick panels, and the two-storey glass "light beam" laid
 * along its roof; behind it the turbine hall roof with its long skylight, the old switch house, and
 * the Blavatnik Building, a twisted brick pyramid cut by horizontal window slots.
 *
 * Frame (footprint.json): x = 0 on the chimney's axis, +X about east along the river front, +Z south,
 * so the river side faces -Z. Plan from the mapped outline. Heights and the place of every bay, slot
 * and roof fitting were read off two aerial photographs with a camera fitted to the plan and to the
 * published heights of the chimney (99 m) and the tower (65 m). One recipe draws all four levels:
 * 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  extrude,
  facade,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.92 },
  roofing: { slot: 'roof', graph: 'membrane', roughness: 0.92 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.6 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.3 },
};

const BRICK = rgb('a08d78'),
  BRICK_DARK = rgb('8a7865'),
  FIN = rgb('907d6a'),
  PLINTH = rgb('8a604e'),
  CHIMNEY = rgb('978672'),
  LATTICE = rgb('8d7e72'),
  LATTICE_LOW = rgb('988978');
const COPING = rgb('c4b9a6'),
  CONCRETE = rgb('d2ccbf'),
  WHITE = rgb('e4e4de'),
  STEEL = rgb('70767a'),
  RED = rgb('c8432c');
const GRAVEL = rgb('b7a992'),
  SAND = rgb('c3ab88'),
  GREY_ROOF = rgb('8d8f8b'),
  DARK_ROOF = rgb('62615d'),
  TEAL = rgb('3d6b75'),
  BLUE_ROOF = rgb('95a8af'),
  PALE_ROOF = rgb('d8d5c8');
const BEAM = rgb('b3cfc6'),
  BEAM_EDGE = rgb('d9e6df'),
  BEAM_LINE = rgb('7f9d97'),
  PANE = rgb('2f3a42'),
  PANE_LIT = rgb('5d6f7a'),
  SOLAR = rgb('343f63'),
  DARK = rgb('23272a');

/* Heights. */
const TOP = 28.05,
  ROOF = 27.3,
  BEAM_TOP = 37.5,
  PANEL = 24.3,
  WIN0 = 5.7,
  WIN1 = 22.6,
  LOW_TOP = 13.6;
/* The main block's inner wall face; brick panels stand 0.4 m in front of it. */
const WX = -81.3,
  EX = 82,
  NZ = -35.2,
  SZ = 20.2,
  RZ = -31.5;
const CORE = [
  [WX, NZ],
  [-19.2, NZ],
  [-19.2, RZ],
  [18.9, RZ],
  [18.9, NZ],
  [EX, NZ],
  [EX, -27.9],
  [74.4, -27.9],
  [74.4, 12.4],
  [EX, 12.4],
  [EX, SZ],
  [WX, SZ],
];

// ---------------------------------------------------------------------------------------- helpers

/** A ring moved outwards by d (inwards when negative), corners mitred. */
function offset(ring, d) {
  const r = outwardRing(ring),
    n = r.length;
  return r.map((p, i) => {
    const a = r[(i + n - 1) % n],
      b = r[(i + 1) % n];
    const e = [p[0] - a[0], p[1] - a[1]],
      f = [b[0] - p[0], b[1] - p[1]];
    const el = Math.hypot(...e),
      fl = Math.hypot(...f);
    const n0 = [-e[1] / el, e[0] / el],
      n1 = [-f[1] / fl, f[0] / fl];
    const k = d / (1 + n0[0] * n1[0] + n0[1] * n1[1]);
    return [p[0] + (n0[0] + n1[0]) * k, p[1] + (n0[1] + n1[1]) * k];
  });
}

const at3 = (p, y) => [p[0], y, p[1]];

/** Walls of a ring facing out (or in), without caps. */
function walls(out, slot, ring, y0, y1, color, inward = false) {
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length];
    if (inward) quad4(out, slot, at3(b, y0), at3(a, y0), at3(a, y1), at3(b, y1), color);
    else quad4(out, slot, at3(a, y0), at3(b, y0), at3(b, y1), at3(a, y1), color);
  });
}

function cap(out, slot, ring, y, color, { holes = [], down = false } = {}) {
  const outer = outwardRing(ring);
  if (
    !out.addCap(
      slot,
      'palette:#ffffff',
      outer,
      holes.map((h) => outwardRing(h).reverse()),
      () => y,
      [0, down ? -1 : 1, 0],
      (p) => p,
      color,
    )
  )
    throw new Error('tate modern: cap failed');
}

/** A ledge running round a ring: front, top and underside, mitred at the corners. */
function ledge(out, slot, ring, d, y0, y1, color) {
  const inner = outwardRing(ring),
    outer = offset(ring, d);
  inner.forEach((a, i) => {
    const j = (i + 1) % inner.length,
      b = inner[j],
      A = outer[i],
      B = outer[j];
    quad4(out, slot, at3(A, y0), at3(B, y0), at3(B, y1), at3(A, y1), color);
    quad4(out, slot, at3(A, y1), at3(B, y1), at3(b, y1), at3(a, y1), color);
    quad4(out, slot, at3(a, y0), at3(b, y0), at3(B, y0), at3(A, y0), color);
  });
}

/** A box against a wall: front, ends and top (and underside), its back left to the wall. */
function box(out, slot, F, u0, u1, y0, y1, d, color, { bottom = false, top = true, d0 = -0.02 } = {}) {
  const p = F.P;
  quad4(out, slot, p(u0, y0, d), p(u1, y0, d), p(u1, y1, d), p(u0, y1, d), color);
  quad4(out, slot, p(u0, y0, d0), p(u0, y0, d), p(u0, y1, d), p(u0, y1, d0), color);
  quad4(out, slot, p(u1, y0, d), p(u1, y0, d0), p(u1, y1, d0), p(u1, y1, d), color);
  if (top) quad4(out, slot, p(u0, y1, d), p(u1, y1, d), p(u1, y1, d0), p(u0, y1, d0), color);
  if (bottom) quad4(out, slot, p(u0, y0, d0), p(u1, y0, d0), p(u1, y0, d), p(u0, y0, d), color);
}

/** A flat rectangle just in front of a wall. */
const flat = (out, slot, F, u0, u1, y0, y1, color, d = 0.05) =>
  quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);

/** A box standing on a roof. */
const crate = (out, slot, x0, z0, x1, z1, y0, y1, color) =>
  extrude(out, slot, [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], y0, y1, color);

const NORTH = facade([0, NZ], [-1, 0]), // u = -x, seen from the river
  WEST = facade([WX, 0], [0, 1]), // u = z
  EAST = facade([74.4, 0], [0, -1]), // u = -z
  EAST_TOWER = facade([EX, 0], [0, -1]);

// ------------------------------------------------------------------------------------- brick block

/** Proud brick panels with their header-course hoods, and the slit windows between them. */
function bays(out, F, u0, u1, groups, detail) {
  const edges = [u0, ...groups.flat(), u1];
  for (let i = 0; i < edges.length; i += 2) {
    const a = edges[i],
      b = edges[i + 1];
    if (b - a < 0.3) continue;
    box(out, 'brick', F, a, b, 5.3, PANEL, 0.4, BRICK);
    if (detail === 1) flat(out, 'brick', F, a, b, PANEL - 1.3, PANEL - 0.1, BRICK_DARK, 0.5);
    if (detail >= 2) {
      box(out, 'brick', F, a - 0.02, b + 0.02, PANEL - 1.25, PANEL + 0.06, 0.54, BRICK_DARK, { bottom: true, d0: 0.38 });
      const n = Math.round((b - a) / (detail === 3 ? 0.62 : 1.25));
      const w = (b - a) / n;
      for (let k = 0; k < n; k++)
        flat(out, 'brick', F, a + (k + 0.28) * w, a + (k + 0.72) * w, PANEL - 1.12, PANEL - 0.2, FIN, 0.6);
    }
  }
  for (const [a, b] of groups) {
    flat(out, 'glass', F, a, b, WIN0, WIN1, PANE);
    const step = (b - a) / 5;
    for (let k = 1; k < 5; k++) {
      const u = a + k * step,
        tall = k === 1 || k === 4 ? 23 : 23.5;
      if (detail === 1) flat(out, 'brick', F, u - 0.34, u + 0.34, WIN0 - 0.3, tall, FIN, 0.22);
      else {
        // A brick fin with a pointed head and a corbelled foot.
        const p = F.P,
          w = 0.3,
          d = 0.42;
        box(out, 'brick', F, u - w, u + w, WIN0, tall - 0.6, d, FIN, { top: false, d0: 0.03 });
        quad4(out, 'brick', p(u - w, tall - 0.6, d), p(u + w, tall - 0.6, d), p(u + w, tall, 0), p(u - w, tall, 0), FIN);
        tri(out, 'brick', p(u - w, tall - 0.6, 0.03), p(u - w, tall - 0.6, d), p(u - w, tall, 0), FIN);
        tri(out, 'brick', p(u + w, tall - 0.6, d), p(u + w, tall - 0.6, 0.03), p(u + w, tall, 0), FIN);
        quad4(out, 'brick', p(u - w, WIN0 - 0.5, 0), p(u + w, WIN0 - 0.5, 0), p(u + w, WIN0, d), p(u - w, WIN0, d), FIN);
      }
    }
    if (detail === 3)
      for (let k = 0; k < 5; k++)
        for (let y = WIN0 + 1.5; y < WIN1 - 0.5; y += 1.5)
          flat(out, 'metal', F, a + k * step + (k ? 0.3 : 0), a + (k + 1) * step - (k < 4 ? 0.3 : 0), y, y + 0.09, STEEL, 0.12);
    if (detail >= 2) flat(out, 'brick', F, a, b, WIN1, WIN1 + 0.35, BRICK_DARK, 0.08);
  }
}

/** The red brick base, a hand's breadth in front of the panels. */
const plinth = (out, F, u0, u1, detail) => {
  box(out, 'brick', F, u0, u1, -1.2, 5.35, 0.52, PLINTH, { bottom: false });
  if (detail === 3) box(out, 'brick', F, u0, u1, 4.95, 5.4, 0.62, BRICK_DARK, { bottom: true, d0: 0.5 });
};

const WEST_WING = [[30.2, 37.3], [46.1, 53.2], [62, 69.1]],
  EAST_WING = [[-69.9, -62.8], [-55, -47.9], [-39.8, -32.6]],
  WEST_END = [[-25.4, -18.4], [-10, -2.9], [5.3, 12.4]],
  EAST_END = [[-12.38, -6.4], [2.5, 9.6], [19.3, 26.3]];

function mainBlock(out, detail) {
  walls(out, 'brick', outwardRing(CORE), -1.2, TOP, BRICK);
  const inner = offset(CORE, -0.7);
  cap(out, 'metal', CORE, TOP, COPING, { holes: [inner] });
  walls(out, 'brick', inner, ROOF - 0.1, TOP, BRICK_DARK, true);

  // Roofs: a gravel walk behind the river parapet, a strip of dark glass at the beam's foot, the turbine hall.
  const deck = (x0, z0, x1, z1, color, y = ROOF) =>
    quad4(out, 'roofing', [x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], color);
  deck(WX, NZ, -19, -31.4, GRAVEL);
  deck(18.7, NZ, EX, -31.4, GRAVEL);
  deck(WX, -31.4, -42, -27.6, TEAL);
  deck(-42, -31.4, -5, -27.6, STEEL);
  deck(-5, -31.4, 22, -27.6, STEEL);
  deck(22, -31.4, 74.6, -27.6, TEAL);
  deck(74.2, -31.4, EX, -27.6, GRAVEL);
  deck(WX, -10.1, 74.6, 12.4, GREY_ROOF);
  deck(WX, 12.4, EX, SZ, GREY_ROOF);

  if (detail === 0) {
    for (const [F, groups] of [[NORTH, WEST_WING], [NORTH, EAST_WING], [WEST, WEST_END], [EAST, EAST_END]])
      for (const [a, b] of groups) {
        flat(out, 'glass', F, a, b, WIN0, WIN1, PANE, 0.15);
        const w = (b - a) / 7;
        for (const k of [1, 3, 5]) flat(out, 'brick', F, a + (k + 0.2) * w, a + (k + 0.8) * w, WIN0 - 0.4, WIN1 + 0.6, BRICK_DARK, 0.4);
      }
    for (const [F, a, b] of [[NORTH, 19.2, 81.3], [NORTH, -82, -18.9], [WEST, NZ, SZ], [EAST_TOWER, 27.9, -NZ]]) flat(out, 'brick', F, a, b, -1.2, 5.35, PLINTH, 0.2);
    return;
  }
  bays(out, NORTH, 19.2, 81.7, WEST_WING, detail);
  bays(out, NORTH, -82.4, -18.9, EAST_WING, detail);
  bays(out, WEST, NZ, SZ, WEST_END, detail);
  bays(out, EAST, -12.4, 27.9, EAST_END, detail);
  bays(out, EAST_TOWER, 27.9, -NZ, [], detail);
  bays(out, EAST_TOWER, -SZ, -12.4, [], detail);
  plinth(out, NORTH, 19.2, 81.82, detail);
  plinth(out, NORTH, -82.52, -18.9, detail);
  plinth(out, WEST, NZ, SZ, detail);
  plinth(out, EAST_TOWER, 27.9, -NZ, detail);
  plinth(out, EAST_TOWER, -SZ, -12.4, detail);
  if (detail >= 2) {
    ledge(out, 'metal', CORE, 0.22, TOP - 0.28, TOP - 0.02, COPING);
    // Teeth under the coping.
    const w = detail === 3 ? 1.05 : 2.4;
    const teeth = (F, u0, u1) => {
      const n = Math.round((u1 - u0) / w),
        s = (u1 - u0) / n;
      for (let k = 0; k < n; k++)
        box(out, 'brick', F, u0 + (k + 0.25) * s, u0 + (k + 0.75) * s, TOP - 0.75, TOP - 0.27, 0.2, COPING, { top: false, bottom: true });
    };
    teeth(NORTH, 19.4, 81.2);
    teeth(NORTH, -81.9, -19.1);
    teeth(WEST, -35, 20);
    teeth(EAST, -12.2, 27.7);
    teeth(EAST_TOWER, 28, 35);
    teeth(EAST_TOWER, -20, -12.6);
  }

  // Low staff windows at the foot of the west wing.
  if (detail >= 2) flat(out, 'glass', NORTH, 51, 61.5, 0.6, 2.6, DARK, 0.6);
}

/** The recessed bays either side of the chimney: a balcony, two window bands and the river doors. */
function recesses(out, detail) {
  const F = facade([0, RZ], [-1, 0]);
  for (const [a, b] of [[7, 19.2], [-18.9, -7]]) {
    flat(out, 'glass', F, a, b, 21, 23.6, PANE);
    flat(out, 'glass', F, a, b, 13.4, 16.4, PANE);
    const o = a < 0 ? [a, b + 1.3] : [a - 1.3, b];
    box(out, 'brick', F, o[0], o[1], 4.5, 12.6, 3.6, BRICK, { bottom: true });
    flat(out, 'glass', F, o[0], o[1], -0.4, 4.5, DARK, 2.4);
    if (detail === 0) continue;
    box(out, 'metal', F, o[0], o[1], 3.2, 4.6, 3.75, RED, { bottom: true, d0: 2.35 });
    if (detail === 1) continue;
    // Balcony rail and mullions.
    flat(out, 'metal', F, o[0], o[1], 13.45, 13.55, STEEL, 3.5);
    quad4(out, 'metal', F.P(o[1], 13.45, 3.46), F.P(o[0], 13.45, 3.46), F.P(o[0], 13.55, 3.46), F.P(o[1], 13.55, 3.46), STEEL);
    const n = detail === 3 ? 8 : 4;
    for (let k = 1; k < n; k++) {
      const u = a + (k * (b - a)) / n;
      flat(out, 'metal', F, u - 0.06, u + 0.06, 21, 23.6, STEEL, 0.1);
      flat(out, 'metal', F, u - 0.06, u + 0.06, 13.4, 16.4, STEEL, 0.1);
      flat(out, 'metal', F, u - 0.05, u + 0.05, 0, 3.2, STEEL, 2.45);
      if (detail === 3) box(out, 'metal', F, u - 0.05, u + 0.05, 12.6, 13.5, 3.5, STEEL, { d0: 3.4, top: false });
    }
    for (const y of [21, 23.6, 13.4, 16.4]) flat(out, 'metal', F, a, b, y - 0.08, y + 0.08, CONCRETE, 0.12);
  }
}

// ----------------------------------------------------------------------------------------- chimney

const CZ = -33.7;
/** Half width of the chimney at a height: it narrows a little, then steps in at the shoulder. */
const half = (y) => (y <= 90 ? 5.8 - (0.32 * Math.max(0, y)) / 90 : 5.05 - (0.1 * (y - 90)) / 8);

function chimney(out, detail) {
  const c = detail === 0 ? 0 : 0.5;
  const ring = (h) => {
    const r = c
      ? [[-h, -h + c], [-h + c, -h], [h - c, -h], [h, -h + c], [h, h - c], [h - c, h], [-h + c, h], [-h, h - c]]
      : [[-h, -h], [h, -h], [h, h], [-h, h]];
    return outwardRing(r.map(([x, z]) => [x, z + CZ]));
  };
  const loft = (h0, y0, h1, y1, color, slot = 'brick') => {
    const a = ring(h0),
      b = ring(h1);
    a.forEach((p, i) => {
      const j = (i + 1) % a.length;
      if (y1 === y0 || h1 >= h0 || y1 > y0) quad4(out, slot, at3(p, y0), at3(a[j], y0), at3(b[j], y1), at3(b[i], y1), color);
    });
  };
  loft(half(0), -1.2, half(90), 90, CHIMNEY);
  loft(half(90), 90, half(90.01), 90.02, BRICK_DARK);
  loft(half(90.01), 90.02, half(98), 97.7, CHIMNEY);
  loft(half(98), 97.7, 5.15, 97.71, COPING, 'metal');
  loft(5.15, 97.71, 5.15, 98.3, COPING, 'metal');
  loft(5.15, 98.3, 4.5, 98.31, COPING, 'metal');
  const top = ring(4.5);
  top.forEach((p, i) => tri(out, 'metal', at3(p, 98.31), at3(top[(i + 1) % top.length], 98.31), [0, 99.1, CZ], WHITE));

  // Buttress blocks on the two sides, stepping back above the roofs.
  for (const s of [-1, 1]) {
    const F = facade([s * half(20), CZ], [0, -s]);
    box(out, 'brick', F, -4.1, 4.1, -1.2, 39.6, 1.45, CHIMNEY, { d0: -0.3 });
    box(out, 'brick', F, -3.2, 3.2, 39.6, 42, 0.8, CHIMNEY, { d0: -0.4 });
    if (detail >= 1) box(out, 'brick', F, -4.25, 4.25, 37.3, 39.75, 1.62, BRICK_DARK, { bottom: true, d0: -0.3 });
    if (detail === 3)
      for (let k = 0; k < 12; k++) flat(out, 'brick', F, -4 + k * 0.7, -3.7 + k * 0.7, 37.5, 39.2, FIN, 1.68);
  }
  if (detail === 0) return;

  // The four faces: fluted centre, header courses under the shoulder, red base.
  for (let q = 0; q < 4; q++) {
    const a = (q * Math.PI) / 2,
      cs = Math.round(Math.cos(a)),
      sn = Math.round(Math.sin(a));
    const P = (u, y, d) => {
      const h = half(y) + d; // q = 0 faces the river
      const lx = -u,
        lz = -h;
      return [lx * cs - lz * sn, y, CZ + lx * sn + lz * cs];
    };
    const face = (slot, u0, u1, y0, y1, d, color) => quad4(out, slot, P(u0, y0, d), P(u1, y0, d), P(u1, y1, d), P(u0, y1, d), color);
    const foot = q === 0 ? 5.6 : q === 2 ? 38 : 42.2;
    const e = 5.2;
    face('brick', -e, e, 86.2, 89.7, 0.1, BRICK_DARK);
    if (detail >= 2) {
      const n = detail === 3 ? 20 : 10;
      for (let k = 0; k < n; k++) {
        const u = -e + ((k + 0.25) * 2 * e) / n;
        face('brick', u, u + e / n, 86.5, 89.4, 0.17, FIN);
      }
    }
    if (q === 0) face('brick', -5.3, 5.3, -1.2, 5.4, 0.12, PLINTH);
    face('brick', -1.5, 1.5, foot, 89.9, 0.14, BRICK_DARK);
    const ribs = detail === 1 ? [[0, 92.5]] : [[-1.05, 91.6], [-0.35, 93.6], [0.35, 93.6], [1.05, 91.6]];
    for (const [u, y1] of ribs) {
      const w = detail === 1 ? 0.55 : 0.18,
        d = 0.42;
      for (const [y0, yt] of [[foot, 90], [90.02, y1]]) {
        const proud = yt === 90 ? d : d + 0.42;
        face('brick', u - w, u + w, y0, yt, proud, FIN);
        if (detail === 1) continue;
        quad4(out, 'brick', P(u - w, y0, 0), P(u - w, y0, proud), P(u - w, yt, proud), P(u - w, yt, 0), FIN);
        quad4(out, 'brick', P(u + w, y0, proud), P(u + w, y0, 0), P(u + w, yt, 0), P(u + w, yt, proud), FIN);
        if (yt !== 90) quad4(out, 'brick', P(u - w, yt, proud), P(u + w, yt, proud), P(u + w, yt + 0.8, 0), P(u - w, yt + 0.8, 0), FIN);
        else if (y0 === 5.6) quad4(out, 'brick', P(u - w, y0, 0), P(u + w, y0, 0), P(u + w, y0, proud), P(u - w, y0, proud), FIN);
      }
    }
  }
}

// -------------------------------------------------------------------------------------- light beam

/** Letters on a grid 1 high, drawn as strokes: enough of an alphabet for the two roof signs. */
const GLYPHS = {
  A: [0.66, [[0, 0, 0.33, 1], [0.33, 1, 0.66, 0], [0.13, 0.36, 0.53, 0.36]]],
  D: [0.62, [[0, 0, 0, 1], [0, 1, 0.36, 0.95], [0.36, 0.95, 0.6, 0.66], [0.6, 0.66, 0.6, 0.34], [0.6, 0.34, 0.36, 0.05], [0.36, 0.05, 0, 0]]],
  E: [0.5, [[0, 0, 0, 1], [0, 0.94, 0.5, 0.94], [0, 0.52, 0.45, 0.52], [0, 0.06, 0.5, 0.06]]],
  F: [0.48, [[0, 0, 0, 1], [0, 0.94, 0.48, 0.94], [0, 0.5, 0.42, 0.5]]],
  G: [0.66, [[0.62, 0.84, 0.36, 0.97], [0.36, 0.97, 0.06, 0.72], [0.06, 0.72, 0.06, 0.28], [0.06, 0.28, 0.36, 0.03], [0.36, 0.03, 0.62, 0.12], [0.62, 0.05, 0.62, 0.46], [0.38, 0.46, 0.66, 0.46]]],
  H: [0.6, [[0, 0, 0, 1], [0.6, 0, 0.6, 1], [0, 0.52, 0.6, 0.52]]],
  L: [0.46, [[0, 0, 0, 1], [0, 0.06, 0.46, 0.06]]],
  M: [0.76, [[0, 0, 0, 1], [0.76, 0, 0.76, 1], [0, 1, 0.38, 0.3], [0.38, 0.3, 0.76, 1]]],
  N: [0.62, [[0, 0, 0, 1], [0.62, 0, 0.62, 1], [0, 1, 0.62, 0]]],
  O: [0.74, [[0.37, 0.97, 0.05, 0.72], [0.05, 0.72, 0.05, 0.28], [0.05, 0.28, 0.37, 0.03], [0.37, 0.03, 0.69, 0.28], [0.69, 0.28, 0.69, 0.72], [0.69, 0.72, 0.37, 0.97]]],
  P: [0.54, [[0, 0, 0, 1], [0, 0.94, 0.36, 0.94], [0.36, 0.94, 0.52, 0.74], [0.52, 0.74, 0.36, 0.5], [0.36, 0.5, 0, 0.5]]],
  R: [0.56, [[0, 0, 0, 1], [0, 0.94, 0.36, 0.94], [0.36, 0.94, 0.52, 0.74], [0.52, 0.74, 0.36, 0.52], [0.36, 0.52, 0, 0.52], [0.26, 0.52, 0.56, 0]]],
  S: [0.52, [[0.48, 0.88, 0.24, 0.97], [0.24, 0.97, 0.04, 0.76], [0.04, 0.76, 0.46, 0.34], [0.46, 0.34, 0.28, 0.03], [0.28, 0.03, 0.02, 0.12]]],
  T: [0.56, [[0.28, 0, 0.28, 1], [0, 0.94, 0.56, 0.94]]],
  U: [0.6, [[0, 1, 0, 0.26], [0, 0.26, 0.3, 0.03], [0.3, 0.03, 0.6, 0.26], [0.6, 0.26, 0.6, 1]]],
  W: [0.92, [[0, 1, 0.23, 0], [0.23, 0, 0.46, 0.9], [0.46, 0.9, 0.69, 0], [0.69, 0, 0.92, 1]]],
  '-': [0.5, [[0, 0.46, 0.5, 0.46]]],
  ' ': [0.3, []],
};

/** A line of lettering between u0 and u1 on a wall, h high. */
function lettering(out, F, text, u0, u1, y, h, color, d) {
  const gap = 0.2;
  const total = [...text].reduce((a, ch) => a + GLYPHS[ch][0] + gap, -gap);
  const k = (u1 - u0) / total,
    w = 0.13 * h;
  let u = u0;
  for (const ch of text) {
    const [adv, strokes] = GLYPHS[ch];
    for (const [x0, y0, x1, y1] of strokes) {
      const a = [u + x0 * k, y + y0 * h],
        b = [u + x1 * k, y + y1 * h];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]),
        n = [(-(b[1] - a[1]) / l) * (w / 2), ((b[0] - a[0]) / l) * (w / 2)];
      quad4(out, 'metal', F.P(a[0] - n[0], a[1] - n[1], d), F.P(b[0] - n[0], b[1] - n[1], d), F.P(b[0] + n[0], b[1] + n[1], d), F.P(a[0] + n[0], a[1] + n[1], d), color);
    }
    u += (adv + gap) * k;
  }
}

function lightBeam(out, detail) {
  const x0 = -81.65,
    x1 = 74.45,
    z0 = -27.8,
    z1 = -9.9;
  const ring = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
  walls(out, 'glass', outwardRing(ring), ROOF - 0.1, BEAM_TOP - 0.35, BEAM);
  walls(out, 'metal', outwardRing(ring), BEAM_TOP - 0.35, BEAM_TOP, BEAM_EDGE);
  if (detail < 2) cap(out, 'roofing', ring, BEAM_TOP, GRAVEL);
  else {
    const rim = offset(ring, -0.8);
    cap(out, 'metal', ring, BEAM_TOP, BEAM_EDGE, { holes: [rim] });
    walls(out, 'metal', rim, BEAM_TOP - 0.3, BEAM_TOP, BEAM_EDGE, true);
    cap(out, 'roofing', rim, BEAM_TOP - 0.25, GRAVEL);
  }
  if (detail === 0) return;
  const N = facade([0, z0], [-1, 0]),
    S = facade([0, z1], [1, 0]),
    W = facade([x0, 0], [0, 1]),
    E = facade([x1, 0], [0, -1]);
  const MID = 32.3;
  // Clear windows among the milky panels.
  for (const [a, b, y0, y1] of [[37.1, 52.6, MID, 35.1], [27.5, 37.1, MID, 35.4], [6.5, 28.6, 28.2, 31.6], [-74.4, -55.5, MID, 34.9], [-38, -33, MID, 35]])
    flat(out, 'glass', N, a, b, y0, y1, PANE_LIT, 0.06);
  flat(out, 'glass', E, 12.6, 24.8, 31.1, 34, PANE, 0.06);
  if (detail >= 2) {
    lettering(out, N, 'SEE GREAT ART FROM AROUND THE WORLD', -74.6, -38, 35.3, 1.45, DARK, 0.12);
    lettering(out, N, 'TATE MODERN - FREE AND OPEN TO ALL', 46.4, 80.6, 35.3, 1.45, DARK, 0.12);
  }
  // Mullions and the floor line.
  const sides = [[N, -x1, -x0], [S, x0, x1], [W, z0, z1], [E, -z1, -z0]];
  for (const [F, a, b] of sides) {
    flat(out, 'metal', F, a, b, MID - 0.12, MID + 0.12, BEAM_LINE, 0.09);
    const n = Math.round((b - a) / (detail === 3 ? 1.55 : detail === 2 ? 3.1 : 9));
    const w = detail === 3 ? 0.06 : detail === 2 ? 0.09 : 0.16;
    for (let k = 0; k <= n; k++) {
      const u = Math.min(b - w, Math.max(a + w, a + (k * (b - a)) / n));
      if (detail === 3) box(out, 'metal', F, u - w, u + w, ROOF - 0.05, BEAM_TOP - 0.3, 0.17, BEAM_LINE);
      else flat(out, 'metal', F, u - w, u + w, TOP, BEAM_TOP - 0.35, BEAM_LINE, 0.09);
    }
  }
  if (detail < 2) return;
  // Rooflights and hatches.
  const y = BEAM_TOP - 0.3;
  for (const [x, z, w, d, h, color] of [
    [60, -21, 2.4, 1.6, 0.5, WHITE],
    [55.5, -17.5, 3.4, 1.8, 0.35, STEEL],
    [47, -20, 2, 2, 0.5, WHITE],
    [38, -14, 4.6, 1.8, 0.35, STEEL],
    [27, -22, 1.4, 1.2, 0.6, WHITE],
    [16, -17, 5.2, 2.2, 0.35, STEEL],
    [-14, -15, 3.4, 1.8, 0.5, WHITE],
    [-22, -20, 2.6, 2.2, 0.6, WHITE],
    [-31, -17, 1.4, 1.4, 0.7, WHITE],
    [-40, -20, 3, 2.6, 0.35, STEEL],
    [-52, -15, 2.2, 1.6, 0.6, WHITE],
    [-60, -18, 4.6, 1.8, 0.35, SOLAR],
    [-66, -22, 2.2, 1.8, 0.5, WHITE],
    [-77.5, -13, 3, 2, 0.3, SOLAR],
    [-77.5, -24.5, 3, 2, 0.3, SOLAR],
  ])
    crate(out, 'metal', x - w / 2, z - d / 2, x + w / 2, z + d / 2, y, y + h, color);
}

// ------------------------------------------------------------------------- turbine hall and its roof

function turbineRoof(out, detail) {
  // The long pitched skylight.
  const x0 = -74.2,
    x1 = 67.6,
    z0 = 3,
    z1 = 12.6,
    zm = 7.8,
    y = ROOF - 0.05,
    ye = ROOF + 0.55,
    yr = 30.3;
  const G = detail === 0 ? BEAM_LINE : PANE_LIT;
  quad4(out, 'glass', [x1, ye, z0], [x0, ye, z0], [x0, yr, zm], [x1, yr, zm], G);
  quad4(out, 'glass', [x0, ye, z1], [x1, ye, z1], [x1, yr, zm], [x0, yr, zm], G);
  quad4(out, 'metal', [x1, y, z0], [x0, y, z0], [x0, ye, z0], [x1, ye, z0], WHITE);
  quad4(out, 'metal', [x0, y, z1], [x1, y, z1], [x1, ye, z1], [x0, ye, z1], WHITE);
  for (const [x, s] of [[x0, -1], [x1, 1]]) {
    const a = [x, y, z0],
      b = [x, y, z1],
      c = [x, ye, z1],
      d = [x, yr, zm],
      e = [x, ye, z0];
    const pts = s < 0 ? [a, b, c, d, e] : [b, a, e, d, c];
    quad4(out, 'glass', pts[0], pts[1], pts[2], pts[4], G);
    tri(out, 'glass', pts[4], pts[2], pts[3], G);
  }
  if (detail >= 1) {
    const step = detail === 3 ? 1.62 : detail === 2 ? 3.3 : 9.5,
      w = detail === 3 ? 0.12 : detail === 2 ? 0.16 : 0.3;
    const n = Math.round((x1 - x0) / step);
    const lift = 0.07;
    const bar = (xa, xb, t0, t1) => {
      for (const s of [-1, 1]) {
        const p = (x, t) => [x, ye + (yr - ye) * t + lift, zm + s * (1 - t) * 4.8];
        const q = [p(xa, t0), p(xb, t0), p(xb, t1), p(xa, t1)];
        quad4(out, 'metal', ...(s > 0 ? q : [q[1], q[0], q[3], q[2]]), BEAM_EDGE);
      }
    };
    for (let k = 0; k <= n; k++) {
      const x = Math.min(x1 - w, Math.max(x0 + w, x0 + (k * (x1 - x0)) / n));
      bar(x - w, x + w, 0, 1);
    }
    for (const t of detail === 3 ? [0, 0.32, 0.64, 0.94] : detail === 2 ? [0, 0.48, 0.92] : [0, 0.9]) bar(x0, x1, t, t + (detail === 1 ? 0.1 : 0.05));
  }
  if (detail === 0) return;
  // Solar panels between the skylight and the beam, and the pairs of smoke hatches along the south side.
  const slope = (xa, xb, za, zb, ya, yb, color) =>
    quad4(out, 'glass', [xa, ya, zb], [xb, ya, zb], [xb, yb, za], [xa, yb, za], color);
  if (detail === 1) quad4(out, 'glass', [-73, ROOF + 0.12, 1.5], [65.5, ROOF + 0.12, 1.5], [65.5, ROOF + 0.12, -1.6], [-73, ROOF + 0.12, -1.6], SOLAR);
  else {
    const w = detail === 3 ? 2 : 6.6;
    for (let x = -73; x < 65; x += w + 0.35) {
      if (x > -45 && x < -42.5) continue;
      for (const z of [-1.6, 0.05]) {
        slope(x, x + w, z, z + 1.45, ROOF + 0.12, ROOF + 0.42, SOLAR);
        if (detail === 3) quad4(out, 'metal', [x + w, ROOF, z], [x, ROOF, z], [x, ROOF + 0.42, z], [x + w, ROOF + 0.42, z], STEEL);
      }
    }
    for (let k = 0; k < 5; k++) slope(68.8, 73.6, -8 + k * 3.4, -5.4 + k * 3.4, ROOF + 0.12, ROOF + 0.5, SOLAR);
  }
  for (let x = -71; x < 68; x += 8.1) {
    if (detail === 1) quad4(out, 'metal', [x - 1.2, ROOF + 0.14, 17], [x + 1.2, ROOF + 0.14, 17], [x + 1.2, ROOF + 0.14, 14.6], [x - 1.2, ROOF + 0.14, 14.6], WHITE);
    else {
      crate(out, 'metal', x - 1.25, 14.6, x - 0.08, 17, ROOF - 0.02, ROOF + 0.45, WHITE);
      crate(out, 'metal', x + 0.08, 14.6, x + 1.25, 17, ROOF - 0.02, ROOF + 0.45, WHITE);
    }
  }
  // The well with cooling plant in the south-east tower.
  if (detail >= 2) {
    crate(out, 'metal', 76, 14, 80.6, 18.6, ROOF - 0.02, ROOF + 0.5, WHITE);
    crate(out, 'metal', 77, 15, 78.2, 17.6, ROOF + 0.48, ROOF + 1.2, STEEL);
    crate(out, 'metal', 79, 15, 80, 17.6, ROOF + 0.48, ROOF + 1, STEEL);
  }
}

// ------------------------------------------------------------------------- lower parts to the south

function lowParts(out, detail) {
  // Loading bays under a sloping roof between the east towers.
  const E = facade([82.4, 0], [0, -1]);
  const F = facade([74.4, 0], [0, -1]);
  box(out, 'metal', F, -12.4, 27.9, -1.2, 6.9, 8, rgb('a9b1a9'), { top: false });
  quad4(out, 'roofing', [74.3, 7.3, 12.4], [82.4, 6.9, 12.4], [82.4, 6.9, -27.9], [74.3, 7.3, -27.9], SAND);
  if (detail >= 1) {
    flat(out, 'glass', E, -12.2, 8, 4, 6.4, PANE_LIT, 0.06);
    for (const u of [2, 10, 18, 24.2]) flat(out, 'glass', E, u - 2, u + 2, 0, u > 15 ? 4.6 : 4, u > 15 ? DARK : STEEL, 0.07);
    if (detail >= 2) {
      box(out, 'metal', E, -12.4, 27.9, 6.5, 6.95, 0.25, WHITE, { bottom: true });
      const n = detail === 3 ? 26 : 13;
      for (let k = 0; k <= n; k++) {
        const u = -12.3 + (k * 40.1) / n;
        flat(out, 'metal', E, u - 0.05, u + 0.05, 0, 6.5, WHITE, 0.12);
      }
    }
  }

  // The old switch house: dark roof behind a brick parapet, its west half rebuilt in lattice brick.
  const Y = 25.05,
    P = 25.9;
  const S = facade([0, 37.8], [1, 0]),
    SE = facade([50.8, 0], [0, -1]);
  const wall = (pts, color) => {
    for (let i = 1; i + 1 < pts.length; i++) tri(out, 'brick', S.P(...pts[0]), S.P(...pts[i]), S.P(...pts[i + 1]), color);
  };
  wall([[-22.2, -1.2], [3, -1.2], [3, P], [-31.3, P]], LATTICE_LOW);
  quad4(out, 'brick', S.P(3, -1.2), S.P(50.8, -1.2), S.P(50.8, P), S.P(3, P), BRICK);
  quad4(out, 'brick', SE.P(-37.8, -1.2), SE.P(-SZ, -1.2), SE.P(-SZ, P), SE.P(-37.8, P), BRICK);
  const roof = (pts, color, y = Y) => cap(out, 'roofing', pts, y, color);
  // Parapet: top and inner faces.
  quad4(out, 'metal', [-31.4, P, 37.8], [50.8, P, 37.8], [50.8, P, 37.3], [-31.4, P, 37.3], COPING);
  quad4(out, 'metal', [50.3, P, 37.8], [50.8, P, 37.8], [50.8, P, SZ], [50.3, P, SZ], COPING);
  quad4(out, 'brick', [50.8, Y - 0.1, 37.3], [-31.4, Y - 0.1, 37.3], [-31.4, P, 37.3], [50.8, P, 37.3], BRICK_DARK);
  quad4(out, 'brick', [50.3, Y - 0.1, SZ], [50.3, Y - 0.1, 37.8], [50.3, P, 37.8], [50.3, P, SZ], BRICK_DARK);
  roof([[3, SZ], [50.8, SZ], [50.8, 37.8], [3, 37.8]], DARK_ROOF);
  roof([[-74.6, SZ], [3, SZ], [3, 37.8], [-30.4, 37.8], [-74.8, 22.2]], SAND);
  crate(out, 'roofing', -38.4, 23.2, -13.2, 37.3, Y - 0.05, Y + 0.7, BLUE_ROOF);
  if (detail >= 1) {
    box(out, 'brick', S, 3, 51.2, -1.2, 5.35, 0.3, PLINTH);
    box(out, 'brick', SE, -38.1, -SZ, 13.4, 21.6, 0.3, BRICK);
    for (const [F2, a, b] of [[S, 3, 51.1], [SE, -38.1, -SZ]]) {
      box(out, 'brick', F2, a, b, 20.6, 21.7, 0.32, BRICK_DARK, { bottom: true });
      if (detail >= 2) {
        const n = Math.round((b - a) / (detail === 3 ? 0.7 : 1.4)),
          w = (b - a) / n;
        for (let k = 0; k < n; k++) flat(out, 'brick', F2, a + (k + 0.28) * w, a + (k + 0.72) * w, 20.7, 21.5, FIN, 0.38);
      }
    }
    // The leaning slit, the terrace doors and tall slots in the older half.
    quad4(out, 'glass', S.P(-13.4, 5, 0.06), S.P(-12.2, 5, 0.06), S.P(-18, 20.5, 0.06), S.P(-19.2, 20.5, 0.06), PANE);
    flat(out, 'glass', S, -21, -6, -0.4, 3.2, PANE);
    flat(out, 'glass', S, 20, 34, 0, 3.4, PANE, 0.36);
    for (const u of [12, 27, 42])
      for (let k = -1; k <= 1; k++) flat(out, 'glass', S, u + k * 1.5 - 0.45, u + k * 1.5 + 0.45, 7, 19, PANE);
    if (detail >= 2) {
      box(out, 'metal', S, -21, -6, 3.2, 3.6, 0.5, CONCRETE, { bottom: true });
      for (let u = -19; u < -6; u += 2) flat(out, 'metal', S, u - 0.05, u + 0.05, 0, 3.2, CONCRETE, 0.1);
      for (let x = -36.4; x < -14; x += detail === 3 ? 2 : 4)
        quad4(out, 'metal', [x, Y + 0.76, 37.2], [x + 0.16, Y + 0.76, 37.2], [x + 0.16, Y + 0.76, 23.3], [x, Y + 0.76, 23.3], STEEL);
      for (const x of [15, 27, 39]) quad4(out, 'metal', [x, Y + 0.06, 37], [x + 0.25, Y + 0.06, 37], [x + 0.25, Y + 0.06, 20.6], [x, Y + 0.06, 20.6], STEEL);
      crate(out, 'metal', -10.5, 33, -7.5, 36, Y - 0.05, Y + 1, STEEL);
      crate(out, 'metal', -8, 22, -5, 24, Y - 0.05, Y + 0.9, WHITE);
      crate(out, 'metal', -2, 33.5, 1, 35.5, Y - 0.05, Y + 0.7, WHITE);
      crate(out, 'brick', 4.2, 21, 6.6, 23, Y - 0.05, Y + 2, BRICK_DARK);
    }
  }

  // The low substation behind the south-east tower.
  const low = [[50.8, 37.8], [50.8, SZ], [EX, SZ], [EX, 23.9], [93, 23.9], [93, 56.4], [70.4, 56.4], [70.4, 45.8], [78.5, 45.8], [78.5, 37.8]];
  walls(out, 'brick', outwardRing(low), -1.8, LOW_TOP, BRICK);
  const li = offset(low, -0.5);
  cap(out, 'metal', low, LOW_TOP, COPING, { holes: [li] });
  walls(out, 'brick', li, LOW_TOP - 0.8, LOW_TOP, BRICK_DARK, true);
  cap(out, 'roofing', li, LOW_TOP - 0.75, GRAVEL);
  if (detail === 0) return;
  const y = LOW_TOP - 0.8;
  crate(out, 'metal', 60, 24, 70, 32, y, y + 3, WHITE);
  crate(out, 'metal', 71.5, 24.5, 78.5, 34, y, y + 2.2, STEEL);
  crate(out, 'metal', 82, 30, 84, 38, y, y + 1.4, DARK);
  crate(out, 'metal', 86, 40, 88.2, 49, y, y + 1.4, STEEL);
  if (detail < 2) return;
  for (let k = 0; k < 4; k++) crate(out, 'metal', 54 + (k % 2) * 2.6, 24 + Math.floor(k / 2) * 5, 56 + (k % 2) * 2.6, 28 + Math.floor(k / 2) * 5, y, y + 1.6, WHITE);
  for (let k = 0; k < 4; k++) crate(out, 'metal', 61 + k * 2.2, 25, 62.5 + k * 2.2, 31, y + 2.98, y + 3.5, STEEL);
  const LE = facade([93, 0], [0, -1]),
    LN = facade([0, 23.9], [-1, 0]),
    LS = facade([0, 56.4], [1, 0]);
  for (const [F2, a, b] of [[LE, -55.6, -24.7], [LN, -92.2, -82.8], [LS, 71.2, 92.2]]) {
    box(out, 'brick', F2, a, b, 11.3, 12.3, 0.16, BRICK_DARK, { bottom: true });
    const n = Math.round((b - a) / 3);
    for (let k = 0; k < n; k++) {
      const u = a + ((k + 0.5) * (b - a)) / n;
      flat(out, 'glass', F2, u - 0.55, u + 0.55, 6.5, 10.6, PANE);
    }
  }
}

/** The ramp entrance on the west side, drawn standing on the ground: glass doors under a red band. */
function westEntrance(out, detail) {
  if (detail === 0) return;
  const F = facade([WX, 0], [0, 1]);
  box(out, 'glass', F, -2.6, 16, -1.2, 3.5, 4.4, PANE, { top: false, d0: 0.5 });
  quad4(out, 'roofing', F.P(-2.6, 3.5, 4.4), F.P(16, 3.5, 4.4), F.P(16, 3.5, 0.5), F.P(-2.6, 3.5, 0.5), GREY_ROOF);
  const G = facade([WX - 4.4, 0], [0, 1]);
  box(out, 'metal', G, -3, 16.4, 2.3, 3.7, 0.25, RED, { bottom: true, d0: -0.4 });
  if (detail >= 2) for (let k = 0; k <= 10; k++) flat(out, 'metal', G, -2.6 + k * 1.86 - 0.05, -2.6 + k * 1.86 + 0.05, 0, 2.3, STEEL, 0.05);
}

// ------------------------------------------------------------------------------ Blavatnik Building

const T = 64.6,
  tNW = [-74.6, T, 38.2],
  tNE = [-43.9, T, 38.3],
  tSE = [-44, T, 65],
  tSW = [-74.7, T, 65.2],
  bE = [-22.7, 0, 37.9],
  bS = [-43.2, 0, 84.1],
  bW = [-82, 0, 65.5],
  nW = [-74.8, 25, 22.2],
  nE = [-30.9, 25, 38];
/* Each side folds from its upper right corner to its lower left one, so the square top turns into the plan. */
const SIDES = {
  E: { lt: tSE, rt: tNE, lb: bS, rb: bE },
  N: { lt: tNE, rt: tNW, lb: nE, rb: nW },
  W: { lt: tNW, rt: tSW, lb: nW, rb: bW },
  S: { lt: tSW, rt: tSE, lb: bW, rb: bS },
};
const along = (p, q, y) => {
  const m = (y - q[1]) / (p[1] - q[1]);
  return [q[0] + (p[0] - q[0]) * m, y, q[2] + (p[2] - q[2]) * m];
};
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
/** A point on a side at height y; s runs 0 (left edge) – 1 (fold) – 2 (right edge) seen from outside. */
const onSide = (g, y, s) =>
  s <= 1 ? mix(along(g.lt, g.lb, y), along(g.rt, g.lb, y), s) : mix(along(g.rt, g.lb, y), along(g.rt, g.rb, y), s - 1);
const cross = (u, v) => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
const unit = (v) => v.map((q) => q / Math.hypot(...v));
const sub = (a, b) => a.map((v, i) => v - b[i]);
for (const g of Object.values(SIDES)) {
  g.n0 = unit(cross(sub(g.rt, g.lb), sub(g.lt, g.lb)));
  g.n1 = unit(cross(sub(g.rb, g.lb), sub(g.rt, g.lb)));
}
const push = (p, n, d) => p.map((v, i) => v + n[i] * d);

/** The part of a side between two heights, as one quad on each of its two planes. */
function hull(out, g, y0, y1, color, slot = 'brick') {
  const foot = g.lb[1];
  for (const s of [0, 1]) {
    const y = Math.max(y0, foot);
    const q = [onSide(g, y, s), onSide(g, y, s + 1), onSide(g, y1, s + 1), onSide(g, y1, s)];
    if (s === 1 && y0 < foot) {
      // Below its foot the side goes on down in the plane of the right half.
      const down = sub(along(g.rt, g.rb, y0), g.rb);
      quad4(out, slot, push(g.lb, down, 1), push(g.rb, down, 1), g.rb, g.lb, color);
    }
    if (Math.hypot(...sub(q[0], q[1])) < 0.02) tri(out, slot, q[1], q[2], q[3], color);
    else if (Math.hypot(...sub(q[2], q[3])) < 0.02) tri(out, slot, q[0], q[1], q[2], color);
    else quad4(out, slot, ...q, color);
  }
}

/** A window slot along a side: a band of glass between two concrete edges. */
function slot(out, g, y0, y1, s0, s1, detail) {
  for (const k of [0, 1]) {
    const a = Math.max(s0, k),
      b = Math.min(s1, k + 1);
    if (b - a < 0.02) continue;
    const n = k ? g.n1 : g.n0;
    const pt = (y, s, d) => push(k ? onSide(g, y, Math.max(1.00001, s)) : onSide(g, y, s), n, d);
    const strip = (slotName, ya, yb, d, color) => quad4(out, slotName, pt(ya, a, d), pt(ya, b, d), pt(yb, b, d), pt(yb, a, d), color);
    strip('glass', y0, y1, detail === 0 ? 0.15 : 0.06, PANE);
    if (detail === 0) continue;
    if (detail === 1) {
      strip('metal', y0 - 0.3, y0, 0.08, CONCRETE);
      continue;
    }
    for (const [ya, yb] of [[y0 - 0.24, y0], [y1, y1 + 0.18]]) {
      strip('metal', ya, yb, 0.2, CONCRETE);
      quad4(out, 'metal', pt(yb, a, 0.2), pt(yb, b, 0.2), pt(yb, b, -0.02), pt(yb, a, -0.02), CONCRETE);
      quad4(out, 'metal', pt(ya, a, -0.02), pt(ya, b, -0.02), pt(ya, b, 0.2), pt(ya, a, 0.2), CONCRETE);
    }
    // Closed ends where the slot stops short of a corner.
    if (s0 > 0.01 && a === s0) quad4(out, 'metal', pt(y0 - 0.24, a, -0.02), pt(y0 - 0.24, a, 0.2), pt(y1 + 0.18, a, 0.2), pt(y1 + 0.18, a, -0.02), CONCRETE);
    if (s1 < 1.99 && b === s1) quad4(out, 'metal', pt(y0 - 0.24, b, 0.2), pt(y0 - 0.24, b, -0.02), pt(y1 + 0.18, b, -0.02), pt(y1 + 0.18, b, 0.2), CONCRETE);
    // Posts and lit panes.
    const len = Math.hypot(...sub(pt(y0, a, 0), pt(y0, b, 0)));
    const m = Math.max(1, Math.round(len / (detail === 3 ? 2.3 : 4.6)));
    for (let i = 0; i < m; i++) {
      const u = a + (i * (b - a)) / m,
        w = (0.12 * (b - a)) / len;
      const e = Math.min(b, Math.max(u, a) + 2 * w);
      if (e - u < w) continue;
      quad4(out, 'metal', pt(y0, u, 0.12), pt(y0, e, 0.12), pt(y1, e, 0.12), pt(y1, u, 0.12), CONCRETE);
      if (y1 - y0 > 1.5 && i % 3 === 1) {
        const v = a + ((i + 0.55) * (b - a)) / m;
        quad4(out, 'glass', pt(y0, v, 0.1), pt(y0, a + ((i + 1) * (b - a)) / m, 0.1), pt(y1, a + ((i + 1) * (b - a)) / m, 0.1), pt(y1, v, 0.1), PANE_LIT);
      }
    }
  }
}

const GALLERY = [55.9, 58.4];
const SLOTS = {
  E: [[52.5, 53.5, 0, 2], [46.9, 47.9, 1.3, 2], [42.2, 43.3, 1.27, 2], [35.3, 36.4, 1.41, 2], [33.8, 34.9, 0, 0.91], [28.9, 30.9, 0, 2], [20.3, 21.6, 0, 1.8], [13.5, 14.6, 0, 0.5], [6.6, 9, 0, 1.72]],
  N: [[51.9, 53.1, 0, 2], [46.6, 47.8, 0, 0.5], [46.6, 47.8, 1.15, 2], [41.6, 43, 0, 2], [38.2, 39.4, 0.24, 1.57], [34.3, 35.8, 0, 1.7], [26.7, 29.4, 0, 2]],
  W: [[51.6, 52.9, 0, 2], [48.4, 49.3, 0.19, 1.12], [46, 47.3, 0, 2], [41.4, 42.4, 0, 0.9], [38.9, 40, 0.64, 1.76], [35.2, 36.4, 1.02, 2], [29.2, 31.2, 0, 2]],
  S: [[52.3, 53.4, 0, 2], [47, 48.1, 0, 1.2], [42, 43.2, 0, 2], [36.4, 37.5, 0.3, 1.6], [29.3, 31.2, 0, 2], [21, 22.4, 0.4, 2], [13.8, 15, 0, 1.3], [6.6, 8.8, 0.8, 2]],
};

function blavatnik(out, detail) {
  // The west side goes on down below the roofs of the older building in the plane of its lower half.
  const wq = (y, z) => {
    const g = SIDES.W,
      n = g.n1; // plane through the fold and the south-west edge
    return [bW[0] - (n[1] * (y - bW[1]) + n[2] * (z - bW[2])) / n[0], y, z];
  };
  for (const [name, g] of Object.entries(SIDES)) {
    const y0 = name === 'N' ? 24.4 : name === 'W' ? 25 : -1.8;
    if (detail === 0) {
      hull(out, g, y0, T, LATTICE);
      continue;
    }
    hull(out, g, y0, GALLERY[0], LATTICE);
    hull(out, g, GALLERY[1], T, LATTICE);
  }
  const wLow = along(tSW, bW, 25),
    wFoot = along(tSW, bW, -1.8);
  quad4(out, 'brick', wq(-1.8, SZ), wFoot, wLow, wq(25, SZ), LATTICE);

  const wall = (z0, z1, y0, y1, d, slotName, color, lean = 0) => {
    const n = SIDES.W.n1;
    quad4(out, slotName, push(wq(y0, z0 - lean), n, d), push(wq(y0, z1 - lean), n, d), push(wq(y1, z1 + lean), n, d), push(wq(y1, z0 + lean), n, d), color);
  };
  const ringAt = (y) => Object.values({ a: SIDES.E, b: SIDES.N, c: SIDES.W, d: SIDES.S }).flatMap((g) => [onSide(g, y, 1), onSide(g, y, 2)]).map((p) => [p[0], p[2]]);
  if (detail === 0) {
    for (const [name, list] of Object.entries(SLOTS)) for (const [a, b, s0, s1] of list) if (b - a > 1.1 && s1 - s0 > 1.2) slot(out, SIDES[name], a - 0.2, b + 0.2, s0, s1, 0);
    for (const g of Object.values(SIDES)) slot(out, g, GALLERY[0], GALLERY[1], 0, 2, 0);
  } else {
    // The viewing terrace: an open storey between two brick bands.
    const lower = ringAt(GALLERY[0]),
      upper = ringAt(GALLERY[1]);
    const shrink = (r, k) => r.map(([x, z]) => [-59.3 + (x + 59.3) * k, 51.7 + (z - 51.7) * k]);
    cap(out, 'roofing', lower, GALLERY[0], CONCRETE);
    cap(out, 'metal', upper, GALLERY[1], CONCRETE, { down: true });
    walls(out, 'glass', outwardRing(shrink(upper, 0.86)), GALLERY[0] - 0.05, GALLERY[1] + 0.05, DARK);
    const n = detail === 1 ? 3 : 6;
    for (const g of Object.values(SIDES))
      for (let k = 0; k < n; k++) {
        const s = (2 * (k + 0.35)) / n;
        const p = onSide(g, GALLERY[0], s),
          q = onSide(g, GALLERY[1], s);
        const [a] = shrink([[p[0], p[2]]], 0.965),
          [b] = shrink([[q[0], q[2]]], 0.965);
        const w = detail === 1 ? 0.45 : 0.3;
        // A leaning concrete post.
        const c = [[-w, -w], [w, -w], [w, w], [-w, w]];
        for (let i = 0; i < 4; i++) {
          const u = c[i],
            v = c[(i + 1) % 4];
          quad4(out, 'metal', [b[0] + u[0], GALLERY[1] + 0.02, b[1] + u[1]], [b[0] + v[0], GALLERY[1] + 0.02, b[1] + v[1]], [a[0] + v[0], GALLERY[0] - 0.02, a[1] + v[1]], [a[0] + u[0], GALLERY[0] - 0.02, a[1] + u[1]], CONCRETE);
        }
      }
    for (const [name, list] of Object.entries(SLOTS)) for (const [a, b, s0, s1] of list) slot(out, SIDES[name], a, b, s0, s1, detail);
    // West side: the tall slit, two short slots and the street entrance.
    wall(45.4, 46.9, 7.2, 26.8, 0.06, 'glass', PANE, 0.5);
    for (const [a, b] of [[19.6, 20.7], [14, 15.1]]) {
      wall(55, 64.2, a, b, 0.06, 'glass', PANE);
      if (detail >= 2) wall(55, 64.2, a - 0.25, a, 0.12, 'metal', CONCRETE);
    }
    wall(40, 52, -0.4, 3.3, 0.06, 'glass', DARK);
    if (detail >= 2) wall(40, 52, 3.3, 3.65, 0.14, 'metal', CONCRETE);
    // Ground floor glazing towards the terrace on the east side.
    slot(out, SIDES.E, 0.3, 3.6, 1, 1.95, detail);
    slot(out, SIDES.E, 1.6, 2.8, 0.05, 0.6, detail);
    slot(out, SIDES.S, 0.3, 3.2, 1.1, 1.9, detail);
  }

  // Pale metal roof with two sunk plant wells.
  const roof = [tNW, tNE, tSE, tSW].map((p) => [p[0], p[2]]);
  if (detail < 2) {
    cap(out, 'metal', roof, T, PALE_ROOF);
    if (detail === 1)
      for (const [x0, x1] of [[-55.3, -50.3], [-72, -67]])
        quad4(out, 'glass', [x0, T + 0.1, 62.4], [x1, T + 0.1, 62.4], [x1, T + 0.1, 54], [x0, T + 0.1, 54], DARK);
    return;
  }
  const wells = [[-55.3, -50.3], [-72, -67]].map(([x0, x1]) => [[x0, 54], [x1, 54], [x1, 62.4], [x0, 62.4]]);
  cap(out, 'metal', roof, T, PALE_ROOF, { holes: wells });
  for (const w of wells) {
    const rim = offset(w, 0.35);
    cap(out, 'metal', rim, T + 0.35, WHITE, { holes: [w] });
    walls(out, 'metal', outwardRing(rim), T - 0.02, T + 0.35, WHITE);
    walls(out, 'metal', outwardRing(w), T - 1.6, T + 0.35, STEEL, true);
    cap(out, 'roofing', w, T - 1.55, DARK_ROOF);
    const [x, z] = w[0];
    crate(out, 'metal', x + 0.8, z + 0.8, x + 2.6, z + 3.4, T - 1.6, T - 0.2, WHITE);
    crate(out, 'metal', x + 2.4, z + 4.6, x + 4.4, z + 7.2, T - 1.6, T - 0.4, STEEL);
  }
  quad4(out, 'metal', [-72, T + 0.08, 53.4], [-48, T + 0.08, 53.4], [-48, T + 0.08, 52.2], [-72, T + 0.08, 52.2], STEEL);
  if (detail === 3)
    for (let x = -73.6; x < -45; x += 1.3) quad4(out, 'metal', [x, T + 0.07, 52.1], [x + 0.14, T + 0.07, 52.1], [x + 0.14, T + 0.07, 38.8], [x, T + 0.07, 38.8], WHITE);
}

export function build(out, detail) {
  mainBlock(out, detail);
  recesses(out, detail);
  chimney(out, detail);
  lightBeam(out, detail);
  turbineRoof(out, detail);
  lowParts(out, detail);
  westEntrance(out, detail);
  blavatnik(out, detail);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: Object.keys(surfaces) });
export const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
