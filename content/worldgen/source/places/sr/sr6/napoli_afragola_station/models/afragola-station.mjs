/**
 * Napoli Afragola high-speed railway station: a long curved bridge hall over the tracks, with its
 * skylight, the canopies of both ends, and the roofed platforms below.
 *
 * The frame follows the tracks: +Z runs along them, +X across them, model zero is the ground
 * between the platforms. The bridge is described by stations from the east tip to the west tip.
 * Every station gives the roof edge on the +X/+Z side (`N`), both edges of the skylight (`A`, `B`)
 * and the roof edge on the other side (`F`). Plan: OpenStreetMap; heights and skylight: open
 * photographs, see reference-rights/open-review.md.
 */
import {
  face,
  strut,
} from '../../../../../../../../packages/worldgen/scripts/stadium-level-kit.mjs';
import {
  abox,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  hull: { graph: 'concrete_panel', slot: 'wall', roughness: 0.55, metallic: 0 },
  roof: { graph: 'concrete_plain', slot: 'roof', roughness: 0.72, metallic: 0 },
  concrete: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.86, metallic: 0 },
  shade: { graph: 'metal_painted', slot: 'trim', roughness: 0.8, metallic: 0.05 },
  frame: { graph: 'metal_painted', slot: 'trim', roughness: 0.5, metallic: 0.1 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'blue-gray hall glazing',
    slot: 'window',
    roughness: 0.22,
    metallic: 0.08,
  },
};

const HULL = rgb('e9e7e2');
const ROOF = rgb('dcd6cb');
const SLOPE = rgb('c9d3dc');
const GROOVE = rgb('a99c84');
const SOFFIT = rgb('6e6e70');
const RECESS = rgb('77787a');
const SKY = rgb('4d6c88');
const PANE = rgb('24303a');
const FRAME = rgb('f1f0ec');
const DECK = rgb('8b8a87');
const PALE = rgb('d3cec4');

const TRACK = 7.8;
const FOOT = -2.6;
const N0 = 26;

/** [N x, z, y, A x, z, B x, z, F x, z, y, ridge, flare of the far wall, hull foot N, hull foot F] */
const STATIONS = [
  [128.6, -173.3, 16, 127, -169, 123.2, -169.2, 122.4, -169.8, 15.8, 0.2, 0, 14.5, 15],
  [130.4, -151, 17.7, 128.2, -151, 118.2, -151, 112.8, -152, 15.4, 0.7, 0, 14.4, 14.4],
  [130.8, -133, 19.4, 128.7, -133, 116.6, -131.5, 108.6, -134, 18.3, 0.9, 0, 14.4, 13],
  [131.1, -115.5, 21, 129.1, -115.4, 116.8, -115.3, 105.3, -116, 21, 1, 0.3, 14.8, 11],
  [131.1, -89.6, 21.5, 128.9, -89.4, 116.3, -89.5, 101, -92, 21.5, 1, 0.6, 15, 10.5],
  [129.7, -72, 21.5, 126.5, -73, 113, -75, 95.3, -81, 21.5, 1, 3, 13.5, 10.5],
  [125.5, -56, 21.6, 120.5, -59, 108.6, -61.5, 89, -72.6, 21.6, 1.2, 5, 11.5, 10.5],
  [116, -42.5, 21.8, 109.5, -48.8, 100, -52.6, 82.5, -66, 21.8, 1.5, 6.5, 9.5, 10.5],
  [99.4, -29.2, 22, 93, -38.8, 85.6, -42.5, 74, -59.8, 22, 1.9, 8, TRACK, 10.5],
  [87.5, -21.2, 22, 82.3, -31.3, 76.2, -37, 66, -55.4, 22, 2.1, 8, TRACK, 10.5],
  [77.5, -15.5, 22.2, 71.5, -25.2, 67.5, -32.7, 57, -50.4, 22.2, 2.2, 7.6, TRACK, 10.5],
  [75, -14, 22.2, 69, -23.7, 61.6, -39.7, 54.5, -49, 22.2, 2.2, 7.5, TRACK, 10.5],
  [58, -4.2, 22.4, 52.3, -14.8, 43.7, -30.3, 37.9, -40.2, 22.4, 2.3, 7, TRACK, 10.5],
  [53.5, -1.6, 22.4, 47.5, -12.7, 38.5, -28.4, 32.8, -37.6, 22.4, 2.3, 7, TRACK, 10.5],
  [49.3, 0.9, 22.5, 43.6, -9.2, 34.6, -26.7, 28.6, -35.4, 22.5, 2.3, 6.8, TRACK, 10.5],
  [44.4, 3.7, 22.5, 36.2, -11.6, 29.5, -24, 23.8, -32.8, 22.5, 2.2, 6.6, TRACK, 10.5],
  [26, 14.5, 22.7, 17, -1.7, 9.8, -13, 4.8, -22.2, 22.7, 2, 6.2, TRACK, 10.5],
  [7.2, 25.4, 22.8, -2, 8.3, -9, -2.3, -13.5, -9.8, 22.8, 2, 7, TRACK, 10.5],
  [-10, 35.4, 23, -19.6, 18.1, -26.2, 8.3, -29.4, 3, 23.2, 2, 7.8, TRACK, 10.5],
  [-21.5, 42.4, 23.4, -34, 27.2, -38.6, 20.8, -43.6, 15.6, 23.8, 1.7, 7, 8.6, 10.5],
  [-32, 52, 24, -46.8, 38.4, -51, 35.4, -52.6, 34.3, 24, 1.2, 4.2, 10.5, 10],
  [-39.8, 62.2, 24.6, -56.3, 52.9, -59.4, 51, -60.9, 50.2, 24, 0.7, 2, 14, 9],
  [-46.3, 79.6, 25, -63.4, 74.3, -67, 73.4, -68.6, 73, 23.6, 0.6, 2, 17.5, 9],
  [-52.8, 98.8, 24, -68, 94.6, -71.6, 93.7, -73.3, 93, 23, 0.6, 2.5, 17, 9],
  [-59.6, 124, 20.6, -76, 118.2, -79.6, 117.2, -82.8, 116, 21, 0.8, 1.2, 14.4, 12],
  [-73, 157, 16.6, -86, 152.6, -95.6, 154, -97.4, 157.4, 18.8, 0.9, 0, 13, 17.4],
  [-86.4, 193.5, 15, -97.4, 195.4, -103, 197.8, -110.4, 200.6, 17.6, 0, 0, 12, 15.2],
];

