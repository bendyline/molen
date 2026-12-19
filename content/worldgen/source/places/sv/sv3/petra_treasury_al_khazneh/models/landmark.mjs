import {
  facade,
  fbox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import plan from '../treasury-plan.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  cliff: { slot: 'wall', graph: 'stone_sandstone_raw', roughness: 0.99 },
  stone: { slot: 'wall', graph: 'stone_sandstone_raw', roughness: 0.95 },
  carving: { slot: 'trim', graph: 'stone_sandstone_raw', roughness: 0.95 },
  dark: { slot: 'wall', graph: 'stone_sandstone_raw', roughness: 0.99 },
  plaza: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.99 },
};
const F = facade([0, 0], plan.axis[0]);
const P = F.P;
const rose = rgb('c89073');
const pale = rgb('d8a385');
const trim = rgb('c99375');
const recess = rgb('a66a51');
const dark = rgb('3b2119');
const cliff = rgb('a9684d');
const floor = rgb('bea185');
const fade = (c, f) => c.map((v) => v * f);
const mix = (a, b, t) => a + (b - a) * t;
const noise = (i, j, k = 0) =>
  ((((i * 619 + j * 229 + k * 197 + 187) % 1049) + 1049) % 1049) / 1048;
const profiles = [
  { rot: 6, rock: 0, trim: 0, figures: 0 },
  { rot: 10, rock: 1, trim: 1, figures: 1 },
  { rot: 16, rock: 2, trim: 2, figures: 2 },
  { rot: 26, rock: 3, trim: 3, figures: 3 },
];

function box(out, material, x0, x1, y0, y1, z0, z1, tint, bottom = false) {
  fbox(out, material, F, x0, x1, y0, y1, z0, z1, tint, { bottom });
}

function band(out, x0, x1, y0, y1, back, front, color = trim) {
  box(out, 'stone', x0, x1, y0, y1, back, front, color, true);
}

/** A carved round section. The engaged turret uses a shallow ellipsoid partly lost in the wall. */
function round(out, material, cx, cz, parts, sides, tint, caps = true) {
  const rings = parts.map(([y, rx, rz = rx]) =>
    Array.from({ length: sides }, (_, i) => {
      const a = ((i + 0.25) * Math.PI * 2) / sides;
      return P(cx + rx * Math.cos(a), y, cz + rz * Math.sin(a));
    }),
  );
  for (let j = 0; j + 1 < rings.length; j++)
    for (let i = 0; i < sides; i++) {
      const k = (i + 1) % sides;
      quad4(out, material, rings[j][i], rings[j + 1][i], rings[j + 1][k], rings[j][k], tint);
    }
  if (caps) {
    for (const index of [0, rings.length - 1]) {
      const ring = rings[index];
      const center = P(cx, parts[index][0], cz);
      for (let i = 0; i < sides; i++) {
        const [a, b] = [ring[i], ring[(i + 1) % sides]];
        tri(out, material, center, index === 0 ? a : b, index === 0 ? b : a, tint);
      }
    }
  }
}

function ornament(out, x, y, z, width, height, depth, tint) {
  const points = [
    [-0.5, 0.05, 0],
    [-0.25, -0.43, 0.03],
    [0.03, -0.5, 0.07],
    [0.46, -0.22, 0],
    [0.5, 0.18, 0.06],
    [0.14, 0.5, 0],
    [-0.23, 0.39, 0.03],
  ];
  const a = points.map(([u, v, d]) => P(x + u * width, y + v * height, z + d * depth));
  const top = P(x, y + 0.035 * height, z + depth);
  for (let i = 0; i < a.length; i++)
    tri(out, 'carving', a[i], a[(i + 1) % a.length], top, fade(tint, 0.87 + noise(i, 1) * 0.21));
}

