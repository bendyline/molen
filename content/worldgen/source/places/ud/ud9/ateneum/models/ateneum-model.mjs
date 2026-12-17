import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fan,
  fbox,
  lathe,
  outwardRing,
  quad4,
  rgb,
  ribbon,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.91 },
  stone: { slot: 'foundation', graph: 'stone_granite', roughness: 0.96 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.9 },
  frieze: { slot: 'trim', graph: 'clay_fired', roughness: 0.9 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.82 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.88 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.9 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'ateneum-glazing',
    roughness: 0.31,
    metallic: 0.12,
  },
};
const C = {
  wall: rgb('d2c2ab'),
  base: rgb('beb29f'),
  granite: rgb('9d9690'),
  limestone: rgb('ddd2bd'),
  pale: rgb('e0d8c7'),
  sunk: rgb('b8a68f'),
  fascia: rgb('a87359'),
  umber: rgb('8f6755'),
  zinc: rgb('767e83'),
  zincLight: rgb('8c9497'),
  blackened: rgb('4c4d4b'),
  brown: rgb('735646'),
  gold: rgb('c8a564'),
  light: rgb('93acba'),
  glass: rgb('829ba6'),
  blue: rgb('718c9a'),
  cyan: rgb('94aab0'),
  shade: rgb('6e7470'),
};
const F = facade(site.f.origin, site.f.along);
const P = F.P;
const Y = site.levels;
const xz = (u, v) => {
  const [x, , z] = P(u, 0, v);
  return [x, z];
};
const rect = ([a, b, c, d]) =>
  [
    [a, c],
    [b, c],
    [b, d],
    [a, d],
  ].map(([u, v]) => xz(u, v));
const box = (out, s, a, b, c, d, y, h, t) => fbox(out, s, F, a, b, y, h, c, d, t);
const mix = (a, b, t) => a + (b - a) * t;
const lifted = ([x, z], y) => [x, y, z];

function roofCap(out, slot, ring, height, color, holes = []) {
  if (
    !out.addCap(
      slot,
      'palette:#ffffff',
      ring,
      holes,
      () => height,
      [0, 1, 0],
      ([x, z]) => [x, z],
      color,
    )
  )
    throw Error('Ateneum roof panel could not be triangulated');
}
const profile = (w, rise, n) => roundArch(w / 2, n).map(([u, v]) => [u, (v * rise) / (w / 2)]);

function pane(out, f, u, y, w, h, d, level, s = {}) {
  const { flat = false, door = false, archRise = w * 0.38, big = false, color } = s;
  const r = w / 2,
    rise = flat ? 0 : Math.min(h * 0.52, archRise);
  const n = big ? [3, 4, 8, 12][level] : [3, 4, 6, 8][level];
  const sheet = door ? 'wood' : 'glass';
  const tint = color ?? (door ? C.brown : big ? C.blue : C.glass);
  const A = f.P;
  const spring = y + h - rise;
  const arch = flat
    ? [
        [-r, 0],
        [r, 0],
      ]
    : profile(w, rise, n);
  quad4(out, sheet, A(u - r, y, d), A(u + r, y, d), A(u + r, spring, d), A(u - r, spring, d), tint);
  if (!flat)
    fan(
      out,
      sheet,
      arch
        .slice()
        .reverse()
        .map(([U, V]) => A(u + U, spring + V, d)),
      tint,
    );
  if (level === 0 || (level === 1 && !big)) return;
  const trim = big ? 0.21 : 0.105,
    h0 = y - 0.03;
  const outline = [[u - r, h0], ...arch.map(([x, v]) => [u + x, spring + v]), [u + r, h0]];
  const m = big ? 6 : door ? 1 : 1;
  const t = big ? 0.082 : 0.045;
  const recess = d + (big ? 0.115 : 0.071);
  for (let i = 0; i < outline.length - 1; i++) {
    const [a, b] = outline[i],
      [x, z] = outline[i + 1],
      L = Math.hypot(x - a, z - b);
    const dx = (-(z - b) / L) * trim,
      dy = ((x - a) / L) * trim;
    quad4(
      out,
      'trim',
      A(a, b, recess),
      A(x, z, recess),
      A(x + dx, z + dy, recess),
      A(a + dx, b + dy, recess),
      C.limestone,
    );
    if (level === 3 && big)
      quad4(out, 'trim', A(x, z, d), A(a, b, d), A(a, b, recess), A(x, z, recess), C.sunk);
  }
  fbox(out, 'trim', f, u - r - trim, u + r + trim, h0 - 0.095, h0, d, d + 0.18, C.limestone);
  const g = recess - 0.036;
  for (let k = 1; k <= m; k++) {
    const a = u - r + (w * k) / (m + 1);
    const dh = rise * Math.sqrt(Math.max(0, 1 - ((a - u) / r) ** 2));
    fbox(
      out,
      door ? 'wood' : 'iron',
      f,
      a - t * 0.5,
      a + t * 0.5,
      y,
      spring + dh - 0.05,
      d - 0.005,
      g,
      C.blackened,
    );
  }
  const line = flat ? y + h * 0.62 : spring;
  fbox(
    out,
    door ? 'wood' : 'iron',
    f,
    u - r,
    u + r,
    line - t * 0.5,
    line + t * 0.5,
    d,
    g,
    C.blackened,
  );
  if (big)
    fbox(
      out,
      'iron',
      f,
      u - r,
      u + r,
      y + h * 0.43 - t * 0.5,
      y + h * 0.43 + t * 0.5,
      d,
      g,
      C.blackened,
    );
}

