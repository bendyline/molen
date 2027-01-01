/**
 * The Stanley Hotel, Estes Park, Colorado (opened 1909): a white Georgian Revival hotel of clapboard on a
 * sandstone base, with red roofs full of dormers, a columned veranda between two long wings, and an octagonal
 * cupola with a gilded dome over the middle.
 *
 * Frame (footprint.json): the origin is the list coordinate in the main block, +Z looks south over the
 * forecourt and +X is east. The plan is the mapped one; roofs and dormers are placed from the NAIP orthophoto
 * and heights are scaled from the photographs in reference-observations.json. y = 0 is the forecourt; the hill rises behind
 * the house. One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  extrude,
  facade,
  fan,
  fbox,
  lathe,
  pointedArch,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  siding: { slot: 'wall', graph: 'wood_painted_lap', roughness: 0.85 },
  trim: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.75 },
  roof: { slot: 'roof', graph: 'shingle_asphalt', roughness: 0.9 },
  stone: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.95 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.3 },
};

const WHITE = rgb('e9e8e1'),
  FRAME = rgb('efeee7'),
  SHADE = rgb('d9d8d3');
const RED = rgb('8e4a3d'),
  WALLRED = rgb('7a352c'),
  CARPET = rgb('84403a');
const FLATROOF = rgb('6a5f55'),
  STONE = rgb('8c7862'),
  GRANITE = rgb('a99a8a');
const GLASS = rgb('4a545c'),
  DARK = rgb('3a4148'),
  GOLD = rgb('c8a552'),
  POLE = rgb('c9c6bd');
const OVER = ['trim', 'glass'];

const DEEP = -3;
const F1 = 1.7, // veranda floor
  F2 = 6, // its roof
  EAVE = 11.75, // soffit
  TOP = 12.3; // top of the cornice
const OUT = 0.95;
const WEST = [-28.3, -14.2],
  EAST = [15.4, 28.9],
  SOUTH = 14.9;
const MID = 0.6; // axis of the veranda
const FRONT = 6.3,
  BACK = -5;
const PLUS_Z = [1, 0],
  MINUS_Z = [-1, 0],
  PLUS_X = [0, -1],
  MINUS_X = [0, 1];

const LOW = { y: 7, h: 1.6 },
  HIGH = { y: 9.75, h: 1.45 };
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

/** The curve of an opening's head from left to right as [du, dy] above its springing line. */
function headOf(half, head, rise, n) {
  if (head === 'flat') return [[-half, 0], [half, 0]];
  if (head === 'pointed') return pointedArch(half, rise, Math.max(1, Math.round(n / 2)));
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const a = Math.PI - (i / n) * Math.PI;
    pts.push([half * Math.cos(a), (rise ?? half) * Math.sin(a)]);
  }
  pts[0] = [-half, 0];
  pts[n] = [half, 0];
  return pts;
}

/** An arched opening: pane, surround, and bars; `h` is the whole height with its head. */
function arched(out, F, u, y, w, h, detail, { head = 'round', rise, frame = FRAME, glass = GLASS, slot = 'trim', edge = 0.2, proud = 0.16, bars = 2, fanBars = 0, pane = 'glass', sill = true } = {}) {
  const half = w / 2,
    r = rise ?? half,
    n = [3, 4, 8, 12][detail],
    s = y + h - r;
  const pts = headOf(half, head, r, n).map(([a, b]) => [u + a, s + b]);
  const ring = [[u - half, y], [u + half, y], ...pts.slice().reverse()].filter((p, i, all) => { const q = all[(i || all.length) - 1]; return Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]) > 1e-6; });
  fan(out, pane, ring.map(([a, b]) => F.P(a, b, detail < 2 ? 0.12 : 0.05)), glass);
  if (detail < 2 || edge <= 0) return;
  const k = (half + edge) / half,
    q = (r + edge) / r;
  const wide = pts.map(([a, b]) => [u + (a - u) * k, s + (b - s) * q]);
  const inn = [[u - half, y], ...pts, [u + half, y]],
    outer = [[u - half - edge, y], ...wide, [u + half + edge, y]];
  for (let i = 0; i + 1 < inn.length; i++) {
    const [a, b, c, e] = [outer[i], inn[i], inn[i + 1], outer[i + 1]];
    if (Math.hypot(b[0] - c[0], b[1] - c[1]) < 1e-6) continue;
    quad4(out, slot, F.P(...a, proud), F.P(...b, proud), F.P(...c, proud), F.P(...e, proud), frame);
    if (detail === 3) {
      quad4(out, slot, F.P(...e, 0), F.P(...a, 0), F.P(...a, proud), F.P(...e, proud), frame);
      quad4(out, slot, F.P(...b, 0), F.P(...c, 0), F.P(...c, proud), F.P(...b, proud), frame);
    }
  }
  if (sill) fbox(out, slot, F, u - half - edge, u + half + edge, y - edge * 0.8, y, 0, proud + 0.05, frame, { bottom: true });
  const t = detail === 3 ? 0.05 : 0.08;
  for (let i = 1; i <= bars; i++) {
    const a = u - half + (w * i) / (bars + 1);
    flat(out, slot, F, a - t, a + t, y, s, 0.1, frame);
  }
  if (bars > 0 && head !== 'flat') flat(out, slot, F, u - half, u + half, s - t, s + t, 0.11, frame);
  if (detail === 3)
    for (let i = 1; i <= fanBars; i++) {
      const a = Math.PI - (i / (fanBars + 1)) * Math.PI,
        [c, e] = [Math.cos(a), Math.sin(a)],
        [p, m] = [e * 0.035, c * 0.035];
      const at = (z, side) => F.P(u + c * half * z + side * p, s + e * r * z - side * m, 0.1);
      quad4(out, slot, at(0.2, 1), at(0.97, 1), at(0.97, -1), at(0.2, -1), frame);
    }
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

