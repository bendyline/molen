/**
 * Memphis Pyramid (Rosser Fabrap International, 1989-91): the former arena by the Mississippi, a
 * steel-clad pyramid of the Great Pyramid's angle with a glass peak, standing on a tan concrete base with
 * sloped bastions at the corners. Since 2015 a store fills it: two viewing decks hang under the peak and a
 * timber lodge with green roofs makes the entrance on the south.
 *
 * Frame (footprint.json): the origin is under the peak, +Z the south front, +X the Front Street side.
 * y = 0 is the ground at the entrance. One recipe draws four levels: 0 skyline, 1 district, 2 street,
 * 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  facade,
  fan,
  fbox,
  lathe,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  steel: { slot: 'roof', graph: 'metal_painted', roughness: 0.62, metallic: 0.12 },
  concrete: { slot: 'wall', graph: 'concrete_panel', roughness: 0.92 },
  green: { slot: 'foundation', graph: 'metal_standing_seam', roughness: 0.65 },
  wood: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.85 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.2 },
};

const STEEL = ['b9bfc4', 'c0c5c9', 'b3babf', 'bcc2c6'].map((h) => rgb(h)),
  SEAM = rgb('dfe3e5'),
  RIDGE = rgb('a2a9ae'),
  EDGE = rgb('cdd4d8');
const TAN = rgb('d2b9a2'),
  LIGHT = rgb('dcc7b3'),
  DEEP = rgb('bda28a');
const GREEN = rgb('4d7565'),
  MOSS = rgb('426557');
const LOG = rgb('8a6a52'),
  BEAM = rgb('6d4f3d'),
  ROCK = rgb('a39a8d'),
  WHITE = rgb('dfe4e6'),
  EMBLEM = rgb('dadee0'),
  EMBLEM_SIDE = rgb('9aa1a6');
const GLASS = rgb('4a6d7c'),
  DARK = rgb('3b4248');

const PLUS_Z = [1, 0],
  MINUS_Z = [-1, 0],
  PLUS_X = [0, -1],
  MINUS_X = [0, 1];
const UNDER = -3.5;
const Y0 = 10.5, // foot of the steel
  HALF = 68,
  PEAK = 97.8,
  CAP = 79.4; // foot of the glass peak
const K = (PEAK - Y0) / HALF;
const half = (y) => (PEAK - y) / K;
const NH = K / Math.hypot(1, K),
  NV = 1 / Math.hypot(1, K);
const TOP = 7.6; // the bastions' terraces

const SOUTH = facade([0, 0], PLUS_Z),
  NORTH = facade([0, 0], MINUS_Z),
  EAST = facade([0, 0], PLUS_X),
  WEST = facade([0, 0], MINUS_X);
const SIDES = [SOUTH, EAST, NORTH, WEST];

/** A point on the pyramid's face F, `lift` metres off the steel. */
const on = (F, u, y, lift = 0) => F.P(u, y + lift * NV, half(y) + lift * NH);

/** A level strip across the face between two heights, trimmed at the hips by `cut`. */
function strip(out, slot, F, y0, y1, lift, color, cut = 0) {
  const a = half(y0) - cut,
    b = half(y1) - cut;
  quad4(out, slot, on(F, -a, y0, lift), on(F, a, y0, lift), on(F, b, y1, lift), on(F, -b, y1, lift), color);
}

/** fbox with its back closed, for things that stand free of a wall. */
function solid(out, slot, F, u0, u1, y0, y1, d0, d1, color, opt) {
  fbox(out, slot, F, u0, u1, y0, y1, d0, d1, color, opt);
  quad4(out, slot, F.P(u1, y0, d0), F.P(u0, y0, d0), F.P(u0, y1, d0), F.P(u1, y1, d0), color);
}

