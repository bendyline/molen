import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { cleanRing } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { loft } from '../../../../../structure-catalog/surveyed-church-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  concrete: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.95 },
  wall: { slot: 'wall', graph: 'concrete_panel', roughness: 0.91 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.79 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.82 },
  glass: { slot: 'window', localRef: 'palette:#edf5f6', roughness: 0.35, metallic: 0.12 },
  screen: { slot: 'window', localRef: 'palette:#e9e9e6', roughness: 0.69 },
  field: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.98 },
  marks: { slot: 'trim', localRef: 'palette:#f5f2e9', roughness: 0.96 },
};

const cream = rgb('e2e4de'),
  steel = rgb('c7d0cc'),
  concrete = rgb('b0b0a8');
const dim = rgb('777a76'),
  white = rgb('ede9d9'),
  glass = rgb('455e68');
const seat = rgb('277d83'),
  faded = rgb('39898e'),
  darkTeal = rgb('285f67'),
  edgeTeal = rgb('397c82');
const green = rgb('548647'),
  greenAlt = rgb('628d4e'),
  blue = rgb('365e77');
const copper = rgb('8c493b'),
  gold = rgb('d5b96e'),
  screen = rgb('213640');
const { center, axis, cross, fieldY } = site;
const TAU = Math.PI * 2;
const H = (y) => y + fieldY;
const xy = (u, v) => [
  center[0] + axis[0] * u + cross[0] * v,
  center[1] + axis[1] * u + cross[1] * v,
];
const P = (u, h, v) => {
  const [x, z] = xy(u, v);
  return [x, H(h), z];
};
const plan = ([x, z]) => [
  (x - center[0]) * axis[0] + (z - center[1]) * axis[1],
  (x - center[0]) * cross[0] + (z - center[1]) * cross[1],
];
const tint = (color, n) => color.map((c) => Math.min(1, c * n));
const mix = (a, b, t) => a + (b - a) * t;
const fp = facade(center, axis);
const at = ([u, v], h) => P(u, h, v);
const rect = (o, slot, a, b, c, d, y, color) =>
  quad4(o, slot, P(a, y, d), P(b, y, d), P(b, y, c), P(a, y, c), color);

const glyphs = {
  A: [
    [
      [0, 0],
      [0.5, 1],
      [1, 0],
    ],
    [
      [0.24, 0.46],
      [0.76, 0.46],
    ],
  ],
  C: [
    [
      [1, 0.88],
      [0.68, 1],
      [0.23, 0.89],
      [0.02, 0.53],
      [0.25, 0.13],
      [0.68, 0.02],
      [1, 0.16],
    ],
  ],
  D: [
    [
      [0, 0],
      [0, 1],
      [0.58, 1],
      [1, 0.75],
      [1, 0.25],
      [0.58, 0],
      [0, 0],
    ],
  ],
  H: [
    [
      [0, 0],
      [0, 1],
    ],
    [
      [1, 0],
      [1, 1],
    ],
    [
      [0, 0.5],
      [1, 0.5],
    ],
  ],
  I: [
    [
      [0.5, 0],
      [0.5, 1],
    ],
  ],
  K: [
    [
      [0, 0],
      [0, 1],
    ],
    [
      [1, 1],
      [0, 0.47],
      [1, 0],
    ],
  ],
  L: [
    [
      [0, 1],
      [0, 0],
      [1, 0],
    ],
  ],
  M: [
    [
      [0, 0],
      [0, 1],
      [0.5, 0.45],
      [1, 1],
      [1, 0],
    ],
  ],
  N: [
    [
      [0, 0],
      [0, 1],
      [1, 0],
      [1, 1],
    ],
  ],
  O: [
    [
      [0.24, 0],
      [0, 0.24],
      [0, 0.77],
      [0.25, 1],
      [0.75, 1],
      [1, 0.77],
      [1, 0.24],
      [0.75, 0],
      [0.24, 0],
    ],
  ],
  P: [
    [
      [0, 0],
      [0, 1],
      [0.77, 1],
      [1, 0.82],
      [1, 0.57],
      [0.77, 0.47],
      [0, 0.47],
    ],
  ],
  R: [
    [
      [0, 0],
      [0, 1],
      [0.76, 1],
      [1, 0.75],
      [0.76, 0.51],
      [0, 0.51],
    ],
    [
      [0.51, 0.51],
      [1, 0],
    ],
  ],
  S: [
    [
      [1, 0.89],
      [0.72, 1],
      [0.3, 1],
      [0.01, 0.79],
      [0.12, 0.61],
      [0.85, 0.42],
      [1, 0.25],
      [0.78, 0],
      [0.24, 0],
      [0, 0.14],
    ],
  ],
  T: [
    [
      [0, 1],
      [1, 1],
    ],
    [
      [0.5, 1],
      [0.5, 0],
    ],
  ],
  U: [
    [
      [0, 1],
      [0, 0.22],
      [0.25, 0],
      [0.75, 0],
      [1, 0.22],
      [1, 1],
    ],
  ],
};