/** Small blocks under a cornice. */
function modillions(out, slot, F, u0, u1, y0, y1, d0, d1, step, detail, color, width = 0.24) {
  if (detail < 2) return;
  const n = Math.max(1, Math.round((u1 - u0) / (detail === 3 ? step : step * 2)));
  const w = detail === 3 ? width / 2 : width * 0.8;
  for (let i = 0; i <= n; i++) {
    const u = u0 + ((u1 - u0) * i) / n;
    fbox(out, slot, F, u - w, u + w, y0, y1, d0, d1, color, { bottom: true });
  }
}

/** A row of upper windows. Kinds: 1 single, 2 pair, 3 triple, 0 oval, h small under a hood. */
function row(out, F, { y, h }, list, detail) {
  for (const [u, kind] of list) {
    if (kind === 0) {
      if (detail > 0) oval(out, F, u, y + h / 2 + 0.05, detail);
      continue;
    }
    const w = kind === 1 ? 1.15 : kind === 2 ? 2.1 : kind === 3 ? 2.9 : 0.95;
    sash(out, F, u, y, w, h, detail, { nx: kind === 1 || kind === 'h' ? 2 : kind * 2 });
    if (detail > 1 && kind > 1) for (let i = 1; i < kind; i++) flat(out, 'trim', F, u - w / 2 + (w * i) / kind - 0.09, u - w / 2 + (w * i) / kind + 0.09, y, y + h, 0.15, FRAME);
    if (kind === 'h' && detail > 1) hood(out, F, u, y + h + 0.16, 1.5, 0.5, detail);
  }
}

function hood(out, F, u, y, w, h, detail) {
  const d = 0.24;
  tri(out, 'trim', F.P(u - w / 2, y, d), F.P(u + w / 2, y, d), F.P(u, y + h, d), FRAME);
  if (detail < 3) return;
  quad4(out, 'trim', F.P(u + w / 2, y, d), F.P(u + w / 2, y, 0), F.P(u, y + h, 0), F.P(u, y + h, d), FRAME);
  quad4(out, 'trim', F.P(u - w / 2, y, 0), F.P(u - w / 2, y, d), F.P(u, y + h, d), F.P(u, y + h, 0), FRAME);
  quad4(out, 'trim', F.P(u - w / 2, y, 0), F.P(u + w / 2, y, 0), F.P(u + w / 2, y, d), F.P(u - w / 2, y, d), SHADE);
}

function oval(out, F, u, y, detail) {
  const n = detail === 3 ? 14 : 8;
  const at = (i, k, d) => F.P(u + 0.42 * k * Math.cos((i * 2 * Math.PI) / n), y + 0.62 * k * Math.sin((i * 2 * Math.PI) / n), d);
  if (detail > 1) fan(out, 'trim', Array.from({ length: n }, (_, i) => at(i, 1.35, 0.08)), FRAME);
  fan(out, 'glass', Array.from({ length: n }, (_, i) => at(i, 1, 0.14)), GLASS);
}

/** Eaves along a wall: soffit, cornice and its blocks. */
function eaves(out, F, a, b, detail, [l, r] = [1, 1]) {
  if (detail === 0) return;
  fbox(out, 'trim', F, a - l * OUT, b + r * OUT, EAVE + 0.12, TOP, -0.2, OUT, FRAME, { bottom: true });
  if (detail < 2) return;
  fbox(out, 'trim', F, a - l * 0.12, b + r * 0.12, EAVE - 0.35, EAVE + 0.14, 0, 0.12, FRAME, { bottom: true });
  modillions(out, 'trim', F, a + 0.4, b - 0.4, EAVE - 0.08, EAVE + 0.14, 0.1, OUT - 0.12, 0.95, detail, SHADE, 0.22);
}

