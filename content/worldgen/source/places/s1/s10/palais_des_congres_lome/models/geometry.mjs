/**
 * Palais des congrès de Lomé, measured from four open photographs of 2025 that were solved against
 * the mapped three-armed outline: a glazed floor between two marble bands on free columns, the
 * assembly hall with its folded roof above the middle, the stage tower, and the horned canopy.
 */
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { quad4, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import site from './site-controls.json' with { type: 'json' };

export const surfaces = {
  concrete: { graph: 'concrete_panel', slot: 'wall', roughness: 0.8, metallic: 0 },
  base: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.87, metallic: 0 },
  trim: { graph: 'metal_painted', slot: 'trim', roughness: 0.6, metallic: 0.1 },
  roof: { graph: 'metal_standing_seam', slot: 'roof', roughness: 0.72, metallic: 0.15 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.3, metallic: 0.2 },
};
const marble = [0.8, 0.8, 0.78],
  marbleShade = [0.7, 0.7, 0.68],
  soffit = [0.66, 0.64, 0.59],
  relief = [0.74, 0.54, 0.44],
  reliefDark = [0.64, 0.45, 0.36],
  white = [0.88, 0.9, 0.9],
  hallWall = [0.72, 0.77, 0.8],
  hallGrey = [0.56, 0.6, 0.62],
  roofGrey = [0.4, 0.39, 0.375],
  deckGrey = [0.62, 0.62, 0.6],
  gable = [0.17, 0.17, 0.17],
  frame = [0.12, 0.17, 0.22],
  dark = [0.09, 0.12, 0.14],
  beam = [0.32, 0.36, 0.38],
  steel = [0.8, 0.82, 0.84],
  paving = [0.6, 0.58, 0.54];
const panes = [
  [0.3, 0.49, 0.65],
  [0.35, 0.55, 0.71],
  [0.27, 0.45, 0.61],
  [0.4, 0.59, 0.73],
];
const lobby = [
  [0.2, 0.31, 0.39],
  [0.31, 0.45, 0.55],
  [0.13, 0.2, 0.25],
];

/** Axis of symmetry of the mapped outline: s to the south arm, t towards the forecourt. */
const LEN = Math.sqrt(0.404 * 0.404 + 0.915 * 0.915);
const TX = 0.404 / LEN,
  TZ = 0.915 / LEN;
const P = (s, y, t) => [31 + TZ * s + TX * t, y, 31.6 - TX * s + TZ * t];
const toAxis = ([x, z]) => [TZ * (x - 31) - TX * (z - 31.6), TX * (x - 31) + TZ * (z - 31.6)];

/** Heights above the ground floor, solved from the photographs. */
const FLOOR = 0,
  BAND0 = 4.98,
  BAND1 = 6.94,
  TOP0 = 12.17,
  TOP1 = 14.08,
  ROOF = 13.45;