function letters(out, text, transform, height, width, stroke, color) {
  const cell = width / text.length;
  const x0 = -width / 2;
  for (const [i, letter] of Array.from(text).entries()) {
    for (const strokePoints of glyphs[letter] ?? []) {
      for (let j = 1; j < strokePoints.length; j++) {
        const convert = ([x, z]) => [x0 + cell * (i + 0.09 + x * 0.68), z * height];
        const [a, b] = convert(strokePoints[j - 1]),
          [x, z] = convert(strokePoints[j]);
        const span = Math.hypot(x - a, z - b),
          dx = ((b - z) * stroke) / span,
          dz = ((x - a) * stroke) / span;
        quad4(
          out,
          'marks',
          transform(a - dx, b - dz),
          transform(x - dx, z - dz),
          transform(x + dx, z + dz),
          transform(a + dx, b + dz),
          color,
        );
      }
    }
  }
}

function playingField(out, mesh, level) {
  extrude(mesh, 'concrete', site.fieldDeck, H(-2.35), H(-0.025), dim);
  const count = [6, 10, 14, 18][level];
  for (let i = 0; i < count; i++)
    rect(
      out,
      'field',
      mix(-56.19, 56.19, i / count),
      mix(-56.19, 56.19, (i + 1) / count),
      -26.16,
      26.16,
      0.008,
      i % 2 ? green : greenAlt,
    );
  const line = (a, b, c, d) => rect(out, 'marks', a, b, c, d, 0.028, white);
  const w = 24.384,
    goal = 45.72,
    end = 54.864;
  for (const sign of [-1, 1]) {
    const [a, b] = [sign * goal, sign * end].sort((a, b) => a - b);
    rect(out, 'field', a, b, -w, w, 0.017, darkTeal);
    line(sign * end - 0.065, sign * end + 0.065, -w, w);
    if (level > 0) {
      const text = sign < 0 ? 'MIAMI' : 'DOLPHINS';
      letters(
        out,
        text,
        (u, v) => P(sign * (50.1 + v - 2.1), 0.034, sign * u),
        3.6,
        34.4,
        0.18,
        white,
      );
      const x = sign * 56.17;
      beam(out, 'marks', P(sign * 58.23, 0.03, 0), P(x, 3.05, 0), 0.19, 0.19, gold);
      beam(out, 'marks', P(x, 3.05, -2.82), P(x, 3.05, 2.82), 0.11, 0.11, gold);
      for (const d of [-2.82, 2.82])
        beam(out, 'marks', P(x, 3.05, d), P(x, 11.45, d), 0.092, 0.092, gold);
    }
  }
  for (const sign of [-1, 1]) line(-end, end, sign * w - 0.07, sign * w + 0.07);
  for (let yard = -50; yard <= 50; yard += level === 0 ? 10 : 5) {
    const u = yard * 0.9144;
    line(u - 0.062, u + 0.062, -w, w);
  }
  if (level > 1)
    for (let yard = -49; yard < 50; yard++) {
      const u = yard * 0.9144;
      if (yard % 5 === 0) continue;
      for (const d of [-22.92, -2.82, 2.82, 22.92]) line(u - 0.058, u + 0.058, d - 0.27, d + 0.27);
    }
}

function contour([x, z, r], level) {
  const n = [2, 4, 7, 9][level],
    m = [2, 4, 6, 7][level],
    k = [1, 2, 3, 4][level];
  const points = [];
  const line = (a, b, count) => {
    for (let i = 0; i < count; i++)
      points.push([mix(a[0], b[0], i / count), mix(a[1], b[1], i / count)]);
  };
  const arc = (ox, oz, start) => {
    for (let i = 0; i < k; i++) {
      const a = start - ((Math.PI / 2) * i) / k;
      points.push([ox + r * Math.cos(a), oz + r * Math.sin(a)]);
    }
  };
  line([-x + r, z], [x - r, z], n);
  arc(x - r, z - r, Math.PI / 2);
  line([x, z - r], [x, -z + r], m);
  arc(x - r, -z + r, 0);
  line([x - r, -z], [-x + r, -z], n);
  arc(-x + r, -z + r, -Math.PI / 2);
  line([-x, -z + r], [-x, z - r], m);
  arc(-x + r, z - r, -Math.PI);
  return points;
}

