import {
  cross,
  normalize,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fan,
  fbox,
  lathe,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick_longformat', roughness: 0.96 },
  ashlar: { slot: 'wall', graph: 'stone_sandstone', roughness: 0.97 },
  carved: { slot: 'trim', graph: 'stone_sandstone_raw', roughness: 0.94 },
  platform: { slot: 'foundation', graph: 'stone_sandstone_raw', roughness: 0.97 },
  roots: { slot: 'trim', graph: 'wood_plain', roughness: 0.98 },
  leaves: { slot: 'trim', localRef: 'palette:#ffffff', name: 'ficus-leaves', roughness: 0.99 },
};
const { east, south } = site.axes;
const brick = rgb('ab7658'),
  darkBrick = rgb('8d5f49'),
  wash = rgb('706552');
const pale = rgb('a19a87'),
  dark = rgb('716354'),
  laterite = rgb('726c5e');
const wood = rgb('ae9980'),
  leaf = rgb('65804d');
const rng = (i, s) =>
  (((Math.imul(i + 37, 1597334677) ^ Math.imul(s + 3, 3812015801)) >>> 0) % 8161) / 8160;
const tint = (col, f) => col.map((c) => Math.min(0.99, c * f));
const mix = (a, b, t) => a + (b - a) * t;
const mix3 = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
const sub = (a, b) => a.map((v, i) => v - b[i]);
const at = (x, y, z) => [east[0] * x + south[0] * z, y, east[1] * x + south[1] * z];
const xz = (x, z) => {
  const [a, , b] = at(x, 0, z);
  return [a, b];
};
const local = (m, x, y, z) => at(m.center[0] + x, m.sill + y, m.center[1] + z);
const rect = (x, z, w, l) =>
  [
    [x - w, z - l],
    [x - w, z + l],
    [x + w, z + l],
    [x + w, z - l],
  ].map((p) => xz(...p));
const ring = (m, w, l = w) => rect(...m.center, w, l);
const face = (path, j) => wallFace(path[j], path[(j + 1) % 4]);
const profile = [
  [0, 1],
  [0.067, 0.984],
  [0.159, 0.92],
  [0.195, 0.96],
  [0.235, 0.867],
  [0.357, 0.802],
  [0.391, 0.84],
  [0.431, 0.741],
  [0.545, 0.653],
  [0.582, 0.698],
  [0.623, 0.595],
  [0.724, 0.499],
  [0.765, 0.521],
  [0.802, 0.424],
  [0.889, 0.347],
  [0.921, 0.36],
  [1, 0.211],
];
const low = [0, 4, 7, 10, 13, 16],
  mid = [0, 2, 4, 5, 7, 8, 10, 11, 13, 14, 16];
const pad = (out, m, h0, h1, t, col) =>
  extrude(out, 'platform', ring(m, m.span[0] * t * 0.5, m.span[1] * t * 0.5), h0, h1, col);
