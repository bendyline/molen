import {
  facade,
  fbox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import plan from '../ghum-plan.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  roof: { slot: 'roof', graph: 'metal_corrugated', roughness: 0.91 },
  timber: { slot: 'wall', graph: 'wood_board_batten', roughness: 0.92 },
  brick: { slot: 'wall', graph: 'brick_flemish', roughness: 0.95 },
  stone: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.95 },
  plaster: { slot: 'trim', graph: 'plaster_lime', roughness: 0.95 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.85 },
  glass: { slot: 'window', localRef: 'ghum-window-and-sign-detail', roughness: 0.57 },
};
const green = rgb('477c71'),
  grayGreen = rgb('668682'),
  white = rgb('e4dcc5'),
  cream = rgb('d4c5a8');
const gray = rgb('918577'),
  post = rgb('635346'),
  dark = rgb('273f36'),
  slate = rgb('4e5d5b');
const brick = rgb('ac473d'),
  red = rgb('ae4a45'),
  redDark = rgb('81423b'),
  gold = rgb('c2a04c');
const oldYellow = rgb('d9ac3f'),
  floorStone = rgb('89847a'),
  text = rgb('35352c');
const {
  frame: { origin, along, across },
  platformRim,
  rimGrade,
} = plan;
const mix = (a, b, t) => a + (b - a) * t;
const tint = (c, s) => c.map((v) => v * s);
const change = (i, j = 1) => ((51 * i + 83 * j + Math.abs(i % 23) * 37 + 57) % 157) / 157;
const G = (u, z) => origin.map((v, i) => v + along[i] * u + across[i] * z);
const P = (u, z, y) => {
  const [x, w] = G(u, z);
  return [x, y, w];
};
const line = (u, z, dx, dz) =>
  facade(
    G(u, z),
    along.map((v, i) => v * dx + across[i] * dz),
  );
const F = line(0, 0, 1, 0);
const box = (out, slot, x, X, z, Z, y, h, c, bottom = false) =>
  fbox(out, slot, F, x, X, y, h, z, Z, c, { bottom });
const platform = (u) => 1.169 - 0.033 * u;

function laid(out, slot, a, b, c, d, color) {
  tri(out, slot, a, c, b, color);
  tri(out, slot, a, d, c, color);
}
function stroke(out, slot, F, a, b, w, d, c) {
  const x = b[0] - a[0],
    y = b[1] - a[1],
    l = Math.hypot(x, y);
  if (l < 1e-7) return;
  const u = (-y * w) / (2 * l),
    v = (x * w) / (2 * l);
  quad4(
    out,
    slot,
    F.P(a[0] + u, a[1] + v, d),
    F.P(a[0] - u, a[1] - v, d),
    F.P(b[0] - u, b[1] - v, d),
    F.P(b[0] + u, b[1] + v, d),
    c,
  );
}
function strokes(out, slot, F, path, w, d, c) {
  for (let i = 1; i < path.length; i++) stroke(out, slot, F, path[i - 1], path[i], w, d, c);
}
function panel(out, slot, F, l, r, y, Y, d, c) {
  quad4(out, slot, F.P(l, y, d), F.P(r, y, d), F.P(r, Y, d), F.P(l, Y, d), c);
}
function platformSlab(out, detail) {
  const clip = platformRim;
  const points = clip.map(([u, z]) => P(u, z, platform(u)));
  const triangles = [
    [0, 1, 5],
    [1, 2, 5],
    [2, 3, 4],
    [2, 4, 5],
    [0, 5, 6],
  ];
  for (const [i, [a, b, c]] of triangles.entries())
    tri(out, 'stone', points[a], points[b], points[c], tint(floorStone, 0.93 + 0.11 * change(i)));
  for (const [i, [u, z]] of clip.entries()) {
    const j = (i + 1) % clip.length,
      [v, w] = clip[j];
    const a = points[i],
      b = points[j];
    const ya = Math.min(rimGrade[i] - 0.29, platform(u) - 0.32),
      yb = Math.min(rimGrade[j] - 0.29, platform(v) - 0.32);
    quad4(out, 'stone', P(u, z, ya), P(v, w, yb), b, a, tint(gray, 0.89 + 0.19 * change(i)));
    if (detail === 0) continue;
    const len = Math.hypot(v - u, w - z);
    const n = detail === 1 ? Math.ceil(len / 3.1) : Math.ceil(len / 1.22);
    for (let k = 0; k < n; k++) {
      const t = k / n,
        T = (k + 1) / n;
      const m = mix(u, v, t),
        a = mix(z, w, t),
        p = mix(u, v, T),
        b = mix(z, w, T);
      const y = platform(m),
        Y = platform(p);
      quad4(
        out,
        'stone',
        P(m, a, y - 0.19),
        P(p, b, Y - 0.19),
        P(p, b, Y + 0.012),
        P(m, a, y + 0.012),
        tint(cream, 0.78 + 0.15 * change(i, k)),
      );
    }
  }
}

