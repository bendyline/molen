/** National Museum of Mali, Bamako: low ochre galleries with round corner towers, white arched windows and clay spouts, grouped like a village round open ground. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  clay: { slot: 'wall', graph: 'plaster_lime', roughness: 0.92, metallic: 0 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.94, metallic: 0 },
  trim: {
    slot: 'trim',
    localRef: 'palette:#ffffff',
    name: 'Window surrounds, spouts and gates',
    roughness: 0.82,
    metallic: 0,
  },
  window: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Dark openings',
    roughness: 0.45,
    metallic: 0,
  },
};
const OCHRE = rgb('d6b071'),
  FOOT = rgb('b08f5e'),
  ROOF = rgb('b9a789'),
  WHITE = rgb('dedbd0'),
  CLAY = rgb('a2593f'),
  IRON = rgb('6a4a34'),
  DARK = rgb('3b3a36');

/** Mapped outlines, meters east and south of the anchor. */
const OLD = [
  [-7.22, 6.1],
  [6.53, -7.11],
  [1.64, -12.73],
  [-1.88, -10.16],
  [-7.37, -15.31],
  [-9.36, -15.31],
  [-12.88, -12.73],
  [-13.95, -14.09],
  [-9.67, -17.9],
  [-4.78, -17.59],
  [-4.78, -21.99],
  [-11.83, -22.37],
  [-11.74, -24.15],
  [-9.93, -24.49],
  [-18.02, -32.08],
  [-16.64, -33.73],
  [-18.79, -35.08],
  [-19.82, -34.05],
  [-19.92, -35.92],
  [-20.77, -37.14],
  [-23.11, -37.79],
  [-25.37, -37.23],
  [-31.2, -42.37],
  [-33.93, -40.12],
  [-37.22, -42.37],
  [-38.82, -41.91],
  [-39.29, -40.31],
  [-38.92, -39.47],
  [-41.08, -36.95],
  [-36.28, -31.99],
  [-36.75, -29.94],
  [-31.67, -26.02],
  [-30.54, -27.05],
  [-27.91, -24.15],
  [-29.61, -22.28],
  [-24.81, -18.54],
  [-30.74, -12.83],
  [-30.17, -11.25],
  [-34.03, -7.79],
  [-35.43, -8.54],
  [-37.32, -8.25],
  [-38.92, -6.67],
  [-38.45, -4.61],
  [-37.12, -3.12],
  [-38.73, -1.81],
  [-41.92, -5.55],
  [-43.8, -6.11],
  [-44.84, -6.21],
  [-45.88, -5.55],
  [-45.88, -4.24],
  [-45.12, -2.84],
  [-49.82, 1.84],
  [-46.71, 5.39],
  [-44.18, 5.58],
  [-40.42, 10.24],
  [-38.25, 9.03],
  [-35.99, 10.81],
  [-38.54, 13.05],
  [-32.14, 17.35],
  [-32.14, 19.32],
  [-28.1, 19.4],
  [-27.82, 16.79],
  [-25.56, 16.69],
  [-25.47, 12.21],
  [-30.46, 11.84],
  [-32.7, 9.97],
  [-31.02, 9.13],
  [-31.02, 7.53],
  [-32.33, 6.5],
  [-34.59, 6.13],
  [-36.75, 6.79],
  [-39.2, 4.08],
  [-36.66, 1.08],
  [-34.5, 1.56],
  [-32.33, 0.15],
  [-31.77, -1.99],
  [-26.97, -3.02],
  [-25.75, -4.89],
  [-26.69, -6.76],
  [-25.09, -8.44],
  [-20.77, -4.61],
  [-16.63, -4.99],
  [-15.78, -4.52],
  [-16.35, -3.02],
  [-16.35, -1.34],
  [-15.68, -0.22],
  [-13.9, 0.15],
  [-12.59, -0.6],
  [-10.89, 0.81],
  [-12.39, 2.49],
  [-9.01, 5.85],
];
const part = (from, to) =>
  from <= to ? OLD.slice(from, to + 1) : [...OLD.slice(from), ...OLD.slice(0, to + 1)];
