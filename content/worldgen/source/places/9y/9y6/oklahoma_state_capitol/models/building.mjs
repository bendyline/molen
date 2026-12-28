/**
 * Oklahoma State Capitol, Oklahoma City (Solomon Layton, 1914-1917; dome 2001-2002): a Greek cross of pale Indiana
 * limestone on a base of pink Oklahoma granite, with a Corinthian order all round, four pedimented ends and the ribbed
 * dome that was left out in 1917 and added for the statehood centenary.
 *
 * Frame (footprint.json): the origin is the middle of the dome, +Z looks south over the grand stair and +X is east.
 * The plan is the mapped one; heights hang on the mapped 28 m, 32.6 m, 51 m and 77.7 m (top of the statue) and are
 * scaled between them from the photographs. y = 0 is the levelled forecourt. Four levels: 0 skyline, 1 district,
 * 2 street, 3 closeup. The bronze Guardian (2002) on the lantern is in copyright and left out.
 */
import { torus } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  extrude,
  facade,
  fan,
  fbox,
  lathe,
  outwardRing,
  pointedArch,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.9 },
  trim: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.85 },
  granite: { slot: 'foundation', graph: 'stone_granite', roughness: 0.9 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.7 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.25 },
};

const STONE = rgb('cdc4b2'),
  TRIM = rgb('d3cab9'),
  DEEP = rgb('b3a997'),
  DOME = rgb('cfc8b9'),
  RIB = rgb('d9d2c4');
const PINK = rgb('c4ad9d'),
  GREY = rgb('a9a29a'),
  SLATE = rgb('66686d'),
  FLAT = rgb('b9b6ae');
const GLASS = rgb('454f59'),
  PANEL = rgb('4b4d50'),
  FRAME = rgb('5b5d5e'),
  BRONZE = rgb('6a5a48');
const OVER = ['trim', 'glass', 'granite'];

const FLOOR = 4.8, // piano nobile, foot of the order
  ARCH = 19.4, // top of the capitals
  CORNICE = 22.6,
  PARAPET = 23.8,
  RIDGE = 27.2;
const X = 61.8, // wings
  Z = 22.1,
  EX = 65, // east and west ends
  A = 13.35, // half width of the four ends
  NZ = 46.5,
  SZ = 47,
  BX = 17.4, // shallow blocks in the angles
  BZ = 23.6;
const quarterRing = (s, n) => [
  [A, s], [A, BZ], [BX, BZ], [BX, Z], [X, Z], [X, A], [EX, A],
  [EX, -A], [X, -A], [X, -Z], [BX, -Z], [BX, -BZ], [A, -BZ], [A, -n],
  [-A, -n], [-A, -BZ], [-BX, -BZ], [-BX, -Z], [-X, -Z], [-X, -A], [-EX, -A],
  [-EX, A], [-X, A], [-X, Z], [-BX, Z], [-BX, BZ], [-A, BZ], [-A, s],
];
const PORCH = 39.8; // back wall of the south portico
/** A flat patch on a wall, `d` proud of it. */
function flat(out, slot, F, u0, u1, y0, y1, d, color) {
  quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);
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

/** A path moved `d` outward (to the right of its direction seen from above), with mitred corners. */
function moved(path, d, closed = false) {
  const n = path.length,
    normal = (a, b) => wallFace(a, b).normal;
  return path.map((p, i) => {
    const before = i > 0 || closed ? normal(path[(i + n - 1) % n], p) : null,
      after = i < n - 1 || closed ? normal(p, path[(i + 1) % n]) : null;
    const a = before ?? after,
      b = after ?? before,
      k = d / (1 + a[0] * b[0] + a[1] * b[1]);
    return [p[0] + (a[0] + b[0]) * k, p[1] + (a[1] + b[1]) * k];
  });
}