/** Mapped outline, turned so that each side runs left to right for someone outside. */
const RING = [...site.ring].reverse();
const N = RING.length;
function inset(d, ring = RING) {
  const n = ring.length;
  return ring.map((p, i) => {
    const a = ring[(i + n - 1) % n],
      b = ring[(i + 1) % n];
    const normal = (u, v) => {
      const dx = v[0] - u[0],
        dz = v[1] - u[1],
        l = Math.sqrt(dx * dx + dz * dz);
      return [-dz / l, dx / l];
    };
    const m = normal(a, p),
      k = normal(p, b);
    const q = 1 + m[0] * k[0] + m[1] * k[1];
    return [p[0] - (d * (m[0] + k[0])) / q, p[1] - (d * (m[1] + k[1])) / q];
  });
}
const at = ([x, z], y) => [x, y, z];
const lerp = (a, b, f) => a.map((v, i) => v + (b[i] - v) * f);
const dist = (a, b) => Math.sqrt((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2);

/** The three blunt ends of the arms; every other side of the outline is glazed. */
const isEnd = (i) => {
  const m = toAxis(lerp(RING[i], RING[(i + 1) % N], 0.5));
  return m[1] < -90 || (Math.abs(m[0]) > 62 && dist(RING[i], RING[(i + 1) % N]) > 11);
};
const ENDS = new Set(RING.map((_, i) => i).filter(isEnd));

function wall(out, slot, ring, y0, y1, color, only = () => true) {
  for (let i = 0; i < ring.length; i++) {
    if (!only(i)) continue;
    const a = ring[i],
      b = ring[(i + 1) % ring.length];
    quad4(out, slot, at(a, y0), at(b, y0), at(b, y1), at(a, y1), color);
  }
}
/** Flat ring between an outer and an inner outline, facing up or down. */
function ledge(out, slot, outer, inner, y, up, color) {
  for (let i = 0; i < outer.length; i++) {
    const j = (i + 1) % outer.length;
    const q = [at(outer[i], y), at(outer[j], y), at(inner[j], y), at(inner[i], y)];
    if (!up) q.reverse();
    quad4(out, slot, ...q, color);
  }
}
function cap(out, slot, ring, y, up, color) {
  const idx = earcut(ring.flat());
  for (let i = 0; i < idx.length; i += 3) {
    let [a, b, c] = [ring[idx[i]], ring[idx[i + 1]], ring[idx[i + 2]]];
    const area = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]);
    if (Math.abs(area) < 0.02) continue;
    if (area > 0 === up) [b, c] = [c, b];
    tri(out, slot, at(a, y), at(b, y), at(c, y), color);
  }
}
/** Box between two ground points, w wide, standing across the line from a to b. */
function pier(out, slot, c, dir, w, d, y0, y1, color) {
  const n = [-dir[1], dir[0]];
  const q = (u, v) => [c[0] + dir[0] * u + n[0] * v, c[1] + dir[1] * u + n[1] * v];
  const r = [q(-w / 2, d / 2), q(w / 2, d / 2), q(w / 2, -d / 2), q(-w / 2, -d / 2)];
  wall(out, slot, r, y0, y1, color);
}
/** Points every `step` metres along one glazed run of the outline, with the side direction. */
function walk(ring, from, to, step, offset = 0.5) {
  const pts = [];
  let total = 0;
  for (let i = from; i !== to; i = (i + 1) % N) total += dist(ring[i], ring[(i + 1) % N]);
  const count = Math.max(1, Math.round(total / step));
  let i = from,
    done = 0;
  for (let k = 0; k < count; k++) {
    const goal = ((k + offset) * total) / count;
    while (goal > done + dist(ring[i], ring[(i + 1) % N])) {
      done += dist(ring[i], ring[(i + 1) % N]);
      i = (i + 1) % N;
    }
    const a = ring[i],
      b = ring[(i + 1) % N],
      l = dist(a, b);
    pts.push({ p: lerp(a, b, (goal - done) / l), dir: [(b[0] - a[0]) / l, (b[1] - a[1]) / l] });
  }
  return pts;
}
/** The three glazed runs, each as [first corner, last corner] in outline order. */
const RUNS = [...ENDS].map((e, k, all) => [(e + 1) % N, all[(k + 1) % all.length]]);

/** Part of a convex or mild outline on one side of a line in the axis frame. */
function clip(poly, keep) {
  const res = [];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i],
      b = poly[(i + 1) % poly.length];
    const da = keep(toAxis(a)),
      db = keep(toAxis(b));
    if (da >= 0) res.push(a);
    if (da > 0 !== db > 0) res.push(lerp(a, b, da / (da - db)));
  }
  return res;
}

