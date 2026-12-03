import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fan,
  fbox,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  rough: { slot: 'wall', graph: 'stone_sandstone_raw', roughness: 0.97 },
  cut: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.96 },
  carved: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.95 },
  paving: { slot: 'foundation', graph: 'stone_sandstone', roughness: 0.96 },
};

const { axis, front, forms, floorGround } = site;
const P = (u, y, v) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const XZ = ([u, v]) => {
  const [x, , z] = P(u, 0, v);
  return [x, z];
};
const F = (a, b) => wallFace(XZ(a), XZ(b));
const lerp = (a, b, q) => a + (b - a) * q;
const mix = (a, b, q) => a.map((v, i) => lerp(v, b[i], q));
const uv = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const rng = (i) => ((i * 29 + (i % 11) * 13 + 43) % 61) / 60;
const red = rgb('b37b54'),
  dust = rgb('b39b80'),
  shade = rgb('786251');
const rusty = rgb('a67153'),
  pale = rgb('c69870'),
  mortar = rgb('81715d'),
  green = rgb('77765a');
const rect = (u0, u1, v0, v1) => [
  [u0, v0],
  [u1, v0],
  [u1, v1],
  [u0, v1],
];

function panel(out, slot, f, r, d, c) {
  fan(
    out,
    slot,
    r.map(([x, y]) => f.P(x, y, d)),
    c,
  );
}
function segment(
  out,
  f,
  a,
  b,
  low0,
  low1,
  high0,
  high1,
  thick,
  color,
  capStart = false,
  capEnd = false,
) {
  const d = thick * 0.5;
  const A = f.P(a, low0, d),
    B = f.P(b, low1, d),
    C = f.P(b, high1, d),
    D = f.P(a, high0, d);
  const E = f.P(a, low0, -d),
    G = f.P(b, low1, -d),
    H = f.P(b, high1, -d),
    J = f.P(a, high0, -d);
  quad4(out, 'rough', A, B, C, D, color);
  quad4(out, 'rough', G, E, J, H, mix(color, shade, 0.14));
  quad4(out, 'rough', D, C, H, J, mix(shade, dust, 0.31));
  if (capStart) quad4(out, 'rough', E, A, D, J, color);
  if (capEnd) quad4(out, 'rough', B, G, H, C, color);
}

function stones(out, f, span, base, top, d, seed, level) {
  if (level < 2) return;
  const h = top - base;
  const rows = Math.min(13, Math.ceil(h / (level === 2 ? 0.57 : 0.41)));
  for (const side of [-1, 1]) {
    for (let row = 0; row < rows; row++) {
      const pitch = level === 2 ? 1.59 : 1.03;
      for (let a = 0.15 + (row % 2) * 0.38, j = 0; a < span - 0.22; a += pitch, j++) {
        const noise = rng(j + row * 5 + seed + side * 13 + 13);
        if (noise < 0.43) continue;
        const y = base + ((row + 0.4) * h) / rows;
        const b = Math.min(span - 0.05, a + pitch * (0.46 + noise * 0.32));
        const rise = 0.125 + 0.16 * rng(j * 7 + row + seed);
        if (y + rise > top) continue;
        const front = side * (d + 0.016 + 0.006 * noise);
        const r = [
          f.P(a, y, front),
          f.P(b, y + 0.017, front),
          f.P(b, y + rise, front),
          f.P(a + 0.025, y + rise * 0.94, front),
        ];
        quad4(
          out,
          'cut',
          ...(side > 0 ? r : r.toReversed()),
          mix(noise > 0.9 ? green : mortar, noise > 0.75 ? dust : red, 0.31 + noise * 0.53),
        );
      }
    }
  }
}

function roughRun(out, a, b, grade, levels, t, seed, level) {
  const f = F(a, b),
    n = level === 0 ? 1 : level === 1 ? 3 : 6;
  const points = Array.from({ length: n + 1 }, (_, i) => {
    const p = i / n;
    const y =
      lerp(levels[0], levels[1], p) + (i === 0 || i === n ? 0 : (rng(seed + i) - 0.5) * 0.41);
    return [p * f.length, lerp(grade[0], grade[1], p), y];
  });
  for (let i = 1; i <= n; i++) {
    const [x0, b0, y0] = points[i - 1],
      [x1, b1, y1] = points[i];
    segment(
      out,
      f,
      x0,
      x1,
      b0,
      b1,
      y0,
      y1,
      t,
      mix(shade, rusty, 0.55 + 0.42 * rng(seed + i)),
      i === 1,
      i === n,
    );
  }
  stones(
    out,
    f,
    f.length,
    Math.max(...grade) + 0.42,
    Math.min(...levels) - 0.28,
    t / 2,
    seed,
    level,
  );
}

