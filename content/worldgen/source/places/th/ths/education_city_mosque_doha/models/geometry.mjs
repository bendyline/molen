/** Spiral band building, rounded prayer hall over an open undercroft, raised terrace and two leaning looped minarets. */
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from './site-controls.json' with { type: 'json' };

export const surfaces = {
  ceramic: { slot: 'roof', graph: 'concrete_plain', roughness: 0.79 },
  fairface: { slot: 'wall', graph: 'concrete_plain', roughness: 0.87 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.7, metallic: 0.13 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.64, metallic: 0.08 },
};
const white = rgb('f4f1e8');
const rim = rgb('faf8f1');
const soffitTone = rgb('ddd2bd');
const sand = rgb('d8c9ad');
const paving = rgb('c9beaa');
const pierTone = rgb('e2d6c0');
const pane = rgb('3f5560');
const teal = rgb('2c7f86');
const dark = rgb('3a4a52');
const joint = rgb('a79f90');

const terraceY = 3.2;
const base = -3.6;
const levels = [
  { wing: 5, hall: 9, rows: 4, roof: 2, sides: 5, minaret: 7, steps: 0 },
  { wing: 9, hall: 32, rows: 8, roof: 3, sides: 8, minaret: 13, steps: 6 },
  { wing: 18, hall: 52, rows: 9, roof: 4, sides: 12, minaret: 24, steps: 14 },
  { wing: 36, hall: 104, rows: 14, roof: 6, sides: 18, minaret: 44, steps: 28 },
];
// Heights in metres over the datum, read from the photographs against the mapped 30 m and the storey heights:
// [inner roof edge, outer roof edge] and, for the hall, [underside, roundness of the outer face].
const wingHeights = [
  [6.6, 7.0],
  [7.0, 7.6],
  [7.6, 8.2],
  [7.9, 9.2],
  [7.9, 10.6],
  [7.7, 12.2],
  [8.2, 14.0],
  [10.0, 15.8],
  [12.8, 17.2],
  [15.5, 18.5],
];
const hallHeights = [
  [15.5, 18.5, 4.6, 0],
  [18.0, 20.2, 4.5, 0],
  [20.2, 21.9, 4.4, 0],
  [22.2, 23.4, 4.3, 0.05],
  [23.8, 24.9, 4.2, 0.2],
  [24.8, 26.2, 4.0, 0.45],
  [25.0, 27.0, 3.9, 0.75],
  [24.4, 27.2, 3.8, 1],
  [22.8, 26.2, 3.7, 1],
  [20.4, 24.2, 3.6, 1],
  [17.0, 20.8, 3.5, 1],
  [12.4, 15.6, 3.5, 1],
  [6.6, 7.6, 3.4, 1],
  [4.0, 4.0, 3.4, 1],
];
const wingRows = site.wing.map((row, i) => [...row, ...wingHeights[i]]);
const hallRows = site.prayerHall.map((row, i) => [...row, ...hallHeights[i]]);

const lerp = (a, b, t) => a + (b - a) * t;
const mix = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
const sub = (a, b) => a.map((v, i) => v - b[i]);
const add = (a, b, k = 1) => a.map((v, i) => v + b[i] * k);
const dot = (a, b) => a.reduce((sum, v, i) => sum + v * b[i], 0);
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const unit = (v) => {
  const l = Math.hypot(...v);
  return l > 0 ? v.map((x) => x / l) : v;
};
const tint = (color, m) => color.map((v) => Math.min(1, v * m));
const noise = (a, b = 0, c = 0) => {
  const n = Math.imul(a * 374761393 + b * 668265263 + c * 2147483629 + 1013904223, 1274126177);
  return ((n ^ (n >>> 15)) >>> 0) / 4294967296;
};
const UV = [
  [0, 0],
  [1, 0],
  [1, 1],
];

// One triangle facing the side of `toward`; returns its normal, or nothing when it has no area.
function tri(out, slot, points, toward, color) {
  let n = cross(sub(points[1], points[0]), sub(points[2], points[0]));
  if (Math.hypot(...n) < 1e-3) return undefined;
  n = unit(n);
  if (dot(n, toward) < 0) n = n.map((v) => -v);
  out.addTriangle(slot, 'palette:#ffffff', points, n, UV, color);
  return n;
}
function face(out, slot, [a, b, c, d], toward, color) {
  tri(out, slot, [a, b, c], toward, color);
  tri(out, slot, [a, c, d], toward, color);
}