/** Each block: outline, level of its ground, wall height. Halls are as tall as the photographed gallery, linking parts as tall as its lower neighbor. */
const BLOCKS = [
  { ring: part(17, 32), ground: -0.8, height: 5.8 },
  { ring: [...part(6, 17), ...part(32, 38), OLD[79]], ground: -1, height: 4.9 },
  { ring: part(79, 7).slice(0, -1).concat([OLD[7]]), ground: -0.4, height: 5.8 },
  { ring: [...part(38, 55), ...part(70, 79)], ground: -0.8, height: 5.8 },
  { ring: part(55, 70), ground: -0.2, height: 4.9 },
  {
    ring: [
      [-13.79, -52.48],
      [-5.35, -44.44],
      [-3.63, -45.81],
      [-1.56, -45.47],
      [-0.01, -44.1],
      [-0.45, -42.13],
      [-1.56, -40.84],
      [-5.01, -37.07],
      [-1.64, -33.25],
      [-9.93, -24.49],
      [-18.02, -32.08],
      [-16.64, -33.73],
      [-19.37, -36.89],
      [-17.92, -38.62],
      [-23.36, -44.14],
    ],
    ground: -0.5,
    height: 5.8,
  },
  {
    ring: [
      [-28.44, -56.59],
      [-18.44, -65.49],
      [-15.51, -64.81],
      [-14.65, -62.06],
      [-15, -60.78],
      [-10.34, -56.24],
      [-13.79, -52.48],
      [-23.36, -44.14],
      [-33.08, -54.02],
      [-32.05, -55.9],
      [-30.5, -57.27],
    ],
    ground: -0.8,
    height: 5.8,
  },
  {
    ring: [
      [19.8, -57.14],
      [35.95, -42.5],
      [50.22, -32.37],
      [40.61, -18.18],
      [27.79, -27.73],
      [32.45, -32.66],
      [28.09, -36.42],
      [23.43, -31.21],
      [7.41, -45.1],
    ],
    ground: 2.4,
    height: 5.8,
  },
  {
    ring: [
      [42.82, -14.61],
      [63.29, -15.62],
      [63.77, -6.11],
      [43.29, -5.09],
    ],
    ground: 1.8,
    height: 4.9,
  },
  {
    ring: [
      [28.36, -5.32],
      [40.64, 2.85],
      [38.7, 5.74],
      [57.32, 18.12],
      [46.42, 34.31],
      [41.12, 30.78],
      [46.81, 22.32],
      [44.33, 20.67],
      [34.91, 34.64],
      [25.99, 28.7],
      [36.98, 12.39],
      [33.67, 10.19],
      [22.65, 26.55],
      [15.84, 22.01],
      [24.58, 9.03],
      [20.52, 6.32],
    ],
    ground: 1.1,
    height: 4.9,
  },
  {
    ring: [
      [2.54, 17.81],
      [31.67, 38.08],
      [24.93, 47.67],
      [14.28, 40.27],
      [11.19, 44.67],
      [4, 39.68],
      [1.94, 42.59],
      [-9.36, 34.73],
    ],
    ground: 1.2,
    height: 5.8,
  },
];
/** Gates: a point of the wall that carries one. */
const GATES = [
  [-4.82, -19.8],
  [-25.55, 14.4],
  [-5.7, -28.9],
  [-12, -54.4],
  [25.6, -33.8],
  [43, -10],
  [24.4, 0.5],
  [17, 28],
  [-31, -14.7],
];

const area = (p) =>
  p.reduce((s, [x, z], i) => {
    const [u, v] = p[(i + 1) % p.length];
    return s + x * v - u * z;
  }, 0) / 2;
const inside = ([x, z], p) =>
  p.reduce((hit, a, i) => {
    const b = p[(i + 1) % p.length];
    return a[1] > z !== b[1] > z && x < ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]) + a[0]
      ? !hit
      : hit;
  }, false);