/** A dormer: red box, white pediment and its window. */
function dormer(out, F, u, d0, y, detail, { w = 2, palladian = false, y1 = y + 1.75, deep = 4.4 } = {}) {
  if (detail === 0) return;
  const o = { wall: 'roof', wallColor: WALLRED, roof: 'roof', roofColor: RED, trim: detail > 1 ? 'trim' : 'roof', trimColor: detail > 1 ? FRAME : RED, over: 0.32 };
  gabled(out, F, u - w / 2, u + w / 2, y - 0.6, y1, y1 + w * 0.32, d0, d0 - deep, o);
  if (detail === 1) return flat(out, 'trim', F, u - w * 0.36, u + w * 0.36, y + 0.35, y1 - 0.1, d0 + 0.12, SHADE);
  if (palladian) {
    arched(out, F, u, y + 0.3, 1, 1.6, detail, { edge: 0.14, bars: 1, fanBars: 1 });
    for (const s of [-1, 1]) sash(out, F, u + s * 0.88, y + 0.3, 0.4, 0.95, detail, { nx: 1, edge: 0.1, sill: false });
    return;
  }
  fbox(out, 'trim', F, u - w / 2 - 0.1, u + w / 2 + 0.1, y1 - 0.2, y1 + 0.02, 0.1 + d0 - 0.1, d0 + 0.25, FRAME, { bottom: true });
  const G = { P: (a, b, d = 0) => F.P(a, b, d + d0) };
  sash(out, G, u, y + 0.35, w * 0.7, 1.1, detail, { nx: 6 });
}

/** A solid wall mass with its stone base. */
function mass(out, [x0, x1], [z0, z1], top, detail, base = F1 - 0.2) {
  abox(out, 'siding', [x0, base - 0.05, z0], [x1, top, z1], WHITE, { bottom: false });
  abox(out, 'stone', [x0 - 0.05, DEEP, z0 - 0.05], [x1 + 0.05, base, z1 + 0.05], STONE, { bottom: false });
  if (detail > 1) for (const [a, b] of [[x0, z0], [x1, z0], [x0, z1], [x1, z1]]) abox(out, 'trim', [a - 0.09, base, b - 0.09], [a + 0.09, top - 0.02, b + 0.09], FRAME, { bottom: false });
}

function wingFront(out, [x0, x1], detail) {
  const c = (x0 + x1) / 2,
    F = facade([c, SOUTH], PLUS_Z);
  for (const s of [-1, 0, 1]) {
    arched(out, F, s * 4.35, 2.7, s ? 2.5 : 2.4, 2.15, detail, { rise: 1.05, bars: 0, fanBars: 5, glass: DARK });
    if (detail > 1) sash(out, F, s * 4.35, 0.35, 1.05, 0.95, detail, { sill: false });
  }
  row(out, F, HIGH, [[-4.35, 1], [0, 1], [4.35, 1]], detail);
  row(out, F, LOW, [[-4.35, 1], [4.35, 1]], detail);
  // The balcony on scrolled brackets, with its triple window under a broken pediment.
  row(out, F, { y: 6.35, h: 2.1 }, [[0, 3]], detail);
  if (detail === 0) return;
  fbox(out, 'trim', F, -2.35, 2.35, 5.65, 6.05, 0, 1.35, FRAME, { bottom: true });
  balusters(out, 'trim', F, -2.35, 2.35, 6.05, 0.95, 1.22, detail, FRAME);
  if (detail < 2) return;
  for (const s of [-1, 1]) {
    fbox(out, 'trim', F, s * 1.7 - 0.16, s * 1.7 + 0.16, 5, 5.7, 0, 0.85, FRAME, { bottom: true });
    fbox(out, 'trim', F, Math.min(s * 2.15, s * 2.35), Math.max(s * 2.15, s * 2.35), 6, 7, 0, 1.2, FRAME);
  }
  hood(out, F, 0, 8.6, 3.2, 0.75, detail);
}