// Catmull-Rom through the rows; s runs from 0 to rows.length - 1.
function along(rows, s) {
  const i = Math.min(rows.length - 2, Math.floor(s));
  const t = s - i;
  const [p, q, r, w] = [rows[Math.max(0, i - 1)], rows[i], rows[i + 1], rows[Math.min(rows.length - 1, i + 2)]];
  return q.map(
    (v, k) =>
      v +
      0.5 *
        t *
        (r[k] - p[k] + t * (2 * p[k] - 5 * v + 4 * r[k] - w[k] + t * (3 * (v - r[k]) + w[k] - p[k]))),
  );
}
function section(rows, s) {
  const [ix, iz, ox, oz, hI, hO, under = 0, round = 0] = along(rows, s);
  const width = Math.hypot(ox - ix, oz - iz);
  const u = width > 0.01 ? [(ox - ix) / width, (oz - iz) / width] : [0, 1];
  // d metres from the inner edge toward the outer edge
  const at = (d, y) => [ix + u[0] * d, y, iz + u[1] * d];
  return { s, width, u, at, hI, hO, under, round: clamp(round) };
}
const steps = (count, from, to) =>
  Array.from({ length: count + 1 }, (_, i) => lerp(from, to, i / count));

// The outer face of the hall: q = 0 at the roof edge, 1 at the underside.
function hallFace(sec, q) {
  const { width, hO, under, round, at } = sec;
  const deep = Math.min(9, width * 0.42);
  const lip = q < 0.06 ? -0.3 * clamp(sec.s) : 0.12 * clamp(sec.s);
  const flat = [lip + 2.6 * q * q, lerp(hO, under, q)];
  const a = Math.PI * q;
  const curved = [
    deep * (1 - Math.sin(a) ** 0.82) * (q < 0.5 ? 1 : 0.8),
    lerp(under, hO, 0.5 + 0.5 * Math.cos(a)),
  ];
  const [d, y] = mix(flat, curved, round);
  return at(width - d, y);
}
const recessDepth = (sec, most) => Math.min(most, sec.width * 0.3);
const hallRecess = (sec) => recessDepth(sec, 7);

function roofBand(out, sections, crown, parts, edge, level) {
  for (let i = 0; i + 1 < sections.length; i++) {
    const [a, b] = [sections[i], sections[i + 1]];
    const point = (sec, t) => {
      const [ox, oy, oz] = edge(sec);
      const [ix, iy, iz] = sec.at(0, sec.hI);
      const lift = Math.min(crown(sec.s), sec.width * 0.03) * 4 * t * (1 - t);
      return [lerp(ix, ox, t), lerp(iy, oy, t) + lift, lerp(iz, oz, t)];
    };
    for (let k = 0; k < parts; k++) {
      const [t0, t1] = [k / parts, (k + 1) / parts];
      const shade = level < 2 ? 0.97 : 0.955 + 0.03 * noise(i, k, 3);
      face(out, 'ceramic', [point(a, t0), point(b, t0), point(b, t1), point(a, t1)], [0, 1, 0], tint(white, shade));
    }
  }
}

// The inner side of the band: white fascia, soffit, and a wall set back behind it.
function innerSide(out, sections, fascia, depth, floor, level, hall) {
  for (let i = 0; i + 1 < sections.length; i++) {
    const [a, b] = [sections[i], sections[i + 1]];
    const inward = [-(a.u[0] + b.u[0]), 0, -(a.u[1] + b.u[1])];
    const low = (sec) => Math.max(terraceY, sec.hI - fascia);
    face(out, 'ceramic', [a.at(0, low(a)), b.at(0, low(b)), b.at(0, b.hI), a.at(0, a.hI)], inward, rim);
    const [da, db] = [depth(a), depth(b)];
    face(out, 'fairface', [a.at(0, low(a)), b.at(0, low(b)), b.at(db, low(b)), a.at(da, low(a))], [0, -1, 0], soffitTone);
    const bands = hall ? [3, 4, 6, 9][level] : 1;
    const glassTop = (sec) => Math.min(low(sec), floor(sec) + (hall ? 3.4 : 99));
    const wallQuad = (y0a, y0b, y1a, y1b, slot, color, forward = 0) =>
      face(
        out,
        slot,
        [a.at(da - forward, y0a), b.at(db - forward, y0b), b.at(db - forward, y1b), a.at(da - forward, y1a)],
        inward,
        color,
      );
    wallQuad(floor(a), floor(b), glassTop(a), glassTop(b), 'glass', tint(pane, 0.94 + 0.1 * noise(i, 5)));
    if (hall && low(a) - glassTop(a) > 0.2)
      for (let k = 0; k < bands; k++) {
        const y = (sec, t) => lerp(glassTop(sec), low(sec), t);
        wallQuad(y(a, k / bands), y(b, k / bands), y(a, (k + 1) / bands), y(b, (k + 1) / bands), 'fairface', tint(sand, k % 2 ? 0.93 : 1.02));
      }
  }
}

