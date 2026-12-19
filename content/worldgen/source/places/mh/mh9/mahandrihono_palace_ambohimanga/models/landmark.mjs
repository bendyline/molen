import { createRequire } from 'node:module';
import {
  facade,
  fbox,
  quad4,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

const require = createRequire(
  new URL('../../../../../../../../packages/worldgen/package.json', import.meta.url),
);
const earcut = require('earcut').default ?? require('earcut');

export const surfaces = {
  wood: { slot: 'wall', graph: 'wood_plain', roughness: 0.94 },
  shingles: { slot: 'roof', graph: 'shingle_cedar', roughness: 0.97 },
  stone: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.98 },
  stoneTrim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.94 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.92 },
};
const rosewood = [0.136, 0.108, 0.08],
  fog = [0.193, 0.173, 0.139],
  black = [0.038, 0.034, 0.028];
const shingle = [0.125, 0.114, 0.096],
  darkTrim = [0.109, 0.088, 0.065],
  stoneWarm = [0.431, 0.338, 0.245];
const plaque = [0.663, 0.627, 0.494],
  ink = [0.216, 0.183, 0.132],
  weather = [0.244, 0.19, 0.13];
const {
  frame: { offset, across, into },
  width,
  depth,
  plan,
  floor,
} = site;
const recCenter = depth * 0.5,
  plinth = 0.54,
  eave = 3.41,
  peak = 9.28;
const rnd = (i) => ((29 * i + 37 * (i % 17) + 71) % 163) / 162;
const lerp = (a, b, t) => a + (b - a) * t;
const blend = (a, b, t) => a.map((x, i) => lerp(x, b[i], t));
const tint = (c, t) => c.map((v) => v * t);
const span = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const xz = (u, v) => offset.map((x, i) => x + u * across[i] + v * into[i]);
const P = (u, v, y) => {
  const [x, z] = xz(u, v);
  return [x, floor + y, z];
};
const F = (a, b) => {
  const p = xz(...a),
    q = xz(...b);
  return facade(
    p,
    q.map((v, i) => v - p[i]),
  );
};
const Q = (f, [u, y], d) => f.P(u, floor + y, d);
const rect = (a, b, y, h) => [
  [a, y],
  [b, y],
  [b, h],
  [a, h],
];
const ends = (ring) => ring.map((a, i) => [a, ring[(i + 1) % ring.length]]);
const box = (out, slot, f, a, b, lo, hi, d0, d1, color) =>
  fbox(out, slot, f, a, b, floor + lo, floor + hi, d0, d1, color);

function oriented(out, slot, points, c, down = false) {
  const [p, q, r] = points;
  const normal = (q[2] - p[2]) * (r[0] - p[0]) - (q[0] - p[0]) * (r[2] - p[2]);
  const v = normal >= 0 !== down ? points : points.toReversed();
  if (v.length === 3) tri(out, slot, ...v, c);
  else quad4(out, slot, ...v, c);
}

function plane(out, slot, f, shape, holes, d, c) {
  const pts = [shape, ...holes].flat(),
    indices = [];
  let n = shape.length;
  for (const p of holes) {
    indices.push(n);
    n += p.length;
  }
  const ix = earcut(pts.flat(), indices);
  for (let i = 0; i < ix.length; i += 3)
    tri(out, slot, ...ix.slice(i, i + 3).map((j) => Q(f, pts[j], d)), c);
}

function strip(out, slot, f, a, b, d, w, c) {
  const l = span(a, b),
    x = ((a[1] - b[1]) * w) / (2 * l),
    y = ((b[0] - a[0]) * w) / (2 * l);
  quad4(
    out,
    slot,
    Q(f, [a[0] + x, a[1] + y], d),
    Q(f, [a[0] - x, a[1] - y], d),
    Q(f, [b[0] - x, b[1] - y], d),
    Q(f, [b[0] + x, b[1] + y], d),
    c,
  );
}