function skin(out, detail) {
  for (const [k, F] of SIDES.entries()) {
    if (detail === 0) {
      strip(out, 'steel', F, Y0, CAP, 0, STEEL[k]);
      tri(out, 'glass', on(F, -half(CAP), CAP), on(F, half(CAP), CAP), F.P(0, PEAK, 0), GLASS);
      continue;
    }
    // Rows of steel panels with a bright flashing between them.
    const n = 22,
      h = (CAP - Y0) / n;
    if (detail === 1) for (let i = 0; i < 4; i++) strip(out, 'steel', F, Y0 + ((CAP - Y0) * i) / 4, Y0 + ((CAP - Y0) * (i + 1)) / 4, 0, STEEL[(i + k) % 4]);
    else
      for (let i = 0; i < n; i++) {
        const y = Y0 + i * h,
          m = Math.max(2, Math.round((2 * half(y)) / (detail === 3 ? 5.2 : 13)));
        for (let j = 0; j < m; j++) {
          const at = (t, v) => on(F, (t * 2 - 1) * half(v), v);
          quad4(out, 'steel', at(j / m, y), at((j + 1) / m, y), at((j + 1) / m, y + h), at(j / m, y + h), STEEL[(i * 5 + j * 3 + k + ((i * j) % 3)) % 4]);
        }
        if (i) strip(out, 'steel', F, Y0 + i * h - 0.11, Y0 + i * h + 0.11, 0.12, SEAM, 0.3);
      }
    // The glass peak and its white grid.
    tri(out, 'glass', on(F, -half(CAP), CAP), on(F, half(CAP), CAP), F.P(0, PEAK, 0), GLASS);
    if (detail === 1) continue;
    const bar = detail === 3 ? 0.09 : 0.14,
      rows = detail === 3 ? 10 : 6;
    for (let i = 1; i < rows; i++) {
      const y = CAP + ((PEAK - CAP) * i) / rows;
      strip(out, 'wood', F, y - bar * 0.7, y + bar * 0.7, 0.1, WHITE, 0.15);
    }
    const m = detail === 3 ? 7 : 4,
      w = half(CAP);
    for (let i = -m + 1; i < m; i++) {
      const u = (i * w) / m,
        y = PEAK - (Math.abs(u) + bar) * K;
      quad4(out, 'wood', on(F, u - bar, CAP, 0.13), on(F, u + bar, CAP, 0.13), on(F, u + bar, y, 0.13), on(F, u - bar, y, 0.13), WHITE);
    }
    strip(out, 'steel', F, CAP - 0.35, CAP + 0.25, 0.2, SEAM, 0.1);
  }
  if (detail === 0) return;
  // Hips: two carry the broad track of the lift, two a plain cover.
  SIDES.forEach((F, k) => {
    const G = SIDES[(k + 1) % 4]; // the face to the right of F
    const wide = k % 2 === 0;
    const w = wide ? 1.9 : 0.55,
      lift = wide ? 0.55 : 0.22;
    const corner = (y, e) => {
      const p = F.P(half(y) + e, y + e * 0.35, half(y) + e);
      return p;
    };
    const y1 = PEAK - (wide ? 1.4 : 0.4);
    const line = (y) => [on(F, half(y) - w, y, 0.02), on(F, half(y) - w, y, lift), corner(y, lift), on(G, -half(y) + w, y, lift), on(G, -half(y) + w, y, 0.02)];
    const a = line(Y0),
      b = line(y1);
    const tone = wide ? [EDGE, RIDGE, RIDGE, EDGE] : [SEAM, SEAM, SEAM, SEAM];
    for (let i = 0; i < 4; i++) quad4(out, 'steel', a[i], a[i + 1], b[i + 1], b[i], tone[i]);
    fan(out, 'steel', a.slice().reverse(), RIDGE);
    fan(out, 'steel', b, RIDGE);
    if (wide && detail > 1)
      for (const [P, s] of [[F, 1], [G, -1]]) {
        const q = [on(P, s * (half(Y0) - w + 0.02), Y0, lift + 0.06), on(P, s * (half(Y0) - w + 0.45), Y0, lift + 0.06), on(P, s * (half(y1) - w + 0.45), y1, lift + 0.06), on(P, s * (half(y1) - w + 0.02), y1, lift + 0.06)];
        quad4(out, 'steel', ...(s > 0 ? q : q.reverse()), EDGE);
      }
  });
}

