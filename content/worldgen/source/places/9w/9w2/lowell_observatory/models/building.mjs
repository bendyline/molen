/**
 * Lowell Observatory on Mars Hill, Flagstaff, Arizona: the Slipher Building of 1916 with its domed rotunda library,
 * and 90 m south-east of it, on the crest of the hill, the white wooden dome of the 24-inch Clark telescope of 1896.
 *
 * Frame (footprint.json): the origin lies between the two buildings; +X looks east along the Slipher Building and +Z
 * south, where its rotunda and the telescope's slot face. Plans, heights and openings follow the measured drawings of
 * the Historic American Buildings Survey (1994), colours the photographs. y = 0 is the forecourt before the rotunda;
 * the ground falls to y = -2.4 behind the building and rises to y = 3.8 at the Clark dome, whose floor lies 3.25 m
 * above the library's, so both stand on deep foundations. Four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { beam, beamPath } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  extrude,
  facade,
  fan,
  fbox,
  lathe,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'stone_sandstone_raw', roughness: 0.95 },
  roof: { slot: 'roof', graph: 'shingle_asphalt', roughness: 0.92 },
  metal: { slot: 'roof', graph: 'metal_painted', roughness: 0.5 },
  trim: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.82 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.45 },
};

const STONE = rgb('957f73'),
  STONE2 = rgb('887368'),
  LINTEL = rgb('a79d92'),
  CONCRETE = rgb('b3a999'),
  STEP = rgb('aaa196');
const SHINGLE = rgb('a7aca6'),
  RIDGE = rgb('979d97'),
  DOME = rgb('dfe2e2'),
  LAP = rgb('cfd4d5'),
  WHITE = rgb('e9e8e3'),
  WHITE2 = rgb('dddcd6'),
  RIB = rgb('d3d4d0');
const GREEN = rgb('3f6555'),
  SIDING = rgb('75665a'),
  WOOD = rgb('745647'),
  IRON = rgb('38332f'),
  GLASS = rgb('36424a'),
  DARK = rgb('2e2c2a');
const FRAME = GREEN,
  TRIM = WHITE;
const OVER = ['trim', 'glass'];

const FLOOR = 0.9, // first floor of the Slipher Building
  FOOT = -3.2;
const CX = -21.1, // middle of the Slipher Building and its rotunda
  CZ = -20.4,
  RZ = -11.02; // middle of the rotunda
const HW = 19.28,
  HD = 5.6,
  EAVE = FLOOR + 6.07,
  PITCH = 3.51 / 6.9,
  RIDGE_Y = EAVE + 3.51;
const PORCH = [-19.28, -15.75, -5.6, -0.33]; // open porch cut from the north-west corner
const DR = 6.89, // radius of the library's dome
  SPRING = FLOOR + 4.67;
const KX = 41.6, // middle of the Clark dome
  KZ = 47.7,
  KY = 4.15; // its floor
/** A flat patch on a wall, `d` proud of it. */
function flat(out, slot, F, u0, u1, y0, y1, d, color) {
  quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);
}

/** A window: a pane from afar, a frame with a middle rail nearby, bars and a sill up close. */
function sash(out, F, u, y, w, h, detail, { frame = FRAME, glass = GLASS, slot = 'trim', nx = 2, ny = 1, edge = 0.14, sill = true, bar = 0.05 } = {}) {
  const a = u - w / 2,
    b = u + w / 2,
    Y = y + h;
  if (detail < 2) return flat(out, 'glass', F, a, b, y, Y, 0.12, glass);
  if (detail === 2) {
    flat(out, slot, F, a - edge, b + edge, y - edge, Y + edge, 0.06, frame);
    return flat(out, 'glass', F, a, b, y, Y, 0.12, glass);
  }
  flat(out, 'glass', F, a, b, y, Y, 0.05, glass);
  fbox(out, slot, F, a - edge, a, y, Y, 0, 0.13, frame);
  fbox(out, slot, F, b, b + edge, y, Y, 0, 0.13, frame);
  fbox(out, slot, F, a - edge, b + edge, Y, Y + edge, 0, 0.15, frame, { bottom: true });
  fbox(out, slot, F, a - edge - (sill ? 0.05 : 0), b + edge + (sill ? 0.05 : 0), y - edge, y, 0, sill ? 0.2 : 0.13, frame, { bottom: true });
  for (let i = 1; i < nx; i++) flat(out, slot, F, a + (w * i) / nx - bar / 2, a + (w * i) / nx + bar / 2, y, Y, 0.1, frame);
  for (let i = 1; i <= ny; i++) flat(out, slot, F, a, b, y + (h * i) / (ny + 1) - bar / 2, y + (h * i) / (ny + 1) + bar / 2, 0.11, frame);
}

/** A hipped roof over an eaves rectangle; an end in `gables` stays upright (its triangle in `endSlot`). */
function hip(out, slot, [x0, x1, z0, z1], y0, y1, color, { gables = [false, false], endSlot = slot, endColor = color, setback } = {}) {
  const alongX = x1 - x0 >= z1 - z0;
  const w = alongX ? z1 - z0 : x1 - x0,
    l = alongX ? x1 - x0 : z1 - z0,
    s = Math.min(setback ?? w / 2, l / 2 - 0.01);
  const at = (u, v, y) => (alongX ? [x0 + u, y, z0 + v] : [x0 + v, y, z0 + u]);
  const put = (sl, c, ...p) => {
    const q = alongX ? p.slice().reverse() : p;
    if (q.length === 3) tri(out, sl, ...q, c);
    else quad4(out, sl, ...q, c);
  };
  const a = gables[0] ? 0 : s,
    b = l - (gables[1] ? 0 : s);
  put(slot, color, at(0, w, y0), at(a, w / 2, y1), at(b, w / 2, y1), at(l, w, y0));
  put(slot, color, at(l, 0, y0), at(b, w / 2, y1), at(a, w / 2, y1), at(0, 0, y0));
  put(gables[0] ? endSlot : slot, gables[0] ? endColor : color, at(0, 0, y0), at(a, w / 2, y1), at(0, w, y0));
  put(gables[1] ? endSlot : slot, gables[1] ? endColor : color, at(l, w, y0), at(b, w / 2, y1), at(l, 0, y0));
}