function foundation(out, f, w, stage, key) {
  box(out, 'stone', f, 0, w, -0.79, plinth - 0.08, -0.081, 0.142, tint(stoneWarm, 0.89));
  box(
    out,
    'stoneTrim',
    f,
    -0.027,
    w + 0.027,
    plinth - 0.104,
    plinth,
    0.012,
    0.167,
    tint(stoneWarm, 1.13),
  );
  if (!stage) return;
  for (const [row, [lo, hi]] of [
    [-0.31, 0.072],
    [0.075, 0.42],
  ].entries()) {
    let start = 0,
      i = 0;
    while (start < w - 0.04) {
      const base = 0.46 + rnd(i + key + row * 13) * 0.42,
        end = Math.min(w, start + base);
      const shift = 0.029 * (rnd(i + key * 3) - 0.5),
        dog = 0.022 * (rnd(i + 4) - 0.45),
        step = 0.153 + shift * 0.24;
      const p = [
        [start + 0.009, lo + dog],
        [end - 0.018, lo + 0.014],
        [end - 0.014, hi - dog],
        [start + 0.015, hi - 0.01],
      ];
      plane(out, 'stone', f, p, [], step, tint(stoneWarm, 0.76 + 0.28 * rnd(i + key * 5)));
      if (stage >= 2) {
        const length = (end - start) * 0.23;
        if (length > 0.09)
          plane(
            out,
            'stone',
            f,
            [
              [start + length, lo + 0.05],
              [end - 0.03, lo + 0.077],
              [start + length, lo + 0.15],
            ],
            [],
            step + 0.002,
            tint(stoneWarm, 0.67 + 0.21 * rnd(i + 23)),
          );
      }
      start = end;
      i++;
    }
  }
}

function opening(out, f, x, lo, w, h, stage) {
  const a = x - w / 2,
    b = x + w / 2;
  const hole = rect(a, b, lo, lo + h),
    back = stage >= 2 ? -0.22 : 0.016;
  plane(out, 'wood', f, hole, [], back, black);
  if (stage >= 2)
    for (const [p, q] of ends(hole))
      quad4(
        out,
        'wood',
        Q(f, p, 0.013),
        Q(f, q, 0.013),
        Q(f, q, back),
        Q(f, p, back),
        tint(fog, 0.77),
      );
  if (stage) {
    for (const c of [a - 0.021, b + 0.021])
      box(
        out,
        'wood',
        f,
        c - 0.048,
        c + 0.048,
        lo - 0.021,
        lo + h + 0.039,
        -0.024,
        0.088,
        tint(rosewood, 0.81),
      );
    box(
      out,
      'wood',
      f,
      a - 0.085,
      b + 0.082,
      lo + h - 0.012,
      lo + h + 0.135,
      -0.016,
      0.104,
      tint(rosewood, 0.87),
    );
  }
}