function column(out, f, x, base, h, depth, level, scale = 1) {
  const n = level === 0 ? 5 : level === 1 ? 7 : 10;
  const profile = [
    [0, 0.38],
    [0.11, 0.38],
    [0.24, 0.29],
    [0.53, 0.245],
    [0.85, 0.224],
    [0.91, 0.31],
    [1, 0.34],
  ];
  const k = (y, r, i) => {
    const t = (i / n) * Math.PI * 2;
    return f.P(x + r * Math.cos(t) * scale, base + y * h, depth + r * Math.sin(t) * scale);
  };
  for (let j = 1; j < profile.length; j++) {
    if (level === 0 && j === 1) continue;
    const [yb, rb] = profile[j - 1],
      [yt, rt] = profile[j];
    for (let i = 0; i < n; i++)
      quad4(
        out,
        'carved',
        k(yb, rb, i + 1),
        k(yb, rb, i),
        k(yt, rt, i),
        k(yt, rt, i + 1),
        mix(rusty, pale, 0.31 + 0.35 * rng(i)),
      );
  }
  fan(
    out,
    'carved',
    Array.from({ length: n }, (_, i) => k(1, 0.34, n - 1 - i)),
    pale,
  );
}

function brokenPiers(out, level) {
  const [west, east] = forms.front;
  const pieces = forms.frontFragments;
  const heights = [5.46, 8.13, 7.64, 4.28],
    bases = [-0.76, -1.28, -1.53, -1.71];
  for (const [i, [a, b]] of pieces.entries()) {
    const h = heights[i],
      y = bases[i],
      w = b - a,
      frontV = west[1] + 0.08 * rng(i);
    const wall = F([b, frontV], [a, frontV]);
    const extent = i === 1 || i === 2 ? 1.49 : 0.98;
    segment(out, wall, 0, w * 0.53, y, y, h - 0.42, h, extent, mix(red, rusty, 0.21), true, false);
    segment(out, wall, w * 0.53, w, y, y, h, h - 0.58, extent, mix(red, shade, 0.24), false, true);
    const crown = [0.03, w * 0.2, w * 0.71, w * 0.94];
    for (const [j, c] of crown.entries()) {
      if (!level && j % 2 === 1) continue;
      const rise = 0.13 + 0.47 * rng(i * 9 + j);
      fbox(
        out,
        'rough',
        wall,
        Math.max(0.01, c - 0.16),
        Math.min(w - 0.02, c + 0.28),
        h - 0.6,
        h - 0.26 + rise,
        -extent * 0.51,
        extent * 0.46,
        mix(rusty, shade, 0.3),
      );
    }
    fbox(
      out,
      'cut',
      wall,
      0.03,
      w - 0.03,
      y + 0.145,
      y + 0.44,
      -extent * 0.565,
      extent * 0.62,
      mix(dust, red, 0.61),
    );
    if (level > 0) {
      const m = w * (i % 2 ? 0.7 : 0.37);
      column(out, wall, m, y + 0.36, Math.min(4.2, h - y - 1.14), extent * 0.53, level, 0.98);
      fbox(
        out,
        'carved',
        wall,
        m - 0.49,
        m + 0.49,
        y + 0.3,
        y + 0.6,
        extent * 0.44,
        extent * 0.82,
        pale,
      );
      fbox(
        out,
        'carved',
        wall,
        m - 0.52,
        m + 0.52,
        y + 4.53,
        y + 4.71,
        extent * 0.44,
        extent * 0.77,
        rusty,
      );
      stones(out, wall, w, y + 0.71, h - 0.41, extent * 0.5, i * 7 + 5, level);
    }
    // The two tall reconstructed fragments retain their broad ledged courses and scarred edges.
    if (level > 0 && (i === 1 || i === 2)) {
      for (const [cutY, cutH, extent] of [
        [y + 2.18, 0.17, 0.825],
        [y + 4.76, 0.21, 0.895],
        [y + 5.24, 0.14, 0.822],
      ]) {
        fbox(
          out,
          'carved',
          wall,
          0.12,
          w - 0.09,
          cutY,
          Math.min(h - 0.55, cutY + cutH),
          0.713,
          extent,
          mix(pale, rusty, 0.47),
          { bottom: true },
        );
      }
      const part = level === 1 ? 3 : 9;
      for (let j = 0; j < part; j++) {
        const q = rng(i * 17 + j);
        const y0 = h - 2.7 + (2.23 * j) / part,
          w0 = 0.18 + q * 0.2;
        const side = j % 2 === 0 ? 0.02 : w - w0 - 0.017;
        fbox(
          out,
          'rough',
          wall,
          side,
          side + w0,
          y0,
          y0 + 0.17 + q * 0.15,
          -0.63,
          0.76 + q * 0.13,
          mix(shade, red, 0.58),
        );
      }
    }
  }
  // Only the side returns and detached fragments remain over the open north entrance.
  roughRun(
    out,
    [west[0], west[1] + 0.62],
    [-8.27, west[1] + 0.08],
    [-0.88, -0.74],
    [4.42, 3.31],
    0.83,
    16,
    level,
  );
  roughRun(
    out,
    [10.51, east[1] + 0.33],
    [11.11, east[1] + 0.89],
    [-1.71, -1.76],
    [3.07, 3.59],
    0.94,
    27,
    level,
  );
}