function column(out, u, z, base, head, detail, accent = false) {
  if (detail > 0)
    box(
      out,
      'stone',
      u - 0.22,
      u + 0.22,
      z - 0.23,
      z + 0.23,
      base - 0.048,
      base + 0.19,
      tint(dark, 0.94),
    );
  box(
    out,
    accent ? 'plaster' : 'steel',
    u - 0.119,
    u + 0.119,
    z - 0.119,
    z + 0.119,
    base + 0.18,
    base + 1.45,
    accent ? oldYellow : post,
  );
  box(out, 'steel', u - 0.091, u + 0.091, z - 0.091, z + 0.091, base + 1.43, head, post);
  if (detail < 2) return;
  box(
    out,
    'steel',
    u - 0.17,
    u + 0.17,
    z - 0.18,
    z + 0.18,
    head - 0.2,
    head - 0.12,
    tint(post, 0.89),
  );
  const F = line(u, z - 0.096, -1, 0);
  const W = detail === 3 ? 0.065 : 0.081;
  for (const s of [-1, 1]) {
    const a = [0, head - 0.84],
      b = [s * 0.43, head - 0.15];
    stroke(out, 'steel', F, a, b, W, 0.009, tint(post, 0.98));
    const Fr = line(u - 0.093, z, 0, 1);
    stroke(out, 'steel', Fr, a, b, W, 0.009, tint(post, 0.96));
  }
}
const fronts = {
  G: [
    [
      [0.92, 0.81],
      [0.73, 1],
      [0.2, 1],
      [0, 0.79],
      [0, 0.21],
      [0.19, 0],
      [0.92, 0],
      [0.92, 0.46],
      [0.53, 0.46],
    ],
  ],
  H: [
    [
      [0, 0],
      [0, 1],
    ],
    [
      [0.92, 0],
      [0.92, 1],
    ],
    [
      [0, 0.5],
      [0.92, 0.5],
    ],
  ],
  U: [
    [
      [0, 1],
      [0, 0.2],
      [0.19, 0],
      [0.72, 0],
      [0.92, 0.2],
      [0.92, 1],
    ],
  ],
  M: [
    [
      [0, 0],
      [0, 1],
      [0.45, 0.45],
      [0.92, 1],
      [0.92, 0],
    ],
  ],
  B: [
    [
      [0, 0],
      [0, 1],
      [0.67, 1],
      [0.87, 0.86],
      [0.87, 0.64],
      [0.64, 0.51],
      [0, 0.51],
    ],
    [
      [0.62, 0.51],
      [0.91, 0.39],
      [0.91, 0.19],
      [0.66, 0],
      [0, 0],
    ],
  ],
  I: [
    [
      [0.09, 1],
      [0.73, 1],
    ],
    [
      [0.41, 1],
      [0.41, 0],
    ],
    [
      [0.09, 0],
      [0.73, 0],
    ],
  ],
  L: [
    [
      [0, 1],
      [0, 0],
      [0.88, 0],
    ],
  ],
  T: [
    [
      [0, 1],
      [0.92, 1],
    ],
    [
      [0.46, 1],
      [0.46, 0],
    ],
  ],
  1: [
    [
      [0.15, 0.76],
      [0.43, 1],
      [0.43, 0],
    ],
    [
      [0.14, 0],
      [0.73, 0],
    ],
  ],
  8: [
    [
      [0.22, 0.52],
      [0.03, 0.68],
      [0.03, 0.84],
      [0.18, 1],
      [0.69, 1],
      [0.83, 0.84],
      [0.83, 0.65],
      [0.64, 0.52],
      [0.22, 0.52],
      [0, 0.36],
      [0, 0.18],
      [0.18, 0],
      [0.69, 0],
      [0.87, 0.16],
      [0.87, 0.36],
      [0.64, 0.52],
    ],
  ],
  9: [
    [
      [0.82, 0.5],
      [0.18, 0.5],
      [0.02, 0.65],
      [0.02, 0.84],
      [0.17, 1],
      [0.66, 1],
      [0.82, 0.86],
      [0.82, 0.25],
      [0.61, 0],
      [0.17, 0],
    ],
  ],
  7: [
    [
      [0, 1],
      [0.86, 1],
      [0.33, 0],
    ],
  ],
  4: [
    [
      [0.1, 1],
      [0.1, 0.49],
      [0.88, 0.49],
    ],
    [
      [0.7, 1],
      [0.7, 0],
    ],
  ],
  0: [
    [
      [0.2, 0],
      [0.03, 0.21],
      [0.03, 0.79],
      [0.2, 1],
      [0.69, 1],
      [0.88, 0.79],
      [0.88, 0.21],
      [0.69, 0],
      [0.2, 0],
    ],
  ],
};
function label(out, F, value, u, y, width, height, depth, color) {
  const start = u - value.length * width * 0.5;
  for (const [i, c] of [...value].entries()) {
    const glyph = fronts[c];
    if (!glyph) continue;
    for (const trace of glyph)
      strokes(
        out,
        'glass',
        F,
        trace.map(([a, b]) => [start + (i + a * 0.88) * width, y + b * height]),
        width * 0.12,
        depth,
        color,
      );
  }
}
const canopyNorth = (u) => -5.17 - Math.min(u, 21.0) * 0.254;
const canopySouth = -0.35,
  spring = 3.88;