/** A solid gabled block on facade F: u0..u1 wide, from d = d0 back to d1 (d1 < d0), eaves y1, ridge y2. */
function gabled(out, F, u0, u1, y0, y1, y2, d0, d1, { wall, wallColor, roof, roofColor, trim, trimColor, over = 0.3, thick = 0.18 }) {
  const m = (u0 + u1) / 2,
    half = (u1 - u0) / 2;
  flat(out, wall, F, u0, u1, y0, y1, d0, wallColor);
  tri(out, wall, F.P(u0, y1, d0), F.P(u1, y1, d0), F.P(m, y2, d0), wallColor);
  quad4(out, wall, F.P(u1, y0, d0), F.P(u1, y0, d1), F.P(u1, y1, d1), F.P(u1, y1, d0), wallColor);
  quad4(out, wall, F.P(u0, y0, d1), F.P(u0, y0, d0), F.P(u0, y1, d0), F.P(u0, y1, d1), wallColor);
  const k = (y2 - y1) / half,
    e = half + over,
    f = d0 + over;
  for (const s of [-1, 1]) {
    const lo = (d) => F.P(m + s * e, y1 - over * k + thick, d),
      hi = (d) => F.P(m, y2 + thick, d),
      loB = (d) => F.P(m + s * e, y1 - over * k, d),
      hiB = (d) => F.P(m, y2, d);
    const put = (sl, c, ...p) => quad4(out, sl, ...(s > 0 ? p : p.reverse()), c);
    put(roof, roofColor, lo(f), lo(d1), hi(d1), hi(f));
    put(trim, trimColor, loB(f), lo(f), hi(f), hiB(f));
    put(trim, trimColor, loB(d1), lo(d1), lo(f), loB(f));
    put(trim, trimColor, hiB(f), hiB(d1), loB(d1), loB(f));
  }
}

/** A round column with a square plinth and capital block. */
function column(out, slot, [x, z], y0, y1, r, detail, color, { cap = r * 0.55, base = r * 0.6, sides = [4, 5, 8, 14][detail], taper = 0.86 } = {}) {
  if (detail < 2) return lathe(out, slot, [x, z], [[y0, r, r], [y1, r * taper, r * taper]], sides, color, { capTop: false, rotation: Math.PI / sides });
  const p = r * 1.32;
  abox(out, slot, [x - p, y0, z - p], [x + p, y0 + base, z + p], color, { bottom: false });
  lathe(out, slot, [x, z], detail === 3 ? [[y0 + base, r * 1.18, r * 1.18], [y0 + base * 1.5, r * 1.18, r * 1.18], [y0 + base * 1.8, r, r], [y1 - cap * 1.7, r * taper, r * taper], [y1 - cap * 1.5, r * 1.02, r * 1.02], [y1 - cap, r * 1.2, r * 1.2]] : [[y0 + base, r, r], [y1 - cap, r * taper, r * taper]], sides, color, { capTop: false });
  abox(out, slot, [x - p, y1 - cap, z - p], [x + p, y1, z + p], color);
}

/** A balustrade along F between u0 and u1: a low strip from afar, rails and balusters nearby. */
function balusters(out, slot, F, u0, u1, y, h, d, detail, color, { gap = 0.42, post = 0.28, posts = true } = {}) {
  const t = 0.12;
  if (detail < 2) return fbox(out, slot, F, u0, u1, y, y + h, d - t, d + t, color);
  fbox(out, slot, F, u0, u1, y + h - 0.16, y + h, d - t, d + t, color, { bottom: true });
  fbox(out, slot, F, u0, u1, y, y + 0.14, d - t, d + t, color, { bottom: true });
  if (posts) for (const u of [u0 + post / 2, u1 - post / 2]) fbox(out, slot, F, u - post / 2, u + post / 2, y - 0.02, y + h + 0.1, d - post / 2, d + post / 2, color);
  const n = Math.max(1, Math.round((u1 - u0) / (detail === 3 ? gap : gap * 1.8))),
    w = detail === 3 ? 0.06 : 0.09;
  for (let i = 0; i < n; i++) {
    const u = u0 + ((u1 - u0) * (i + 0.5)) / n;
    if (detail === 3) {
      flat(out, slot, F, u - w, u + w, y + 0.13, y + h - 0.15, d + 0.04, color);
      quad4(out, slot, F.P(u + w, y + 0.13, d - 0.04), F.P(u - w, y + 0.13, d - 0.04), F.P(u - w, y + h - 0.15, d - 0.04), F.P(u + w, y + h - 0.15, d - 0.04), color);
      quad4(out, slot, F.P(u + w, y + 0.13, d + 0.04), F.P(u + w, y + 0.13, d - 0.04), F.P(u + w, y + h - 0.15, d - 0.04), F.P(u + w, y + h - 0.15, d + 0.04), color);
      quad4(out, slot, F.P(u - w, y + 0.13, d - 0.04), F.P(u - w, y + 0.13, d + 0.04), F.P(u - w, y + h - 0.15, d + 0.04), F.P(u - w, y + h - 0.15, d - 0.04), color);
    } else flat(out, slot, F, u - w, u + w, y + 0.13, y + h - 0.15, d, color);
  }
}

/** Solid steps falling outward from y1 at d0 to y0 over `run`. */
function steps(out, slot, F, u0, u1, y0, y1, d0, run, detail, color, { rise = 0.16, foot = -1.2, back = 0.3 } = {}) {
  const real = Math.max(2, Math.round((y1 - y0) / rise));
  const n = detail === 3 ? real : detail === 2 ? Math.max(2, Math.round(real / 2)) : detail === 1 ? Math.min(3, real) : 1;
  for (let i = 0; i < n; i++) {
    const y = y1 - ((y1 - y0) * i) / n - (n === 1 ? (y1 - y0) / 2 : 0);
    fbox(out, slot, F, u0, u1, foot, y, i ? d0 + (run * i) / n - 0.02 : d0 - back, d0 + (run * (i + 1)) / n, color);
  }
}