function wallReach(out, line, base, top, level, side) {
  const n = level === 0 ? 4 : top.length - 1;
  for (let i = 0; i < n; i++) {
    const t0 = i / n,
      t1 = (i + 1) / n,
      a = uv(line[0], line[1], t0),
      b = uv(line[0], line[1], t1);
    const h0 = top[Math.round(t0 * (top.length - 1))],
      h1 = top[Math.round(t1 * (top.length - 1))];
    const y0 = lerp(base[0], base[1], t0),
      y1 = lerp(base[0], base[1], t1);
    roughRun(out, a, b, [y0, y1], [h0, h1], 1.03, i * 5 + side, level);
    if (i === 0 || i === n - 1 || (level === 0 && i === 2)) continue;
    const f = F(a, b),
      w = Math.min(0.89, f.length * 0.27),
      u = f.length * 0.47;
    const crown = 0.59 + rng(i + side) * 1.02;
    fbox(
      out,
      'rough',
      f,
      u - w * 0.51,
      u + w * 0.51,
      Math.min(y0, y1),
      lerp(h0, h1, 0.53) + crown,
      -0.59,
      0.7,
      mix(red, shade, 0.35),
    );
    if (level > 1) {
      fbox(
        out,
        'cut',
        f,
        u - w * 0.52,
        u + w * 0.52,
        lerp(h0, h1, 0.54) + crown - 0.21,
        lerp(h0, h1, 0.54) + crown,
        -0.59,
        0.725,
        mix(dust, shade, 0.44),
      );
    }
  }
}

function scroll(out, f, center, y, d, r, side, color) {
  const n = 21,
    point = (i) => {
      const t = i / n,
        q = 0.89 + 3.7 * t;
      const k = r * (1 - t * 0.76);
      return [center + side * Math.cos(q) * k, y + Math.sin(q) * k * 0.74];
    };
  for (let i = 1; i <= n; i++) {
    const [a, b] = point(i - 1),
      [c, e] = point(i);
    const width = 0.026;
    const shape = [
      [a, b - width],
      [c, e - width],
      [c, e + width],
      [a, b + width],
    ];
    panel(out, 'carved', f, c > a ? shape : shape.toReversed(), d, color);
  }
}