function capital(out, x, z, y, radius, cfg) {
  if (cfg.trim === 0) return;
  const sides = cfg.rot;
  const part = (dy, r) => [y + dy * radius, r * radius];
  if (cfg.trim > 1)
    round(
      out,
      'stone',
      x,
      z,
      [part(-0.33, 0.97), part(-0.18, 1.1), part(-0.07, 1.1), part(0.02, 0.99)],
      sides,
      pale,
      false,
    );
  const crown =
    cfg.trim > 1
      ? [part(0, 1.11), part(0.94, 1.26), part(1.29, 1.73)]
      : [part(-0.2, 1.06), part(1.29, 1.68)];
  round(out, 'stone', x, z, crown, sides, trim, false);
  const d = radius * 1.32;
  band(out, x - d, x + d, y + radius * 1.26, y + radius * 1.48, z - d, z + d, pale);
  if (cfg.trim < 2) return;
  for (let i = 0; i < 5; i++) {
    const dx = (i - 2) * radius * 0.48;
    const zz = z + radius * (1.3 - Math.abs(i - 2) * 0.15);
    ornament(out, x + dx, y + radius * 0.26, zz, radius * 0.59, radius * 0.97, radius * 0.19, pale);
    if (cfg.trim === 3)
      ornament(
        out,
        x + dx * 0.91,
        y + radius * 0.82,
        zz + 0.03,
        radius * 0.48,
        radius * 0.71,
        radius * 0.23,
        trim,
      );
  }
}

function column(out, x, z, y0, y1, r, cfg) {
  const b = (h, w) => [y0 + h * r, w * r];
  if (cfg.trim) {
    band(out, x - r * 1.12, x + r * 1.12, y0, y0 + r * 0.21, z - r * 1.14, z + r * 1.14, trim);
    const plinth =
      cfg.trim > 1
        ? [b(0.2, 1.16), b(0.32, 1.16), b(0.52, 1.0), b(0.66, 0.88)]
        : [b(0.21, 1.16), b(0.66, 0.88)];
    round(out, 'stone', x, z, plinth, cfg.rot, pale, false);
  }
  const a = y0 + r * (cfg.trim ? 0.65 : 0.09),
    h = y1 - r * (cfg.trim ? 1.48 : 0.55);
  const stem =
    cfg.trim > 1
      ? [
          [a, r * 0.89],
          [mix(a, h, 0.27), r * 0.86],
          [h, r * 0.73],
        ]
      : [
          [a, r * 0.89],
          [h, r * 0.74],
        ];
  round(out, 'stone', x, z, stem, cfg.rot, rose, false);
  if (cfg.trim) capital(out, x, z, h, r * 0.76, cfg);
  else {
    band(out, x - r, x + r, y0, y0 + r * 0.18, z - r, z + r, trim);
    band(out, x - r, x + r, h, y1, z - r, z + r, pale);
  }
}

function frieze(out, x0, x1, y0, z, cfg, spacing = 0.57) {
  const bands =
    cfg.trim === 0
      ? [
          [0, 1.35, 0.36],
          [1.35, 1.64, 0.61],
        ]
      : [
          [0, 0.16, 0.43],
          [0.16, 0.38, 0.65],
          [0.38, 0.85, 0.51],
          [0.85, 1.3, 0.47],
          [1.3, 1.43, 0.64],
          [1.43, 1.6, 0.82],
          [1.6, 1.78, 0.91],
        ];
  for (const [bottom, top, depth] of bands)
    band(out, x0, x1, y0 + bottom, y0 + top, z - 0.85, z + depth, fade(trim, 0.91 + depth * 0.13));
  if (cfg.trim < 2) return;
  for (let x = x0 + 0.34; x < x1 - 0.2; x += spacing) {
    box(out, 'carving', x - 0.085, x + 0.085, y0 + 1.46, y0 + 1.6, z + 0.8, z + 0.95, pale);
    if (cfg.trim === 3) ornament(out, x, y0 + 0.99, z + 0.5, spacing * 0.74, 0.27, 0.075, pale);
  }
}

function raisedSegment(out, a, b, base, depth, thickness, color) {
  const dx = b[0] - a[0],
    dy = b[1] - a[1],
    l = Math.hypot(dx, dy);
  const ox = (-dy / l) * thickness,
    oy = (dx / l) * thickness;
  const r = [a, b, [b[0] + ox, b[1] + oy], [a[0] + ox, a[1] + oy]];
  const front = r.map(([x, y]) => P(x, y, depth));
  const back = r.map(([x, y]) => P(x, y, base));
  quad4(out, 'stone', ...front, color);
  for (let i = 0; i < r.length; i++) {
    const j = (i + 1) % r.length;
    quad4(out, 'stone', back[i], back[j], front[j], front[i], color);
  }
}

