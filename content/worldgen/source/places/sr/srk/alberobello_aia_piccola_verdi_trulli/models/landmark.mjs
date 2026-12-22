import { readFileSync } from 'node:fs';
import {
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

const { houses } = JSON.parse(
  readFileSync(new URL('./verdi-controls.json', import.meta.url), 'utf8'),
);
export const surfaces = {
  whitewash: { slot: 'wall', graph: 'plaster_lime', roughness: 0.98 },
  dryStone: { slot: 'roof', graph: 'stone_limestone_weathered', roughness: 0.99 },
  limestone: { slot: 'foundation', graph: 'stone_limestone_raw', roughness: 0.95 },
  finial: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.92 },
  oak: { slot: 'door', graph: 'wood_plain', roughness: 0.91 },
};
const colors = Object.fromEntries(
  Object.entries({
    whitewash: 'f5f3ea',
    weatheredLime: 'ddd8ca',
    dryStone: '85817a',
    limeTop: 'c9c3ad',
    stone: 'aa9e85',
    wood: '624636',
    paleFinial: 'e6e1cb',
    roofShade: '726f6a',
  }).map(([key, value]) => [key, rgb(value)]),
);
const tint = (color, value) => color.map((n) => Math.min(1, n * value));
const interp = (a, b, t) => a + (b - a) * t;
const orient = (points, expected) => {
  const normal = normalFor(...points);
  if (normal[0] * expected[0] + normal[1] * expected[1] + normal[2] * expected[2] < 0) {
    points.reverse();
    return normal.map((value) => -value);
  }
  return normal;
};
function triangle(out, slot, points, paint, expected) {
  const normal = orient(points, expected);
  if (Math.hypot(...normal) > 0.8) out.addTriangle(slot, '', points, normal, null, paint);
}
function quad(out, slot, p, paint, expected) {
  triangle(out, slot, [p[0], p[1], p[2]], paint, expected);
  triangle(out, slot, [p[0], p[2], p[3]], paint, expected);
}
const xyz = ([x, z], y) => [x, y, z];
const ringArea = (ring) =>
  ring.reduce((area, [x, z], i) => {
    const [u, v] = ring[(i + 1) % ring.length];
    return area + x * v - z * u;
  }, 0);