const lerp = (a, b, t) => a + (b - a) * t;
const row = (i) => STATIONS[Math.max(0, Math.min(N0, i))];
const cell = (u) => {
  const i = Math.max(0, Math.min(N0 - 1, Math.floor(u)));
  return [i, u - i];
};
const num = (k) => (u) => {
  const [i, t] = cell(u);
  return lerp(row(i)[k], row(i + 1)[k], t);
};
/** Rounded line through the stations (centripetal Catmull-Rom), for the two roof edges. */
const round = (kx, kz) => (u) => {
  const [i, t] = cell(u);
  const p = [-1, 0, 1, 2].map((d) => [row(i + d)[kx], row(i + d)[kz]]);
  const gap = (a, b) => Math.max(1e-4, Math.hypot(a[0] - b[0], a[1] - b[1]) ** 0.5);
  const k1 = gap(p[0], p[1]);
  const k2 = gap(p[1], p[2]);
  const k3 = gap(p[2], p[3]);
  const [t0, t1, t2, t3] = [-(i > 0 ? k1 : k2), 0, k2, k2 + (i < N0 - 1 ? k3 : k2)];
  if (i === 0) p[0] = p[1].map((v, a) => 2 * v - p[2][a]);
  if (i === N0 - 1) p[3] = p[2].map((v, a) => 2 * v - p[1][a]);
  const x = t * k2;
  const mix = (a, b, ta, tb) => a.map((v, q) => (v * (tb - x) + b[q] * (x - ta)) / (tb - ta));
  const a1 = mix(p[0], p[1], t0, t1);
  const a2 = mix(p[1], p[2], t1, t2);
  const a3 = mix(p[2], p[3], t2, t3);
  return mix(mix(a1, a2, t0, t2), mix(a2, a3, t1, t3), t1, t2);
};
const flat = (kx, kz) => (u) => [num(kx)(u), num(kz)(u)];
const planN = round(0, 1);
const planF = round(7, 8);
const planA = flat(3, 4);
const planB = flat(5, 6);
const [yN, yF, crown, flare, footN, footF] = [2, 9, 10, 11, 12, 13].map(num);

const point = ([x, z], y) => [x, y, z];
/** Unit vector across the hall, from the F edge to the N edge. */
const across = (u) => {
  const [a, b] = [planF(u), planN(u)];
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
};
const shift = ([x, z], [dx, dz], d) => [x + dx * d, z + dz * d];