function pediment(out, a, b, c, back, front, cfg) {
  tri(out, 'stone', P(...a, front - 0.47), P(...b, front - 0.47), P(...c, front - 0.47), rose);
  raisedSegment(out, c, a, back, front, 0.35, pale);
  if (Math.abs(c[0] - b[0]) > 0.04) raisedSegment(out, b, c, back, front, 0.35, pale);
  if (cfg.trim > 1) {
    const crest = Math.max(a[1], b[1], c[1]);
    for (let i = 1; i < 17; i++) {
      const t = i / 17,
        x = mix(a[0], b[0], t);
      const apex = c[0];
      const u =
        x <= apex
          ? (x - a[0]) / Math.max(0.001, apex - a[0])
          : (b[0] - x) / Math.max(0.001, b[0] - apex);
      const cap = mix(a[1], crest, u);
      if (cap - a[1] > 0.65) {
        const y = a[1] + 0.18 + (cap - a[1] - 0.4) * 0.57;
        ornament(out, x, y, front - 0.43, 0.3, Math.min(0.58, cap - a[1] - 0.38), 0.16, trim);
      }
    }
  }
}

/** Worn reliefs in their surviving positions. Parts overlap like surviving stone fragments. */
function relief(out, x, y, z, w, h, cfg, mounted = false) {
  if (!cfg.figures) return;
  const nodules = mounted
    ? [
        [-0.07, 0.18, 0.34, 0.68, 0.42],
        [0.16, 0.02, 0.72, 0.37, 0.37],
        [0.39, 0.19, 0.28, 0.27, 0.34],
        [-0.24, -0.24, 0.17, 0.43, 0.23],
        [0.33, -0.23, 0.16, 0.36, 0.21],
      ]
    : [
        [-0.03, 0.08, 0.46, 0.58, 0.35],
        [-0.22, -0.14, 0.42, 0.37, 0.26],
        [0.22, 0.08, 0.53, 0.27, 0.28],
        [0.06, 0.34, 0.36, 0.15, 0.27],
        [-0.05, -0.32, 0.36, 0.3, 0.31],
      ];
  for (const [i, [u, v, s, t, d]] of nodules.entries())
    ornament(out, x + u * w, y + v * h, z, w * s, h * t, d, fade(pale, 0.84 + i * 0.035));
  if (cfg.figures < 3) return;
  for (let i = 0; i < 13; i++) {
    ornament(
      out,
      x + (noise(i, 7) - 0.5) * w * 0.68,
      y + (noise(i, 8) - 0.5) * h * 0.69,
      z + 0.1,
      w * (0.1 + noise(i, 9) * 0.11),
      h * 0.13,
      0.1,
      trim,
    );
  }
}