const simpleBand = (out, l, r, y, h, d, tint, slot = 'trim') =>
  box(out, slot, l, r, d, d + 0.18, y, h, tint);
function facadeBands(out, level) {
  const r = level === 0 ? site.sky : site.outline;
  ribbon(out, 'stone', r, 0.08, 0.55, C.granite, { offset: 0.125, inset: 0, minLength: 0.12 });
  ribbon(out, 'trim', r, 5.83, 6.12, C.limestone, { offset: 0.23, inset: 0, minLength: 0.12 });
  ribbon(out, 'trim', r, 11.76, 12.18, C.limestone, { offset: 0.23, inset: 0, minLength: 0.12 });
  ribbon(out, 'trim', r, 18.49, 18.99, C.limestone, { offset: 0.34, inset: 0, minLength: 0.12 });
  if (level >= 1)
    ribbon(out, 'frieze', r, 17.75, 18.34, C.fascia, { offset: 0.075, inset: 0, minLength: 0.35 });
  if (level >= 2) {
    ribbon(out, 'trim', r, 6.4, 6.53, C.sunk, { offset: 0.125, inset: 0, minLength: 0.26 });
    ribbon(out, 'trim', r, 12.32, 12.43, C.sunk, { offset: 0.115, inset: 0, minLength: 0.26 });
    ribbon(out, 'trim', r, 18.32, 18.48, C.pale, { offset: 0.19, inset: 0, minLength: 0.18 });
  }
}