/** A strip along a path whose section is [[out, y], ...], counterclockwise from its lower wall edge. */
function strip(out, slot, path, section, color, { closed = false, ends = true } = {}) {
  const lines = section.map(([d]) => moved(path, d, closed)),
    count = closed ? path.length : path.length - 1;
  const P = (s, i) => [lines[s][i % path.length][0], section[s][1], lines[s][i % path.length][1]];
  for (let i = 0; i < count; i++)
    for (let s = 0; s + 1 < section.length; s++) quad4(out, slot, P(s, i), P(s, i + 1), P(s + 1, i + 1), P(s + 1, i), color);
  if (closed || !ends) return;
  const e = path.length - 1;
  fan(out, slot, section.map((_, s) => P(s, 0)).reverse(), color);
  fan(out, slot, section.map((_, s) => P(s, e)), color);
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

/** Three storeys of windows in one tall frame. */
function tall(out, F, u, detail, w = 2.15) {
  flat(out, 'glass', F, u - w / 2, u + w / 2, 9.3, 18.7, 0.12, GLASS);
  if (detail < 2) return;
  for (const y of [12, 15.2]) flat(out, 'trim', F, u - w / 2, u + w / 2, y, y + 0.95, 0.17, PANEL);
  if (detail < 3) return;
  for (const s of [-1, 0, 1]) flat(out, 'trim', F, u + (s * (w - 0.1)) / 2 - 0.05, u + (s * (w - 0.1)) / 2 + 0.05, 9.3, 18.7, 0.18, FRAME);
  for (const y of [10.6, 14, 17.4]) flat(out, 'trim', F, u - w / 2, u + w / 2, y, y + 0.08, 0.17, FRAME);
  fbox(out, 'trim', F, u - w / 2 - 0.15, u + w / 2 + 0.15, 9, 9.3, 0, 0.25, TRIM, { bottom: true });
}
/** One bay between columns: basement window, arched window, tall window. */
function bay(out, F, u, detail, head = 'round') {
  tall(out, F, u, detail);
  if (detail === 0) return;
  if (detail === 1) flat(out, 'glass', F, u - 0.75, u + 0.75, 5.4, 8.3, 0.12, GLASS);
  else if (head === 'round') arched(out, F, u, 5.35, 1.55, 3.05, detail, { frame: detail > 2 ? FRAME : TRIM, edge: detail > 2 ? 0.1 : 0, bars: 1, sill: false });
  else flat(out, 'glass', F, u - 0.95, u + 0.95, 5.4, 8.3, 0.12, GLASS);
  if (detail > 0) flat(out, 'glass', F, u - 0.75, u + 0.75, 1, 2.9, 0.3, GLASS);
}
/** A narrow bay with one window to a storey. */
function narrow(out, F, u, detail, w = 1.05) {
  if (detail === 0) return;
  for (const [y, h] of [[5.4, 2.7], [9.6, 2.1], [13, 2.1], [16.5, 1.9]]) {
    flat(out, 'glass', F, u - w / 2, u + w / 2, y, y + h, 0.12, GLASS);
    if (detail === 3) {
      flat(out, 'trim', F, u - w / 2, u + w / 2, y + h / 2 - 0.04, y + h / 2 + 0.04, 0.17, FRAME);
      fbox(out, 'trim', F, u - w / 2 - 0.12, u + w / 2 + 0.12, y - 0.22, y, 0, 0.18, TRIM, { bottom: true });
    }
  }
  if (detail > 0) flat(out, 'glass', F, u - w / 2, u + w / 2, 1, 2.9, 0.3, GLASS);
}
/** A flat pilaster with a capital. */
function pilaster(out, F, u, w, detail, d = 0.38) {
  if (detail === 0) return;
  if (detail === 1) return flat(out, 'trim', F, u - w / 2, u + w / 2, FLOOR, ARCH, 0.2, TRIM);
  fbox(out, 'trim', F, u - w / 2, u + w / 2, FLOOR - 0.05, ARCH + 0.1, -0.1, d, TRIM);
  if (detail < 2) return;
  fbox(out, 'trim', F, u - w / 2 - 0.16, u + w / 2 + 0.16, FLOOR - 0.05, FLOOR + 0.75, 0, d + 0.14, TRIM);
  capital(out, F, u, w, d, detail);
}
function capital(out, F, u, w, d, detail) {
  if (detail === 2) return fbox(out, 'trim', F, u - w / 2 - 0.14, u + w / 2 + 0.14, ARCH - 1.3, ARCH - 0.02, 0, d + 0.14, DEEP, { bottom: true });
  fbox(out, 'trim', F, u - w / 2 - 0.05, u + w / 2 + 0.05, ARCH - 1.5, ARCH - 0.8, 0, d + 0.07, DEEP, { bottom: true });
  fbox(out, 'trim', F, u - w / 2 - 0.16, u + w / 2 + 0.16, ARCH - 0.9, ARCH - 0.25, 0, d + 0.17, TRIM, { bottom: true });
  fbox(out, 'trim', F, u - w / 2 - 0.24, u + w / 2 + 0.24, ARCH - 0.25, ARCH, 0, d + 0.24, TRIM, { bottom: true });
}
/** A Corinthian column; engaged ones stand half in the wall. */
function shaft(out, F, u, d, detail, r = 0.72) {
  const [x, , z] = F.P(u, 0, d);
  if (d > 0 && detail < 2) return detail === 0 ? undefined : flat(out, 'trim', F, u - r * 0.85, u + r * 0.85, FLOOR, ARCH, 0.4, RIB);
  if (detail < 2) return fbox(out, 'trim', F, u - r * 0.8, u + r * 0.8, FLOOR, ARCH + 0.1, d - r * 0.8, d + r * 0.8, TRIM);
  const n = detail === 3 ? 16 : 8,
    p = r * 1.3;
  abox(out, 'trim', [x - p, FLOOR - 0.05, z - p], [x + p, FLOOR + 0.7, z + p], TRIM, { bottom: false });
  lathe(out, 'trim', [x, z], detail === 3 ? [[FLOOR + 0.7, r * 1.2, r * 1.2], [FLOOR + 1, r * 1.2, r * 1.2], [FLOOR + 1.15, r, r], [11, r * 0.98, r * 0.98], [ARCH - 1.6, r * 0.85, r * 0.85]] : [[FLOOR + 0.6, r, r], [ARCH - 1.4, r * 0.86, r * 0.86]], n, TRIM, { capTop: false });
  if (detail === 3) {
    lathe(out, 'trim', [x, z], [[ARCH - 1.65, r * 0.98, r * 0.98], [ARCH - 1.05, r * 1.08, r * 1.08], [ARCH - 1, r * 0.98, r * 0.98], [ARCH - 0.25, r * 1.38, r * 1.38]], 8, DEEP, { capBottom: true });
    abox(out, 'trim', [x - p, ARCH - 0.25, z - p], [x + p, ARCH + 0.02, z + p], TRIM);
  } else lathe(out, 'trim', [x, z], [[ARCH - 1.4, r * 0.9, r * 0.9], [ARCH + 0.02, r * 1.35, r * 1.35]], 8, DEEP, { capTop: false, capBottom: true });
}

/** The long front of one wing; u runs from its outer corner towards the middle when `flip` is false. */
function wingFront(out, F, detail, flip) {
  const L = X - BX, // length of the front
    at = (x) => (flip ? L - (X - x) : X - x); // x measured from the axis
  for (const x of [60.9, 55.55, 20.75]) pilaster(out, F, at(x), 1.65, detail);
  for (const x of [57.9, 18.7]) narrow(out, F, at(x), detail);
  for (let i = 0; i < 9; i++) bay(out, F, at(53.4 - 3.83 * i), detail);
  for (let i = 0; i < 8; i++) shaft(out, F, at(51.49 - 3.83 * i), 0.3, detail);
}
/** The east and west ends: six engaged columns between corner pilasters. */
function endFront(out, F, detail) {
  const m = F.length / 2;
  for (const s of [-1, 1]) {
    pilaster(out, F, m + s * 12.2, 2, detail, 0.5);
    narrow(out, F, m + s * 10.75, detail, 0.75);
    for (const x of [1.85, 5.55, 9.25]) shaft(out, F, m + s * x, 0.4, detail, 0.78);
  }
  if (detail === 0) return flat(out, 'glass', F, m - 8.4, m + 8.4, 9.3, 18.7, 0.12, rgb('7a7b78'));
  for (const x of [-7.4, -3.7, 0, 3.7, 7.4]) bay(out, F, m + x, detail, 'flat');
}
/** The north end: five bays between columns, the public door below. */
function northFront(out, F, detail) {
  const m = F.length / 2;
  for (const s of [-1, 1]) {
    pilaster(out, F, m + s * 12.2, 2, detail, 0.5);
    for (const x of [2.05, 6.05, 9.95]) shaft(out, F, m + s * x, 0.4, detail, 0.78);
  }
  for (const x of [-8, -4.05, 0, 4.05, 8]) bay(out, F, m + x, detail);
  if (detail > 1) {
    fbox(out, 'trim', F, m - 1.6, m + 1.6, 0, 3.3, 0, 0.45, TRIM);
    flat(out, 'glass', F, m - 1.2, m + 1.2, 0.3, 2.9, 0.5, GLASS);
  }
}

/** The grand portico: free columns before a deep porch, and the great arched door. */
function portico(out, detail) {
  const F = wallFace([-A, SZ], [A, SZ]);
  for (const s of [-1, 1]) {
    abox(out, 'stone', [Math.min(s * 11.2, s * A), FLOOR - 0.1, PORCH - 0.5], [Math.max(s * 11.2, s * A), ARCH + 0.1, SZ], STONE, { bottom: false });
    pilaster(out, F, A + s * 12.25, 2.1, detail, 0.25);
    for (const x of [2.1, 6.05, 9.95]) {
      shaft(out, F, A + s * x, -1.1, detail, 0.82);
      if (detail > 1 && x > 3) fbox(out, 'trim', wallFace([-A, PORCH], [A, PORCH]), A + s * x - 0.7, A + s * x + 0.7, FLOOR, ARCH, 0, 0.3, TRIM);
    }
  }
  const B = wallFace([-A, PORCH], [A, PORCH]);
  if (detail === 0) return flat(out, 'glass', B, A - 1.6, A + 1.6, FLOOR, 13.6, 0.12, GLASS);
  arched(out, B, A, FLOOR + 0.02, 3.6, 9.6, detail, { frame: TRIM, edge: 0.75, bars: 0, sill: false });
  for (const s of [-1, 1]) flat(out, 'glass', B, A + s * 8 - 0.8, A + s * 8 + 0.8, FLOOR + 0.02, FLOOR + 3.6, 0.12, GLASS);
  if (detail < 2) return;
  fbox(out, 'trim', B, A - 1.8, A + 1.8, 8.4, 9.3, 0, 0.25, BRONZE, { bottom: true });
  for (const x of [-1.8, -0.65, 0.5, 1.65]) fbox(out, 'trim', B, A + x, A + x + 0.15, FLOOR, 12.3, 0, 0.22, BRONZE);
  if (detail === 3) {
    disc(out, 'trim', B, A, 15.9, 1.1, 0, 0.35, 12, DEEP);
    for (const s of [-1, 1]) fbox(out, 'trim', B, A + s * 3 - 0.35, A + s * 3 + 0.35, 14.4, 16.4, 0, 0.6, TRIM, { bottom: true });
    for (let y = 9.8; y < 13.6; y += 0.8) flat(out, 'trim', B, A - 1.7, A + 1.7, y, y + 0.07, 0.17, BRONZE);
  }
}

/** Pediment and roof of one end, with its palmette and griffins. */
function pediment(out, a, b, back, detail) {
  const F = wallFace(a, b),
    L = F.length;
  gabled(out, F, 0, L, CORNICE - 0.1, 23.1, RIDGE, 0.05, back, { wall: 'stone', wallColor: STONE, roof: 'roof', roofColor: SLATE, trim: 'trim', trimColor: TRIM, over: 1.35, thick: 0.85 });
  if (detail < 1) return;
  if (detail > 1) disc(out, 'trim', F, L / 2, RIDGE + 1.45, 0.95, 0.55, 1.1, detail === 3 ? 12 : 8, DEEP, { ry: 1.15 });
  fbox(out, 'trim', F, L / 2 - 0.7, L / 2 + 0.7, RIDGE + 0.4, RIDGE + 1.1, 0.4, 1.3, TRIM);
  for (const s of [-1, 1]) {
    const u = L / 2 + s * (L / 2 + 0.15);
    fbox(out, 'trim', F, u - 0.95, u + 0.95, CORNICE + 0.3, CORNICE + 1.75, -0.7, 1.15, TRIM);
    if (detail === 1) continue;
    // Griffin: body, chest and head, raised wing.
    fbox(out, 'trim', F, u - 0.65, u + 0.65, CORNICE + 2, CORNICE + 2.65, -0.05, 0.5, DEEP, { bottom: true });
    for (const t of [-0.5, 0.5]) fbox(out, 'trim', F, u + t - 0.13, u + t + 0.13, CORNICE + 1.7, CORNICE + 2.1, 0, 0.45, DEEP);
    fbox(out, 'trim', F, u + s * 0.62 - 0.2, u + s * 0.62 + 0.2, CORNICE + 2.4, CORNICE + 3.25, 0.05, 0.4, DEEP, { bottom: true });
    fbox(out, 'trim', F, u - s * 0.2 - 0.35, u - s * 0.2 + 0.35, CORNICE + 2.6, CORNICE + 3.3, -0.1, 0.55, DEEP);
  }
  if (detail === 3) {
    const k = (RIDGE - 23.1) / (L / 2);
    for (let i = 1; i < 12; i++) if (i !== 6) flat(out, 'trim', F, (L * i) / 12 - 0.04, (L * i) / 12 + 0.04, 23.2, 23.1 + k * Math.min((L * i) / 12, L - (L * i) / 12) - 0.35, 0.12, DEEP);
  }
}

/** Drum with its sixteen pairs of columns, attic, ribbed dome and lantern. */
function dome(out, detail) {
  const n = [12, 16, 32, 64][detail];
  const round = (slot, layers, color, sides = n, opts = {}) => lathe(out, slot, [0, 0], layers, sides, color, opts);
  // Cross-shaped podium under the drum.
  const cross = [[12.6, 17], [12.6, 12.8], [16.5, 12.8], [16.5, -12.8], [12.6, -12.8], [12.6, -17], [-12.6, -17], [-12.6, -12.8], [-16.5, -12.8], [-16.5, 12.8], [-12.6, 12.8], [-12.6, 17]].reverse();
  extrude(out, 'stone', cross, 22, detail ? 32.2 : 32.6, STONE, { topSlot: 'roof', topColor: FLAT });
  if (detail > 0) {
    if (detail === 1) strip(out, 'trim', cross, [[0, 31.3], [0.55, 31.6], [0.55, 32.3], [-0.4, 32.3]], TRIM, { closed: true });
    else strip(out, 'trim', cross, [[-0.1, 31.3], [0.55, 31.6], [0.55, 32.1], [-0.4, 32.6], [-0.4, 32]], TRIM, { closed: true });
    if (detail > 1) strip(out, 'trim', cross, [[0, 29.2], [0.14, 29.25], [0.14, 30.4], [0, 30.45]], DEEP, { closed: true });
  }
  round('stone', detail ? [[32, 13.3, 13.3], [35.4, 13.3, 13.3], [35.5, 12.95, 12.95], [37.4, 12.95, 12.95]] : [[32, 13.1, 13.1], [37.4, 13.1, 13.1]], STONE);
  if (detail > 1) round('trim', [[35.2, 13.25, 13.25], [35.25, 13.6, 13.6], [35.6, 13.6, 13.6], [35.75, 12.9, 12.9]], TRIM, n, { capTop: false });
  round('stone', [[37.2, 10.3, 10.3], [48.2, 10.3, 10.3]], detail ? DEEP : DEEP, n, { capTop: false });
  round('trim', detail < 2 ? [[48, 12.6, 12.6], [49.9, 12.6, 12.6], [50.2, 13.45, 13.45], [51, 13.45, 13.45]].slice(0, detail ? 4 : 4).filter((_, i) => detail || i !== 1) : [[48, 12.55, 12.55], [48.7, 12.55, 12.55], [48.75, 12.7, 12.7], [49.8, 12.7, 12.7], [50.15, 13.35, 13.35], [50.7, 13.5, 13.5], [51, 13.5, 13.5], [51.15, 12.6, 12.6]], TRIM, n, { capBottom: true });
  // Colonnade.
  for (let i = 0; i < 16; i++) {
    const c = ((i + 0.5) / 16) * Math.PI * 2;
    for (const s of detail === 0 ? (i % 2 ? [] : [0]) : [-1, 1]) {
      const a = c + s * 0.068,
        x = 12.05 * Math.sin(a),
        z = 12.05 * Math.cos(a);
      if (detail < 2) lathe(out, 'trim', [x, z], [[37.3, detail ? 0.55 : 0.95, detail ? 0.55 : 0.95], [48.1, detail ? 0.5 : 0.95, detail ? 0.5 : 0.95]], detail ? 4 : 3, TRIM, { capTop: false, rotation: -a });
      else {
        lathe(out, 'trim', [x, z], detail === 3 ? [[37.35, 0.72, 0.72], [37.8, 0.72, 0.72], [37.95, 0.55, 0.55], [46.7, 0.47, 0.47]] : [[37.35, 0.55, 0.55], [46.9, 0.47, 0.47]], detail === 3 ? 10 : 6, TRIM, { capTop: false });
        lathe(out, 'trim', [x, z], [[46.7, 0.52, 0.52], [48.05, 0.78, 0.78]], detail === 3 ? 8 : 6, DEEP, { capTop: false, capBottom: true });
      }
    }
    // Drum window behind the gap between pairs.
    const a = (i / 16) * Math.PI * 2,
      F = facade([10.3 * Math.sin(a), 10.3 * Math.cos(a)], [Math.cos(a), -Math.sin(a)]);
    if (detail > 0) flat(out, 'glass', F, -0.62, 0.62, 40.6, 45.4, 0.12, GLASS);
    if (detail > 1) for (const s of [-1, 1]) fbox(out, 'trim', F, s * 0.85 - 0.2, s * 0.85 + 0.2, 39.9, 46, -0.1, 0.22, TRIM, { bottom: true });
    if (detail === 3) for (const y of [41.7, 42.8, 43.9]) flat(out, 'trim', F, -0.62, 0.62, y, y + 0.08, 0.17, FRAME);
    // Attic: windows between flat piers, consoles at their feet.
    const G = facade([10.7 * Math.sin(a), 10.7 * Math.cos(a)], [Math.cos(a), -Math.sin(a)]);
    if (detail > 0) flat(out, 'glass', G, -0.48, 0.48, 52.7, 54.4, 0.16, GLASS);
    if (detail > 1) {
      for (const s of [-1, 1]) fbox(out, 'trim', G, s * 0.85 - 0.24, s * 0.85 + 0.24, 52, 55.1, -0.3, 0.3, TRIM);
      const H = facade([10.75 * Math.sin(c), 10.75 * Math.cos(c)], [Math.cos(c), -Math.sin(c)]);
      for (const s of [-1, 1]) fbox(out, 'trim', H, s * 0.5 - 0.22, s * 0.5 + 0.22, 51.05, 52.2, -0.3, 1.1, TRIM);
    }
  }
  round('stone', [[51, 11.1, 11.1], [52, 11.1, 11.1], [52.05, 10.75, 10.75], [55, 10.75, 10.75]].slice(detail ? 0 : 2).map(([y, a, b]) => (detail || y < 55 ? (detail ? [y, a, b] : [51, a, b]) : [55.75, a, b])), STONE, n);
  if (detail > 0) round('trim', [[54.9, 10.7, 10.7], [55.15, 11.15, 11.15], [55.55, 11.15, 11.15], [55.9, 10.2, 10.2]], TRIM, n);
  const m = [3, 4, 7, 12][detail],
    R = 10.05,
    H = 10.7,
    end = Math.acos(2.6 / R);
  const curve = (t, d = 0) => [55.7 + (H + d) * Math.sin(t), (R + d) * Math.cos(t)];
  round('stone', Array.from({ length: m + 1 }, (_, i) => { const [y, r] = curve((end * i) / m); return [y, r, r]; }), DOME, n);
  if (detail > 0)
    for (let i = 0; i < 16; i++) {
      const c = ((i + 0.5) / 16) * Math.PI * 2;
      for (const s of detail === 3 ? [-1, 1] : [0]) {
        const lines = [-1, 1].map((e) => Array.from({ length: m + 1 }, (_, j) => {
          const t = (end * j) / m,
            [y, r] = curve(t, detail === 1 ? 0.1 : 0.24),
            k = 1 - 0.72 * (j / m),
            w = detail === 3 ? (s * 0.36 + e * 0.23) * k : e * 0.55 * k;
          return { hi: [r * Math.sin(c) + w * Math.cos(c), y, r * Math.cos(c) - w * Math.sin(c)], lo: [(r - 0.4) * Math.sin(c) + w * Math.cos(c), y - 0.12, (r - 0.4) * Math.cos(c) - w * Math.sin(c)] };
        }));
        const [l, g] = lines;
        for (let j = 0; j < m; j++) {
          quad4(out, 'trim', l[j].hi, g[j].hi, g[j + 1].hi, l[j + 1].hi, RIB);
          if (detail < 2) continue;
          quad4(out, 'trim', l[j].lo, l[j].hi, l[j + 1].hi, l[j + 1].lo, RIB);
          quad4(out, 'trim', g[j].hi, g[j].lo, g[j + 1].lo, g[j + 1].hi, RIB);
        }
      }
    }
  // Gallery and lantern.
  const k = [6, 8, 12, 24][detail];
  if (detail > 0) round('trim', [[65.4, 2.7, 2.7], [65.8, 3.15, 3.15], [66.15, 3.15, 3.15]], TRIM, k, { capBottom: true });
  round('stone', [[66.1, 1.95, 1.95], [67.1, 1.95, 1.95], [67.15, 1.2, 1.2], [70.4, 1.2, 1.2]], STONE, k, { capTop: false });
  round('trim', [[70.2, 1.75, 1.75], [70.6, 1.85, 1.85], [70.8, 2.2, 2.2], [71.1, 2.2, 2.2], [71.15, 1.3, 1.3], [72.1, 1.25, 1.25]].slice(detail ? 0 : 2), TRIM, k, { capBottom: true });
  if (detail < 2) return round('trim', [[67, 1.65, 1.65], [70.3, 1.65, 1.65]], TRIM, k, { capTop: false });
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2,
      p = [1.62 * Math.sin(a), 1.62 * Math.cos(a)];
    lathe(out, 'trim', p, [[67.05, 0.17, 0.17], [70.3, 0.15, 0.15]], detail === 3 ? 6 : 4, TRIM, { capTop: false });
    if (detail < 3) continue;
    lathe(out, 'trim', [2 * Math.sin(a), 2 * Math.cos(a)], [[71.05, 0.09, 0.09], [71.35, 0.05, 0.05], [71.5, 0.13, 0.13], [71.75, 0, 0]], 5, TRIM);
  }
  if (detail === 3)
    for (const y of [66.6, 67.05]) torus(out, 'trim', [0, y, 0], 2.95, 0.045, FRAME, 32, 4);
}