function lowerOrder(out, cfg) {
  box(out, 'plaza', -12.6, 12.6, -0.27, 0.17, -4.7, 3.07, floor);
  band(out, -12.45, -2.47, 0.13, 0.64, -3.8, 2.84, rose);
  band(out, 2.47, 12.45, 0.13, 0.64, -3.8, 2.84, rose);
  for (const side of [-1, 1]) {
    const x1 = side < 0 ? -12.42 : 2.59,
      x2 = side < 0 ? -2.59 : 12.42;
    box(out, 'stone', x1, x2, 0.51, 15.08, -5.7, -0.88, recess);
    band(out, x1, x2, 0.67, 0.91, -1.4, -0.43, pale);
    relief(out, side * 10.0, 4.55, -0.78, 2.45, 3.13, cfg, true);
    if (cfg.trim > 1) {
      band(out, side * 9.96 - 1.27, side * 9.96 + 1.27, 1.61, 2.09, -0.91, -0.31, trim);
      band(out, side * 9.96 - 1.27, side * 9.96 + 1.27, 2.09, 2.23, -0.91, -0.19, pale);
    }
  }
  box(out, 'dark', -2.53, 2.53, 0.6, 12.15, -6.43, -6.3, dark);
  box(out, 'dark', -2.53, 2.53, 10.71, 11.9, -6.39, -1.65, recess, true);
  box(out, 'stone', -2.66, 2.66, 11.88, 17.55, -5.6, -2.36, recess);
  box(out, 'stone', -2.64, -2.42, 0.68, 10.79, -6.3, -1.62, recess);
  box(out, 'stone', 2.42, 2.64, 0.68, 10.79, -6.3, -1.62, recess);
  band(out, -2.83, 2.83, 10.72, 11.42, -2.0, -1.48, rose);
  for (let i = 0; i < (cfg.trim ? 5 : 2); i++) {
    const n = cfg.trim ? 5 : 2,
      h = 0.24 + (i * 0.65) / n;
    band(out, -2.5, 2.5, h - 0.12, h, -1.9, 2.0 - (i * 0.8) / n, fade(rose, 0.79 + i * 0.03));
  }
  for (const x of [-11.34, -7.05, -2.91, 2.91, 7.05, 11.34])
    column(out, x, 1.43, 0.64, 14.99, x === 11.34 || x === -11.34 ? 0.81 : 0.88, cfg);
  frieze(out, -12.4, 12.4, 14.62, 2.13, cfg);
  const beam = (cfg.trim ? 1.78 : 1.64) + 14.62;
  band(out, -12.48, 12.48, beam, beam + 0.46, -3.7, 3.12, pale);
  band(out, -12.3, 12.3, beam + 0.46, 17.76, -3.9, 2.42, rose);
  pediment(out, [-9.62, 17.45], [9.62, 17.45], [0, 20.21], 1.02, 3.03, cfg);
  band(out, -12.45, 12.45, 18.0, 18.4, -3.8, 1.09, trim);
  if (cfg.trim >= 2) {
    relief(out, 0, 18.75, 2.63, 2, 1.24, cfg);
    for (const x of [-11.75, 11.75]) ornament(out, x, 18.49, 1.44, 1.53, 1.65, 0.29, rose);
  }
}

function upperSide(out, sign, cfg) {
  const a = sign < 0 ? -12.04 : 5.37,
    b = sign < 0 ? -5.37 : 12.04,
    center = (a + b) / 2;
  box(out, 'stone', a, b, 19.15, 32.18, -3.5, 0.08, fade(rose, 0.92));
  band(out, a - 0.17, b + 0.17, 19.15, 19.95, -3.5, 1.01, trim);
  for (const x of [a + 0.61, b - 0.61]) column(out, x, 1.11, 19.84, 31.37, 0.58, cfg);
  frieze(out, a - 0.17, b + 0.17, 31.31, 1.16, cfg, 0.43);
  const y = cfg.trim ? 33.09 : 32.95,
    crest = [sign * 5.4, 36.66];
  pediment(out, [a - 0.3, y], [b + 0.3, y], crest, -0.11, 2.42, cfg);
  if (cfg.trim) {
    band(out, center - 1.02, center + 1.02, 20.05, 21.52, 0.01, 0.58, rose);
    band(out, center - 1.15, center + 1.15, 21.52, 21.79, 0.01, 0.72, pale);
    relief(out, center, 24.92, 0.16, 2.68, 3.39, cfg);
    if (cfg.trim >= 2) ornament(out, crest[0], 36.81, 1.54, 1.12, 1.12, 0.51, pale);
  }
}

