/** Contemporary Gezira theater with a recessed entry and low stone arcades. */
import {
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import triangulate from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import site from './site-controls.json' with { type: 'json' };
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  body: { graph: 'stone_limestone', slot: 'wall', metallic: 0, roughness: 0.84 },
  plinth: { graph: 'stone_travertine', slot: 'foundation', metallic: 0, roughness: 0.82 },
  roof: { graph: 'membrane', slot: 'roof', metallic: 0, roughness: 0.88 },
  trim: { graph: 'stone_limestone', slot: 'trim', metallic: 0, roughness: 0.74 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'theatre entrance glazing',
    slot: 'window',
    metallic: 0.12,
    roughness: 0.25,
  },
};
const cream = [0.73, 0.66, 0.54],
  pale = [0.8, 0.73, 0.61],
  shaded = [0.55, 0.47, 0.34];
const ground = [0.61, 0.56, 0.47],
  roof = [0.6, 0.57, 0.51];
const closed = [0.14, 0.2, 0.2],
  glass = [0.19, 0.27, 0.28];
const scale = (c, f) => c.map((x) => x * f);
function face(out, name, points, color, direction = [0, 0, 1]) {
  const n = normalFor(...points.slice(0, 3));
  const oriented =
    n.reduce((sum, x, i) => sum + x * direction[i], 0) >= 0 ? points : [...points].reverse();
  quad(out, name, oriented, normalFor(...oriented.slice(0, 3)), color);
}
function arcade(out, cx, base, h, r, top, z, depth, segments, finish, glazed = true) {
  const profile = (i) => {
    const u = (i * 2) / segments - 1;
    return [cx + r * u, base + h + r * 0.94 * Math.pow(Math.max(0, 1 - u * u), 0.56)];
  };
  for (let i = 0; i < segments; i++) {
    const [x0, y0] = profile(i),
      [x1, y1] = profile(i + 1);
    const [a, b, c, d] = [
      [x0, y0, z],
      [x1, y1, z],
      [x1, top, z],
      [x0, top, z],
    ];
    face(out, 'body', [a, b, c, d], scale(finish, 0.98 + 0.018 * (i % 3)));
    face(out, 'trim', [a, [x0, y0, z - depth], [x1, y1, z - depth], b], shaded, [0, -1, 0]);
    face(
      out,
      'trim',
      [
        [x0, y0 + 0.03, z + 0.06],
        [x1, y1 + 0.03, z + 0.06],
        [x1, y1 + 0.27, z + 0.06],
        [x0, y0 + 0.27, z + 0.06],
      ],
      pale,
    );
  }
  for (const side of [-1, 1]) {
    const edge = cx + side * r,
      pier = cx + side * (r + 0.61);
    box(
      out,
      'body',
      [Math.min(edge, pier), base, z - depth],
      [Math.max(edge, pier), top, z],
      finish,
    );
    box(
      out,
      'trim',
      [Math.min(edge, pier) - 0.08, base, z - depth - 0.03],
      [Math.max(edge, pier) + 0.08, base + 0.45, z + 0.15],
      shaded,
    );
  }
  if (glazed)
    box(
      out,
      'glass',
      [cx - r + 0.06, base, z - depth - 0.19],
      [cx + r - 0.06, base + h + r * 0.97, z - depth - 0.11],
      closed,
    );
}
function screen(out, x, z, detailed) {
  const width = 3.35,
    y0 = 6.6,
    y1 = 20.8;
  box(
    out,
    'trim',
    [x - width / 2 - 0.24, y0 - 0.28, z - 0.08],
    [x + width / 2 + 0.24, y1 + 0.28, z + 0.09],
    pale,
  );
  box(out, 'glass', [x - width / 2, y0, z + 0.09], [x + width / 2, y1, z + 0.12], closed);
  for (let i = 0; i < (detailed ? 8 : 4); i++) {
    const y = y0 + ((i + 0.5) * (y1 - y0)) / (detailed ? 8 : 4);
    const l = width * 0.42,
      h = detailed ? 0.81 : 1.51;
    for (const side of [-1, 1]) {
      const u = x + side * l;
      face(
        out,
        'trim',
        [
          [x, y - h, z + 0.16],
          [u, y, z + 0.16],
          [u, y + 0.19, z + 0.16],
          [x, y - h + 0.19, z + 0.16],
        ],
        pale,
      );
      face(
        out,
        'trim',
        [
          [u, y, z + 0.16],
          [x, y + h, z + 0.16],
          [x, y + h + 0.19, z + 0.16],
          [u, y + 0.19, z + 0.16],
        ],
        pale,
      );
    }
  }
}
function roofCap(out, rings, y, mat, color) {
  const points = rings.flat();
  const offsets = [];
  for (let i = 1, total = rings[0].length; i < rings.length; i++) {
    offsets.push(total);
    total += rings[i].length;
  }
  const indices = triangulate(points.flat(), offsets, 2);
  for (let i = 0; i < indices.length; i += 3) {
    const tri = indices.slice(i, i + 3).map((j) => [points[j][0], y, points[j][1]]);
    if (normalFor(...tri)[1] < 0) tri.reverse();
    out.addTriangle(
      mat,
      'palette:#ffffff',
      tri,
      normalFor(...tri),
      [
        [0, 0],
        [1, 0],
        [0, 1],
      ],
      color,
    );
  }
}

