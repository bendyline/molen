import {
  beam,
  beamPath,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  facade,
  fan,
  fbox,
  quad4,
  rgb,
  roundArch,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_granite', roughness: 0.96 },
  cut: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.94 },
  clay: { slot: 'roof', graph: 'clay_fired', roughness: 0.95 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.89 },
};
const C = {
  stone: rgb('ada79b'),
  cut: rgb('bcb8aa'),
  stoneDark: rgb('827e70'),
  roof: rgb('a27d66'),
  oldRoof: rgb('a18b75'),
  iron: rgb('49433c'),
  trim: rgb('5c5549'),
};
const {
  left,
  right,
  front,
  axes: { u, v },
} = site;
const F = facade([0, front], [1, 0]);
const niches = [
  [-4.28, 1.99],
  [0, 1.97],
  [4.24, 1.94],
];
const base = -0.47,
  spanDepth = 0.86,
  top = 5.21;
const grade = (x) => 0.38 - (x - left) * (0.615 / (right - left));
function shade(c, i, scale = 0.065) {
  const weight = 1 + scale * ((Math.imul(i + 487, 0x632be59b) >>> 16) / 32768 - 1);
  return c.map((x) => x * weight);
}
function fill(out, key, f, a, b, y, h, d, e, color) {
  if (b - a < 0.005 || h - y < 0.005) return;
  fbox(out, key, f, a, b, y, h, d, e, color, { bottom: true });
}
function vaulted(out, tier) {
  const n = [4, 7, 12, 20][tier];
  const borders = [left, ...niches.flatMap(([x, r]) => [x - r, x + r]), right];
  for (let k = 1; k < borders.length; k += 2) {
    const a = borders[k - 1],
      b = borders[k];
    fill(out, 'cut', F, a, b, base, top, -spanDepth, 0, shade(C.cut, k, 0.045));
    if (tier > 1)
      fill(
        out,
        'cut',
        F,
        a + 0.002,
        b - 0.002,
        base,
        0.13 + grade((a + b) * 0.5),
        -spanDepth - 0.012,
        0.045,
        C.stoneDark,
      );
  }
  for (const [index, [x, w]] of niches.entries()) {
    const spring = 2.83 + 0.32 * grade(x),
      rise = index === 1 ? 1.79 : 1.72;
    const arc = roundArch(w, n).map(([d, h]) => [x + d, spring + (rise * h) / w]);
    for (let j = 1; j < arc.length; j++) {
      const a = arc[j - 1],
        b = arc[j];
      quad4(
        out,
        'stone',
        F.P(...a, 0),
        F.P(...b, 0),
        F.P(b[0], top, 0),
        F.P(a[0], top, 0),
        C.stone,
      );
      quad4(
        out,
        'stone',
        F.P(...b, -spanDepth),
        F.P(...a, -spanDepth),
        F.P(a[0], top, -spanDepth),
        F.P(b[0], top, -spanDepth),
        C.stone,
      );
      quad4(
        out,
        'cut',
        F.P(...a, 0),
        F.P(...a, -spanDepth),
        F.P(...b, -spanDepth),
        F.P(...b, 0),
        shade(C.stoneDark, j, 0.1),
      );
      const p = ([a, b]) => [
        x + (a - x) * (1 + 0.131 / w),
        spring + (b - spring) * (1 + 0.131 / rise),
      ];
      if (tier > 0)
        quad4(
          out,
          'cut',
          F.P(...a, 0.015),
          F.P(...b, 0.015),
          F.P(...p(b), 0.016),
          F.P(...p(a), 0.016),
          shade(C.cut, j + index * 19, 0.115),
        );
    }
  }
  fill(out, 'cut', F, left - 0.075, right + 0.075, 5.12, 5.235, -0.931, 0.074, C.stoneDark);
  fill(out, 'cut', F, left - 0.122, right + 0.122, 5.231, 5.337, -0.952, 0.111, C.cut);
}
function tiledCap(out, tier) {
  const a = left - 0.166,
    b = right + 0.172,
    back = front - 1.035,
    edge = front + 0.178,
    r = (back + edge) * 0.5,
    lo = 5.327,
    hi = 5.646;
  quad4(out, 'clay', [a, lo, edge], [b, lo, edge], [b, hi, r], [a, hi, r], C.roof);
  quad4(out, 'clay', [b, lo, back], [a, lo, back], [a, hi, r], [b, hi, r], C.oldRoof);
  tri(out, 'cut', [a, lo, back], [a, lo, edge], [a, hi, r], C.stoneDark);
  tri(out, 'cut', [b, lo, edge], [b, lo, back], [b, hi, r], C.stoneDark);
  beam(out, 'clay', [a, hi + 0.019, r], [b, hi + 0.019, r], 0.139, 0.114, C.roof);
  if (tier < 2) return;
  const n = tier === 3 ? 63 : 28;
  for (let i = 0; i < n; i++) {
    const x = a + ((b - a) * (i + 0.5)) / n;
    for (const z of [edge, back]) {
      const src = [x, lo + 0.027, z],
        end = [x, hi + 0.029, r];
      beam(out, 'clay', src, end, 0.1, 0.072, shade(i % 4 === 0 ? C.oldRoof : C.roof, i, 0.12));
      if (tier === 3)
        beam(
          out,
          'clay',
          [x + 0.104, lo + 0.019, z],
          [x + 0.104, hi + 0.024, r],
          0.047,
          0.05,
          shade(C.oldRoof, i + 11, 0.087),
        );
    }
  }
}
function grille(out, tier, f, a, b, ground, y) {
  const count = [0, 11, 20, 27][tier],
    d = 0.024;
  for (const h of [ground + 0.092, ground + 0.697, y - 0.232])
    fill(out, 'iron', f, a, b, h - 0.03, h + 0.03, -0.046, 0.021, C.iron);
  for (let i = 0; i <= count; i++) {
    const x = a + ((b - a) * i) / count,
      j = y + (i % 4 === 0 ? 0.036 : 0),
      w = i === 0 || i === count ? 0.03 : 0.017;
    fill(out, 'iron', f, x - w, x + w, ground + 0.043, j, -w, 0.026, C.iron);
    if (tier > 1) {
      const U = f.P(x, j + 0.104, d),
        L = f.P(x - 0.035, j - 0.067, d),
        R = f.P(x + 0.035, j - 0.067, d);
      tri(out, 'iron', L, R, U, C.trim);
    }
    if (i === count || tier < 2) continue;
    const next = a + ((b - a) * (i + 1)) / count;
    beam(
      out,
      'iron',
      f.P(x, ground + 0.59, 0.006),
      f.P(next, ground + 0.72, 0.006),
      0.016,
      0.018,
      C.iron,
    );
    beam(
      out,
      'iron',
      f.P(x, ground + 0.72, 0.006),
      f.P(next, ground + 0.59, 0.006),
      0.016,
      0.018,
      C.iron,
    );
  }
}
function gates(out, tier) {
  if (tier === 0) return;
  for (const [x, r] of [niches[0], niches[2]])
    grille(
      out,
      tier,
      facade([x, front - 0.724], [1, 0]),
      -r + 0.059,
      r - 0.059,
      grade(x),
      2.93 + 0.24 * grade(x),
    );
  // The actual middle gates rest open alongside the jambs, aligned with the forecourt route.
  for (const side of [-1, 1]) {
    const x = side * 1.924;
    const f = facade([x, front - 0.54], [0, -1]);
    grille(out, tier, f, 0, 1.88, grade(x) + 0.065, 2.975);
  }
  const decorative = facade([0, front - 0.669], [1, 0]);
  fill(out, 'iron', decorative, -1.91, 1.91, 2.86, 2.928, -0.057, 0.041, C.iron);
  for (const side of [-1, 1]) {
    const path = [
      [0, 3.39],
      [0.29, 3.42],
      [0.54, 3.25],
      [0.72, 3.0],
      [0.94, 2.91],
      [1.25, 2.93],
      [1.49, 3.08],
      [1.48, 3.211],
      [1.37, 3.228],
    ];
    beamPath(
      out,
      'iron',
      path.map(([x, y]) => decorative.P(side * x, y, 0.031)),
      0.058,
      0.062,
      C.iron,
    );
    if (tier > 1) {
      const spiral = Array.from({ length: tier === 3 ? 28 : 15 }, (_, i) => {
        const angle = (i / (tier === 3 ? 27 : 14)) * Math.PI * 3.83;
        const k = 0.222 * (1 - i / (tier === 3 ? 29 : 16));
        return decorative.P(
          side * (0.497 + Math.cos(angle) * k),
          3.095 + Math.sin(angle) * k,
          0.042,
        );
      });
      beamPath(out, 'iron', spiral, 0.028, 0.039, C.trim);
    }
  }
  const shield = [
    [-0.34, 3.82],
    [-0.31, 3.52],
    [-0.2, 3.42],
    [0, 3.36],
    [0.2, 3.42],
    [0.31, 3.52],
    [0.34, 3.82],
    [0.27, 3.94],
    [-0.27, 3.94],
  ];
  fan(
    out,
    'iron',
    shield.map((p) => decorative.P(...p, 0.102)),
    C.iron,
  );
  fan(
    out,
    'iron',
    shield.toReversed().map((p) => decorative.P(...p, -0.048)),
    C.iron,
  );
  if (tier > 1) {
    const k = 24;
    const circle = Array.from({ length: k }, (_, i) => {
      const a = (2 * Math.PI * i) / k;
      return decorative.P(0.16 * Math.cos(a), 3.64 + 0.16 * Math.sin(a), 0.105);
    });
    beamPath(out, 'iron', circle, 0.031, 0.037, C.trim, true);
    beam(
      out,
      'iron',
      decorative.P(0, 3.51, 0.115),
      decorative.P(0, 3.774, 0.115),
      0.026,
      0.03,
      C.trim,
    );
    beam(
      out,
      'iron',
      decorative.P(-0.13, 3.642, 0.116),
      decorative.P(0.13, 3.642, 0.116),
      0.027,
      0.03,
      C.trim,
    );
  }
  fill(out, 'iron', decorative, -0.37, 0.37, 3.941, 4.013, -0.079, 0.102, C.iron);
  for (const [i, x] of [-0.323, -0.179, 0, 0.179, 0.323].entries()) {
    beam(
      out,
      'iron',
      decorative.P(x * 0.79, 3.998, 0.062),
      decorative.P(x, 4.142 + (i === 2 ? 0.077 : 0), 0.063),
      0.062,
      0.075,
      C.iron,
    );
  }
}
function build(out, tier) {
  const q = ([x, y, z]) => [x * u[0] + z * v[0], y, x * u[1] + z * v[1]];
  const m = {
    addTriangle: (s, r, p, n, uv, c) => out.addTriangle(s, r, p.map(q), q(n), uv, c),
    addQuad: (s, r, p, n, uv, c) => out.addQuad(s, r, p.map(q), q(n), uv, c),
    addConvexPolygon: (s, r, p, n, uv, c) => out.addConvexPolygon(s, r, p.map(q), q(n), uv, c),
  };
  vaulted(m, tier);
  tiledCap(m, tier);
  gates(m, tier);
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
export function buildMaster(out) {
  buildCloseup(out);
}
