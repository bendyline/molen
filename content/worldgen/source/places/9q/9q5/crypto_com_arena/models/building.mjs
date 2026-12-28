/**
 * Crypto.com Arena, Los Angeles (NBBJ, 1999; until 2021 Staples Center): a gray metal bowl, 142 m across, whose roof is one tilted disc, set
 * into a lower ring of white curved screens with great curtains of green glass between them. A long pointed blade with the arena's name lies
 * across the roof and shoots out over Star Plaza; a low wing with an oval end runs up Figueroa Street.
 *
 * Frame (footprint.json): +Z looks south-east over Figueroa Street, +X north-east to Star Plaza and downtown. Y = 0 is 73.5 m, the pavement.
 * Heights are those of the public lidar survey of 2016, given here in metres over 65.9 m (`L`); `y()` turns them into the model's.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { extrude, facade, fan, fbox, quad4, rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

const pick = (detail, ...values) => values[detail];
const range = (n) => Array.from({ length: n }, (_, i) => i);
const UP = [0, 1, 0];
const RAD = Math.PI / 180;
const lerp = (a, b, f) => a.map((v, i) => v + (b[i] - v) * f);
/** A planar convex polygon turned to look the way `dir` points. */
function face(out, slot, points, dir, color) {
  const [a, b, c] = points;
  const u = b.map((v, i) => v - a[i]),
    w = c.map((v, i) => v - a[i]);
  const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
  const p = n[0] * dir[0] + n[1] * dir[1] + n[2] * dir[2] < 0 ? points.slice().reverse() : points;
  if (p.length === 3) tri(out, slot, ...p, color);
  else if (p.length === 4) quad4(out, slot, ...p, color);
  else fan(out, slot, p, color);
}
/** A color taken down. */
const dim = (c, f) => c.map((v, i) => (i < 3 ? v * f : v));
/** An open-ended bar of `n` sides from a to b. */
function bar(out, slot, a, b, w, color, n = 4) {
  const v = b.map((x, i) => x - a[i]),
    l = Math.hypot(...v);
  if (l < 1e-6) return;
  const t = v.map((x) => x / l),
    r = Math.abs(t[1]) < 0.95 ? [t[2], 0, -t[0]] : [1, 0, 0],
    k = Math.hypot(...r),
    s = r.map((x) => x / k),
    q = [t[1] * s[2] - t[2] * s[1], t[2] * s[0] - t[0] * s[2], t[0] * s[1] - t[1] * s[0]];
  const h = w / 2 / Math.cos(Math.PI / n);
  const R = (c, i) => {
    const e = ((i + 0.5) / n) * 2 * Math.PI;
    return c.map((x, j) => x + (s[j] * Math.cos(e) + q[j] * Math.sin(e)) * h);
  };
  for (const i of range(n)) quad4(out, slot, R(a, i), R(a, i + 1), R(b, i + 1), R(b, i), color);
}
/** Letters as strokes on a 4 by 6 grid. */
const GLYPH = {
  A: '0026 2640 1232', B: '0006 0636 3645 4544 4433 3303 3342 4241 4130 3000', C: '4536 3616 1605 0501 0110 1030 3041', D: '0006 0626 2644 4442 4220 2000',
  E: '4000 0006 0646 0333', F: '0006 0646 0333', G: '4536 3616 1605 0501 0110 1030 3041 4143 4323', H: '0006 4046 0343', I: '2026', J: '4641 4130 3010 1001', K: '0006 0246 1340',
  L: '0600 0040', M: '0006 0623 2346 4640', N: '0006 0640 4046', O: '1030 3041 4145 4536 3616 1605 0501 0110', P: '0006 0636 3645 4544 4433 3303', Q: '1030 3041 4145 4536 3616 1605 0501 0110 2240',
  R: '0006 0636 3645 4544 4433 3303 2340', S: '4536 3616 1605 0504 0413 1333 3342 4241 4130 3010 1001', T: '2026 0646', U: '0601 0110 1030 3041 4146', V: '0620 2046', W: '0610 1023 2330 3046', X: '0046 0640', Y: '0623 2346 2320', Z: '0646 4600 0040',
  '1': '2026 2615', '8': '1030 3041 4142 4233 3313 1304 0405 0516 1636 3645 4544 4433 1302 0201 0110', '.': '2021', '-': '1333',
};
/** Writes `text` through map(u, v) → point, u centered, v up from 0; `size` the letters' height. */
function write(out, slot, map, text, size, color, dir, { weight = 0.17, gap = 1.1 + weight * 6, narrow = 1 } = {}) {
  const k = (size / 6) * narrow,
    r = size / 6,
    adv = 4 * k + gap * r,
    w = (size * weight) / 2,
    width = (c) => (c === ' ' ? 0.55 : c === 'I' || c === '.' || c === '1' ? 0.62 : 1) * adv;
  let u = -([...text].reduce((s, c) => s + width(c), 0) - gap * r) / 2;
  for (const c of text) {
    const thin = c === 'I' || c === '.' || c === '1' ? 1 : 0;
    for (const s of (GLYPH[c] ?? '').split(' ').filter(Boolean)) {
      const [a, b, e, f] = [...s].map(Number),
        [x0, y0, x1, y1] = [u + (a - thin) * k, b * r, u + (e - thin) * k, f * r],
        l = Math.hypot(x1 - x0, y1 - y0),
        [tx, ty] = [((x1 - x0) / l) * w, ((y1 - y0) / l) * w];
      const q = [[x0 - tx - ty, y0 - ty + tx], [x0 - tx + ty, y0 - ty - tx], [x1 + tx + ty, y1 + ty - tx], [x1 + tx - ty, y1 + ty + tx]];
      face(out, slot, q.map(([x, y]) => map(x, y + w)), dir, color);
    }
    u += width(c);
  }
}
/** Writes on a wall. */
const sign = (out, slot, F, text, u, y, size, d, color, o) => write(out, slot, (x, v) => F.P(u + x, y + v, d), text, size, color, [F.normal[0], 0, F.normal[1]], o);
// The arena writes its name in small letters: x-height four of the grid's units over a base line at two.
Object.assign(GLYPH, { c: '4536 3616 1605 0503 0312 1232 3243', r: '0206 0426 2646', y: '0622 4610', p: '0006 0636 3645 4543 4332 3202', t: '1813 1322 2232 0636', o: '1232 3243 4345 4536 3616 1605 0503 0312', m: '0206 0636 2226 3645 4542', '.': '2223' });

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.9 },
  paint: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.6 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.18 },
};
const PAINT = ['panel', 'roof', 'mark', 'mark2', 'shade', 'solar'];
const folded = (draw) => (out) => {
  const to = {};
  for (const how of ['addQuad', 'addTriangle', 'addConvexPolygon', 'addCap']) to[how] = (slot, ...rest) => out[how](PAINT.includes(slot) ? 'paint' : slot, ...rest);
  return draw(to);
};
const WHITE = rgb('e9ebea'),
  SEAM = rgb('b9bebf'),
  BOWL = rgb('b4babf'),
  BOWLSEAM = rgb('8d959b'),
  ROOF = rgb('f0efea'),
  ROOFSEAM = rgb('c6c7c4'),
  DECK = rgb('c9c2b2'),
  SOLAR = rgb('4a5662'),
  BLADE = rgb('41688a'),
  GLASS = rgb('4f716f'),
  GLASS2 = rgb('5e8582'),
  MULL = rgb('a9b9b6'),
  BLACK = rgb('2c3236'),
  DOORS = rgb('39474b'),
  BASE = rgb('b8b2a5'),
  SIGN = rgb('2350a4'),
  LETTER = rgb('f6f7f8'),
  STEEL = rgb('c3c8ca');