function groundFloor(out, level) {
  const plinth = inset(-1.2);
  if (level > 0) wall(out, 'base', plinth, -5.4, -1.35, paving);
  wall(out, 'concrete', plinth, level > 0 ? -1.35 : -5.4, FLOOR, marbleShade);
  cap(out, 'concrete', plinth, FLOOR, true, paving);
  cap(out, 'concrete', RING, BAND0, false, soffit);
  // The lobbies fill the middle; the arms stand open on their columns.
  let core = inset(3.6);
  core = clip(core, ([s]) => s + 35.4);
  core = clip(core, ([s]) => 38.5 - s);
  core = clip(core, ([, t]) => t + 82);
  for (let i = 0; i < core.length; i++) {
    const a = core[i],
      b = core[(i + 1) % core.length],
      l = dist(a, b);
    if (l < 0.3) continue;
    const [, ta] = toAxis(lerp(a, b, 0.5));
    const along = Math.abs(toAxis(b)[0] - toAxis(a)[0]) / l;
    const front = ta > -14 && along > 0.7;
    if (!front) {
      quad4(out, 'concrete', at(a, FLOOR), at(b, FLOOR), at(b, BAND0), at(a, BAND0), hallWall);
      if (level < 1 || l < 5) continue;
      const bays = Math.floor(l / 5);
      const n = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
      const q = (f, y, d) => {
        const p = lerp(a, b, f);
        return [p[0] + n[0] * d, y, p[1] + n[1] * d];
      };
      for (let k = 0; k < bays; k++) {
        const f = (k + 0.5) / bays,
          w = 1.1 / l;
        quad4(out, 'glass', q(f - w, 1, 0.04), q(f + w, 1, 0.04), q(f + w, 3.6, 0.04), q(f - w, 3.6, 0.04), lobby[0]);
      }
      continue;
    }
    const bays = level > 1 ? Math.max(1, Math.round(l / 1.5)) : 1;
    const n = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
    const q = (f, y, d) => {
      const p = lerp(a, b, f);
      return [p[0] + n[0] * d, y, p[1] + n[1] * d];
    };
    for (let k = 0; k < bays; k++) {
      const f0 = k / bays,
        f1 = (k + 1) / bays;
      quad4(out, 'glass', q(f0, FLOOR, 0), q(f1, FLOOR, 0), q(f1, 2.6, 0), q(f0, 2.6, 0), lobby[(k * 5 + i) % 3 === 1 ? 0 : 2]);
      quad4(out, 'glass', q(f0, 3.1, 0), q(f1, 3.1, 0), q(f1, BAND0, 0), q(f0, BAND0, 0), lobby[(k * 3 + i) % 3 === 2 ? 0 : 1]);
      if (level < 2) continue;
      const w = 0.05 / l;
      quad4(out, 'trim', q(f0 - w, FLOOR, 0.05), q(f0 + w, FLOOR, 0.05), q(f0 + w, BAND0, 0.05), q(f0 - w, BAND0, 0.05), frame);
    }
    quad4(out, 'trim', q(0, 2.6, 0.08), q(1, 2.6, 0.08), q(1, 3.1, 0.08), q(0, 3.1, 0.08), beam);
  }
  const line = inset(1.35);
  for (const [from, to] of RUNS)
    for (const { p, dir } of walk(line, from, to, level > 0 ? 5.9 : 12)) pier(out, 'concrete', p, dir, 0.75, 0.95, FLOOR, BAND0, marble);
  if (level < 1) return;
  // Stair cores and the inner row under the two arms along the forecourt.
  for (const side of [-1, 1]) {
    const block = (s, t, w, d, c) => {
      const p = P(side * s, 0, t);
      pier(out, 'concrete', [p[0], p[2]], [TZ, -TX], w, d, FLOOR, BAND0, c);
    };
    block(45.5, -7.6, 1.2, 4.4, marble);
    block(49.8, -6.2, 2.2, 4.2, marbleShade);
    if (level > 1) {
      block(42.2, -10.5, 0.7, 0.8, marble);
      block(55.2, -4.4, 0.7, 0.8, marble);
      block(60.5, -1.6, 0.7, 0.8, marble);
    }
  }
}