/** Basement course, walls, order, entablature and parapet of the whole cross. */
function body(out, detail) {
  const shape = (s) => outwardRing(quarterRing(s, NZ)).filter(([x]) => detail > 0 || Math.abs(x) !== BX).map(([x, z]) => (detail > 0 || Math.abs(z) !== BZ ? [x, z] : [x, Math.sign(z) * Z]));
  const ring = shape(SZ),
    upper = shape(PORCH);
  extrude(out, 'granite', moved(ring, 0.22, true), -1.6, 4.2, PINK, { topSlot: 'granite', topColor: PINK });
  if (detail > 0) strip(out, 'granite', ring, [[0.1, 4], [0.48, 4.15], [0.48, 4.55], [0, FLOOR]], PINK, { closed: true });
  if (detail > 2) strip(out, 'granite', ring, [[0.2, 0], [0.42, 0], [0.42, 0.7], [0.2, 0.75]], PINK, { closed: true });
  extrude(out, 'granite', [[-A, SZ], [A, SZ], [A, PORCH - 1], [-A, PORCH - 1]], 4, FLOOR, PINK, { topColor: GREY });
  extrude(out, 'stone', upper, 4, ARCH + 0.2, STONE, { top: false });
  // Entablature, cornice and flat roofs.
  extrude(out, 'stone', moved(ring, detail ? 0.42 : 0.9, true), detail ? ARCH : 19.8, detail ? CORNICE - 0.2 : 23.3, detail ? STONE : TRIM, { bottom: true, topSlot: 'roof', topColor: FLAT });
  if (detail > 0) strip(out, 'trim', ring, detail < 2 ? [[0.42, 21.7], [1.35, 21.9], [1.35, CORNICE + 0.1], [0.45, CORNICE + 0.1], [0.45, PARAPET], [-0.2, PARAPET], [-0.2, CORNICE - 0.25]] : [[0.4, 21.2], [0.62, 21.25], [0.7, 21.6], [1.2, 21.75], [1.25, 22.15], [1.42, 22.3], [1.42, CORNICE], [0.45, CORNICE + 0.05], [0.45, PARAPET - 0.25], [0.55, PARAPET - 0.2], [0.55, PARAPET], [-0.2, PARAPET], [-0.2, CORNICE - 0.25]], TRIM, { closed: true });
  if (detail > 1) strip(out, 'trim', ring, [[0.4, 20.05], [0.52, 20.1], [0.52, 20.25], [0.4, 20.3]], TRIM, { closed: true });
  if (detail === 3)
    for (let i = 0; i < ring.length; i++) {
      const F = wallFace(ring[i], ring[(i + 1) % ring.length]);
      if (F.length > 6) modillions(out, 'trim', F, 0.6, F.length - 0.6, 21.45, 21.8, 0.5, 1.12, 0.95, detail, TRIM, 0.42);
    }
  wingFront(out, wallFace([-X, Z], [-BX, Z]), detail, false);
  wingFront(out, wallFace([BX, Z], [X, Z]), detail, true);
  wingFront(out, wallFace([X, -Z], [BX, -Z]), detail, false);
  wingFront(out, wallFace([-BX, -Z], [-X, -Z]), detail, true);
  endFront(out, wallFace([EX, A], [EX, -A]), detail);
  endFront(out, wallFace([-EX, -A], [-EX, A]), detail);
  northFront(out, wallFace([A, -NZ], [-A, -NZ]), detail);
  portico(out, detail);
  if (detail > 0) {
    // Short returns of the wings and the sides of the north and south ends.
    for (const [a, b] of [[[X, Z], [X, A]], [[-X, A], [-X, Z]], [[X, -A], [X, -Z]], [[-X, -Z], [-X, -A]]]) {
      const F = wallFace(a, b),
        outer = Math.abs(a[1]) > A ? 1 : -1,
        at = (u) => (outer > 0 ? u : F.length - u);
      pilaster(out, F, at(0.85), 1.65, detail);
      narrow(out, F, at(2.85), detail);
      pilaster(out, F, at(4.9), 1.2, detail);
      narrow(out, F, at(7), detail);
    }
    for (const s of [-1, 1]) {
      const N = s > 0 ? wallFace([A, -BZ], [A, -NZ]) : wallFace([-A, -NZ], [-A, -BZ]),
        at = (u) => (s > 0 ? N.length - u : u);
      for (const u of [1, 6.2, 11, 15.8]) pilaster(out, N, at(u), u < 2 ? 2 : 1.3, detail);
      for (const u of [3.6, 8.6, 13.4]) bay(out, N, at(u), detail);
      narrow(out, N, at(19.4), detail);
      const S = s > 0 ? wallFace([A, SZ], [A, BZ]) : wallFace([-A, BZ], [-A, SZ]),
        to = (u) => (s > 0 ? u : S.length - u);
      pilaster(out, S, to(1.05), 2.1, detail, 0.25);
      for (const u of [9.5, 12, 14.5]) flat(out, 'glass', S, to(u) - 0.3, to(u) + 0.3, 5.6, 8.6, 0.12, GLASS);
      narrow(out, S, to(20), detail);
      for (const w of [5, 11, 17]) flat(out, 'glass', S, to(w) - 0.55, to(w) + 0.55, 1, 2.9, 0.3, GLASS);
    }
  }
}

