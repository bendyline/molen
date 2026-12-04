/** Original 1934 Franklin Institute exterior and entry on Logan Square. */
import {
  beam,
  loft,
  normalFor,
  normalize,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import triangulate from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import site from './site-controls.json' with { type: 'json' };

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', metallic: 0, roughness: 0.86 },
  granite: { slot: 'foundation', graph: 'stone_granite', metallic: 0, roughness: 0.91 },
  roof: { slot: 'roof', graph: 'membrane', metallic: 0, roughness: 0.84 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.17, roughness: 0.46 },
  bronze: { slot: 'trim', graph: 'metal_painted', metallic: 0.3, roughness: 0.62 },
};
const stone = ['c4bbab', 'bfb5a4', 'c8beab', 'bdb4a5', 'c0b5a1'].map(rgb);
const base = rgb('96918b');
const ash = rgb('a6a29a');
const glass = rgb('565b5c');
const bronze = rgb('6a6557');
const roof = rgb('777c72');

function face(out, slot, points, tint) {
  quad(out, slot, points, normalFor(...points.slice(0, 3)), tint);
}

function column(out, x, z, n, profiled) {
  box(out, 'stone', [x - 1.29, 2.96, z - 1.29], [x + 1.29, 3.42, z + 1.29], stone[1]);
  const bands = profiled
    ? [
        [3.42, 1.08],
        [3.6, 1.13],
        [3.85, 1.02],
        [4.05, 0.95],
        [11.9, 0.89],
        [17.12, 0.78],
        [17.35, 0.87],
        [18.05, 1.07],
        [18.34, 1.04],
        [18.61, 1.19],
      ]
    : [
        [3.42, 1.07],
        [4.0, 0.95],
        [17.26, 0.82],
        [18.61, 1.18],
      ];
  const profile = ([y, r]) =>
    radialRing(y, r, r, n, [x, z]).map(([a, b, c], i) => {
      if (!profiled || y <= 4 || y >= 17.3 || i % 2 === 0) return [a, b, c];
      return [x + (a - x) * 0.955, b, z + (c - z) * 0.955];
    });
  loft(out, 'stone', bands.map(profile), stone[2]);
  box(out, 'stone', [x - 1.24, 18.6, z - 1.22], [x + 1.24, 18.96, z + 1.22], stone[0]);
  if (!profiled) return;
  for (const [dx, dz] of [
    [-0.76, -0.76],
    [-0.76, 0.76],
    [0.76, -0.76],
    [0.76, 0.76],
  ])
    loft(
      out,
      'stone',
      [
        [17.48, 0.26],
        [17.86, 0.33],
        [18.36, 0.43],
      ].map(([y, r]) => radialRing(y, r, r, 8, [x + dx, z + dz])),
      stone[1],
      { cap: false },
    );
}

function tympanum(out, hiDetail) {
  const a = [-20.3, 22.39, 39.51],
    b = [20.3, 22.39, 39.51],
    c = [0, 28.37, 39.51];
  const back = 24.1;
  const d = [a[0], a[1], back],
    e = [b[0], b[1], back],
    f = [c[0], c[1], back];
  for (const points of [
    [a, b, c],
    [e, d, f],
  ])
    out.addTriangle(
      'stone',
      'palette:#ffffff',
      points,
      normalFor(...points),
      [
        [0, 0],
        [20, 0],
        [10, 3],
      ],
      stone[1],
    );
  face(out, 'roof', [a, c, f, d], roof);
  face(out, 'roof', [c, b, e, f], roof);
  for (const z of [39.8, 24.08]) {
    for (const dx of [-1, 1])
      beam(out, 'stone', [dx * 20.54, 22.44, z], [0, 28.51, z], 0.86, 0.73, stone[2]);
  }
  if (!hiDetail) return;
  for (let i = 0; i < 31; i++) {
    const x = -19.85 + i * 1.32;
    box(out, 'stone', [x - 0.33, 21.15, 39.19], [x + 0.33, 21.61, 39.78], stone[i % stone.length]);
  }
}