function glazedFloor(out, level) {
  const wallLine = inset(level > 0 ? 0.9 : 0.06);
  wall(out, 'concrete', RING, BAND0, BAND1, marble);
  wall(out, 'concrete', RING, TOP0, TOP1, marble);
  if (level > 0) {
    ledge(out, 'concrete', RING, wallLine, BAND1, true, marbleShade);
    ledge(out, 'concrete', RING, wallLine, TOP0, false, soffit);
  }
  // Parapet and flat roof.
  const inner = inset(0.55);
  if (level > 0) ledge(out, 'concrete', RING, inner, TOP1, true, marble);
  if (level > 0) wall(out, 'concrete', [...inner].reverse(), ROOF, TOP1, marbleShade);
  cap(out, 'concrete', level > 0 ? inner : RING, level > 0 ? ROOF : TOP1, true, deckGrey);
  wall(out, 'concrete', wallLine, BAND1, TOP0, relief, (i) => ENDS.has(i));
  for (const e of ENDS) if (level > 1) reliefPanel(out, wallLine[e], wallLine[(e + 1) % N], e);
  for (const [from, to] of RUNS) {
    let pane = 0;
    for (let i = from; i !== to; i = (i + 1) % N) {
      const a = wallLine[i],
        b = wallLine[(i + 1) % N],
        l = dist(a, b);
      const n = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
      const q = (u, y, d) => {
        const p = lerp(a, b, u / l);
        return [p[0] + n[0] * d, y, p[1] + n[1] * d];
      };
      // The stone of the ends turns the corner for a metre and a half.
      const u0 = i === from ? 1.5 : 0,
        u1 = (i + 1) % N === to ? l - 1.5 : l;
      if (u0) quad4(out, 'concrete', q(0, BAND1, 0), q(u0, BAND1, 0), q(u0, TOP0, 0), q(0, TOP0, 0), relief);
      if (u1 < l) quad4(out, 'concrete', q(u1, BAND1, 0), q(l, BAND1, 0), q(l, TOP0, 0), q(u1, TOP0, 0), relief);
      const count = level > 1 ? Math.max(1, Math.round((u1 - u0) / 1.05)) : level > 0 ? Math.max(1, Math.round((u1 - u0) / 4.2)) : 1;
      const w = (u1 - u0) / count;
      for (let k = 0; k < count; k++, pane++) {
        const c = level > 0 ? panes[(pane * 7 + ((pane * pane) % 5)) % 4] : panes[0];
        quad4(out, 'glass', q(u0 + k * w, BAND1, 0), q(u0 + (k + 1) * w, BAND1, 0), q(u0 + (k + 1) * w, TOP0, 0), q(u0 + k * w, TOP0, 0), c);
        if (level > 0) {
          const h = level > 1 ? 0.035 : 0.09;
          quad4(out, 'trim', q(u0 + k * w - h, BAND1, 0.05), q(u0 + k * w + h, BAND1, 0.05), q(u0 + k * w + h, TOP0, 0.05), q(u0 + k * w - h, TOP0, 0.05), frame);
        }
      }
      if (level > 0)
        for (const f of [0.25, 0.5, 0.75]) {
          const y = BAND1 + (TOP0 - BAND1) * f;
          quad4(out, 'trim', q(u0, y - 0.04, 0.035), q(u1, y - 0.04, 0.035), q(u1, y + 0.04, 0.035), q(u0, y + 0.04, 0.035), frame);
        }
    }
  }
  if (level < 2) return;
  // Flagpoles stand along the parapet over the forecourt.
  const [from, to] = RUNS.find(([i]) => toAxis(RING[i])[1] > 0);
  for (const { p } of walk(inset(0.28), from, to, 1.62)) {
    const r = 0.045;
    const t = [
      [p[0], p[1] + r],
      [p[0] + r, p[1] - r],
      [p[0] - r, p[1] - r],
    ];
    wall(out, 'trim', t, TOP1, TOP1 + 3.3, steel);
  }
}

/** Shallow carved figures on the pink stone of an arm's end, suggested by upright slabs. */
function reliefPanel(out, a, b, seed) {
  const l = dist(a, b);
  const n = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
  const q = (u, y, d) => {
    const p = lerp(a, b, u / l);
    return [p[0] + n[0] * d, y, p[1] + n[1] * d];
  };
  const slab = (u0, u1, y0, y1, c) => {
    const d = 0.1;
    quad4(out, 'concrete', q(u0, y0, d), q(u1, y0, d), q(u1, y1, d), q(u0, y1, d), c);
    quad4(out, 'concrete', q(u0, y0, 0), q(u0, y0, d), q(u0, y1, d), q(u0, y1, 0), reliefDark);
    quad4(out, 'concrete', q(u1, y0, d), q(u1, y0, 0), q(u1, y1, 0), q(u1, y1, d), reliefDark);
    quad4(out, 'concrete', q(u0, y0, 0), q(u1, y0, 0), q(u1, y0, d), q(u0, y0, d), reliefDark);
    quad4(out, 'concrete', q(u0, y1, d), q(u1, y1, d), q(u1, y1, 0), q(u0, y1, 0), reliefDark);
  };
  const count = Math.round(l / 1.9);
  for (let k = 0; k < count; k++) {
    const u = ((k + 0.5) * l) / count,
      r = (k * 7 + seed * 3) % 5;
    slab(u - 0.38, u + 0.34, 7.35, 9.0 + r * 0.12, relief);
    slab(u - 0.6, u + 0.55, 9.3 + r * 0.12, 10.35 + r * 0.08, relief);
    slab(u - 0.26, u + 0.3, 10.65 + r * 0.08, 11.5, relief);
  }
}