function eastPortal(out, f, level) {
  const x = f.length * 0.5,
    ground = -1.37,
    clearTop = 2.47,
    top = 4.48,
    d = 0.53;
  const half = forms.eastPortal.width * 0.5;
  fbox(out, 'rough', f, 0, x - half, ground, top, -d, d, rusty);
  fbox(out, 'rough', f, x + half, f.length, ground, top, -d, d, mix(red, shade, 0.23));
  fbox(out, 'rough', f, x - half, x + half, clearTop, top, -d, d, rusty, { bottom: true });
  for (const sign of [-1, 1]) {
    const m = x + sign * (half + 0.35);
    fbox(out, 'cut', f, m - 0.39, m + 0.39, ground + 0.22, -0.48, d - 0.06, d + 0.39, sillColor());
    if (level > 0) column(out, f, m, -0.56, 2.84, d + 0.17, level, 0.85);
  }
  fbox(
    out,
    'carved',
    f,
    x - half - 0.63,
    x + half + 0.63,
    clearTop,
    clearTop + 0.2,
    d - 0.045,
    d + 0.28,
    dust,
    { bottom: true },
  );
  fbox(
    out,
    'carved',
    f,
    x - half - 0.75,
    x + half + 0.75,
    clearTop + 0.19,
    clearTop + 0.3,
    d - 0.03,
    d + 0.34,
    pale,
  );
  const shell = [
    [-1.85, 2.78],
    [-1.39, 2.91],
    [-1.12, 3.24],
    [-0.72, 3.41],
    [-0.45, 3.58],
    [0, 3.67],
    [0.5, 3.58],
    [0.79, 3.43],
    [1.15, 3.31],
    [1.44, 2.97],
    [1.81, 2.78],
  ].map(([u, y]) => [x + u, y]);

  // The carved frontispiece is in relief on the masonry over the open rectangular portal.
  for (let i = 1; i < shell.length; i++) {
    const [a, y] = shell[i - 1],
      [b, z] = shell[i];
    panel(
      out,
      'carved',
      f,
      [
        [a, 2.77],
        [b, 2.77],
        [b, z],
        [a, y],
      ],
      d + 0.057,
      mix(shade, rusty, 0.43 + 0.23 * rng(i)),
    );
  }
  if (level > 1) {
    const crest = [
      [x - 0.31, 3.11],
      [x, 2.96],
      [x + 0.31, 3.11],
      [x + 0.29, 3.42],
      [x, 3.52],
      [x - 0.29, 3.42],
    ];
    panel(out, 'carved', f, crest, d + 0.084, mix(pale, shade, 0.34));
    for (const sign of [-1, 1]) {
      scroll(out, f, x + sign * 0.67, 3.12, d + 0.083, 0.44, sign, pale);
      if (level > 2) scroll(out, f, x + sign * 1.19, 2.95, d + 0.083, 0.3, sign, dust);
    }
  }
  // The low worn steps are separate from the wall's map mask.
  for (let i = 0; i < 3; i++) {
    const over = 1.28 - i * 0.24;
    fbox(
      out,
      'cut',
      f,
      x - over,
      x + over,
      -1.42 + i * 0.14,
      -1.25 + i * 0.14,
      d - 0.08,
      d + 1.02 - i * 0.2,
      mix(dust, mortar, 0.47),
    );
  }
}
const sillColor = () => mix(shade, dust, 0.36);

function sides(out, level) {
  const [[e0, v0], [e1, v1]] = forms.east;
  const u = (v) => lerp(e0, e1, (v - v0) / (v1 - v0));
  const [a, b] = forms.eastPortal.extent;
  const portalA = [u(a), a],
    portalB = [u(b), b];
  wallReach(
    out,
    [forms.east[0], portalA],
    [-1.76, -1.28],
    [5.14, 5.09, 4.28, 4.96, 5.11, 4.58, 4.48],
    level,
    41,
  );
  eastPortal(out, F(portalB, portalA), level);
  wallReach(
    out,
    [portalB, forms.east[1]],
    [-1.38, -2.19],
    [4.48, 4.43, 4.19, 4.83, 4.73, 5.22, 4.58],
    level,
    53,
  );
  const [w0, w1, w2] = forms.west;
  wallReach(out, [w1, w0], [-0.64, -0.45], [4.89, 4.73, 4.45, 4.65, 5.14], level, 71);
  wallReach(out, [w2, w1], [-0.88, -0.72], [5.2, 4.49, 4.41, 4.65, 4.74, 4.48, 4.89], level, 81);
}