function around(out, slot, ringA, yA, ringB, yB, color) {
  for (let i = 0; i < ringA.length; i++) {
    const j = (i + 1) % ringA.length;
    quad4(out, slot, at(ringA[i], yA), at(ringA[j], yA), at(ringB[j], yB), at(ringB[i], yB), color);
  }
}

function lowerBowl(out, level) {
  for (const [i, tier] of site.tiers.entries()) {
    const [lo, hi] = tier.heights;
    const near = contour(tier.near, level),
      far = contour(tier.far, level);
    around(out, 'concrete', far, hi, near, lo, concrete);
    if (level > 1) around(out, 'wall', far, lo - 2.7, far, hi, dim);
    const rows = level === 3 ? tier.rows : [1, 3, Math.ceil(tier.rows * 0.63)][level];
    for (let row = 0; row < rows; row++) {
      const t = (row + 0.91) / rows,
        s = (row + 0.19) / rows;
      const inner = contour(
        tier.near.map((v, j) => mix(v, tier.far[j], s)),
        level,
      );
      const outer = contour(
        tier.near.map((v, j) => mix(v, tier.far[j], t)),
        level,
      );
      const y = mix(lo, hi, t) + 0.13;
      const place = (a, b, t, h) =>
        at(
          a.map((x, i) => mix(x, b[i], t)),
          h,
        );
      for (let j = 0; j < near.length; j++) {
        const k = (j + 1) % near.length;
        const width = Math.hypot(inner[j][0] - inner[k][0], inner[j][1] - inner[k][1]);
        const gap = Math.min(0.17, (level === 3 ? 0.52 : 0.46) / width);
        const color = j % 3 === 0 || row % 7 === 0 ? faded : seat;
        const a = place(outer[j], outer[k], gap, y),
          b = place(outer[j], outer[k], 1 - gap, y);
        const c = place(inner[j], inner[k], 1 - gap, y),
          d = place(inner[j], inner[k], gap, y);
        quad4(out, 'steel', a, b, c, d, color);
        if (level > 1)
          quad4(
            out,
            'steel',
            [d[0], d[1] - 0.24, d[2]],
            [c[0], c[1] - 0.24, c[2]],
            c,
            d,
            tint(color, 0.79),
          );
      }
    }
    if (i < site.tiers.length - 1) {
      const next = contour(site.tiers[i + 1].near, level);
      const y = site.tiers[i + 1].heights[0] - 0.24;
      around(out, 'wall', next, y, far, hi - 0.25, dim);
      if (level > 0) around(out, 'steel', far, hi - 0.48, far, hi + 0.44, edgeTeal);
    }
  }
  const edge = contour([64.19, 33.07, 9.83], level);
  around(out, 'steel', edge, 1.19, edge, -0.26, edgeTeal);
}