function canopyPoint(u, t) {
  const north = canopyNorth(u),
    center = platform(u);
  return P(u, mix(north, canopySouth, t), center + spring + 0.85 * (1 - (2 * t - 1) * (2 * t - 1)));
}
function westCanopy(out, detail) {
  const a = 0.53,
    b = 29.1,
    n = detail === 0 ? 3 : detail === 1 ? 6 : detail === 3 ? 14 : 10;
  const stations = [a, 10.1, 20.12, b];
  for (let j = 0; j + 1 < stations.length; j++) {
    const u = stations[j],
      v = stations[j + 1];
    for (let i = 0; i < n; i++) {
      const t = i / n,
        T = (i + 1) / n;
      const p = canopyPoint(u, t),
        q = canopyPoint(v, t),
        r = canopyPoint(v, T),
        s = canopyPoint(u, T);
      laid(out, 'roof', p, q, r, s, tint(green, 0.93 + 0.18 * change(i, j)));
      if (detail > 0) {
        const drop = (p) => [p[0], p[1] - 0.12, p[2]];
        quad4(out, 'steel', drop(p), drop(q), drop(r), drop(s), tint(post, 0.89));
      }
    }
  }
  const entrance = line(a, (canopyNorth(a) + canopySouth) * 0.5, 0, 1);
  const half = (canopySouth - canopyNorth(a)) * 0.5,
    p = platform(a);
  const profile = (u) => p + spring + 0.85 * (1 - (u / half) * (u / half));
  for (let i = 0; i < n; i++) {
    const a = mix(-half, half, i / n),
      b = mix(-half, half, (i + 1) / n);
    quad4(
      out,
      'plaster',
      entrance.P(a, profile(a) - 0.59, 0.022),
      entrance.P(b, profile(b) - 0.59, 0.022),
      entrance.P(b, profile(b) - 0.07, 0.022),
      entrance.P(a, profile(a) - 0.07, 0.022),
      tint(cream, 0.94 + 0.15 * change(i)),
    );
  }
  if (detail > 0) {
    fbox(out, 'plaster', entrance, -0.62, 0.62, p + 4.12, p + 4.72, 0.016, 0.081, oldYellow);
    label(out, entrance, 'GHUM', 0, p + 4.27, 0.197, 0.224, 0.091, text);
    if (detail > 1) {
      label(out, entrance, 'GHUM', -1.53, p + 4.0, 0.157, 0.202, 0.031, text);
      label(out, entrance, 'BUILT 1891', 1.46, p + 4.07, 0.151, 0.174, 0.032, text);
      if (detail === 3) label(out, entrance, '7407', 0, p + 4.14, 0.099, 0.089, 0.092, redDark);
    }
  }
  const set =
    detail === 0
      ? [1.07, 11.2, 22.98, 28.67]
      : detail === 1
        ? [1.03, 6.41, 11.91, 17.41, 22.91, 28.7]
        : [1.03, 4.71, 8.78, 12.85, 16.92, 20.99, 25.06, 28.7];
  for (const u of set)
    for (const z of [canopySouth - 0.54, canopyNorth(u) + 0.57]) {
      const low = platform(u) - 0.018,
        t = (z - canopyNorth(u)) / (canopySouth - canopyNorth(u));
      const high = low + spring + 0.85 * (1 - (2 * t - 1) * (2 * t - 1)) - 0.072;
      column(out, u, z, low, high, detail, true);
    }
  if (detail > 1) {
    const north = line(a, canopyNorth(a), b - a, canopyNorth(b) - canopyNorth(a));
    const long = Math.hypot(b - a, canopyNorth(b) - canopyNorth(a));
    fbox(
      out,
      'steel',
      north,
      0,
      long,
      platform(18) + spring - 0.143,
      platform(18) + spring + 0.017,
      -0.12,
      0.02,
      post,
    );
    for (const u of set) {
      const z = canopyNorth(u),
        t = (y) => P(u, y, platform(u) + spring - 0.28);
      quad4(
        out,
        'steel',
        t(z + 0.16),
        t(canopySouth - 0.18),
        P(u + 0.098, canopySouth - 0.18, platform(u) + spring - 0.12),
        P(u + 0.098, z + 0.16, platform(u) + spring - 0.12),
        tint(post, 0.9),
      );
    }
  }
}