function upperOrder(out, cfg) {
  box(out, 'stone', -12.2, 12.2, 17.49, 31.96, -4.85, -2.18, recess);
  band(out, -12.36, 12.36, 18.61, 19.19, -4.51, 1.42, pale);
  upperSide(out, -1, cfg);
  upperSide(out, 1, cfg);
  for (const x of [-4.65, 4.65]) {
    column(out, x, -1.22, 19.19, 30.46, 0.51, cfg);
    relief(out, x * 0.94, 25.2, -2.04, 1.57, 3.02, cfg);
  }
  const n = cfg.trim ? cfg.rot + 4 : cfg.rot;
  round(
    out,
    'stone',
    0,
    -0.84,
    [
      [19.23, 2.78, 1.8],
      [19.6, 2.94, 1.93],
      [19.75, 2.65, 1.62],
    ],
    n,
    trim,
    false,
  );
  round(
    out,
    'stone',
    0,
    -0.94,
    [
      [19.69, 2.07, 1.35],
      [31.96, 2.02, 1.35],
    ],
    n,
    rose,
  );
  for (const x of [-2.57, -1.55, 1.55, 2.57]) {
    const z = Math.abs(x) < 2 ? 1.37 : 0.43;
    column(out, x, z, 19.58, 31.42, 0.51, cfg);
  }
  relief(out, 0, 25.27, 0.53, 1.95, 3.52, cfg);
  if (cfg.trim) band(out, -0.86, 0.86, 20.1, 21.02, -1.14, 0.73, trim);
  const drum =
    cfg.trim < 2
      ? [
          [31.24, 2.95, 2.14],
          [32.19, 3.25, 2.44],
          [33.18, 3.44, 2.59],
          [33.41, 3.25, 2.43],
          [35.36, 0.78, 0.81],
        ]
      : [
          [31.26, 2.81, 2.0],
          [31.53, 3.0, 2.3],
          [31.64, 3.0, 2.3],
          [31.73, 2.91, 2.17],
          [32.35, 3.0, 2.29],
          [32.53, 3.23, 2.49],
          [32.82, 3.39, 2.59],
          [33.03, 3.49, 2.68],
          [33.34, 3.42, 2.64],
          [33.63, 3.33, 2.47],
          [34.19, 2.38, 1.97],
          [35.36, 0.78, 0.81],
        ];
  round(out, 'stone', 0, -0.82, drum, n, pale);
  const urn =
    cfg.trim < 2
      ? [
          [35.24, 0.81],
          [35.79, 0.55],
          [36.57, 1.0],
          [37.54, 0.71],
          [38.2, 0.42],
          [39.48, 0.16],
        ]
      : [
          [35.26, 0.82],
          [35.63, 0.83],
          [35.75, 0.72],
          [36.07, 0.51],
          [36.29, 0.62],
          [36.77, 0.87],
          [37.08, 0.96],
          [37.34, 0.84],
          [37.48, 0.53],
          [37.62, 0.47],
          [37.75, 0.55],
          [38.13, 0.44],
          [38.62, 0.53],
          [38.96, 0.45],
          [39.21, 0.28],
          [39.5, 0.09],
        ];
  round(out, 'stone', 0, -0.66, urn, n, trim);
  if (cfg.trim >= 2) {
    const count = cfg.trim === 2 ? 10 : 22;
    for (let i = 0; i < count; i++) {
      const a = (Math.PI * (i + 0.5)) / count;
      const x = Math.cos(a) * 2.85,
        z = Math.sin(a) * 2.23 - 0.79;
      ornament(out, x, 32.13, z, 0.28, 0.3, 0.16, trim);
    }
  }
}

/** The bounded sandstone around the façade. Side walls taper into the native slope behind it. */
function stoneFace(out, rows, cols, position, front = true) {
  for (let r = 0; r < rows; r++)
    for (let i = 0; i < cols; i++) {
      const a = position(i / cols, r / rows),
        b = position((i + 1) / cols, r / rows),
        c = position((i + 1) / cols, (r + 1) / rows),
        d = position(i / cols, (r + 1) / rows);
      const banded = 0.92 + 0.032 * noise(i, r, 1) + 0.035 * Math.cos(r * 2.2);
      const col = fade(cliff, banded);
      if (front) {
        tri(out, 'cliff', a, b, c, col);
        tri(out, 'cliff', a, c, d, col);
      } else {
        tri(out, 'cliff', a, c, b, col);
        tri(out, 'cliff', a, d, c, col);
      }
    }
}

