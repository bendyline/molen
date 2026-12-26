/**
 * David Rubenstein Forum, University of Chicago. Plan from the mapped outline; heights, box fronts
 * and recesses solved together from eight openly licensed photographs, the outline and the
 * published height. Local +Z faces East 60th Street and the Midway (north), +X faces Woodlawn
 * Avenue (west). y = 0 is the entrance plaza.
 */
import {
  fbox,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  zinc: { graph: 'metal_standing_seam', slot: 'wall', roughness: 0.55, metallic: 0.25 },
  rib: { graph: 'metal_corrugated', slot: 'wall', roughness: 0.6, metallic: 0.25 },
  panel: { graph: 'metal_painted', slot: 'trim', roughness: 0.6, metallic: 0.1 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.9, metallic: 0 },
  concrete: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.9, metallic: 0 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'curtain wall',
    slot: 'window',
    roughness: 0.18,
    metallic: 0.15,
  },
};

const zinc = rgb('b7b7b3');
const zincDark = rgb('a0a09c');
const joint = rgb('8c8c89');
const soffit = rgb('5f605f');
const reveal = rgb('c9c0a6');
const side = rgb('c6cacb');
const sill = rgb('b4bfc6');
const mullion = rgb('4c5a62');
const louver = rgb('34373a');
const roofGray = rgb('b7b5ae');
const base = rgb('6a6c6d');
const north = ['4d7288', '56809a', '4a6c80'].map((c) => rgb(c));
const south = ['6f8e93', '7f9c9e', '5d7d86'].map((c) => rgb(c));
const dark = ['2f3b40', '36444a', '2a353a'].map((c) => rgb(c));

const FOOT = -1.5;
// floor lines where boxes and recesses change places
const Y = [0, 9.8, 19.7, 24.6, 34.05, 43.5, 52.1];
// west and east ends of the line about which every wall turns
const PIVOT = [
  [29.75, -0.8],
  [9.9, -0.8],
];
/** Halves of the tower by storey group: front corners west and east, box or recess, panes and rows. */
const NORTH = [
  { w: [27.4, 10.8], e: [10.1, 12.8], box: false, panes: 12, rows: [0.45], glass: dark },
  { w: [30.3, 26], e: [9, 26.6], box: true, panes: 13, rows: [0.5], glass: north },
  { w: [27.9, 12.4], e: [10.7, 13], box: false, panes: 12, rows: [], glass: dark },
  { w: [29.75, 16.9], e: [8.9, 17.7], box: true, panes: 13, rows: [0.33, 0.55], glass: north },
  { w: [27.9, 12.4], e: [10.7, 13.2], box: false, panes: 12, rows: [0.5], glass: south },
  { w: [29.75, 17.2], e: [9.2, 18], box: true, panes: 12, rows: [0.56], glass: north },
];
const SOUTH = [
  { w: [29.7, -18.4], e: [8, -18.4], box: true, panes: 13, rows: [0.84], glass: south, low: 3.6 },
  { w: [28.1, -11.8], e: [10.2, -11.8], box: false, panes: 13, rows: [0.47], glass: south },
  { w: [29.7, -18.4], e: [8.5, -18.4], box: true, panes: 15, rows: [], glass: south },
  { w: [27.6, -12.8], e: [10.4, -13], box: false, panes: 14, rows: [0.42], glass: south },
  { w: [29.7, -18.4], e: [8.5, -18.4], box: true, panes: 16, rows: [0.33, 0.6], glass: south },
  { w: [28.2, -14.1], e: [10.4, -14.1], box: false, panes: 13, rows: [0.55, 0.85], glass: south },
];

const levels = {
  skyline: { simple: true },
  district: {},
  street: { relief: true },
  closeup: { relief: true, fine: true },
};

/** Flat rectangle on a facade frame, facing out. */
const flat = (out, slot, F, u0, u1, y0, y1, d, color) =>
  quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);

