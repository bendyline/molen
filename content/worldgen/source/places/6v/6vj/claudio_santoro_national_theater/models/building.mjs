/**
 * The Cláudio Santoro National Theatre in Brasília (Oscar Niemeyer, 1960-1966, finished 1981): a truncated pyramid with a slanting
 * plan. The long west and the short east slopes are dark glass between concrete ribs; the north and south slopes carry Athos Bulcão's
 * relief of concrete blocks, set back between the deep flanks of the outer ribs; a tilted roof slab stands on the small flat top.
 *
 * Frame (footprint.json, heading 0): +X is east, +Z is south, the origin is the middle of the mapped pyramid; Y = 0 is the ground at
 * the foot of the slopes. Levels: 0 skyline … 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  facade,
  fbox,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);

const range = (n) => Array.from({ length: n }, (_, i) => i);

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.92 },
  trim: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.9 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.3 },
};
const OVER = ['glass'];

const RELIEF = rgb('cdc6b8'),
  BLOCK = rgb('d6d0c4'),
  DASH = rgb('aba597'),
  JOINT = rgb('b9b1a2'),
  RIB = rgb('b8ab97'),
  CURB = rgb('bdb19c'),
  GLASS = rgb('2f353c'),
  PANE = rgb('3b434c'),
  ROOF = rgb('8a8883'),
  SLAB = rgb('5b5c5c'),
  WHITE = rgb('d9d6cf'),
  DECK = rgb('8f8f8e'),
  DARK = rgb('1c2023'),
  RAIL = rgb('9a9d9c');

const PEAK = 27, // top of the ribs
  LOW = 3, // the relief lies this far below the outer ribs' edge
  SUNK = 1.4; // the glass below the ribs
const NW = [-44.7, -56.8],
  NE = [75.5, 13.4],
  SE = [61.1, 57.2],
  SW = [-75.5, 39.2];
const nw = [14, -3.9],
  ne = [46.5, 15.1],
  se = [38.4, 39.2],
  sw = [1.1, 34.3];
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
/** A point on the sloping line from foot to top at t, `drop` below the line of the ribs. */
const on = (foot, top, t, drop = 0) => {
  const [x, z] = mix(foot, top, t);
  return [x, PEAK * t - drop, z];
};
/** The t where that line stands at height y. */
const at = (y, drop = 0) => (y + drop) / PEAK;

const minus = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a) => {
  const n = Math.hypot(...a);
  return a.map((v) => v / n);
};

/** A rib lying on a slope: from t0 to t1 on the line foot-top, `w` wide (from side a to side b of the line), `h` deep. */
function beamOn(out, foot, top, t0, t1, a, b, h, color, { deep = h } = {}) {
  const dx = top[0] - foot[0],
    dz = top[1] - foot[1],
    n = Math.hypot(dx, dz),
    s = [-dz / n, dx / n];
  const p = (t, side, drop) => {
    const [x, y, z] = on(foot, top, t, drop);
    return [x + s[0] * side, y, z + s[1] * side];
  };
  quad4(out, 'concrete', p(t0, b, 0), p(t1, b, 0), p(t1, a, 0), p(t0, a, 0), color);
  quad4(out, 'concrete', p(t0, a, h), p(t0, a, 0), p(t1, a, 0), p(t1, a, h), color);
  quad4(out, 'concrete', p(t0, b, 0), p(t0, b, deep), p(t1, b, deep), p(t1, b, 0), color);
  // The upper end, seen over the roof.
  quad4(out, 'concrete', p(t1, a, 0), p(t1, b, 0), p(t1, b, Math.max(h, deep)), p(t1, a, Math.max(h, deep)), color);
}