/** Stairs, terraces and the court before the visitors' entrance. */
function grounds(out, detail) {
  const S = wallFace([-A, SZ], [A, SZ]);
  if (detail === 0) {
    fbox(out, 'granite', S, A - 14, A + 14, -1.2, 2.4, 0, 9, GREY);
    for (const s of [-1, 1]) abox(out, 'granite', [Math.min(s * 64, s * 77), -1.2, -14.4], [Math.max(s * 64, s * 77), 1.2, 14.4], GREY, { bottom: false });
    return;
  }
  steps(out, 'granite', S, A - 12, A + 12, 0, FLOOR - 0.02, 0.6, 10.6, detail, GREY, { rise: 0.17 });
  for (const s of [-1, 1]) {
    const box = (x0, x1, y1, z0, z1, color = PINK) => abox(out, 'granite', [Math.min(s * x0, s * x1), -1.2, z0], [Math.max(s * x0, s * x1), y1, z1], color, { bottom: false });
    box(11.8, 14.6, 5.5, SZ - 0.2, SZ + 4.6);
    box(11.8, 14.2, 2.6, SZ + 4.5, SZ + 8.6);
    box(11.8, 15.4, 1.1, SZ + 8.5, SZ + 12);
    if (detail > 1) {
      box(11.65, 14.75, 5.7, SZ + 0.2, SZ + 4.75, GREY);
      lathe(out, 'trim', [s * 13.2, SZ + 2.6], [[5.6, 0.5, 0.5], [6, 0.2, 0.2], [7.6, 0.13, 0.13], [7.7, 0.35, 0.35], [8.2, 0.42, 0.42], [8.6, 0.2, 0.2]], detail === 3 ? 8 : 5, FRAME);
    }
    // Terraces before the east and west ends.
    const F = s > 0 ? wallFace([EX, 14.4], [EX, -14.4]) : wallFace([-EX, -14.4], [-EX, 14.4]);
    fbox(out, 'granite', F, 0, 28.8, -1.6, 1.3, -0.2, 10, GREY);
    steps(out, 'granite', F, 4, 24.8, 0, 1.28, 10, 3, detail, GREY, { rise: 0.18 });
    for (const [u0, u1, y] of [[-0.3, 4, 2.1], [24.8, 29.1, 2.1]]) fbox(out, 'granite', F, u0, u1, -1.2, y, 8, 13.4, PINK);
    if (detail > 0)
      for (const u of [0.3, 28.5]) {
        const [p, , q] = F.P(u, 0, 0.6),
          [g, , h] = F.P(u, 0, 8);
        balusters(out, 'granite', wallFace([p, q], [g, h]), 0, 7.4, 1.3, 1, 0, detail, GREY, { gap: 0.55 });
      }
  }
  // North terrace down to the lawn.
  abox(out, 'granite', [-13.5, -1.2, -61.5], [13.5, 0.55, -NZ + 0.3], GREY, { bottom: false });
  steps(out, 'granite', wallFace([13.5, -61.5], [-13.5, -61.5]), 2.6, 24.4, 0, 0.55, 0, 2.4, detail, GREY, { rise: 0.18 });
  for (const s of [-1, 1]) abox(out, 'granite', [Math.min(s * 11, s * 13.7), -1.2, -64], [Math.max(s * 11, s * 13.7), 1.5, -60], PINK, { bottom: false });
  if (detail === 0) return;
  // Court and fountain on the south-east.
  abox(out, 'granite', [BX, -1.2, Z + 0.3], [61.8, 0.36, 31.9], rgb('bdb1a2'), { bottom: false });
  abox(out, 'granite', [21, -1.2, 31.8], [54, 0.42, 38.5], rgb('b9a296'), { bottom: false });
  abox(out, 'granite', [33, 0.3, 33.4], [46, 0.75, 36.2], PINK, { bottom: false });
  abox(out, 'glass', [33.4, 0.5, 33.8], [45.6, 0.82, 35.8], rgb('6f8c93'), { bottom: false });
}

function build(out, detail) {
  body(out, detail);
  pediment(out, [-A, SZ], [A, SZ], -SZ + 12.5, detail);
  pediment(out, [A, -NZ], [-A, -NZ], -NZ + 12.5, detail);
  pediment(out, [EX, A], [EX, -A], -EX + 12.5, detail);
  pediment(out, [-EX, -A], [-EX, A], -EX + 12.5, detail);
  dome(out, detail);
  grounds(out, detail);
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