/** A curved viewing deck hung under the glass peak. */
function deck(out, F, wide, reach, detail) {
  const y = CAP - 1.2,
    n = detail === 3 ? 14 : detail === 2 ? 8 : 5,
    back = half(y) - 0.6;
  const edge = (r, q) => Array.from({ length: n + 1 }, (_, i) => {
    const t = -Math.PI / 2 + (Math.PI * i) / n;
    return [Math.sin(t) * wide * q, back + 0.8 + Math.cos(t) * r];
  });
  const rim = edge(reach, 1),
    low = edge(reach * 0.55, 0.9);
  const at = (list, h) => list.map(([u, d]) => F.P(u, h, d));
  const top = at(rim, y + 0.15),
    mid = at(rim, y - 0.45),
    bot = low.map(([u, d]) => F.P(u, y - 1.9, d));
  const c = F.P(0, y + 0.15, back);
  for (let i = 0; i < n; i++) {
    tri(out, 'concrete', c, top[i], top[i + 1], LIGHT);
    quad4(out, 'wood', mid[i], mid[i + 1], top[i + 1], top[i], WHITE);
    quad4(out, 'steel', bot[i], bot[i + 1], mid[i + 1], mid[i], STEEL[1]);
  }
  fan(out, 'steel', [F.P(0, y - 1.9, back - 1), ...bot.slice().reverse()], RIDGE);
  if (detail < 2) return;
  for (let i = 0; i < n; i++) {
    const p = rim[i],
      q = rim[i + 1];
    for (const [h0, h1, slot, color] of [[y + 0.25, y + 1.25, 'glass', rgb('9fb7bf')], [y + 1.25, y + 1.36, 'wood', WHITE]]) {
      const f = [F.P(p[0], h0, p[1]), F.P(q[0], h0, q[1]), F.P(q[0], h1, q[1]), F.P(p[0], h1, p[1])];
      const g = [F.P(p[0], h0, p[1] - 0.1), F.P(q[0], h0, q[1] - 0.1), F.P(q[0], h1, q[1] - 0.1), F.P(p[0], h1, p[1] - 0.1)];
      quad4(out, slot, ...f, color);
      quad4(out, slot, ...g.reverse(), color);
    }
  }
}

/** The oval badge on the south face; its lettering is left out. */
function badge(out, detail) {
  const n = detail === 3 ? 40 : 20,
    cy = 57.5,
    rx = 15.5,
    ry = 8.2; // ry along the slope's height
  const at = (t, r, lift) => on(SOUTH, -1 + Math.cos(t) * rx * r, cy + Math.sin(t) * ry * r, lift);
  for (let i = 0; i < n; i++) {
    const a = (i * 2 * Math.PI) / n,
      b = ((i + 1) * 2 * Math.PI) / n;
    quad4(out, 'wood', at(a, 1, 0.5), at(b, 1, 0.5), at(b, 0.93, 0.5), at(a, 0.93, 0.5), EMBLEM);
    quad4(out, 'wood', at(a, 1, 0.05), at(b, 1, 0.05), at(b, 1, 0.5), at(a, 1, 0.5), EMBLEM_SIDE);
    quad4(out, 'wood', at(b, 0.93, 0.05), at(a, 0.93, 0.05), at(a, 0.93, 0.5), at(b, 0.93, 0.5), EMBLEM_SIDE);
  }
  // A plain fish crosses its left end.
  const fish = (pts, lift) => fan(out, 'wood', pts.map(([u, v]) => on(SOUTH, u - 1, cy + v, lift)), EMBLEM);
  fish([[-15, -2.6], [-11.5, -3.6], [-7, -2], [-2.6, 2], [-3.4, 3.8], [-8, 4.4], [-12.5, 2.4], [-15.4, -0.6]], 0.62);
  fish([[-15.2, -2.2], [-17.2, -6.6], [-14.6, -5.4], [-12.6, -7], [-12.6, -3.2]], 0.6);
}