/** Athos Bulcão's wall between two outer ribs: from the corner line (foot0, top0) on the left to (foot1, top1) on the right. */
function relief(out, foot0, top0, foot1, top1, detail) {
  const t0 = at(-1.2, LOW),
    t1 = 1;
  const a = on(foot0, top0, t0, LOW),
    b = on(foot1, top1, t0, LOW),
    c = on(foot1, top1, t1, LOW),
    d = on(foot0, top0, t1, LOW);
  quad4(out, 'concrete', a, b, c, d, RELIEF);
  if (!detail) return;
  const U = unit(minus(b, a)),
    N = unit(cross(U, minus(d, a))),
    V = cross(N, U);
  const width = Math.hypot(...minus(b, a)),
    rel = (p) => [minus(p, a).reduce((s, v, i) => s + v * U[i], 0), minus(p, a).reduce((s, v, i) => s + v * V[i], 0)];
  const D = rel(d),
    C = rel(c),
    height = D[1];
  const P = (u, v, h) => [0, 1, 2].map((i) => a[i] + U[i] * u + V[i] * v + N[i] * h);
  const left = (v) => (D[0] * v) / height,
    right = (v) => width + ((C[0] - width) * v) / height;
  const foot = 1.5,
    rows = [0, 9, 14, 20][detail],
    pitch = (height - foot) / rows;
  // Big, tall and small blocks follow each other in a pattern that shifts from row to row.
  const kinds = detail === 3 ? [[1.5, 0.9, 0.6], [0.6, 0.55, 0.45], [0.8, 1, 0.5], [1.4, 0.85, 0.6], [0.55, 0.5, 0.4], [0.75, 0.95, 0.5], [0.6, 0.55, 0.45]] : [[1.9, 1.1, 0.65], [1, 1.2, 0.55], [1.6, 0.9, 0.6]];
  const gaps = detail === 3 ? [0.45, 0.35, 0.65, 0.4, 0.5, 0.35, 0.8] : [1.5, 1.1, 1.9];
  for (const r of range(rows)) {
    const v = foot + pitch * r;
    if (detail === 3 && r) quad4(out, 'trim', P(left(v - 0.12) + 0.2, v - 0.14, 0.05), P(right(v - 0.12) - 0.2, v - 0.14, 0.05), P(right(v - 0.12) - 0.2, v - 0.06, 0.05), P(left(v - 0.12) + 0.2, v - 0.06, 0.05), JOINT);
    let u = left(v + pitch) + 0.5 + ((r * 7) % 5) * 0.45,
      k = (r * 3) % kinds.length;
    const end = right(v + pitch) - 0.5;
    if (detail === 1) {
      for (; u + 3.4 < end; u += 6.4) quad4(out, 'trim', P(u, v + 0.5, 0.14), P(u + 3.4, v + 0.5, 0.14), P(u + 3.4, v + 1.4, 0.14), P(u, v + 1.4, 0.14), DASH);
      continue;
    }
    for (;;) {
      const [w, h, d0] = kinds[k];
      if (u + w > end) break;
      const y = v + 0.12 + (((k * 5 + r) % 3) / 2) * Math.max(0, pitch - h - 0.3);
      const q = (i, j, e) => P(u + i * w, y + j * h, e);
      quad4(out, 'concrete', q(0, 0, d0), q(1, 0, d0), q(1, 1, d0), q(0, 1, d0), BLOCK);
      quad4(out, 'concrete', q(0, 0, 0), q(1, 0, 0), q(1, 0, d0), q(0, 0, d0), BLOCK);
      quad4(out, 'concrete', q(0, 1, d0), q(1, 1, d0), q(1, 1, 0), q(0, 1, 0), BLOCK);
      quad4(out, 'concrete', q(0, 0, 0), q(0, 0, d0), q(0, 1, d0), q(0, 1, 0), BLOCK);
      quad4(out, 'concrete', q(1, 0, d0), q(1, 0, 0), q(1, 1, 0), q(1, 1, d0), BLOCK);
      u += w + gaps[k];
      k = (k + 1) % kinds.length;
    }
  }
}

/** A glass slope of n bays between ribs; bay `door` is open at its foot. */
function glazed(out, foot0, top0, foot1, top1, n, detail, { door = -1, width = 1.05, panes = 40 } = {}) {
  const F = (i) => mix(foot0, foot1, i / n),
    T = (i) => mix(top0, top1, i / n);
  const t0 = at(0.45, SUNK);
  for (const i of range(n)) {
    const from = i === door ? DOOR : t0;
    const g = (t, side, drop = SUNK) => on(F(i + side), T(i + side), t, drop);
    quad4(out, 'glass', g(from, 0), g(from, 1), g(1, 1), g(1, 0), GLASS);
    if (detail < 2) continue;
    // Overlapping sheets, drawn as slightly lighter bands.
    const m = detail === 3 ? panes : Math.round(panes / 3);
    for (const k of range(m)) {
      const a = t0 + ((1 - t0) * k) / m,
        b = t0 + ((1 - t0) * (k + 0.72)) / m;
      if (a < from) continue;
      quad4(out, 'glass', g(a, 0, SUNK - 0.06), g(a, 1, SUNK - 0.06), g(b, 1, SUNK - 0.06), g(b, 0, SUNK - 0.06), PANE);
    }
  }
  // The planter's edge under the glass.
  for (const i of range(n)) {
    if (i === door) continue;
    const e = (side, y, off) => {
      const [x, , z] = on(F(i + side), T(i + side), t0 - off, 0);
      return [x, y, z];
    };
    quad4(out, 'concrete', e(0, -1.2, 0.012), e(1, -1.2, 0.012), e(1, 0.55, 0.012), e(0, 0.55, 0.012), CURB);
    quad4(out, 'concrete', e(0, 0.55, 0.012), e(1, 0.55, 0.012), e(1, 0.55, -0.012), e(0, 0.55, -0.012), CURB);
  }
  if (detail || n < 10) for (let i = 1; i < n; i++) if (detail || i % 3 === 0) beamOn(out, F(i), T(i), at(-1.2), 1, -width / 2, width / 2, SUNK + 0.1, RIB);
}
const DOOR = 0.27; // where the glass of the entrance bay begins

