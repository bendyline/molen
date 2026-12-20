/** Oriole Park and the east-side B&O Warehouse along Eutaw Street. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.9, metallic: 0 },
  brick: { slot: 'wall', graph: 'brick', roughness: 0.88, metallic: 0 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.87, metallic: 0 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.65, metallic: 0.12 },
  glass: {
    slot: 'window',
    localRef: 'palette:#4d6263',
    name: 'warehouse and concourse glazing',
    roughness: 0.33,
    metallic: 0.13,
  },
  dirt: {
    slot: 'foundation',
    localRef: 'palette:#ad7a5b',
    name: 'base path and warning track clay',
    roughness: 0.95,
    metallic: 0,
  },
  grass: {
    slot: 'foundation',
    localRef: 'palette:#60834c',
    name: 'baseball outfield grass',
    roughness: 0.92,
    metallic: 0,
  },
  seats: {
    slot: 'wall',
    localRef: 'palette:#456455',
    name: 'green seating decks',
    roughness: 0.78,
    metallic: 0,
  },
  line: {
    slot: 'trim',
    localRef: 'palette:#e7ddbd',
    name: 'foul lines and bases',
    roughness: 0.88,
    metallic: 0,
  },
};
const brick = [
  [0.43, 0.26, 0.2],
  [0.46, 0.28, 0.21],
  [0.41, 0.24, 0.18],
];
const concrete = [0.49, 0.5, 0.45];
const dark = [0.19, 0.22, 0.22];
const window = [
  [0.24, 0.32, 0.32],
  [0.28, 0.35, 0.34],
  [0.3, 0.35, 0.34],
];
const green = [
  [0.21, 0.33, 0.25],
  [0.25, 0.37, 0.28],
  [0.24, 0.35, 0.27],
];
const light = [0.67, 0.66, 0.57];
const clay = [0.52, 0.35, 0.24];
const home = [-37, 61];
const bearing = 0.5;
const fieldPoints = [
  [-Math.PI / 4, 101.4984],
  [-0.65, 108.3],
  [-0.42, 112.1],
  [-0.21, 118.9],
  [0, 121.92],
  [0.23, 117.3],
  [0.45, 113.7],
  [0.61, 108],
  [Math.PI / 4, 96.9264],
];

function fieldAt(u, y, v) {
  return [
    home[0] + u * Math.cos(bearing) + v * Math.sin(bearing),
    y,
    home[1] + u * Math.sin(bearing) - v * Math.cos(bearing),
  ];
}
function p(a, y, r) {
  return fieldAt(Math.sin(a) * r, y, Math.cos(a) * r);
}
function face(out, s, q, color) {
  quad(out, s, q, normalFor(...q.slice(0, 3)), color);
}
function land(out, s, q, color) {
  face(out, s, normalFor(...q.slice(0, 3))[1] < 0 ? q.reverse() : q, color);
}
function turf(out, detail) {
  const samples = detail === 'skyline' ? 16 : 32;
  const landAt = (a, y, r) => p(a, y, r);
  for (let i = 0; i < samples; i++) {
    const a = (-2 * Math.PI * i) / samples,
      b = (-2 * Math.PI * (i + 1)) / samples;
    land(
      out,
      'grass',
      [landAt(a, 0.69, 0.1), landAt(a, 0.69, 32), landAt(b, 0.69, 32), landAt(b, 0.69, 0.1)],
      [0.27, 0.42, 0.24],
    );
  }
  box(
    out,
    'grass',
    [home[0] - 0.12, 0.65, home[1] - 0.12],
    [home[0] + 0.12, 0.691, home[1] + 0.12],
    [0.27, 0.42, 0.24],
  );
  for (let i = 0; i < fieldPoints.length - 1; i++) {
    const [a, r0] = fieldPoints[i],
      [b, r1] = fieldPoints[i + 1];
    const shades = [
      [0.31, 0.46, 0.25],
      [0.29, 0.43, 0.23],
    ];
    land(
      out,
      'grass',
      [
        landAt(a, 0.73, 0.15),
        landAt(a, 0.73, r0 - 3),
        landAt(b, 0.73, r1 - 3),
        landAt(b, 0.73, 0.15),
      ],
      shades[i % 2],
    );
    land(
      out,
      'dirt',
      [p(a, 0.731, r0 - 3), p(a, 0.731, r0), p(b, 0.731, r1), p(b, 0.731, r1 - 3)],
      clay,
    );
    face(out, 'trim', [p(b, 0.73, r1), p(a, 0.73, r0), p(a, 3.72, r0), p(b, 3.72, r1)], green[0]);
  }
  box(out, 'dirt', [home[0] - 3.7, 0.68, home[1] - 3.7], [home[0] + 4, 0.77, home[1] + 3.8], clay);
  const side = 27.432,
    delta = side / Math.sqrt(2);
  const diamond = [
    fieldAt(0, 0.765, 0),
    fieldAt(delta, 0.765, delta),
    fieldAt(0, 0.765, side * Math.sqrt(2)),
    fieldAt(-delta, 0.765, delta),
  ];
  land(out, 'dirt', diamond, clay);
  land(
    out,
    'grass',
    [
      fieldAt(0, 0.773, 5.0),
      fieldAt(15.55, 0.773, delta),
      fieldAt(0, 0.773, 34.3),
      fieldAt(-15.55, 0.773, delta),
    ],
    [0.28, 0.43, 0.24],
  );
  for (const [a, r] of [fieldPoints[0], fieldPoints.at(-1)]) {
    const offset = Math.sign(a) * 0.16;
    land(
      out,
      'grass',
      [p(a, 0.716, 0.2), p(a, 0.716, r), p(a + offset, 0.716, r - 5), p(a + offset, 0.716, 13)],
      [0.28, 0.42, 0.23],
    );
    if (detail !== 'skyline') {
      beam(out, 'line', p(a, 0.822, 2.1), p(a, 0.822, r), 0.12, 0.015, light);
      const [x, , z] = p(a, 0, r);
      box(out, 'line', [x - 0.15, 0.72, z - 0.14], [x + 0.15, 13.0, z + 0.14], [0.65, 0.49, 0.18]);
    }
  }
  for (const [u, v] of [
    [0, 0],
    [delta, delta],
    [0, side * Math.sqrt(2)],
    [-delta, delta],
  ]) {
    const [x, , z] = fieldAt(u, 0, v);
    box(out, 'line', [x - 0.28, 0.771, z - 0.28], [x + 0.28, 0.81, z + 0.28], light);
  }
}
function inner(a) {
  return 17.5 + Math.max(0, Math.cos(a) + 0.16) * 89;
}
function standWidth(a) {
  return 29.4 - 6.5 * Math.max(0, Math.cos(a)) + 4.2 * Math.sin(a * 3);
}
function bowl(out, detail) {
  const count = { master: 84, district: 38, skyline: 14 }[detail];
  const rows = { master: 12, district: 5, skyline: 1 }[detail];
  const tiers = [
    [0, 1, 1.2, 13.8],
    [0.55, 1.2, 15.93, 23.1],
    [0.88, 1.66, 25.8, 36.2],
  ];
  for (let i = 0; i < count; i++) {
    const a = -0.83 - (4.62 * i) / count,
      b = -0.83 - (4.62 * (i + 1)) / count;
    const radius = (angle, t) => inner(angle) + t * standWidth(angle);
    const visible =
      i >= count * 0.13 && i < count * 0.82 ? 2 : i >= count * 0.06 && i < count * 0.89 ? 1 : 0;
    for (let s = 0; s <= visible; s++) {
      const [from, to, low, high] = tiers[s];
      for (let j = 0; j < rows; j++) {
        const t = j / rows,
          u = (j + 1) / rows;
        const loY = low + (high - low) * t,
          hiY = low + (high - low) * u;
        const lowR = (angle) => radius(angle, from + (to - from) * t),
          highR = (angle) => radius(angle, from + (to - from) * u);
        const aisle = i % 9 === 0 && detail !== 'skyline';
        land(
          out,
          'seats',
          [p(a, loY, lowR(a)), p(a, hiY, highR(a)), p(b, hiY, highR(b)), p(b, loY, lowR(b))],
          aisle ? concrete : green[(i + j) % green.length],
        );
      }
      const ar = radius(a, to),
        br = radius(b, to);
      const bottom = s === 0 || s === visible ? 0.48 : low - 1.2;
      face(
        out,
        'brick',
        [p(a, bottom, ar), p(b, bottom, br), p(b, high, br), p(a, high, ar)],
        brick[i % brick.length],
      );
      if (s === 2) {
        land(
          out,
          'roof',
          [p(a, 38.1, ar - 9.4), p(a, 39.2, ar + 0.9), p(b, 39.2, br + 0.9), p(b, 38.1, br - 9.4)],
          green[0],
        );
        face(
          out,
          'trim',
          [
            p(a, 36.25, ar + 0.36),
            p(b, 36.25, br + 0.36),
            p(b, 38.3, br + 0.36),
            p(a, 38.3, ar + 0.36),
          ],
          green[0],
        );
      }
    }
    const outer = (angle) => radius(angle, tiers[visible][1]) + 0.19;
    for (const y of [9.9, 20.3, 29.6]) {
      if (y + 2.8 >= tiers[visible][3]) continue;
      face(
        out,
        'brick',
        [p(a, y, outer(a)), p(b, y, outer(b)), p(b, y + 0.32, outer(b)), p(a, y + 0.32, outer(a))],
        brick[1],
      );
      if (detail === 'skyline' || i % 2 !== 0) continue;
      const l = a + (b - a) * 0.14;
      const r = b + (a - b) * 0.14;
      face(
        out,
        'glass',
        [
          p(l, y + 1, outer(l)),
          p(r, y + 1, outer(r)),
          p(r, y + 2.8, outer(r)),
          p(l, y + 2.8, outer(l)),
        ],
        window[1],
      );
    }
    if (i % 2 === 0 || detail === 'skyline') {
      const center = (a + b) / 2;
      const aperture = [a + 0.09 * (b - a), center, b + 0.09 * (a - b)];
      for (let j = 0; j < 2; j++) {
        const lo = aperture[j],
          hi = aperture[j + 1];
        const high = (t) => (t === center ? 7.3 : 5.7);
        face(
          out,
          'glass',
          [
            p(lo, 0.53, radius(lo, tiers[visible][1]) + 0.18),
            p(hi, 0.53, radius(hi, tiers[visible][1]) + 0.18),
            p(hi, high(hi), radius(hi, tiers[visible][1]) + 0.18),
            p(lo, high(lo), radius(lo, tiers[visible][1]) + 0.18),
          ],
          window[0],
        );
      }
    }
  }
  const structure = [
    [-104, -26],
    [-83, -73],
    [-37, -69],
    [19, -64],
    [70, -42],
    [83, 27],
    [69, 89],
    [10, 127],
    [-70, 119],
    [-112, 53],
  ].reverse();
  const draw = (y) => structure.map(([x, z]) => [x, y, z]);
  const base = draw(0.46);
  out.addConvexPolygon(
    'base',
    'palette:#ffffff',
    base,
    normalFor(...base.slice(0, 3)),
    (v) => [v[0], v[2]],
    concrete,
  );
  for (let i = 0; i < structure.length; i++) {
    const k = (i + 1) % structure.length;
    face(
      out,
      'base',
      [[base[i][0], 0, base[i][2]], [base[k][0], 0, base[k][2]], base[k], base[i]],
      concrete,
    );
  }
  box(out, 'trim', [8, 3.59, -56], [47, 12.9, -54.9], green[0]);
  box(out, 'trim', [-42, 7.28, -51], [-14, 23.8, -49.4], green[0]);
  box(out, 'glass', [-40.9, 9, -51.2], [-15.3, 21.1, -49.3], dark);
}
function warehouse(out, detail) {
  const x0 = 107.7 - 7.7724,
    x1 = 107.7 + 7.7724,
    z0 = 12.25 - 154.8384,
    z1 = 12.25 + 154.8384;
  const sections = detail === 'skyline' ? 3 : 14;
  for (let i = 0; i < sections; i++) {
    const a = z0 + ((z1 - z0) * i) / sections;
    const b = z0 + ((z1 - z0) * (i + 1)) / sections;
    box(out, 'brick', [x0, 0, a], [x1, 31.9, b], brick[0]);
    box(out, 'roof', [x0 - 0.16, 31.9, a], [x1 + 0.16, 32.48, b], dark);
  }
  box(out, 'base', [x0 - 1.66, 0, -144.5], [x1 + 0.24, 0.54, 169.1], concrete);
  const count = { master: 62, district: 30, skyline: 12 }[detail];
  const stories = detail === 'skyline' ? 4 : 8;
  for (let i = 0; i < count; i++) {
    const z = z0 + 2.2 + ((z1 - z0 - 4.4) * i) / count;
    const end = z + ((z1 - z0 - 4.4) / count) * 0.64;
    for (let level = 0; level < stories; level++) {
      const y = 1.18 + (29.8 * level) / stories;
      const top = y + (29.8 / stories) * 0.55;
      for (const x of [x0 - 0.023, x1 + 0.023]) {
        const q = [
          [x, y, z],
          [x, y, end],
          [x, top, end],
          [x, top, z],
        ];
        face(out, 'glass', x > x1 ? q.reverse() : q, window[(i + level) % window.length]);
      }
    }
    if (detail !== 'skyline' && i % 7 === 0) {
      box(out, 'brick', [x0 - 0.23, 0.23, z - 0.28], [x1 + 0.23, 32, z + 0.14], brick[1]);
    }
  }
  for (const y of [3.4, 10.8, 18.5, 26.0, 31.4])
    box(out, 'brick', [x0 - 0.19, y, z0], [x1 + 0.19, y + 0.27, z1], brick[1]);
  if (detail === 'master') {
    for (const z of [-118, -61, 4, 68, 123])
      box(out, 'roof', [x0 + 2.5, 32.41, z], [x1 - 2.1, 34.21, z + 6.5], dark);
  }
  box(out, 'base', [89, 0, -121], [x0, 0.58, 142], concrete);
}

function build(out, detail) {
  bowl(out, detail);
  turf(out, detail);
  warehouse(out, detail);
}
export const buildModel = outward((out) => build(out, 'master'));
export const buildDistrict = outward((out) => build(out, 'district'), { maxTriangles: 4000 });
export const buildSkyline = outward((out) => build(out, 'skyline'), { maxTriangles: 1000 });