const edgeN = (d, y) => (u) => point(shift(planN(u), across(u), d), y(u));
const edgeF = (d, y) => (u) => point(shift(planF(u), across(u), -d(u)), y(u));
const lineA = (lift) => (u) => point(planA(u), yN(u) + 0.35 + lift);
const lineB = (lift) => (u) => point(planB(u), yF(u) + 0.35 + lift);
const ridge = (lift) => (u) => {
  const [a, b] = [lineA(lift)(u), lineB(lift)(u)];
  return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + crown(u), (a[2] + b[2]) / 2];
};
const lowN = edgeN(-0.35, footN);
const lowF = edgeF(
  (u) => flare(u) - 0.5,
  (u) => Math.min(footF(u) - 0.2, TRACK + Math.max(0, footF(u) - 10.5)),
);
/** A point on the underside of the hall, `t` from the N side to the F side. */
const under = (t) => (u) => {
  const [a, b] = [lowN(u), lowF(u)];
  return a.map((v, k) => lerp(v, b[k], t));
};
const drop = (curve, y) => (u) => {
  const [x, , z] = curve(u);
  return [x, typeof y === 'function' ? y(u) : y, z];
};
const down = (curve, h) => (u) => {
  const [x, y, z] = curve(u);
  return [x, y - h, z];
};

/** Hall from station 2 to 24; open canopies with glass on both ends. */
const HALL = [2, 24];
/** Buildings under the two ends of the hall: stations, and their distance from the N edge. */
const ENDS = [
  { from: 2, to: 7.2, inset: [0.2, 0.2], skin: 'glass' },
  { from: 21.5, to: 24, inset: [0.12, 0.3], skin: 'hull' },
];

const LEVELS = [
  { cuts: [0, 2, 4, 5, 6, 8, 11, 15, 18, 19, 20, 21, 22, 24, 26] },
  { step: 9, ribs: 9.3 },
  { step: 5, ribs: 3.1 },
  { step: 3.1, ribs: 3.1, fine: true },
];

/** Cuts between two stations, about `step` metres apart, with every station kept. */
function cutsFor(level, from, to) {
  if (level.cuts) return [from, ...level.cuts.filter((c) => c > from && c < to), to];
  const out = [from];
  for (let i = Math.floor(from); i < to; i++) {
    const [a, b] = [Math.max(from, i), Math.min(to, i + 1)];
    if (b <= a) continue;
    const [p, q, r, s] = [planN(a), planN(b), planF(a), planF(b)];
    const long = Math.max(
      Math.hypot(p[0] - q[0], p[1] - q[1]),
      Math.hypot(r[0] - s[0], r[1] - s[1]),
    );
    const n = Math.max(1, Math.round(long / level.step));
    for (let k = 1; k <= n; k++) out.push(lerp(a, b, k / n));
  }
  return out;
}
/** Cuts about `gap` metres apart along the middle of the skylight. */
function ribsFor(gap, from, to) {
  const mid = (u) => ridge(0)(u);
  const out = [from];
  let last = mid(from);
  for (let u = from; u <= to; u += 0.004) {
    const p = mid(u);
    if (Math.hypot(p[0] - last[0], p[2] - last[2]) < gap) continue;
    out.push(u);
    last = p;
  }
  return out;
}