function rock(out, cfg) {
  const rows = [3, 6, 9, 15][cfg.rock],
    cols = [3, 5, 8, 12][cfg.rock];
  const join = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
  const point = (p) => P(...p);
  const grid = (r, c, fn, front = true) => stoneFace(out, r, c, (u, v) => point(fn(u, v)), front);
  const centerX = (u) => mix(-12.23, 12.23, u);
  const lip = (u) => [
    centerX(u),
    41.4 + 0.88 * Math.sin(u * 12.5) + 0.57 * Math.cos(u * 7),
    2.65 + 0.43 * Math.sin(u * 19),
  ];
  const innerLip = (u) => [centerX(u), lip(u)[1] - 0.73, -5.6];
  const crest = (u) => [
    centerX(u),
    52 + 1.25 * Math.cos(u * 6.3) + 0.73 * Math.sin(u * 17),
    -0.83 + 0.63 * Math.sin(u * 12),
  ];
  const rear = (u) => [centerX(u), 23.2 + 1.28 * Math.sin(u * 11), -37.5];
  const seam = (u, v, depth) =>
    Math.sin(v * Math.PI) * (Math.sin(u * 33 + v * 22) * 0.16 + depth * Math.sin(v * 46) * 0.2);
  grid(rows, cols, (u, v) => {
    const p = join(lip(u), crest(u), v);
    return [p[0], p[1], p[2] + seam(u, v, 1)];
  });
  grid(Math.max(2, Math.ceil(rows * 0.52)), cols, (u, v) => {
    const p = join(crest(u), rear(u), v);
    return [p[0], p[1] + seam(u, v, 2), p[2]];
  });
  const endWall = (g) => (u, v) => {
    const top = g(u);
    return [top[0], mix(-2.8, top[1], v), top[2]];
  };
  grid(1, cols, endWall(rear), false);
  grid(Math.max(2, Math.floor(rows * 0.36)), cols, (u, v) => {
    const p = join(innerLip(u), lip(u), v);
    return [p[0], p[1] + seam(u, v, 1) * 0.5, p[2]];
  });
  grid(Math.max(2, Math.floor(rows * 0.46)), cols, (u, v) => {
    const p = join([centerX(u), 29.6, -5.72], innerLip(u), v);
    return [p[0], p[1], p[2] + seam(u, v, 1)];
  });
  for (const sign of [-1, 1]) {
    const s = sign > 0 ? 1 : 0;
    const rim = (u, start, end, rise) => {
      const p = join(start, end, u);
      const envelope = Math.sin(u * Math.PI);
      return [
        p[0],
        p[1] + envelope * (rise + 1.4 * Math.sin(u * 6.0)),
        p[2] + sign * envelope * 0.67,
      ];
    };
    const edge = (u) =>
      rim(
        u,
        lip(s),
        [sign * 27.6, sign > 0 ? 21.0 : 24.0, sign > 0 ? 4.55 : 3.37],
        sign > 0 ? 3.2 : 4.4,
      );
    const ridge = (u) =>
      rim(u, crest(s), [sign * 27.6, sign > 0 ? 22.1 : 25.5, -1.17], sign > 0 ? 1.3 : 4.2);
    const back = (u) => rim(u, rear(s), [sign * 25.2, 17.6, -37.5], 1.3);
    const cheek = (u, v) => {
      const end = edge(u),
        p = join([end[0], -2.8, mix(0.36, 4.4, u)], end, v);
      p[2] += seam(u, v, 1.8);
      return p;
    };
    grid(rows, cols, cheek, sign > 0);
    grid(
      rows,
      cols,
      (u, v) => {
        const p = join(edge(u), ridge(u), v);
        p[2] += seam(mix(s, 0.12, u), v, 1 - u);
        p[1] += Math.sin(u * Math.PI) * Math.sin(v * Math.PI) * 0.53;
        return p;
      },
      sign > 0,
    );
    grid(
      Math.max(2, Math.ceil(rows * 0.52)),
      cols,
      (u, v) => {
        const p = join(ridge(u), back(u), v);
        p[1] += seam(mix(s, 0.12, u), v, 2) + Math.sin(u * Math.PI) * Math.sin(v * Math.PI) * 0.53;
        return p;
      },
      sign > 0,
    );
    const nearOuter = (v) => {
      const p = join(edge(1), ridge(1), v);
      p[2] += seam(0.12, v, 0);
      return p;
    };
    const farOuter = (v) => {
      const p = join(ridge(1), back(1), v);
      p[1] += seam(0.12, v, 2);
      return p;
    };
    grid(1, rows, endWall(nearOuter), sign > 0);
    grid(1, Math.max(2, Math.ceil(rows * 0.52)), endWall(farOuter), sign > 0);
    grid(1, cols, endWall(back), sign < 0);
    grid(
      rows,
      Math.max(2, Math.floor(cols * 0.3)),
      (u, v) => {
        const [x, y, z] = cheek(0, v);
        return [x - sign * 0.06 * Math.sin(u * Math.PI), y, mix(z, -5.9, u)];
      },
      sign < 0,
    );
    if (cfg.rock >= 2) {
      for (let i = 0; i < (cfg.rock === 2 ? 10 : 18); i++) {
        const [x, y, z] = cheek(0.052 + noise(i, 2) * 0.052, 0.137 + i * 0.0332);
        ornament(out, x, y, z + 0.08, 0.39, 0.62, 0.05, fade(cliff, 0.73));
      }
    }
  }
}