function fin(out, foot, head, outDir, sideDir, depth, thick, color, toe = depth) {
  const s = sideDir.map((v) => (v * thick) / 2);
  const p = (y, d, k) => add(add(y, outDir, d), s, k);
  const [f0, f1, h0, h1] = [p(foot, toe, -1), p(foot, toe, 1), p(head, depth, -1), p(head, depth, 1)];
  face(out, 'ceramic', [f0, f1, h1, h0], outDir, color);
  face(out, 'ceramic', [p(foot, 0, -1), f0, h0, p(head, 0, -1)], s.map((v) => -v), color);
  face(out, 'ceramic', [p(foot, 0, 1), f1, h1, p(head, 0, 1)], s, color);
}

function wing(out, level) {
  const count = levels[level].wing;
  const sections = steps(count, 0, wingRows.length - 1).map((s) => section(wingRows, s));
  roofBand(out, sections, () => 0.9, levels[level].roof, (sec) => sec.at(sec.width, sec.hO), level);
  const depth = (sec) => recessDepth(sec, 2.6);
  // West of the sixth station the terrace meets the inner wall; north of it the wall goes to the ground.
  const floor = (sec) => (sec.at(0, 0)[2] < -24 ? base : terraceY);
  innerSide(out, sections, 1.5, depth, floor, level, false);
  const fascia = 1.6;
  const back = 2;
  for (let i = 0; i + 1 < sections.length; i++) {
    const [a, b] = [sections[i], sections[i + 1]];
    const outward = [a.u[0] + b.u[0], 0, a.u[1] + b.u[1]];
    const o = (sec, d, y) => sec.at(sec.width - d, y);
    face(out, 'ceramic', [o(a, 0, a.hO - fascia), o(b, 0, b.hO - fascia), o(b, 0, b.hO), o(a, 0, a.hO)], outward, rim);
    face(out, 'fairface', [o(a, 0, a.hO - fascia), o(b, 0, b.hO - fascia), o(b, back, b.hO - fascia), o(a, back, a.hO - fascia)], [0, -1, 0], soffitTone);
    face(out, 'glass', [o(a, back, 0.4), o(b, back, 0.4), o(b, back, b.hO - fascia), o(a, back, a.hO - fascia)], outward, tint(pane, 0.94 + 0.1 * noise(i, 9)));
    face(out, 'fairface', [o(a, back, base), o(b, back, base), o(b, back, 0.4), o(a, back, 0.4)], outward, tint(sand, 0.95));
    if (level < 1) continue;
    // Vertical fins and floor lines in front of the glass.
    const run = sub(o(b, back, 0), o(a, back, 0));
    const length = Math.hypot(...run);
    const dir = unit(run);
    const fins = Math.max(1, Math.round(length / [0, 6, 1.6, 1.6][level]));
    for (let k = 0; k < fins; k++) {
      const t = (k + 0.5) / fins;
      const y = lerp(a.hO, b.hO, t) - fascia;
      const at = add(o(a, back, 0), run, t);
      fin(out, [at[0], 0.4, at[2]], [at[0], y, at[2]], unit(outward), dir, 0.9, level === 1 ? 0.6 : 0.28, rim);
    }
    if (level > 1)
      for (let y = 5; y < Math.min(a.hO, b.hO) - fascia - 1; y += 4.4) {
        const q = (sec, h) => o(sec, back - 0.12, h);
        face(out, 'metal', [q(a, y), q(b, y), q(b, y + 0.6), q(a, y + 0.6)], outward, joint);
      }
  }
  const end = sections.at(-1);
  face(out, 'fairface', [end.at(end.width - back, base), end.at(end.width - 9, base), end.at(end.width - 9, 4.7), end.at(end.width - back, 4.7)], [-end.u[1], 0, end.u[0]], sand);
  const tip = sections[0];
  const north = [0, 0, -1];
  face(out, 'ceramic', [tip.at(0, tip.hI - fascia), tip.at(tip.width, tip.hO - fascia), tip.at(tip.width, tip.hO), tip.at(0, tip.hI)], north, rim);
  face(out, 'glass', [tip.at(1.5, 0.4), tip.at(tip.width - 1.5, 0.4), tip.at(tip.width - 1.5, tip.hO - fascia), tip.at(1.5, tip.hI - fascia)], north, pane);
  face(out, 'fairface', [tip.at(1.5, base), tip.at(tip.width - 1.5, base), tip.at(tip.width - 1.5, 0.4), tip.at(1.5, 0.4)], north, sand);
}