function wall(out, from, to, b0, b1, t0, t1, normal, door, tier, row, side) {
  const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const point = (u, y, recess = 0) => [
    interp(from[0], to[0], u) - normal[0] * recess,
    y,
    interp(from[1], to[1], u) - normal[2] * recess,
  ];
  const base = (u) => interp(b0, b1, u);
  const roof = (u) => interp(t0, t1, u);
  const paint = tint(colors.whitewash, 0.942 + 0.048 * Math.sin(row * 0.7 + side * 2.08));
  if (tier === 0) {
    quad(out, 'whitewash', [point(0, b0), point(1, b1), point(1, t1), point(0, t0)], paint, normal);
    return;
  }
  const column = (lo, hi) =>
    quad(
      out,
      'whitewash',
      [
        point(lo, base(lo) + 0.55),
        point(hi, base(hi) + 0.55),
        point(hi, roof(hi)),
        point(lo, roof(lo)),
      ],
      paint,
      normal,
    );
  quad(
    out,
    'limestone',
    [point(0, b0), point(1, b1), point(1, b1 + 0.55), point(0, b0 + 0.55)],
    colors.stone,
    normal,
  );
  if (!door) {
    column(0, 1);
    return;
  }
  const center = 0.5 + 0.055 * Math.sin(row + side),
    width = (1.0 + ((row + side) % 3) * 0.105) / length;
  const a = center - width / 2,
    b = center + width / 2;
  const threshold = Math.max(base(a), base(b)) + 0.57;
  const lintel = Math.min(roof(a), roof(b)) - 0.44;
  if (lintel - threshold < 1.68) {
    column(0, 1);
    return;
  }
  const cut = 0.135;
  column(0, a);
  column(b, 1);
  quad(
    out,
    'whitewash',
    [point(a, lintel), point(b, lintel), point(b, roof(b)), point(a, roof(a))],
    paint,
    normal,
  );
  const trim = colors.weatheredLime;
  quad(
    out,
    'oak',
    [
      point(a, threshold, cut),
      point(b, threshold, cut),
      point(b, lintel, cut),
      point(a, lintel, cut),
    ],
    colors.wood,
    normal,
  );
  for (const u of [a, b]) {
    const n = [(to[0] - from[0]) / length, 0, (to[1] - from[1]) / length];
    quad(
      out,
      'limestone',
      [point(u, threshold), point(u, threshold, cut), point(u, lintel, cut), point(u, lintel)],
      trim,
      u === a ? n : n.map((v) => -v),
    );
  }
  quad(
    out,
    'limestone',
    [point(a, lintel), point(b, lintel), point(b, lintel, cut), point(a, lintel, cut)],
    trim,
    [0, -1, 0],
  );
  quad(
    out,
    'limestone',
    [
      point(a, threshold, -0.057),
      point(b, threshold, -0.057),
      point(b, threshold, cut),
      point(a, threshold, cut),
    ],
    colors.limeTop,
    [0, 1, 0],
  );
  if (tier >= 2) {
    const split = lintel - (lintel - threshold) * 0.185;
    quad(
      out,
      'oak',
      [
        point(a, split, cut - 0.004),
        point(b, split, cut - 0.004),
        point(b, split + 0.039, cut - 0.004),
        point(a, split + 0.039, cut - 0.004),
      ],
      tint(colors.wood, 1.14),
      normal,
    );
    if ((row + side) % 3 === 0 && length > 3.55) {
      const a0 = a - 0.17 / length,
        b0 = b + 0.17 / length,
        peak = roof(center) + 0.34;
      const p = [
        point(a0, lintel + 0.13, -0.095),
        point(b0, lintel + 0.13, -0.095),
        point(b0, roof(b0) + 0.014, -0.095),
        point(center, peak, -0.095),
        point(a0, roof(a0) + 0.014, -0.095),
      ];
      for (let i = 1; i < p.length - 1; i++)
        triangle(out, 'whitewash', [p[0], p[i], p[i + 1]], paint, normal);
      const back = [
        point(a0, lintel + 0.13, 0.03),
        point(b0, lintel + 0.13, 0.03),
        point(b0, roof(b0) + 0.014, 0.03),
        point(center, peak, 0.03),
        point(a0, roof(a0) + 0.014, 0.03),
      ];
      for (let i = 2; i < 4; i++)
        quad(out, 'limestone', [p[i], back[i], back[i + 1], p[i + 1]], colors.limeTop, [0, 1, 0]);
    }
  }
  if (tier === 3)
    for (let i = 1; i <= 5; i++) {
      const u = interp(a, b, i / 6);
      quad(
        out,
        'oak',
        [
          point(u - 0.003, threshold, cut - 0.004),
          point(u + 0.003, threshold, cut - 0.004),
          point(u + 0.003, lintel, cut - 0.004),
          point(u - 0.003, lintel, cut - 0.004),
        ],
        tint(colors.wood, 0.7),
        normal,
      );
    }
}

function wallsAndDeck(out, house, tier) {
  house.rings.forEach((ring, index) => {
    const sign = Math.sign(ringArea(ring)) * (index === 0 ? 1 : -1);
    ring.forEach((from, j) => {
      const k = (j + 1) % ring.length,
        to = ring[k];
      const x = to[0] - from[0],
        z = to[1] - from[1],
        d = Math.hypot(x, z);
      if (d < 0.012) return;
      const normal = [(z / d) * sign, 0, (-x / d) * sign];
      wall(
        out,
        from,
        to,
        house.bases[index][j],
        house.bases[index][k],
        house.tops[index][j],
        house.tops[index][k],
        normal,
        index === 0 && house.frontage.includes(j),
        tier,
        house.number,
        j,
      );
    });
  });
  const tops = house.tops.flat();
  const vertex = house.rings.flat().map((point, index) => xyz(point, tops[index]));
  const triangles = [];
  for (let i = 0; i < house.roofTriangles.length; i += 3) {
    const points = house.roofTriangles.slice(i, i + 3).map((index) => vertex[index]);
    triangle(out, 'dryStone', points, tint(colors.dryStone, 1.11), [0, 1, 0]);
    triangles.push(points);
  }
  return (x, z, fallback) => {
    for (const [[x0, y0, z0], [x1, y1, z1], [x2, y2, z2]] of triangles) {
      const u = x1 - x0,
        v = z1 - z0,
        s = x2 - x0,
        t = z2 - z0,
        d = u * t - v * s;
      if (Math.abs(d) < 1e-9) continue;
      const a = ((x - x0) * t - (z - z0) * s) / d,
        b = (u * (z - z0) - v * (x - x0)) / d;
      if (a >= -1e-6 && b >= -1e-6 && a + b <= 1 + 1e-6) return y0 + a * (y1 - y0) + b * (y2 - y0);
    }
    return fallback;
  };
}