const y = (L) => L - 7;
const C = [-1.5, -3],
  R = 70.8,
  RF = 66,
  PODIUM = y(29.6),
  SCREEN = y(31.4),
  FOOT = -1.6;
/** The tilted plane of the roof. */
const plane = (x, z) => y(42 - 0.083 * (x - 2) - 0.03 * (z + 20));
const ring = (r, t) => [C[0] + r * Math.cos(t), C[1] + r * Math.sin(t)];

// -------------------------------------------------------------------------------------------- bowl and roof

function bowl(out, d) {
  const n = pick(d, 16, 28, 48, 72), at = (r, i, h) => { const [x, z] = ring(r, (2 * Math.PI * i) / n); return [x, h ?? plane(x, z), z]; };
  const top = (i, r = R) => at(r, i), low = y(24);
  for (const i of range(n)) {
    const t = (2 * Math.PI * (i + 0.5)) / n, N = [Math.cos(t), -0.1, Math.sin(t)];
    face(out, 'panel', [at(RF, i, FOOT), at(RF, i + 1, FOOT), at(RF, i + 1, 12), at(RF, i, 12)], N, BOWL);
    // The wall leans out as it climbs; bands of its panels run level with the roof's edge.
    const k = pick(d, 1, 1, 3, 6), mix = (j, f) => lerp(at(RF, j, 12), top(j), f);
    face(out, 'panel', [mix(i, 0), mix(i + 1, 0), mix(i + 1, 1), mix(i, 1)], N, BOWL);
    if (d > 1) for (const j of range(k)) { const f = 0.45 + (0.52 * (j + 0.5)) / k, e = d > 2 ? 0.0026 : 0.004, p = (v, w) => { const q = mix(v, w); return [q[0] + N[0] * 0.05, q[1], q[2] + N[2] * 0.05]; }; face(out, 'mark', [p(i, f - e), p(i + 1, f - e), p(i + 1, f + e), p(i, f + e)], N, BOWLSEAM); }
    if (d > 2) { const p = (v, w) => { const q = lerp(mix(i, w), mix(i + 1, w), v); return [q[0] + N[0] * 0.06, q[1], q[2] + N[2] * 0.06]; }; face(out, 'mark2', [p(0.49, 0.43), p(0.51, 0.43), p(0.51, 0.99), p(0.49, 0.99)], N, BOWLSEAM); }
    // Rim and roof.
    const up = (p, h) => [p[0], p[1] + h, p[2]], rim = d > 1 ? 0.5 : 0;
    if (d > 1) {
      face(out, 'panel', [top(i), top(i + 1), up(top(i + 1), rim), up(top(i), rim)], N, WHITE);
      face(out, 'panel', [up(top(i), rim), up(top(i + 1), rim), up(top(i + 1, R - 1), rim), up(top(i, R - 1), rim)], UP, WHITE);
      face(out, 'panel', [top(i, R - 1), top(i + 1, R - 1), up(top(i + 1, R - 1), rim), up(top(i, R - 1), rim)], [-N[0], 0, -N[2]], WHITE);
    }
    const r1 = d > 1 ? R - 1 : R;
    face(out, 'roof', [top(i, r1), top(i + 1, r1), [C[0], plane(...C), C[1]]], UP, ROOF);
  }
  if (d < 1) return;
  // Seams of the roof on either side of the blade and the solar panels between them.
  const lift = (x, z, h) => [x, plane(x, z) + h, z];
  if (d > 1) {
    const seam = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), w = d > 2 ? 0.14 : 0.25, s = [((b[1] - a[1]) / l) * w, (-(b[0] - a[0]) / l) * w]; face(out, 'mark', [[a, 1], [a, -1], [b, -1], [b, 1]].map(([p, e]) => lift(p[0] + s[0] * e, p[1] + s[1] * e, 0.07)), UP, ROOFSEAM); };
    for (const [a, b] of [[[-45, -8], [-43.5, 48]], [[-27, 0], [-24.5, 58]], [[-9, 5.5], [-6.5, 64.5]], [[10, 12], [10.5, 65]], [[27, 17.5], [27.5, 58]], [[-58, -40], [-33, -57]], [[-42, -28], [-2, -69]], [[-22, -21], [17.5, -64]], [[-4, -15], [34, -57]], [[14, -8], [48, -45]], [[32, -1], [58, -31]]]) seam(a, b);
  }
  const patch = [
    [[-59, 3], [-46, 16], [-45, 45], [-57, 30]], [[-42, 20], [-29, 31], [-26, 56], [-41, 47]], [[-25, 31], [-11, 36], [-9, 61.5], [-23, 56.5]], [[-7, 37], [8.5, 41], [8.5, 62.5], [-5.5, 62.5]], [[12, 41], [25, 42], [25.5, 58.5], [12.5, 62.5]], [[29, 41], [42.5, 39], [42.5, 46], [29.5, 56.5]],
    [[-40, -47], [-25, -49], [-4, -70], [-20, -66.5]], [[-20, -48], [-2, -46], [15.5, -65], [0, -69.5]], [[2, -45], [16.5, -39.5], [32, -58], [19, -64]], [[20, -38], [31, -31], [46, -48], [35.5, -56]], [[35, -29], [45, -19.5], [56, -36], [49, -43.5]], [[48, -18], [61.5, 1], [64, -14], [57, -30]],
  ];
  for (const [a, b, c, e] of patch) {
    // Rows between the seams; from afar one field.
    const rows = pick(d, 0, 1, 5, 10), P = (u, v) => { const s = lerp(a, b, u), t = lerp(e, c, u); return lerp(s, t, v); };
    for (const i of range(rows)) { const [v0, v1] = [(i + (rows > 1 ? 0.12 : 0)) / rows, (i + (rows > 1 ? 0.88 : 1)) / rows]; face(out, 'solar', [P(0, v0), P(1, v0), P(1, v1), P(0, v1)].map(([x, z], j) => lift(x, z, d > 1 && j > 1 ? 0.55 : 0.14)), UP, SOLAR); }
  }
}