function wings(out, detail) {
  mass(out, WEST, [-18.5, SOUTH], TOP - 0.05, detail);
  mass(out, EAST, [-42.2, SOUTH], TOP - 0.05, detail);
  const roofY = 16.1;
  hip(out, 'roof', [WEST[0] - OUT, WEST[1] + OUT, -18.5 - OUT, SOUTH + OUT], TOP - 0.02, roofY, RED);
  hip(out, 'roof', [EAST[0] - OUT, EAST[1] + OUT, -42.2 - OUT, SOUTH + OUT], TOP - 0.02, roofY, RED, { gables: [true, false], endSlot: 'siding', endColor: WHITE });
  if (detail === 0) for (const [[a, b], z] of [[WEST, -18.5], [EAST, -42.2]]) abox(out, 'trim', [a - OUT, EAVE, z - OUT], [b + OUT, TOP, SOUTH + OUT], FRAME);

  for (const [w, z0] of [[WEST, -18.5], [EAST, -42.2]]) {
    const c = (w[0] + w[1]) / 2,
      half = (w[1] - w[0]) / 2;
    wingFront(out, w, detail);
    eaves(out, facade([c, SOUTH], PLUS_Z), -half, half, detail);
    const N = facade([c, z0], MINUS_Z);
    eaves(out, N, -half, half, detail);
    row(out, N, HIGH, [[-4.2, 1], [0, 2], [4.2, 1]], detail);
    row(out, N, LOW, [[-4.2, 1], [0, 1], [4.2, 1]], detail);
    // Front dormer with the Palladian window.
    dormer(out, facade([c, SOUTH - 0.7], PLUS_Z), 0, 0, 12.6, detail, { w: 2.7, palladian: true, y1: 14.5, deep: 6 });
  }
  // Outer long sides: windows, ovals and pairs in turn.
  const E = facade([EAST[1], 0], PLUS_X),
    W = facade([WEST[0], 0], MINUS_X);
  eaves(out, E, -SOUTH, 42.2, detail, [0, 0]);
  eaves(out, W, -18.5, SOUTH, detail, [0, 0]);
  const run = (a, b) => {
    const list = [[a, 1]];
    for (let u = a + 3.1, i = 0; u < b - 1.6; u += 2.95, i++) list.push([u, i % 2 ? 2 : 0]);
    return list;
  };
  row(out, E, HIGH, run(-12.6, 41.6), detail);
  row(out, E, LOW, run(-12.6, 41.6).map(([u, k]) => [u, k === 0 ? 'h' : k]), detail);
  row(out, W, HIGH, run(-16.6, 14), detail);
  row(out, W, LOW, run(-16.6, 14).map(([u, k]) => [u, k === 0 ? 'h' : k]), detail);
  for (const u of [15, 20.5, 26, 31.5, 37]) arched(out, E, u, 3.3, 1.7, 1.9, detail, { rise: 0.8, bars: 1, fanBars: 3 });
  // Inner sides: the short returns to the forecourt, then the garden court behind.
  const EI = facade([EAST[0], 0], MINUS_X),
    WI = facade([WEST[1], 0], PLUS_X);
  for (const [F, s] of [[EI, 1], [WI, -1]]) {
    const at = (z) => z * s;
    eaves(out, F, Math.min(at(FRONT + OUT), at(SOUTH)), Math.max(at(FRONT + OUT), at(SOUTH)), detail, [0, 0]);
    row(out, F, HIGH, [[at(12.9), 1], [at(10.6), 1], [at(8), 0]], detail);
    row(out, F, LOW, [[at(12.9), 1], [at(10.4), 1]], detail);
    arched(out, F, at(12.6), 2.7, 1.5, 2.1, detail, { rise: 0.75, bars: 1, fanBars: 3 });
    const far = s > 0 ? -42.2 : -18.5;
    eaves(out, F, Math.min(at(far), at(BACK - OUT)), Math.max(at(far), at(BACK - OUT)), detail, [0, 0]);
    const n = s > 0 ? 9 : 3;
    const list = Array.from({ length: n }, (_, i) => [at(BACK - 3 - i * 3.9), i % 2 ? 2 : 1]);
    if (detail > 0) {
      row(out, F, HIGH, list, detail);
      row(out, F, LOW, list, detail);
    }
  }
  for (const z of [-39.2, -32.6, -26.2, -19.6, -11, -3.4, 2.4, 9]) dormer(out, facade([EAST[1] - 0.8, 0], PLUS_X), -z, 0, 12.6, detail);
  for (const z of [-36.9, -30.5, -24.4, -17.8, -10.2]) dormer(out, facade([EAST[0] + 0.8, 0], MINUS_X), z, 0, 12.6, detail, { w: 3 });
  for (const z of [-11.4, -4.6, 1.4, 8]) dormer(out, facade([WEST[0] + 0.8, 0], MINUS_X), z, 0, 12.6, detail, { w: 2.6 });
  dormer(out, facade([WEST[1] - 0.8, 0], PLUS_X), 12.6, 0, 12.6, detail);
  // Chimneys.
  if (detail > 0) for (const [x, z] of [[23.6, 6.2], [-20.4, -6], [25, -14]]) abox(out, 'roof', [x - 0.55, 14, z - 0.55], [x + 0.55, 17.6, z + 0.55], WALLRED, { bottom: false });
}

