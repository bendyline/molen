/** Angular copper galleries and a twisted northeast tower. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import {
  chamferedRectangle,
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.89, metallic: 0 },
  copper: { slot: 'wall', graph: 'metal_copper', roughness: 0.75, metallic: 0.19 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.81, metallic: 0.12 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.72, metallic: 0.18 },
  glass: {
    slot: 'window',
    localRef: 'palette:#4b5147',
    name: 'Museum glazing',
    roughness: 0.4,
    metallic: 0.14,
  },
  door: {
    slot: 'door',
    localRef: 'palette:#37362e',
    name: 'Carved entry vestibule',
    roughness: 0.53,
    metallic: 0.14,
  },
};
const copper = [
  [0.35, 0.21, 0.15],
  [0.41, 0.27, 0.18],
  [0.33, 0.2, 0.15],
  [0.39, 0.25, 0.17],
  [0.42, 0.3, 0.21],
];
const bronze = [0.29, 0.19, 0.14],
  dark = [0.22, 0.15, 0.12],
  roof = [0.37, 0.28, 0.21],
  concrete = [0.53, 0.48, 0.41];
const glazing = [
  [0.24, 0.29, 0.27],
  [0.3, 0.35, 0.31],
  [0.27, 0.33, 0.3],
  [0.28, 0.32, 0.29],
];
const galleries = [
  {
    plan: [
      [-72, -43],
      [-77, -24],
      [-62, -18],
      [66, -18],
      [80, -26],
      [78, -46],
      [-4, -50],
    ],
    base: 1.2,
    top: 14.1,
    overhang: 4.7,
  },
  {
    plan: [
      [-83, -0.5],
      [-80, 14],
      [-52, 24],
      [36, 15],
      [53, 5],
      [39, -4],
      [-34, -3.2],
    ],
    base: 0.95,
    top: 16.5,
    overhang: 4.2,
  },
  {
    plan: [
      [-72, 37],
      [-69, 49],
      [-43, 54],
      [12, 47],
      [31, 34],
      [20, 29],
      [-38, 32],
    ],
    base: 0.92,
    top: 13.3,
    overhang: 6.2,
  },
  {
    plan: [
      [35, -22],
      [25, 5],
      [50, 21],
      [71, 14],
      [83, -3],
      [77, -24],
    ],
    base: 0.95,
    top: 12.75,
    overhang: 3.0,
  },
];
function face(out, s, p, c) {
  quad(out, s, p, normalFor(...p.slice(0, 3)), c);
}
function ring(plan, y, spread = 0) {
  const normal = (a, b) => {
    const dx = b[0] - a[0],
      dz = b[1] - a[1];
    const length = Math.hypot(dx, dz);
    return [-dz / length, dx / length];
  };
  return plan.map((point, i) => {
    const first = normal(plan[(i + plan.length - 1) % plan.length], point);
    const second = normal(point, plan[(i + 1) % plan.length]);
    const scale = spread / (1 + first[0] * second[0] + first[1] * second[1]);
    return [
      point[0] + scale * (first[0] + second[0]),
      y,
      point[1] + scale * (first[1] + second[1]),
    ];
  });
}
const lerp = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);
function facade(out, a, b, c, d, tier, seed) {
  const distance = Math.hypot(b[0] - a[0], b[2] - a[2]);
  const bays =
    tier === 2
      ? Math.max(1, Math.round(distance / 4.0))
      : tier === 1
        ? Math.max(1, Math.round(distance / 12.0))
        : 1;
  for (let i = 0; i < bays; i++) {
    const u = i / bays,
      v = (i + 1) / bays;
    const p = [lerp(a, b, u), lerp(a, b, v), lerp(d, c, v), lerp(d, c, u)];
    face(out, 'copper', p, copper[(seed * 7 + i * 3) % copper.length]);
    if (tier !== 2) continue;
    const normal = normalFor(p[0], p[1], p[2]);
    const point = (x, y) =>
      lerp(lerp(p[0], p[1], x), lerp(p[3], p[2], x), y).map((val, k) => val + normal[k] * 0.031);
    for (let j = 0; j < 7; j++) {
      const x = 0.17 + 0.17 * ((i * 7 + j * 3 + seed) % 5),
        y = 0.15 + j * 0.105;
      const u = 0.021 + 0.011 * ((j + i) % 4),
        v = 0.0065 + 0.002 * ((j + seed) % 4);
      face(
        out,
        'trim',
        [point(x - u, y - v), point(x + u, y - v), point(x + u, y + v), point(x - u, y + v)],
        (i + j) % 3 === 0 ? dark : bronze,
      );
    }
  }
}
function gallery(out, data, tier) {
  const { plan, base, top, overhang } = data;
  const ground = ring(plan, 0, -0.42),
    start = ring(plan, base),
    end = ring(plan, top);
  loft(out, 'base', [ground, start], concrete);
  for (let i = 0; i < plan.length; i++) {
    const next = (i + 1) % plan.length;
    facade(out, start[i], start[next], end[next], end[i], tier, i);
  }
  const crown = ring(plan, top - 0.24),
    eaves = ring(plan, top + 0.8, overhang);
  loft(out, 'roof', [crown, eaves, ring(plan, top + 1.45, overhang - 0.17)], roof);
}
function rotated(x, z, y, angle) {
  const centerX = 61.5 + (y - 4) * 0.1,
    centerZ = -28.3 - (y - 4) * 0.052;
  return [
    centerX + x * Math.cos(angle) - z * Math.sin(angle),
    y,
    centerZ + x * Math.sin(angle) + z * Math.cos(angle),
  ];
}
function towerRing(y, w, d, angle) {
  return chamferedRectangle(0, y, 0, w, d, 0.37).map(([x, , z]) => rotated(x, z, y, angle));
}
function tower(out, tier) {
  const sections = [
    [0, 22, 22, 0],
    [13.6, 22.3, 22, 0],
    [22, 21.3, 20.25, -0.1],
    [32, 21.8, 20.25, -0.3],
    [42.15, 24.5, 21.6, -0.5],
    [46.1, 25.2, 22.0, -Math.PI / 6],
    [48.768, 25.8, 22.65, -Math.PI / 6],
  ];
  const rings = sections.map((params) => towerRing(...params));
  for (let j = 1; j < rings.length; j++) {
    const before = rings[j - 1],
      after = rings[j];
    for (let i = 0; i < before.length; i++) {
      const k = (i + 1) % before.length;
      const a = before[i],
        b = before[k],
        c = after[k],
        d = after[i];
      if (j !== 5 || i % 2 === 0) {
        face(out, 'copper', [a, b, c, d], copper[(i + j * 2) % copper.length]);
        if (j < 5 && tier === 2 && i % 2) {
          const n = normalFor(a, b, c);
          const point = (x, y) =>
            lerp(lerp(a, b, x), lerp(d, c, x), y).map((v, k) => v + n[k] * 0.031);
          for (let p = 0; p < 11; p++)
            for (let q = 0; q < 5; q++) {
              const x = 0.07 + p * 0.083,
                y = 0.13 + q * 0.17,
                s = 0.006 + ((p + q * 7 + j) % 5) * 0.003;
              const t = 0.009 + ((p * 3 + q + j) % 4) * 0.003;
              face(
                out,
                'trim',
                [
                  point(x - s, y - t),
                  point(x + s, y - t),
                  point(x + s, y + t),
                  point(x - s, y + t),
                ],
                (p + q) % 4 === 0 ? dark : bronze,
              );
            }
        }
      } else {
        const panes = tier === 2 ? 12 : tier === 1 ? 6 : 1;
        for (let k = 0; k < panes; k++) {
          const u = k / panes,
            v = (k + 0.91) / panes;
          face(
            out,
            'glass',
            [lerp(a, b, u), lerp(a, b, v), lerp(d, c, v), lerp(d, c, u)],
            glazing[(k + i) % glazing.length],
          );
          if (tier !== 0)
            face(
              out,
              'trim',
              [
                lerp(a, b, v),
                lerp(a, b, (k + 1) / panes),
                lerp(d, c, (k + 1) / panes),
                lerp(d, c, v),
              ],
              bronze,
            );
        }
      }
    }
  }
  const cap = rings.at(-1);
  out.addConvexPolygon('roof', 'palette:#ffffff', cap, [0, 1, 0], (p) => [p[0], p[2]], roof);
}
function museum(out, tier) {
  for (const data of galleries) gallery(out, data, tier);
  tower(out, tier);
  box(out, 'base', [9, 0, 16], [45, 0.54, 52], concrete);
  box(out, 'glass', [9, 0.52, 9.6], [36, 8.13, 11.1], glazing[0]);
  box(out, 'door', [13, 0.54, 11], [28, 5.45, 11.27], dark);
  box(out, 'copper', [6, 8.15, 7.6], [40, 10.1, 25.6], copper[1]);
  box(out, 'roof', [6, 10.1, 7.6], [40, 10.43, 27.55], roof);
  box(out, 'copper', [-24, 2.5, 17], [-11, 9.8, 37.2], copper[0]);
  box(out, 'roof', [-24.2, 9.8, 17], [-10.8, 10.16, 37.2], roof);
  if (tier !== 0) {
    box(out, 'base', [-52, 0, 16], [-11, 0.35, 25.5], concrete);
    box(out, 'glass', [-35, 4.6, -19], [-13, 8.4, -1.9], glazing[2]);
    box(out, 'roof', [-35.5, 8.4, -19.5], [-12.5, 8.74, -1.5], roof);
    for (const x of [8.5, 15.4, 25.1, 33.2, 39.6])
      box(out, 'trim', [x, 0.53, 22.48], [x + 0.24, 8.29, 22.76], dark);
  }
}
export const buildModel = (out) => museum(out, 2);
export const buildDistrict = (out) => museum(out, 1);
export const buildSkyline = (out) => museum(out, 0);