/** The blade: stations [x, back edge, front edge, top L]. */
const ST = [[-64, -28.6, -19.5, 50.2], [-52, -27.2, -13, 49.8], [-40, -24.8, -7.5, 49.1], [-28, -22, -2.6, 48.5], [-16, -18.4, 1.7, 48], [-4, -14.3, 5.8, 47.3], [8, -9.8, 9.9, 46.2], [20, -5, 13.7, 44.8], [32, 0.2, 17.2, 43.4], [44, 6, 20.4, 41.6], [56, 12, 23.2, 39.8], [68, 18.6, 25.7, 38], [83.5, 27.4, 27.9, 35.4]];
function blade(out, d) {
  const st = d > 1 ? ST : ST.filter((_, i) => i % 3 === 0 || i === 12), under = ([x, a, , L]) => (x < 60 ? plane(x, a) - 0.4 : x < 70 ? y(33.4) : y(L) - 0.5);
  for (let i = 1; i < st.length; i++) {
    const [p, q] = [st[i - 1], st[i]], T = (s, k) => [s[0], y(s[3]), s[k]], B = (s, k) => [s[0], under(s), s[k]];
    face(out, 'panel', [T(p, 1), T(q, 1), T(q, 2), T(p, 2)], UP, BLADE);
    face(out, 'panel', [B(p, 1), B(q, 1), T(q, 1), T(p, 1)], [0.4, 0, -1], STEEL);
    face(out, 'panel', [B(p, 2), B(q, 2), T(q, 2), T(p, 2)], [-0.4, 0, 1], STEEL);
    if (q[0] > 56) face(out, 'panel', [B(p, 1), B(q, 1), B(q, 2), B(p, 2)], [0, -1, 0], STEEL);
  }
  const [a, z] = [st[0], st.at(-1)];
  face(out, 'panel', [[a[0], under(a), a[1]], [a[0], under(a), a[2]], [a[0], y(a[3]), a[2]], [a[0], y(a[3]), a[1]]], [-1, 0, 0], STEEL);
  face(out, 'panel', [[z[0], under(z), z[1]], [z[0], under(z), z[2]], [z[0], y(z[3]), z[2]], [z[0], y(z[3]), z[1]]], [1, 0, 0], STEEL);
  if (d < 2) return;
  // The name along its axis, read from the south-east.
  const top = (x) => { const i = Math.min(ST.length - 1, Math.max(1, ST.findIndex((s) => s[0] >= x))), [p, q] = [ST[i - 1], ST[i]], f = (x - p[0]) / (q[0] - p[0]); return y(p[3] + (q[3] - p[3]) * f); };
  const t = 0.352, [c, s] = [Math.cos(t), Math.sin(t)], line = (x0, z0) => (u, v) => { const x = x0 + u * c + v * s, z = z0 + u * s - v * c; return [x, top(x) + 0.16, z]; };
  write(out, 'mark', line(-18.6, -4.6), 'crypto.com', 6.3, LETTER, UP, { weight: 0.17, gap: 1.3, narrow: 0.85 });
  write(out, 'mark', line(36.6, 13), 'ARENA', 4.7, LETTER, UP, { weight: 0.18, gap: 2.1 });
  const hex = line(16.2, 3.6), P = (i, r) => hex(r * Math.sin((Math.PI * i) / 3), r * Math.cos((Math.PI * i) / 3));
  for (const i of range(6)) face(out, 'mark', [P(i, 3.4), P(i + 1, 3.4), P(i + 1, 2.7), P(i, 2.7)], UP, LETTER);
}