function pediment(out, u, a, y, peak, d, level, central = false) {
  const b = d + 0.24;
  tri(out, 'frieze', P(u - a, y, d), P(u + a, y, d), P(u, peak, d), C.umber);
  tri(out, 'trim', P(u + a, y, d - 0.82), P(u - a, y, d - 0.82), P(u, peak, d - 0.82), C.limestone);
  quad4(
    out,
    'roof',
    P(u - a, y, d - 0.82),
    P(u - a, y, d),
    P(u, peak, d),
    P(u, peak, d - 0.82),
    C.zinc,
  );
  quad4(
    out,
    'roof',
    P(u, peak, d - 0.82),
    P(u, peak, d),
    P(u + a, y, d),
    P(u + a, y, d - 0.82),
    C.zinc,
  );
  const size = central ? 0.21 : 0.17;
  for (const i of [-1, 1])
    beam(
      out,
      'trim',
      P(u, peak + 0.07, b),
      P(u + i * (a + 0.18), y + 0.045, b),
      size,
      size,
      C.pale,
    );
  simpleBand(out, u - a - 0.29, u + a + 0.29, y - 0.13, y + 0.09, d + 0.17, C.limestone);
  if (level < 2) return;
  for (const i of [-1, 1])
    beam(
      out,
      'trim',
      P(u, peak - 0.29, d + 0.07),
      P(u + i * (a - 0.92), y + 0.22, d + 0.07),
      0.13,
      0.13,
      C.limestone,
    );
  if (central) {
    figure(out, u, d + 0.092, y + 0.37, 1.8, 0, level);
    for (const sign of [-1, 1]) {
      const wrist = u + sign * 1.08;
      beam(
        out,
        'trim',
        P(u + sign * 0.2, y + 1.65, d + 0.16),
        P(wrist, y + 1.86, d + 0.16),
        0.145,
        0.14,
        C.limestone,
      );
      const r = 0.33;
      const crest = Array.from({ length: 9 }, (_, i) => {
        const a = (i * Math.PI) / 4;
        return P(wrist + r * Math.cos(a), y + 2.05 + r * Math.sin(a), d + 0.158);
      });
      for (let i = 1; i < crest.length; i++)
        beam(out, 'trim', crest[i - 1], crest[i], 0.072, 0.069, C.pale);
      for (const [offset, height] of [
        [1.68, 0.68],
        [2.7, 0.72],
        [3.78, 0.43],
        [4.67, 0.37],
      ]) {
        const c = u + sign * offset;
        const span = offset > 3 ? 0.43 : 0.32;
        const rim = [
          P(c - span, y + 0.41, d + 0.023),
          P(c + span, y + 0.41, d + 0.023),
          P(c + span * 0.6, y + 0.41 + height * 0.69, d + 0.128),
          P(c - span * 0.42, y + 0.41 + height, d + 0.112),
        ];
        quad4(out, 'trim', ...rim, C.limestone);
      }
    }
  }
}

function baseDoor(out, u, y, d, level, entry = true) {
  pane(out, F, u, y, entry ? 2.28 : 2.27, entry ? 4.36 : 4.96, d, level, {
    flat: entry,
    door: true,
    archRise: 1.13,
    big: entry,
  });
  if (level >= 2 && entry) {
    for (const h of [y + 0.47, y + 2.04]) {
      fbox(out, 'wood', F, u - 0.98, u + 0.98, h, h + 0.074, d + 0.018, d + 0.1, C.brown);
    }
    for (const a of [-0.12, 0.12])
      fbox(
        out,
        'iron',
        F,
        u + a - 0.026,
        u + a + 0.026,
        y + 1.27,
        y + 1.49,
        d + 0.115,
        d + 0.165,
        C.gold,
      );
  }
}

function portal(out, level) {
  if (level === 0) {
    for (const u of [-2.55, 0, 2.55])
      quad4(
        out,
        'wood',
        P(u - 1.06, 0.42, 0.08),
        P(u + 1.06, 0.42, 0.08),
        P(u + 1.06, 5.0, 0.08),
        P(u - 1.06, 5.0, 0.08),
        C.brown,
      );
    return;
  }
  for (const u of [-2.57, -0.09, 2.42]) baseDoor(out, u, 0.4, -2.016, level);
  box(out, 'plaster', -3.87, 3.62, -2.02, 0, 5.47, Y.lowerRoof, C.sunk);
  box(out, 'trim', -3.86, 3.62, -2.04, 0.28, 5.31, 5.47, C.limestone);
  for (const u of [-1.315, 1.18]) {
    box(out, 'stone', u - 0.2, u + 0.2, -0.43, 0.2, 0.35, 5.34, C.base);
    if (level >= 2) box(out, 'trim', u - 0.26, u + 0.26, -0.47, 0.26, 4.89, 5.32, C.limestone);
  }
  for (let i = 0; i < 3; i++)
    box(
      out,
      'stone',
      -3.96 + i * 0.06,
      3.72 - i * 0.06,
      -1.88,
      0.9 - i * 0.34,
      0.025,
      0.14 + i * 0.126,
      C.granite,
    );
}