/** A flat face turned toward `want`, whichever way its corners were listed. */
function face(out, slot, points, want, color) {
  const n = normalFor(...points.slice(0, 3)),
    p = n[0] * want[0] + n[1] * want[1] + n[2] * want[2] < 0 ? [...points].reverse() : points;
  if (p.length === 4) quad(out, slot, p, normalFor(...p.slice(0, 3)), color);
  else
    out.addTriangle(
      slot,
      'palette:#ffffff',
      p,
      normalFor(...p),
      [
        [0, 0],
        [1, 0],
        [0.5, 1],
      ],
      color,
    );
}
function cap(out, slot, ring, y, color) {
  const index = earcut(ring.flat());
  for (let i = 0; i < index.length; i += 3)
    face(
      out,
      slot,
      index.slice(i, i + 3).map((k) => [ring[k][0], y, ring[k][1]]),
      [0, 1, 0],
      color,
    );
}
/** Outline moved inward by d, with the corners kept sharp up to a limit. */
function inset(ring, d) {
  const n = ring.length;
  return ring.map((b, i) => {
    const a = ring[(i + n - 1) % n],
      c = ring[(i + 1) % n];
    const u = [b[0] - a[0], b[1] - a[1]],
      v = [c[0] - b[0], c[1] - b[1]],
      lu = Math.hypot(...u),
      lv = Math.hypot(...v);
    const m = [-u[1] / lu, u[0] / lu],
      k = [-v[1] / lv, v[0] / lv],
      s = Math.max(0.35, 1 + m[0] * k[0] + m[1] * k[1]);
    return [b[0] + ((m[0] + k[0]) * d) / s, b[1] + ((m[1] + k[1]) * d) / s];
  });
}
/** Drops corners that turn little or stand close, for the far level. */
const thin = (ring, d) =>
  ring.filter((p, i) => {
    const q = ring[(i + ring.length - 1) % ring.length];
    return Math.hypot(p[0] - q[0], p[1] - q[1]) > d;
  });