function middle(out, detail) {
  mass(out, [WEST[1] - 0.2, EAST[0] + 0.2], [BACK, FRONT], TOP - 0.05, detail);
  const S = facade([MID, FRONT], PLUS_Z),
    N = facade([MID, BACK], MINUS_Z);
  const x0 = WEST[1] - 6,
    x1 = EAST[0] + 6;
  // Its ridge runs into both wings.
  const yr = 15.2,
    zr = (FRONT + BACK) / 2;
  quad4(out, 'roof', [x0, TOP - 0.02, FRONT + OUT], [x1, TOP - 0.02, FRONT + OUT], [x1, yr, zr], [x0, yr, zr], RED);
  quad4(out, 'roof', [x1, TOP - 0.02, BACK - OUT], [x0, TOP - 0.02, BACK - OUT], [x0, yr, zr], [x1, yr, zr], RED);
  if (detail === 0) abox(out, 'trim', [WEST[1], EAVE, BACK - OUT], [EAST[0], TOP - 0.01, FRONT + OUT], FRAME);
  const l = WEST[1] - MID,
    r = EAST[0] - MID;
  eaves(out, S, l, -3.8, detail, [0, 0]);
  eaves(out, S, 3.8, r, detail, [0, 0]);
  eaves(out, N, -r, -l, detail, [0, 0]);
  // The centre bay under its pediment.
  const p = 0.7,
    C = facade([MID, FRONT + p], PLUS_Z);
  fbox(out, 'siding', S, -3.8, 3.8, F2 - 0.4, TOP - 0.1, -0.1, p, WHITE, { bottom: false });
  gabled(out, S, -3.8, 3.8, TOP - 0.4, TOP - 0.06, 14.2, p, -5.4, { wall: 'siding', wallColor: WHITE, roof: 'roof', roofColor: RED, trim: 'trim', trimColor: FRAME, over: 0.9, thick: 0.32 });
  row(out, S, HIGH, [[-11, 2], [-8.4, 0], [-5.8, 2], [5.8, 2], [8.4, 0], [11, 2]], detail);
  row(out, S, { y: 6.9, h: 1.55 }, [[-11, 2], [-8.4, 'h'], [-5.8, 2], [5.8, 2], [8.4, 'h'], [11, 2]], detail);
  row(out, C, HIGH, [[0, 3]], detail);
  row(out, C, { y: 6.4, h: 2 }, [[0, 3]], detail);
  if (detail > 1) {
    arched(out, C, 0, 12.35, 1.6, 0.8, detail, { rise: 0.8, bars: 0, fanBars: 3, edge: 0.14, sill: false });
    modillions(out, 'trim', C, -3.6, 3.6, TOP - 0.42, TOP - 0.18, 0, 0.5, 0.95, detail, SHADE, 0.22);
    fbox(out, 'trim', C, -3.85, 3.85, TOP - 0.2, TOP + 0.02, 0, 0.55, FRAME, { bottom: true });
  }
  for (const u of [-11, -6, 6, 11]) dormer(out, facade([MID, FRONT - 0.9], PLUS_Z), u, 0, 12.55, detail, { w: 2.3 });
  for (const u of [-6.4, -9.2, 6, 10.6]) dormer(out, facade([MID, BACK + 0.9], MINUS_Z), u, 0, 12.55, detail, { w: 2.1 });
  row(out, N, HIGH, [[-10.6, 2], [-6.4, 1], [6.4, 1], [10.6, 2]], detail);
  row(out, N, LOW, [[-10.6, 2], [-6.4, 1], [6.4, 1], [10.6, 2]], detail);
  // The lift tower behind the cupola.
  if (detail > 0) {
    const G = facade([MID, -1.6], PLUS_Z);
    gabled(out, G, 1.4, 4.4, 13.5, 16.6, 17.6, 1, -6, { wall: 'roof', wallColor: WALLRED, roof: 'roof', roofColor: RED, trim: 'trim', trimColor: FRAME, over: 0.35 });
    if (detail > 1) sash(out, facade([MID, -0.6], PLUS_Z), 2.9, 15.3, 1.1, 0.95, detail);
  }
  cupola(out, [MID - 0.4, zr + 0.2], detail);
}

function cupola(out, [x, z], detail) {
  const n = 8,
    turn = Math.PI / 8;
  const drum = (slot, r, y0, y1, c) => lathe(out, slot, [x, z], [[y0, r, r], [y1, r, r]], n, c, { rotation: turn });
  const tier = (r, y0, y1, lip) => {
    if (detail === 0) return lathe(out, 'trim', [x, z], [[y0, r, r], [y1, r + lip, r + lip], [y1 + 0.3, r, r]], n, SHADE, { rotation: turn });
    drum('trim', r * 0.72, y0, y1, detail < 2 ? SHADE : DARK);
    drum('trim', r, y0, y0 + 0.5, FRAME);
    drum('trim', r, y1 - 0.45, y1, FRAME);
    if (detail > 0) for (let i = 0; i < n; i++) {
      const a = turn + (i * Math.PI) / 4,
        q = r * 0.93;
      const t = r * 0.13;
      abox(out, 'trim', [x + q * Math.cos(a) - t, y0 + 0.45, z + q * Math.sin(a) - t], [x + q * Math.cos(a) + t, y1 - 0.4, z + q * Math.sin(a) + t], FRAME);
      if (detail < 2) continue;
      // Arched heads between the posts.
      const b0 = a,
        b1 = a + Math.PI / 4;
      const p = [x + r * 0.98 * Math.cos(b0), z + r * 0.98 * Math.sin(b0)],
        w = [x + r * 0.98 * Math.cos(b1), z + r * 0.98 * Math.sin(b1)];
      const F = facade(w, [p[0] - w[0], p[1] - w[1]]),
        L = Math.hypot(p[0] - w[0], p[1] - w[1]);
      for (const s of [0, 1]) {
        const e = (k) => (s ? L - k : k);
        const c = [F.P(e(0), y1 - 1, 0), F.P(e(0.16 * L), y1 - 1, 0), F.P(e(0.34 * L), y1 - 0.62, 0), F.P(e(0.5 * L), y1 - 0.43, 0), F.P(e(0), y1 - 0.43, 0)];
        fan(out, 'trim', s ? c.reverse() : c, FRAME);
      }
    }
    lathe(out, 'trim', [x, z], [[y1 - 0.02, r, r], [y1, r + lip, r + lip], [y1 + 0.18, r + lip + 0.05, r + lip + 0.05], [y1 + 0.34, r - 0.1, r - 0.1]], n, FRAME, { rotation: turn });
  };
  lathe(out, 'roof', [x, z], [[13.4, 2.05, 2.05], [15.9, 1.75, 1.75]], n, WALLRED, { rotation: turn });
  lathe(out, 'trim', [x, z], [[15.85, 1.75, 1.75], [15.9, 1.95, 1.95], [16.05, 1.95, 1.95]], n, FRAME, { rotation: turn });
  tier(1.68, 16, 18.2, 0.35);
  tier(1.2, 18.5, 20.5, 0.3);
  const dome = detail === 3 ? 6 : detail === 2 ? 4 : 2;
  lathe(out, 'trim', [x, z], Array.from({ length: dome + 1 }, (_, i) => {
    const a = (i / dome) * (Math.PI / 2);
    const r = i === dome ? 0.12 : 1.25 * Math.cos(a);
    return [20.8 + 1.15 * Math.sin(a), r, r];
  }), detail > 1 ? 16 : 8, GOLD, { rotation: turn });
  if (detail > 0) {
    lathe(out, 'trim', [x, z], [[21.9, 0.12, 0.12], [22.3, 0.2, 0.2], [22.55, 0.08, 0.08], [25.4, 0.06, 0.06]], detail === 3 ? 6 : 4, detail === 3 ? POLE : GOLD);
  }
}