function hall(out, level) {
  const { hall: count, rows, roof } = levels[level];
  const last = hallRows.length - 1;
  const span = steps(count, 0, last);
  const sections = span.map((s) => section(hallRows, s));
  roofBand(out, sections, (s) => lerp(0.9, 1.4, clamp(s / 4)), roof, (sec) => hallFace(sec, 0), level);
  innerSide(out, sections, 2, hallRecess, () => terraceY, level, true);
  const q = [0, 0.055, ...steps(rows, 0.065, 1)];
  // The cladding is a net of irregular triangles: the inner points of the grid are shifted by a fixed pattern.
  const net = sections.map((sec, i) =>
    q.map((v, k) => {
      if (level < 2 || i === 0 || i === count || k < 3 || k > q.length - 3) return hallFace(sec, v);
      const ds = (noise(i, k, 101) - 0.5) * 0.62 * (last / count);
      const dq = (noise(i, k, 103) - 0.5) * 0.62 * (q[3] - q[2]);
      return hallFace(section(hallRows, span[i] + ds), v + dq);
    }),
  );
  for (let i = 0; i + 1 < sections.length; i++) {
    const [a, b] = [sections[i], sections[i + 1]];
    const s = (span[i] + span[i + 1]) / 2;
    for (let k = 0; k + 1 < q.length; k++) {
      const corner = [net[i][k], net[i + 1][k], net[i + 1][k + 1], net[i][k + 1]];
      // Outside is on the left hand when walking down the face with the next station ahead.
      const toward = add(cross(sub(corner[1], corner[0]), sub(corner[3], corner[0])), cross(sub(corner[2], corner[3]), sub(corner[2], corner[1])));
      const turn = noise(i, k, 11) > 0.5;
      const halves = turn
        ? [
            [corner[0], corner[1], corner[2]],
            [corner[0], corner[2], corner[3]],
          ]
        : [
            [corner[1], corner[2], corner[3]],
            [corner[1], corner[3], corner[0]],
          ];
      const mid = (q[k] + q[k + 1]) / 2;
      const edge = mid < 0.065;
      halves.forEach((points, part) => {
        const shade = edge ? 1.02 : level < 2 ? (level ? 0.96 : 0.88) : 0.95 + 0.05 * noise(i, k, 20 + part);
        const n = tri(out, 'ceramic', points, toward, tint(edge ? rim : white, shade));
        if (!n || !level || edge || mid > 0.93) return;
        // Triangular windows: close together on the east face, thinning out toward the rounded west end.
        const strip = s < 5.4 && mid > 0.42 && mid < 0.63;
        const frame = s > 6.35 && s < 7.05;
        if (strip || frame) return;
        const share = s < 6.35 ? lerp(0.62, 0.36, clamp(s / 6.35)) : s < 10.5 ? 0.17 : 0.1;
        const pick = noise(i, k, 40 + part);
        if (pick > share) return;
        const heart = points.reduce((sum, p) => add(sum, p, 1 / 3), [0, 0, 0]);
        const size = [0, 0.6, 0.7, 0.74][level] * (0.8 + 0.25 * noise(i, k, 60 + part));
        const lifted = points.map((p) => add(mix(heart, p, size), n, level === 1 ? 0.12 : 0.07));
        tri(out, 'glass', lifted, n, pick < share * 0.12 ? teal : tint(pane, 0.85 + 0.25 * noise(i, k, 80)));
      });
    }
    // Underside, back to the terrace wall.
    const [ia, ib] = [hallRecess(a), hallRecess(b)];
    face(out, 'fairface', [hallFace(a, 1), hallFace(b, 1), b.at(ib, b.under), a.at(ia, a.under)], [0, -1, 0], tint(soffitTone, 0.97));
    // The band of upright fins across the middle of the east face, narrowing to a groove.
    if (level && s < 5.6) {
      const half = 0.075 * clamp((5.6 - s) / 1.4) + 0.004;
      const n = unit([a.u[0] + b.u[0], 0, a.u[1] + b.u[1]]);
      const p = (sec, v, d) => add(hallFace(sec, v), n, d);
      const [v0, v1] = [0.525 - half, 0.525 + half];
      face(out, 'glass', [p(a, v0, 0.16), p(b, v0, 0.16), p(b, v1, 0.16), p(a, v1, 0.16)], n, dark);
      if (half > 0.02) {
        const [from, to] = [p(a, v1, 0.16), p(b, v1, 0.16)];
        const run = sub(to, from);
        const fins = Math.max(1, Math.round(Math.hypot(...run) / [0, 4, 1.05, 1.05][level]));
        const [topA, topB] = [p(a, v0, 0.16), p(b, v0, 0.16)];
        for (let k = 0; k < fins; k++) {
          const t = (k + 0.5) / fins;
          fin(out, mix(from, to, t), mix(topA, topB, t), n, unit(run), 0.35, level === 1 ? 0.7 : 0.3, rim);
        }
      }
    }
    // Glazed ground floor under the east half; the rest of the undercroft is open.
    if (s < 5) {
      const n = [a.u[0] + b.u[0], 0, a.u[1] + b.u[1]];
      const g = (sec, y) => sec.at(sec.width - 8.5, y);
      face(out, 'glass', [g(a, base), g(b, base), g(b, b.under), g(a, a.under)], n, tint(pane, 0.9 + 0.1 * noise(i, 91)));
      if (level > 1) {
        const run = sub(g(b, 0), g(a, 0));
        const parts = Math.max(1, Math.round(Math.hypot(...run) / 3));
        for (let k = 0; k < parts; k++) {
          const at = add(g(a, 0), run, (k + 0.5) / parts);
          fin(out, [at[0], base, at[2]], [at[0], lerp(a.under, b.under, 0.5), at[2]], unit(n), unit(run), 0.18, 0.18, joint);
        }
      }
    }
  }
  // Where the hall starts the band is one storey higher than the wing's fascia: close that step.
  const first = sections[0];
  const shut = [...q.map((v) => hallFace(first, v)), first.at(first.width - 8.5, first.under), first.at(first.width - 8.5, first.hO - 1.6)];
  const flat = shut.flatMap((p) => [dot(sub(p, first.at(0, 0)), [first.u[0], 0, first.u[1]]), p[1]]);
  const turn = earcut(flat, [], 2);
  for (let i = 0; i < turn.length; i += 3)
    tri(out, 'ceramic', [shut[turn[i]], shut[turn[i + 1]], shut[turn[i + 2]]], [first.u[1], 0, -first.u[0]], white);
  // Return of the glazed ground floor.
  const stop = section(hallRows, 5);
  face(
    out,
    'glass',
    [stop.at(stop.width - 8.5, base), stop.at(hallRecess(stop), base), stop.at(hallRecess(stop), stop.under), stop.at(stop.width - 8.5, stop.under)],
    [-stop.u[1], 0, stop.u[0]],
    tint(pane, 0.9),
  );
}