function build(out, tier) {
  const blocks = BLOCKS.map((b) => {
    const ring = tier ? b.ring : thin(b.ring, 1.9);
    return { ...b, ring: area(ring) < 0 ? [...ring].reverse() : ring };
  });
  for (const block of blocks) {
    const { ring, ground, height } = block,
      top = ground + height,
      foot = Math.min(ground - 1.8, -0.5),
      n = ring.length;
    const curb = inset(ring, 0.22),
      inner = inset(ring, 0.5);
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n,
        a = ring[i],
        b = ring[j],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]),
        t = [(b[0] - a[0]) / l, (b[1] - a[1]) / l],
        w = [t[1], -t[0]],
        want = [w[0], 0, w[1]];
      const strip = (p, q, y0, r, s, y1, dir, slot, color) =>
        face(
          out,
          slot,
          [
            [p[0], y0, p[1]],
            [q[0], y0, q[1]],
            [s[0], y1, s[1]],
            [r[0], y1, r[1]],
          ],
          dir,
          color,
        );
      if (!tier) {
        strip(a, b, foot, a, b, top, want, 'clay', OCHRE);
        continue;
      }
      strip(a, b, foot, a, b, ground + 0.45, want, 'clay', FOOT);
      strip(a, b, ground + 0.45, a, b, top - 0.28, want, 'clay', OCHRE);
      strip(a, b, top - 0.28, curb[i], curb[j], top, [w[0], 0.5, w[1]], 'clay', OCHRE);
      strip(curb[i], curb[j], top, inner[i], inner[j], top, [0, 1, 0], 'clay', OCHRE);
      strip(
        inner[i],
        inner[j],
        top - 0.6,
        inner[i],
        inner[j],
        top,
        [-w[0], 0, -w[1]],
        'clay',
        OCHRE,
      );
      const P = (s, y, e) => [a[0] + t[0] * s + w[0] * e, y, a[1] + t[1] * s + w[1] * e];
      const hidden = [0.1, 0.5, 0.9].some((s) =>
        blocks.some(
          (o) => o !== block && inside([P(l * s, 0, 0.5)[0], P(l * s, 0, 0.5)[2]], o.ring),
        ),
      );
      if (hidden || l < 3) continue;
      const plate = (s0, s1, y0, y1, e, slot, color) =>
        face(out, slot, [P(s0, y0, e), P(s1, y0, e), P(s1, y1, e), P(s0, y1, e)], want, color);
      const gate = GATES.map(([x, z]) => ({
        s: (x - a[0]) * t[0] + (z - a[1]) * t[1],
        e: Math.abs((x - a[0]) * w[0] + (z - a[1]) * w[1]),
      })).find((g) => g.e < 0.7 && g.s > 1 && g.s < l - 1);
      if (gate) {
        const s = Math.min(l - 1.5, Math.max(1.5, gate.s));
        plate(s - 1.25, s + 1.25, ground - 0.3, ground + 3.4, 0.05, 'window', DARK);
        if (tier === 2) {
          for (let k = 0; k < 9; k++)
            plate(
              s - 1.25 + k * 0.295,
              s - 1.25 + k * 0.295 + 0.14,
              ground,
              ground + 3.4,
              0.1,
              'trim',
              IRON,
            );
          for (const y of [0.1, 1.6, 3.3])
            plate(s - 1.25, s + 1.25, ground + y, ground + y + 0.12, 0.14, 'trim', IRON);
        }
      }
      const count = l > 5.4 ? Math.max(1, Math.floor(l / 7.5)) : 0;
      for (let k = 0; k < count; k++) {
        const s = (l * (k + 0.5)) / count;
        if (gate && Math.abs(gate.s - s) < 2.8) continue;
        plate(s - 1.05, s + 1.05, ground + 0.95, ground + 3.35, 0.05, 'trim', WHITE);
        for (const d of [-0.5, 0.5]) {
          if (tier === 1) {
            plate(s + d - 0.33, s + d + 0.33, ground + 1.1, ground + 3, 0.1, 'window', DARK);
            continue;
          }
          const arch = [
            [-0.33, 1.1],
            [0.33, 1.1],
          ];
          for (let q = 0; q <= 6; q++)
            arch.push([
              0.33 * Math.cos((Math.PI * q) / 6),
              2.62 + 0.5 * Math.sin((Math.PI * q) / 6),
            ]);
          for (let q = 1; q + 1 < arch.length; q++)
            face(
              out,
              'window',
              [arch[0], arch[q], arch[q + 1]].map(([x, y]) => P(s + d + x, ground + y, 0.1)),
              want,
              DARK,
            );
        }
      }
      if (tier === 2 && l > 3.6)
        for (let k = 0, m = Math.max(1, Math.round(l / 5)); k < m; k++) {
          const s = (l * (k + 0.5)) / m + (count % 2 === m % 2 ? 1.4 : 0),
            y = top - 1.05,
            r = 0.09,
            e = 0.6;
          if (s > l - 0.4) continue;
          for (const [p, q, dir] of [
            [
              [-r, -r],
              [r, -r],
              [0, -1, 0],
            ],
            [
              [-r, r],
              [r, r],
              [0, 1, 0],
            ],
            [
              [-r, -r],
              [-r, r],
              [-t[0], 0, -t[1]],
            ],
            [
              [r, -r],
              [r, r],
              [t[0], 0, t[1]],
            ],
          ])
            face(
              out,
              'trim',
              [
                P(s + p[0], y + p[1], 0),
                P(s + q[0], y + q[1], 0),
                P(s + q[0], y + q[1], e),
                P(s + p[0], y + p[1], e),
              ],
              dir,
              CLAY,
            );
          face(
            out,
            'trim',
            [P(s - r, y - r, e), P(s + r, y - r, e), P(s + r, y + r, e), P(s - r, y + r, e)],
            want,
            DARK,
          );
        }
    }
    cap(out, 'roof', tier ? inner : ring, tier ? top - 0.6 : top, ROOF);
  }
}
export const buildMaster = (out) => build(out, 2);
export const buildDistrict = (out) => build(out, 1);
export const buildSkyline = (out) => build(out, 0);