function sash(out, F, u, y, w, h, detail, light = false) {
  const c = light ? white : dark;
  fbox(out, 'timber', F, u - w * 0.52, u + w * 0.52, y - 0.06, y + h + 0.07, 0.003, 0.088, post);
  panel(out, 'glass', F, u - w * 0.459, u + w * 0.459, y + 0.035, y + h - 0.028, 0.096, slate);
  const z = 0.121;
  for (const s of [-1, 1]) {
    fbox(
      out,
      'plaster',
      F,
      u + s * w * 0.469 - 0.029,
      u + s * w * 0.469 + 0.029,
      y,
      y + h,
      0.092,
      0.137,
      c,
    );
    fbox(
      out,
      'plaster',
      F,
      u - w * 0.487,
      u + w * 0.487,
      y + (s > 0 ? h - 0.043 : 0),
      y + (s > 0 ? h + 0.01 : 0.045),
      0.092,
      0.139,
      c,
    );
  }
  if (detail === 0) return;
  stroke(out, 'plaster', F, [u, y + 0.028], [u, y + h - 0.029], 0.034, z, c);
  for (let i = 1; i < (detail === 1 ? 2 : 4); i++) {
    const t = i / (detail === 1 ? 2 : 4);
    const p = y + h * t;
    stroke(out, 'plaster', F, [u - w * 0.44, p], [u + w * 0.44, p], 0.028, z, c);
  }
  if (detail < 2) return;
  const n = detail === 3 ? 4 : 2;
  const low = y + 0.049,
    top = y + h - 0.055;
  for (let i = 0; i < n; i++) {
    const a = mix(u - w * 0.446, u + w * 0.446, i / n),
      b = mix(u - w * 0.446, u + w * 0.446, (i + 1) / n);
    stroke(out, 'plaster', F, [a, low], [b, top], 0.019, z + 0.012, white);
    stroke(out, 'plaster', F, [b, low], [a, top], 0.017, z + 0.012, white);
  }
}