function medallion(out, u, y, d, r, level, bust = false) {
  const n = level === 3 ? 12 : 7;
  const ring = (radius, offset, col, slot) => {
    const pts = Array.from({ length: n }, (_, j) => {
      const a = (2 * Math.PI * j) / n;
      return P(u + Math.cos(a) * radius, y + Math.sin(a) * radius, offset);
    });
    fan(out, slot, pts, col);
  };
  ring(r, d, C.gold, 'iron');
  ring(r * 0.79, d + 0.029, C.umber, 'frieze');
  if (bust) {
    const head = xz(u, d + 0.12);
    const b = r * 0.33;
    lathe(
      out,
      'trim',
      head,
      [
        [y - r * 0.45, b * 1.37, b * 0.49],
        [y - r * 0.17, b, b * 0.66],
        [y - r * 0.03, b * 0.58, b * 0.52],
        [y + r * 0.16, b * 0.83, b * 0.69],
        [y + r * 0.43, b * 0.76, b * 0.62],
        [y + r * 0.56, 0.027, 0.032],
      ],
      level === 3 ? 8 : 5,
      C.pale,
    );
  }
}

function figure(out, u, d, y, height, variant, level) {
  const center = xz(u, d);
  const g = (p, rx, rz) => [y + height * p, rx * height, rz * height];
  lathe(
    out,
    'trim',
    center,
    [
      g(0, 0.097, 0.067),
      g(0.15, 0.11, 0.071),
      g(0.4, 0.088, 0.066),
      g(0.55, 0.072, 0.056),
      g(0.7, 0.09, 0.063),
      g(0.79, 0.043, 0.043),
      g(0.86, 0.033, 0.037),
    ],
    level === 3 ? 10 : 6,
    C.pale,
  );
  lathe(
    out,
    'trim',
    xz(u + 0.043, d + 0.038),
    [
      g(0.81, 0.039, 0.039),
      g(0.86, 0.046, 0.049),
      g(0.94, 0.047, 0.044),
      g(0.977, 0.035, 0.035),
      g(1, 0.011, 0.014),
    ],
    level === 3 ? 10 : 6,
    C.pale,
  );
  if (level < 2) return;
  const sign = variant % 2 === 0 ? 1 : -1;
  for (const i of [-1, 1]) {
    const a = P(u + i * 0.27, y + height * 0.7, d + 0.047);
    const b = P(u + i * 0.36, y + height * (i === sign ? 0.58 : 0.52), d + 0.171);
    const c = P(u + i * 0.19, y + height * (i === sign ? 0.61 : 0.42), d + 0.28);
    beam(out, 'trim', a, b, 0.162, 0.176, C.pale);
    beam(out, 'trim', b, c, 0.128, 0.148, C.limestone);
  }
  if (level === 3)
    for (const i of [-1, 0, 1])
      beam(
        out,
        'trim',
        P(u + i * 0.113, y + 0.14, d + 0.236),
        P(u + i * 0.063, y + height * 0.51, d + 0.163),
        0.056,
        0.062,
        C.limestone,
      );
}

