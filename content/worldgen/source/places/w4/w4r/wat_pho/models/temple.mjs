/**
 * Halls, galleries, chedis and prangs of a Bangkok royal temple, on top of thai.mjs: halls whose roof is
 * telescoped toward both ends over one long lower roof, galleries that follow a bent line with mitred
 * corners, porcelain chedis on a redented plan, ribbed prangs. `d` is the level of detail, 0 skyline to
 * 3 closeup. A hall stands in a frame F of place-recipe-kit's facade(): u along the ridge, v across it.
 */
import { abox, facade, fbox, lathe, quad4, rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { PLANS, horn, peristyle, podium, roofLength, skirt, slope, stack, walls } from './thai.mjs';

export const GROUND = -1.5;
export const WHITE = rgb('eceae2'),
  GOLD = rgb('c8982f'),
  MARBLE = rgb('b9b8b2');
export const at = (x, z, along = [1, 0]) => facade([x, z], along);
const flat = ([x, , z]) => [x, z];

const shell = (out, F, u0, u1, half, y, Y, color) => fbox(out, 'plaster', facade(flat(F.P(u0, 0, half)), F.along), 0, u1 - u0, y, Y, -2 * half, 0, color);
/** Height of a roof section `v` from its ridge, and how far out it still is at height `h`. */
export const roofAt = (slabs, v) => Math.min(...slabs.filter(([a, , b]) => v >= a - 1e-6 && v <= b + 1e-6).map(([a, y, b, Y]) => y + ((Y - y) * (v - a)) / (b - a)), v > slabs.at(-1)[2] ? slabs.at(-1)[3] : Infinity);
const widthAt = (slabs, h) => Math.max(0.3, ...slabs.map(([a, y, b, Y]) => (h >= y ? 0 : h <= Y ? b : a + ((b - a) * (y - h)) / (y - Y))));
const merge = (slabs, n) => (slabs.length <= n ? slabs : n === 1 ? [[0, slabs[0][1], slabs.at(-1)[2], slabs.at(-1)[3]]] : [slabs[0], [slabs[1][0], slabs[1][1], slabs.at(-1)[2], slabs.at(-1)[3]]]);

/** One length of a roof slab on both sides of a hall, with its eave board and underside. */
function apron(out, F, u0, u1, [v, y, V, Y], L, d) {
  for (const s of [1, -1]) {
    const [l, r] = s > 0 ? [u0, u1] : [u1, u0];
    slope(out, F.P(l, Y, s * V), F.P(r, Y, s * V), F.P(r, y, s * v), F.P(l, y, s * v), L, d);
    if (d < 2) continue;
    quad4(out, L.trimSlot, F.P(l, Y - 0.3, s * V), F.P(r, Y - 0.3, s * V), F.P(r, Y, s * V), F.P(l, Y, s * V), L.eave ?? L.trim);
    quad4(out, 'wood', F.P(r, Y - 0.3, s * V), F.P(l, Y - 0.3, s * V), F.P(l, y - 0.35, s * v), F.P(r, y - 0.35, s * v), L.soffit);
  }
}

/**
 * A temple hall, its middle at F's origin. `sections` from the middle outward: [half length, slabs], each
 * a gabled roof lower than the last; `lower` the slab that runs the whole length under them, carried round
 * the ends by `skirt` {y, tiers}. `wall` [half length, half width]; `columns` as in peristyle().
 */
export function temple(out, F, o, d, L) {
  const { half, sections, lower, skirt: S, wall, base = 0.9, columns, foot = GROUND, windows = 0, doors = 1, chofa = 1.8, recess = 0.8 } = o;
  const r = o.plain ? Math.max(0, d - 1) : d,
    last = sections.length - 1,
    top = sections[last][0],
    edge = lower ?? sections[last][1].at(-1),
    [, , V, Y] = edge;
  const ridge = sections[0][1][0][1];
  if (d === 0) {
    const e = (top + half) / 2;
    const [w, l] = [columns ? columns.b : wall[1], Math.min(e - 0.3, columns ? columns.a : wall[0])];
    shell(out, F, -l, l, w, foot, Y + ((ridge - Y) * (V - w)) / V - 0.1, L.wall);
    roofLength(out, F, -e, e, [[0, ridge, V, Y]], L, 0);
    return;
  }
  const cuts = sections.map(([, slabs]) => merge(slabs, d === 1 ? 1 : d === 2 ? 2 : 9));
  if (d > 1 || base > 1.4) podium(out, F, Math.max(wall[0], columns?.a ?? 0) + 0.8, Math.max(wall[1], columns?.b ?? 0) + 0.8, foot, base, L, r);
  // Walls and pillars stop under the lowest roof over them: along the sides, and under the roofs at the ends.
  const w1 = S ? Math.min(V - 0.5, widthAt(cuts[last], S.y)) : V,
    lean = (u, v) => (S ? S.y - (S.y - Y) * Math.max(0, (u - top + recess) / (half - top + recess), (v - w1) / (V - w1)) - (S.tiers > 1 ? 0.75 : 0.3) : Infinity),
    side = (v) => Y + ((V - v) * (edge[1] - Y)) / (V - edge[0]) - 0.3;
  const under = Math.min(side(wall[1]), lean(wall[0], wall[1]), roofAt(cuts[last], wall[1]) - 0.1);
  // Behind pillars the walls stand in the shade of the eaves, so that the pillars read on the dark side too.
  const shaded = columns && (d > 1 || o.colonnade) ? { ...L, wall: L.shade ?? L.wall } : L;
  if (!o.open || d === 1) walls(out, F, [-wall[0], wall[0], wall[1]], d > 1 || base > 1.4 ? base : foot, under, shaded, r, { windows: d === 1 ? 0 : windows, doors: d === 1 ? 0 : doors, head: o.head ?? 4, sill: o.sill ?? 1.3, wide: o.wide ?? 1.1, peak: o.peak });
  if (columns && (d > 1 || o.colonnade)) peristyle(out, F, columns.a, columns.b, d === 1 ? Math.min(columns.n, 6) : columns.n, d === 1 ? 2 : columns.m, base, Math.min(side(columns.b), lean(columns.a, 0), lean(0, columns.b)), columns.r ?? 0.36, columns.look ?? L, o.plain || columns.simple ? Math.min(d, 2) : d);
  // The roof, from the middle outward.
  cuts.forEach((slabs, i) => {
    const b = sections[i][0],
      final = i === last,
      options = { chofa, eave: 0.3, recess: final ? recess : 0.7, foot: final && S && d > 1 ? [widthAt(slabs, S.y), S.y] : undefined };
    if (i === 0) roofLength(out, F, -b, b, slabs, L, r, options);
    else {
      const a = sections[i - 1][0] - 0.3;
      roofLength(out, F, a, b, slabs, L, r, { ...options, ends: [false, true] });
      roofLength(out, F, -b, -a, slabs, L, r, { ...options, ends: [true, false] });
    }
    // The end of each section is closed under its slabs, down to the roof beyond or to the skirts.
    const next = cuts[i + 1],
      floor = next ? null : (S?.y ?? Y) - 0.4;
    for (const e of [1, -1])
      for (const s of [1, -1])
        slabs.forEach(([v, y, W, H], k) => {
          const u = e * (b - (next ? 0.65 : recess - 0.05));
          if (!next && S && d > 1 && H < S.y) return;
          const
            lo = (w, h) => (next ? Math.min(h - 0.4, roofAt(next, w) - 0.6) : Math.min(floor, h));
          if (k === 0 && !next && H <= floor) return;
          const q = [F.P(u, lo(v, y), s * v), F.P(u, lo(W, H), s * W), F.P(u, H - 0.05, s * W), F.P(u, y - 0.05, s * v)];
          if (k === 0) q.splice(0, 4, F.P(u, lo(v, H), s * v), F.P(u, lo(W, H), s * W), F.P(u, H + 0.05, s * W), F.P(u, H + 0.05, s * v));
          quad4(out, 'wood', ...(e * s > 0 ? [...q].reverse() : q), L.soffit);
        });
  });
  // Where the sides pass from the long lower roof to the roofs carried round the ends.
  const turn = S?.under && last ? sections[last - 1][0] - 0.3 : top - 0.1;
  if (lower) apron(out, F, -turn, turn, lower, L, r);
  // A riser between the long roof and the eave over it, so that no sky shows between them.
  if (lower && d > 1)
    cuts.forEach((slabs, i) => {
      const [u0, u1] = [i ? sections[i - 1][0] - 0.3 : -sections[0][0], Math.min(turn, sections[i][0])],
        h = roofAt(slabs, lower[0]) - 0.12;
      if (u1 <= u0 || h <= lower[1] || slabs.at(-1)[2] < lower[0]) return;
      for (const s of [1, -1])
        for (const e of i ? [1, -1] : [1]) {
          const q = [F.P(e * u0, lower[1] - 0.05, s * lower[0]), F.P(e * u1, lower[1] - 0.05, s * lower[0]), F.P(e * u1, h, s * lower[0]), F.P(e * u0, h, s * lower[0])];
          quad4(out, 'wood', ...(e * s > 0 ? q : q.reverse()), L.soffit);
        }
    });
  if (!S) return;
  const tiers = d > 1 ? (S.tiers ?? 1) : 1,
    out0 = top - recess,
    w0 = Math.min(V - 0.5, widthAt(cuts[last], S.y)),
    lerp = (p, q, f) => p + (q - p) * f;
  for (let k = 0; k < tiers; k++) {
    const t = k / tiers,
      T = (k + 1) / tiers,
      a = lerp(out0, half, t),
      // The first roof round the hall starts right under the foot of the last gabled one.
      foot1 = S.under && k === 1 ? cuts[last].at(-1) : null,
      b = foot1 ? foot1[2] - 0.15 : lerp(w0, V, t),
      h = foot1 ? foot1[3] - 0.3 : S.y - (S.y - Y) * t - (k ? 0.45 : 0),
      A = lerp(out0, half, T) + (k < tiers - 1 ? 0.4 : 0),
      B = lerp(w0, V, T),
      H = S.y - (S.y - Y) * T;
    skirt(out, F, [a, b, h], [A, B, H], L, r, { sides: [0, 1, 0, 1], eave: 0.3 });
    if (k && d > 1) {
      // The same riser between one of these roofs and the next.
      const x = Math.min(turn, a - 0.1),
        rise = (p, q) => quad4(out, 'wood', F.P(p[0], h - 0.05, p[1]), F.P(q[0], h - 0.05, q[1]), F.P(q[0], h + 0.55, q[1]), F.P(p[0], h + 0.55, p[1]), L.soffit);
      const [i, j] = [a - 0.02, b - 0.02];
      rise([i, j], [i, -j]);
      rise([-i, -j], [-i, j]);
      for (const e of [1, -1]) {
        rise([e > 0 ? x : -i, j], [e > 0 ? i : -x, j]);
        rise([e > 0 ? i : -x, -j], [e > 0 ? x : -i, -j]);
      }
    }
    // The long sides carried on from the end of the roof to the hips.
    const from = Math.min(turn, a);
    for (const e of [1, -1])
      for (const s of [1, -1]) {
        const way = (p, q) => (e * s > 0 ? [p, q] : [q, p]),
          [l, R] = way(from, A),
          [m, M] = way(from, Math.max(a, from + 0.02));
        if (S.under && k === 0 && d > 1) continue;
        slope(out, F.P(e * l, H, s * B), F.P(e * R, H, s * B), F.P(e * M, h, s * b), F.P(e * m, h, s * b), L, r);
        if (r > 1) {
          quad4(out, 'plaster', F.P(e * l, H - 0.3, s * B), F.P(e * R, H - 0.3, s * B), F.P(e * R, H, s * B), F.P(e * l, H, s * B), L.eave ?? L.trim);
          quad4(out, 'wood', F.P(e * R, H - 0.3, s * B), F.P(e * l, H - 0.3, s * B), F.P(e * m, h - 0.35, s * b), F.P(e * M, h - 0.35, s * b), L.soffit);
        }
      }
  }
}

/** A small open or walled hall between four mapped corners: one gable over a lower roof all round. */
export function sala(out, [x, z], along, half, width, o, d, L) {
  const { ridge = 6.6, eave = 2.9, wide = 0 } = o,
    F = facade([x, z], along),
    h = ridge - eave,
    e = Math.min(1.9, width * 0.5);
  if (d < 2) {
    for (const s of [1, -1]) quad4(out, 'plaster', F.P(-half * 0.9 * s, GROUND, s * width * 0.8), F.P(half * 0.9 * s, GROUND, s * width * 0.8), F.P(half * 0.9 * s, eave + 0.4, s * width * 0.8), F.P(-half * 0.9 * s, eave + 0.4, s * width * 0.8), L.wall);
    return roofLength(out, F, -half * 0.94, half * 0.94, [[0, ridge, width, eave]], L, 0);
  }
  const slabs = [[0, ridge, width * 0.62, eave + h * 0.34]],
    lower = [width * 0.56, eave + h * 0.27, width, eave];
  temple(out, F, { half, sections: [[half - e, slabs]], lower, skirt: { y: eave + h * 0.27 + 0.1 }, wall: [half - 2.1, Math.max(0.8, width - 1.9)], base: o.base ?? 0.6, windows: o.windows ?? 0, doors: 1, head: 2, sill: 0.6, open: wide === 0 && d > 2, columns: d > 1 && { a: half - 0.8, b: width - 0.75, n: d > 2 ? Math.max(3, Math.round(half / 1.5)) : 4, m: d > 2 ? 3 : 2, r: 0.22, simple: true }, chofa: 1, plain: o.plain ?? true }, d, L);
}

/**
 * A roofed gallery along a bent line: `line` its middle, roof slabs from the ridge outward on both sides,
 * mitred at the corners and gabled at the ends. `wall` is the offset of the closing wall (positive to the
 * right hand of the line as seen from outside its right side), `posts` the sides with pillars.
 */
export function gallery(out, line, slabs, { wall = 0, posts = [1, -1], gap = 4, floor = 0.45, paint, images = false, close = [true, true] }, d, L) {
  const n = line.length,
    dirs = [];
  for (let i = 0; i + 1 < n; i++) {
    const [a, b] = [line[i], line[i + 1]],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    dirs.push([(b[0] - a[0]) / l, (b[1] - a[1]) / l]);
  }
  const side = line.map((p, i) => {
    const [a, b] = [dirs[Math.max(0, i - 1)], dirs[Math.min(n - 2, i)]],
      m = [-(a[1] + b[1]), a[0] + b[0]],
      k = 2 / (m[0] * m[0] + m[1] * m[1]);
    return [m[0] * k, m[1] * k];
  });
  const P = (i, y, v) => [line[i][0] + side[i][0] * v, y, line[i][1] + side[i][1] * v];
  const roof = merge(slabs, d < 2 ? 1 : d),
    [, , V, Y] = roof.at(-1),
    ridge = roof[0][1];
  for (let i = 0; i + 1 < n; i++) {
    const j = i + 1;
    for (const s of [1, -1]) {
      const [l, r] = s > 0 ? [i, j] : [j, i];
      for (const [v, y, W, H] of roof) {
        slope(out, P(l, H, s * W), P(r, H, s * W), P(r, y, s * v), P(l, y, s * v), L, d);
        if (d < 2) continue;
        quad4(out, 'plaster', P(l, H - 0.24, s * W), P(r, H - 0.24, s * W), P(r, H, s * W), P(l, H, s * W), L.eave ?? L.trim);
        if (d > 2) quad4(out, 'wood', P(r, H - 0.24, s * W), P(l, H - 0.24, s * W), P(l, y - 0.3, s * v), P(r, y - 0.3, s * v), L.soffit);
      }
      // The floor's edge, and the closing wall seen from this side.
      const E = V - 0.55,
        w = d < 2 ? s * Math.max(0.4, E - 0.4) : wall + s * 0.15,
        up = d < 2 ? Y - 0.05 : roofAt(roof, Math.min(V, Math.abs(w))) - 0.3;
      if (d > 1) {
        quad4(out, 'stone', P(l, GROUND, s * E), P(r, GROUND, s * E), P(r, floor, s * E), P(l, floor, s * E), L.base);
        if (s > 0) quad4(out, 'stone', P(i, floor, E), P(j, floor, E), P(j, floor, -E), P(i, floor, -E), MARBLE);
      }
      quad4(out, 'plaster', P(l, d < 2 ? GROUND : floor, w), P(r, d < 2 ? GROUND : floor, w), P(r, up, w), P(l, up, w), d < 2 ? L.wall : (paint ?? L.wall));
    }
    if (d < 2) continue;
    if (d > 2) {
      const F = facade(line[i], dirs[i]),
        l = Math.hypot(line[j][0] - line[i][0], line[j][1] - line[i][1]);
      fbox(out, 'plaster', F, 0, l, ridge - 0.1, ridge + 0.24, -0.18, 0.18, L.trim);
    }
    for (const s of posts) {
      const v = s * (V - 1),
        [a, b] = [P(i, 0, v), P(j, 0, v)],
        l = Math.hypot(b[0] - a[0], b[2] - a[2]),
        k = Math.max(1, Math.round(l / (d > 2 ? gap : gap * 2)));
      for (let q = i ? 1 : 0; q <= k; q++) {
        const [x, z] = [a[0] + ((b[0] - a[0]) * q) / k, a[2] + ((b[2] - a[2]) * q) / k],
          R = 0.25,
          c = [[x - R, z + R], [x + R, z + R], [x + R, z - R], [x - R, z - R]];
        for (let e = 0; e < 4; e++) quad4(out, 'plaster', [c[e][0], floor, c[e][1]], [c[(e + 1) % 4][0], floor, c[(e + 1) % 4][1]], [c[(e + 1) % 4][0], Y, c[(e + 1) % 4][1]], [c[e][0], Y, c[e][1]], L.wall);
      }
      // Gilded Buddhas in a row on their ledge along the wall.
      if (!images || d < 3) continue;
      const m = Math.max(1, Math.round(l / (gap * 1.2)));
      for (let q = 0; q < m; q++) {
        const t = (q + 0.5) / m,
          p = P(i, 0, wall + s * 0.95),
          e = P(j, 0, wall + s * 0.95);
        buddha(out, [p[0] + (e[0] - p[0]) * t, p[2] + (e[2] - p[2]) * t], floor);
      }
    }
  }
  for (const [e, i, way] of [[0, 0, -1], [1, n - 1, 1]]) {
    if (!close[e]) continue;
    // Gable and end wall.
    const g = [P(i, Y, -V), P(i, Y, V), P(i, ridge - 0.05, 0)];
    tri(out, d < 2 ? 'plaster' : 'porcelain', ...(way > 0 ? [g[1], g[0], g[2]] : g), d < 2 ? L.wall : L.pediment);
    const E = V - 0.6,
      q = [P(i, GROUND, -E), P(i, GROUND, E), P(i, Y, E), P(i, Y, -E)];
    quad4(out, 'plaster', ...(way > 0 ? [q[1], q[0], q[3], q[2]] : q), L.wall);
    if (d === 3) horn(out, 'gold', P(i, ridge + 0.1, 0), [dirs[Math.min(i, n - 2)][0] * way, 0, dirs[Math.min(i, n - 2)][1] * way], 1, L.barge, d, 0.5);
  }
}

/** A seated figure on its pedestal. */
function buddha(out, [x, z], y) {
  abox(out, 'stone', [x - 0.55, y, z - 0.55], [x + 0.55, y + 0.75, z + 0.55], MARBLE, { bottom: false });
  lathe(out, 'gold', [x, z], [[y + 0.75, 0.52, 0.52], [y + 1, 0.5, 0.5], [y + 1.55, 0.3, 0.3], [y + 1.85, 0.16, 0.16], [y + 2.3, 0, 0]], 4, GOLD, { capTop: false });
}

// ---------------------------------------------------------------------------------- chedis and prangs

/** The plan of a square chedi whose corners are cut back in twenty steps. */
const corner = [[0.56, 1], [0.56, 0.9], [0.68, 0.9], [0.68, 0.79], [0.79, 0.79], [0.79, 0.68], [0.9, 0.68], [0.9, 0.56], [1, 0.56]];
const turned = (points) => {
  const ring = [];
  for (let q = 0; q < 4; q++)
    for (const [a, b] of points) {
      let p = [a, b];
      for (let i = 0; i < q; i++) p = [p[1], -p[0]];
      ring.push(p);
    }
  return ring;
};
const REDENTED = turned(corner);

/** Profile of a great chedi as [height, half width, part], measured on one of 42 m. */
const GREAT = [
  [0, 7.75, 'white'], [1.55, 7.7, 'white'], [1.86, 6.5, 'red'], [2.7, 6.85, 'tile'], [2.95, 6.7, 'edge'], [3.55, 5.55, 'red'], [4.3, 6.05, 'tile'], [4.6, 5.95, 'edge'],
  [5.1, 5.15, 'red'], [5.75, 5.45, 'tile'], [5.95, 5.35, 'edge'], [6.5, 4.4, 'red'], [7.3, 4.85, 'tile'], [7.6, 4.8, 'edge'], [8.1, 4.2, 'red'], [8.75, 4.35, 'tile'], [8.95, 4.2, 'edge'],
  [9.4, 3.5, 'red'], [10.4, 3.9, 'tile'], [10.7, 3.8, 'edge'], [11.1, 3.45, 'red'], [12, 3.65, 'tile'], [12.6, 3.15, 'red'], [13.2, 3.4, 'edge'], [14.5, 3.05, 'tile'], [14.8, 2.6, 'red'],
  [15.3, 2.45, 'bell'], [19.6, 1.8, 'bell'], [20.1, 1.95, 'edge'], [20.9, 1.6, 'tile'], [22.6, 1.25, 'bell'], [23.1, 1.12, 'edge'],
];
/** A great porcelain chedi of height `h` at p in the colours `C` {white, red, tile, edge, bell, ring, spire}. */
export function chedi(out, p, h, C, d) {
  const s = h / 42;
  if (d < 2) {
    const rows = d ? [[-1.5, 7.6, C.white], [1.6, 7.6, C.white], [1.7, 6.5, C.tile], [9.2, 4.1, C.tile], [14.8, 2.75, C.tile], [21, 1.6, C.bell], [23.2, 1, C.tile], [33, 0.36, C.ring], [42, 0, C.spire]] : [[-1.5, 7.1, C.tile], [14.8, 2.7, C.tile], [23, 1.1, C.bell], [42, 0, C.ring]];
    stack(out, 'porcelain', p, d ? PLANS.pillar : PLANS.plain, rows.map(([y, w, c]) => [y < 0 ? y : y * s, w * s, c]), { cap: false });
    return;
  }
  const rows = [[GROUND, 7.75 * s, C.white]];
  for (const [y, w, part] of d === 3 ? GREAT : GREAT.filter(([y, , part], i) => (y < 2.8 || part === 'bell' || (part === 'tile' && i % 2)))) if (y > 0) rows.push([y * s, w * s, C[part]]);
  stack(out, 'porcelain', p, d === 3 ? REDENTED : PLANS.square, rows, { cap: false });
  // The ringed spire and its needle.
  const spire = [[23.1 * s, 1.12 * s, C.ring]],
    n = d === 3 ? 14 : 3;
  for (let i = 0; i < n; i++) {
    const y = 23.1 + (14 * i) / n,
      Y = 23.1 + (14 * (i + 1)) / n,
      w = 0.95 * Math.pow(1 - i / (n + 2.2), 0.95);
    spire.push([(y + (Y - y) * 0.25) * s, w * 0.8 * s, C.ring], [(y + (Y - y) * 0.7) * s, w * s, C.spire], [Y * s, w * 0.82 * s, C.ring]);
  }
  spire.push([37.4 * s, 0.3 * s, C.spire], [38 * s, 0.16 * s, C.spire], [h, 0, C.spire]);
  stack(out, 'porcelain', p, d === 3 ? PLANS.octagon : PLANS.plain, spire, { cap: false });
}

/** One of the many small chedis: the same form with fewer mouldings. */
export function smallChedi(out, p, h, C, d) {
  const s = h / 9;
  if (d === 0) return;
  if (d === 1) return stack(out, 'porcelain', p, PLANS.plain, [[GROUND, 1.15 * s, C.tile], [h, 0, C.tile]], { cap: false });
  const rows =
    d === 2
      ? [[GROUND, 1.2, C.white], [0.7, 1.2, C.white], [3.4, 0.62, C.tile], [9, 0, C.ring]]
      : [[GROUND, 1.25, C.white], [0.7, 1.25, C.white], [0.85, 1.02, C.red], [1.45, 1.06, C.tile], [1.6, 0.86, C.red], [2.3, 0.88, C.tile], [2.45, 0.62, C.red], [4.5, 0.42, C.bell], [9, 0, C.ring]];
  stack(out, 'porcelain', p, d === 3 ? PLANS.pillar : PLANS.plain, rows.map(([y, w, c]) => [y < 0 ? y : y * s, w * s, c]), { cap: false });
}

/** A marble prang: a battered base of mouldings, the niche storey, the ribbed cap and a gilded trident. */
export function prang(out, p, h, d) {
  const s = h / 14.6,
    [a, b, g] = [rgb('a9a8a2'), rgb('8f9191'), rgb('c0beb6')];
  if (d < 2) return stack(out, 'stone', p, PLANS.plain, [[GROUND, 2.4 * s, a], [5.2 * s, 1.15 * s, a], [11.6 * s, 0.85 * s, b], [13.3 * s, 0.1, a]], { cap: false });
  const rows = [[GROUND, 3 * s, a], [0.75 * s, 3 * s, g]];
  const n = d === 3 ? 7 : 2;
  for (let i = 0; i < n; i++) {
    const w = 2.6 * Math.pow(1 - i / (n + 2.4), 0.85) + 0.15,
      y = 0.75 + (4.9 * i) / n,
      Y = 0.75 + (4.9 * (i + 1)) / n;
    rows.push([y * s, w * s, b], [(y + (Y - y) * 0.6) * s, w * 0.9 * s, a], [Y * s, w * 0.97 * s, g]);
  }
  rows.push([5.8 * s, 1.05 * s, b], [8 * s, 0.98 * s, a], [8.3 * s, 1.25 * s, GOLD], [8.7 * s, 1.15 * s, GOLD]);
  if (d === 3) for (let i = 0; i < 6; i++) rows.push([(8.8 + i * 0.72) * s, (1.12 - i * 0.055) * s, b], [(9.4 + i * 0.72) * s, (1.14 - i * 0.07) * s, a]);
  rows.push([12.9 * s, 0.62 * s, a], [13.4 * s, 0.1 * s, a]);
  stack(out, 'stone', p, PLANS.octagon, rows, { cap: false });
  stack(out, 'gold', p, PLANS.plain, [[13.2 * s, 0.09, GOLD], [h, 0, GOLD]], { cap: false });
  if (d < 3) return;
  for (let q = 0; q < 4; q++) {
    const c = [[0, 1], [1, 0], [0, -1], [-1, 0]][q],
      F = facade([p[0] + c[0] * 1.03 * s, p[1] + c[1] * 1.03 * s], [c[1], -c[0]]),
      A = facade(p, [c[1], -c[0]]);
    quad4(out, 'gold', F.P(-0.36, 5.9 * s, 0.05), F.P(0.36, 5.9 * s, 0.05), F.P(0.36, 7.3 * s, 0.05), F.P(-0.36, 7.3 * s, 0.05), rgb('4a3a22'));
    tri(out, 'gold', F.P(-0.55, 7.25 * s, 0.1), F.P(0.55, 7.25 * s, 0.1), F.P(0, 8.3 * s, 0.1), GOLD);
    for (const [y, reach] of [[13.5, 0.6], [13.9, 0.42]]) tri(out, 'gold', A.P(0, y * s, 0), A.P(reach, (y + 0.45) * s, 0), A.P(0, (y + 0.16) * s, 0), GOLD);
  }
}

/** The crown of a gate at p over a body `half` wide: shrinking tiers from y, a bell and a spire to `tip`. */
function crown(out, p, half, y, tip, C, n, plan) {
  const h = tip - y,
    rows = [[y, half * 1.15, C.edge]];
  for (let i = 0; i < n; i++) {
    const w = half * (1.1 - (0.75 * i) / n);
    rows.push([y + h * 0.52 * ((i + 0.55) / n), w * 0.92, C.tile], [y + h * 0.52 * ((i + 0.95) / n), w * 0.98, C.edge], [y + h * 0.52 * ((i + 1) / n), w * 0.75, C.red]);
  }
  rows.push([y + h * 0.62, half * 0.22, C.bell], [tip, 0, C.edge]);
  stack(out, 'porcelain', p, plan, rows, { cap: false });
}
/**
 * A porcelain gate: clustered posts, a lintel and a crown of shrinking tiers, on a white plinth. `niches`
 * sets a guardian in a lower crowned niche on each side of the door. F faces out.
 */
export function gate(out, F, d, C, { half = 1.6, body = 3.6, tip = 8.6, deep = 2, niches = false } = {}) {
  if (d < 2) return;
  const p = flat(F.P(0, 0, -deep / 2)),
    door = half * 0.5;
  for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [-half, -door] : [door, half];
    fbox(out, 'porcelain', F, a, b, GROUND, body, -deep, 0, C.white);
  }
  fbox(out, 'porcelain', F, -half, half, body * 0.78, body, -deep, 0, C.tile, { bottom: true });
  // The sill the leaves stand on, and the leaves.
  fbox(out, 'plaster', F, -door, door, GROUND, 0.3, 0.15 - deep, -0.15, WHITE);
  for (const D of d > 2 ? [-0.5, 0.5 - deep] : [-0.5]) {
    const q = [F.P(-door, 0.3, D), F.P(door, 0.3, D), F.P(door, body * 0.8, D), F.P(-door, body * 0.8, D)];
    quad4(out, 'wood', ...(D === -0.5 ? q : q.reverse()), rgb('8c2f28'));
  }
  crown(out, p, half, body, tip, C, d === 3 ? 4 : 2, PLANS.octagon);
  if (d < 3) return;
  // White jambs round the leaves.
  for (const s of [-1, 1]) fbox(out, 'plaster', F, s * door - 0.13, s * door + 0.13, 0.3, body * 0.78, -0.5, 0.08, WHITE);
  if (!niches) return;
  const w = half * 0.42,
    top = body * 0.72;
  for (const s of [-1, 1]) {
    const u = s * (half + w);
    fbox(out, 'plaster', F, u - w - 0.25, u + w + 0.25, GROUND, 0.55, -deep + 0.1, 0.2, WHITE);
    fbox(out, 'porcelain', F, u - w, u + w, 0.55, top, -deep + 0.3, -0.1, C.tile);
    quad4(out, 'wood', F.P(u - w * 0.72, 0.6, -0.05), F.P(u + w * 0.72, 0.6, -0.05), F.P(u + w * 0.72, top - 0.35, -0.05), F.P(u - w * 0.72, top - 0.35, -0.05), rgb('7a2a26'));
    lathe(out, 'gold', flat(F.P(u, 0, 0.02)), [[0.55, 0.3, 0.3], [1.5, 0.24, 0.24], [1.75, 0.13, 0.13], [2.25, 0, 0]], 4, GOLD, { capTop: false });
    crown(out, flat(F.P(u, 0, -deep / 2 + 0.1)), w * 1.1, top, top + (tip - body) * 0.72, C, 2, PLANS.pillar);
  }
}
export { PLANS, abox, facade, fbox, lathe, quad4, rgb, stack, tri };