function walls(out, shapes, low, high, slot, tint) {
  for (const rings of shapes) {
    for (const ring of rings)
      for (const [i, [x, z]] of ring.entries()) {
        const [u, v] = ring[(i + 1) % ring.length];
        if (Math.hypot(u - x, v - z) < 0.004) continue;
        face(
          out,
          slot,
          [
            [x, low, z],
            [u, low, v],
            [u, high, v],
            [x, high, z],
          ],
          tint,
          [v - z, 0, x - u],
        );
      }
  }
}

function block(out, shapes, low, high, tint) {
  walls(out, shapes, low, high, 'body', tint);
  for (const rings of shapes) roofCap(out, rings, high, 'roof', roof);
}

function cupola(out, x, z, rise, diameter, sides, baseY, detail) {
  const radius = diameter / 2;
  const oct = (y, r) => radialRing(y, r, r, 8, [x, z], Math.PI / 8);
  loft(
    out,
    'trim',
    [
      oct(baseY - 0.12, radius * 1.16),
      oct(baseY + 0.43, radius * 1.16),
      oct(baseY + 2.15, radius),
      oct(baseY + 2.54, radius * 1.045),
    ],
    pale,
  );
  if (detail > 0) {
    const drum = oct(baseY + 0.7, radius * 1.012);
    for (const [i, pt] of drum.entries()) {
      const next = drum[(i + 1) % drum.length];
      const a = pt.map((n, j) => n * 0.72 + next[j] * 0.28);
      const b = pt.map((n, j) => n * 0.28 + next[j] * 0.72);
      const direction = [(a[0] + b[0]) / 2 - x, 0, (a[2] + b[2]) / 2 - z];
      const ext = (point) => [
        point[0] + direction[0] * 0.018,
        point[1],
        point[2] + direction[2] * 0.018,
      ];
      const aa = ext(a),
        bb = ext(b);
      face(
        out,
        'glass',
        [aa, bb, [bb[0], bb[1] + 1.28, bb[2]], [aa[0], aa[1] + 1.28, aa[2]]],
        closed,
        direction,
      );
    }
  }
  const y = baseY + 2.52;
  const lift = rise - 2.52;
  const profile = [
    [0, 1.0],
    [0.11, 0.998],
    [0.25, 0.977],
    [0.43, 0.92],
    [0.61, 0.81],
    [0.75, 0.66],
    [0.87, 0.48],
    [0.95, 0.27],
    [0.984, 0.11],
    [1, 0.024],
  ];
  const selected =
    detail > 0 ? profile : profile.filter((_, i) => i % 2 === 0 || i === profile.length - 1);
  loft(
    out,
    'body',
    selected.map(([h, w]) => radialRing(y + h * lift, w * radius, w * radius, sides, [x, z])),
    pale,
  );
}

function stairs(out, detail) {
  const { x, z } = site.portal;
  const count = detail === 0 ? 2 : 5;
  const start = 68.55;
  const end = z + 0.16;
  const depth = (start - end) / count;
  const point = (width, d, level) => [
    x + width,
    level + (width * site.stairSlope * (d - end)) / (start - end),
    d,
  ];
  for (let i = 0; i < count; i++) {
    const y = site.stairY + ((site.floor - site.stairY) * (i + 1)) / count;
    const front = start - i * depth;
    const back = front - depth - 0.005;
    const ring = [
      point(-8.07, front, y),
      point(8.07, front, y),
      point(8.07, back, y),
      point(-8.07, back, y),
    ];
    face(out, 'plinth', ring, ground, [0, 1, 0]);
    for (const [j, a] of ring.entries()) {
      const b = ring[(j + 1) % ring.length],
        base = site.stairY - 0.58;
      face(out, 'plinth', [a, b, [b[0], base, b[2]], [a[0], base, a[2]]], ground, [
        a[2] - b[2],
        0,
        b[0] - a[0],
      ]);
    }
  }
  box(out, 'plinth', [x - 8.05, site.foot, z - 5.2], [x + 8.05, site.floor, z + 0.19], ground);
  if (detail === 0) return;
  for (const direction of [-1, 1]) {
    const offset = x + direction * 8.03;
    box(
      out,
      'trim',
      [offset - 0.115, site.floor, z - 6.06],
      [offset + 0.115, site.floor + 0.32, z + 0.18],
      pale,
    );
  }
}