function woodenWall(out, f, w, top, open, stage, key) {
  const holes = open.map(([u, lo, width, height]) =>
    rect(u - width * 0.5, u + width * 0.5, lo, lo + height),
  );
  plane(
    out,
    'wood',
    f,
    rect(0, w, plinth - 0.026, top),
    stage >= 2 ? holes : [],
    0,
    tint(rosewood, 0.91 + 0.1 * rnd(key)),
  );
  if (stage) {
    let start = 0,
      i = 0;
    while (start < w - 0.027) {
      const end = Math.min(w, start + 0.29 + rnd(i + key * 11) * 0.17);
      const mid = (start + end) * 0.5;
      const cut = open
        .filter(([u, y, w0, h]) => Math.abs(mid - u) <= 0.51 * w0 + 0.13)
        .flatMap(([u, y, w0, h]) => [y, y + h]);
      const parts = [plinth + 0.006, ...cut, top - 0.018];
      for (let k = 0; k + 1 < parts.length; k += 2) {
        const l = parts[k],
          h = parts[k + 1];
        if (h - l < 0.023) continue;
        plane(
          out,
          'wood',
          f,
          rect(start + 0.006, end - 0.009, l, h),
          [],
          0.011,
          tint(rosewood, 0.77 + 0.42 * rnd(i + 21 * key)),
        );
        if (stage >= 2)
          strip(out, 'wood', f, [end - 0.012, l], [end - 0.012, h], 0.013, 0.016, tint(black, 1.6));
        if (stage >= 3) {
          const lo = l + (h - l) * 0.11,
            hi = l + (h - l) * (0.24 + 0.31 * rnd(i + 17));
          strip(
            out,
            'wood',
            f,
            [mid, lo],
            [mid + 0.029, hi],
            0.013,
            0.012,
            tint(fog, 0.63 + 0.31 * rnd(i + 5)),
          );
        }
      }
      if (stage >= 2 && i % 3 !== 1)
        plane(
          out,
          'wood',
          f,
          [
            [start + 0.016, plinth + 0.013],
            [end - 0.015, plinth + 0.013],
            [end - 0.014, plinth + 0.07 + rnd(i + 13) * 0.05],
            [mid, plinth + 0.053],
            [start + 0.02, plinth + 0.1 + rnd(i + 8) * 0.06],
          ],
          [],
          0.016,
          tint(weather, 0.58 + 0.15 * rnd(i)),
        );
      start = end;
      i++;
    }
  }
  for (const args of open) opening(out, f, ...args, stage);
}

function frontDetails(out, f, stage) {
  const center = width * 0.504,
    y = 1.53;
  box(out, 'wood', f, center - 0.51, center + 0.51, y - 0.35, y + 0.81, 0.031, 0.088, darkTrim);
  box(
    out,
    'stoneTrim',
    f,
    center - 0.462,
    center + 0.462,
    y - 0.299,
    y + 0.758,
    0.075,
    0.11,
    plaque,
  );
  if (stage) {
    for (const u of [-0.413, 0.413])
      for (const h of [-0.242, 0.7])
        box(
          out,
          'metal',
          f,
          center + u - 0.019,
          center + u + 0.019,
          y + h - 0.019,
          y + h + 0.019,
          0.104,
          0.131,
          ink,
        );
    const heights = [0.591, 0.503, 0.4, 0.315, 0.244, 0.14, 0.064, -0.031, -0.123];
    for (const [i, z] of heights.entries()) {
      const h = i === 2 || i === 4 ? 0.07 : 0.026;
      const s = 0.45 + 0.21 * rnd(i + 9);
      const first = center - s / 2;
      for (let j = 0; j < (stage >= 2 ? 12 : 5); j++) {
        const q = (j + 0.04) / (stage >= 2 ? 12 : 5),
          step = s / (stage >= 2 ? 12 : 5);
        strip(
          out,
          'metal',
          f,
          [first + q * s, y + z],
          [first + q * s + step * (0.5 + 0.14 * rnd(j + 4)), y + z],
          0.118,
          h,
          tint(ink, 0.78 + 0.2 * rnd(i + j)),
        );
      }
    }
  }
  const door = width * 0.82;
  for (let i = 0; i < 4; i++) {
    const w = 1.51 - i * 0.11,
      d = 1.02 - i * 0.238;
    box(
      out,
      'stoneTrim',
      f,
      door - w / 2,
      door + w / 2,
      -0.56,
      0.085 + i * 0.145,
      0.021,
      d,
      tint(stoneWarm, 0.92 + 0.07 * i),
    );
  }
}