// ------------------------------------------------------------------------------------- the ring at its foot

const S = {
  figueroa: [[26.5, 75.4], [2.5, 76.8], [-16, 76.4], [-36, 74.4]],
  south: [[-36, 73.2], [-43, 71.2], [-50.5, 68.2], [-57, 64.4], [-62, 60], [-66.5, 55.2], [-70.6, 50], [-74.6, 44.4]],
  west: [[-77.7, 41.5], [-80.6, 31], [-82.4, 22.5], [-83.5, 13], [-83.9, 3], [-83.5, -10]],
  northwest: [[-67.6, -47.8], [-60.5, -56.8], [-54.6, -62.7], [-48, -67.7], [-41, -71.9], [-33.7, -75.6], [-26, -78.6], [-18, -81], [-9.9, -83.4], [-1.5, -84.2], [7, -84.4], [15.6, -83.7]],
  north: [[15.6, -82.4], [23.6, -80], [32, -77], [39.2, -73], [45.7, -67.6], [52.3, -60.6]],
  northeast: [[54.5, -62], [61.5, -52.5], [67.6, -42.5], [72, -34], [75, -27.9], [78.5, -20], [81.3, -11.7], [83.3, -3], [84.6, 5.5]],
};
const inward = ([x, z], r = RF + 0.5) => { const l = Math.hypot(x - C[0], z - C[1]); return [C[0] + ((x - C[0]) * r) / l, C[1] + ((z - C[1]) * r) / l]; };
const thin = (pts, d) => (d > 1 ? pts : pts.filter((_, i) => i === 0 || i === pts.length - 1 || i % 3 === 0));
/** Both ends of a stretch of the ring, closed from the ground to `h`. */
function cheeks(out, pts, h, color) {
  for (const [p, q] of [[pts[0], pts[1]], [pts.at(-1), pts.at(-2)]]) { const m = inward(p); face(out, 'panel', [[p[0], FOOT, p[1]], [m[0], FOOT, m[1]], [m[0], h, m[1]], [p[0], h, p[1]]], [p[0] - q[0], 0, p[1] - q[1]], color); }
}
const deck = (out, pts, h, color) => { for (let i = 1; i < pts.length; i++) { const [p, q] = [pts[i - 1], pts[i]], [a, b] = [inward(p), inward(q)]; face(out, 'roof', [[p[0], h, p[1]], [q[0], h, q[1]], [b[0], h, b[1]], [a[0], h, a[1]]], UP, color); } };