function gable(out, x, X, z, Z, base, rise, detail) {
  const mid = (z + Z) * 0.5;
  const u = x - 0.21,
    v = X + 0.23;
  for (const [i, [a, b]] of [
    [z - 0.21, mid],
    [mid, Z + 0.22],
  ].entries()) {
    const A = a === mid ? base + rise : base,
      B = b === mid ? base + rise : base;
    laid(
      out,
      'roof',
      P(u, a, A),
      P(v, a, A),
      P(v, b, B),
      P(u, b, B),
      tint(grayGreen, 0.98 + 0.1 * change(i)),
    );
    const strips =
      detail === 0 ? 1 : detail === 1 ? 3 : detail === 2 ? 7 : Math.ceil((v - u) / 0.78);
    if (detail === 0) continue;
    for (let j = 0; j < strips; j++) {
      const m = mix(u, v, j / strips),
        n = m + 0.034;
      laid(
        out,
        'roof',
        P(m, a, A + 0.014),
        P(n, a, A + 0.014),
        P(n, b, B + 0.016),
        P(m, b, B + 0.016),
        tint(green, 0.91 + 0.18 * change(i, j)),
      );
    }
  }
  for (const [i, u] of [x, X].entries()) {
    const F = line(u, mid, 0, i === 0 ? 1 : -1),
      w = (Z - z) * 0.5;
    tri(out, 'timber', F.P(-w, base, 0), F.P(w, base, 0), F.P(0, base + rise, 0), red);
    strokes(
      out,
      'timber',
      F,
      [
        [-w, base],
        [0, base + rise],
        [w, base],
      ],
      detail === 3 ? 0.18 : 0.13,
      0.033,
      dark,
    );
    if (detail > 1) {
      sash(out, F, 0, base + 0.19, w * 0.32, rise * 0.42, detail, true);
      strokes(
        out,
        'timber',
        F,
        [
          [-w * 0.85, base],
          [0, base + rise * 0.85],
          [w * 0.85, base],
        ],
        0.124,
        0.082,
        dark,
      );
    }
  }
  box(out, 'roof', u, v, mid - 0.068, mid + 0.063, base + rise - 0.048, base + rise + 0.072, green);
}

function canopyWing(out, a, b, z0, z1, y, Y, detail) {
  const front = Y >= y;
  const sheet = [P(a, z0, y), P(b, z0, y), P(b, z1, Y), P(a, z1, Y)];
  if (z1 < z0) sheet.reverse();
  laid(out, 'roof', ...sheet, green);
  if (detail > 0)
    quad4(out, 'steel', ...sheet.map(([x, y, z]) => [x, y - 0.06, z]), tint(post, 0.88));
  const edge = front ? z0 : z1,
    join = front ? y : Y,
    S = line(a, edge, 1, 0);
  fbox(out, 'timber', S, 0, b - a, join - 0.143, join + 0.023, -0.089, 0.065, white, {
    bottom: true,
  });
  const count =
    detail === 0 ? 0 : Math.ceil((b - a) / (detail === 1 ? 0.94 : detail === 2 ? 0.58 : 0.41));
  for (let j = 0; j < count; j++) {
    const x = ((j + 0.4) * (b - a)) / count,
      w = detail === 1 ? 0.21 : 0.11;
    tri(
      out,
      'plaster',
      S.P(x - w, join - 0.132, 0.068),
      S.P(x + w, join - 0.132, 0.068),
      S.P(x, join - 0.282, 0.068),
      white,
    );
  }
  const sets = detail === 0 ? 3 : Math.max(3, Math.round((b - a) / 4.1));
  for (let j = 0; j <= sets; j++) {
    const u = mix(a + 0.34, b - 0.34, j / sets);
    const inset = Math.sign((front ? z1 : z0) - edge) * 0.54;
    column(out, u, edge + inset, platform(u), join - 0.068, detail);
  }
}