/** The outer rib of a slope: its deep smooth flank stands over the relief. */
const flank = (out, foot, top, side) => (side > 0 ? beamOn(out, foot, top, at(-1.2), 1, -1.5, 0, SUNK + 0.1, RIB, { deep: LOW + 0.4 }) : beamOn(out, foot, top, at(-1.2), 1, 0, 1.5, LOW + 0.4, RIB, { deep: SUNK + 0.1 }));

/** The bridge from the street into the seventh bay of the west slope. */
function entrance(out, detail) {
  const i = 6,
    foot = (s) => mix(NW, SW, (i + s) / 12),
    top = (s) => mix(nw, sw, (i + s) / 12);
  const l = (t, y, s) => {
    const [x, , z] = on(foot(s), top(s), t);
    return [x, y, z];
  };
  const IN = DOOR - 0.045,
    [a, b] = [0.06, 0.94];
  // Lintel, doors and the cheeks between floor and ribs.
  const y1 = PEAK * DOOR - SUNK;
  quad4(out, 'concrete', l(DOOR - 0.012, y1 - 1.1, 0), l(DOOR - 0.012, y1 - 1.1, 1), l(DOOR - 0.012, y1 + 0.35, 1), l(DOOR - 0.012, y1 + 0.35, 0), RIB);
  quad4(out, 'concrete', l(DOOR - 0.012, y1 + 0.35, 0), l(DOOR - 0.012, y1 + 0.35, 1), l(DOOR + 0.012, y1 + 0.35, 1), l(DOOR + 0.012, y1 + 0.35, 0), RIB);
  quad4(out, 'concrete', l(IN, y1 - 1.1, 0), l(IN, y1 - 1.1, 1), l(DOOR - 0.012, y1 - 1.1, 1), l(DOOR - 0.012, y1 - 1.1, 0), RIB);
  quad4(out, 'glass', l(IN + 0.03, 2.9, 0), l(IN + 0.03, 2.9, 1), l(IN + 0.03, y1, 1), l(IN + 0.03, y1, 0), DARK);
  quad4(out, 'concrete', l(at(-1.2), -1.2, 0.05), l(IN + 0.05, -1.2, 0.05), l(IN + 0.05, y1, 0.05), l(at(-1.2), -1, 0.05), CURB);
  quad4(out, 'concrete', l(IN + 0.05, -1.2, 0.95), l(at(-1.2), -1.2, 0.95), l(at(-1.2), -1, 0.95), l(IN + 0.05, y1, 0.95), CURB);
  // The deck: level inside, falling to the street outside.
  const E = [l(IN + 0.04, 3, a), l(IN + 0.04, 3, b)],
    M = [l(0.02, 3, a), l(0.02, 3, b)],
    dir = [M[0][0] - E[0][0], M[0][2] - E[0][2]],
    n = Math.hypot(...dir);
  const go = (p, d, y) => [p[0] + (dir[0] / n) * d, y, p[2] + (dir[1] / n) * d];
  const W = [go(M[0], 25, 1.7), go(M[1], 25, 1.7)];
  const down = (p, h) => [p[0], p[1] - h, p[2]];
  for (const [p, q] of [[E, M], [M, W]]) {
    quad4(out, 'trim', q[0], q[1], p[1], p[0], DECK);
    quad4(out, 'concrete', down(p[0], 0.7), down(p[1], 0.7), down(q[1], 0.7), down(q[0], 0.7), CURB);
    quad4(out, 'concrete', down(q[0], 0.7), q[0], p[0], down(p[0], 0.7), CURB);
    quad4(out, 'concrete', down(q[1], 0.7), down(p[1], 0.7), p[1], q[1], CURB);
  }
  quad4(out, 'concrete', down(W[0], 3), down(W[1], 3), W[1], W[0], CURB);
  quad4(out, 'glass', l(0.1, -1.2, 0.05), l(0.1, -1.2, 0.95), l(0.1, 2.4, 0.95), l(0.1, 2.4, 0.05), DARK);
  if (detail < 2) return;
  for (const d of [2, 13]) for (const s of [0.25, 0.75]) {
    const p = go(mix3(M[0], M[1], s), d, 0);
    abox(out, 'concrete', [p[0] - 0.35, -1.2, p[2] - 0.35], [p[0] + 0.35, 2.4 - d * 0.045, p[2] + 0.35], CURB, { bottom: false });
  }
  for (const k of [0, 1]) {
    const F = wallFace([M[k][0], M[k][2]], [W[k][0], W[k][2]]);
    const y = (u) => 3 - (1.3 * u) / 25;
    for (const u of detail === 3 ? range(11).map((v) => v * 2.45 + 0.2) : [0.2, 12.4, 24.6]) fbox(out, 'trim', F, u - 0.06, u + 0.06, y(u) - 0.05, y(u) + 1, -0.06, 0.06, RAIL);
    quad4(out, 'trim', F.P(0, 3.9, 0.07), F.P(24.7, y(24.7) + 0.9, 0.07), F.P(24.7, y(24.7) + 1.04, 0.07), F.P(0, 4.04, 0.07), RAIL);
    quad4(out, 'trim', F.P(24.7, y(24.7) + 0.9, -0.07), F.P(0, 3.9, -0.07), F.P(0, 4.04, -0.07), F.P(24.7, y(24.7) + 1.04, -0.07), RAIL);
    quad4(out, 'trim', F.P(0, 4.04, 0.07), F.P(24.7, y(24.7) + 1.04, 0.07), F.P(24.7, y(24.7) + 1.04, -0.07), F.P(0, 4.04, -0.07), RAIL);
  }
}
const mix3 = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