function window(out, x, y, z, width, height, front, partitions) {
  const s = front ? 1 : -1;
  const p = (a, b, d) => [x + a, y + b, z + d * s];
  const edge = [
    [-width / 2, 0],
    [width / 2, 0],
    [width / 2, height],
    [-width / 2, height],
  ];
  const panel = edge.map(([a, b]) => p(a, b, 0.06));
  if (!front) panel.reverse();
  face(out, 'glass', panel, glass);
  beam(
    out,
    'stone',
    p(-width / 2 - 0.19, -0.1, 0.18),
    p(width / 2 + 0.19, -0.1, 0.18),
    0.25,
    0.21,
    stone[1],
  );
  if (!partitions) return;
  beam(out, 'bronze', p(0, 0, 0.11), p(0, height, 0.11), 0.076, 0.076, bronze);
  beam(
    out,
    'bronze',
    p(-width / 2, height * 0.64, 0.11),
    p(width / 2, height * 0.64, 0.11),
    0.079,
    0.075,
    bronze,
  );
}

function faceToward(out, material, points, direction, tint) {
  const normal = normalFor(...points.slice(0, 3));
  const flip = normal.reduce((sum, value, i) => sum + value * direction[i], 0) < 0;
  face(out, material, flip ? [...points].reverse() : points, tint);
}

function cap(out, material, ring, height, tint) {
  const triangles = triangulate(ring.flat());
  for (let i = 0; i < triangles.length; i += 3) {
    const points = triangles
      .slice(i, i + 3)
      .map((index) => [ring[index][0], height, ring[index][1]]);
    if (normalFor(...points)[1] < 0) points.reverse();
    out.addTriangle(
      material,
      'palette:#ffffff',
      points,
      [0, 1, 0],
      [
        [0, 0],
        [1, 0],
        [1, 1],
      ],
      tint,
    );
  }
}

function wall(out, ring, baseY, top, material, tint, level, openings = []) {
  for (const [i, a] of ring.entries()) {
    const b = ring[(i + 1) % ring.length];
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (length < 0.002) continue;
    const normal = [(b[1] - a[1]) / length, 0, (a[0] - b[0]) / length];
    const point = (fraction, y, offset = 0) => [
      a[0] + (b[0] - a[0]) * fraction + normal[0] * offset,
      y,
      a[1] + (b[1] - a[1]) * fraction + normal[2] * offset,
    ];
    const panel = (slot, from, to, low, high, color, offset = 0) => {
      if (to <= from || high <= low) return;
      faceToward(
        out,
        slot,
        [
          point(from, low, offset),
          point(to, low, offset),
          point(to, high, offset),
          point(from, high, offset),
        ],
        normal,
        color,
      );
    };
    const opening = openings.find((door) => door.index === i);
    const doors = opening ? [opening.from, opening.to] : null;
    if (opening) {
      const { sill, head } = opening;
      panel(material, 0, doors[0], baseY, top, tint);
      panel(material, doors[1], 1, baseY, top, tint);
      panel('granite', doors[0], doors[1], baseY, sill, base);
      panel(material, doors[0], doors[1], head, top, tint);
      const garage = opening.label.includes('garage') || opening.label.includes('service');
      panel(
        garage ? 'bronze' : 'glass',
        doors[0],
        doors[1],
        sill,
        head,
        garage ? rgb('242727') : glass,
        -0.045,
      );
      const posts = garage ? [doors[0], doors[1]] : [doors[0], (doors[0] + doors[1]) / 2, doors[1]];
      for (const edge of posts) {
        panel('bronze', edge - 0.045 / length, edge + 0.045 / length, sill, head, bronze, -0.024);
      }
      panel('bronze', doors[0], doors[1], head - 0.045, head + 0.035, bronze);
    } else {
      panel(material, 0, 1, baseY, top, tint);
    }
    if (material !== 'stone' || top - baseY < 8 || length < 5) continue;
    if (!level) continue;
    panel('granite', 0, doors?.[0] ?? 1, baseY, 2.38, base, 0.017);
    if (doors) panel('granite', doors[1], 1, baseY, 2.38, base, 0.017);
    panel('stone', 0, 1, top - 1.92, top - 1.55, stone[2], 0.034);
    panel('stone', 0, 1, top - 0.73, top - 0.23, stone[2], 0.044);
    const windowCount = Math.max(1, Math.round(length / 7));
    for (let k = 0; k < windowCount; k++) {
      const center = (k + 0.5) / windowCount;
      const half = Math.min(1.26 / length, 0.31 / windowCount);
      const left = center - half,
        right = center + half;
      if (doors && right >= doors[0] && left <= doors[1]) continue;
      if (normal[2] > 0.9 && a[1] > 45 && b[1] > 45) continue;
      panel('stone', left - 0.23 / length, right + 0.23 / length, 5.77, 6.15, stone[2], 0.041);
      panel('glass', left, right, 6.15, 12.8, glass, 0.021);
      panel('glass', left + 0.17 / length, right - 0.17 / length, 14.8, 17.1, glass, 0.021);
      if (level > 1) {
        panel('bronze', center - 0.04 / length, center + 0.04 / length, 6.18, 12.75, bronze, 0.036);
        panel('bronze', left, right, 10.33, 10.4, bronze, 0.036);
      }
    }
  }
}