/** The veranda between the wings with its paired columns and three stairs. */
function veranda(out, detail) {
  const z = 9.45,
    d = z - FRONT,
    F = facade([MID, z], PLUS_Z),
    l = WEST[1] - MID,
    r = EAST[0] - MID;
  abox(out, 'stone', [WEST[1] - 0.1, DEEP, FRONT - 0.1], [EAST[0] + 0.1, F1 - 0.18, z - 0.1], STONE, { bottom: false });
  abox(out, 'trim', [WEST[1] - 0.1, F1 - 0.2, FRONT - 0.1], [EAST[0] + 0.1, F1, z + 0.05], SHADE);
  abox(out, 'trim', [WEST[1] - 0.1, F2 - 0.85, FRONT - 0.1], [EAST[0] + 0.1, F2 - 0.12, z], FRAME);
  abox(out, 'trim', [WEST[1] - 0.1, F2 - 0.16, FRONT - 0.1], [EAST[0] + 0.1, F2, z + 0.3], FRAME);
  if (detail > 1) modillions(out, 'trim', F, l + 0.3, r - 0.3, F2 - 0.32, F2 - 0.14, 0, 0.22, 0.75, detail, FRAME, 0.18);
  const pairs = [-11, -6.95, -2.95, 2.95, 6.95, 11];
  for (const u of pairs) for (const s of detail === 0 ? [0] : [-1, 1]) column(out, 'trim', [MID + u + s * 0.37, z - 0.35], F1, F2 - 0.85, detail === 0 ? 0.4 : 0.25, detail, FRAME);
  if (detail > 0) for (const u of [l + 0.35, r - 0.35]) column(out, 'trim', [MID + u, z - 0.35], F1, F2 - 0.85, 0.25, detail, FRAME);
  // Balustrades: between the columns where there is no stair, and all along the roof.
  if (detail > 0) {
    for (const [a, b] of [[l + 0.6, -11.6], [-6.4, -3.5], [3.5, 6.4], [11.6, r - 0.6]]) balusters(out, 'trim', F, a, b, F1 + 0.12, 0.8, -0.35, detail, FRAME, { posts: false });
    const stops = [l + 0.1, -11, -6.95, -2.95, 2.95, 6.95, 11, r - 0.1];
    for (let i = 0; i + 1 < stops.length; i++) balusters(out, 'trim', F, stops[i] + 0.15, stops[i + 1] - 0.15, F2 + 0.03, 0.95, 0.05, detail, FRAME, { post: 0.34 });
  } else fbox(out, 'trim', F, l, r, F2, F2 + 0.9, -0.1, 0.1, FRAME);
  // Doors and windows at the back of the veranda.
  const S = facade([MID, FRONT], PLUS_Z);
  if (detail === 0) flat(out, 'glass', S, l + 1.5, r - 1.5, F1 + 0.6, F1 + 2.9, 0.15, DARK);
  else {
    for (const [u, w] of [[-12.9, 1.5], [-9, 2.5], [-4.9, 1.7], [4.9, 1.7], [9, 2.5], [12.9, 1.5]]) arched(out, S, u, F1 + 0.6, w, 2.35, detail, { rise: w > 2 ? 0.95 : 0.8, bars: w > 2 ? 0 : 1, fanBars: 3, glass: DARK });
    arched(out, S, 0, F1 + 0.02, 3.6, 3.1, detail, { rise: 0.8, bars: 3, fanBars: 5, glass: DARK, sill: false });
  }
  if (detail > 1) for (const u of [-12.9, -5, 4.2, 12.9]) sash(out, facade([MID, z - 0.1], PLUS_Z), u, 0.4, 1, 0.8, detail, { sill: false });
  // Sandstone steps in the middle, red-carpeted ones either side.
  steps(out, 'stone', F, -4.3, 4.3, 0, F1, 0, 3.6, detail, GRANITE);
  for (const u of [-9, 9]) steps(out, 'stone', F, u - 1.65, u + 1.65, 0, F1, 0, 2.6, detail, detail > 0 ? CARPET : GRANITE);
  if (detail > 1) for (const u of [-10.9, -7.1, 7.1, 10.9]) fbox(out, 'stone', F, u - 0.25, u + 0.25, DEEP, F1 - 0.2, -0.2, 1.4, STONE);
}