function piers(out, level) {
  const n = levels[level].sides;
  const profile = level
    ? [
        [0, 2.5],
        [0.5, 2.4],
        [0.72, 2.9],
        [0.88, 4.1],
        [1, 6.2],
      ]
    : [
        [0, 2.4],
        [0.7, 2.7],
        [1, 5.6],
      ];
  const pier = (x, z, foot, head, scale) => {
    const ring = ([t, r]) =>
      Array.from({ length: n }, (_, i) => {
        const a = (2 * Math.PI * i) / n;
        return [x + r * scale * Math.cos(a), lerp(foot, head, t), z + r * scale * Math.sin(a)];
      });
    for (let k = 0; k + 1 < profile.length; k++) {
      const [low, high] = [ring(profile[k]), ring(profile[k + 1])];
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n;
        const m = mix(low[i], low[j], 0.5);
        face(out, 'fairface', [low[i], low[j], high[j], high[i]], [m[0] - x, 0, m[2] - z], tint(pierTone, 0.97 + 0.03 * (i % 2)));
      }
    }
  };
  for (const [x, z] of [
    [12, 78],
    [-15, 72],
    [-17, 91],
    [-4, 103],
    [18, 101],
  ])
    pier(x, z, base, 3.95, 1);
  const lean = [-0.953, 0.304];
  const across = [0.304, 0.953];
  site.minarets.forEach(([x, z], which) => {
    if (level < 1) return;
    for (const side of [-1, 1])
      pier(x - lean[0] * 9 + across[0] * 4.4 * side, z - lean[1] * 9 + across[1] * 4.4 * side, terraceY - 0.2, which ? 4.6 : 5.2, 0.42);
  });
}