function envelope(out, mesh, level) {
  const outer = contour([111.4, 105.3, 28.5], level);
  const inner = contour([88.9, 69.6, 18.1], level);
  for (const [j, y] of [1.26, 8.92, 16.4, 24.48, 32.38].entries()) {
    if (level === 0 && j !== 0 && j !== 4) continue;
    if (level === 1 && j % 2) continue;
    around(out, 'concrete', outer, y, inner, y, concrete);
    around(out, 'wall', outer, y - 0.78, outer, y, concrete);
    if (level > 1) around(out, 'steel', outer, y + 0.51, outer, y + 1.06, dim);
  }
  if (level > 0)
    for (let i = 0; i < outer.length; i += level === 1 ? 2 : 1) {
      const a = outer[i],
        b = inner[i];
      beam(out, 'concrete', at(a, -1.82), at(a, 34.2), 0.88, 1.1, concrete);
      if (level > 1 && i % 2 === 0)
        beam(out, 'steel', at(a, 15.58), at(b, 24.16), 0.32, 0.42, cream);
    }
  extrude(mesh, 'wall', site.utility, H(-1.63), H(10.25), concrete);
  for (const v of [-106.7, 106.7]) {
    const f = facade(xy(0, v), v > 0 ? axis : axis.map((n) => -n));
    fbox(out, 'wall', f, -78.6, 78.6, H(3.32), H(18.4), -10.6, 0.15, dim);
    fbox(out, 'glass', f, -77.8, 77.8, H(5.08), H(17.65), 0.16, 0.26, glass);
    fbox(out, 'wall', f, -79.45, 79.45, H(18.42), H(19.16), -11.02, 0.73, concrete);
    if (level < 1) continue;
    for (let u = -76.8; u <= 77; u += level === 1 ? 9.7 : 3.1)
      fbox(out, 'steel', f, u - 0.13, u + 0.13, H(4.96), H(18.13), 0.23, 0.86, copper);
  }
  if (level < 1) return;
  for (const [u, v, angle] of [
    [-105, -97, 0.62],
    [105, -97, Math.PI - 0.62],
    [-105, 99, -0.62],
    [105, 99, Math.PI + 0.62],
  ]) {
    const count = level === 1 ? 6 : 19;
    const rad = 17.5;
    const ramp = (t, r, y) =>
      P(u + Math.cos(angle + t * TAU * 0.82) * r, y, v + Math.sin(angle + t * TAU * 0.82) * r);
    for (let i = 0; i < count; i++) {
      const a = i / count,
        b = (i + 1) / count,
        low = 1.05 + a * 12.5,
        high = 1.05 + b * 12.5;
      const A = ramp(a, rad, low),
        B = ramp(b, rad, high),
        C = ramp(b, rad - 5.4, high),
        D = ramp(a, rad - 5.4, low);
      tri(out, 'concrete', A, C, B, concrete);
      tri(out, 'concrete', A, D, C, concrete);
      quad4(out, 'wall', A, B, ramp(b, rad, high - 0.52), ramp(a, rad, low - 0.52), dim);
      if (i % 3 === 0)
        beam(
          out,
          'concrete',
          ramp(a, rad - 1.1, -1.52),
          ramp(a, rad - 1.1, low),
          0.72,
          0.74,
          concrete,
        );
    }
  }
}

const roofHeight = ([u, v]) => 59.86 + v * 0.009 + u * 0.004;
const circle = (u, v, r, count, reverse = false) =>
  Array.from({ length: count }, (_, i) => {
    const a = ((reverse ? -1 : 1) * i * TAU) / count;
    return [u + r * Math.cos(a), v + r * Math.sin(a)];
  });
function disc(out, slot, u, v, r, level, elevation, color) {
  const ring = circle(u, v, r, [8, 16, 22, 30][level], true);
  for (let i = 0; i < ring.length; i++)
    tri(
      out,
      slot,
      P(u, elevation(u, v), v),
      at(ring[i], elevation(...ring[i])),
      at(ring[(i + 1) % ring.length], elevation(...ring[(i + 1) % ring.length])),
      color,
    );
}

function cover(out, mesh, level) {
  const outer = outwardRing(cleanRing(site.outline));
  const opening = site.openingPlan;
  const inset = opening.map(([u, v]) => [
    u + Math.sign(u + 4) * 15.1,
    v + Math.sign(v - 1) * 14.08,
  ]);
  const rim = inset.map(([u, v]) => xy(u, v));
  const worldY = (p) => H(roofHeight(plan(p)));
  const cap = (slot, ring, holes, delta, normal, color) =>
    mesh.addCap(
      slot,
      'palette:#ffffff',
      ring,
      holes,
      (p) => worldY(p) + delta,
      normal,
      (p) => p,
      color,
    );
  if (!cap('roof', outer, [rim], 0, [0, 1, 0], cream)) throw Error('Canopy roof cap failed');
  if (!cap('glass', rim, [site.opening], 0.038, [0, 1, 0], rgb('8db7c9')))
    throw Error('Canopy skylight cap failed');
  if (!cap('roof', outer, [site.opening], -2.11, [0, -1, 0], tint(steel, 0.81)))
    throw Error('Canopy soffit cap failed');
  for (const ring of [outer, outwardRing(site.opening).reverse()]) {
    for (const [i, a] of ring.entries()) {
      const b = ring[(i + 1) % ring.length];
      const A = [a[0], worldY(a), a[1]],
        B = [b[0], worldY(b), b[1]];
      quad4(out, 'steel', [a[0], A[1] - 2.12, a[1]], [b[0], B[1] - 2.12, b[1]], B, A, cream);
    }
  }
  for (const v of [-85, 86.2]) {
    const u = -6.2;
    disc(out, 'marks', u, v, 17.85, level, (x, z) => roofHeight([x, z]) + 0.061, gold);
    disc(out, 'marks', u, v, 16.93, level, (x, z) => roofHeight([x, z]) + 0.081, blue);
    if (level > 0) {
      const direction = v < 0 ? -1 : 1;
      const writing = (a, b) => {
        const x = u + a * direction,
          z = v - b * direction;
        return P(x, roofHeight([x, z]) + 0.112, z);
      };
      letters(out, 'HARD ROCK', writing, 7.2, 70.5, 0.47, gold);
      if (level > 1)
        letters(out, 'STADIUM', (x, z) => writing(x, z - 9.7), 3.84, 26.2, 0.23, white);
    }
  }
  if (level === 0) return;
  for (const [i, a] of opening.entries()) {
    const b = opening[(i + 1) % opening.length];
    const section = (t, y) => {
      const u = mix(a[0], b[0], t),
        v = mix(a[1], b[1], t);
      return P(u, roofHeight([u, v]) + y, v);
    };
    const rise = (t) => 2.1 + 6.15 * Math.sin(Math.PI * t);
    beam(out, 'steel', section(0, -3), section(1, -3), 0.29, 0.36, steel);
    const sections = [0, 6, 12, 21][level];
    for (let j = 0; j < sections; j++) {
      const s = j / sections,
        t = (j + 1) / sections;
      beam(out, 'steel', section(s, rise(s)), section(t, rise(t)), 0.23, 0.28, cream);
      if (level > 1 || j % 2 === 0)
        beam(out, 'steel', section(s, -3), section(s, rise(s)), 0.16, 0.19, steel);
      if (level > 1) beam(out, 'steel', section(s, -3), section(t, -0.34), 0.14, 0.15, steel);
    }
  }
}