/** A white screen of metal panels over a base of stone. */
function screen(out, d, list, h = SCREEN) {
  const pts = thin(list, d), foot = 5.4;
  for (let i = 1; i < pts.length; i++) {
    const F = facade(pts[i], [pts[i - 1][0] - pts[i][0], pts[i - 1][1] - pts[i][1]]), l = Math.hypot(pts[i - 1][0] - pts[i][0], pts[i - 1][1] - pts[i][1]), N = [F.normal[0], 0, F.normal[1]];
    const P = (a, b, c, e, k, col, slot = 'mark') => face(out, slot, [F.P(a, c, k), F.P(b, c, k), F.P(b, e, k), F.P(a, e, k)], N, col);
    if (d > 1) {
      P(0, l, FOOT, foot, -0.7, BASE, 'concrete');
      P(0, l, foot, h, 0, WHITE, 'panel');
      face(out, 'panel', [F.P(0, foot, 0), F.P(l, foot, 0), F.P(l, foot, -0.7), F.P(0, foot, -0.7)], [0, -1, 0], SEAM);
      const e = d > 2 ? 0.05 : 0.09;
      for (let v = foot + 3.2; v < h - 1; v += 3.2) P(0, l, v - e, v + e, 0.05, SEAM);
      if (d > 2) for (const j of range(Math.max(1, Math.round(l / 6)))) { const u = (l * (j + 0.5)) / Math.max(1, Math.round(l / 6)); P(u - e, u + e, foot, h, 0.06, SEAM, 'mark2'); }
      if (d > 2) for (const v of [1.4, 3.4]) P(0, l, v - 0.05, v + 0.05, -0.64, dim(BASE, 0.8));
    } else P(0, l, FOOT, h, 0, WHITE, 'panel');
    // Its edge and the terrace behind.
    const w = d > 1 ? 0.9 : 0;
    if (w) { face(out, 'panel', [F.P(0, h, 0), F.P(l, h, 0), F.P(l, h, -w), F.P(0, h, -w)], UP, WHITE); face(out, 'panel', [F.P(0, PODIUM, -w), F.P(l, PODIUM, -w), F.P(l, h, -w), F.P(0, h, -w)], N.map((v) => -v), WHITE); }
  }
  cheeks(out, pts, h, WHITE);
  deck(out, pts, d > 1 ? PODIUM : h, d > 1 ? DECK : WHITE);
}
/** A curtain of green glass between dark bands over a row of doors. `sill` is where the glass begins. */
function curtain(out, d, list, sign) {
  const pts = thin(list, d), h = y(30.8), sill = 6.6;
  for (let i = 1; i < pts.length; i++) {
    const F = facade(pts[i], [pts[i - 1][0] - pts[i][0], pts[i - 1][1] - pts[i][1]]), l = Math.hypot(pts[i - 1][0] - pts[i][0], pts[i - 1][1] - pts[i][1]), N = [F.normal[0], 0, F.normal[1]];
    const P = (a, b, c, e, k, col, slot = 'mark') => face(out, slot, [F.P(a, c, k), F.P(b, c, k), F.P(b, e, k), F.P(a, e, k)], N, col);
    P(0, l, 20.4, h, 0, BLACK, 'glass');
    P(0, l, sill, 20.4, 0, i % 2 ? GLASS : GLASS2, 'glass');
    const back = d > 1 ? -2 : 0;
    P(0, l, FOOT, sill, back, DOORS, 'glass');
    if (d > 1) {
      face(out, 'shade', [F.P(0, sill, 0), F.P(l, sill, 0), F.P(l, sill, back), F.P(0, sill, back)], [0, -1, 0], BLACK);
      const m = d > 2 ? 3 : 1, e = d > 2 ? 0.06 : 0.1;
      for (const j of range(m + 1)) P((l * j) / (m + 1) - e, (l * j) / (m + 1) + e, sill, 20.4, 0.08, MULL, 'mark2');
      for (const j of range(d > 2 ? 9 : 5)) { const v = sill + ((20.4 - sill) * (j + 0.5)) / (d > 2 ? 9 : 5); fbox(out, 'mark', F, 0, l, v - e, v + e, 0, 0.16, MULL, { bottom: true }); }
      for (const v of [20.4, h - 0.2]) fbox(out, 'mark', F, 0, l, v - 0.12, v + 0.2, 0, 0.3, STEEL, { bottom: true });
      if (d > 2) for (const v of [21.6, 22.6]) P(0, l, v - 0.05, v + 0.05, 0.05, dim(STEEL, 0.6));
      if (sign) fbox(out, 'mark', F, 0, l, 4.6, 6.7, -2, 1.1, sign, { bottom: true });
      // Doors, and the columns that carry the band.
      const k = d > 2 ? 5 : 2;
      for (const j of range(k)) P((l * (j + 0.12)) / k, (l * (j + 0.88)) / k, 0.15, 2.9, back + 0.08, rgb('7f9698'), 'glass');
      if (i > 1) bar(out, 'mark', F.P(l, FOOT, 0.2), F.P(l, sill, 0.2), 0.9, BLACK, 6);
      face(out, 'panel', [F.P(0, PODIUM, -0.6), F.P(l, PODIUM, -0.6), F.P(l, h, -0.6), F.P(0, h, -0.6)], N.map((v) => -v), STEEL);
      face(out, 'panel', [F.P(0, h, 0), F.P(l, h, 0), F.P(l, h, -0.6), F.P(0, h, -0.6)], UP, STEEL);
    }
  }
  cheeks(out, pts, h, STEEL);
  deck(out, pts, d > 1 ? PODIUM : h, DECK);
}
/** The light truss over the south glass and the name on it. */
function truss(out, d) {
  if (d < 2) return;
  const pts = S.south, at = (p, h) => { const [x, z] = inward(p, Math.hypot(p[0] - C[0], p[1] - C[1]) - 1.6); return [x, h, z]; };
  for (let i = 1; i < pts.length; i++) for (const h of [25.4, 28.6]) bar(out, 'mark', at(pts[i - 1], h), at(pts[i], h), 0.32, STEEL);
  for (const p of pts) { bar(out, 'mark', at(p, PODIUM), at(p, 28.6), 0.3, STEEL); if (d > 2) { const q = inward(p, Math.hypot(p[0] - C[0], p[1] - C[1]) - 5); bar(out, 'mark', [q[0], PODIUM, q[1]], at(p, 28.4), 0.22, STEEL); } }
  const [p, q] = [pts[1], pts[6]], l = Math.hypot(p[0] - q[0], p[1] - q[1]), F = facade(q, [p[0] - q[0], p[1] - q[1]]), map = (o) => (u, v) => F.P(l / 2 + o + u, 25.6 + v, 1.3), N = [F.normal[0], 0, F.normal[1]];
  write(out, 'mark', map(-6.4), 'crypto.com', 2.5, LETTER, N, { weight: 0.18, gap: 1.4, narrow: 0.9 });
  write(out, 'mark', (u, v) => map(10.6)(u, v + 0.8), 'ARENA', 1.8, LETTER, N, { weight: 0.18, gap: 2 });
}