function roofPatch(out, from, to, stage, color, seed) {
  const a = [-0.27, from[0], from[1]],
    b = [width + 0.28, from[0], from[1]];
  const c = [width + 0.28, to[0], to[1]],
    d = [-0.27, to[0], to[1]];
  const patch = [a, b, c, d];
  oriented(
    out,
    'shingles',
    patch.map((v) => P(...v)),
    color,
  );
  oriented(
    out,
    'wood',
    patch.map(([u, v, y]) => P(u, v, y - 0.075)),
    tint(black, 1.7),
    true,
  );
  for (const [p, q] of ends(patch))
    quad4(
      out,
      'wood',
      P(p[0], p[1], p[2] - 0.09),
      P(q[0], q[1], q[2] - 0.09),
      P(...q),
      P(...p),
      darkTrim,
    );
  if (stage < 2) return;
  const rows = Math.max(
    3,
    Math.ceil(Math.hypot(to[0] - from[0], to[1] - from[1]) * (stage >= 3 ? 6.0 : 4.2)),
  );
  const columns = Math.ceil(width / (stage >= 3 ? 0.247 : 0.394)) + 1;
  for (let j = 0; j < rows; j++) {
    const l = j / rows + 0.001,
      h = (j + 0.83) / rows;
    for (let i = 0; i < columns; i++) {
      const t0 = Math.max(0, (i - (j % 2) * 0.5) / columns),
        t1 = Math.min(1, (i + 0.93 - (j % 2) * 0.5) / columns);
      const u = lerp(a[0], b[0], t0),
        w = lerp(a[0], b[0], t1),
        m = (u + w) * 0.5;
      const v0 = lerp(from[0], to[0], l),
        v1 = lerp(from[0], to[0], h);
      const y0 = lerp(from[1], to[1], l) + 0.038,
        y1 = lerp(from[1], to[1], h) + 0.02;
      if (w - u < 0.021) continue;
      const c = tint(color, 0.77 + 0.4 * rnd(j * 47 + i + seed)),
        base = rnd(i + j * 13) * 0.018;
      const p = [P(u, v0, y0 + base), P(w, v0, y0 + base), P(w, v1, y1), P(u, v1, y1)];
      oriented(out, 'shingles', p, c);
      if (stage >= 3 && j % 2 === 0)
        oriented(
          out,
          'shingles',
          [P(u, v0, y0 + base), P(m, v0, y0 + 0.019 + base), P(w, v0, y0 + base + 0.008)],
          tint(c, 0.74),
        );
    }
  }
}

function gable(out, u, reverse, stage) {
  const f = reverse ? F([u, 0], [u, depth]) : F([u, depth], [u, 0]);
  const coords = (v) => (reverse ? v : depth - v);
  const outline = [
    [coords(0), eave - 0.05],
    [coords(depth), eave - 0.05],
    [coords(depth), eave + 0.294],
    [coords(depth - 0.315), eave + 0.701],
    [coords(recCenter), peak - 0.05],
    [coords(0.308), eave + 0.701],
    [coords(0), eave + 0.294],
  ];
  plane(out, 'shingles', f, outline, [], 0, tint(shingle, reverse ? 0.84 : 0.93));
  if (stage >= 2) {
    const rows = stage >= 3 ? 24 : 14;
    for (let i = 0; i < rows; i++) {
      const y = lerp(eave + 0.094, peak - 0.29, i / rows),
        h = ((peak - eave) / rows) * 0.72;
      const offset =
        y <= eave + 0.73
          ? (0.325 * (y - eave)) / 0.73
          : lerp(0.325, recCenter, (y - (eave + 0.73)) / (peak - (eave + 0.73)));
      const drop = depth - offset * 2,
        n = Math.max(1, Math.round(drop / (stage >= 3 ? 0.211 : 0.39)));
      for (let j = 0; j < n; j++) {
        const a = offset + 0.023 + (drop * j) / n,
          b = offset + (drop * (j + 0.86)) / n;
        plane(
          out,
          'shingles',
          f,
          rect(a, b, y, y + h),
          [],
          0.008 + 0.004 * rnd(i * 17 + j),
          tint(shingle, 0.74 + 0.34 * rnd(i * 23 + j + 9)),
        );
      }
    }
  }
  if (stage)
    for (const sign of [-1, 1]) {
      const a = [recCenter + sign * 0.64, peak - 1.27],
        b = [recCenter - sign * 0.305, peak + 0.57];
      strip(out, 'wood', f, a, b, 0.078, 0.126, tint(rosewood, 1.19));
      if (stage >= 2)
        strip(
          out,
          'wood',
          f,
          [a[0] + 0.03, a[1]],
          [b[0] + 0.021, b[1]],
          0.085,
          0.021,
          tint(rosewood, 0.84),
        );
    }
}