/** One corner bastion, for the corner to the right of side F (u > 0) and left of side G. */
function bastion(out, F, G, detail, inner = 37) {
  const T = 78,
    B = 86.3,
    S0 = 67.4;
  // Point with a along F's u, d along F's normal, seen from the corner's own diagonal frame.
  const P = (u, y, d) => F.P(u, y, d);
  const box = (u0, u1, d0, d1, y0, y1, c, bottom = false) => fbox(out, 'concrete', F, u0, u1, y0, y1, d0, d1, c, { bottom });
  // Terraces: an L round the corner.
  box(inner, T, S0, T, UNDER, TOP, TAN);
  box(S0, T, inner, S0 + 0.02, UNDER, TOP, TAN);
  // Sloped faces and their hip.
  const y = UNDER,
    b = T + ((B - T) * (TOP - y)) / TOP;
  const face = (...p) => quad4(out, 'concrete', ...p);
  face(P(inner + 4, y, b), P(b, y, b), P(T, TOP, T), P(inner + 4, TOP, T), LIGHT);
  face(P(b, y, b), P(b, y, inner + 5), P(T, TOP, inner + 5), P(T, TOP, T), DEEP);
  tri(out, 'concrete', P(inner + 4, y, T), P(inner + 4, y, b), P(inner + 4, TOP, T), TAN);
  tri(out, 'concrete', P(b, y, inner + 5), P(T, y, inner + 5), P(T, TOP, inner + 5), TAN);
  if (detail === 0) return;
  // The raised portal frame against the steel.
  const L = HALF - 2.4,
    H = 12.6;
  for (const [E, s] of [[F, 1], [G, -1]]) {
    const u = (a, b2) => (s > 0 ? [a, b2] : [-b2, -a]);
    const put = (a, b2, y0, y1, d0, d1, c, bottom) => solid(out, 'concrete', E, ...u(a, b2), y0, y1, d0, d1, c, { bottom });
    put(inner, L + 4.4, 10.4, H, L - 1.6, L + 4.4, TAN, true);
    put(inner, inner + 2.4, TOP - 0.1, 10.5, L, L + 4.4, TAN, false);
    put(L - 1, L + 4.3, TOP - 0.1, 10.5, L, L + 4.3, DEEP, false);
    const [a, c] = u(inner + 2.3, L - 0.9);
    quad4(out, 'glass', E.P(a, TOP, L + 2.55), E.P(c, TOP, L + 2.55), E.P(c, 10.45, L + 2.55), E.P(a, 10.45, L + 2.55), DARK);
    if (detail === 3)
      for (let i = 1; i < 5; i++) {
        const v = a + ((c - a) * i) / 5;
        fbox(out, 'concrete', E, v - 0.5, v + 0.5, TOP - 0.05, 10.45, L + 2.4, L + 3.2, LIGHT);
      }
    // Parapet along the terrace.
    if (detail > 1) {
      put(inner, T, TOP - 0.05, TOP + 0.95, T - 0.45, T, LIGHT, false);
      put(inner, inner + 0.45, TOP - 0.05, TOP + 0.95, L + 4.3, T, LIGHT, false);
    }
  }
}