/** The side door in the south wall with its landing and the ramp down to the lawn. */
function sideDoor(out, detail) {
  const y = 4,
    low = 3.35;
  // The wall stands here at z = 50 at the height of the landing.
  const box = (p, q, y0, y1, w, h) => {
    const F = wallFace(p, q);
    const v = (u, d, e) => F.P(u, e, d);
    const L = F.length;
    quad4(out, 'concrete', v(0, w / 2, y0), v(L, w / 2, y1), v(L, -w / 2, y1), v(0, -w / 2, y0), DECK);
    quad4(out, 'concrete', v(0, w / 2, y0 - h), v(L, w / 2, y1 - h), v(L, w / 2, y1), v(0, w / 2, y0), CURB);
    quad4(out, 'concrete', v(L, -w / 2, y1 - h), v(0, -w / 2, y0 - h), v(0, -w / 2, y0), v(L, -w / 2, y1), CURB);
    quad4(out, 'concrete', v(0, -w / 2, y0 - h), v(L, -w / 2, y1 - h), v(L, w / 2, y1 - h), v(0, w / 2, y0 - h), CURB);
    quad4(out, 'concrete', v(L, w / 2, y1 - h), v(L, -w / 2, y1 - h), v(L, -w / 2, y1), v(L, w / 2, y1), CURB);
    quad4(out, 'concrete', v(0, -w / 2, y0 - h), v(0, w / 2, y0 - h), v(0, w / 2, y0), v(0, -w / 2, y0), CURB);
    if (detail < 3) return;
    for (const s of [-1, 1]) {
      const d = s * (w / 2 - 0.1);
      const bar = (e, f, g) => (s > 0 ? quad4(out, 'trim', v(0, d, y0 + e), v(L, d, y1 + e), v(L, d, y1 + f), v(0, d, y0 + f), g) : quad4(out, 'trim', v(L, d, y1 + e), v(0, d, y0 + e), v(0, d, y0 + f), v(L, d, y1 + f), g));
      bar(0.88, 1, RAIL);
      for (const k of range(Math.max(2, Math.round(L / 3)))) {
        const u = 0.2 + ((L - 0.4) * k) / Math.max(1, Math.round(L / 3) - 1),
          Y = y0 + ((y1 - y0) * u) / L;
        fbox(out, 'trim', F, u - 0.05, u + 0.05, Y - 0.05, Y + 0.98, d - 0.05, d + 0.05, RAIL);
      }
    }
  };
  box([4.7, 46.5], [2.6, 54.4], y, y, 3, 0.45);
  box([1.6, 53.8], [31.5, 64.2], y, 0.4, 1.9, 0.45);
  const F = facade([2.9, 51.6 - low], [1, 0.1318]);
  // Door case standing out of the slope.
  fbox(out, 'concrete', F, 0.2, 3.8, y - 0.3, y + 2.8, -4, -0.3, RIB, { bottom: true });
  flat(out, 'glass', F, 0.6, 3.4, y, y + 2.4, -0.22, DARK);
}