function offsetLine(line, distance) {
  return line.map((p, i) => {
    const [a, b] = [line[Math.max(0, i - 1)], line[Math.min(line.length - 1, i + 1)]];
    const d = unit([b[0] - a[0], b[1] - a[1]]);
    return [p[0] - d[1] * distance, p[1] + d[0] * distance];
  });
}
// A thin wall on a line; `distance` moves its second face to one side.
function parapet(out, line, distance, bottom, innerBottom, top) {
  const other = offsetLine(line, distance);
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, b, c, d] = [line[i], line[i + 1], other[i + 1], other[i]];
    const side = [a[0] - d[0], 0, a[1] - d[1]];
    const v = (p, y) => [p[0], y, p[1]];
    face(out, 'ceramic', [v(a, bottom(i)), v(b, bottom(i + 1)), v(b, top(i + 1)), v(a, top(i))], side, rim);
    face(out, 'ceramic', [v(d, innerBottom(i)), v(c, innerBottom(i + 1)), v(c, top(i + 1)), v(d, top(i))], side.map((k) => -k), tint(rim, 0.97));
    face(out, 'ceramic', [v(a, top(i)), v(b, top(i + 1)), v(c, top(i + 1)), v(d, top(i))], [0, 1, 0], rim);
  }
  for (const i of [0, line.length - 1]) {
    const toward = i ? sub(line[i], line[i - 1]) : sub(line[0], line[1]);
    face(
      out,
      'ceramic',
      [
        [line[i][0], bottom(i), line[i][1]],
        [other[i][0], bottom(i), other[i][1]],
        [other[i][0], top(i), other[i][1]],
        [line[i][0], top(i), line[i][1]],
      ],
      [toward[0], 0, toward[1]],
      rim,
    );
  }
}
const lengths = (line) => {
  const sum = [0];
  for (let i = 1; i < line.length; i++) sum.push(sum[i - 1] + Math.hypot(...sub(line[i], line[i - 1])));
  return sum;
};
function onLine(line, t) {
  const sum = lengths(line);
  const at = t * sum.at(-1);
  let i = 0;
  while (i < line.length - 2 && sum[i + 1] < at) i++;
  return mix(line[i], line[i + 1], (at - sum[i]) / (sum[i + 1] - sum[i]));
}