function base(out, detail) {
  // The core under the steel.
  abox(out, 'concrete', [-HALF, UNDER, -HALF], [HALF, Y0 + 0.05, HALF], TAN, { bottom: false });
  SIDES.forEach((F, k) => bastion(out, F, SIDES[(k + 1) % 4], detail));
  // Service decks along the two long sides.
  for (const F of [EAST, WEST]) {
    fbox(out, 'concrete', F, -37.1, 37.1, 5.6, TOP + 0.1, HALF - 0.5, 75.5, LIGHT, { bottom: true });
    fbox(out, 'concrete', F, -37.1, 37.1, UNDER, 0.9, HALF - 0.5, 74.5, DEEP);
    if (detail === 0) continue;
    for (let i = 0; i <= 6; i++) solid(out, 'concrete', F, -36 + i * 12 - 0.6, -36 + i * 12 + 0.6, 0.8, 5.7, 72.4, 74, TAN);
    if (detail > 1) {
      for (let i = 0; i < 6; i++) {
        const u = -30 + i * 12;
        quad4(out, 'glass', F.P(u - 3.4, 1, HALF + 0.12), F.P(u + 3.4, 1, HALF + 0.12), F.P(u + 3.4, 5, HALF + 0.12), F.P(u - 3.4, 5, HALF + 0.12), DARK);
      }
      solid(out, 'concrete', F, -37, 37, TOP, TOP + 1, 75, 75.5, LIGHT);
    }
  }
  // North entrance: a glazed wall under a long canopy between the bastions, with two stair houses.
  quad4(out, 'glass', NORTH.P(-36.5, 0, HALF + 0.12), NORTH.P(36.5, 0, HALF + 0.12), NORTH.P(36.5, 8, HALF + 0.12), NORTH.P(-36.5, 8, HALF + 0.12), DARK);
  fbox(out, 'steel', NORTH, -37, 37, 8.4, 9.4, HALF - 0.2, 74.8, RIDGE, { bottom: true });
  if (detail > 0) {
    for (const u of [-24, 22]) solid(out, 'concrete', NORTH, u - 2.6, u + 2.6, UNDER, 6.5, 77.6, 81, LIGHT);
    for (let i = 0; i <= 6; i++) solid(out, 'concrete', NORTH, -36 + i * 12 - 0.45, -36 + i * 12 + 0.45, UNDER, 8.45, 73, 73.9, TAN);
  }
  if (detail === 3) for (let i = 0; i < 24; i++) {
    const u = -34.5 + i * 3;
    fbox(out, 'wood', NORTH, u - 0.07, u + 0.07, 0, 8, HALF + 0.1, HALF + 0.24, WHITE);
  }
  // South: dark shop windows and pale awnings either side of the lodge.
  quad4(out, 'glass', SOUTH.P(-37, 0.2, HALF + 0.12), SOUTH.P(37, 0.2, HALF + 0.12), SOUTH.P(37, 6.8, HALF + 0.12), SOUTH.P(-37, 6.8, HALF + 0.12), DARK);
  for (const [a, b] of [[-36.9, -14], [12, 36.9]]) fbox(out, 'concrete', SOUTH, a, b, 7.4, 8.2, HALF - 0.2, 73, LIGHT, { bottom: true });
}

/** A gabled roof slab over a rectangle, ridge along z, with a thickness and open gables. */
function gable(out, x, hw, eave, ridge, z0, z1, t, detail, color) {
  for (const s of [-1, 1]) {
    const p = [[x + s * hw, eave, z1], [x + s * hw, eave, z0], [x, ridge, z0], [x, ridge, z1]];
    quad4(out, 'green', ...(s > 0 ? p : p.reverse()), color);
    const q = [[x + s * hw, eave - t, z0], [x + s * hw, eave - t, z1], [x, ridge - t, z1], [x, ridge - t, z0]];
    quad4(out, 'wood', ...(s > 0 ? q : q.reverse()), BEAM);
    const e = [[x + s * hw, eave - t, z1], [x + s * hw, eave - t, z0], [x + s * hw, eave, z0], [x + s * hw, eave, z1]];
    quad4(out, 'wood', ...(s > 0 ? e : e.reverse()), BEAM);
    const f = [[x + s * hw, eave - t, z1], [x + s * hw, eave, z1], [x, ridge, z1], [x, ridge - t, z1]];
    quad4(out, 'wood', ...(s > 0 ? f : f.reverse()), detail > 1 ? MOSS : color);
  }
}