/** One-storey parts: sun room, kitchens, court infill, bowed east porch. */
function low(out, detail) {
  const y = 6.2;
  const flatPart = (x0, x1, z0, z1, top) => {
    mass(out, [x0, x1], [z0, z1], top - 0.25, detail, F1 - 0.2);
    abox(out, 'trim', [x0 - 0.12, top - 0.4, z0 - 0.12], [x1 + 0.12, top, z1 + 0.12], FRAME);
    quad4(out, 'roof', [x0 + 0.25, top + 0.06, z1 - 0.25], [x1 - 0.25, top + 0.06, z1 - 0.25], [x1 - 0.25, top + 0.06, z0 + 0.25], [x0 + 0.25, top + 0.06, z0 + 0.25], FLATROOF);
  };
  flatPart(-34.9, WEST[0] + 0.3, -9.6, 14.3, y);
  flatPart(-39.1, -13.4, -33.8, -9.4, y + 0.7);
  flatPart(-13.6, -1, -25.3, BACK + 0.3, y + 0.55);
  flatPart(-1.2, 15.6, -11.2, BACK + 0.3, y);
  const W = facade([-34.9, 0], MINUS_X),
    S = facade([-31.6, 14.3], PLUS_Z);
  if (detail > 0) for (let i = 0; i < 8; i++) arched(out, W, -7.6 + i * 2.85, 2.6, 1.7, 2.2, detail, { rise: 0.85, bars: 1, fanBars: 3 });
  if (detail > 0) for (const u of [-1.6, 1.6]) arched(out, S, u, 2.6, 1.7, 2.2, detail, { rise: 0.85, bars: 1, fanBars: 3 });
  if (detail > 0) {
    for (const u of [-30, -25, -20, -15]) sash(out, facade([-39.1, 0], MINUS_X), u, 4, 1.4, 1.3, detail);
    for (const u of [15.5, 20, 25, 30, 35]) sash(out, facade([0, -33.8], MINUS_Z), u, 4.2, 1.4, 1.3, detail);
    for (const u of [4, 8, 11.5]) sash(out, facade([0, -25.3], MINUS_Z), u, 4.2, 1.4, 1.3, detail);
    for (const u of [2, 6, 10]) sash(out, facade([0, -11.2], MINUS_Z), -u, 3.9, 1.5, 1.4, detail);
  }
  // The bowed porch over the east entrance.
  const n = [3, 5, 9, 12][detail],
    za = 12.6,
    zb = -8.4,
    sag = 2.7,
    x = EAST[1] - 0.2;
  const pt = (i) => {
    const t = i / n;
    return [x + sag * Math.pow(Math.sin(Math.PI * t), 0.6), za + (zb - za) * t];
  };
  const ring = Array.from({ length: n + 1 }, (_, i) => pt(i));
  ring[0] = [x, za];
  ring[n] = [x, zb];
  extrude(out, 'stone', ring, DEEP, F1 - 0.2, STONE);
  extrude(out, 'siding', ring, F1 - 0.25, F2 - 0.4, WHITE);
  const lip = ring.map(([a, b], i) => (i === 0 || i === n ? [a, b + (i ? -0.25 : 0.25)] : [a + 0.3, b]));
  extrude(out, 'trim', lip, F2 - 0.42, F2, FRAME, { bottom: true });
  for (let i = 0; i < n; i++) {
    const F = facade(lip[i], [lip[i + 1][0] - lip[i][0], lip[i + 1][1] - lip[i][1]]),
      L = Math.hypot(lip[i + 1][0] - lip[i][0], lip[i + 1][1] - lip[i][1]);
    if (detail > 0) balusters(out, 'trim', F, 0.02, L - 0.02, F2, 0.95, -0.2, detail, FRAME);
    const G = facade(ring[i], [ring[i + 1][0] - ring[i][0], ring[i + 1][1] - ring[i][1]]),
      K = Math.hypot(ring[i + 1][0] - ring[i][0], ring[i + 1][1] - ring[i][1]);
    if (K > 1.7 && detail > 0) arched(out, G, K / 2, 2.6, Math.min(1.5, K * 0.6), 2, detail, { rise: 0.6, bars: 1, fanBars: 3 });
  }
}