function portal(out, segments, detail) {
  const { x, z, halfWidth, passageClearance } = site.portal;
  const base = site.floor;
  const radius = halfWidth - 0.21;
  arcade(
    out,
    x,
    base,
    passageClearance - base - radius * 0.94,
    radius,
    12.4,
    z + 0.045,
    2.62,
    segments,
    pale,
    false,
  );
  if (detail > 0) {
    for (const side of [-1, 1]) {
      const a = x + side * 10.18;
      screen(out, a, z + 0.053, detail > 1);
    }
  }
  box(out, 'trim', [x - 10.65, 11.77, z - 0.12], [x + 10.65, 12.16, z + 0.17], pale);
  for (let i = 0; i < 4; i++) {
    const y = site.floor - 0.14 * (i + 1);
    const edge = 59.24 - i * 0.43;
    box(out, 'plinth', [x - 7.72, site.foot, edge - 0.44], [x + 7.72, y, edge + 0.02], ground);
  }
}

function exteriorArcade(out, segments, detail) {
  for (const [centers, z] of [
    [[-39.8, -34.7, -29.6, -24.5], 42.146],
    [[26.8, 32, 37.15, 42.3, 47.45], 43.078],
  ]) {
    for (const x of centers) {
      const r = 1.67;
      const base = 3.44;
      const spring = 6.34;
      face(
        out,
        'glass',
        [
          [x - r, base, z],
          [x + r, base, z],
          [x + r, spring, z],
          [x - r, spring, z],
        ],
        closed,
      );
      for (let i = 0; i < segments; i++) {
        const arc = (j, rad) => {
          const u = (Math.PI * j) / segments;
          return [x + rad * Math.cos(u), spring + rad * 0.91 * Math.sin(u), z];
        };
        const a = arc(i, r),
          b = arc(i + 1, r);
        const triangle = [[x, spring, z], a, b];
        if (normalFor(...triangle)[2] < 0) triangle.reverse();
        out.addTriangle(
          'glass',
          'palette:#ffffff',
          triangle,
          normalFor(...triangle),
          [
            [0, 0],
            [1, 0],
            [0, 1],
          ],
          closed,
        );
        if (detail > 0) face(out, 'trim', [a, arc(i, r + 0.19), arc(i + 1, r + 0.19), b], pale);
      }
      if (detail > 0)
        face(
          out,
          'trim',
          [
            [x - r - 0.13, base - 0.14, z + 0.012],
            [x + r + 0.13, base - 0.14, z + 0.012],
            [x + r + 0.13, base, z + 0.012],
            [x - r - 0.13, base, z + 0.012],
          ],
          shaded,
        );
    }
  }
}

function build(out, segments, detail) {
  const lowerTop = 12.2;
  walls(out, site.lower, site.foot, site.floor, 'plinth', ground);
  walls(out, site.lower, site.floor, lowerTop, 'body', cream);
  block(out, site.skirt, lowerTop - 0.015, 14.42, cream);
  block(out, site.sideRoofs, 14.4, 15.44, pale);
  block(out, site.tall, 15.4, 23.8, cream);
  block(out, site.auditorium, 23.78, 28.1, pale);
  block(out, site.lobby, 23.78, 25.65, pale);
  cupola(out, 5.66, -34.08, 13.9, 23.1, detail === 0 ? 12 : detail === 1 ? 18 : 32, 28.1, detail);
  cupola(out, 5.66, 29.8, 7.72, 12.38, detail === 0 ? 10 : detail === 1 ? 14 : 22, 25.65, detail);
  exteriorArcade(out, segments, detail);
  portal(out, segments * 2, detail);
  stairs(out, detail);
  if (detail < 1) return;
  for (const x of [-19.2, -14.3, -9.4, -4.5, 0.4, 5.3, 10.2, 15.1]) {
    box(out, 'glass', [x - 1.05, 4.75, -70.105], [x + 1.05, 8.89, -69.99], glass);
  }
}
export const buildSkyline = (out) => build(out, 3, 0);
export const buildDistrict = (out) => build(out, 5, 1);
export const buildMaster = (out) => build(out, 10, 2);