function portico(out, level) {
  const sx = 0.737,
    sz = 1.077,
    shift = site.stairs.upper - 2.95;
  const point = ([x, y, z]) => [sx * x - 1.67, y + shift, sz * (z - 39.51) + 49.16];
  const direction = ([x, y, z]) => normalize([x / sx, y, z / sz]);
  const transformed = {
    addQuad(slot, ref, points, n, uv, color) {
      out.addQuad(slot, ref, points.map(point), direction(n), uv, color);
    },
    addTriangle(slot, ref, points, n, uv, color) {
      out.addTriangle(slot, ref, points.map(point), direction(n), uv, color);
    },
    addConvexPolygon(slot, ref, points, n, uv, color) {
      out.addConvexPolygon(slot, ref, points.map(point), direction(n), uv, color);
    },
  };
  box(transformed, 'stone', [-20.18, 18.92, 25.0], [20.18, 21.79, 39.23], stone[0]);
  box(transformed, 'stone', [-20.72, 21.66, 24.65], [20.72, 22.62, 39.56], stone[2]);
  tympanum(transformed, level > 1);
  for (let i = 0; i < 6; i++)
    column(transformed, (i - 2.5) * 6.22, 36.68, [6, 10, 16, 24][level], level > 1);
  wall(out, site.porticoBase, site.foundationY, site.stairs.upper, 'granite', base, 0);
  cap(out, 'granite', site.porticoBase, site.stairs.upper, ash);
  for (let i = 0; i < 5; i++) {
    const x = (i - 2) * 4.55 - 1.67;
    window(out, x, site.stairs.upper, 44.03, 2.5, 4.37, true, level > 1);
  }
}

function stairs(out, level) {
  const {
    x: [west, east],
    z: [back, front],
    lower,
    upper,
    count,
  } = site.stairs;
  const steps = level === 0 ? 4 : count;
  const depth = (front - back) / steps;
  for (let i = 0; i < steps; i++) {
    const y = lower + ((upper - lower) * i) / (steps - 1);
    box(
      out,
      'granite',
      [west, site.foundationY, front - (i + 1) * depth],
      [east, y, front - i * depth],
      i % 2 ? base : ash,
    );
  }
  for (const cheek of site.cheeks) {
    wall(out, cheek, site.foundationY, upper + 0.19, 'granite', base, 0);
    cap(out, 'granite', cheek, upper + 0.19, ash);
  }
  const apron = site.entryProbes;
  for (let i = 0; i < 2; i++)
    for (let j = 0; j < 2; j++) {
      const k = i * 3 + j;
      faceToward(
        out,
        'granite',
        [apron[k], apron[k + 1], apron[k + 4], apron[k + 3]],
        [0, 1, 0],
        ash,
      );
    }
}

function drivewayApron(out) {
  for (const [i, a] of site.garageApron.slice(0, -1).entries()) {
    const b = site.garageApron[i + 1];
    for (let j = 0; j < a.length - 1; j++) {
      faceToward(out, 'granite', [a[j], a[j + 1], b[j + 1], b[j]], [0, 1, 0], rgb('626363'));
    }
  }
}

function build(out, level) {
  wall(out, site.outline, site.foundationY, 20.0, 'stone', stone[0], level, site.openings);
  cap(out, 'roof', site.outline, 20.0, roof);
  wall(out, site.rotunda, 20.0, 30.95, 'stone', stone[1], 0);
  wall(out, site.rotunda, 30.95, 31.65, 'stone', stone[2], 0);
  cap(out, 'roof', site.rotunda, 31.65, roof);
  wall(out, site.southAddition, 20.001, 21.4, 'bronze', ash, 0);
  cap(out, 'roof', site.southAddition, 21.4, ash);
  wall(out, site.rearCurve, 20.001, 21.0, 'stone', stone[1], 0);
  cap(out, 'roof', site.rearCurve, 21.0, roof);
  portico(out, level);
  stairs(out, level);
  drivewayApron(out);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