/** An upright disc or part of one on facade F: a prism from d0 out to d1, `from`..`to` in turns counterclockwise from +u. */
function disc(out, slot, F, u, y, r, d0, d1, n, color, { ry = r, from = 0, to = 1 } = {}) {
  const pts = [],
    whole = to - from > 0.999;
  for (let i = 0; i < n + (whole ? 0 : 1); i++) {
    const a = (from + ((to - from) * i) / n) * Math.PI * 2;
    pts.push([u + r * Math.cos(a), y + ry * Math.sin(a)]);
  }
  fan(out, slot, pts.map(([a, b]) => F.P(a, b, d1)), color);
  fan(out, slot, pts.map(([a, b]) => F.P(a, b, d0)).reverse(), color);
  for (let i = 0; i < pts.length; i++) {
    const [p, q] = [pts[i], pts[(i + 1) % pts.length]];
    quad4(out, slot, F.P(...p, d0), F.P(...q, d0), F.P(...q, d1), F.P(...p, d1), color);
  }
}

/** A small gable leaning on a wall. */
function gablet(out, F, u, w, y0, y1, d0, d1, color = TRIM, slot = 'trim') {
  const a = [F.P(u - w / 2, y0, d1), F.P(u + w / 2, y0, d1), F.P(u, y1, d1)],
    b = [F.P(u - w / 2, y0, d0), F.P(u + w / 2, y0, d0), F.P(u, y1, d0)];
  tri(out, slot, ...a, color);
  quad4(out, slot, a[1], b[1], b[2], a[2], color);
  quad4(out, slot, b[0], a[0], a[2], b[2], color);
  quad4(out, slot, b[0], b[1], a[1], a[0], color);
}

/** A facade centred on [x, z] that looks along the normal. */
const face = (x, z, nx, nz) => facade([x, z], [nz, -nx]);

