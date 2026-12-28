/**
 * Cathedral of Saint Helena, Helena, Montana (A. O. Von Herbulis, 1908-1914; south tower rebuilt after the 1935
 * earthquakes): a limestone Gothic church after the Votive Church in Vienna, with two open octagonal belfries under red
 * tiled spires and gilded crosses, a rose window over a gabled porch, transepts, corner chapels and an apse with its
 * ring of low rooms.
 *
 * Frame (footprint.json): the origin lies on the axis of the nave, +Z looks out of the west front down to the street
 * and +X is the south-west side with the transept door. The plan is the mapped one; heights come from two photographs
 * solved against it, which agree within half a metre. y = 0 is the threshold of the doors, a step above the levelled yard. Four levels: 0 skyline,
 * 1 district, 2 street, 3 closeup.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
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
  trim: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.86 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.75 },
  lead: { slot: 'foundation', graph: 'metal_painted', roughness: 0.6 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.3 },
};

const STONE = rgb('c2b59f'),
  TRIM = rgb('c9bda8'),
  LIGHT = rgb('d3c8b5'),
  DEEP = rgb('a39681'),
  STEP = rgb('a5a29c');
const TILE = rgb('ad5240'),
  RED = rgb('87423a'),
  LEAD = rgb('55554f'),
  FLAT = rgb('85857f');
const FRAME = TRIM,
  GLASS = rgb('55656f'),
  DARK = rgb('38393b'),
  DOOR = rgb('75472f'),
  IRON = rgb('45433f'),
  GOLD = rgb('c9a659');
const OVER = ['trim', 'glass'];

const L1 = 9.3, // carved band over the ground floor
  L2 = 18.2, // blind arcade under the gable
  L3 = 23.5, // ledge below the belfries
  EAVE = 19.2,
  RIDGE = 27.8;
const FZ = 33.1, // west front
  CX = 7.7, // towers
  CZ = 28.7,
  HX = 3.75, // half sizes of a tower
  HZ = 4.3,
  N = 5.7, // clerestory
  A = 10.9, // aisles
  TX = 17.7, // transept fronts
  T0 = -9.1,
  T1 = 2.3;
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

/** Solid steps falling outward from y1 at d0 to y0 over `run`. */
function steps(out, slot, F, u0, u1, y0, y1, d0, run, detail, color, { rise = 0.16, foot = -1.2, back = 0.3 } = {}) {
  const real = Math.max(2, Math.round((y1 - y0) / rise));
  const n = detail === 3 ? real : detail === 2 ? Math.max(2, Math.round(real / 2)) : detail === 1 ? Math.min(3, real) : 1;
  for (let i = 0; i < n; i++) {
    const y = y1 - ((y1 - y0) * i) / n - (n === 1 ? (y1 - y0) / 2 : 0);
    fbox(out, slot, F, u0, u1, foot, y, i ? d0 + (run * i) / n - 0.02 : d0 - back, d0 + (run * (i + 1)) / n, color);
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

/** The face of a wall at depth d1 with an arched way through it, its sides running back to d0. `top` may slope. */
function archway(out, slot, F, u0, u1, y0, top, u, half, spring, d0, d1, n, color, { head = 'round', rise = half, through = color } = {}) {
  const T = typeof top === 'function' ? top : () => top;
  quad4(out, slot, F.P(u0, y0, d1), F.P(u - half, y0, d1), F.P(u - half, T(u - half), d1), F.P(u0, T(u0), d1), color);
  quad4(out, slot, F.P(u + half, y0, d1), F.P(u1, y0, d1), F.P(u1, T(u1), d1), F.P(u + half, T(u + half), d1), color);
  const p = headOf(half, head, rise, n).map(([a, b]) => [u + a, spring + b]);
  for (let i = 0; i + 1 < p.length; i++) {
    const [a, b] = [p[i], p[i + 1]];
    quad4(out, slot, F.P(...a, d1), F.P(...b, d1), F.P(b[0], T(b[0]), d1), F.P(a[0], T(a[0]), d1), color);
    quad4(out, slot, F.P(...a, d0), F.P(...b, d0), F.P(...b, d1), F.P(...a, d1), through);
  }
  quad4(out, slot, F.P(u - half, y0, d1), F.P(u - half, y0, d0), F.P(u - half, spring, d0), F.P(u - half, spring, d1), through);
  quad4(out, slot, F.P(u + half, y0, d0), F.P(u + half, y0, d1), F.P(u + half, spring, d1), F.P(u + half, spring, d0), through);
}

/** Stepped arch orders round an opening: ring i lies at depth ds[i] between rs[i] and rs[i + 1], then steps back to ds[i + 1]. */
function orders(out, slot, F, u, y0, spring, rs, ds, n, color, { wall = null, legs = true, head = 'round', k = 1 } = {}) {
  const line = (r) => { const p = headOf(r, head, r * k, n).map(([a, b]) => [u + a, spring + b]); return legs ? [[u - r, y0], ...p, [u + r, y0]] : p; };
  const all = rs.map(line);
  const side = (p, a, b, flipped) => {
    for (let i = 0; i + 1 < p.length; i++) {
      const q = [F.P(...p[i], a), F.P(...p[i + 1], a), F.P(...p[i + 1], b), F.P(...p[i], b)];
      quad4(out, slot, ...(flipped ? q.reverse() : q), color);
    }
  };
  if (wall !== null) side(all[0], wall, ds[0], true);
  for (let j = 0; j + 1 < rs.length; j++) {
    const [o, m] = [all[j], all[j + 1]];
    for (let i = 0; i + 1 < o.length; i++) quad4(out, slot, F.P(...o[i], ds[j]), F.P(...m[i], ds[j]), F.P(...m[i + 1], ds[j]), F.P(...o[i + 1], ds[j]), color);
    if (ds[j + 1] !== undefined) side(m, ds[j + 1], ds[j]);
  }
}

const rect = (x0, x1, z0, z1) => [[x0, z1], [x1, z1], [x1, z0], [x0, z0]];

/** The four facades of a box: south, east, north, west. */
const faces = (x0, x1, z0, z1) => rect(x0, x1, z0, z1).map((p, i, r) => wallFace(p, r[(i + 1) % 4]));

/** A small gable leaning on a wall. */
function gablet(out, F, u, w, y0, y1, d0, d1, color = TRIM, slot = 'trim') {
  const a = [F.P(u - w / 2, y0, d1), F.P(u + w / 2, y0, d1), F.P(u, y1, d1)],
    b = [F.P(u - w / 2, y0, d0), F.P(u + w / 2, y0, d0), F.P(u, y1, d0)];
  tri(out, slot, ...a, color);
  quad4(out, slot, a[1], b[1], b[2], a[2], color);
  quad4(out, slot, b[0], a[0], a[2], b[2], color);
  quad4(out, slot, b[0], b[1], a[1], a[0], color);
}

/** A block whose top falls outward from y2 at the wall to y1 at its face. */
function slope(out, slot, F, u0, u1, y0, y1, y2, d0, d1, color) {
  quad4(out, slot, F.P(u0, y0, d1), F.P(u1, y0, d1), F.P(u1, y1, d1), F.P(u0, y1, d1), color);
  quad4(out, slot, F.P(u0, y1, d1), F.P(u1, y1, d1), F.P(u1, y2, d0), F.P(u0, y2, d0), color);
  quad4(out, slot, F.P(u1, y0, d1), F.P(u1, y0, d0), F.P(u1, y2, d0), F.P(u1, y1, d1), color);
  quad4(out, slot, F.P(u0, y0, d0), F.P(u0, y0, d1), F.P(u0, y1, d1), F.P(u0, y2, d0), color);
}

/** A pointed window with bar tracery: lights with their own heads and a ring above them. */
function gothic(out, F, u, y, w, h, detail, { lights = 3, edge = 0.18, rise = w * 0.8, sill = true, bars = 0, ring = w * 0.19, frame = TRIM, glass = GLASS } = {}) {
  if (detail < 2) return arched(out, F, u, y, w, h, detail, { head: 'pointed', rise, glass, edge: 0 });
  arched(out, F, u, y, w, h, detail, { head: 'pointed', rise, glass, edge, bars: 0, sill, frame, proud: 0.18 });
  const s = y + h - rise,
    t = detail === 3 ? 0.055 : 0.08,
    lw = w / lights;
  const foot = s - (lights > 1 ? lw * 0.45 : 0);
  for (let i = 1; i < lights; i++) flat(out, 'trim', F, u - w / 2 + lw * i - t, u - w / 2 + lw * i + t, y, foot + (detail === 2 ? lw * 0.8 : 0), 0.11, frame);
  if (detail < 3) return;
  for (let i = 0; i < lights; i++) {
    const c = u - w / 2 + lw * (i + 0.5);
    const p = headOf(lw / 2, 'pointed', lw * 0.8, 4).map(([a, b]) => [c + a, foot + b]),
      q = headOf(lw / 2 - 2 * t, 'pointed', lw * 0.8 - 2.4 * t, 4).map(([a, b]) => [c + a, foot + b]);
    for (let j = 0; j + 1 < p.length; j++) quad4(out, 'trim', F.P(...p[j], 0.11), F.P(...q[j], 0.11), F.P(...q[j + 1], 0.11), F.P(...p[j + 1], 0.11), frame);
  }
  for (let i = 1; i <= bars; i++) flat(out, 'trim', F, u - w / 2, u + w / 2, y + ((foot - y) * i) / (bars + 1) - 0.025, y + ((foot - y) * i) / (bars + 1) + 0.025, 0.09, frame);
  if (!ring) return;
  const cy = s + rise * 0.4;
  for (let i = 0; i < 10; i++) {
    const [a, b] = [i, i + 1].map((j) => (j / 10) * Math.PI * 2);
    const at = (v, r) => F.P(u + r * Math.cos(v), cy + r * Math.sin(v), 0.12);
    quad4(out, 'trim', at(a, ring), at(a, ring + 2 * t), at(b, ring + 2 * t), at(b, ring), frame);
  }
}

const shift = (F, u) => ({ ...F, P: (a, y, d = 0) => F.P(a + u, y, d) });
/** A figure in a gabled niche on the face of a buttress. */
function niche(out, F, u, y, detail) {
  if (detail < 2) return;
  fbox(out, 'trim', F, u - 0.42, u + 0.42, y - 0.02, y + 0.22, -0.4, 0.42, TRIM);
  flat(out, 'trim', F, u - 0.3, u + 0.3, y + 0.2, y + 2, 0.05, DEEP);
  gablet(out, F, u, 0.95, y + 1.95, y + 3.1, -0.3, 0.42, LIGHT);
  if (detail < 3) return;
  for (const s of [-1, 1]) fbox(out, 'trim', F, u + s * 0.34 - 0.06, u + s * 0.34 + 0.06, y + 0.2, y + 2, 0.24, 0.36, TRIM);
  const [x, , z] = F.P(u, 0, 0.18);
  lathe(out, 'trim', [x, z], [[y + 0.2, 0.17, 0.17], [y + 1.1, 0.13, 0.13], [y + 1.3, 0.17, 0.17], [y + 1.42, 0.06, 0.06], [y + 1.5, 0.1, 0.1], [y + 1.66, 0.07, 0.07]], 6, LIGHT);
}
/** A stepped buttress; `upper` keeps only the stages over the nave roof. */
function buttress(out, F, u, w, detail, { upper = false, figures = true, d = 1.25 } = {}) {
  if (detail === 0) return;
  const s = (y0, y1, y2, d1, k = 1) => slope(out, 'stone', F, u - (w * k) / 2, u + (w * k) / 2, y0, y1, y2, -0.2, d1, STONE);
  if (!upper) {
    if (detail > 1) fbox(out, 'trim', F, u - w / 2 - 0.12, u + w / 2 + 0.12, -1.6, 0.75, -0.2, d + 0.12, LIGHT);
    if (detail === 1) s(-1.6, 9.2, 9.8, d * 0.9);
    else {
      s(-1.6, 4.4, 5, d);
      s(4.3, 9.3, 9.9, d * 0.8);
    }
    s(9.2, 15.8, 16.5, d * 0.52, 0.86);
  }
  s(upper ? 15 : 15.7, L3 - 0.3, L3 + 0.2, d * 0.36, 0.86);
  if (figures && !upper) niche(out, shift(F, 0).P ? { ...F, P: (a, y, e = 0) => F.P(a, y, e + d * 0.5) } : F, u, 9.95, detail);
  if (figures && !upper) niche(out, { ...F, P: (a, y, e = 0) => F.P(a, y, e + d * 0.34) }, u, 18.6, detail);
}
/** A steep gable of two bars over a window or door, with a finial. */
function hood(out, F, u, half, y0, y1, d, detail, { fill = true, bar = 0.24 } = {}) {
  const k = (y1 - y0) / half,
    v = bar * Math.hypot(1, k);
  if (fill) tri(out, 'trim', F.P(u - half + 0.1, y0, d * 0.4), F.P(u + half - 0.1, y0, d * 0.4), F.P(u, y1 - 0.1, d * 0.4), TRIM);
  for (const s of [-1, 1]) {
    const p = (e, dy, z) => F.P(u + s * e, y1 - e * k + dy, z);
    const put = (...q) => quad4(out, 'trim', ...(s > 0 ? q : q.reverse()), LIGHT);
    put(p(half, 0, d), p(half, v, d), p(0, v, d), p(0, 0, d));
    put(p(half, v, d), p(half, v, -0.05), p(0, v, -0.05), p(0, v, d));
    put(p(half, 0, -0.05), p(half, 0, d), p(0, 0, d), p(0, 0, -0.05));
    if (detail === 3) {
      tri(out, 'trim', ...(s > 0 ? [p(half, 0, d), p(half, 0, -0.05), p(half, v, -0.05)] : [p(half, v, -0.05), p(half, 0, -0.05), p(half, 0, d)]), LIGHT);
      tri(out, 'trim', ...(s > 0 ? [p(half, 0, d), p(half, v, -0.05), p(half, v, d)] : [p(half, v, d), p(half, v, -0.05), p(half, 0, d)]), LIGHT);
      for (const t of [0.25, 0.5, 0.75]) fbox(out, 'trim', F, u + s * half * t - 0.11, u + s * half * t + 0.11, y1 - half * t * k + v - 0.05, y1 - half * t * k + v + 0.2, 0, d, LIGHT);
    }
  }
  if (detail < 2) return;
  fbox(out, 'trim', F, u - 0.09, u + 0.09, y1 + v - 0.15, y1 + v + 0.75, d / 2 - 0.12, d / 2 + 0.1, LIGHT);
  fbox(out, 'trim', F, u - 0.27, u + 0.27, y1 + v + 0.35, y1 + v + 0.58, d / 2 - 0.12, d / 2 + 0.1, LIGHT, { bottom: true });
}
/** A door in stepped pointed orders; the door leaves lie behind the wall face by the last depth. */
function portal(out, F, u, rs, spring, doorTop, ds, detail, wood = DOOR) {
  const k = 1.45,
    n = detail === 3 ? 12 : 6,
    r = rs[rs.length - 1],
    D = ds[ds.length - 1];
  orders(out, 'trim', F, u, 0, spring, rs, ds, n, TRIM, { head: 'pointed', k });
  const p = headOf(r, 'pointed', r * k, n).map(([a, b]) => [u + a, spring + b]);
  fan(out, 'trim', [[u - r, doorTop], [u + r, doorTop], ...p.slice().reverse()].map(([a, b]) => F.P(a, b, D)), LIGHT);
  flat(out, 'trim', F, u - r, u + r, 0, doorTop, D, wood);
  fbox(out, 'trim', F, u - r, u + r, doorTop - 0.05, doorTop + 0.3, D, D + 0.16, LIGHT, { bottom: true });
  if (detail < 3) return;
  flat(out, 'trim', F, u - 0.03, u + 0.03, 0, doorTop - 0.05, D + 0.06, IRON);
  for (const s of [-1, 1])
    for (let i = 0; i < 3; i++) {
      const y = 0.3 + (i * (doorTop - 0.5)) / 3;
      flat(out, 'trim', F, u + s * r * 0.5 - r * 0.38, u + s * r * 0.5 + r * 0.38, y, y + (doorTop - 0.5) / 3 - 0.22, D + 0.06, rgb('66402b'));
    }
}

/** A tower with its open belfry and tiled spire. */
function steeple(out, side, detail) {
  const cx = side * CX,
    box = [cx - HX, cx + HX, CZ - HZ, CZ + HZ],
    [S, E, R, W] = faces(...box),
    O = side > 0 ? E : W, // outer side
    I = side > 0 ? W : E;
  extrude(out, 'stone', rect(...box), -1.6, L3, STONE, { topSlot: 'lead', topColor: FLAT });
  const m = HX,
    near = side > 0; // is u = 0 of the front the inner end?
  // Buttresses at the corners.
  for (const [F, u, o] of [[S, near ? 0.35 : 2 * HX - 0.35, {}], [S, near ? 2 * HX - 0.1 : 0.1, {}], [O, 0.7, {}], [O, 2 * HZ - 0.7, {}], [R, near ? 0.1 : 2 * HX - 0.1, { figures: false }], [R, near ? 2 * HX - 0.6 : 0.6, { upper: true }], [I, 0.8, { upper: true }], [I, 2 * HZ - 0.8, { upper: true }]]) buttress(out, F, u, 1.35, detail, o);
  if (detail > 0) {
    if (detail > 1) for (const [F, a, b] of [[S, 0, m - 2.5], [S, m + 2.5, 2 * HX], [O, 0, 2 * HZ]]) fbox(out, 'trim', F, a, b, -1.6, 0.7, -0.1, 0.16, LIGHT);
    for (const F of [S, O]) {
      fbox(out, 'trim', F, 0, F.length, L1, L1 + 0.75, -0.1, 0.22, TRIM, { bottom: true });
      if (detail > 1) fbox(out, 'trim', F, 0, F.length, L2 + 1.15, L2 + 1.4, -0.1, 0.24, TRIM, { bottom: true });
    }
    strip(out, 'trim', outwardRing(rect(...box)), detail > 1 ? [[-0.1, L3 - 0.35], [0.32, L3 - 0.1], [0.32, L3 + 0.1], [-0.4, L3 + 0.35]] : [[-0.1, L3 - 0.2], [0.3, L3 - 0.2], [0.3, L3 + 0.2], [-0.1, L3 + 0.2]], LIGHT, { closed: true });
  }
  // Doors and windows of the front and the outer side.
  for (const F of [S, O]) {
    const u = F === S ? m : HZ;
    if (detail === 0) {
      flat(out, 'glass', F, u - 1.2, u + 1.2, 11.5, 16.2, 0.14, GLASS);
      flat(out, 'glass', F, u - 1.2, u + 1.2, F === S ? 0 : 2.4, F === S ? 3.6 : 7.6, 0.14, F === S ? DOOR : GLASS);
      continue;
    }
    gothic(out, F, u, 11.45, 2.75, 5.5, detail, { bars: 2 });
    if (detail > 1) {
      hood(out, F, u, 2.35, 14.3, 19, 0.42, detail, { fill: false });
      if (detail === 3)
        for (let i = 0; i < 12; i++) {
          const a = 1 + ((F.length - 2) * i) / 11;
          if (Math.abs(a - u) > 0.75) fbox(out, 'trim', F, a - 0.07, a + 0.07, L2, L2 + 1.2, 0, 0.15, TRIM);
        }
      for (const s of [-1, 1]) for (const t of [-0.22, 0.22]) flat(out, 'glass', F, u + s * 2.1 + t - 0.11, u + s * 2.1 + t + 0.11, 21.3, 22.7, 0.08, DARK);
      if (detail === 3) for (let i = 0; i < 9; i++) flat(out, 'trim', F, 1 + ((F.length - 2) * i) / 9 + 0.1, 1 + ((F.length - 2) * (i + 1)) / 9 - 0.1, L1 + 0.15, L1 + 0.6, 0.28, DEEP);
    }
    if (F === O) gothic(out, F, u, 2.35, 2.8, 6.3, detail, { bars: 2 });
    else if (detail === 1) arched(out, F, u, 0, 2.8, 5.8, 1, { head: 'pointed', rise: 2, glass: DOOR });
    else {
      // The side door stands in a shallow gabled porch.
      const half = 2.55,
        G = { ...F, P: (a, y, d = 0) => F.P(a, y, d + 0.75) },
        k = (9 - 4.6) / half;
      archway(out, 'stone', G, u - half, u + half, -1.6, (a) => 9 - Math.abs(a - u) * k, u, 1.75, 3.1, -0.3, 0, detail === 3 ? 12 : 6, STONE, { head: 'pointed', rise: 1.75 * 1.45, through: TRIM });
      for (const s of [-1, 1]) {
        const q = [G.P(u + s * half, -1.6, 0), G.P(u + s * half, -1.6, -0.8), G.P(u + s * half, 4.6, -0.8), G.P(u + s * half, 4.6, 0)];
        quad4(out, 'stone', ...(s > 0 ? q : q.reverse()), STONE);
      }
      portal(out, G, u, detail === 3 ? [1.75, 1.6, 1.42, 1.25] : [1.75, 1.25], 3.1, 3.4, detail === 3 ? [-0.2, -0.32, -0.46, -0.62] : [-0.3, -0.62], detail);
      hood(out, G, u, half + 0.1, 4.45, 9, 0.24, detail, { fill: false });
    }
  }
  belfry(out, [cx, CZ], detail);
}
/** The octagon: tall openings under gables, corner pinnacles, parapet, spire and gilded cross. */
function belfry(out, c, detail) {
  const n = 8,
    tan = Math.tan(Math.PI / 8),
    cos = Math.cos(Math.PI / 8),
    o = { rotation: Math.PI / 8 };
  const ring = (slot, layers, color, opts = {}) => lathe(out, slot, c, layers.map(([y, r]) => [y, r / cos, r / cos]), n, color, { ...o, ...opts });
  if (detail === 0) {
    ring('stone', [[L3 - 0.1, 3.7], [36.4, 3.45], [38.7, 3.1]], STONE, { capTop: false });
  } else {
    ring('stone', [[L3 - 0.1, 3.65], [36.2, 3.5]], STONE);
    ring('stone', [[36.1, 3.2], [38.7, 3.15]], STONE, { capTop: false });
    ring('trim', detail > 1 ? [[38.35, 3.1], [38.5, 3.4], [38.8, 3.4], [38.95, 2.8]] : [[38.4, 3.35], [38.9, 3.35]], LIGHT, { capBottom: true });
  }
  ring('roof', detail > 1 ? [[38.6, 3.02], [39.6, 2.85], [56, 0.42]] : [[38.6, 3], [56.2, 0.4]], RED, { capTop: false });
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2,
      r = 3.62,
      F = facade([c[0] + r * Math.sin(a), c[1] + r * Math.cos(a)], [Math.cos(a), -Math.sin(a)]);
    if (detail === 0) {
      flat(out, 'glass', F, -0.95, 0.95, 24.2, 32.8, 0.14, DARK);
      continue;
    }
    if (detail === 1) {
      arched(out, F, 0, 23.9, 2, 9.4, 1, { head: 'pointed', rise: 1.7, glass: DARK });
      fan(out, 'trim', [F.P(-1.45, 33.4, 0.2), F.P(1.45, 33.4, 0.2), F.P(0, 36.9, 0.2)], LIGHT);
      continue;
    }
    gothic(out, F, 0, 23.9, 2, 9.4, detail, { lights: 2, edge: 0.24, ring: 0, glass: DARK, sill: false, rise: 1.8 });
    fbox(out, 'trim', F, -1, 1, 27.9, 28.25, 0, 0.22, TRIM, { bottom: true });
    if (detail === 3) for (const y of [25.3, 26.6]) flat(out, 'trim', F, -1, 1, y, y + 0.09, 0.12, TRIM);
    hood(out, F, 0, 1.46, 32.9, 36.8, 0.3, detail, { bar: 0.17 });
    if (detail === 3) disc(out, 'trim', F, 0, 34.55, 0.36, 0.1, 0.2, 8, DEEP);
    // Shaft on the corner, running up into a post of the parapet.
    const b = a + Math.PI / 8,
      R = 3.62 / cos,
      p = [c[0] + R * Math.sin(b), c[1] + R * Math.cos(b)],
      q = [c[0] + 3.45 * Math.sin(b), c[1] + 3.45 * Math.cos(b)];
    lathe(out, 'trim', p, [[L3, 0.24, 0.24], [35.2, 0.2, 0.2], [36, 0, 0]], 4, TRIM, { rotation: -b });
    lathe(out, 'trim', q, [[35.8, 0.3, 0.3], [39.3, 0.26, 0.26], [39.5, 0.36, 0.36], [39.75, 0.1, 0.1]], 4, LIGHT, { rotation: -b });
  }
  // Pinnacles on the corners of the square below.
  if (detail > 0)
    for (const sx of [-1, 1])
      for (const sz of [-1, 1]) {
        const x = c[0] + sx * 3.25,
          z = c[1] + sz * 3.7;
        if (detail === 1) {
          abox(out, 'stone', [x - 0.6, L3, z - 0.6], [x + 0.6, 27, z + 0.6], STONE, { bottom: false });
          lathe(out, 'trim', [x, z], [[26.9, 0.7, 0.7], [31, 0.05, 0.05]], 4, LIGHT, { rotation: Math.PI / 4 });
          continue;
        }
        abox(out, 'stone', [x - 0.72, L3, z - 0.72], [x + 0.72, 25.9, z + 0.72], STONE, { bottom: false });
        for (const F of faces(x - 0.72, x + 0.72, z - 0.72, z + 0.72)) gablet(out, F, 0.72, 1.44, 25.75, 26.8, -0.7, 0.08, LIGHT);
        abox(out, 'stone', [x - 0.46, 25.8, z - 0.46], [x + 0.46, 28.4, z + 0.46], STONE, { bottom: false });
        for (const F of faces(x - 0.46, x + 0.46, z - 0.46, z + 0.46)) gablet(out, F, 0.46, 0.92, 28.3, 29.1, -0.45, 0.07, LIGHT);
        lathe(out, 'trim', [x, z], [[28.3, 0.36, 0.36], [31.2, 0.07, 0.07], [31.3, 0.18, 0.18], [31.5, 0.18, 0.18], [31.65, 0, 0]], 4, LIGHT, { rotation: Math.PI / 4 });
      }
  if (detail > 1) {
    // Ribs of the spire.
    for (let i = 0; i < 8; i++) {
      const b = ((i + 0.5) / 8) * Math.PI * 2;
      const at = (r, y) => [c[0] + (r / cos) * Math.sin(b), y, c[1] + (r / cos) * Math.cos(b)];
      beam(out, 'roof', at(2.86, 39.6), at(0.42, 56), 0.17, 0.17, TILE);
    }
  }
  ring('lead', [[55.9, 0.4], [56.1, 0.58], [56.5, 0.55], [56.75, 0.2]], detail > 1 ? LEAD : LEAD, { capBottom: true });
  const [x, z] = c;
  const t = detail < 2 ? 0.2 : 0.14;
  abox(out, 'trim', [x - t, 56.6, z - t], [x + t, 59.6, z + t], GOLD);
  abox(out, 'trim', [x - 0.9, 58.35, z - t], [x + 0.9, 58.35 + 2 * t, z + t], GOLD);
}

/** The middle of the west front: porch, rose window, blind arcade and gable. */
function front(out, detail) {
  const F = wallFace([-3.95, FZ], [3.95, FZ]),
    m = 3.95;
  flat(out, 'stone', F, 0, 2 * m, -1.6, 20.3, 0, STONE);
  // Gable standing free above the roof line behind it.
  const k = (26.1 - 20.2) / 3.6;
  for (const [d, rev] of [[0.1, false], [-0.6, true]]) {
    const p = [F.P(m - 3.6, 20.2, d), F.P(m + 3.6, 20.2, d), F.P(m, 26.1, d)];
    tri(out, 'stone', ...(rev ? p.reverse() : p), STONE);
  }
  if (detail < 2) for (const s of [-1, 1]) {
    const q = [F.P(m + s * 3.6, 20.2, 0.1), F.P(m + s * 3.6, 20.2, -0.6), F.P(m, 26.1, -0.6), F.P(m, 26.1, 0.1)];
    quad4(out, 'trim', ...(s > 0 ? q : q.reverse()), LIGHT);
  } else {
    hood(out, F, m, 3.7, 26.1 - 3.7 * k, 26.1, 0.4, detail, { fill: false, bar: 0.26 });
    for (const s of [-1, 1]) {
      const q = [F.P(m + s * 3.6, 20.2, 0), F.P(m + s * 3.6, 20.2, -0.6), F.P(m, 26.1, -0.6), F.P(m, 26.1, 0)];
      quad4(out, 'trim', ...(s > 0 ? q : q.reverse()), LIGHT);
    }
    // Finial cross and the openwork parapet beside the gable.
    fbox(out, 'trim', F, m - 0.2, m + 0.2, 26.4, 28.9, -0.1, 0.25, LIGHT);
    fbox(out, 'trim', F, m - 0.68, m + 0.68, 27.95, 28.4, -0.08, 0.23, LIGHT, { bottom: true });
    fbox(out, 'trim', F, m - 0.42, m + 0.42, 26.75, 27.1, -0.2, 0.35, LIGHT, { bottom: true });
    for (const s of [-1, 1]) {
      const [a, b] = s < 0 ? [0, 2.4] : [2 * m - 2.4, 2 * m];
      fbox(out, 'trim', F, a, b, 22.75, 23.15, -0.7, -0.35, LIGHT, { bottom: true });
      fbox(out, 'trim', F, a, b, 20, 20.6, -0.7, -0.35, TRIM);
      for (let i = 0; i < 5; i++) fbox(out, 'trim', F, a + 0.2 + i * 0.5 - 0.07, a + 0.2 + i * 0.5 + 0.07, 20.5, 22.8, -0.6, -0.45, LIGHT);
    }
    niche(out, { ...F, P: (a, y, d = 0) => F.P(m + (a - m) * 1.5, 21 + (y - 21) * 1.15, d + 0.1) }, m, 20.9, detail);
  }
  // Blind arcade.
  if (detail > 0) fbox(out, 'trim', F, 0.4, 2 * m - 0.4, 19.95, 20.25, -0.1, 0.36, LIGHT, { bottom: true });
  if (detail > 1) {
    fbox(out, 'trim', F, 0.4, 2 * m - 0.4, L2 - 0.2, L2, -0.1, 0.3, LIGHT, { bottom: true });
    for (let i = 0; i <= 10; i++) fbox(out, 'trim', F, 0.42 + i * 0.695, 0.54 + i * 0.695, L2 - 0.05, 20, 0, 0.18, LIGHT);
    if (detail === 3) for (let i = 0; i < 10; i++) gablet(out, F, 0.83 + i * 0.695, 0.56, 19.5, 19.95, -0.05, 0.14, LIGHT);
  }
  // Rose: a carved stone wheel with its lights.
  const y = 14.3;
  if (detail < 2) disc(out, 'glass', F, m, y, 3, 0, 0.14, detail ? 12 : 8, GLASS);
  else {
    for (const [a, b, c, e] of [[-3.45, 3.45, 17.45, 17.75], [-3.45, 3.45, 10.85, 11.15], [-3.45, -3.2, 11.1, 17.5], [3.2, 3.45, 11.1, 17.5]]) fbox(out, 'trim', F, m + a, m + b, c, e, 0, 0.2, TRIM, { bottom: true });
    const K = detail === 3 ? 36 : 20;
    disc(out, 'trim', F, m, y, 3.15, 0, 0.12, K, LIGHT);
    const spot = (r, a, s, w) => fan(out, 'glass', Array.from({ length: w }, (_, i) => { const v = (i / w) * Math.PI * 2; return F.P(m + r * Math.cos(a) + s * Math.cos(v), y + r * Math.sin(a) + s * Math.sin(v), 0.22); }), GLASS);
    for (let i = 0; i < 12; i++) {
      const a = ((i + 0.5) / 12) * Math.PI * 2,
        [c, s] = [Math.cos(a), Math.sin(a)];
      const at = (r, w) => F.P(m + c * r - s * w, y + s * r + c * w, 0.22);
      fan(out, 'glass', [at(0.55, -0.05), at(1.62, -0.3), at(1.85, -0.26), at(2.02, 0), at(1.85, 0.26), at(1.62, 0.3), at(0.55, 0.05)], GLASS);
      if (detail === 3)
        for (const t of [0, 1, 2]) {
          const v = a + (t * Math.PI * 2) / 3,
            px = 2.42 * c + 0.15 * Math.cos(v),
            py = 2.42 * s + 0.15 * Math.sin(v);
          fan(out, 'glass', Array.from({ length: 6 }, (_, j) => { const w = (j / 6) * Math.PI * 2; return F.P(m + px + 0.14 * Math.cos(w), y + py + 0.14 * Math.sin(w), 0.22); }), GLASS);
        }
      else spot(2.42, a, 0.28, 6);
      const b = (i / 12) * Math.PI * 2;
      if (detail === 3) spot(2.78, b, 0.2, 6);
    }
    disc(out, 'trim', F, m, y, 0.42, 0.1, 0.4, detail === 3 ? 12 : 8, LIGHT);
    fbox(out, 'trim', F, 0.4, 2 * m - 0.4, L1, L1 + 0.75, -0.1, 0.22, TRIM, { bottom: true });
  }
  // Great porch.
  const G = { ...F, P: (a, b, d = 0) => F.P(a, b, d + 1.4) },
    half = 3.3,
    top = (a) => 12.2 - (Math.abs(a - m) * 5.8) / half;
  if (detail < 2) {
    const p = [[m - half, -1.6], [m + half, -1.6], [m + half, 6.4], [m, 12.2], [m - half, 6.4]];
    fan(out, 'stone', p.map(([a, b]) => G.P(a, b, 0)), STONE);
    for (let i = 1; i < 5; i++) quad4(out, i === 1 || i === 4 ? 'stone' : 'trim', G.P(...p[i], 0), G.P(...p[i], -1.5), G.P(...p[(i + 1) % 5], -1.5), G.P(...p[(i + 1) % 5], 0), i === 1 || i === 4 ? STONE : LIGHT);
    if (detail) arched(out, G, m, 0, 4, 7.8, 1, { head: 'pointed', rise: 3.2, glass: DOOR });
    else flat(out, 'glass', G, m - 1.6, m + 1.6, 0, 6, 0.12, DOOR);
    return;
  }
  archway(out, 'stone', G, m - half, m + half, -1.6, top, m, 2.85, 4.5, -0.45, 0, detail === 3 ? 14 : 8, STONE, { head: 'pointed', rise: 2.85 * 1.45, through: TRIM });
  for (const s of [-1, 1]) {
    const q = [G.P(m + s * half, -1.6, 0), G.P(m + s * half, -1.6, -1.5), G.P(m + s * half, 6.4, -1.5), G.P(m + s * half, 6.4, 0)];
    quad4(out, 'stone', ...(s > 0 ? q : q.reverse()), STONE);
    const t = [G.P(m + s * half, 6.4, 0), G.P(m + s * half, 6.4, -1.5), G.P(m, 12.2, -1.5), G.P(m, 12.2, 0)];
    quad4(out, 'lead', ...(s > 0 ? t : t.reverse()), LEAD);
  }
  portal(out, G, m, detail === 3 ? [2.85, 2.6, 2.35, 2.1, 1.85] : [2.85, 2.35, 1.85], 4.5, 4.05, detail === 3 ? [-0.3, -0.5, -0.72, -0.94, -1.2] : [-0.45, -0.85, -1.2], detail);
  hood(out, G, m, half + 0.1, 6.25, 12.2, 0.3, detail, { fill: false, bar: 0.28 });
  if (detail === 3) {
    disc(out, 'trim', G, m, 9.85, 0.62, -0.02, 0.14, 12, DEEP);
    for (const s of [-1, 1]) for (const [u, w] of [[2.72, 0.3], [2.47, 0.52], [2.22, 0.74]]) { const [x, , z] = G.P(m + s * u, 0, -w + 0.12); lathe(out, 'trim', [x, z], [[0.9, 0.1, 0.1], [1.9, 0.08, 0.08], [2.05, 0.11, 0.11], [2.2, 0.05, 0.05], [2.35, 0.07, 0.07], [2.45, 0.03, 0.03]], 6, LIGHT); }
  }
}

/** A lean-to roof between an outer and an inner line, with its gutter. */
function leanTo(out, outer, inner, y0, y1, detail) {
  for (let i = 0; i + 1 < outer.length; i++) {
    const [a, b, c, d] = [outer[i], outer[i + 1], inner[i + 1], inner[i]];
    quad4(out, 'lead', [a[0], y0, a[1]], [b[0], y0, b[1]], [c[0], y1, c[1]], [d[0], y1, d[1]], FLAT);
    if (detail > 0) quad4(out, 'lead', [a[0], y0 - 0.35, a[1]], [b[0], y0 - 0.35, b[1]], [b[0], y0, b[1]], [a[0], y0, a[1]], LEAD);
    if (detail > 1) {
      const F = wallFace(a, b);
      quad4(out, 'lead', F.P(0, y0 - 0.35, -0.5), F.P(F.length, y0 - 0.35, -0.5), F.P(F.length, y0 - 0.35, 0), F.P(0, y0 - 0.35, 0), LEAD);
    }
  }
}
/** Nave, transepts, choir and everything low around them. */
function body(out, detail) {
  // Tall cross.
  const cross = [[N, CZ], [TX, CZ]];
  void cross;
  const tall = [[N, FZ - 0.2], [N, T1], [TX, T1], [TX, T0], [N, T0], [N, -15.6], [2.6, -18.8], [-2.6, -18.8], [-N, -15.6], [-N, T0], [-TX, T0], [-TX, T1], [-N, T1], [-N, FZ - 0.2]];
  const ring = outwardRing(tall);
  extrude(out, 'stone', ring, -1.6, EAVE, STONE, { top: false });
  // Roofs: nave and choir on one ridge, transepts across it.
  const over = 0.45,
    e = EAVE - 0.05,
    rx = N + over;
  const roof = (...p) => fan(out, 'roof', p, TILE);
  const apex = [0, RIDGE, -13.6];
  for (const s of [-1, 1]) {
    const side = (...p) => roof(...(s > 0 ? p : p.reverse()));
    side([s * rx, e, FZ - 0.6], [s * rx, e, -15.8], apex, [0, RIDGE, 28.6]);
    side([s * rx, e, -15.8], [s * 2.85, e, -19.3], apex);
  }
  roof([2.85, e, -19.3], [-2.85, e, -19.3], apex);
  roof([-rx, e, FZ - 0.6], [rx, e, FZ - 0.6], [0, RIDGE, 28.6]);
  const mid = (T0 + T1) / 2,
    h = (T1 - T0) / 2;
  for (const s of [-1, 1]) {
    const F = s > 0 ? wallFace([TX, T1], [TX, T0]) : wallFace([-TX, T0], [-TX, T1]);
    const put = (...p) => roof(...(s > 0 ? p : p.reverse()));
    put([0, e, T1 + over], [s * (TX - 0.3), e, T1 + over], [s * (TX - 0.3), RIDGE, mid], [0, RIDGE, mid]);
    put([s * (TX - 0.3), e, T0 - over], [0, e, T0 - over], [0, RIDGE, mid], [s * (TX - 0.3), RIDGE, mid]);
    // Gable wall.
    const g = [[0, EAVE - 0.1], [2 * h, EAVE - 0.1], [2 * h, 20.3], [h, 28.7], [0, 20.3]];
    fan(out, 'stone', g.map(([a, b]) => F.P(a, b, 0)), STONE);
    fan(out, 'stone', g.map(([a, b]) => F.P(a, b, -0.7)).reverse(), STONE);
    for (const [a, b] of [[1, 2], [2, 3], [3, 4], [4, 0]]) quad4(out, a === 2 || a === 3 ? 'trim' : 'stone', F.P(...g[a], 0), F.P(...g[a], -0.7), F.P(...g[b], -0.7), F.P(...g[b], 0), a === 2 || a === 3 ? LIGHT : STONE);
    transept(out, F, h, detail);
  }
  if (detail > 0) {
    // Gutters.
    const line = outwardRing([[rx, FZ - 0.6], [rx, T1 + over], [TX - 0.5, T1 + over], [TX - 0.5, T0 - over], [rx, T0 - over], [rx, -15.8], [2.85, -19.3], [-2.85, -19.3], [-rx, -15.8], [-rx, T0 - over], [-TX + 0.5, T0 - over], [-TX + 0.5, T1 + over], [-rx, T1 + over], [-rx, FZ - 0.6]]);
    for (let i = 0; i < line.length; i++) {
      const [a, b] = [line[i], line[(i + 1) % line.length]];
      if (Math.abs(a[0]) === TX - 0.5 && a[0] === b[0]) continue;
      if (a[1] > 30 && b[1] > 30) continue;
      const F = wallFace(a, b);
      fbox(out, 'lead', F, 0, F.length, EAVE - 0.4, EAVE + 0.02, -0.5, 0.06, LEAD, { bottom: detail > 1 });
    }
  }
  for (const s of [-1, 1]) {
    const flip = (p) => (s > 0 ? p : p.slice().reverse()).map(([x, z]) => [s * x, z]);
    const wall = (a, b) => (s > 0 ? wallFace([a[0], a[1]], [b[0], b[1]]) : wallFace([-b[0], b[1]], [-a[0], a[1]]));
    // Aisle.
    const top = CZ - HZ + 0.1;
    const box = outwardRing(flip([[A, top], [A, T1 - 0.1], [N - 0.1, T1 - 0.1], [N - 0.1, top]]));
    extrude(out, 'stone', box, -1.6, 9.8, STONE, { top: false });
    leanTo(out, flip([[A + 0.4, top], [A + 0.4, T1]]), flip([[N, top], [N, T1]]), 9.85, 11.7, detail);
    const L = wall([A, top], [A, T1]),
      C = wall([N, top], [N, T1]);
    [22.4, 18.05, 13.5, 8.9, 4.45].forEach((z, i) => {
      const u = s > 0 ? top - z : z - T1;
      if (i === 0 && detail === 0) return;
      const shown = i > 0 || detail > 1;
      if (detail === 0) {
        flat(out, 'glass', L, u - 1.1, u + 1.1, 3, 7.9, 0.14, GLASS);
        flat(out, 'glass', C, u - 1.05, u + 1.05, 12.7, 17.4, 0.14, GLASS);
        return;
      }
      if (shown) gothic(out, L, u, 2.8, 2.65, 6, detail, { bars: 2 });
      gothic(out, C, u, 12.6, 2.6, 5.7, detail, { bars: 2 });
      if (i > 0) {
        const v = u + (s > 0 ? -1 : 1) * (i === 1 ? 2.18 : 2.28);
        slope(out, 'stone', L, v - 0.4, v + 0.4, -1.6, 4.9, 5.5, -0.2, 0.9, STONE);
        slope(out, 'stone', L, v - 0.4, v + 0.4, 5, 8.4, 8.8, -0.2, 0.5, STONE);
      }
    });
    if (detail > 1) fbox(out, 'trim', L, 0, L.length, -1.6, 0.7, -0.1, 0.16, LIGHT);
    // Clerestory of the choir and of the transept sides.
    const Q = wall([N, T0], [N, -15.6]);
    for (const z of [10.9, 14.1]) {
      const u = s > 0 ? z + T0 : Q.length - (z + T0);
      if (detail === 0) flat(out, 'glass', Q, u - 0.8, u + 0.8, 12.6, 17.2, 0.14, GLASS);
      else gothic(out, Q, u, 12.4, 1.95, 5.8, detail, { bars: 2, lights: 2 });
    }
    const V = wall([N, -15.6], [2.6, -18.8]);
    if (detail > 0) gothic(out, V, V.length / 2, 12.4, 2.1, 5.8, detail, { bars: 2, lights: 2 });
    if (detail > 0)
      for (const [a, b] of [[[N, T1], [TX, T1]], [[TX, T0], [N, T0]]]) {
        const K = wall(a, b),
          at = (x) => (a[0] < b[0] ? (s > 0 ? x - N : TX - x) : s > 0 ? TX - x : x - N);
        for (const x of [8.4, 13.2]) {
          gothic(out, K, at(x), 12.6, 2.6, 5.7, detail, { bars: 2 });
          if (a[1] > 0 && x > 10) gothic(out, K, at(x + 0.2), 2.8, 2.4, 6, detail, { bars: 2 });
        }
      }
    // Low ring round the choir.
    const outer = [[10.2, T0 + 0.1], [10.2, -17.2], [5.6, -22.9], [0, -22.9]],
      inner = [[N, T0 + 0.1], [N, -15.6], [2.6, -18.8], [0, -18.8]];
    extrude(out, 'stone', outwardRing(flip([...outer, [0, T0 + 0.1]])), -1.6, 9.6, STONE, { top: false });
    leanTo(out, flip(outer.map(([x, z], i) => (i === 0 ? [x + 0.4, z] : i === 1 ? [x + 0.4, z - 0.15] : [x + (i === 2 ? 0.2 : 0), z - 0.4]))), flip(inner), 9.65, 11.6, detail);
    const J = wall([10.2, T0], [10.2, -17.2]),
      M = wall([10.2, -17.2], [5.6, -22.9]);
    if (detail > 0) {
      gothic(out, M, M.length / 2, 5.3, 2.3, 3.9, detail, { bars: 0 });
      gothic(out, J, s > 0 ? J.length - 2.1 : 2.1, 5.7, 2.6, 2.6, detail, { rise: 1.9, ring: 0.3 });
    }
    chapel(out, [s * 13.4, -12.5], s, detail);
    // Sacristy.
    const X1 = s > 0 ? 15.6 : 16.3,
      B = [s > 0 ? 4.2 : -X1, s > 0 ? X1 : -4.6, -24.5, -15.4];
    extrude(out, 'stone', rect(...B), -1.6, 4.9, STONE, { top: false });
    abox(out, 'lead', [B[0] - 0.35, 4.85, B[2] - 0.35], [B[1] + 0.35, 5.2, B[3] + 0.1], LEAD);
    const f = faces(...B),
      O = s > 0 ? f[1] : f[3];
    const wins = [[O, 2], [O, 6.6], [f[2], 1.9], [f[2], 5.4], [f[2], 8.8]];
    for (const [F, u] of wins) if (detail > 0) gothic(out, F, u, 1.4, 1, 2.6, detail, { lights: 1, ring: 0, bars: 1 });
    if (detail > 1) {
      if (s > 0) {
        arched(out, O, 4.3, 0.5, 1.15, 3.3, detail, { head: 'pointed', rise: 0.9, glass: DOOR, pane: 'trim', bars: 0, sill: false, frame: TRIM });
        fbox(out, 'trim', O, 3, 5.6, -1.6, 0.45, 0, 1.6, STEP);
        fbox(out, 'trim', O, 5.55, 5.85, -1.6, 1.35, 0, 1.7, LIGHT);
      }
      for (const [F, u] of [[O, 0.5], [O, O.length - 0.5], [f[2], 0.5], [f[2], f[2].length - 0.5]]) slope(out, 'stone', F, u - 0.42, u + 0.42, -1.6, 3.4, 4.1, -0.2, 0.62, STONE);
      for (const F of [O, f[2]]) fbox(out, 'trim', F, 0, F.length, -1.6, 0.4, -0.1, 0.14, LIGHT);
    }
  }
  // Middle window of the apse.
  const Z = wallFace([2.6, -18.8], [-2.6, -18.8]);
  if (detail > 0) gothic(out, Z, 2.6, 12.4, 2.1, 5.8, detail, { bars: 2, lights: 2 });
  const Y = wallFace([5.6, -22.9], [-5.6, -22.9]);
  if (detail > 0) for (const u of [3.2, 8]) gothic(out, Y, u, 5.6, 2.2, 3.4, detail, {});
}
/** The show front of a transept: great window, door in a gabled porch, corner buttresses. */
function transept(out, F, h, detail) {
  if (detail === 0) {
    flat(out, 'glass', F, h - 1.7, h + 1.7, 8.9, 16.6, 0.14, GLASS);
    return flat(out, 'glass', F, h - 1, h + 1, 0, 3.6, 0.14, DOOR);
  }
  gothic(out, F, h, 8.6, 4.3, 9.6, detail, { lights: 4, bars: 3, rise: 3.7, edge: 0.3 });
  if (detail === 3)
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const at = (r, w) => F.P(h + Math.cos(a) * r - Math.sin(a) * w, 15.95 + Math.sin(a) * r + Math.cos(a) * w, 0.13);
      quad4(out, 'trim', at(0.15, -0.05), at(0.85, -0.05), at(0.85, 0.05), at(0.15, 0.05), TRIM);
    }
  for (const u of [0.55, 2 * h - 0.55]) {
    slope(out, 'stone', F, u - 0.8, u + 0.8, -1.6, 3.6, 4.3, -0.9, 1.25, STONE);
    slope(out, 'stone', F, u - 0.8, u + 0.8, 3.7, 9.4, 10.2, -0.9, 0.9, STONE);
    slope(out, 'stone', F, u - 0.75, u + 0.75, 9.5, 16, 16.8, -0.9, 0.55, STONE);
    fbox(out, 'stone', F, u - 0.7, u + 0.7, 16, 21.7, -1.1, 0.3, STONE);
    if (detail > 1) {
      gablet(out, F, u, 1.6, 21.6, 23.1, -1.2, 0.42, LIGHT);
      const [x, , z] = F.P(u, 0, -0.4);
      lathe(out, 'trim', [x, z], [[22.2, 0.4, 0.4], [24.5, 0.06, 0.06], [24.6, 0.16, 0.16], [24.8, 0, 0]], 4, LIGHT, { rotation: Math.PI / 4 });
    } else gablet(out, F, u, 1.5, 21.6, 23.4, -1.1, 0.35, LIGHT);
  }
  if (detail < 2) {
    arched(out, F, h, 0, 2.7, 5.4, 1, { head: 'pointed', rise: 2, glass: DOOR });
    return;
  }
  hood(out, F, h, h - 0.2, 20.5, 28.75, 0.3, detail, { fill: false, bar: 0.2 });
  disc(out, 'trim', F, h, 23.4, 1.05, 0, 0.2, detail === 3 ? 20 : 12, LIGHT);
  for (let i = 0; i < 4; i++) {
    const a = ((i + 0.5) / 4) * Math.PI * 2;
    disc(out, 'trim', F, h + 0.42 * Math.cos(a), 23.4 + 0.42 * Math.sin(a), 0.3, 0.15, 0.27, detail === 3 ? 10 : 6, DEEP);
  }
  fbox(out, 'trim', F, 1.3, 2 * h - 1.3, 7.95, 8.25, -0.1, 0.25, LIGHT, { bottom: true });
  for (const [a, b] of [[0, h - 2.1], [h + 2.1, 2 * h]]) fbox(out, 'trim', F, a, b, -1.6, 0.6, -0.1, 0.16, LIGHT);
  fbox(out, 'trim', F, h - 2.6, h + 2.6, -1.6, 0.01, 0, 2, STEP);
  const G = { ...F, P: (a, b, d = 0) => F.P(a, b, d + 0.55) },
    half = 2.15,
    k = (7.4 - 3.4) / half;
  archway(out, 'stone', G, h - half, h + half, -1.6, (a) => 7.4 - Math.abs(a - h) * k, h, 1.7, 2.7, -0.25, 0, detail === 3 ? 12 : 6, STONE, { head: 'pointed', rise: 1.7 * 1.45, through: TRIM });
  for (const s of [-1, 1]) {
    const q = [G.P(h + s * half, -1.6, 0), G.P(h + s * half, -1.6, -0.6), G.P(h + s * half, 3.4, -0.6), G.P(h + s * half, 3.4, 0)];
    quad4(out, 'stone', ...(s > 0 ? q : q.reverse()), STONE);
  }
  portal(out, G, h, detail === 3 ? [1.7, 1.52, 1.33, 1.15] : [1.7, 1.15], 2.7, 2.65, detail === 3 ? [-0.14, -0.24, -0.34, -0.45] : [-0.25, -0.45], detail);
  hood(out, G, h, half + 0.1, 3.3, 7.4, 0.2, detail, { fill: false, bar: 0.18 });
  for (const s of [-1, 1]) gothic(out, F, h + s * 3.25, 1.9, 0.85, 2.3, detail, { lights: 1, ring: 0 });
}
/** Octagonal corner chapel under a tiled tent roof. */
function chapel(out, c, s, detail) {
  const R = 3.5,
    cos = Math.cos(Math.PI / 8),
    o = { rotation: Math.PI / 8 };
  lathe(out, 'stone', c, [[-1.6, R / cos, R / cos], [9.6, R / cos, R / cos]], 8, STONE, { ...o, capTop: false });
  if (detail > 0) lathe(out, 'lead', c, [[9.35, (R + 0.45) / cos, (R + 0.45) / cos], [9.7, (R + 0.45) / cos, (R + 0.45) / cos], [10.3, (R - 0.1) / cos, (R - 0.1) / cos]], 8, LEAD, { ...o, capBottom: true, capTop: false });
  lathe(out, 'roof', c, [[detail ? 10.25 : 9.5, (R + (detail ? 0 : 0.4)) / cos, (R + (detail ? 0 : 0.4)) / cos], [16.6, 0.05, 0.05]], 8, TILE, { ...o, capTop: false });
  if (detail === 0) return;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2,
      n = [Math.sin(a), Math.cos(a)];
    if (n[0] * s < -0.1 || n[1] > 0.5) continue;
    const F = facade([c[0] + R * n[0], c[1] + R * n[1]], [Math.cos(a), -Math.sin(a)]);
    gothic(out, F, 0, 5.2, 1.7, 3.7, detail, { lights: 2, bars: 1, ring: 0.26 });
    if (detail > 1) {
      const b = a + (Math.PI / 8) * (s > 0 ? 1 : -1),
        q = R / cos,
        H = facade([c[0] + q * Math.sin(b), c[1] + q * Math.cos(b)], [Math.cos(b), -Math.sin(b)]);
      slope(out, 'stone', H, -0.35, 0.35, -1.6, 4.2, 4.8, -0.4, 0.6, STONE);
      slope(out, 'stone', H, -0.35, 0.35, 4.3, 8, 8.5, -0.4, 0.32, STONE);
    }
  }
}
/** The landing before the doors and the head of the street stairs. */
function terrace(out, detail) {
  abox(out, 'trim', [-5.2, -1.6, FZ + 0.9], [5.2, 0.02, 36.9], STEP, { bottom: false });
  for (const s of [-1, 1]) abox(out, 'trim', [Math.min(s * 5.1, s * 13.2), -1.6, FZ - 0.4], [Math.max(s * 5.1, s * 13.2), 0.01, 35.7], STEP, { bottom: false });
  if (detail < 2) return;
  const F = wallFace([-4.6, 36.9], [4.6, 36.9]);
  steps(out, 'trim', F, 0, 9.2, -1.5, 0, 0, 3.4, detail, STEP, { foot: -2, rise: 0.167 });
  for (const s of [-1, 1]) {
    abox(out, 'trim', [Math.min(s * 4.6, s * 5.1), -2, 36.7], [Math.max(s * 4.6, s * 5.1), 0.35, 40.4], LIGHT);
    const [x, z] = [s * 4.85, 36.4];
    lathe(out, 'trim', [x, z], [[0, 0.24, 0.24], [0.5, 0.2, 0.2], [0.6, 0.07, 0.07], [3.1, 0.06, 0.06], [3.2, 0.16, 0.16]], detail === 3 ? 8 : 5, IRON);
    lathe(out, 'trim', [x, z], [[3.2, 0.13, 0.13], [3.6, 0.21, 0.21], [3.8, 0.12, 0.12], [3.95, 0, 0]], detail === 3 ? 8 : 5, rgb('dcd8cc'));
  }
}
function build(out, detail) {
  body(out, detail);
  front(out, detail);
  steeple(out, -1, detail);
  steeple(out, 1, detail);
  terrace(out, detail);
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