function terraces(o, level) {
  const out = withFootprintCaps(o);
  const [x, z, w, l] = site.terrace;
  extrude(out, 'platform', rect(x, z, w, l), -1.03, 0.12, wash);
  extrude(out, 'platform', rect(x, z, w - 0.18, l - 0.12), 0.12, 0.4, tint(pale, 0.81));
  extrude(out, 'platform', rect(x, z, w - 0.35, l - 0.24), 0.4, 0.51, tint(pale, 0.87));
  for (const m of site.members) {
    const lib = m.kind !== 'sanctuary',
      y = m.sill;
    const bottom = lib ? m.ground - 0.29 : 0.46;
    if (level === 0) {
      pad(out, m, bottom, y, 1, tint(pale, 0.84));
      continue;
    }
    pad(out, m, bottom, bottom + 0.19, 1, tint(pale, 0.72));
    pad(out, m, bottom + 0.19, y - 0.12, 0.936, tint(pale, 0.86));
    pad(out, m, y - 0.12, y, 0.89, pale);
    const p = ring(m, m.core[0] * 0.5, m.core[1] * 0.5);
    stairs(out, face(p, lib ? 0 : 2), y, lib ? m.ground : 0.51, level);
    if (level < 2) continue;
    // Individual weathered facing stones along the terrace edges.
    const footing = ring(m, m.span[0] * 0.471, m.span[1] * 0.471);
    for (const j of [0, 1, 2, 3]) {
      const f = face(footing, j);
      const steps = level === 3 ? 10 : 5;
      for (let k = 0; k < steps; k++) {
        const d = (k * f.length) / steps + 0.035,
          b = ((k + 1) * f.length) / steps - 0.033;
        fbox(
          out,
          'platform',
          f,
          d,
          b,
          bottom + 0.027,
          bottom + 0.17,
          -0.07,
          0.3 + rng(k, j) * 0.04,
          tint(pale, 0.69 + rng(j, k) * 0.24),
        );
      }
    }
  }
}
function stairs(out, f, top, base, level) {
  const steps = level === 0 ? 2 : level === 1 ? 4 : 5,
    u = f.length * 0.5;
  for (let k = 0; k < steps; k++) {
    const y = mix(top - 0.013, base + 0.023, (k + 1) / steps);
    fbox(
      out,
      'platform',
      f,
      u - 1.07,
      u + 1.07,
      base - 0.042,
      y + 0.04,
      0.04 + k * 0.29,
      0.34 + k * 0.29,
      tint(pale, 0.76 + rng(k, 15) * 0.19),
    );
  }
}
function plate(out, s, f, a, b, y0, y1, d, c) {
  quad4(out, s, f.P(a, y0, d), f.P(b, y0, d), f.P(b, y1, d), f.P(a, y1, d), c);
}
function wall(out, m, f, j, level) {
  const lib = m.kind !== 'sanctuary',
    isEntry = j === (lib ? 0 : 2);
  const isLaterite = m.kind === 'laterite-library';
  const slot = isLaterite ? 'ashlar' : 'brick',
    color = isLaterite ? laterite : brick;
  const low = m.sill,
    high = low + m.shoulder,
    mid = f.length * 0.5;
  const half = m.width * 0.5,
    head = low + m.doorHeight;
  const run = (a, b, top, bottom = low) =>
    fbox(out, slot, f, a, b, bottom, top, -0.73, 0, tint(color, 0.88 + rng(j, m.seed) * 0.15));
  if (isEntry) {
    run(0, mid - half, high);
    run(mid + half, f.length, high);
    run(mid - half, mid + half, high, head);
    door(out, m, f, level);
  } else {
    run(0, f.length, high);
    if (!lib && (level >= 2 || (level === 1 && j === 0))) falseDoor(out, m, f, level);
  }
  if (level === 0) return;
  const runs = isEntry
    ? [
        [0, mid - half - 0.1],
        [mid + half + 0.1, f.length],
      ]
    : [[0, f.length]];
  for (const [a, b] of runs) {
    fbox(
      out,
      slot,
      f,
      a + 0.015,
      b - 0.015,
      low + 0.07,
      low + 0.18,
      -0.02,
      0.16,
      tint(color, 0.87),
    );
    if (level >= 1)
      fbox(
        out,
        'carved',
        f,
        a + 0.015,
        b - 0.015,
        low + 0.2,
        low + 0.24,
        -0.01,
        0.108,
        tint(pale, 0.8),
      );
  }
  const ringHeight =
    level >= 2
      ? [
          [0.29, 0.18],
          [0.16, 0.25],
          [0.068, 0.23],
        ]
      : [
          [0.29, 0.18],
          [0.12, 0.24],
        ];
  for (const [i, [h, d]] of ringHeight.entries()) {
    fbox(
      out,
      i === 1 ? 'carved' : slot,
      f,
      -0.037,
      f.length + 0.037,
      high - h,
      high - h + 0.054,
      -0.03,
      d,
      tint(color, 0.97),
    );
  }
  if (level < 2) return;
  if (isLaterite && j % 2 === 1) {
    const N = level === 3 ? 6 : 4;
    for (let r = 0; r < N; r++) {
      const y = low + 0.36 + (r * (m.shoulder - 0.63)) / N;
      plate(
        out,
        'carved',
        f,
        0.016,
        f.length - 0.015,
        y,
        y + 0.021,
        0.005,
        tint(dark, 0.89 + rng(r, j) * 0.12),
      );
      for (let k = 1; k < 7; k++) {
        const u = (f.length * (k - 0.4 * (r % 2))) / 7;
        plate(
          out,
          'ashlar',
          f,
          u,
          u + 0.019,
          y,
          y + (m.shoulder - 0.64) / N,
          0.009,
          tint(dark, 0.87),
        );
      }
    }
  } else if (m.kind === 'brick-library' && j % 2 === 1) {
    for (const y of [low + 0.92, low + 1.51, low + 2.09])
      for (const k of [-1, 0, 1]) {
        const u = mid + k * 1.14,
          W = 0.101;
        quad4(
          out,
          'carved',
          f.P(u - W, y, 0.022),
          f.P(u, y - W, 0.022),
          f.P(u + W, y, 0.022),
          f.P(u, y + W, 0.022),
          tint(dark, 0.65),
        );
      }
  } else {
    for (let k = 0; k < (level === 3 ? 12 : 7); k++) {
      const y = low + 0.36 + rng(k, m.seed + j) * (m.shoulder - 0.77),
        x = 0.18 + rng(k, m.seed + 20 + j) * (f.length - 0.65);
      if (isEntry && y < head + 0.36 && Math.abs(x - mid) < half + 0.61) continue;
      plate(
        out,
        k % 5 === 0 ? 'carved' : 'brick',
        f,
        x,
        x + 0.22,
        y,
        y + 0.06,
        0.005,
        tint(k % 5 === 0 ? pale : darkBrick, 0.94 + rng(k, j) * 0.16),
      );
    }
  }
}
function falseDoor(out, m, f, level) {
  const u = f.length * 0.5,
    start = m.sill + 0.23,
    end = m.sill + m.doorHeight - 0.28;
  const c = tint(m.kind === 'laterite-library' ? laterite : darkBrick, 0.91);
  fbox(out, 'brick', f, u - 0.61, u + 0.61, start, end, -0.04, 0.073, c);
  for (const j of [-1, 1]) {
    const x = u + j * 0.57;
    fbox(out, 'carved', f, x - 0.085, x + 0.085, start, end + 0.14, 0.028, 0.122, tint(pale, 0.81));
  }
  fbox(out, 'carved', f, u - 0.7, u + 0.7, end, end + 0.159, 0.04, 0.157, tint(pale, 0.85));
  if (level >= 2) {
    for (const j of [-1, 1]) {
      const x = u + j * 0.83;
      fbox(out, 'brick', f, x - 0.112, x + 0.112, start - 0.1, end + 0.29, 0.012, 0.13, brick);
    }
    plate(out, 'carved', f, u - 0.02, u + 0.02, start + 0.023, end - 0.04, 0.081, tint(dark, 0.85));
    tri(
      out,
      'carved',
      f.P(u - 0.74, end + 0.19, 0.081),
      f.P(u + 0.74, end + 0.19, 0.081),
      f.P(u, end + 0.43, 0.081),
      tint(pale, 0.79),
    );
  }
}
function door(out, m, f, level) {
  const lo = m.sill,
    hi = lo + m.doorHeight,
    u = f.length * 0.5,
    w = m.width * 0.5;
  fbox(out, 'carved', f, u - w - 0.29, u + w + 0.29, hi - 0.035, hi + 0.29, -0.2, 0.225, pale);
  for (const j of [-1, 1]) {
    const x = u + j * (w + 0.115);
    fbox(out, 'carved', f, x - 0.124, x + 0.124, lo, hi, -0.08, 0.16, tint(pale, 0.9));
  }
  if (level === 0) return;
  const p = m.kind === 'laterite-library' ? laterite : brick;
  for (const j of [-1, 1]) {
    const x = u + j * (w + 0.44);
    fbox(out, 'brick', f, x - 0.17, x + 0.17, lo + 0.24, hi + 0.09, -0.024, 0.192, tint(p, 0.87));
    for (const [y, a, b, d] of [
      [lo + 0.06, 0.27, 0.13, 0.26],
      [lo + 0.21, 0.22, 0.09, 0.19],
      [hi - 0.12, 0.209, 0.093, 0.234],
      [hi + 0.11, 0.25, 0.12, 0.254],
    ]) {
      fbox(out, 'carved', f, x - a, x + a, y, y + b, 0.05, d, tint(pale, 0.83));
    }
  }
  if (level < 2) return;
  for (const j of [-1, 1]) {
    const x = u + j * (w + 0.245),
      C = f.P(x, lo, 0.1);
    lathe(
      out,
      'carved',
      [C[0], C[2]],
      [
        [lo + 0.22, 0.114, 0.114],
        [lo + 0.33, 0.126, 0.126],
        [lo + 0.47, 0.095, 0.095],
        [hi - 0.4, 0.092, 0.092],
        [hi - 0.29, 0.122, 0.122],
        [hi - 0.21, 0.109, 0.109],
      ],
      8,
      tint(pale, 0.87),
    );
  }
  const N = level === 3 ? 14 : 7;
  for (let k = 0; k < N; k++) {
    const a = u + ((k - (N - 1) * 0.5) * (m.width + 0.33)) / N;
    const D = 0.236,
      Y = hi + 0.094,
      W = 0.057;
    quad4(
      out,
      'carved',
      f.P(a - W, Y, D),
      f.P(a, Y - W, D),
      f.P(a + W, Y, D),
      f.P(a, Y + W, D),
      tint(dark, 0.87),
    );
  }
  if (m.kind === 'sanctuary')
    tri(
      out,
      'carved',
      f.P(u - w - 0.32, hi + 0.31, 0.123),
      f.P(u + w + 0.32, hi + 0.31, 0.123),
      f.P(u + 0.04, hi + 0.59, 0.112),
      tint(pale, 0.8),
    );
}
function roofPoint(m, q, j, k, t, n) {
  const wx = m.core[0] * 0.5,
    wz = m.core[1] * 0.5;
  const corners = [
    [-wx, -wz],
    [-wx, wz],
    [wx, wz],
    [wx, -wz],
  ];
  const u = k / n,
    a = corners[j],
    b = corners[(j + 1) % 4];
  const [h, s] = profile[q];
  const jitter = 1 + (rng(j * 37 + k, m.seed + q) - 0.5) * t * 0.062;
  const y = m.shoulder + (m.height - m.shoulder) * h;
  const shiftX = 0.12 * h * (m.seed % 2 ? 1 : -1),
    shiftZ = -0.19 * h;
  return local(
    m,
    mix(a[0], b[0], u) * s * jitter + shiftX,
    y,
    mix(a[1], b[1], u) * s * jitter + shiftZ,
  );
}
function roof(out, m, level) {
  const color = m.kind === 'laterite-library' ? laterite : brick;
  const slot = m.kind === 'laterite-library' ? 'ashlar' : 'brick';
  const rows = level === 0 ? low : level === 1 ? mid : profile.map((_, i) => i);
  const n = [1, 2, 4, 7][level],
    t = [0, 0, 0.57, 1][level];
  const p = (i, j, k) =>
    k === n ? roofPoint(m, i, (j + 1) % 4, 0, t, n) : roofPoint(m, i, j, k, t, n);
  for (let row = 1; row < rows.length; row++)
    for (let j = 0; j < 4; j++)
      for (let k = 0; k < n; k++) {
        const a = p(rows[row - 1], j, k),
          b = p(rows[row - 1], j, k + 1),
          c = p(rows[row], j, k + 1),
          d = p(rows[row], j, k);
        const f = rng(k + 7 * j, m.seed + row),
          col = tint(row % 5 === 0 ? wash : color, 0.84 + f * 0.21);
        if (level < 2) quad4(out, slot, a, b, c, d, col);
        else {
          tri(out, slot, a, b, c, col);
          tri(out, slot, a, c, d, col);
          if ((k + row + j) % 8 === 0) {
            const e = mix3(a, b, 0.3),
              g = mix3(c, d, 0.18);
            const offset = at(
              j === 0 ? -0.02 : j === 2 ? 0.02 : 0,
              0,
              j === 1 ? 0.02 : j === 3 ? -0.02 : 0,
            );
            for (let i = 0; i < 3; i++) {
              e[i] += offset[i];
              g[i] += offset[i];
            }
            tri(
              out,
              'carved',
              e,
              mix3(e, g, 0.24),
              g.map((v, i) => v + offset[(i + 2) % 3] * 0.66),
              tint(wash, 0.79 + f * 0.17),
            );
          }
        }
      }
  const top = rows.at(-1);
  fan(
    out,
    slot,
    [0, 1, 2, 3].map((j) => p(top, j, 0)),
    tint(wash, 0.77),
  );
}