const bays = [
  { a: 10.31, b: 30.45, d: -1.719, n: 7 },
  { a: -29.86, b: -10.12, d: -1.681, n: 7 },
];
function bayCenters(a, b, n) {
  return Array.from({ length: n }, (_, i) => a + ((b - a) * (i + 0.5)) / n);
}
function northFenestra(out, level) {
  for (const { a, b, d, n } of bays) {
    for (const [i, u] of bayCenters(a, b, n).entries()) {
      const w = 1.39;
      pane(out, F, u, 1.68, w, 2.91, d + 0.075, level, {
        flat: level < 2,
        archRise: 0.33,
        color: C.blue,
      });
      pane(out, F, u, Y.middleSill, w, 3.62, d + 0.071, level, { archRise: 0.78 });
      pane(out, F, u, Y.upperSill, w, 3.61, d + 0.068, level, { archRise: 0.76, color: C.light });
      if (level >= 2) {
        const interval = (b - a) / n,
          v = u - interval * 0.5 + 0.15;
        box(out, 'trim', v - 0.12, v + 0.12, d - 0.045, d + 0.124, 6.67, 11.13, C.limestone);
        box(out, 'trim', v - 0.12, v + 0.12, d - 0.045, d + 0.124, 12.55, 17.23, C.limestone);
        box(out, 'trim', u - w * 0.55, u + w * 0.55, d, d + 0.132, 12.22, 12.57, C.sunk);
        if (level === 3 && i + 1 < n)
          medallion(out, u + interval * 0.49, 10.92, d + 0.138, 0.24, level, false);
      }
    }
    if (level >= 2) {
      const step = (b - a) / n;
      for (let i = 0; i <= n; i++) {
        const x = a + i * step;
        const left = Math.max(a + 0.08, x - 0.43),
          right = Math.min(b - 0.08, x + 0.43);
        for (let j = 0; j < 8; j++) {
          const y = 0.65 + j * 0.59;
          box(out, 'stone', left, right, d + 0.015, d + 0.105, y, y + 0.43, C.base);
        }
      }
      for (let i = 0; i < 19; i++) {
        const u = mix(a, b, (i + 0.5) / 19);
        box(out, 'frieze', u - 0.18, u + 0.18, d + 0.035, d + 0.13, 5.56, 5.79, C.umber);
      }
    }
  }
  for (const sign of [-1, 1]) {
    const u = sign * (sign === 1 ? 34.44 : 34.07),
      d = -1.08;
    baseDoor(out, u, 0.34, d + 0.061, level, false);
    pane(out, F, u, 6.95, 1.81, 3.97, d + 0.07, level, { archRise: 0.93, big: level === 3 });
    pane(out, F, u, 12.59, 2.02, 4.11, d + 0.06, level, { archRise: 1.07 });
    for (const e of [-1, 1]) {
      const v = u + e * 2.89;
      box(out, 'plaster', v - 0.44, v + 0.44, d - 0.18, d + 0.24, 6.13, 18.53, C.limestone);
      if (level >= 2)
        for (let i = 0; i < 8; i++) {
          const y = 0.65 + i * 0.62;
          box(out, 'stone', v - 0.49, v + 0.49, d - 0.13, d + 0.18, y, y + 0.38, C.base);
        }
    }
    pediment(out, u, 3.57, 18.92, 20.48, d + 0.37, level);
  }
}

const strokes = {
  A: ['042044', '1232'],
  C: ['401001031444'],
  D: ['04003041433404'],
  E: ['40000444', '0232'],
  I: ['0444', '0040', '2024'],
  N: ['04004440'],
  O: ['103041433414030110'],
  P: ['040030413202'],
  Q: ['103041433414030110', '2344'],
  R: ['040030413202', '2244'],
  S: ['401001112243341404'],
  T: ['0040', '2024'],
  U: ['000314344340'],
  V: ['002440'],
  X: ['0044', '0440'],
};
const motto = 'CONCORDIA RES PARVAE CRESCUNT';
function letters(out) {
  // Letterforms are modeled as narrow bronze strokes on the central tablet.
  const size = 0.297,
    step = 0.302,
    length = step * (motto.length - 1),
    y = 18.85;
  for (const [i, l] of Array.from(motto).entries()) {
    const u = i * step - length * 0.5;
    for (const stroke of strokes[l] ?? []) {
      const run = Array.from({ length: stroke.length / 2 }, (_, j) => [
        +stroke[2 * j] / 4,
        +stroke[2 * j + 1] / 4,
      ]);
      for (let j = 1; j < run.length; j++) {
        const p = ([a, b]) => P(u + size * a, y + size * (1 - b), 0.746);
        if (run[j][0] !== run[j - 1][0] || run[j][1] !== run[j - 1][1])
          beam(out, 'iron', p(run[j - 1]), p(run[j]), 0.018, 0.021, C.gold);
      }
    }
  }
}