const flat = (ringOf, h) => ringOf.map(([x, z]) => [x, h, z]);
/** A flat-topped block over a ring of [x, z] with walls drawn by `dress(F, l, i)`. */
function block(out, pts, top, color, roof, dress, slot = 'panel') {
  const area = pts.reduce((s, p, i) => { const q = pts[(i + 1) % pts.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0), r = area > 0 ? pts.slice().reverse() : pts;
  r.forEach((p, i) => { const q = r[(i + 1) % r.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]), F = facade(p, [q[0] - p[0], q[1] - p[1]]); face(out, slot, [F.P(0, FOOT, 0), F.P(l, FOOT, 0), F.P(l, top, 0), F.P(0, top, 0)], [F.normal[0], 0, F.normal[1]], color); dress?.(F, l, p, q); });
  face(out, 'roof', flat(pts, top), UP, roof);
}
/** Bands of glass and dark spandrels on a wall of the wing, `rows` of [from, to]. */
function bands(out, d, F, l, rows, a = 0, b = l) {
  if (d < 1) return;
  const N = [F.normal[0], 0, F.normal[1]], P = (u0, u1, c, e, k, col, slot = 'glass') => face(out, slot, [F.P(u0, c, k), F.P(u1, c, k), F.P(u1, e, k), F.P(u0, e, k)], N, col);
  P(a, b, 0.2, rows.at(-1)[1] + 0.7, 0.06, BLACK, 'shade');
  for (const [c, e] of rows) {
    P(a + 0.4, b - 0.4, c, e, 0.12, GLASS2);
    if (d < 2) continue;
    const n = Math.max(2, Math.round((b - a) / (d > 2 ? 3 : 6)));
    for (const j of range(n + 1)) { const u = a + 0.4 + ((b - a - 0.8) * j) / n; P(u - 0.06, u + 0.06, c, e, 0.18, MULL, 'mark2'); }
    fbox(out, 'mark', F, a, b, e, e + 0.3, 0, 0.3, STEEL, { bottom: true });
  }
}
function north(out, d) {
  // Low blocks in the gap on the north-west, Star Plaza's terraces, the wing on Figueroa Street.
  block(out, [[-60, -9], [-79, -10.4], [-77.8, -17.5], [-76.4, -22.8], [-60, -20]], y(24), WHITE, DECK);
  block(out, [[-60, -27.5], [-71.6, -29], [-70.4, -33.7], [-68.4, -39], [-66.2, -46.5], [-54, -44]], y(24), WHITE, DECK);
  const row = [[0.4, 4.4], [8.2, 11.6]];
  block(out, [[58, 6], [83, 6], [83.4, 48.6], [56, 45]], y(22.9), BLACK, DECK, (F, l) => { if (l > 40) { bands(out, d, F, l, row); if (d > 1) fbox(out, 'mark', F, 0, l, 12.6, 15.9, 0, 0.35, rgb('4a4f55'), { bottom: true }); } });
  // The gallery on columns before it, with the name over the doors.
  if (d) {
    const G = [[83, 6.5], [89, 6.5], [91, 30], [93.4, 52], [83.4, 48.6]];
    const lift = (h0, h1) => { const area = [...G].reverse(); area.forEach((p, i) => { const q = area[(i + 1) % 5], l = Math.hypot(q[0] - p[0], q[1] - p[1]), F = facade(p, [q[0] - p[0], q[1] - p[1]]); face(out, 'panel', [F.P(0, h0, 0), F.P(l, h0, 0), F.P(l, h1, 0), F.P(0, h1, 0)], [F.normal[0], 0, F.normal[1]], STEEL); }); face(out, 'roof', flat(G, h1), UP, DECK); face(out, 'shade', flat(G, h0), [0, -1, 0], BLACK); };
    lift(4.9, y(13.9));
    if (d > 1) {
      for (const [x, z] of [[88.3, 9], [89.4, 19], [90.3, 29], [91.2, 39], [92.2, 48]]) bar(out, 'mark', [x - 0.6, FOOT, z], [x - 0.6, 5, z], 0.6, BLACK, 6);
      const F = facade([91.6, 36], [-1.7 * 1, -20]), N = [F.normal[0], 0, F.normal[1]];
      fbox(out, 'mark', F, 0, 20, 5.1, 7.2, 0.1, 0.5, SIGN, { bottom: true });
      if (d > 2) { write(out, 'mark2', (u, v) => F.P(6.6 + u, 5.2 + v, 0.6), 'crypto.com', 1.5, LETTER, N, { weight: 0.17, gap: 1.3, narrow: 0.85 }); write(out, 'mark2', (u, v) => F.P(16 + u, 5.7 + v, 0.6), 'ARENA', 1.05, LETTER, N, { weight: 0.17, gap: 2 }); }
      for (const h of [7.4, 7.9]) for (let i = 1; i < 4; i++) bar(out, 'mark', [G[i][0] - 0.2, h, G[i][1]], [G[i + 1 > 3 ? 3 : i + 1][0] - 0.2, h, G[i + 1 > 3 ? 3 : i + 1][1]], 0.07, STEEL);
    }
  }
  const low = [[24, 60], [90.4, 52.3], [101, 53.6], [112, 55.5], [115, 60], [128, 64], [128, 78.2], [28, 78]];
  block(out, low, y(27.2), WHITE, ROOF, (F, l, p, q) => {
    const rows = [[0.4, 4.2], [6.4, 9.6], [12, 15.4]];
    if (p[1] > 77 && q[1] > 77) bands(out, d, F, l, rows, l * 0.36, l - 1);
    else if (l > 8 && p[0] > 86 && q[0] > 86 && F.normal[1] < 0) bands(out, d, F, l, rows);
    if (p[1] > 77 && q[1] > 77 && d > 1) for (const v of [5.4, 8.6, 11.8, 15, 18.2]) face(out, 'mark', [F.P(0, v - 0.05, 0.05), F.P(l * 0.36, v - 0.05, 0.05), F.P(l * 0.36, v + 0.05, 0.05), F.P(0, v + 0.05, 0.05)], [F.normal[0], 0, F.normal[1]], SEAM);
  });
  block(out, [[53, 45.6], [90, 52.4], [88.2, 66], [64, 69.7], [28, 75.4], [27, 60]], y(31.3), rgb('4a5358'), ROOFSEAM, (F, l) => { if (d > 1) fbox(out, 'mark', F, 0, l, y(31.3) - 0.5, y(31.3), 0, 0.12, STEEL, { bottom: true }); });
  // The oval end on its stem.
  const n = pick(d, 8, 12, 24, 36), t = 0.24, oval = (k) => range(n).map((i) => { const a = (2 * Math.PI * i) / n, [u, v] = [14.6 * k * Math.cos(a), 6.3 * k * Math.sin(a)]; return [122.8 + u * Math.cos(t) - v * Math.sin(t), 69.3 + u * Math.sin(t) + v * Math.cos(t)]; });
  const O = oval(1), T = y(31.3);
  O.forEach((p, i) => {
    const q = O[(i + 1) % n], N = [p[0] + q[0] - 245.6, 0, p[1] + q[1] - 138.6], W = (a, b, k, col, slot) => face(out, slot, [[p[0], a], [q[0], a], [q[0], b], [p[0], b]].map(([, h], j) => { const s = j === 1 || j === 2 ? q : p; return [122.8 + (s[0] - 122.8) * k, h, 69.3 + (s[1] - 69.3) * k]; }), N, col);
    W(FOOT, T, 1, STEEL, 'panel');
    if (d) for (const [a, b] of [[0.3, 4.6], [6.8, 11.2], [12.8, 17.2]]) W(a, b, 1.008, i % 2 ? GLASS : GLASS2, 'glass');
  });
  face(out, 'roof', flat(O, T), UP, ROOF);
}

function build(out, d) {
  bowl(out, d);
  blade(out, d);
  screen(out, d, S.figueroa);
  curtain(out, d, S.south, SIGN);
  screen(out, d, S.west);
  screen(out, d, S.northwest);
  curtain(out, d, S.north);
  screen(out, d, S.northeast);
  truss(out, d);
  north(out, d);
}

const wrap = (draw, maxTriangles) => folded(layered(outward(draw, { maxTriangles }), { over: ['concrete', 'panel', 'roof', 'glass', 'shade', 'solar', 'mark', 'mark2'] }));
const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export { raw };
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