/** Glass field with panes, mullions and transoms at depth d. */
function glazing(out, L, F, u0, u1, y0, y1, d, panes, rows, tones) {
  const h = y1 - y0;
  const cuts = [0, ...rows, 1];
  if (!L.relief) {
    flat(out, 'glass', F, u0, u1, y0, y1, d, tones[0]);
    if (!L.simple) {
      const every = 2;
      for (let i = every; i < panes; i += every) {
        const u = u0 + ((u1 - u0) * i) / panes;
        flat(out, 'panel', F, u - 0.08, u + 0.08, y0, y1, d + 0.05, mullion);
      }
      for (const r of rows) flat(out, 'panel', F, u0, u1, y0 + r * h - 0.09, y0 + r * h + 0.09, d + 0.08, mullion);
    }
    return;
  }
  const w = (u1 - u0) / panes;
  for (let j = 0; j + 1 < cuts.length; j++)
    for (let i = 0; i < panes; i++)
      flat(out, 'glass', F, u0 + i * w, u0 + (i + 1) * w, y0 + cuts[j] * h, y0 + cuts[j + 1] * h, d, tones[(i * 5 + j * 2 + ((i * i) % 7)) % 3]);
  for (let i = 1; i < panes; i++) {
    const u = u0 + i * w;
    if (L.fine) fbox(out, 'panel', F, u - 0.035, u + 0.035, y0, y1, d, d + 0.12, mullion, { bottom: false });
    else flat(out, 'panel', F, u - 0.05, u + 0.05, y0, y1, d + 0.05, mullion);
  }
  for (const r of rows) flat(out, 'panel', F, u0, u1, y0 + r * h - 0.05, y0 + r * h + 0.05, d + (L.fine ? 0.15 : 0.09), mullion);
}

/** Open front of a box: splayed metal reveals round glass that stands back from the edge. */
function framedFront(out, L, F, y0, y1, half) {
  const len = F.length;
  const [s, t, b, d] = [0.9, 1, half.low ? half.low : 0.35, -1.15];
  const [a0, a1] = [y0 + b, y1 - t];
  const low = half.low ? FOOT : y0;
  const q = (p0, p1, p2, p3, color) => quad4(out, 'panel', F.P(...p0), F.P(...p1), F.P(...p2), F.P(...p3), color);
  q([s, a1, d], [len - s, a1, d], [len, y1, 0], [0, y1, 0], reveal);
  q([0, low, 0], [s, half.low ? low : a0, d], [s, a1, d], [0, y1, 0], side);
  q([len - s, half.low ? low : a0, d], [len, low, 0], [len, y1, 0], [len - s, a1, d], side);
  if (half.low) {
    flat(out, 'concrete', F, s, len - s, FOOT, a0, d, base);
    if (L.relief) {
      flat(out, 'panel', F, s + 9, len - s - 1, 2.35, 3.1, d + 0.05, louver);
      flat(out, 'panel', F, s + 2.2, s + 3.6, 0.05, 2.4, d + 0.05, zincDark);
    }
  } else q([0, y0, 0], [len, y0, 0], [len - s, a0, d], [s, a0, d], sill);
  glazing(out, L, F, s, len - s, a0, a1, d, half.panes, half.rows, half.glass);
}

/** Zinc side wall with its panel joints. */
function sideWall(out, L, a, b, y0, y1, box) {
  const F = wallFace(a, b);
  flat(out, box ? 'zinc' : 'rib', F, 0, F.length, y0, y1, 0, box ? zinc : zincDark);
  if (!box || !L.relief) return F;
  const lo = Math.max(y0, 0);
  for (const r of [1 / 3, 2 / 3]) {
    const y = lo + (y1 - lo) * r;
    flat(out, 'panel', F, 0.1, F.length - 0.1, y - 0.025, y + 0.025, 0.035, joint);
  }
  return F;
}

