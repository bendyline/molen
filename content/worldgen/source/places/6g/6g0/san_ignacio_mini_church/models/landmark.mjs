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
const { origin: floorOrigin, spacing: floorSpacing, values: floorSamples } = floorGround;

function floorElevation(u, v) {
  const x = (u - floorOrigin[0]) / floorSpacing;
  const z = (v - floorOrigin[1]) / floorSpacing;
  const i = Math.floor(x);
  const j = Math.floor(z);
  return (
    lerp(
      lerp(floorSamples[j][i], floorSamples[j][i + 1], x - i),
      lerp(floorSamples[j + 1][i], floorSamples[j + 1][i + 1], x - i),
      z - j,
    ) +
    0.079 +
    interiorPavingAllowance(v)
  );
}

// The native rendered terrain rises slightly above the source elevation surface in parts of
// the nave. Taper the minimum additional thickness between the portal thresholds.
const pavingAllowances = [
  [-35, 0],
  [-34.24, 0],
  [-32.6, 0.058],
  [-31, 0.076],
  [-28, 0.121],
  [-24, 0.078],
  [-20, 0.121],
  [-16, 0.081],
  [-13, 0.029],
  [-5.5, 0.021],
  [-4.6, 0],
  [-1.4, 0],
  [4.5, 0.014],
  [10, 0.016],
  [13, 0.031],
  [16, 0.037],
  [19, 0],
  [27, 0],
];