function lodge(out, detail) {
  const x = -0.7,
    zf = 80.2,
    W = 27;
  // Log walls under the big gable, cut into the pyramid behind.
  const eave = 6.6,
    ridge = 15,
    hw = 29;
  const slope = (ridge - eave) / hw;
  const F = facade([x, zf], PLUS_Z);
  const wall = [F.P(-W, UNDER), F.P(W, UNDER), F.P(W, ridge - W * slope - 0.5), F.P(0, ridge - 0.5), F.P(-W, ridge - W * slope - 0.5)];
  fan(out, 'wood', wall, LOG);
  for (const s of [-1, 1]) {
    const G = facade([x + s * W, 0], s > 0 ? PLUS_X : MINUS_X);
    const a = s > 0 ? -zf : HALF,
      b = s > 0 ? -HALF : zf;
    quad4(out, 'wood', G.P(a, UNDER), G.P(b, UNDER), G.P(b, 7), G.P(a, 7), LOG);
  }
  gable(out, x, hw, eave, ridge, 63.5, 81.8, 0.45, detail, GREEN);
  // The entrance canopy on stone piers.
  gable(out, x, 10.2, 5.6, 9.8, 80, 103.2, 0.45, detail, GREEN);
  const piers = detail === 0 ? [101.5] : [101.5, 92];
  for (const z of piers)
    for (const s of [-1, 1]) {
      const c = x + s * 8.4;
      if (detail < 2) abox(out, 'wood', [c - 0.9, UNDER, z - 0.9], [c + 0.9, 5.8, z + 0.9], ROCK, { bottom: false });
      else {
        lathe(out, 'wood', [c, z], [[UNDER, 1.6, 1.6], [0, 1.45, 1.45], [2.6, 0.95, 0.95]], 4, ROCK, { rotation: Math.PI / 4 });
        abox(out, 'wood', [c - 0.35, 2.5, z - 0.35], [c + 0.35, 5.9, z + 0.35], BEAM, { bottom: false });
      }
    }
  if (detail === 0) return;
  // Glass between the logs of the big gable, and the way in.
  const pane = (u0, u1, y0, y1, d = 0.12, color = DARK) => quad4(out, 'glass', F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);
  pane(-5, 5, 0.1, 4.6);
  for (const s of [-1, 1]) {
    pane(s > 0 ? 6.5 : -14.5, s > 0 ? 14.5 : -6.5, 5.6, 8.9);
    pane(s > 0 ? 10.5 : -23, s > 0 ? 23 : -10.5, 0.5, 4.2);
  }
  // The round emblem over the door.
  const c = F.P(0, 11.2, 0);
  const ring = (r, z) => Array.from({ length: detail === 3 ? 20 : 10 }, (_, i, a = (i * 2 * Math.PI) / (detail === 3 ? 20 : 10)) => [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a), z]);
  fan(out, 'wood', ring(1.85, zf + 0.25), BEAM);
  if (detail > 1) fan(out, 'wood', ring(1.5, zf + 0.32), rgb('b9a48c'));
  if (detail < 2) return;
  // Log posts and rails.
  for (const u of [-26.6, -23.6, -15, -6, 6, 15, 23.6, 26.6]) fbox(out, 'wood', F, u - 0.35, u + 0.35, UNDER, Math.min(13.5, ridge - Math.abs(u) * slope - 0.6), 0.02, 0.7, BEAM);
  for (const y of [4.75, 9.1]) {
    const w = Math.min(26.8, (ridge - 0.6 - y) / slope);
    fbox(out, 'wood', F, -w, w, y, y + 0.55, 0.02, 0.5, BEAM, { bottom: true });
  }
  for (const s of [-1, 1]) for (const v of detail === 3 ? [8.5, 10.5, 12.5] : [10.5]) fbox(out, 'wood', F, s * v - 0.1, s * v + 0.1, 5.5, 9, 0.1, 0.25, LOG);
  // Trusses in the canopy's gable.
  const R = facade([x, 102.4], PLUS_Z);
  solid(out, 'wood', R, -9.4, 9.4, 5.1, 5.6, -0.25, 0.25, BEAM, { bottom: true });
  solid(out, 'wood', R, -0.25, 0.25, 5.5, 9.3, -0.2, 0.2, BEAM);
  for (const s of [-1, 1]) {
    for (const d of [-0.2, 0.2]) {
      const p = [R.P(0, 5.6, d), R.P(s * 0.5, 5.6, d), R.P(s * 4.9, 7.3, d), R.P(s * 4.6, 7.45, d)];
      quad4(out, 'wood', ...(s > 0 === d > 0 ? p : p.reverse()), BEAM);
    }
    solid(out, 'wood', facade([x + s * 9.2, 91.5], s > 0 ? PLUS_X : MINUS_X), -11.4, 11.4, 5.05, 5.45, -0.25, 0.25, BEAM, { bottom: true });
  }
  // Chimney.
  abox(out, 'wood', [x + 9, 9.5, 70.5], [x + 11, 15.6, 72.3], ROCK, { bottom: false });
  abox(out, 'wood', [x + 8.8, 15.5, 70.3], [x + 11.2, 15.9, 72.5], TAN, { bottom: true });
}

function build(out, detail) {
  skin(out, detail);
  base(out, detail);
  lodge(out, detail);
  deck(out, SOUTH, 12, 4.4, detail);
  deck(out, WEST, 13.2, 7.6, detail);
  if (detail > 0) badge(out, detail);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['steel', 'concrete', 'green', 'wood', 'glass'] });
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