function half(out, L, h, i, isNorth) {
  const y0 = i === 0 ? FOOT : Y[i];
  const y1 = Y[i + 1];
  const [pw, pe] = PIVOT;
  // corners seen from outside in the order of the outward faces
  const run = isNorth ? [pe, h.e, h.w, pw] : [pw, h.w, h.e, pe];
  const walls = [
    [run[0], run[1]],
    [run[2], run[3]],
  ];
  const front = wallFace(run[1], run[2]);
  if (h.box) {
    for (const [a, b] of walls) sideWall(out, L, a, b, y0, y1, true);
    framedFront(out, L, front, i === 0 ? 0 : y0, y1, h);
    const poly = run.map(([x, z]) => [x, z]);
    const cap = (y, up, slot, color) => {
      const v = poly.map(([x, z]) => [x, y, z]);
      if (up) quad4(out, slot, v[0], v[1], v[2], v[3], color);
      else quad4(out, slot, v[3], v[2], v[1], v[0], color);
    };
    cap(y1, true, 'roof', roofGray);
    if (i > 0) cap(y0, false, 'panel', soffit);
    return;
  }
  // recess: ribbed walls, a short glass return at the corners and glass from floor to soffit
  for (const [k, [a, b]] of walls.entries()) {
    const F = sideWall(out, L, a, b, y0, y1, false);
    if (L.simple) continue;
    const r = 2.6;
    const span = k === 0 ? [F.length - r, F.length] : [0, r];
    const lo = Math.max(0, y0);
    if (i > 0) {
      flat(out, 'glass', F, span[0], span[1], lo, y1, 0.04, h.glass[0]);
      if (L.relief) {
        const u = (span[0] + span[1]) / 2;
        flat(out, 'panel', F, u - 0.05, u + 0.05, lo, y1, 0.08, mullion);
        for (const t of h.rows) flat(out, 'panel', F, span[0], span[1], lo + (y1 - lo) * t - 0.05, lo + (y1 - lo) * t + 0.05, 0.1, mullion);
      }
    }
  }
  if (i === 0) flat(out, 'concrete', front, 0, front.length, FOOT, 0.02, 0, base);
  glazing(out, L, front, 0, front.length, Math.max(0.02, y0), y1, 0, h.panes, h.rows, h.glass);
}

/** Roof over the recessed top storey, the louvers of the plant room and the low roof screen. */
function top(out, L) {
  const y = Y[6];
  const [pw, pe] = PIVOT;
  const s = SOUTH[5];
  const v = [pw, s.w, s.e, pe].map(([x, z]) => [x, y, z]);
  quad4(out, 'roof', ...v, roofGray);
  if (!L.simple) {
    // roof screen
    const [x0, x1, z0, z1] = [17, 27, -9, -3];
    const rows = [
      wallFace([x0, z1], [x1, z1]),
      wallFace([x1, z1], [x1, z0]),
      wallFace([x1, z0], [x0, z0]),
      wallFace([x0, z0], [x0, z1]),
    ];
    for (const W of rows) flat(out, 'panel', W, 0, W.length, y - 0.02, y + 1.2, 0, side);
    quad4(out, 'roof', [x0, y + 1.2, z1], [x1, y + 1.2, z1], [x1, y + 1.2, z0], [x0, y + 1.2, z0], roofGray);
    // dark louvered slot in the west wall of the top box
    const W = wallFace(NORTH[5].w, pw);
    flat(out, 'panel', W, 4, 7.2, Y[5] + 0.1, y - 0.1, 0.05, louver);
    if (L.fine) for (let u = 4.2; u < 7.2; u += 0.4) fbox(out, 'panel', W, u - 0.04, u + 0.04, Y[5] + 0.1, y - 0.1, 0.05, 0.22, zincDark, { bottom: false });
  }
}