function part(out, x, X, z, Z, y, detail, annex = false) {
  const lower = y + 3.07,
    upper = y + (annex ? 5.41 : 6.12),
    roofHeight = annex ? 1.95 : 2.47;
  box(out, 'brick', x, X, z, Z, y - 0.18, lower + 0.07, brick);
  box(out, 'timber', x, X, z, Z, lower, upper, cream);
  box(out, 'timber', x - 0.02, X + 0.024, z - 0.026, z - 0.011, lower, upper, red);
  for (const s of [-1, 1]) {
    const F = line(s < 0 ? X : x, s < 0 ? z : Z, s, 0),
      len = X - x;
    fbox(out, 'timber', F, 0, len, lower - 0.065, lower + 0.075, -0.03, 0.065, dark);
    fbox(out, 'timber', F, 0, len, upper - 0.084, upper + 0.009, -0.03, 0.039, white);
    const n = annex ? 3 : 6;
    const spacing = len / n;
    for (let j = 0; j < n; j++) {
      const u = (j + 0.5) * spacing;
      const w = Math.min(spacing * 0.53, 2.12);
      if (detail === 0) {
        panel(
          out,
          'glass',
          F,
          u - w * 0.46,
          u + w * 0.46,
          lower + 0.64,
          upper - 0.51,
          0.076,
          slate,
        );
        if (j % 2 === 0)
          panel(
            out,
            'glass',
            F,
            u - 0.51,
            u + 0.51,
            y + 0.12,
            lower - 0.54,
            0.041,
            tint(slate, 0.81),
          );
        continue;
      }
      sash(out, F, u, lower + 0.58, w, upper - lower - 1.1, detail, true);
      const door = j % 3 === 1;
      const floor = door ? y + 0.025 : y + 0.64;
      sash(out, F, u, floor, door ? w * 0.59 : w * 0.79, door ? 2.48 : 1.66, detail, !door);
      if (detail > 1) {
        const u0 = j * spacing,
          u1 = (j + 1) * spacing;
        fbox(
          out,
          'timber',
          F,
          u0 - 0.054,
          u0 + 0.054,
          lower + 0.024,
          upper - 0.08,
          -0.003,
          0.083,
          dark,
        );
        if (s < 0 || j % 3 === 0) {
          stroke(
            out,
            'timber',
            F,
            [u0 + 0.08, lower + 0.11],
            [u + spacing * 0.17, upper - 0.097],
            0.109,
            0.09,
            dark,
          );
          stroke(
            out,
            'timber',
            F,
            [u1 - 0.08, lower + 0.11],
            [u - spacing * 0.17, upper - 0.097],
            0.108,
            0.089,
            dark,
          );
        }
      }
    }
  }
  for (const [i, u] of [x, X].entries()) {
    const F = line(u, (z + Z) * 0.5, 0, i === 0 ? 1 : -1),
      w = (Z - z) * 0.5;
    fbox(out, 'timber', F, -w, w, lower, upper, 0.002, 0.035, red);
    for (const s of [-1, 1]) {
      const q = s * w * 0.44;
      if (detail === 0)
        panel(
          out,
          'glass',
          F,
          q - w * 0.29,
          q + w * 0.29,
          lower + 0.39,
          upper - 0.48,
          0.053,
          slate,
        );
      else sash(out, F, q, lower + 0.36, w * 0.58, 1.72, detail, true);
    }
    if (detail > 0) {
      fbox(
        out,
        'timber',
        F,
        -w - 0.012,
        w + 0.012,
        lower - 0.051,
        lower + 0.065,
        -0.02,
        0.063,
        dark,
      );
      strokes(
        out,
        'timber',
        F,
        [
          [-w + 0.09, lower + 0.13],
          [0, upper - 0.07],
          [w - 0.09, lower + 0.13],
        ],
        0.15,
        0.078,
        dark,
      );
    }
  }
  gable(out, x, X, z, Z, upper, roofHeight, detail);
}

function build(out, detail) {
  platformSlab(out, detail);
  westCanopy(out, detail);
  part(out, 26.7, 51.92, -14.5, -4.15, platform(39) + 0.012, detail);
  part(out, 51.92, 63.08, -14.79, -6.24, platform(54) + 0.012, detail, true);
  canopyWing(out, 28.0, 52.68, -0.41, -4.12, 2.54, 3.31, detail);
  canopyWing(out, 51.98, 63.34, -5.45, -6.27, 2.17, 2.89, detail);
  if (detail > 1) {
    const F = line(57.2, -6.188, 1, 0);
    fbox(out, 'plaster', F, -1.36, 1.39, 1.46, 2.208, 0.086, 0.153, oldYellow);
    label(out, F, 'GHUM', 0.02, 1.66, 0.26, 0.382, 0.165, text);
  }
}

export const buildSkyline = outward(function buildSkyline(out) {
  build(out, 0);
}, { grade: -4 });
export const buildDistrict = outward(function buildDistrict(out) {
  build(out, 1);
}, { grade: -4, maxTriangles: 4000 });
export const buildStreet = outward(function buildStreet(out) {
  build(out, 2);
}, { grade: -4 });
export const buildCloseup = outward(function buildCloseup(out) {
  build(out, 3);
}, { grade: -4 });
export const buildMaster = outward(function buildMaster(out) {
  buildCloseup(out);
}, { grade: -4 });