/**
 * The hedge maze of 2015 on the forecourt, and the white wall that holds its terrace: center lines traced on the USDA NAIP
 * aerial (0.6 m), metres east and north of 40.38258 N 105.51921 W. The hedges are about waist high and 0.85 m thick.
 */
const MAZE_OUTER = [
  [[-25, 15.2], [-5.3, 14], [-5.3, 10.3], [-1.5, 10.2], [-1.7, -2.5], [0.5, -5], [4.5, -5], [6.5, -2.5], [6.4, 10], [10.8, 10], [10.8, 13.4], [30, 12.6]],
  [[-23, 2.6], [-11.3, 2.4], [-10.6, -1], [-10, -5], [-7.8, -8.5]],
  [[29.5, 3.5], [26.5, 0.8], [15, 0.8], [15, -2.5], [13.5, -6.5], [10.5, -9]],
];
const MAZE_INNER = [
  [[-23, 12.8], [-19.4, 12.8]], [[-17.6, 13], [-17.6, 5], [-13, 5], [-13, 13], [-17.6, 13]], [[-15.3, 12.6], [-15.3, 8.6]],
  [[-11.6, 12.7], [-7.2, 12.3], [-7, 9.5], [-4, 9], [-3.8, 2.5], [-6, 2.3], [-6.2, 7], [-11.6, 7]], [[-11.5, 4.3], [-8.5, 4.3], [-8.3, -1.5]],
  [[-6.3, 0.5], [-4, 0.3], [-4, -3]], [[-8.8, -3.2], [-6, -6]], [[-23.5, 11], [-19.6, 5.4]], [[-23.2, 8], [-20.8, 4.8]], [[-21.5, 11.2], [-19.3, 8]],
  [[12.2, 11.2], [19, 10.8]], [[8.2, 2.5], [8.2, 7.5], [12, 8], [12, 9.8]], [[14, 9], [14, 6]], [[16, 9], [18.5, 9], [18.5, 5], [15.6, 5], [15.6, 7]],
  [[10.5, 5.5], [13, 5.5], [13, 3], [10.5, 2.5], [10.5, -3]], [[14.6, 2.8], [19, 2.8]], [[24, 10.5], [21.2, 10.5], [20.6, 8], [24, 6.5], [23.5, 3.6], [20.2, 3.2]],
  [[25.6, 10.8], [30, 10.8]], [[30, 8], [26, 8], [26, 5], [28, 5]], [[8, 0.5], [8, -3.5], [10, -6]],
];
const TERRACE_WALL = [
  [[-21.5, -0.5], [-13.5, -0.5], [-12.8, -4], [-11, -9]],
  [[12, -13], [16, -8.5], [17.2, -2], [30, -2.5], [30.5, 0.5], [33, 2.6], [41, 2.6]],
];
const HEDGE = [rgb('4d5a34'), rgb('556238'), rgb('465330')];
/** East and north of the traced point, in the model's frame (heading -0.045379, the anchor 33.34 m farther north). */
const HEADING = -0.045379;
const onSite = ([e, n]) => { const s = 33.34 - n; return [e * Math.cos(HEADING) - s * Math.sin(HEADING), e * Math.sin(HEADING) + s * Math.cos(HEADING)]; };
/** A wall of rectangular section along a center line, its corners overlapped by half its width. */
function hedge(out, slot, line, half, low, high, colorOf) {
  const pts = line.map(onSite);
  for (let i = 0; i + 1 < pts.length; i++) {
    const [a, b] = [pts[i], pts[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], w = [-d[1] * half, d[0] * half];
    const lift = (i % 2) * 0.02; // one run's top never lies in the plane of the next
    const at = (p, along, side, y) => [p[0] + d[0] * along + w[0] * side, y, p[1] + d[1] * along + w[1] * side];
    const box = [at(a, -half, -1, 0), at(b, half, -1, 0), at(b, half, 1, 0), at(a, -half, 1, 0)], c = colorOf(i), up = ([x, , z]) => [x, high + lift, z], down = ([x, , z]) => [x, low, z];
    quad4(out, slot, up(box[3]), up(box[2]), up(box[1]), up(box[0]), c);
    for (let k = 0; k < 4; k++) { const [p, q] = [box[k], box[(k + 1) % 4]]; quad4(out, slot, down(q), down(p), up(p), up(q), c); }
  }
}
function maze(out, detail) {
  if (!detail) return;
  for (const line of MAZE_OUTER) hedge(out, 'trim', line, 0.45, -0.5, 1.3, (i) => HEDGE[i % 3]);
  if (detail > 1) for (const [n, line] of MAZE_INNER.entries()) hedge(out, 'trim', line, 0.42, -0.5, 1.2, (i) => HEDGE[(i + n) % 3]);
  for (const line of TERRACE_WALL) hedge(out, 'trim', line, 0.22, DEEP, 0.75, () => FRAME);
}

function build(out, detail) {
  maze(out, detail);
  wings(out, detail);
  middle(out, detail);
  veranda(out, detail);
  low(out, detail);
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