/** Folded roof of the assembly hall. */
const EAVE = 20.2,
  LIP = 19.65,
  RIDGE = 23.4;
const CORNER = 33.4,
  BOW = 29.3;
const eaveT = (s) => -6.9 - 0.26 * Math.sqrt(s * s + 25);
const A = [CORNER, eaveT(CORNER)],
  B = [12.15, -61.6];
const sideLen = dist(A, B);
const sd = [(B[0] - A[0]) / sideLen, (B[1] - A[1]) / sideLen];
/** Point on the side eave: x metres back from the front corner, d metres inwards. */
const sideAt = (x, d) => [A[0] + sd[0] * x + sd[1] * d, A[1] + sd[1] * x - sd[0] * d];
const bandT = (s) => -11.7 - 5.3 * (s / BOW) ** 2;

function hall(out, level) {
  const both = (fn) => {
    for (const m of [-1, 1]) {
      const p = ([s, t], y) => P(m * s, y, t);
      const face = (slot, pts, color) => {
        const q = m > 0 ? pts : [...pts].reverse();
        if (q.length === 3) tri(out, slot, ...q, color);
        else quad4(out, slot, ...q, color);
      };
      fn(p, face, m);
    }
  };
  const K = [23, -19.2];
  const steps = level > 1 ? 14 : level > 0 ? 8 : 4;
  const s = Array.from({ length: steps + 1 }, (_, i) => -CORNER + (2 * CORNER * i) / steps);
  const ridge = (v) => P((v * K[0]) / CORNER, RIDGE, K[1]);
  for (let i = 0; i < steps; i++) {
    const a = s[i],
      b = s[i + 1];
    const e0 = P(a, EAVE, eaveT(a)),
      e1 = P(b, EAVE, eaveT(b));
    tri(out, 'roof', e0, e1, ridge(b), roofGrey);
    tri(out, 'roof', e0, ridge(b), ridge(a), roofGrey);
    const l0 = P(a, LIP, eaveT(a)),
      l1 = P(b, LIP, eaveT(b));
    quad4(out, 'concrete', l0, l1, e1, e0, white);
    const w = (v) => P((v * BOW) / CORNER, LIP, bandT((v * BOW) / CORNER) - 1.2);
    tri(out, 'concrete', l1, l0, w(a), hallGrey);
    tri(out, 'concrete', l1, w(a), w(b), hallGrey);
    // White gallery band, bowed forwards, over a dark strip of glass.
    const g0 = (a * BOW) / CORNER,
      g1 = (b * BOW) / CORNER;
    const low = () => 16.65,
      high = (v) => 19.5 - 0.9 * (v / BOW) ** 2;
    const f = (v, y, d = 0) => P(v, y, bandT(v) - d);
    quad4(out, 'concrete', f(g0, low(g0)), f(g1, low(g1)), f(g1, high(g1)), f(g0, high(g0)), white);
    if (level > 0) {
      tri(out, 'concrete', f(g0, high(g0)), f(g1, high(g1)), f(g1, high(g1), 1.2), white);
      tri(out, 'concrete', f(g0, high(g0)), f(g1, high(g1), 1.2), f(g0, high(g0), 1.2), white);
      tri(out, 'concrete', f(g1, low(g1)), f(g0, low(g0)), f(g0, low(g0), 1.2), hallGrey);
      tri(out, 'concrete', f(g1, low(g1)), f(g0, low(g0), 1.2), f(g1, low(g1), 1.2), hallGrey);
      quad4(out, 'concrete', f(g0, high(g0), 1.2), f(g1, high(g1), 1.2), f(g1, LIP, 1.2), f(g0, LIP, 1.2), hallGrey);
    }
    quad4(out, 'glass', f(g0, 13.2, 1.2), f(g1, 13.2, 1.2), f(g1, low(g1), 1.2), f(g0, low(g0), 1.2), dark);
    if (level > 1)
      for (const v of [g0, (g0 + g1) / 2]) {
        const p = P(v, 0, bandT(v) - 0.95);
        pier(out, 'concrete', [p[0], p[2]], [TZ, -TX], 0.3, 0.3, 13.3, low(v), white);
      }
  }
  // Level top behind the folds, up to the stage tower.
  const back = sideAt(sideLen, 8);
  quad4(out, 'roof', P(-K[0], RIDGE, K[1]), P(K[0], RIDGE, K[1]), P(back[0], RIDGE, back[1]), P(-back[0], RIDGE, back[1]), roofGrey);
  both((p, face) => {
    const e = (x, d, y) => p(sideAt(x, d), y);
    face('roof', [e(0, 0, EAVE), e(sideLen, 0, EAVE), p(back, RIDGE), p(K, RIDGE)], roofGrey);
    face('concrete', [e(0, 0, LIP), e(sideLen, 0, LIP), e(sideLen, 0, EAVE), e(0, 0, EAVE)], white);
    const x0 = 2.6,
      x1 = 46.4;
    // Side wall leaning out under the eave, with a rib at every fold.
    face('concrete', [e(x0, 2.8, 13.2), e(x1, 2.8, 13.2), e(x1, 0.9, LIP), e(x0, 0.9, LIP)], hallWall);
    const end = [BOW, bandT(BOW) - 1.2];
    face('concrete', [p(end, 13.2), e(x0, 2.8, 13.2), e(x0, 0.9, LIP)], hallGrey);
    face('concrete', [p(end, 13.2), e(x0, 0.9, LIP), p(end, LIP)], hallGrey);
    face('concrete', [e(0, 0, LIP), p(end, LIP), e(x0, 0.9, LIP)], hallGrey);
    face('concrete', [e(0, 0, LIP), e(x0, 0.9, LIP), e(sideLen, 0.9, LIP), e(sideLen, 0, LIP)], hallGrey);
    const teeth = 8,
      pitch = 6.45;
    for (let j = 0; j < teeth; j++) {
      const x = 2.7 + pitch * j;
      const L = e(x - 2.7, 0, EAVE),
        R = e(x + 2.6, 0, EAVE),
        T = e(x, -1.4, RIDGE + 0.2),
        Q = e(x + 0.6, 8.2, RIDGE + 0.05);
      face('roof', [L, T, Q], roofGrey);
      face('roof', [T, R, Q], roofGrey);
      if (level > 0) {
        // The gable end is a deep dark triangle framed by the edges of the fold.
        const m = (f, v) => lerp(lerp(L, R, f), T, v);
        face('roof', [L, R, m(0.86, 0.1), m(0.14, 0.1)], roofGrey);
        face('trim', [L, m(0.14, 0.1), T], deckGrey);
        face('trim', [R, T, m(0.86, 0.1)], deckGrey);
        face('trim', [m(0.14, 0.1), m(0.86, 0.1), T], hallGrey);
      } else face('trim', [L, R, T], hallGrey);
      if (level > 1 && j > 0) {
        const r = (d, y, q) => e(x + 2.7 + q, d, y);
        face('concrete', [r(2.45, 13.2, -0.25), r(2.45, 13.2, 0.25), r(0.55, LIP, 0.2), r(0.55, LIP, -0.2)], white);
        face('concrete', [r(2.8, 13.2, -0.25), r(2.45, 13.2, -0.25), r(0.55, LIP, -0.2), r(0.9, LIP, -0.2)], hallWall);
        face('concrete', [r(2.45, 13.2, 0.25), r(2.8, 13.2, 0.25), r(0.9, LIP, 0.2), r(0.55, LIP, 0.2)], hallWall);
      }
    }
  });
  // Twelve small folds over the forecourt eave.
  for (let i = 0; i < 12; i++) {
    const c = -25.8 + (51.6 * i) / 11;
    const t = eaveT(c);
    const L = P(c - 1.75, EAVE, eaveT(c - 1.75)),
      R = P(c + 1.5, EAVE, eaveT(c + 1.5)),
      T = P(c, 22.35, t - 1.7),
      Q = P(c * 0.82, 22.4, t + (K[1] - t) * 0.67);
    tri(out, 'roof', L, T, Q, roofGrey);
    tri(out, 'roof', T, R, Q, roofGrey);
    tri(out, 'trim', L, R, T, gable);
  }
  stageTower(out, level);
}