function towers(out, level) {
  for (const { u, v, y, height } of site.masts) {
    const f = facade(xy(u, v), axis);
    const baseY = roofHeight([u, v]);
    fbox(out, 'concrete', f, -4.27, 4.27, y - 1.55, H(baseY - 0.7), -4.77, 4.77, concrete);
    disc(out, 'glass', u, v, 11.55, level, (x, z) => roofHeight([x, z]) + 0.064, rgb('8aabb0'));
    const ring = circle(u, v, 4.12, level === 0 ? 4 : 8).map(([x, z]) => xy(x, z));
    loft(
      out,
      'steel',
      ring,
      [
        [H(baseY + 0.17), 1],
        [H(76.52), 0.64],
        [H(96.47), 0.3],
        [H(103.15), 0.152],
        [H(107.62), 0.057],
        [H(height), 0.034],
      ],
      cream,
      true,
    );
    if (level < 1) continue;
    const sx = Math.sign(u),
      sv = Math.sign(v);
    const offsets = level > 1 ? [13.7, 31.2, 56.3, 73.4] : [23.2, 53.1];
    for (const k of offsets)
      for (const [x, z] of [
        [u - sx * k, v + sv * 22.3],
        [u + sx * 29.77, v - sv * k],
      ]) {
        beam(
          out,
          'steel',
          P(u, 103.23, v),
          P(x, roofHeight([x, z]) + 0.03, z),
          0.091,
          0.093,
          steel,
        );
      }
  }
}

function screens(out, level) {
  for (const b of site.boards) {
    const u = -b.u,
      v = -b.v,
      r = Math.hypot(u, v);
    const along = [axis[0] * (v / r) - cross[0] * (u / r), axis[1] * (v / r) - cross[1] * (u / r)];
    const f = facade(xy(b.u, b.v), along),
      w = b.width * 0.5;
    for (const x of [-w * 0.62, w * 0.62])
      beam(
        out,
        'steel',
        f.P(x, H(b.h + 7.1), -0.68),
        f.P(x, H(roofHeight([b.u, b.v]) - 0.83), -2.95),
        0.67,
        0.77,
        steel,
      );
    fbox(out, 'steel', f, -w, w, H(b.h), H(b.h + 10.8), -1.05, 0.18, dim);
    fbox(out, 'screen', f, -w + 0.42, w - 0.42, H(b.h + 0.43), H(b.h + 10.27), 0.19, 0.27, screen);
    if (level > 1)
      for (let i = 1; i <= 6; i++) {
        const y = H(b.h + 1.2 + i * 1.04);
        quad4(
          out,
          'screen',
          f.P(-w + 0.49, y, 0.277),
          f.P(w - 0.49, y, 0.277),
          f.P(w - 0.49, y + 0.019, 0.277),
          f.P(-w + 0.49, y + 0.019, 0.277),
          glass,
        );
      }
  }
}

function build(out, level) {
  const mesh = withFootprintCaps(out);
  playingField(out, mesh, level);
  lowerBowl(out, level);
  envelope(out, mesh, level);
  cover(out, mesh, level);
  towers(out, level);
  screens(out, level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