const turn = (deg) => [Math.sin((deg * Math.PI) / 180), Math.cos((deg * Math.PI) / 180)];
/** A point round the rotunda, `deg` counted from the south towards the east. */
const round = (r, deg) => { const [s, c] = turn(deg); return [CX + r * s, RZ + r * c]; };
/** A facade across the rotunda's radius at `deg`; d is counted from its middle. */
const radial = (deg) => face(CX, RZ, ...turn(deg));
/** Part of a ring between two angles as a convex block whose back lies on a chord. */
function sector(out, slot, r, back, from, to, n, y0, y1, color, cap = color) {
  const ring = [];
  for (let i = 0; i <= n; i++) ring.push(round(r, from + ((to - from) * i) / n));
  ring.push(round(back, to), round(back, from));
  extrude(out, slot, ring, y0, y1, color, { topSlot: 'trim', topColor: cap });
}
/** A window of the main house: green sash between a pale lintel and sill. */
function light(out, F, u, y, w, h, detail, nx, ny = 1) {
  sash(out, F, u, y, w, h, detail, { nx, ny, edge: 0.09, sill: false, bar: 0.05 });
  if (detail < 2) return;
  fbox(out, 'trim', F, u - w / 2 - 0.28, u + w / 2 + 0.28, y + h + 0.09, y + h + 0.33, 0, 0.1, LINTEL, { bottom: true });
  fbox(out, 'trim', F, u - w / 2 - 0.2, u + w / 2 + 0.2, y - 0.27, y - 0.09, 0, 0.16, LINTEL, { bottom: true });
}
function leaf(out, F, u, y, w, h, detail, color) {
  if (detail < 2) return flat(out, 'trim', F, u - w / 2, u + w / 2, y, y + h, 0.1, color);
  fbox(out, 'trim', F, u - w / 2 - 0.1, u + w / 2 + 0.1, y, y + h + 0.1, 0, 0.07, GREEN);
  flat(out, 'trim', F, u - w / 2, u + w / 2, y, y + h, 0.12, color);
  if (detail === 3) for (const s of [-1, 1]) flat(out, 'glass', F, u + s * w * 0.22 - w * 0.15, u + s * w * 0.22 + w * 0.15, y + h * 0.55, y + h * 0.92, 0.17, GLASS);
}
function house(out, detail) {
  const [W, E, N, S] = [CX - HW, CX + HW, CZ - HD, CZ + HD];
  const [px, pz] = [CX + PORCH[1], CZ + PORCH[3]];
  if (detail < 2) abox(out, 'wall', [W, FOOT, N], [E, EAVE - 0.05, S], STONE, { bottom: false });
  else {
    abox(out, 'wall', [px, FOOT, N], [E, EAVE - 0.05, S], STONE, { bottom: false });
    abox(out, 'wall', [W, FOOT, pz], [px + 0.2, EAVE - 0.05, S], STONE, { bottom: false });
    abox(out, 'wall', [W, FOOT, N], [px + 0.2, FLOOR - 0.05, pz + 0.2], STONE, { bottom: false });
    for (const [a, b] of [[[W, N], [W + 0.45, pz + 0.1]], [[W + 0.3, N], [px + 0.1, N + 0.45]]]) abox(out, 'wall', [a[0], FLOOR - 0.2, a[1]], [b[0], FLOOR + 0.7, b[1]], STONE, { bottom: false });
    column(out, 'trim', [W + 0.32, N + 0.32], FLOOR + 0.7, FLOOR + 3.25, 0.2, detail, CONCRETE);
    abox(out, 'trim', [W + 0.02, FLOOR + 3.2, N + 0.02], [px + 0.1, EAVE - 0.05, pz + 0.1], SIDING);
  }
  // the eaves and the hipped roof, its hood towards the rotunda, the hipped lights on its ends
  const [ex, ez] = [HW + 1.37, 6.9];
  abox(out, 'trim', [CX - ex, EAVE - 0.2, CZ - ez], [CX + ex, EAVE, CZ + ez], GREEN);
  hip(out, 'roof', [CX - ex, CX + ex, CZ - ez, CZ + ez], EAVE, RIDGE_Y, SHINGLE);
  if (detail > 0) {
    const t = 5.25,
      y = RIDGE_Y - t * PITCH,
      a = [CX, RIDGE_Y, CZ],
      b = [CX, RIDGE_Y, CZ + t],
      l = [CX - t, y, CZ + t],
      r = [CX + t, y, CZ + t];
    tri(out, 'roof', a, b, r, SHINGLE);
    tri(out, 'roof', a, l, b, SHINGLE);
    tri(out, 'roof', l, r, b, SHINGLE);
  }
  for (const s of [-1, 1]) {
    const x = (v) => CX + s * v,
      box = (a, b) => [Math.min(x(a), x(b)), Math.max(x(a), x(b))];
    if (detail > 0) {
      const [a, b] = box(15, 19.15);
      abox(out, 'trim', [a, EAVE + 0.4, CZ - 1.65], [b, EAVE + 1.9, CZ + 1.65], SIDING, { bottom: false });
      const F = face(x(19.15), CZ, s, 0);
      for (const u of [-0.68, 0.68]) sash(out, F, u, EAVE + 0.98, 0.55, 0.65, detail, { edge: 0.08, sill: false, ny: 0 });
      if (detail > 1) flat(out, 'trim', F, -0.32, 0.32, EAVE + 0.95, EAVE + 1.65, 0.07, IRON);
    }
    const [a, b] = box(12.4, 19.6);
    if (detail > 1) abox(out, 'trim', [a, EAVE + 1.72, CZ - 2.1], [b, EAVE + 1.88, CZ + 2.1], GREEN);
    hip(out, 'roof', [a, b, CZ - 2.1, CZ + 2.1], EAVE + (detail ? 1.88 : 0.9), EAVE + 3.1, SHINGLE, { gables: [s > 0, s < 0] });
  }
  if (detail > 1) for (const s of [-1, 1]) beam(out, 'roof', [CX + s * 0.2, RIDGE_Y, CZ], [CX + s * (ex - 6.95), RIDGE_Y, CZ], 0.3, 0.12, RIDGE);
  // north gable
  const Fn = face(CX, N, 0, -1),
    Fs = face(CX, S, 0, 1),
    Fe = face(E, CZ, 1, 0),
    Fw = face(W, CZ, -1, 0),
    q = (v) => FLOOR + v;
  gabled(out, Fn, -3, 3, detail > 1 ? EAVE - 0.6 : EAVE - 0.1, EAVE + 2.17, RIDGE_Y - 0.12, 0.12, -5.5, { wall: 'trim', wallColor: SIDING, roof: 'roof', roofColor: SHINGLE, trim: 'trim', trimColor: GREEN, over: 0.72, thick: 0.14 });
  if (detail > 1) for (const [u, y] of [[-1.35, 1.75], [0, 2.1], [1.35, 1.75]]) sash(out, { ...Fn, P: (a, b, d) => Fn.P(a, b, d + 0.12) }, u, EAVE + y - 0.3, 0.55, 0.85, detail, { edge: 0.08, sill: false });
  // chimneys and the solar laboratory's box
  if (detail > 0) {
    const stack = (x, z, w, d, top) => {
      abox(out, 'wall', [CX + x - w / 2, EAVE + 0.2, CZ + z - d / 2], [CX + x + w / 2, FLOOR + top, CZ + z + d / 2], STONE2, { bottom: false });
      if (detail > 1) abox(out, 'trim', [CX + x - w / 2 + 0.18, FLOOR + top - 0.1, CZ + z - d / 2 + 0.18], [CX + x + w / 2 - 0.18, FLOOR + top + 0.12, CZ + z + d / 2 - 0.18], IRON);
    };
    stack(6, -5.1, 1.05, 0.85, 10.75);
    stack(4.1, 3.1, 1.5, 0.95, 10.8);
    stack(-15.5, 0, 0.85, 0.85, 10.1);
    abox(out, 'trim', [CX + 14.6, EAVE + 1, CZ - 2.4], [CX + 16.8, FLOOR + 9.85, CZ + 0.1], WHITE, { bottom: false });
    if (detail > 1) for (const [x, z, h] of [[-14.2, -0.7, 0.6], [11.7, 0.6, 0.7]]) lathe(out, 'metal', [CX + x, CZ + z], [[RIDGE_Y - 0.6, 0.12, 0.12], [RIDGE_Y + h - 0.3, 0.12, 0.12], [RIDGE_Y + h - 0.2, 0.24, 0.24], [RIDGE_Y + h, 0.1, 0.1]], 8, LAP);
  }
  // south front
  for (const [u, w, nx] of [[-16.2, 2.5, 6], [-11.96, 0.75, 2], [-8.9, 1.7, 4], [9.6, 1.7, 4], [12.5, 0.75, 2], [16.2, 2.5, 6]]) light(out, Fs, u, q(4.35), w, 1.2, detail, nx);
  for (const [u, w] of [[-16.2, 2.2], [-8.85, 1.6], [9.5, 1.6], [16.2, 2.2]]) light(out, Fs, u, q(0.7), w, 1.8, detail, w > 2 ? 3 : 2);
  leaf(out, Fs, -11.85, q(0), 1, 2.1, detail, WOOD);
  leaf(out, Fs, 12.3, q(0), 0.95, 2, detail, WOOD);
  // north front
  for (const [u, w, nx] of [[-13.3, 1.7, 4], [-8.15, 1.7, 4], [-4.2, 1.7, 4], [-2, 1.15, 3], [2.1, 1.15, 3], [4.7, 1.8, 4], [9.7, 1.7, 4], [13.25, 1.5, 4]]) light(out, Fn, u, q(4.3), w, 1.2, detail, nx);
  light(out, Fn, 0.05, q(4.4), 1.95, 1.5, detail, 1, 0);
  for (const [u, w, nx] of [[-13.3, 1.6, 1], [-8.15, 1.55, 1], [-4.2, 1.6, 1], [0.35, 3.2, 3], [4.7, 1.9, 1], [9.7, 1.6, 1], [13.25, 1.5, 1]]) light(out, Fn, u, q(0.65), w, 1.8, detail, nx);
  leaf(out, Fn, -2.3, q(0), 0.85, 1.95, detail, WOOD);
  if (detail > 1) for (const [u, w] of [[-12.9, 1.2], [-9.3, 1.3], [0.1, 3.1], [5.7, 1.2], [8.9, 1.2]]) light(out, Fn, u, q(-1.55), w, 0.95, detail, w > 2 ? 4 : 2, 0);
  // east end with its closed-in porch, west end with its open one
  if (detail > 0) {
    fbox(out, 'trim', Fn, -HW - 0.06, -15.85, q(0.35), EAVE - 0.21, -0.2, 0.06, SIDING);
    fbox(out, 'trim', Fe, 0.35, HD + 0.06, q(0.35), EAVE - 0.21, -0.2, 0.06, SIDING);
  }
  const on = (F) => ({ ...F, P: (a, b, d) => F.P(a, b, d + 0.06) });
  for (const [F, u] of [[on(Fn), -17.6], [on(Fe), 2.95]]) {
    sash(out, F, u, q(4.55), 1.7, 1.25, detail, { edge: 0.1, sill: false, nx: 2 });
    sash(out, F, u, q(0.65), 1.6, 1.95, detail, { edge: 0.1, sill: false, nx: 4 });
  }
  light(out, Fe, -2.7, q(4.35), 1.9, 1.2, detail, 4);
  light(out, Fe, -2.7, q(0.7), 1.65, 1.75, detail, 1);
  light(out, Fw, 2.65, q(4.35), 1.7, 1.2, detail, 4);
  light(out, Fw, 2.65, q(0.7), 1.6, 1.75, detail, 2);
  if (detail > 1) {
    light(out, Fe, -3, q(-1.45), 1.15, 0.95, detail, 2, 0);
    leaf(out, Fe, -1.05, q(-1.75), 0.9, 1.35, detail, WOOD);
    light(out, Fe, 2.9, q(-1.45), 1.1, 0.95, detail, 1, 0);
    for (const u of [8.75, 14.4]) light(out, Fs, u, q(-1.2), 1.15, 0.72, detail, 2, 0);
    // the glazed upper porch, and the wall and door behind the open one
    sash(out, Fw, -3, q(4.55), 4.4, 1.35, detail, { edge: 0.09, sill: false, nx: 7, ny: 0 });
    sash(out, Fn, 17.5, q(4.55), 2.9, 1.35, detail, { edge: 0.09, sill: false, nx: 4, ny: 0 });
    const back = face(px, CZ, -1, 0);
    leaf(out, back, -1.1, q(0), 0.9, 2.05, detail, WOOD);
    sash(out, back, -3.2, q(0.75), 1.5, 1.8, detail, { edge: 0.1, sill: false, nx: 1 });
  } else {
    flat(out, 'glass', Fw, -5.1, -0.8, q(0.75), q(3.1), 0.1, DARK);
    flat(out, 'glass', Fw, -5.2, -0.8, q(4.55), q(5.9), 0.1, GLASS);
    flat(out, 'glass', Fn, 16.1, 19, q(0.75), q(3.1), 0.1, DARK);
    flat(out, 'glass', Fn, 16.1, 19, q(4.55), q(5.9), 0.1, GLASS);
  }
  // west door's small gabled porch, east door's landing
  if (detail > 0) {
    fbox(out, 'wall', Fs, -13.35, -10.35, FOOT, FLOOR - 0.04, -0.1, 1.35, STONE);
    steps(out, 'trim', Fs, -12.6, -11.1, 0, FLOOR - 0.06, 1.35, 1, detail, STEP, { foot: -1.6 });
    for (const u of [-13.3, -10.4]) {
      fbox(out, 'wall', Fs, u - 0.35, u + 0.35, -1.6, FLOOR - 0.12, 1.75, 2.45, STONE);
      const [x, z] = [CX + u, S + 2.1];
      column(out, 'trim', [x, z], FLOOR - 0.12, q(2.3), 0.16, detail, CONCRETE);
    }
    fbox(out, 'trim', Fs, -13.75, -9.95, q(2.28), q(2.46), -0.1, 2.7, GREEN, { bottom: true });
    gablet(out, Fs, -11.85, 4.2, q(2.44), q(3.2), -0.05, 2.85, SHINGLE, 'roof');
    if (detail > 1) gablet(out, Fs, -11.85, 3.5, q(2.5), q(3.02), 2.7, 2.93, SIDING, 'trim');
    fbox(out, 'wall', Fs, 9.45, 13.5, FOOT, FLOOR - 0.04, -0.1, 1.25, STONE);
    steps(out, 'trim', Fs, 9.45, 10.8, 0, FLOOR - 0.06, 1.25, 1.1, detail, STEP, { foot: -1.6 });
    if (detail > 1) {
      balusters(out, 'trim', Fs, 10.85, 13.45, FLOOR, 0.85, 1.12, detail, WHITE, { gap: 0.24, post: 0.12 });
      for (const [a, b] of [[-13.3, -12.65], [-11.05, -10.4]]) balusters(out, 'trim', Fs, a, b, FLOOR, 0.8, 1.22, detail, WHITE, { gap: 0.2, post: 0.1 });
    }
    // roof of the cellar behind the building
    abox(out, 'wall', [CX + 2.3, FOOT, N - 10.7], [CX + 7.8, q(-1.15), N + 0.2], STONE, { bottom: false });
    abox(out, 'trim', [CX + 2.15, q(-1.2), N - 10.85], [CX + 7.95, q(-1), N + 0.05], WHITE2);
    if (detail > 1) {
      for (const x of [3.6, 6.6]) abox(out, 'trim', [CX + x - 0.45, q(-1.1), N - 8.5], [CX + x + 0.45, q(-0.8), N - 7.2], LAP, { bottom: false });
      steps(out, 'trim', face(CX + 2.85, N, -1, 0), 0.15, 1.05, q(-1), FLOOR - 0.06, 0, 1.6, detail, STEP, { foot: q(-1.05), back: 0.9 });
    }
  }
}
function library(out, detail) {
  const n = [10, 18, 36, 60][detail];
  const seen = [33, 68.5, 102.5];
  // the stone drum: a flat face at each window
  const at = [-130, ...seen.slice().reverse().flatMap((a) => [-a - 8.6, -a + 8.6]), -17, 17, ...seen.flatMap((a) => [a - 8.6, a + 8.6]), 130];
  if (detail < 1) lathe(out, 'wall', [CX, RZ], [[-1.4, 6.5, 6.5], [FLOOR + 4.3, 6.5, 6.5]], n, STONE, { capTop: false });
  else extrude(out, 'wall', at.map((a) => round(6.5, a)), FOOT + 0.5, FLOOR + 4.3, STONE, { top: false });
  // cornice and dome
  const cy = FLOOR + 4.24,
    m = detail < 2 ? n : detail === 2 ? 36 : 60;
  lathe(out, 'trim', [CX, RZ], detail > 1 ? [[cy, 6.3, 6.3], [cy, 7.45, 7.45], [cy + 0.12, 7.45, 7.45], [cy + 0.16, 7.84, 7.84], [cy + 0.36, 7.84, 7.84], [cy + 0.44, 6.8, 6.8]] : [[cy, 6.3, 6.3], [cy, 7.84, 7.84], [cy + 0.36, 7.84, 7.84], [cy + 0.44, 6.8, 6.8]], m, WHITE, { capTop: false });
  const bands = [4, 6, 10, 15][detail],
    layers = [];
  const rim = (y) => Math.sqrt(Math.max(0, DR * DR - (y - SPRING) * (y - SPRING)));
  if (detail === 3) {
    // courses of sheet metal, each lapping over the one below
    layers.push([SPRING - 0.1, DR, DR]);
    for (let i = 1; i <= bands; i++) {
      const y = SPRING + DR * Math.sin((i / bands) * 1.46);
      layers.push([y, rim(y), rim(y)]);
      if (i < bands) layers.push([y + 0.01, rim(y) + 0.045, rim(y) + 0.045]);
    }
  } else {
    layers.push([SPRING - 0.1, DR, DR]);
    for (let i = 1; i <= bands; i++) { const y = SPRING + DR * Math.sin((i / bands) * 1.46); layers.push([y, rim(y), rim(y)]); }
  }
  lathe(out, 'metal', [CX, RZ], layers, m, DOME);
  if (detail > 1) lathe(out, 'metal', [CX, RZ], [[SPRING + DR - 0.12, 0.62, 0.62], [SPRING + DR + 0.1, 0.58, 0.58]], 16, LAP);
  // tall windows between the columns
  for (const a of seen.flatMap((v) => [v, -v])) {
    const F = { ...radial(a) },
      G = { ...F, P: (u, y, d) => F.P(u, y, d + 6.5 * Math.cos((8.6 * Math.PI) / 180)) };
    if (detail < 2) flat(out, 'glass', G, -0.84, 0.84, FLOOR + 0.55, FLOOR + 3.6, 0.12, GLASS);
    else {
      light(out, G, 0, FLOOR + 0.6, 1.62, 1.6, detail, 4, 2);
      light(out, G, 0, FLOOR + 2.45, 1.62, 1.15, detail, 4, 1);
    }
  }
  if (detail > 0)
    for (const a of [18, 51.6, 85.4, 119.8].flatMap((v) => [v, -v])) {
      const F = radial(a),
        [x, z] = round(6.92, a);
      fbox(out, 'wall', F, -0.56, 0.56, FOOT + 0.6, FLOOR - 0.12, 6.2, 7.5, STONE);
      if (detail < 2) { lathe(out, 'trim', [x, z], [[FLOOR - 0.12, 0.36, 0.36], [cy, 0.31, 0.31]], 5, CONCRETE, { capTop: false }); continue; }
      fbox(out, 'trim', F, -0.44, 0.44, FLOOR - 0.13, FLOOR + 0.14, 6.4, 7.36, CONCRETE);
      lathe(out, 'trim', [x, z], [[FLOOR + 0.13, 0.35, 0.35], [cy - 0.42, 0.3, 0.3], [cy - 0.4, 0.35, 0.35], [cy - 0.2, 0.37, 0.37]], detail === 3 ? 16 : 9, CONCRETE, { capTop: false });
      fbox(out, 'trim', F, -0.42, 0.42, cy - 0.22, cy + 0.02, 6.45, 7.34, CONCRETE, { bottom: true });
    }
  // the entrance: stone piers, wide wooden doors, the flat hood and the lights above it
  const F = radial(0);
  if (detail < 1) {
    flat(out, 'trim', F, -1.3, 1.3, FLOOR, FLOOR + 2.65, 6.75, WOOD);
    fbox(out, 'trim', F, -3.2, 3.2, FLOOR + 2.65, FLOOR + 2.95, 5, 9.1, WHITE, { bottom: true });
    sector(out, 'wall', 10.6, 5, -30, 30, 3, -1.2, FLOOR - 0.3, STEP);
    return;
  }
  fbox(out, 'wall', F, -1.9, 1.9, FOOT + 0.6, cy + 0.02, 5.6, 7.1, STONE);
  if (detail > 1) for (const s of [-1, 1]) fbox(out, 'wall', F, s * 1.65 - 0.27, s * 1.65 + 0.27, FLOOR - 0.1, FLOOR + 2.7, 7, 7.45, STONE);
  const D = { ...F, P: (u, y, d) => F.P(u, y, d + 7.1) };
  flat(out, 'trim', D, -1.36, 1.36, FLOOR, FLOOR + 2.66, 0.07, WOOD);
  sash(out, D, 0, FLOOR + 3.08, 2.75, 1.02, detail, { edge: 0.1, sill: false, nx: 8, ny: 1 });
  fbox(out, 'trim', F, -3.2, 3.2, FLOOR + 2.65, FLOOR + 2.82, 7, 9.05, WHITE2, { bottom: true });
  fbox(out, 'trim', F, -3.35, 3.35, FLOOR + 2.8, FLOOR + 2.96, 7, 9.2, WHITE, { bottom: true });
  if (detail > 1) {
    flat(out, 'trim', D, -0.04, 0.04, FLOOR, FLOOR + 2.6, 0.12, IRON);
    for (const s of [-1, 1]) {
      for (const y of [0.4, 1.3, 2.2]) flat(out, 'trim', D, s * 0.8 - 0.45, s * 0.8 + 0.45, FLOOR + y, FLOOR + y + 0.09, 0.12, IRON);
      const [x, z] = [CX + s * 2.44, RZ + 7.95];
      column(out, 'trim', [x, z], FLOOR, FLOOR + 2.66, 0.21, detail, CONCRETE, { base: 0.18 });
    }
  }
  // terrace, steps and the white railing
  const k = detail === 3 ? 10 : detail === 2 ? 6 : 3;
  sector(out, 'wall', 9.86, 5.6, -28.5, 28.5, k, FOOT + 0.8, FLOOR, STONE, STEP);
  for (const s of [-1, 1]) sector(out, 'wall', 8.05, 5.9, s < 0 ? -44 : 28, s < 0 ? -28 : 44, Math.max(2, k / 3), FOOT + 0.8, FLOOR - 0.005, STONE, STEP);
  const count = detail === 3 ? 5 : detail === 2 ? 3 : 1;
  for (let i = 1; i <= count; i++) sector(out, 'trim', 9.86 + (1.75 * i) / count, 6, -23.5, 23.5, k, -1.5, FLOOR - (detail === 1 ? 0.45 : (0.9 * i) / (count + 0.6)), STEP);
  if (detail < 2) return;
  for (const s of [-1, 1]) {
    const path = [round(6.85, 43), round(7.93, 43), round(7.93, 35.6), round(7.93, 28), round(9.72, 28), round(9.72, 20.5), round(9.72, 13)];
    for (let i = 0; i + 1 < path.length; i++) {
      const [a, b] = s > 0 ? [path[i + 1], path[i]] : [path[i], path[i + 1]].map(([x, z]) => [2 * CX - x, z]);
      const R = wallFace(a, b);
      balusters(out, 'trim', R, 0, R.length, FLOOR, 0.92, 0, detail, WHITE, { gap: 0.23, post: 0.12 });
    }
  }
}
/** A bar of the steelwork beside the telescope's slot. */
const bar = (out, a, b, t = 0.09) => beam(out, 'trim', a, b, t, t, WHITE2);
function clark(out, detail) {
  const n = [10, 18, 36, 56][detail],
    C = [KX, KZ],
    y = (v) => KY + v;
  lathe(out, 'wall', C, [[-1.2, 6.66, 6.66], [y(-0.12), 6.62, 6.62], [y(-0.1), 6.4, 6.4]], n, STONE, { capTop: false });
  const base = detail > 1 ? [[y(-0.14), 6.5, 6.5], [y(3.32), 6.5, 6.5], [y(3.36), 6.58, 6.58], [y(3.78), 6.58, 6.58], [y(3.82), 6.64, 6.64], [y(4.05), 6.64, 6.64]] : [[y(-0.14), 6.5, 6.5], [y(4.05), 6.5, 6.5]];
  lathe(out, 'trim', C, base, n, WHITE, { capTop: false });
  // the turning drum in sheet metal, its skirt and the shallow cone on top
  const wall = [[4.6, 6.42], [6.4, 6.3], [8.2, 6.1], [9.72, 5.86]];
  lathe(out, 'metal', C, [[y(4), 6.3, 6.3], [y(3.96), 6.9, 6.9], [y(4.06), 6.92, 6.92], ...(detail ? wall : [wall[0], wall[3]]).map(([h, r]) => [y(h), r, r]), [y(9.74), 5.98, 5.98], [y(9.9), 5.98, 5.98], [y(10.98), 0.4, 0.4]], n, WHITE);
  const south = face(KX, KZ, 0, 1);
  if (detail === 3)
    for (let i = 0; i < 40; i++) {
      const a = ((i + 0.5) / 40) * 360,
        [s, c] = turn(a);
      if (c > 0 && Math.abs(s * 6.4) < 1.6) continue;
      const F = face(KX, KZ, s, c);
      for (let j = 0; j + 1 < wall.length; j++) {
        const [[h0, r0], [h1, r1]] = [wall[j], wall[j + 1]];
        const P = (u, h, r, d) => F.P(u, y(h), r + d);
        quad4(out, 'metal', P(-0.035, h0, r0, 0.06), P(0.035, h0, r0, 0.06), P(0.035, h1, r1, 0.06), P(-0.035, h1, r1, 0.06), RIB);
        quad4(out, 'metal', P(0.035, h0, r0, 0.06), P(0.035, h0, r0, -0.05), P(0.035, h1, r1, -0.05), P(0.035, h1, r1, 0.06), RIB);
        quad4(out, 'metal', P(-0.035, h0, r0, -0.05), P(-0.035, h0, r0, 0.06), P(-0.035, h1, r1, 0.06), P(-0.035, h1, r1, -0.05), RIB);
      }
    }
  // the shutters over the slot: up the drum and across the roof
  const w = 1.3,
    side = [[[5.9, 4.25], [6.95, 4.25], [6.42, 10.15], [5.4, 9.6]], [[5.4, 9.6], [6.42, 10.15], [-0.85, 12.05], [-0.85, 10.7]]];
  for (const poly of side) {
    const p = (u) => poly.map(([d, h]) => south.P(u, y(h), d));
    const [a, b] = [p(-w), p(w)];
    fan(out, 'metal', b.slice().reverse(), WHITE2);
    fan(out, 'metal', a, WHITE2);
  }
  const q = (u, [d, h], e = 0) => south.P(u, y(h) + e, d);
  const [foot, brow, crest, tail, sole] = [[6.95, 4.25], [6.42, 10.15], [-0.85, 12.05], [-0.85, 10.7], [5.9, 4.25]];
  const lift = detail > 1 ? 0.16 : 0;
  for (const [a, b, e, f] of [[-w, 0, 0, lift], [0, w, lift, 0]]) {
    const near = (u, [d, h], k) => south.P(u, y(h) + k * 0.4, d + k);
    quad4(out, 'metal', near(a, foot, e), near(b, foot, f), near(b, brow, f), near(a, brow, e), WHITE);
    quad4(out, 'metal', near(a, brow, e), near(b, brow, f), q(b, crest, f), q(a, crest, e), WHITE);
    quad4(out, 'metal', q(b, tail), q(a, tail), q(a, crest, e), q(b, crest, f), WHITE2);
  }
  quad4(out, 'metal', q(-w, sole), q(w, sole), q(w, foot), q(-w, foot), WHITE2);
  if (detail > 1) flat(out, 'trim', { ...south, P: (u, h, d) => south.P(u, h, d + 6.95 + 0.2 - (0.53 * (h - y(4.25))) / 5.9) }, -0.03, 0.03, y(4.4), y(10), 0.03, IRON);
  if (detail === 3) {
    // steelwork that carries the open shutters, a ladder and the roof's guard rail
    for (const s of [-1, 1]) {
      for (const h of [5.4, 9.3]) {
        bar(out, south.P(s * 1.25, y(h), 6.35), south.P(s * 3.1, y(h), 6.5));
        bar(out, south.P(s * 1.25, y(h + 0.75), 6.3), south.P(s * 3.1, y(h), 6.5), 0.07);
      }
      bar(out, south.P(s * 3.1, y(5.4), 6.5), south.P(s * 3.1, y(9.9), 6.5));
      bar(out, south.P(s * 1.25, y(11.2), 2), south.P(s * 3.3, y(10.3), 2.2), 0.07);
      bar(out, south.P(s * 3.3, y(9.9), 2.2), south.P(s * 3.3, y(12), 2.2), 0.07);
      bar(out, south.P(s * 3.3, y(12), 2.2), south.P(s * 1.2, y(11.35), 2), 0.07);
    }
    const from = 24,
      span = 312,
      parts = 26;
    const ring = Array.from({ length: parts + 1 }, (_, i) => { const [s, c] = turn(from + (span * i) / parts); return [KX + 5.72 * s, KZ + 5.72 * c]; });
    ring.forEach(([x, z], i) => { if (i % 2 === 0) bar(out, [x, y(9.8), z], [x, y(10.72), z], 0.06); });
    for (const h of [10.3, 10.72]) beamPath(out, 'trim', ring.map(([x, z]) => [x, y(h), z]), 0.06, 0.06, WHITE2);
  }
  // the old door on the south under its curved hood
  const B = (s, c) => { const F = face(KX, KZ, s, c); return { ...F, P: (u, h, d) => F.P(u, h, d + 6.47) }; };
  const S = B(0, 1);
  if (detail < 2) flat(out, 'trim', S, -0.5, 0.5, y(0), y(2.1), 0.12, RIB);
  else {
    fbox(out, 'trim', S, -0.62, 0.62, y(-0.1), y(2.25), -0.1, 0.1, WHITE2);
    flat(out, 'trim', S, -0.48, 0.48, y(0), y(2.08), 0.15, RIB);
    for (const s of [-1, 1]) flat(out, 'glass', S, s * 0.23 - 0.17, s * 0.23 + 0.17, y(1.1), y(1.9), 0.2, GLASS);
    for (const s of [-1, 1]) beam(out, 'trim', S.P(s * 0.85, y(1.75), 0.02), S.P(s * 0.85, y(2.35), 0.8), 0.09, 0.09, WHITE2);
    disc(out, 'trim', S, 0, y(2.32), 1.12, -0.1, 0.95, detail === 3 ? 10 : 6, WHITE, { ry: 0.42, from: 0, to: 0.5 });
    fbox(out, 'trim', S, -1.24, 1.24, y(2.24), y(2.36), -0.1, 1, WHITE, { bottom: true });
    fbox(out, 'wall', S, -1.1, 1.1, -1.2, y(-0.08), -0.1, 1.4, STONE);
    steps(out, 'trim', S, -0.9, 0.9, y(-0.8), y(-0.1), 1.4, 0.95, detail, STEP, { foot: -1.2 });
  }
  if (detail > 0) sash(out, B(...turn(-26)), 0, y(0.65), 0.62, 0.95, detail, { frame: WHITE2, edge: 0.09, sill: false });
  // the visitors' porch on the north side
  const N = B(...turn(197));
  if (detail < 1) {
    fbox(out, 'trim', N, -2.2, 2.2, y(2.6), y(3.3), -0.6, 3.2, WHITE, { bottom: true });
    return;
  }
  fbox(out, 'wall', N, -2.1, 2.1, -1.2, y(-0.02), -0.6, 2.75, STONE);
  steps(out, 'trim', N, -0.85, 0.85, y(-1.35), y(-0.04), 2.75, 1.55, detail, STEP, { foot: -1.2 });
  fbox(out, 'trim', N, -2.35, 2.35, y(2.42), y(2.68), -0.6, 2.95, WHITE, { bottom: true });
  gablet(out, N, 0, 5.5, y(2.62), y(3.8), -0.55, 3.2, SHINGLE, 'roof');
  gablet(out, N, 0, 4.7, y(2.66), y(3.68), 3, 3.27, WHITE, 'trim');
  for (const [u, d] of [[-1.95, 2.55], [1.95, 2.55], [-1.95, 0.4], [1.95, 0.4]]) if (detail > 1 || d > 1) fbox(out, 'trim', N, u - 0.1, u + 0.1, y(-0.05), y(2.45), d - 0.1, d + 0.1, WHITE);
  flat(out, 'trim', N, -0.5, 0.5, y(0), y(2.1), 0.12, RIB);
  if (detail < 2) return;
  for (const s of [-1, 1]) {
    flat(out, 'glass', N, s * 0.2 - 0.13, s * 0.2 + 0.13, y(1), y(1.9), 0.17, GLASS);
    balusters(out, 'trim', N, s > 0 ? 0.9 : -1.88, s > 0 ? 1.88 : -0.9, y(0), 0.95, 2.62, detail, WHITE, { gap: 0.2, post: 0.12 });
    const [x, z] = [N.P(s * 1.98, 0, 0.45), N.P(s * 1.98, 0, 2.5)].map(([a, , b]) => [a, b]);
    const R = s > 0 ? wallFace(z, x) : wallFace(x, z);
    balusters(out, 'trim', R, 0, R.length, y(0), 0.95, 0, detail, WHITE, { gap: 0.2, posts: false });
    bar(out, N.P(s * 0.92, y(0.95), 2.65), N.P(s * 0.92, y(-0.3), 4.25), 0.08);
    bar(out, N.P(s * 0.92, y(-1.4), 4.2), N.P(s * 0.92, y(-0.28), 4.2), 0.08);
  }
}
function build(out, detail) {
  house(out, detail);
  library(out, detail);
  clark(out, detail);
}

export const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};

const LAYERS = { over: OVER };
export const buildSkyline = layered(outward(raw.skyline, { maxTriangles: 1000 }), LAYERS);
export const buildDistrict = layered(outward(raw.district, { maxTriangles: 4000 }), LAYERS);
export const buildStreet = layered(outward(raw.street, { maxTriangles: 16000 }), LAYERS);
export const buildCloseup = layered(outward(raw.closeup, { maxTriangles: 64000 }), LAYERS);