function forecourt(out) {
  const { x, z, heights } = plan.apron;
  const p = (i, j) => P(x[i], heights[j][i], z[j]);
  for (let j = 0; j < z.length - 1; j++)
    for (let i = 0; i < x.length - 1; i++)
      quad4(
        out,
        'plaza',
        p(i, j),
        p(i, j + 1),
        p(i + 1, j + 1),
        p(i + 1, j),
        fade(floor, 0.9 + noise(i, j) * 0.1),
      );
}

function build(out, cfg) {
  rock(out, cfg);
  forecourt(out);
  lowerOrder(out, cfg);
  upperOrder(out, cfg);
}
export const buildSkyline = outward(function buildSkyline(out) {
  const cfg = profiles[0];
  rock(out, cfg);
  forecourt(out);
  box(out, 'stone', -12.42, -2.42, 0.35, 15.0, -5.7, -0.88, recess);
  box(out, 'stone', 2.42, 12.42, 0.35, 15.0, -5.7, -0.88, recess);
  box(out, 'dark', -2.42, 2.42, 0.58, 10.76, -6.4, -6.3, dark);
  box(out, 'stone', -2.66, 2.66, 10.69, 17.79, -5.6, -2.36, recess);
  band(out, -12.45, 12.45, 0.17, 0.64, -3.8, 2.84, rose);
  for (const x of [-11.34, -7.05, -2.91, 2.91, 7.05, 11.34])
    round(
      out,
      'stone',
      x,
      1.43,
      [
        [0.63, 0.82],
        [14.9, 0.64],
      ],
      cfg.rot,
      rose,
      false,
    );
  band(out, -12.48, 12.48, 14.62, 17.74, -3.8, 2.86, trim);
  pediment(out, [-9.62, 17.52], [9.62, 17.52], [0, 20.25], 1.02, 2.98, cfg);
  box(out, 'stone', -12.2, 12.2, 18.13, 31.99, -4.85, -2.18, recess);
  for (const sign of [-1, 1]) {
    const a = sign < 0 ? -12.04 : 5.37,
      b = sign < 0 ? -5.37 : 12.04;
    box(out, 'stone', a, b, 19.15, 32.18, -3.5, 0.08, rose);
    for (const x of [a + 0.61, b - 0.61])
      round(
        out,
        'stone',
        x,
        1.11,
        [
          [19.84, 0.54],
          [31.37, 0.42],
        ],
        cfg.rot,
        pale,
        false,
      );
    band(out, a - 0.17, b + 0.17, 31.31, 33.1, -0.92, 1.75, trim);
    pediment(out, [a - 0.3, 33.1], [b + 0.3, 33.1], [sign * 5.4, 36.66], -0.11, 2.4, cfg);
  }
  for (const x of [-1.5, 1.5])
    round(
      out,
      'stone',
      x,
      1.38,
      [
        [19.7, 0.52],
        [31.42, 0.44],
      ],
      cfg.rot,
      pale,
      false,
    );
  round(
    out,
    'stone',
    0,
    -0.91,
    [
      [19.66, 2.51, 1.77],
      [31.32, 2.29, 1.55],
    ],
    8,
    rose,
    false,
  );
  round(
    out,
    'stone',
    0,
    -0.82,
    [
      [31.26, 2.84, 2.05],
      [33.1, 3.42, 2.58],
      [33.56, 3.27, 2.44],
      [35.35, 0.72, 0.8],
    ],
    8,
    trim,
  );
  round(
    out,
    'stone',
    0,
    -0.66,
    [
      [35.32, 0.83],
      [36.18, 0.58],
      [36.95, 0.97],
      [37.54, 0.5],
      [38.61, 0.53],
      [39.5, 0.08],
    ],
    8,
    rose,
  );
}, { ground: ['cliff'], grade: -3, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, profiles[1]), { ground: ['cliff'], grade: -3 });
export const buildStreet = outward((out) => build(out, profiles[2]), { ground: ['cliff'], grade: -3 });
export const buildCloseup = outward((out) => build(out, profiles[3]), { ground: ['cliff'], grade: -3 });
export const buildMaster = buildCloseup;