function terrace(out, level) {
  const flat = (p) => [p[0], p[2]];
  const innerWing = steps([2, 4, 8, 16][level], 5, 9).map((s) => section(wingRows, s));
  const innerHall = steps([5, 13, 26, 52][level], 0, 12).map((s) => section(hallRows, s));
  const ring = [
    ...site.terraceEdge,
    ...innerWing.map((sec) => flat(sec.at(recessDepth(sec, 2.6), 0))),
    ...innerHall.map((sec) => flat(sec.at(hallRecess(sec), 0))),
    site.stairSouth[0],
    site.stairNorth[0],
  ].filter((p, i, all) => !i || Math.hypot(...sub(p, all[i - 1])) > 0.05);
  const indices = earcut(ring.flat(), [], 2);
  for (let i = 0; i < indices.length; i += 3)
    tri(out, 'fairface', indices.slice(i, i + 3).map((k) => [ring[k][0], terraceY, ring[k][1]]), [0, 1, 0], paving);
  const area = ring.reduce((sum, p, i) => {
    const r = ring[(i + 1) % ring.length];
    return sum + p[0] * r[1] - r[0] * p[1];
  }, 0);
  const turn = area > 0 ? 1 : -1;
  ring.forEach((p, i) => {
    const r = ring[(i + 1) % ring.length];
    const toward = [turn * (r[1] - p[1]), 0, -turn * (r[0] - p[0])];
    face(out, 'fairface', [[p[0], base, p[1]], [r[0], base, r[1]], [r[0], terraceY, r[1]], [p[0], terraceY, p[1]]], toward, tint(soffitTone, 0.98));
  });
  const flatTop = () => terraceY + 1.1;
  const floor = () => terraceY;
  parapet(out, site.terraceEdge.slice(1, 17), 0.6, floor, floor, flatTop);

  // The curved stair from the terrace down to the garden.
  const drop = (t) => lerp(terraceY, -2.4, t);
  const { steps: treads } = levels[level];
  const count = treads || 3;
  for (let i = 0; i < count; i++) {
    const [t0, t1] = [i / count, (i + 1) / count];
    const [a, b, c, d] = [onLine(site.stairNorth, t0), onLine(site.stairSouth, t0), onLine(site.stairSouth, t1), onLine(site.stairNorth, t1)];
    const y = drop(t1);
    const v = (p, h) => [p[0], h, p[1]];
    if (!treads) {
      face(out, 'fairface', [v(a, drop(t0)), v(b, drop(t0)), v(c, y), v(d, y)], [0, 1, 0], paving);
      continue;
    }
    face(out, 'fairface', [v(a, y), v(b, y), v(c, y), v(d, y)], [0, 1, 0], paving);
    // The terrace wall already stands behind the first step.
    if (i)
      face(out, 'fairface', [v(a, y), v(b, y), v(b, drop(t0)), v(a, drop(t0))], [-1, 0, 0.2], tint(paving, 0.86));
  }
  for (const [line, sideways] of [
    [site.stairNorth, 1],
    [site.stairSouth, -1],
  ]) {
    const part = lengths(line).map((v, _, all) => v / all.at(-1));
    parapet(out, line, 0.5 * sideways, () => base, () => base, (i) => drop(part[i]) + 1.1);
  }
}

// The low canopy that carries the wing's roof edge along the terrace to the foot of the east minaret.
function canopy(out, level) {
  const rows = [
    [-31.3, -24.3, -22, -12, 7.7],
    [-41, -8.9, -32, 0, 7.5],
    [-53, 1.5, -43.5, 10.5, 7.2],
    [-60, 8, -51, 21.5, 7.0],
    [-63.5, 17.4, -58.4, 33.4, 6.9],
  ];
  const list = steps([4, 8, 14, 24][level], 0, rows.length - 1).map((s) => {
    const [nx, nz, sx, sz, h] = along(rows, s);
    const width = Math.hypot(sx - nx, sz - nz);
    return { s, h, at: (d, y) => [nx + ((sx - nx) * d) / width, y, nz + ((sz - nz) * d) / width], width };
  });
  for (let i = 0; i + 1 < list.length; i++) {
    const [a, b] = [list[i], list[i + 1]];
    const north = sub(a.at(0, 0), a.at(a.width, 0));
    const south = north.map((v) => -v);
    face(out, 'ceramic', [a.at(0, a.h), b.at(0, b.h), b.at(b.width, b.h), a.at(a.width, a.h)], [0, 1, 0], white);
    face(out, 'fairface', [a.at(0, a.h - 1.3), b.at(0, b.h - 1.3), b.at(b.width, b.h - 1.3), a.at(a.width, a.h - 1.3)], [0, -1, 0], soffitTone);
    for (const [edge, toward] of [
      [() => 0, north],
      [(sec) => sec.width, south],
    ])
      face(out, 'ceramic', [a.at(edge(a), a.h - 1.3), b.at(edge(b), b.h - 1.3), b.at(edge(b), b.h), a.at(edge(a), a.h)], toward, rim);
    if (b.s > 2.6) continue;
    for (const [d, toward] of [
      [() => 2, north],
      [(sec) => sec.width - 2, south],
    ]) {
      face(out, 'glass', [a.at(d(a), terraceY), b.at(d(b), terraceY), b.at(d(b), b.h - 1.3), a.at(d(a), a.h - 1.3)], toward, pane);
      if (level < 2) continue;
      const run = sub(b.at(d(b), 0), a.at(d(a), 0));
      const fins = Math.max(1, Math.round(Math.hypot(...run) / [0, 0, 1.5, 1.5][level]));
      for (let k = 0; k < fins; k++) {
        const at = add(a.at(d(a), 0), run, (k + 0.5) / fins);
        fin(out, [at[0], terraceY, at[2]], [at[0], lerp(a.h, b.h, (k + 0.5) / fins) - 1.3, at[2]], unit(toward), unit(run), 0.6, 0.24, rim);
      }
    }
  }
  const stop = list.filter((sec) => sec.s <= 2.6).at(-1);
  face(out, 'glass', [stop.at(2, terraceY), stop.at(stop.width - 2, terraceY), stop.at(stop.width - 2, stop.h - 1.3), stop.at(2, stop.h - 1.3)], [-1, 0, 0.6], pane);
}