function central(out, level) {
  const y0 = 12.46,
    y1 = 17.46;
  for (const u of [-8.57, 8.53]) {
    pane(out, F, u, 7.07, 2.25, 3.95, 0.105, level, { archRise: 1.02 });
    pane(out, F, u, 12.63, 2.32, 4.27, 0.099, level, { archRise: 1.12, color: C.light });
  }
  box(out, 'plaster', -7.12, 7.1, -0.26, 0.62, 11.89, 19.66, C.wall);
  for (const u of [-2.74, 0, 2.72]) {
    pane(out, F, u, 6.85, 1.71, 2.83, 0.11, level, { flat: true });
    if (level >= 1) medallion(out, u, 10.53, 0.12, 0.63, level, true);
  }
  pane(out, F, -0.04, y0, 7.48, y1 - y0, 0.642, level, {
    big: true,
    archRise: 1.04,
    color: C.light,
  });
  simpleBand(out, -4.35, 4.29, 12.11, 12.36, 0.61, C.pale);
  if (level >= 1) {
    for (const [i, u] of [-5.76, -4.56, 4.49, 5.7].entries()) {
      box(out, 'trim', u - 0.41, u + 0.41, 0.55, 1.28, 13.02, 13.25, C.limestone);
      figure(out, u, 1.1, 13.18, 4.62, i, level);
      box(out, 'trim', u - 0.46, u + 0.46, 0.51, 1.31, 17.78, 18.08, C.pale);
    }
    simpleBand(out, -7.1, 7.08, 18.42, 18.59, 0.63, C.limestone);
  }
  box(out, 'frieze', -4.69, 4.73, 0.622, 0.727, 18.73, 19.24, C.umber);
  if (level === 3) letters(out);
  pediment(out, 0, 7.33, 19.65, Y.centralPeak, 0.74, level, true);
  lathe(
    out,
    'trim',
    xz(0, 0.46),
    [
      [23.07, 0.3, 0.22],
      [23.43, 0.35, 0.23],
      [23.83, 0.21, 0.18],
      [23.97, 0.038, 0.032],
    ],
    level === 3 ? 10 : 6,
    C.limestone,
  );
}

function otherFacade(out, level) {
  if (level === 0) return;
  const [u, v] = site.threshold.accessibleUv;
  const rearEntry = xz(u, v);
  const side = [
    { face: wallFace(xz(38.63, -1.21), xz(38, -50.75)), n: 11 },
    { face: wallFace(xz(-38.18, -51.4), xz(-38.36, -1.31)), n: 11 },
    { face: wallFace(xz(37.4, -51.35), xz(-37.65, -51.3)), n: 16, rear: true },
  ];
  for (const { face: f, n, rear } of side) {
    const dx = rearEntry[0] - f.origin[0],
      dz = rearEntry[1] - f.origin[1];
    const opening = dx * f.along[0] + dz * f.along[1];
    for (const u of bayCenters(0.64, f.length - 0.64, n)) {
      const d = rear ? 0.13 : 0.31;
      if (!rear || Math.abs(u - opening) > 2.1)
        pane(out, f, u, 1.47, 1.36, 2.64, d, level, { flat: true });
      pane(out, f, u, 7.06, 1.56, 3.38, d, level, { flat: level < 3, archRise: 0.65 });
      pane(out, f, u, 12.69, 1.63, 3.45, d, level, {
        flat: level < 3,
        archRise: 0.65,
        color: C.blue,
      });
    }
  }
  const rear = facade(rearEntry, [-F.along[0], -F.along[1]]);
  pane(out, rear, 0, 0.16, 2.24, 3.67, 0.092, level, { door: true, flat: true, big: level >= 2 });
  if (level >= 2) fbox(out, 'stone', rear, -1.46, 1.46, 0.025, 0.18, -0.11, 0.69, C.granite);
}