function roofExtent([x, z], dx, dz, rings, neighbors, radius) {
  let end = radius * 1.44;
  for (const ring of rings)
    for (let i = 0; i < ring.length; i++) {
      const [a, b] = ring[i],
        [c, d] = ring[(i + 1) % ring.length];
      const u = c - a,
        v = d - b,
        k = dx * v - dz * u;
      if (Math.abs(k) < 1e-9) continue;
      const xx = a - x,
        zz = b - z;
      const ray = (xx * v - zz * u) / k,
        line = (xx * dz - zz * dx) / k;
      if (ray > 0 && line >= 0 && line <= 1) end = Math.min(end, ray - 0.028);
    }
  for (const other of neighbors) {
    const u = other.center[0] - x,
      v = other.center[1] - z,
      d = Math.hypot(u, v),
      dot = u * dx + v * dz;
    if (dot <= 0 || d >= radius * 2.05 + other.radius) continue;
    const bisect = (d * d) / (2 * dot) + 0.145;
    end = Math.min(end, bisect);
  }
  return Math.max(0.27, end);
}

function cone(out, roof, tier, roofDeck, i, footprint, neighbors) {
  const {
    center: [x, z],
    radius,
    rise,
    roofY,
  } = roof;
  const sides = [7, 10, 17, 24][tier],
    courses = [1, 3, 8, 16][tier];
  const base = roofDeck(x, z, roofY),
    angle = i * 0.407;
  const color = tint(colors.dryStone, 0.79 + 0.25 * (0.5 + 0.5 * Math.sin(i * 11.11)));
  const tip = 0.112;
  const extents = Array.from({ length: sides }, (_, k) => {
    const az = (k / sides) * Math.PI * 2 + angle,
      dx = Math.cos(az),
      dz = Math.sin(az);
    return { dx, dz, limit: roofExtent([x, z], dx, dz, footprint, neighbors, radius) };
  });
  const rings = Array.from({ length: courses + 1 }, (_, j) => {
    const t = j / courses;
    const taper = 0.71 * Math.pow(1 - t, 1.34) + 0.29 * Math.pow(1 - t, 0.65);
    return extents.map(({ dx, dz, limit }) => {
      const r =
        tip +
        (limit - tip) * taper +
        (tier >= 2 && j > 0 && j < courses ? (j % 2 ? 0.018 : -0.009) : 0);
      const xx = x + dx * r,
        zz = z + dz * r;
      const localDeck = roofDeck(xx, zz, base);
      return [xx, base + rise * t + (1 - t) * (localDeck - base - 0.1), zz];
    });
  });
  for (let j = 1; j < rings.length; j++) {
    const shade = tier >= 2 ? tint(color, 0.933 + (j % 4) * 0.027) : color;
    for (let k = 0; k < sides; k++) {
      const next = (k + 1) % sides;
      const a = rings[j - 1],
        b = rings[j];
      const expected = [a[k][0] - x, 0.43, a[k][2] - z];
      quad(out, 'dryStone', [a[k], a[next], b[next], b[k]], shade, expected);
    }
  }
  const end = base + rise;
  if (tier === 0) {
    const q = rings.at(-1);
    for (let i = 1; i < q.length - 1; i++)
      triangle(out, 'dryStone', [q[0], q[i], q[i + 1]], color, [0, 1, 0]);
    return;
  }
  const ornament =
    i % 4 === 0
      ? [
          [0, 0.12],
          [0.12, 0.082],
          [0.18, 0.144],
          [0.255, 0.083],
          [0.289, 0.044],
        ]
      : [
          [0, 0.115],
          [0.15, 0.09],
          [0.235, 0.054],
        ];
  const indices = Array.from({ length: tier === 3 ? 10 : 6 }, (_, i) => i);
  const crown = ornament.map(([y, r]) =>
    indices.map((j) => {
      const a = (-j * 2 * Math.PI) / indices.length;
      return [x + Math.cos(a) * r, end + y - 0.039, z + Math.sin(a) * r];
    }),
  );
  loft(out, 'finial', crown, i % 6 === 0 ? colors.stone : colors.paleFinial);
}

function build(out, tier) {
  for (const house of houses) {
    const roof = wallsAndDeck(out, house, tier);
    for (const [i, row] of house.cones.entries()) {
      cone(
        out,
        row,
        tier,
        roof,
        house.number + i * 17,
        house.rings,
        house.cones.filter((other) => other !== row),
      );
    }
  }
}
export const buildSkyline = outward((out) => build(out, 0), { grade: -4, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -4, maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { grade: -4 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -4 });
export const buildMaster = buildCloseup;