function interiorPavingAllowance(v) {
  if (v < pavingAllowances[0][0] || v >= pavingAllowances.at(-1)[0]) return 0;
  const upper = pavingAllowances.findIndex(([start]) => start > v);
  const [a, lo] = pavingAllowances[upper - 1];
  const [b, hi] = pavingAllowances[upper];
  return lerp(lo, hi, (v - a) / (b - a));
}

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
          mix(noise > 0.91 ? green : mortar, noise > 0.82 ? pale : red, 0.25 + noise * 0.34),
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
    const tall = i === 1 || i === 2;
    const bodyRim = tall ? h - 1.95 : h - 0.46;
    segment(out, wall, 0, w, y, y, bodyRim, bodyRim, extent, mix(red, rusty, 0.21), true, true);
    if (tall) {
      // Two stepped breaks replace the rectangular upper silhouette of the paired remnants.
      const ledges =
        i === 1
          ? [
              [0.045, 0.96, 1.36, 1.0],
              [0.145, 0.89, 0.82, 0.43],
              [0.32, 0.77, 0.24, 0.47],
            ]
          : [
              [0.05, 0.94, 1.06, 1.37],
              [0.11, 0.83, 0.57, 0.83],
              [0.2, 0.73, 0.12, 0.35],
            ];
      let bottom = bodyRim;
      for (const [a0, b0, h0, h1] of ledges) {
        segment(
          out,
          wall,
          w * a0,
          w * b0,
          bottom - 0.19,
          bottom - 0.19,
          h - h0,
          h - h1,
          extent * 0.94,
          mix(red, shade, 0.31 + h0 * 0.08),
          true,
          true,
        );
        bottom = h - Math.max(h0, h1) + 0.035;
      }
    } else {
      segment(
        out,
        wall,
        0.09,
        w - 0.14,
        bodyRim - 0.1,
        bodyRim - 0.1,
        h - 0.17,
        h - 0.36,
        extent,
        mix(red, shade, 0.24),
        true,
        true,
      );
    }
    const crown = tall ? [w * 0.39, w * 0.61] : [0.03, w * 0.2, w * 0.71, w * 0.94];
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
      const columnHeight = Math.min(tall ? 4.26 : 3.27, h - y - 1.14);
      const members = tall ? [w * 0.33, w * 0.7] : [m];
      for (const center of members) {
        column(out, wall, center, y + 0.36, columnHeight, extent * 0.55, level, tall ? 0.82 : 0.91);
        if (tall && level > 1) {
          fbox(
            out,
            'carved',
            wall,
            center - 0.38,
            center + 0.38,
            y + 0.33,
            y + 0.63,
            extent * 0.42,
            extent * 0.86,
            rusty,
          );
          fbox(
            out,
            'carved',
            wall,
            center - 0.41,
            center + 0.41,
            y + columnHeight + 0.26,
            y + columnHeight + 0.37,
            extent * 0.45,
            extent * 0.85,
            mix(pale, rusty, 0.34),
          );
        }
      }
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
      stones(
        out,
        wall,
        w,
        y + 0.71,
        tall ? bodyRim - 0.1 : h - 0.41,
        extent * 0.5,
        i * 7 + 5,
        level,
      );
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
      const part = level === 1 ? 3 : 7;
      for (let j = 0; j < part; j++) {
        const q = rng(i * 17 + j);
        const y0 = h - 2.68 + (1.89 * j) / part,
          w0 = 0.18 + q * 0.2;
        const upper = y0 > bodyRim + 0.26;
        const edgeInset = upper ? (y0 < h - 1.2 ? 0.3 : 0.51) : 0.09;
        const side = j % 2 === 0 ? edgeInset : w - w0 - edgeInset;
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
    threshold = -0.43,
    clearTop = threshold + 3.8,
    plaqueBase = threshold + 4.33,
    top = threshold + 6.32,
    d = 0.53,
    back = d - 1.87;
  const half = forms.eastPortal.width * 0.5;
  fbox(out, 'rough', f, 0, x - half, ground, top, back, d, rusty);
  fbox(out, 'rough', f, x + half, f.length, ground, top, back, d, mix(red, shade, 0.23));
  fbox(out, 'rough', f, x - half, x + half, clearTop, top, back, d, rusty, { bottom: true });
  const beam = mix(shade, red, 0.28);
  fbox(
    out,
    'cut',
    f,
    x - half - 0.08,
    x + half + 0.08,
    clearTop,
    clearTop + 0.21,
    back - 0.025,
    d + 0.125,
    beam,
    { bottom: true },
  );
  for (const sign of [-1, 1]) {
    const m = x + sign * (half + 0.54);
    fbox(
      out,
      'cut',
      f,
      m - 0.42,
      m + 0.42,
      ground + 0.41,
      threshold + 0.39,
      d - 0.05,
      d + 0.43,
      sillColor(),
    );
    if (level > 0) {
      column(out, f, m - 0.2, threshold + 0.35, 3.13, d + 0.21, level, 0.63);
      column(out, f, m + 0.2, threshold + 0.35, 3.13, d + 0.21, level, 0.63);
      fbox(
        out,
        'carved',
        f,
        m - 0.47,
        m + 0.47,
        clearTop - 0.44,
        clearTop - 0.3,
        d - 0.012,
        d + 0.45,
        mix(shade, dust, 0.36),
      );
    }
  }
  fbox(
    out,
    'carved',
    f,
    x - half - 0.63,
    x + half + 0.63,
    clearTop + 0.25,
    clearTop + 0.46,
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
    clearTop + 0.43,
    clearTop + 0.54,
    d - 0.03,
    d + 0.34,
    pale,
  );
  const shell = [
    [-1.7, 0.3],
    [-1.44, 0.53],
    [-1.23, 0.96],
    [-0.83, 1.23],
    [-0.53, 1.4],
    [0, 1.53],
    [0.49, 1.38],
    [0.86, 1.25],
    [1.17, 1.01],
    [1.44, 0.56],
    [1.7, 0.3],
  ].map(([u, y]) => [x + u, plaqueBase + y]);

  // The carved frontispiece is in relief on the masonry over the open rectangular portal.
  for (let i = 1; i < shell.length; i++) {
    const [a, y] = shell[i - 1],
      [b, z] = shell[i];
    panel(
      out,
      'carved',
      f,
      [
        [a, plaqueBase],
        [b, plaqueBase],
        [b, z],
        [a, y],
      ],
      d + 0.108,
      mix(shade, rusty, 0.32 + 0.25 * rng(i)),
    );
  }
  if (level > 1) {
    const medal = (radius, height) =>
      Array.from({ length: 16 }, (_, i) => {
        const angle = (i * Math.PI) / 8;
        return [x + radius * Math.cos(angle), plaqueBase + 1.11 + height * Math.sin(angle)];
      });
    panel(out, 'carved', f, medal(0.21, 0.27), d + 0.151, mix(pale, shade, 0.52));
    panel(out, 'carved', f, medal(0.155, 0.21), d + 0.159, mix(shade, rusty, 0.22));
    for (const sign of [-1, 1]) {
      scroll(
        out,
        f,
        x + sign * 0.66,
        plaqueBase + 0.55,
        d + 0.141,
        0.49,
        sign,
        mix(pale, shade, 0.47),
      );
      if (level > 2)
        scroll(
          out,
          f,
          x + sign * 1.16,
          plaqueBase + 0.31,
          d + 0.142,
          0.29,
          sign,
          mix(dust, shade, 0.37),
        );
      const contours = shell.filter(([position]) => sign * (position - x) >= 0);
      for (let i = 1; i < contours.length; i++) {
        const [[a, b], [c, e]] = contours.slice(i - 1, i + 1);
        panel(
          out,
          'carved',
          f,
          [
            [a, b - 0.085],
            [c, e - 0.085],
            [c, e - 0.02],
            [a, b - 0.02],
          ],
          d + 0.146,
          shade,
        );
      }
    }
  }
  // The two exposed outer treads and sill use coarse grade estimates from the open terrain.
  // Each tread is solid through grade and mates with the nave paving through the deep jambs.
  for (const [halfWidth, rise, extent] of [
    [2.13, -0.67, 2.59],
    [1.97, -0.55, 1.91],
    [1.157, threshold, 1.28],
  ]) {
    fbox(
      out,
      'cut',
      f,
      x - halfWidth,
      x + halfWidth,
      -0.97,
      rise,
      back - 0.035,
      extent,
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
    [5.14, 5.09, 4.78, 5.08, 5.43, 5.66, 5.89],
    level,
    41,
  );
  eastPortal(out, F(portalB, portalA), level);
  wallReach(
    out,
    [portalB, forms.east[1]],
    [-1.38, -2.19],
    [5.89, 5.64, 5.38, 5.19, 4.86, 5.22, 4.58],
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
    const profile = [
      [m - 2.22, 2.19, m - 0.53, 2.98],
      [m + 0.54, 2.96, m + 2.19, 2.18],
    ];
    for (const [u0, y0, u1, y1] of profile) {
      panel(
        out,
        'carved',
        f,
        [
          [u0, y0 - 0.12],
          [u1, y1 - 0.12],
          [u1, y1],
          [u0, y0],
        ],
        d + 0.18,
        rusty,
      );
      panel(
        out,
        'carved',
        f,
        [
          [u0, y0],
          [u1, y1],
          [u1, y1 + 0.055],
          [u0, y0 + 0.055],
        ],
        d + 0.203,
        pale,
      );
    }
    if (level > 1) {
      for (const sign of [-1, 1]) {
        const x = m + sign * 1.3;
        column(out, f, x, -0.69, 1.38, d + 0.189, level, 0.63);
        fbox(out, 'carved', f, x - 0.4, x + 0.4, -0.81, -0.51, d + 0.11, d + 0.39, rusty);
        for (const [lo, hi, extension] of [
          [0.91, 1.13, 0.29],
          [1.18, 1.35, 0.32],
          [1.46, 1.59, 0.35],
        ]) {
          fbox(
            out,
            'carved',
            f,
            x - 0.43,
            x + 0.43,
            lo,
            hi,
            d + 0.095,
            d + extension,
            mix(red, dust, 0.41),
          );
        }
        scroll(out, f, m + sign * 0.96, 2.07, d + 0.126, 0.31, -sign, mix(pale, rusty, 0.33));
      }
    }
    fbox(
      out,
      'paving',
      f,
      m - 0.947,
      m + 0.947,
      -0.98,
      -0.64,
      -d - 0.13,
      d + 0.21,
      mix(rusty, dust, 0.55),
    );
    const startV = 26.94;
    const left = -2.38;
    const right = -0.39;
    quad4(
      out,
      'paving',
      P(left, floorElevation(left, startV) + 0.006, startV),
      f.P(m + 0.947, -0.64, d + 0.207),
      f.P(m - 0.947, -0.64, d + 0.207),
      P(right, floorElevation(right, startV) + 0.006, startV),
      mix(rusty, dust, 0.54),
    );
    const runs = [
      [b, uv(b, a, (m - half - 0.24) / f.length)],
      [uv(b, a, (m + half + 0.24) / f.length), a],
    ];
    for (const [i, [start, end]] of runs.entries()) {
      const flank = F(start, end);
      stones(out, flank, flank.length, -1.29, 3.64, d, 19 + i * 11, level);
    }
  }
}

function stoneFloor(out, level) {
  // Keep the paving just above the reviewed terrain over the full interior.
  const rows = [-35, -30, -20, -10, 0, 10, 20, 27];
  if (level === 0) {
    // Retain the same extent and representative levels with a few continuous strips.
    const widths = [-10.96, -5, 0, 5, 10.98];
    const point = (u, v) => P(u, floorElevation(u, v), v);
    for (let j = 1; j < rows.length; j++) {
      const a = rows[j - 1];
      const b = rows[j];
      for (let i = 1; i < widths.length; i++) {
        const lo = widths[i - 1];
        const hi = widths[i];
        quad4(out, 'paving', point(lo, a), point(lo, b), point(hi, b), point(hi, a), mortar);
      }
    }
    return;
  }
  const width = level === 1 ? 11 : level === 2 ? 16 : 22;
  for (let j = 1; j < rows.length; j++) {
    const a = rows[j - 1],
      b = rows[j];
    const run = Math.ceil((b - a) / (level === 1 ? 2 : level === 2 ? 1.16 : 0.76));
    const p = (i, k, inset = 0) => {
      const u = lerp(-10.96, 10.98, i / width),
        v = lerp(a, b, k / run);
      return P(u, floorElevation(u, v) - inset, v);
    };
    for (let k = 0; k < run; k++)
      for (let i = 0; i < width; i++) {
        const shifted = (junc, row, gap) => {
          if (junc === 0 || junc === width) return junc;
          const shift = (row % 2) * 0.26 + (rng((k + j * 37) * 71 + junc * 17 + row) - 0.5) * 0.29;
          return junc + shift + gap;
        };
        const C = p(shifted(i, k, 0.004), k + 0.003),
          D = p(shifted(i + 1, k, -0.004), k + 0.003),
          E = p(shifted(i + 1, k + 1, -0.004), k + 0.997),
          G = p(shifted(i, k + 1, 0.004), k + 0.997);
        const q = rng(j * 14 + k * 11 + i * 3);
        const uMid = lerp(-10.96, 10.98, (i + 0.5) / width);
        const lane = uMid > -6.1 && uMid < -3.9;
        const sand = lane ? mix(dust, pale, 0.24) : mix(dust, rusty, 0.4);
        const color = mix(q > 0.87 ? rusty : mortar, sand, 0.39 + 0.42 * q);
        tri(out, 'paving', C, E, D, color);
        tri(out, 'paving', C, G, E, color);
        const backLeft = p(shifted(i, k, 0), k, 0.011);
        const backRight = p(shifted(i + 1, k, 0), k, 0.011);
        const farLeft = p(shifted(i, k + 1, 0), k + 1, 0.011);
        const farRight = p(shifted(i + 1, k + 1, 0), k + 1, 0.011);
        tri(out, 'paving', backLeft, farRight, backRight, mortar);
        tri(out, 'paving', backLeft, farLeft, farRight, mortar);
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