const outN = (u) => {
  const [x, z] = across(u);
  return [x, 0, z];
};
/** Strip between two lines, seen from the side that `way(u)` points to. */
function strip(out, slot, cuts, low, high, color, way) {
  for (let i = 1; i < cuts.length; i++) {
    const [a, b] = [cuts[i - 1], cuts[i]];
    const v = way((a + b) / 2);
    const tint = typeof color === 'function' ? color(i) : color;
    for (const t of [
      [low(a), low(b), high(b)],
      [low(a), high(b), high(a)],
    ])
      turned(out, slot, t, tint, v);
  }
}
function turned(out, slot, [a, b, c], color, v) {
  const p = b.map((q, k) => q - a[k]);
  const q = c.map((w, k) => w - a[k]);
  const n = [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
  if (Math.hypot(...n) < 1e-3) return;
  if (n[0] * v[0] + n[1] * v[1] + n[2] * v[2] > 0) tri(out, slot, a, b, c, color);
  else tri(out, slot, a, c, b, color);
}
const UP = () => [0, 1, 0];
const DOWN = () => [0, -1, 0];
const back = (u) => outN(u).map((v) => -v);

/** Wall across the hall at station `u`, from the N side at `s` to the F side at `t`. */
function endWall(out, slot, u, [s, t], y0, top, color, way, bars) {
  const at = (k, y) => {
    const p = under(k)(u);
    return [p[0], y ?? p[1], p[2]];
  };
  const v = way < 0 ? alongAt(u).map((w) => -w) : alongAt(u);
  const roof = (k) => (top ? top(k) : at(k)[1] + 0.05);
  const n = bars || 1;
  for (let i = 0; i < n; i++) {
    const [a, b] = [lerp(s, t, i / n), lerp(s, t, (i + 1) / n)];
    face(out, slot, [at(a, y0), at(b, y0), at(b, roof(b)), at(a, roof(a))], color, v);
    if (bars && i) {
      const p = at(a, y0);
      const q = at(a, roof(a));
      const lift = (r) => [r[0] + v[0] * 0.1, r[1], r[2] + v[2] * 0.1];
      strut(out, 'frame', lift(p), lift(q), 0.22, 0.22, FRAME);
    }
  }
}
function alongAt(u) {
  const [a, b] = [planN(Math.max(0, u - 0.05)), planN(Math.min(N0, u + 0.05))];
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  return [(b[0] - a[0]) / l, 0, (b[1] - a[1]) / l];
}

function hall(out, tier) {
  const L = LEVELS[tier];
  const all = cutsFor(L, 0, N0);
  const inside = cutsFor(L, ...HALL);
  const roll = tier > 1 ? 0.7 : 0;

  // Roof on both sides of the skylight. The slope towards the east tip is bright metal.
  const topN = edgeN(-roll, yN);
  const topF = edgeF(() => -roll, yF);
  strip(out, 'roof', all, topN, lineA(0), ROOF, UP);
  const slope = cutsFor(L, 1, 3);
  strip(out, 'frame', slope, lineB(0), topF, SLOPE, UP);
  strip(out, 'roof', cutsFor(L, 3, N0), lineB(0), topF, ROOF, UP);
  strip(out, 'roof', cutsFor(L, 0, 1), lineB(0), topF, ROOF, UP);
  // Behind the last glass the roof closes between both strips.
  strip(out, 'roof', cutsFor(L, 25, N0), lineA(0), lineB(0), ROOF, UP);

  // Outer walls with a rounded shoulder.
  const face0 = edgeN(0, (u) => yN(u) - roll);
  const face1 = edgeF(
    () => 0,
    (u) => yF(u) - roll,
  );
  if (roll) {
    strip(out, 'hull', all, face0, topN, HULL, (u) => [outN(u)[0], 1, outN(u)[2]]);
    strip(out, 'hull', all, face1, topF, HULL, (u) => [back(u)[0], 1, back(u)[2]]);
  }
  strip(out, 'hull', all, lowN, face0, HULL, outN);
  const lip = edgeF(flare, (u) => Math.min(footF(u), yF(u) - 1.2));
  strip(out, 'hull', all, lip, face1, HULL, back);
  strip(out, 'hull', inside, lowF, lip, HULL, back);
  strip(out, 'shade', inside, lowN, lowF, SOFFIT, DOWN);

  // Open ends: a beam on the N side, a thin plate on the other side, glass between them.
  const [a0, a1] = [cutsFor(L, 0, HALL[0]), cutsFor(L, HALL[1], 25)];
  for (const cuts of [a0, a1]) {
    strip(out, 'hull', cuts, lowN, drop(lineA(0), footN), PALE, DOWN);
    strip(out, 'hull', cuts, drop(lineA(0), footN), lineA(0), HULL, back);
    const rim = (u) => Math.min(footF(u), yF(u) - 1.2);
    strip(out, 'hull', cuts, lip, drop(lineB(0), rim), PALE, DOWN);
    strip(out, 'hull', cuts, drop(lineB(0), rim), lineB(0), HULL, outN);
  }
  const tip = cutsFor(L, 25, N0);
  strip(out, 'hull', tip, lowN, lip, PALE, DOWN);
  // Closed cross-sections at both tips and where the glass canopies meet the hall.
  const close = (u, points, way) => {
    const v = alongAt(u).map((w) => w * way);
    for (let i = 1; i + 1 < points.length; i++)
      turned(out, 'hull', [points[0], points[i], points[i + 1]], HULL, v);
  };
  close(
    N0,
    [lowN(N0), face0(N0), topN(N0), lineA(0)(N0), lineB(0)(N0), topF(N0), face1(N0), lip(N0)],
    1,
  );
  close(0, [lowN(0), face0(0), topN(0), lineA(0)(0), drop(lineA(0), footN)(0)], -1);
  close(
    0,
    [
      lineB(0)(0),
      topF(0),
      face1(0),
      lip(0),
      drop(lineB(0), (u) => Math.min(footF(u), yF(u) - 1.2))(0),
    ],
    -1,
  );
  close(25, [lineA(0)(25), lineB(0)(25), drop(lineB(0), 16.5)(25), drop(lineA(0), footN)(25)], -1);

  // Glass ends of the hall, down to the ground.
  const top = (u) => (k) => lerp(yN(u), yF(u), Math.min(1, k * 1.05)) - 0.7;
  endWall(out, 'glass', HALL[0], [0.12, 0.96], FOOT, top(HALL[0]), PANE, -1, tier > 1 ? 9 : 0);
  endWall(out, 'glass', HALL[1], [0.3, 0.96], FOOT, top(HALL[1]), PANE, 1, tier > 1 ? 9 : 0);

  // Buildings that carry both ends.
  for (const { from, to, inset, skin } of ENDS) {
    const cuts = cutsFor(tier ? L : { step: 60 }, from, to);
    const t = (u) => lerp(inset[0], inset[1], (u - from) / (to - from));
    const near = (u) => under(t(u))(u);
    const far = (u) => under(0.97)(u);
    const color = skin === 'glass' ? PANE : HULL;
    strip(out, skin, cuts, drop(near, FOOT), near, color, outN);
    strip(out, 'hull', cuts, drop(far, FOOT), far, HULL, back);
    if (from > 9) endWall(out, 'hull', from, [t(from), 0.97], FOOT, undefined, HULL, -1, 0);
    else endWall(out, 'hull', to, [t(to), 0.97], FOOT, undefined, HULL, 1, 0);
    if (tier < 2) continue;
    for (const u of ribsFor(tier > 2 ? 4 : 9, from + 0.05, to - 0.05)) {
      if (skin !== 'glass') continue;
      const p = near(u);
      const v = outN(u);
      const lift = (y) => [p[0] + v[0] * 0.12, y, p[2] + v[2] * 0.12];
      strut(out, 'frame', lift(FOOT), lift(p[1]), 0.24, 0.24, FRAME);
    }
    if (skin === 'glass')
      strip(
        out,
        'frame',
        cuts,
        drop((u) => shiftOut(near(u), u, 0.1), 3.6),
        drop((u) => shiftOut(near(u), u, 0.1), 4.3),
        FRAME,
        outN,
      );
    else
      for (const u of [22.1, 22.6, 23.1, 23.5]) {
        const [p, q] = [near(u), near(u + 0.22)].map((r, i) => shiftOut(r, u + i * 0.22, 0.07));
        face(
          out,
          'glass',
          [drop(() => p, 0.1)(), drop(() => q, 0.1)(), drop(() => q, 4)(), drop(() => p, 4)()],
          PANE,
          outN(u),
        );
      }
  }
  // Leg under the west tip.
  const leg = [
    [-91.8, 188.6],
    [-86.6, 187.2],
    [-87.4, 193],
    [-92.6, 194.6],
  ];
  for (let i = 0; i < 4; i++) {
    const [p, q] = [leg[i], leg[(i + 1) % 4]];
    const mid = [(p[0] + q[0]) / 2 + 89.6, 0, (p[1] + q[1]) / 2 - 190.9];
    face(out, 'hull', [point(p, FOOT), point(q, FOOT), point(q, 13.6), point(p, 13.6)], PALE, mid);
  }
}
const shiftOut = (p, u, d) => {
  const v = outN(u);
  return [p[0] + v[0] * d, p[1], p[2] + v[2] * d];
};

function skylight(out, tier) {
  const L = LEVELS[tier];
  const cuts = cutsFor(L, 0, 25);
  strip(out, 'glass', cuts, lineA(0.02), ridge(0.02), SKY, UP);
  strip(out, 'glass', cuts, ridge(0.02), lineB(0.02), SKY, UP);
  // The same glass from below, over the two open ends.
  for (const [a, b] of [
    [0, HALL[0]],
    [HALL[1], 25],
  ]) {
    const open = cutsFor(L, a, b);
    strip(out, 'glass', open, lineA(0), ridge(0), SKY, DOWN);
    strip(out, 'glass', open, ridge(0), lineB(0), SKY, DOWN);
  }
  if (!L.ribs) return;
  for (const u of ribsFor(L.ribs, 0.12, 24.95)) {
    const w = tier > 2 ? 0.34 : 0.55;
    strut(out, 'frame', lineA(0.1)(u), ridge(0.14)(u), w, 0.3, FRAME);
    strut(out, 'frame', ridge(0.14)(u), lineB(0.1)(u), w, 0.3, FRAME);
  }
  if (!L.fine) return;
  for (const side of [lineA, lineB])
    for (const t of [0.33, 0.66]) {
      const bar = (d) => (u) => {
        const [p, q] = [side(0.09)(u), ridge(0.09)(u)];
        const x = p.map((v, k) => lerp(v, q[k], t));
        const v = across(u);
        return [x[0] + v[0] * d, x[1], x[2] + v[1] * d];
      };
      strip(out, 'frame', cuts, bar(-0.07), bar(0.07), FRAME, UP);
    }
}

/** Gutter lines beside the skylight, windows in both long walls. */
function details(out, tier) {
  const L = LEVELS[tier];
  if (tier > 1)
    for (const [from, to, edge, line, t] of [
      [3, 13, topOf(planN, yN), lineA, 0.72],
      [15, 24, topOf(planN, yN), lineA, 0.8],
      [3, 9.6, topOf(planF, yF), lineB, 0.86],
      [12.4, 19, topOf(planF, yF), lineB, 0.8],
    ]) {
      const at = (k) => (u) => {
        const [p, q] = [edge(u), line(0)(u)];
        const l = Math.hypot(p[0] - q[0], p[2] - q[2]) || 1;
        const s = t + k / l;
        return [lerp(p[0], q[0], s), lerp(p[1], q[1], s) + 0.06, lerp(p[2], q[2], s)];
      };
      strip(out, 'shade', cutsFor(L, from, to), at(-0.28), at(0.28), GROOVE, UP);
    }
  if (tier < 1) return;
  const u0 = (x) => {
    let [a, b] = [8, 19];
    for (let i = 0; i < 40; i++) {
      const m = (a + b) / 2;
      if (planN(m)[0] > x) a = m;
      else b = m;
    }
    return a;
  };
  /** A point on the N wall at cross position x and height y. */
  const onN = (x, y, d = 0.1) => {
    const u = u0(x);
    const t = (yN(u) - 0.7 - y) / (yN(u) - 0.7 - footN(u));
    const p = shift(planN(u), across(u), d - 0.35 * t);
    return point(p, y);
  };
  const pane = (slot, color, d, ...corners) => {
    const p = corners.map(([x, y]) => onN(x, y, d));
    face(out, slot, p, color, outN(u0(corners[0][0])));
  };
  pane('shade', RECESS, 0.08, [-19, 18], [-14.6, 18], [-12, 21], [-16.3, 21.2]);
  pane('glass', PANE, 0.12, [-14.6, 18], [-4, 17.8], [-1.2, 21], [-12, 21]);
  pane('shade', RECESS, 0.08, [3.6, 13.2], [8.7, 13.2], [10.6, 15.4], [7.4, 15.5]);
  pane('glass', PANE, 0.12, [8.7, 13.2], [22, 13], [24.4, 15.4], [10.6, 15.4]);
  const bars = tier > 2 ? 14 : tier > 1 ? 7 : 1;
  for (let i = 0; i < bars; i++) {
    const [a, b] = [lerp(9, 35, i / bars), lerp(9, 35, (i + 1) / bars)];
    const m = tier > 1 ? 0.12 : 0;
    pane('glass', SKY, 0.1, [a + m, 8.9], [b - m, 8.9], [b - m, 11.2], [a + m, 11.2]);
  }
  // Slanted window in the flared wall on the other side.
  const onF = (u, t, d) => {
    const p = planF(u);
    const v = across(u);
    const f = flare(u);
    const y = lerp(yF(u) - 0.7, footF(u), t);
    const [w, h] = [f, yF(u) - 0.7 - footF(u)];
    const l = Math.hypot(w, h);
    return [
      p[0] - v[0] * (f * t + (d * h) / l),
      y + (d * w) / l,
      p[1] - v[1] * (f * t + (d * h) / l),
    ];
  };
  const [w0, w1] = [15.3, 16.5];
  face(
    out,
    'glass',
    [
      onF(w0, 0.04, 0.12),
      onF(w0 - 0.15, 0.36, 0.12),
      onF(w1 - 0.15, 0.36, 0.12),
      onF(w1, 0.04, 0.12),
    ],
    PANE,
    back(16),
  );
}
const topOf = (plan, y) => (u) => point(plan(u), y(u));

/** The four roofed platforms: [x0, x1], platform z range, roof z range, tapered east end. */
const PLATFORMS = [
  {
    x: [-8.1, 7.2],
    z: [-207, 242.5],
    roof: [-175.3, 229],
    cut: 16,
    cover: [-9.2, -0.4, 82, 60, 24],
  },
  {
    x: [24.1, 37.8],
    z: [-206.5, 242.6],
    roof: [-194.6, 210.5],
    cut: 17,
    cover: [24.4, 34, 62, 40, 14],
  },
  { x: [46.1, 54.9], z: [-130.5, 142], roof: [-60, 42.8], cut: 3, cover: [46.6, 54, 38.6, 27, 2] },
  {
    x: [60.2, 74.6],
    z: [-107.4, 24.6],
    roof: [-72, 35],
    cut: 4,
    cover: [60.8, 69.8, 29.6, 17, -4],
  },
];
const CANOPY = { top: 6.7, thick: 1.25 };
const FLOOR = 1.4;
/** The line climbs toward +Z like the ground around it; the platforms and their roofs follow. */
const rise = (z) => 0.0055 * z;
const raised = (p, y) => point(p, y + rise(p[1]));

function platforms(out, tier) {
  const { top, thick } = CANOPY;
  const low = top - thick;
  for (const { x, z, roof, cut, cover } of PLATFORMS) {
    const [x0, x1] = x;
    const [near, far] = [FLOOR + rise(z[0]), FLOOR + rise(z[1])];
    const deck = [
      [x0, z[0], near],
      [x1, z[0], near],
      [x1, z[1], far],
      [x0, z[1], far],
    ];
    face(
      out,
      'concrete',
      deck.map(([a, b, h]) => [a, h, b]),
      DECK,
      [0, 1, 0],
    );
    for (let i = 0; i < 4; i++) {
      const [a, b] = [deck[i], deck[(i + 1) % 4]];
      const v = [i === 1 ? 1 : i === 3 ? -1 : 0, 0, i === 0 ? -1 : i === 2 ? 1 : 0];
      face(
        out,
        'concrete',
        [
          [a[0], FOOT, a[1]],
          [b[0], FOOT, b[1]],
          [b[0], b[2], b[1]],
          [a[0], a[2], a[1]],
        ],
        DECK,
        v,
      );
    }
    // Roof slab: chamfered ends, white rounded rim, dark underside.
    const w = (x1 - x0) * 0.26;
    const ring = [
      [x0, roof[0] + cut],
      [x0 + w, roof[0]],
      [x1 - w, roof[0]],
      [x1, roof[0] + cut],
      [x1, roof[1] - cut],
      [x1 - w, roof[1]],
      [x0 + w, roof[1]],
      [x0, roof[1] - cut],
    ];
    const mid = [(x0 + x1) / 2, (roof[0] + roof[1]) / 2];
    const lip = tier > 1 ? 0.35 : 0;
    const inner = ring.map(([a, b], i) => [
      a + (a < mid[0] ? lip : -lip),
      b + (i === 1 || i === 2 ? lip : i === 5 || i === 6 ? -lip : 0),
    ]);
    const slab = (points, y, color, slot, v) => {
      // Two ends and one long middle part.
      for (const part of [
        [0, 1, 2, 3],
        [0, 3, 4, 7],
        [7, 4, 5, 6],
      ])
        face(
          out,
          slot,
          part.map((k) => raised(points[k], y)),
          color,
          v,
        );
    };
    slab(inner, top, ROOF, 'roof', [0, 1, 0]);
    if (tier) slab(ring, low, SOFFIT, 'shade', [0, -1, 0]);
    for (let i = 0; i < 8; i++) {
      const j = (i + 1) % 8;
      const v = [(ring[i][0] + ring[j][0]) / 2 - mid[0], 0, i === 1 ? -99 : i === 5 ? 99 : 0];
      face(
        out,
        'hull',
        [
          raised(ring[i], low),
          raised(ring[j], low),
          raised(ring[j], top - lip),
          raised(ring[i], top - lip),
        ],
        HULL,
        v,
      );
      if (lip)
        face(
          out,
          'hull',
          [
            raised(ring[i], top - lip),
            raised(ring[j], top - lip),
            raised(inner[j], top),
            raised(inner[i], top),
          ],
          HULL,
          [v[0], 9, v[2]],
        );
    }
    if (tier < 1) continue;
    supports(out, tier, mid[0], roof);
    escalators(out, tier, cover);
  }
}

/** Where the bridge stands over a platform, lifts and stairs fill the middle. */
function supports(out, tier, x, roof) {
  const over = x < 10 ? [-22, 40] : x < 40 ? [-42, 24] : x < 55 ? [-56, 8] : [-66, -2];
  abox(out, 'hull', [x - 2.3, -1, over[0] + 6], [x + 2.3, TRACK + 0.05, over[1] - 6], HULL, {
    bottom: false,
  });
  if (tier < 2) return;
  const gap = tier > 2 ? 11.4 : 22.8;
  const place = [];
  for (let z = over[1] + 6; z < roof[1] - 9; z += gap) place.push(z);
  for (let z = over[0] - 6; z > roof[0] + 9; z -= gap) place.push(z);
  for (const z of place) {
    const y0 = FLOOR + rise(z) - 0.05;
    const y1 = CANOPY.top - CANOPY.thick + rise(z) + 0.05;
    // Two arms lean apart from one foot and leave a three-cornered opening.
    for (const s of [-1, 1]) {
      const foot = [z + s * 0.1, z + s * 1.5];
      const head = [z + s * 3, z + s * 5];
      for (const side of [-1, 1]) {
        const xs = x + side * 0.9;
        face(
          out,
          'hull',
          [
            [xs, y0, foot[0]],
            [xs, y0, foot[1]],
            [xs, y1, head[1]],
            [xs, y1, head[0]],
          ],
          HULL,
          [side, 0, 0],
        );
      }
      if (tier > 2)
        for (const k of [0, 1])
          face(
            out,
            'hull',
            [
              [x - 0.9, y0, foot[k]],
              [x + 0.9, y0, foot[k]],
              [x + 0.9, y1, head[k]],
              [x - 0.9, y1, head[k]],
            ],
            HULL,
            [0, 0, k ? s : -s],
          );
    }
  }
}

/** Sloping white housing over the escalators from the platform up into the hall. */
function escalators(out, tier, [x0, x1, za, zb, zc]) {
  const steep = za - zb > 15;
  const base = CANOPY.top + rise(zc);
  const start = CANOPY.top + rise(za);
  const [ya, yb, yc] = steep ? [start + 0.03, 10.4, 9.8] : [start + 1.5, 9.2, 9.4];
  const p = (x, y, z) => [x, y, z];
  const b = base - 0.1;
  face(
    out,
    'roof',
    [p(x0, ya, za), p(x1, ya, za), p(x1, yb, zb), p(x0, yb, zb)],
    PALE,
    [0, 1, 0.2],
  );
  face(out, 'roof', [p(x0, yb, zb), p(x1, yb, zb), p(x1, yc, zc), p(x0, yc, zc)], ROOF, [0, 1, 0]);
  if (!steep)
    face(out, 'hull', [p(x0, b, za), p(x1, b, za), p(x1, ya, za), p(x0, ya, za)], HULL, [0, 0, 1]);
  for (const [x, s] of [
    [x0, -1],
    [x1, 1],
  ]) {
    if (steep) turned(out, 'hull', [p(x, b, za), p(x, b, zb), p(x, yb, zb)], HULL, [s, 0, 0]);
    else face(out, 'hull', [p(x, b, za), p(x, b, zb), p(x, yb, zb), p(x, ya, za)], HULL, [s, 0, 0]);
    face(out, 'hull', [p(x, b, zb), p(x, b, zc), p(x, yc, zc), p(x, yb, zb)], HULL, [s, 0, 0]);
    if (tier < 2) continue;
    // Two dark openings on both sides of one post.
    const e = x + s * 0.06;
    const h = steep ? 1.1 : 0.6;
    const span = steep ? 9 : 5.5;
    turned(
      out,
      'glass',
      [p(e, b + 0.9, zb + span), p(e, b + 0.9, zb + 0.4), p(e, yb - h, zb + 0.4)],
      PANE,
      [s, 0, 0],
    );
    face(
      out,
      'glass',
      [
        p(e, b + 0.9, zb - 0.4),
        p(e, b + 0.9, zb - span * 0.6),
        p(e, b + 1.4, zb - span),
        p(e, yb - h, zb - 0.4),
      ],
      PANE,
      [s, 0, 0],
    );
  }
  if (tier > 1 && steep) {
    const c = (x0 + x1) / 2;
    face(
      out,
      'shade',
      [
        p(c - 0.3, ya + 0.08, za - 1),
        p(c + 0.3, ya + 0.08, za - 1),
        p(c + 0.3, yb - 0.1, zb + 1),
        p(c - 0.3, yb - 0.1, zb + 1),
      ],
      SOFFIT,
      [0, 1, 0.2],
    );
  }
}

function build(out, tier) {
  hall(out, tier);
  skylight(out, tier);
  details(out, tier);
  platforms(out, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildMaster = (out) => build(out, 3);