function roof(out, level) {
  const [a, b, c, d] = site.roofBounds;
  const outer = [
      [a, c],
      [b, c],
      [b, d],
      [a, d],
    ],
    // Perimeter slopes rise over a uniform band of one fifth of the shorter roof span.
    inset = 0.2 * Math.min(b - a, d - c),
    inner = [
      [a + inset, c + inset],
      [b - inset, c + inset],
      [b - inset, d - inset],
      [a + inset, d - inset],
    ];
  const wells = site.roofWells.map((w) => rect(w.box));
  const top = Y.roofTop;
  const low = Y.eave + 0.07;
  roofCap(out, 'roof', level === 0 ? site.sky : site.outline, low, C.zinc, wells);
  roofCap(
    out,
    'roof',
    inner.map(([u, v]) => xz(u, v)),
    top,
    C.zinc,
    wells,
  );
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    const [A, B, C0, D] = [outer[i], outer[j], inner[j], inner[i]];
    const at = ([u, v], y) => P(u, y, v);
    quad4(
      out,
      'roof',
      at(B, low),
      at(A, low),
      at(D, top),
      at(C0, top),
      i % 2 ? C.zincLight : C.zinc,
    );
    if (level >= 2)
      beam(out, 'roof', at(A, low + 0.037), at(D, top + 0.045), 0.155, 0.111, C.zincLight);
  }
  for (const [i, w] of site.roofWells.entries()) {
    const R = outwardRing(wells[i]);
    const [l, r, v, V] = w.box;
    if (w.kind === 'court') {
      roofCap(out, 'stone', R, w.cap, C.granite);
      for (let j = 0; j < R.length; j++) {
        const a = R[j],
          b = R[(j + 1) % R.length];
        quad4(
          out,
          'plaster',
          lifted(b, w.cap),
          lifted(a, w.cap),
          lifted(a, top),
          lifted(b, top),
          C.base,
        );
      }
      if (level >= 2) {
        const f = wallFace(xz(l, v), xz(l, V));
        for (const u of bayCenters(0.23, f.length - 0.23, 5))
          pane(out, f, u, w.cap + 1.25, 1.27, 2.87, 0.063, level, { flat: true });
      }
      continue;
    }
    const y = top + 0.09,
      peak = y + w.height;
    const ridge = (l + r) / 2;
    box(out, 'iron', l, r, v, V, y - 0.24, y + 0.04, C.blackened);
    quad4(out, 'glass', P(l, y, v), P(l, y, V), P(ridge, peak, V), P(ridge, peak, v), C.cyan);
    quad4(out, 'glass', P(r, y, V), P(r, y, v), P(ridge, peak, v), P(ridge, peak, V), C.light);
    tri(out, 'glass', P(r, y, v), P(l, y, v), P(ridge, peak, v), C.blue);
    tri(out, 'glass', P(l, y, V), P(r, y, V), P(ridge, peak, V), C.blue);
    if (level >= 1) {
      beam(out, 'iron', P(ridge, peak, V), P(ridge, peak, v), 0.15, 0.17, C.blackened);
      for (const at of bayCenters(v, V, level === 3 ? 10 : 6)) {
        beam(out, 'iron', P(l, y, at), P(ridge, peak, at), 0.083, 0.073, C.blackened);
        beam(out, 'iron', P(ridge, peak, at), P(r, y, at), 0.083, 0.073, C.blackened);
      }
    }
  }
  // Six stacks on the top line of the front slope, three per side at quarter points of each half.
  for (const k of [-3, -2, -1, 1, 2, 3]) {
    const u = (a + b) / 2 + ((b - a) / 8) * k,
      s = d - inset;
    box(out, 'stone', u - 0.43, u + 0.43, s - 0.535, s + 0.535, 21.51, 22.83, C.shade);
    box(out, 'iron', u - 0.54, u + 0.54, s - 0.63, s + 0.63, 22.83, 22.99, C.blackened);
  }
  if (level >= 1)
    for (const { a, b, n } of bays)
      for (const u of bayCenters(a, b, n)) {
        const v0 = d - 4.0,
          v1 = d - 5.63;
        const at = (u, v) => P(u, low + ((d - v) / inset) * (top - low) + 0.065, v);
        const width = 0.74;
        quad4(
          out,
          'glass',
          at(u - width, v0),
          at(u + width, v0),
          at(u + width, v1),
          at(u - width, v1),
          C.blue,
        );
        if (level >= 2)
          for (const v of [v0, v1])
            beam(out, 'iron', at(u - width, v), at(u + width, v), 0.06, 0.065, C.blackened);
      }
}

function build(builder, level) {
  const out = withFootprintCaps(builder);
  const low = level === 0 ? site.sky : site.foundation;
  const body = level === 0 ? site.sky : site.lower;
  const ring = level === 0 ? site.sky : site.outline;
  extrude(out, 'stone', low, -1.6, Y.sill, C.granite, { top: false });
  extrude(out, 'plaster', body, Y.sill, Y.lowerRoof, C.base, { top: false });
  extrude(out, 'plaster', ring, Y.lowerRoof, Y.eave, C.wall, { top: false });
  facadeBands(out, level);
  portal(out, level);
  central(out, level);
  northFenestra(out, level);
  otherFacade(out, level);
  roof(out, level);
}
export const buildMaster = (out) => build(out, 3);
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