function tube(out, points, radii, sides, seed) {
  const rings = points.map((p, i) => {
    const axis = normalize(
      sub(points[Math.min(points.length - 1, i + 1)], points[Math.max(0, i - 1)]),
    );
    const U = normalize(cross(axis, Math.abs(axis[1]) > 0.82 ? [1, 0, 0] : [0, 1, 0])),
      V = cross(axis, U);
    return Array.from({ length: sides }, (_, k) => {
      const a = (k * Math.PI * 2) / sides,
        r = radii[i] * (0.92 + rng(k, seed) * 0.18);
      return p.map((v, j) => v + r * (Math.cos(a) * U[j] + Math.sin(a) * V[j]));
    });
  });
  for (let i = 1; i < rings.length; i++)
    for (let k = 0; k < sides; k++) {
      const j = (k + 1) % sides;
      const color = tint(wood, 0.79 + rng(k + 9 * i, seed) * 0.29);
      tri(out, 'roots', rings[i - 1][k], rings[i - 1][j], rings[i][j], color);
      tri(out, 'roots', rings[i - 1][k], rings[i][j], rings[i][k], color);
    }
}
function rootProfile(m, theta, index, level) {
  const S = [1, 0.86, 0.79, 0.67, 0.52, 0.39, 0.28, 0.2];
  const y = m.height;
  const c = Math.cos(theta),
    s = Math.sin(theta);
  const pin = (h, scale) => {
    const a = Math.max(Math.abs(c), Math.abs(s));
    return [(c * scale * m.core[0]) / (2 * a), h, (s * scale * m.core[1]) / (2 * a)];
  };
  const drift = (point, bend) => [point[0] - s * bend, point[1], point[2] + c * bend];
  const p = S.toReversed().map((scale, i) =>
    drift(
      pin(m.shoulder * 0.95 + (y - m.shoulder) * (1 - i / (S.length - 0.4)), scale + 0.062),
      Math.sin(i * 0.71 + index * 1.22) * (0.09 + 0.028 * i),
    ),
  );
  const phase = (index % 3) - 0.9;
  const rim = Math.min(m.span[0] / m.core[0], m.span[1] / m.core[1]) * 0.5 * 1.8;
  const ground = Math.max(m.ground, m.kind === 'sanctuary' ? 0.5 : -Infinity) - m.sill;
  const arch = drift(pin(m.shoulder * 0.78, 1.062), phase * 0.28);
  const above = drift(pin(m.shoulder * 0.55, 1.025), -phase * 0.29);
  const base = drift(pin(0.12, 1.067), phase * 0.26);
  const flare = drift(pin(0.053, 1.27), -phase * 0.31);
  const pad = drift(pin(0.008, rim), phase * 0.37);
  const step = drift(pin(ground + 0.086, rim + 0.13), phase * 0.23);
  const toe = drift(pin(ground - 0.026, rim + 0.27 + 0.34 * rng(index, m.seed)), -phase * 0.5);
  const crown = [0.1, y + 0.57, -0.19];
  const knots = [crown, ...p, arch, above, base, flare, pad, step, toe];
  if (level === 1) return [crown, knots[4], knots[8], above, base, pad];
  return knots;
}
function leafCluster(out, m, p, seed, level) {
  const n = level === 2 ? 12 : 23;
  for (let i = 0; i < n; i++) {
    const theta = rng(i, seed) * Math.PI * 2,
      len = 0.24 + rng(i, seed + 4) * 1.92;
    const center = p.map(
      (v, j) =>
        v +
        (j === 0
          ? Math.cos(theta) * len
          : j === 2
            ? Math.sin(theta) * len
            : (rng(i, seed + 8) - 0.5) * 1.6),
    );
    const radius = 0.24 + rng(i, seed + 2) * 0.52,
      angle = rng(i, seed + 9) * Math.PI;
    const q = Array.from({ length: 5 }, (_, j) => {
      const a = angle + (j * Math.PI * 2) / 5;
      return local(
        m,
        center[0] + Math.cos(a) * radius,
        center[1] + Math.sin(j) * radius * 0.45,
        center[2] + Math.sin(a) * radius * 0.71,
      );
    });
    const color = tint(leaf, 0.75 + rng(i, seed) * 0.48);
    for (let j = 1; j < q.length - 1; j++) {
      tri(out, 'leaves', q[0], q[j], q[j + 1], color);
      tri(out, 'leaves', q[0], q[j + 1], q[j], tint(color, 0.85));
    }
  }
}
function fig(out, m, level) {
  if (!m.ficus) return;
  const trunks = [
    [-0.1, m.height - 0.71, 0.12],
    [0.04, m.height + 0.4, -0.11],
    [0.35, m.height + 1.78, -0.26],
    [0.62, m.height + 3.16, -0.39],
    [1.2, m.height + 4.25, -0.65],
  ];
  const asWorld = (p) => local(m, ...p);
  const sides = [4, 5, 6, 8][level];
  tube(out, trunks.map(asWorld), [0.36, 0.42, 0.31, 0.19, 0.06], sides, m.seed);
  if (level === 0) {
    for (const [i, k] of [
      [0, 0],
      [1, 1],
      [2, -1],
    ]) {
      const c = [0.5 + k * 1.27, m.height + 3.21 + i * 0.43, k * 1.62];
      const p = Array.from({ length: 6 }, (_, j) => {
        const a = (j * Math.PI) / 3;
        return local(
          m,
          c[0] + Math.cos(a) * 1.16,
          c[1] + Math.sin(a) * 0.34,
          c[2] + Math.sin(a) * 1.03,
        );
      });
      fan(out, 'leaves', p.toReversed(), tint(leaf, 0.94));
    }
    return;
  }
  const count = [0, 5, 12, 20][level],
    alpha = m.kind === 'brick-library' ? 0.3 : -0.18;
  for (let i = 0; i < count; i++) {
    const angle = alpha + (i * Math.PI * 2) / count + (rng(i, m.seed) - 0.5) * 0.24;
    const knots = rootProfile(m, angle, i, level);
    const initial = (level === 3 ? 0.086 : 0.103) + rng(i, m.seed + 3) * 0.18;
    const sizes = knots.map((_, j) => {
      const t = j / (knots.length - 1);
      return initial * mix(1.12, 0.23, t) * (1 + 0.14 * Math.sin(j * 1.23 + i));
    });
    tube(out, knots.map(asWorld), sizes, sides, m.seed + i);
    if (level === 3 && i % 2 === 0) {
      const flare = knots.at(-4),
        pad = knots.at(-3),
        toe = knots.at(-1);
      const bend = (q, radius) => [
        q[0] - Math.sin(angle) * radius,
        q[1],
        q[2] + Math.cos(angle) * radius,
      ];
      tube(
        out,
        [knots.at(-5), bend(flare, 0.35), bend(pad, 0.64), bend(toe, 0.86)].map(asWorld),
        [initial * 0.61, initial * 0.66, initial * 0.47, 0.019],
        5,
        m.seed + i + 105,
      );
    }
  }
  const crown = level === 1 ? 4 : level === 2 ? 7 : 9;
  for (let i = 0; i < crown; i++) {
    const a = 1.3 + (i * Math.PI * 2) / crown,
      L = 2.23 + 2.1 * rng(i, m.seed);
    const c = Math.cos(a),
      s = Math.sin(a),
      start = trunks[2 + (i % 2)];
    const mid = [c * L * 0.49, m.height + 2.6 + rng(i, 21) * 0.85, s * L * 0.5];
    const tip = [c * L, m.height + 3.51 + rng(i, 27) * 1.23, s * L];
    tube(out, [start, mid, tip].map(asWorld), [0.137, 0.084, 0.017], sides, m.seed + i + 20);
    if (level >= 2) leafCluster(out, m, tip, m.seed + i + 60, level);
  }
}
function build(out, level) {
  terraces(out, level);
  for (const m of site.members) {
    const planes = ring(m, m.core[0] * 0.5, m.core[1] * 0.5);
    for (const j of [0, 1, 2, 3]) wall(out, m, face(planes, j), j, level);
    roof(out, m, level);
    fig(out, m, level);
  }
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