function roof(out, stage) {
  for (const [i, x] of [
    [-0.31, 0.308],
    [depth + 0.315, depth - 0.315],
  ].entries()) {
    const shade = tint(shingle, 0.95 + 0.1 * i);
    roofPatch(out, [x[0], eave - 0.1], [x[1], eave + 0.733], stage, shade, i * 7);
    roofPatch(out, [x[1], eave + 0.733], [recCenter, peak], stage, shade, 9 + i * 23);
  }
  gable(out, -0.035, false, stage);
  gable(out, width + 0.034, true, stage);
  const cap = F([-0.271, recCenter], [width + 0.279, recCenter]);
  box(out, 'wood', cap, 0.02, width + 0.521, peak - 0.207, peak + 0.044, -0.104, 0.104, darkTrim);
  if (stage) {
    const rod = F([width - 0.194, recCenter], [width - 0.017, recCenter]);
    box(out, 'metal', rod, 0.082, 0.1, peak + 0.04, peak + 1.04, -0.009, 0.009, tint(fog, 1.44));
  }
}

function build(out, stage) {
  const shape = plan.toReversed();
  const rearSplit = [0, depth];
  const cuts = ends(shape).flatMap(([a, b], i) =>
    i === 1
      ? [
          [a, rearSplit, 1],
          [rearSplit, b, 6],
        ]
      : [[a, b, i]],
  );
  for (const [a, b, i] of cuts) {
    const f = F(a, b),
      w = span(a, b),
      front = i === 5;
    foundation(out, f, w, stage, i * 7);
    const op = front
      ? [[w * 0.82, plinth + 0.042, 0.83, 2.1]]
      : i === 4
        ? [[w * 0.64, 0.96, 0.6, 1.62]]
        : i === 2
          ? [[w * 0.61, 1.36, 0.46, 0.61]]
          : [];
    const top = [2, 3, 6].includes(i) ? 2.81 : eave - 0.02;
    woodenWall(out, f, w, top, op, stage, i * 7);
    box(out, 'wood', f, 0, w, top - 0.09, top + 0.029, -0.033, 0.112, tint(rosewood, 0.88));
    if (i === 6)
      plane(
        out,
        'wood',
        f,
        [
          [0, top - 0.019],
          [w, top - 0.019],
          [w, 2.864],
          [0, 3.29],
        ],
        [],
        0,
        tint(rosewood, 0.86),
      );
    if (i === 3)
      plane(
        out,
        'wood',
        f,
        [
          [0, top - 0.019],
          [w, top - 0.019],
          [w, 3.27],
          [0, 2.864],
        ],
        [],
        0,
        tint(rosewood, 0.87),
      );
    if (front) frontDetails(out, f, stage);
  }
  const spur = [
    [plan[1][0], plan[1][1], 3.28],
    [0, depth + 0.13, 3.28],
    [plan[3][0] - 0.15, depth + 0.13, 2.84],
    [plan[2][0] - 0.15, plan[2][1] - 0.103, 2.84],
  ];
  oriented(
    out,
    'shingles',
    spur.map((p) => P(...p)),
    tint(shingle, 0.84),
  );
  oriented(
    out,
    'wood',
    spur.map(([u, v, y]) => P(u, v, y - 0.076)),
    tint(rosewood, 0.71),
    true,
  );
  roof(out, stage);
}

export const buildSkyline = outward((out) => build(out, 0));
export const buildDistrict = outward((out) => build(out, 1));
export const buildStreet = outward((out) => build(out, 2));
export const buildCloseup = outward((out) => build(out, 3));
export const buildMaster = buildCloseup;