/** The flat top, its parapet over the west slope, and the tilted slab over the rooms on the roof. */
function crown(out, detail) {
  const y = PEAK - LOW;
  quad4(out, 'trim', [sw[0], y, sw[1]], [se[0], y, se[1]], [ne[0], y, ne[1]], [nw[0], y, nw[1]], ROOF);
  // Parapets behind the glass of the two slopes.
  for (const [p, q] of [[nw, sw], [se, ne]]) {
    const F = wallFace(p, q);
    fbox(out, 'concrete', F, 0.4, F.length - 0.4, y - 0.4, PEAK - SUNK + 0.05, -0.5, -0.02, WHITE);
  }
  const w = mix(nw, sw, 0.5),
    e = mix(ne, se, 0.5),
    F = facade(mix(w, e, 0.5), [e[0] - w[0], e[1] - w[1]]);
  // Along F: u runs east, d runs south.
  const [u0, u1, d] = [-15.5, 7.5, 12.6],
    [h0, h1] = [26.1, 28.1],
    t = 0.75;
  const p = (u, Y, s) => F.P(u, Y, s * d);
  quad4(out, 'trim', p(u0, h0, 1), p(u1, h1, 1), p(u1, h1, -1), p(u0, h0, -1), SLAB);
  quad4(out, 'concrete', p(u0, h0 - t, 1), p(u1, h1 - t, 1), p(u1, h1, 1), p(u0, h0, 1), RIB);
  quad4(out, 'concrete', p(u1, h1 - t, -1), p(u0, h0 - t, -1), p(u0, h0, -1), p(u1, h1, -1), RIB);
  quad4(out, 'concrete', p(u1, h1 - t, 1), p(u1, h1 - t, -1), p(u1, h1, -1), p(u1, h1, 1), RIB);
  quad4(out, 'concrete', p(u0, h0 - t, -1), p(u0, h0 - t, 1), p(u0, h0, 1), p(u0, h0, -1), RIB);
  quad4(out, 'concrete', p(u0, h0 - t, -1), p(u1, h1 - t, -1), p(u1, h1 - t, 1), p(u0, h0 - t, 1), RIB);
  // The room under it: white walls, glass towards the Esplanade.
  const k = 0.86,
    [a, b] = [u0 + 0.8, u1 - 4.5],
    H = (u) => h0 - t + ((h1 - h0) * (u - u0)) / (u1 - u0) + 0.05;
  const v = (u, Y, s) => F.P(u, Y, s * d * k);
  quad4(out, 'concrete', v(a, y, 1), v(b, y, 1), v(b, H(b), 1), v(a, H(a), 1), WHITE);
  quad4(out, 'concrete', v(b, y, -1), v(a, y, -1), v(a, H(a), -1), v(b, H(b), -1), WHITE);
  quad4(out, 'concrete', v(a, y, -1), v(a, y, 1), v(a, H(a), 1), v(a, H(a), -1), WHITE);
  quad4(out, 'glass', v(b, y, 1), v(b, y, -1), v(b, H(b), -1), v(b, H(b), 1), GLASS);
  if (detail < 2) return;
  const G = facade(F.P(b, 0, d * k).filter((_, i) => i !== 1), [-F.normal[0], -F.normal[1]]);
  for (const i of range(9)) fbox(out, 'trim', G, 0.15 + i * 2.62, 0.4 + i * 2.62, y, H(b) - 0.02, 0, 0.16, WHITE);
}

function build(out, detail) {
  relief(out, NE, ne, NW, nw, detail);
  relief(out, SW, sw, SE, se, detail);
  glazed(out, NW, nw, SW, sw, 12, detail, { door: 6 });
  glazed(out, SE, se, NE, ne, 8, detail, { width: 0.95, panes: 20 });
  flank(out, NW, nw, 1);
  flank(out, SW, sw, -1);
  flank(out, SE, se, 1);
  flank(out, NE, ne, -1);
  crown(out, detail);
  entrance(out, detail);
  if (detail) sideDoor(out, detail);
}
const skyline = (out) => build(out, 0);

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