function sacristy(out, level) {
  const boundaries = forms.rearRoom;
  const heights = [4.65, 4.02, 3.61, 3.16, 5.08];
  for (let i = 1; i < boundaries.length; i++)
    roughRun(
      out,
      boundaries[i - 1],
      boundaries[i],
      [-1.76, -1.78],
      heights.slice(i - 1, i + 1),
      0.92,
      i * 8 + 8,
      level,
    );
  const [a, b] = forms.roomArch;
  const f = F(b, a),
    d = 0.52,
    m = f.length * 0.5;
  const y = -1.48,
    half = 0.96,
    spring = 0.74,
    top = 3.71;
  const path = roundArch(half, [4, 6, 10, 13][level]).map(([x, y]) => [m + x, y + spring]);
  fbox(out, 'rough', f, 0, m - half, y, top, -d, d, rusty);
  fbox(out, 'rough', f, m + half, f.length, y, top + 0.27, -d, d, mix(red, shade, 0.32));
  for (let i = 1; i < path.length; i++) {
    const [a, h] = path[i - 1],
      [b, j] = path[i];
    segment(out, f, a, b, h, j, top, top, d * 2, rusty);
    quad4(out, 'cut', f.P(b, j, d), f.P(a, h, d), f.P(a, h, -d), f.P(b, j, -d), shade);
  }
  if (level > 0) {
    const rim = roundArch(half + 0.27, path.length - 1).map(([x, y]) => [m + x, y + spring]);
    for (let i = 1; i < path.length; i++)
      panel(
        out,
        'carved',
        f,
        [path[i - 1], path[i], rim[i], rim[i - 1]],
        d + 0.105,
        mix(pale, rusty, 0.42 + 0.26 * rng(i)),
      );
    for (const s of [-1, 1]) {
      const x = m + s * (half + 0.34);
      fbox(
        out,
        'carved',
        f,
        x - 0.3,
        x + 0.3,
        y + 0.05,
        spring + 0.13,
        d - 0.02,
        d + 0.176,
        mix(red, dust, 0.32),
      );
      fbox(
        out,
        'carved',
        f,
        x - 0.41,
        x + 0.41,
        spring - 0.1,
        spring + 0.19,
        d - 0.02,
        d + 0.238,
        rusty,
      );
    }
    const n = level === 1 ? 4 : 8;
    for (let i = 0; i < n; i++) {
      const x = m + (0.13 + (i / n) * 4.22) - 2.17,
        h = (1 - Math.abs(x - m) / 2.18) * 0.58;
      fbox(
        out,
        'carved',
        f,
        x,
        x + 4.19 / n,
        2.18 + h,
        2.27 + h,
        d + 0.01,
        d + 0.141,
        mix(red, dust, 0.37),
      );
    }
  }
}

function stoneFloor(out, level) {
  if (level === 0) return;
  // Keep the paving just above the reviewed terrain over the full interior.
  const { origin, spacing, values } = floorGround;
  const grade = (u, v) => {
    const x = (u - origin[0]) / spacing,
      z = (v - origin[1]) / spacing;
    const i = Math.floor(x),
      j = Math.floor(z);
    return lerp(
      lerp(values[j][i], values[j][i + 1], x - i),
      lerp(values[j + 1][i], values[j + 1][i + 1], x - i),
      z - j,
    );
  };
  const rows = [-35, -30, -20, -10, 0, 10, 20, 27];
  const width = level === 1 ? 11 : level === 2 ? 16 : 22;
  for (let j = 1; j < rows.length; j++) {
    const a = rows[j - 1],
      b = rows[j];
    const run = Math.ceil((b - a) / (level === 1 ? 2 : level === 2 ? 1.16 : 0.76));
    const p = (i, k) => {
      const u = lerp(-10.96, 10.98, i / width),
        v = lerp(a, b, k / run);
      return P(u, grade(u, v) + 0.1, v);
    };
    for (let k = 0; k < run; k++)
      for (let i = 0; i < width; i++) {
        const f = (k % 2) * 0.34;
        const l = i === 0 ? 0 : i + f + 0.005,
          r = i === width - 1 ? width : i + 1 + f - 0.005;
        const C = p(l, k + 0.005),
          D = p(r, k + 0.005),
          E = p(r, k + 0.995),
          G = p(l, k + 0.995);
        const q = rng(j * 14 + k * 11 + i * 3);
        const color = mix(q > 0.93 ? rusty : mortar, dust, 0.37 + 0.48 * q);
        tri(out, 'paving', C, E, D, color);
        tri(out, 'paving', C, G, E, color);
      }
  }
}

function build(out, level) {
  const mesh = withFootprintCaps(out);
  brokenPiers(mesh, level);
  sides(mesh, level);
  sacristy(mesh, level);
  stoneFloor(mesh, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