function stageTower(out, level) {
  const box = (s0, s1, t0, t1, y0, y1, c, slot = 'concrete') => {
    const q = [P(s0, 0, t1), P(s1, 0, t1), P(s1, 0, t0), P(s0, 0, t0)].map((v) => [v[0], v[2]]);
    wall(out, slot, q, y0, y1, c);
    quad4(out, slot, at(q[0], y1), at(q[1], y1), at(q[2], y1), at(q[3], y1), c);
  };
  box(-12.5, 12.5, -70.5, -58, 13.2, 24.8, hallWall);
  if (level < 1) return;
  box(-9, 9, -66, -59, 24.8, 25.35, hallGrey);
  box(-9.6, 9.6, -66.6, -58.4, 25.35, 25.6, hallGrey);
  for (const m of [-1, 1])
    for (const t of [-58.4, -62.2, -66.2, -70.1]) box(m > 0 ? 12.5 : -12.85, m > 0 ? 12.85 : -12.5, t - 0.3, t + 0.3, 13.2, 25, white);
  for (const c of [-6.2, 0, 6.2]) box(c - 0.3, c + 0.3, -70.85, -70.5, 13.2, 25, white);
}

/** Horned entrance canopy: one saddle on two feet through a round white slab. */
function canopy(out, level) {
  const C = -0.5;
  const front = [0, 14.9, C + 5.4],
    tail = [0, 8.3, C - 5.9],
    foot = 4.35;
  const n = level > 1 ? 12 : level > 0 ? 8 : 4;
  const shell = (u, v) => {
    const w = [(1 - u) * (1 - v), u * (1 - v), (1 - u) * v, u * v];
    const bump = 16 * u * (1 - u) * v * (1 - v) * 3.8;
    return P(
      foot * (w[1] - w[2]) + 5.6 * (u * (1 - u) * (1 - v) - v * (1 - v) * (1 - u)),
      w[0] * front[1] + w[3] * tail[1] - (w[1] + w[2]) * 2 + bump,
      w[0] * front[2] + w[3] * tail[2] + (w[1] + w[2]) * C,
    );
  };
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++) {
      const a = shell(i / n, j / n),
        b = shell((i + 1) / n, j / n),
        c = shell((i + 1) / n, (j + 1) / n),
        d = shell(i / n, (j + 1) / n);
      tri(out, 'base', a, b, c, marble);
      tri(out, 'base', a, c, d, marble);
    }
  const sides = level > 1 ? 28 : level > 0 ? 16 : 10,
    R = 5.1;
  const ring = Array.from({ length: sides }, (_, i) => {
    const a = (2 * Math.PI * i) / sides;
    const p = P(R * Math.sin(a), 0, C + R * Math.cos(a));
    return [p[0], p[2]];
  });
  wall(out, 'base', ring, 5.62, 6.82, white);
  cap(out, 'base', ring, 6.82, true, marble);
  cap(out, 'base', ring, 5.62, false, marbleShade);
  // Low terrace that carries the feet and joins the plinth, with two steps to the forecourt.
  for (const [w, t, y] of [
    [6.3, C + 1.5, FLOOR - 0.03],
    [6.9, C + 2.1, -0.45],
    [7.5, C + 2.7, -0.9],
  ]) {
    const q = [P(-w, 0, t), P(w, 0, t), P(w, 0, -6.4), P(-w, 0, -6.4)].map((v) => [v[0], v[2]]);
    wall(out, 'base', q, -5.4, y, paving, (i) => i !== 2);
    quad4(out, 'base', at(q[0], y), at(q[1], y), at(q[2], y), at(q[3], y), paving);
    if (level < 1) break;
  }
}

function build(out, level) {
  groundFloor(out, level);
  glazedFloor(out, level);
  hall(out, level);
  canopy(out, level);
}
const open = { grade: -1.4 };
export const buildSkyline = outward((out) => build(out, 0), { ...open, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { ...open, maxTriangles: 4000 });
export const buildMaster = outward((out) => build(out, 2), { ...open, maxTriangles: 16000 });