// Each minaret is one loop: a ribbon that leaves the terrace, splits into two legs and closes again near the tip.
function minaret(out, [x, z], start, level) {
  const lean = [-0.953, 0, 0.304];
  const across = [0.304, 0, 0.953];
  const control = [
    [-16, start],
    [3, start],
    [11, 36],
    [26, 89.83],
  ];
  const curve = (u) => {
    const w = [(1 - u) ** 3, 3 * u * (1 - u) ** 2, 3 * u * u * (1 - u), u ** 3];
    return [0, 1].map((k) => control.reduce((sum, p, i) => sum + p[k] * w[i], 0));
  };
  const taper = (u) => clamp((u - 0.2) / 0.8);
  const outer = (u) => 1.35 + 6.65 * (1 - taper(u) ** 1.4);
  const eye = (u) => {
    if (u <= 0.2) return 0;
    const open = Math.max(0, outer(u) - lerp(4.3, 2.35, taper(u)));
    return u < 0.3 ? open * Math.sqrt(1 - ((0.3 - u) / 0.1) ** 2) : open;
  };
  const count = levels[level].minaret;
  const us = [...new Set([...steps(count, 0, 1), 0.2, 0.215, 0.24, 0.3, 0.8, 0.86].map((u) => Math.round(u * 1e4) / 1e4))]
    .sort((a, b) => a - b)
    .filter((u) => level || [0, 0.2, 0.3, 0.5714, 0.8, 0.86, 1].includes(u));
  const ring = (u, side) => {
    const [d, y] = curve(u);
    const [d1, y1] = curve(Math.min(1, u + 0.002));
    const [d0, y0] = curve(Math.max(0, u - 0.002));
    const t = unit([d1 - d0, y1 - y0]);
    const thick = lerp(2.5, 1.15, taper(u)) / 2;
    const p = (a, k) => [
      x + lean[0] * (d - t[1] * thick * k) + across[0] * a * side,
      y + t[0] * thick * k,
      z + lean[2] * (d - t[1] * thick * k) + across[2] * a * side,
    ];
    return { eye: eye(u), upper: [lean[0] * -t[1], t[0], lean[2] * -t[1]], points: [p(eye(u), 1), p(outer(u), 1), p(outer(u), -1), p(eye(u), -1)] };
  };
  for (const side of [-1, 1]) {
    const rings = us.map((u) => ring(u, side));
    const out3 = across.map((v) => v * side);
    for (let i = 0; i + 1 < rings.length; i++) {
      const [a, b] = [rings[i], rings[i + 1]];
      const shade = level < 2 ? 1 : 0.975 + 0.025 * ((i + (side > 0 ? 1 : 0)) % 2);
      const strip = (j, k, toward) =>
        face(out, 'ceramic', [a.points[j], b.points[j], b.points[k], a.points[k]], toward, tint(white, shade));
      strip(0, 1, a.upper);
      strip(2, 3, a.upper.map((v) => -v));
      strip(1, 2, out3);
      if (a.eye + b.eye > 0.02) strip(3, 0, out3.map((v) => -v));
    }
    face(out, 'ceramic', rings.at(-1).points, [lean[0] * 0.3, 1, lean[2] * 0.3], rim);
    face(out, 'ceramic', rings[0].points, lean.map((v) => -v), rim);
  }
}

function build(out, level) {
  wing(out, level);
  hall(out, level);
  piers(out, level);
  terrace(out, level);
  canopy(out, level);
  minaret(out, site.minarets[0], 6.05, level);
  minaret(out, site.minarets[1], 4.6, level);
}
export function buildSkyline(out) {
  build(out, 0);
}
export function buildDistrict(out) {
  build(out, 1);
}
export function buildStreet(out) {
  build(out, 2);
}
export function buildCloseup(out) {
  build(out, 3);
}