/** Entrance doors under the big cantilever and the glazed link to the east wing. */
function link(out, L) {
  const A = [10.1, 12.8];
  const B = [0.4, 12.8];
  const y = 9;
  const F = wallFace(B, A);
  flat(out, 'concrete', F, 0, F.length, FOOT, 0.02, 0, base);
  glazing(out, L, F, 0, F.length, 0.02, y, 0, 7, [], dark);
  const R = wallFace([9.4, -9.8], [0.4, -9.8]);
  flat(out, 'rib', R, 0, R.length, FOOT, y, 0, zincDark);
  quad4(out, 'roof', [0.4, y, 12.8], [10.1, y, 12.8], [10.1, y, -9.8], [0.4, y, -9.8], roofGray);
  if (L.simple) return;
  const N = wallFace(NORTH[0].e, NORTH[0].w);
  const at = N.length * 0.52;
  fbox(out, 'panel', N, at - 0.2, at + 4.4, 3.1, 3.35, 0, 0.9, louver, { bottom: true });
  for (const u of [at - 0.2, at + 4.2]) fbox(out, 'panel', N, u, u + 0.2, 0.02, 3.1, 0, 0.9, louver, { bottom: false });
  if (L.relief) for (const u of [at + 1.1, at + 2.1, at + 3.1]) flat(out, 'panel', N, u - 0.04, u + 0.04, 0.05, 3.1, 0.2, side);
}

/** Two-storey east wing: a long box open to the Midway and to the garden, over a glazed ground floor. */
function wing(out, L) {
  const [y0, y1] = [3, 11.8];
  const nw = [1.9, 16.4];
  const ne = [-30.5, 16.6];
  const mid = [-29.6, 2.5];
  const se = [-29.8, -20.3];
  const sw = [1.9, -20.3];
  for (const [a, b] of [
    [nw, sw],
    [se, mid],
    [mid, ne],
  ])
    sideWall(out, L, a, b, y0, y1, true);
  const glassN = { panes: 19, rows: [0.62], glass: ['5a7f8b', '668c97', '4d6f7b'].map((c) => rgb(c)) };
  framedFront(out, L, wallFace(ne, nw), y0, y1, glassN);
  framedFront(out, L, wallFace(sw, se), y0, y1, { ...glassN, panes: 20, rows: [0.6], glass: north });
  const up = (p, y) => [p[0], y, p[1]];
  quad4(out, 'roof', up(nw, y1), up(sw, y1), up(se, y1), up(mid, y1), roofGray);
  tri(out, 'roof', up(nw, y1), up(mid, y1), up(ne, y1), roofGray);
  quad4(out, 'panel', up(mid, y0), up(se, y0), up(sw, y0), up(nw, y0), soffit);
  tri(out, 'panel', up(ne, y0), up(mid, y0), up(nw, y0), soffit);
  // ground floor stands back under the box
  const [a, b, c, d] = [
    [0.4, 13],
    [0.4, -16.5],
    [-27.5, -16.5],
    [-27.5, 13],
  ];
  for (const [p, q, n] of [
    [a, b, 10],
    [b, c, 14],
    [c, d, 10],
    [d, a, 14],
  ]) {
    const F = wallFace(p, q);
    flat(out, 'concrete', F, 0, F.length, FOOT, 0.35, 0, base);
    if (L.simple) flat(out, 'glass', F, 0, F.length, 0.35, y0, 0, dark[0]);
    else glazing(out, L, F, 0, F.length, 0.35, y0, 0, n, [], dark);
  }
}

function forum(out, name) {
  const L = levels[name];
  NORTH.forEach((h, i) => half(out, L, h, i, true));
  SOUTH.forEach((h, i) => half(out, L, h, i, false));
  top(out, L);
  link(out, L);
  wing(out, L);
}

export const buildSkyline = (out) => forum(out, 'skyline');
export const buildDistrict = (out) => forum(out, 'district');
export const buildStreet = (out) => forum(out, 'street');
export const buildCloseup = (out) => forum(out, 'closeup');
