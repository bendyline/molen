import { outwardLevels } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
/** The combined Shinmei-style shrine with the public steps and open west porch. */
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import triangulate from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import site from './site-controls.json' with { type: 'json' };

export const surfaces = {
  timber: { slot: 'wall', graph: 'wood_vertical', roughness: 0.9, metallic: 0 },
  trim: { slot: 'trim', graph: 'wood_painted_lap', roughness: 0.78, metallic: 0 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.62, metallic: 0.29 },
  stone: { slot: 'foundation', graph: 'stone_granite', roughness: 0.86, metallic: 0 },
  fitting: { slot: 'trim', graph: 'metal_painted', roughness: 0.45, metallic: 0.55 },
  curtain: { slot: 'door', localRef: 'palette:#fffff5', roughness: 0.95, metallic: 0 },
  glazing: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.34, metallic: 0.06 },
};
const tint = {
  wall: rgb('513d2e'),
  darkWall: rgb('39281f'),
  frame: rgb('4c3929'),
  newWood: rgb('7b6652'),
  roof: rgb('556862'),
  roofDark: rgb('384441'),
  entry: rgb('40342c'),
  limestone: rgb('938e84'),
  pale: rgb('f0e9d7'),
  mat: rgb('893a38'),
  gold: rgb('daac52'),
  glass: rgb('6a6a5a'),
};
const { center, left, right, z: front } = site.entry;
const reference = 'palette:#ffffff';

function face(out, slot, points, direction, color) {
  const normal = normalFor(...points);
  const p =
    normal.reduce((dot, value, i) => dot + value * direction[i], 0) > 0
      ? points
      : [...points].reverse();
  const n = normalFor(...p);
  if (p.length === 3)
    out.addTriangle(
      slot,
      reference,
      p,
      n,
      [
        [0, 0],
        [1, 0],
        [0, 1],
      ],
      color,
    );
  else quad(out, slot, p, n, color);
}

function cap(out, slot, ring, height, direction, color) {
  const triangles = triangulate(ring.flat());
  for (let i = 0; i < triangles.length; i += 3) {
    const points = triangles
      .slice(i, i + 3)
      .map((j) => [ring[j][0], height(...ring[j]), ring[j][1]]);
    face(out, slot, points, [0, direction, 0], color);
  }
}

function edges(ring) {
  return ring.map(([x, z], i) => {
    const [u, v] = ring[(i + 1) % ring.length];
    const len = Math.hypot(u - x, v - z);
    const dx = (u - x) / len;
    const dz = (v - z) / len;
    const normal = [dz, 0, -dx];
    const point = (d, y, offset = 0) => [x + dx * d + dz * offset, y, z + dz * d - dx * offset];
    return { len, normal, point, center: point(len * 0.5, 0) };
  });
}

function panel(out, slot, edge, left, right, lo, hi, offset, color) {
  const p = edge.point;
  face(
    out,
    slot,
    [p(left, lo, offset), p(right, lo, offset), p(right, hi, offset), p(left, hi, offset)],
    edge.normal,
    color,
  );
}

function cutSection(out, slot, x, z, i, j, y1, y2, depth, color) {
  box(out, slot, [x + i, y1, z], [x + j, y2, z + depth], color);
}

function roofHeight(zone, x, z) {
  const p = zone.ridgeAxis === 'z' ? z : x;
  const span = Math.max(0.001, (zone.edge[1] - zone.edge[0]) / 2);
  const t = Math.max(0, 1 - Math.abs(p - zone.ridge) / span);
  return zone.low + (zone.high - zone.low) * t * (0.89 + 0.11 * t);
}

function zoneRoof(out, zone, detail) {
  const height = (x, z) => roofHeight(zone, x, z);
  for (const ring of zone.faces) {
    cap(out, 'roof', ring, height, 1, zone.name === 'porch' ? tint.roofDark : tint.roof);
    for (const edge of edges(ring)) {
      const a = edge.point(0, 0);
      const b = edge.point(edge.len, 0);
      a[1] = height(a[0], a[2]);
      b[1] = height(b[0], b[2]);
      if (Math.abs(a[1] - zone.low) > 0.015 || Math.abs(b[1] - zone.low) > 0.015) {
        const belowA = [a[0], zone.low, a[2]],
          belowB = [b[0], zone.low, b[2]];
        const points =
          a[1] < zone.low + 0.015
            ? [belowA, belowB, b]
            : b[1] < zone.low + 0.015
              ? [belowA, b, a]
              : [belowA, belowB, b, a];
        face(out, 'timber', points, edge.normal, tint.darkWall);
      }
      if (detail > 0 && edge.len > 0.26) beam(out, 'roof', a, b, 0.075, 0.105, tint.roofDark);
    }
  }
}

function foundation(out) {
  for (const edge of edges(site.outline))
    panel(out, 'stone', edge, 0, edge.len, site.foot, 0.775, 0, tint.limestone);
  cap(out, 'stone', site.outline, () => site.foot, -1, tint.limestone);
  cap(out, 'stone', site.outline, () => 0.775, 1, tint.limestone);
}

function body(out, zone, detail) {
  if (zone.name === 'porch') return;
  for (const edge of edges(zone.ring)) {
    panel(
      out,
      'timber',
      edge,
      0,
      edge.len,
      0.775,
      zone.low + 0.001,
      0,
      zone.name.includes('wing') ? tint.darkWall : tint.wall,
    );
    if (edge.len < 0.8) continue;
    panel(out, 'trim', edge, 0, edge.len, zone.low - 0.34, zone.low, 0.021, tint.frame);
    if (detail < 0 || edge.len < 3.08) continue;
    const divisions = Math.min(5, Math.ceil(edge.len / 3.14));
    const gap = edge.len / divisions;
    for (let i = 0; i <= divisions; i++) {
      const at = Math.min(edge.len - 0.065, Math.max(0.065, i * gap));
      panel(out, 'trim', edge, at - 0.061, at + 0.061, 0.8, zone.low - 0.16, 0.042, tint.frame);
    }
    if (zone.name === 'offering-gallery' || edge.center[2] > 3.85) continue;
    const top = Math.min(zone.low - 0.45, 2.9);
    for (let i = 0; i < divisions; i++) {
      const a = (i + 0.5) * gap - 0.53,
        b = a + 1.06;
      panel(out, 'trim', edge, a - 0.075, b + 0.075, 1.42, top + 0.08, 0.05, tint.newWood);
      panel(out, 'glazing', edge, a, b, 1.49, top, 0.059, tint.glass);
      if (detail < 1) continue;
      panel(
        out,
        'trim',
        edge,
        a,
        b,
        (top + 1.49) * 0.5,
        (top + 1.49) * 0.5 + 0.046,
        0.078,
        tint.frame,
      );
      const middle = (a + b) * 0.5;
      panel(out, 'trim', edge, middle - 0.021, middle + 0.021, 1.49, top, 0.076, tint.frame);
    }
  }
}

function curtains(out, detail) {
  const width = 5.78;
  const sections = detail < 1 ? 5 : 10;
  const z = front - 0.6;
  for (let i = 0; i < sections; i++) {
    const a = center - width * 0.5 + (width * i) / sections;
    const b = center - width * 0.5 + (width * (i + 1)) / sections;
    const d = z - 0.09 * (i % 2);
    face(
      out,
      'curtain',
      [
        [a, 3.089, d],
        [b, 3.03, d],
        [b, 3.83, z],
        [a, 3.83, z],
      ],
      [0, 0, 1],
      i % 2 === 0 ? tint.pale : rgb('dfd8c7'),
    );
  }
  if (detail < 0) return;
  for (const x of [center - 1.64, center, center + 1.64]) {
    const y = 3.413;
    const p = (i) => [
      x + Math.sin((i * Math.PI) / 6) * 0.138,
      y + Math.cos((i * Math.PI) / 6) * 0.138,
      z + 0.014,
    ];
    const middle = [x, y, z + 0.014];
    for (let i = 0; i < 12; i++)
      face(out, 'fitting', [middle, p(i), p(i + 1)], [0, 0, 1], tint.gold);
  }
}

function stairBlock(out, slot, halfWidth, low, high, near, far, color) {
  const x = [center - halfWidth, center + halfWidth];
  const y = (j, height) => height + site.gradeSlope * (x[j] - center);
  const p = (j, height, z) => [x[j], y(j, height), z];
  const a = p(0, low, near);
  const b = p(1, low, near);
  const c = p(1, low, far);
  const d = p(0, low, far);
  const u = p(0, high, near);
  const v = p(1, high, near);
  const w = p(1, high, far);
  const q = p(0, high, far);
  for (const [points, outward] of [
    [
      [a, b, c, d],
      [0, -1, 0],
    ],
    [
      [u, v, w, q],
      [0, 1, 0],
    ],
    [
      [a, b, v, u],
      [0, 0, -1],
    ],
    [
      [c, d, q, w],
      [0, 0, 1],
    ],
    [
      [d, a, u, q],
      [-1, 0, 0],
    ],
    [
      [b, c, w, v],
      [1, 0, 0],
    ],
  ])
    face(out, slot, points, outward, color);
}

function porch(out, detail) {
  const stairs = [0.16, 0.334, 0.508, 0.684, 0.775];
  for (const [i, height] of stairs.entries()) {
    const top = site.threshold + height - 0.16;
    const base =
      i === 0 ? Math.min(-0.38, site.threshold - 0.28) : site.threshold + stairs[i - 1] - 0.175;
    const toe = site.stairToe - i * 0.315;
    stairBlock(out, 'stone', 2.9, base, top, front - 0.065, toe, tint.limestone);
    if (detail >= 0)
      stairBlock(
        out,
        'curtain',
        1.19,
        top + 0.007,
        top + 0.011,
        front - 0.03,
        toe - 0.004,
        tint.mat,
      );
  }
  for (const x of [left + 0.44, right - 0.44]) {
    cutSection(
      out,
      'trim',
      center,
      front - 0.48,
      x - center - 0.155,
      x - center + 0.155,
      0.775,
      3.83,
      0.31,
      tint.frame,
    );
    if (detail < 1) continue;
    cutSection(
      out,
      'fitting',
      center,
      front - 0.51,
      x - center - 0.166,
      x - center + 0.166,
      0.81,
      1.03,
      0.35,
      tint.gold,
    );
    const inside = x + Math.sign(center - x) * 0.73;
    beam(
      out,
      'trim',
      [x, 3.14, front - 0.34],
      [inside, 3.68, front - 0.34],
      0.132,
      0.135,
      tint.newWood,
    );
  }
  cutSection(
    out,
    'trim',
    center,
    front - 0.68,
    left - center + 0.11,
    right - center - 0.11,
    3.75,
    4.007,
    0.32,
    tint.frame,
  );
  cutSection(out, 'trim', center, front - 2.62, -3.05, 3.05, 0.79, 3.87, 0.19, tint.frame);
  cutSection(out, 'timber', center, front - 2.44, -2.66, 2.66, 0.83, 3.58, 0.06, tint.entry);
  if (detail >= 0)
    for (let i = -5; i <= 5; i++)
      cutSection(
        out,
        'trim',
        center,
        front - 2.39,
        i * 0.438 - 0.033,
        i * 0.438 + 0.033,
        0.87,
        3.4,
        0.025,
        tint.newWood,
      );
  if (detail > 1) {
    for (const x of [-2.42, -1.22, 0, 1.22, 2.42]) {
      cutSection(
        out,
        'fitting',
        center,
        front - 0.348,
        x - 0.047,
        x + 0.047,
        3.825,
        3.922,
        0.027,
        tint.gold,
      );
      cutSection(
        out,
        'trim',
        center,
        front - 2.393,
        x - 0.036,
        x + 0.036,
        1.24,
        1.47,
        0.031,
        tint.frame,
      );
    }
  }
  // The tall front bargeboards cross above the small porch ridge.
  const z = front + 0.12;
  const peak = site.zones[0].high;
  for (const side of [-1, 1]) {
    const end = (x) => [center + side * x, peak - 0.85 * x, z];
    beam(out, 'trim', end(4.21), end(-0.97), 0.31, 0.32, tint.frame);
    for (const x of [-0.9, 0, 3.88]) {
      beam(out, 'fitting', end(x + 0.12), end(x - 0.1), 0.36, 0.37, tint.gold);
    }
    if (detail >= 0) for (const x of [1.78, 2.72])
      beam(out, 'fitting', end(x + 0.091), end(x - 0.091), 0.34, 0.36, tint.gold);
  }
  cutSection(out, 'fitting', center, z - 0.22, -0.45, 0.45, 4.43, 5.94, 0.23, tint.gold);
  cutSection(out, 'trim', center, z, -0.37, 0.37, 4.51, 5.86, 0.05, tint.entry);
  if (detail >= 0) for (const y of [4.76, 5.15, 5.54])
    cutSection(out, 'fitting', center, z + 0.04, -0.1, 0.1, y - 0.12, y + 0.12, 0.05, tint.gold);
  curtains(out, detail);
}

function finials(out, detail) {
  const hall = site.zones.find((z) => z.name === 'worship');
  const y = hall.high;
  const z = hall.ridge;
  const low = detail < 0 ? [-4.8, 3.8] : [-5.3, -2.9, -0.4, 2.15, 4.72];
  for (const x of low) {
    beam(out, 'trim', [x, y + 0.09, z - 0.68], [x, y + 0.09, z + 0.68], 0.22, 0.22, tint.frame);
    if (detail >= 0) {
      beam(
        out,
        'fitting',
        [x, y + 0.09, z - 0.71],
        [x, y + 0.09, z - 0.53],
        0.231,
        0.232,
        tint.gold,
      );
      beam(
        out,
        'fitting',
        [x, y + 0.09, z + 0.53],
        [x, y + 0.09, z + 0.71],
        0.231,
        0.232,
        tint.gold,
      );
    }
  }
  for (const x of [-6.53, 5.04]) {
    for (const sign of [-1, 1]) {
      const a = [x, y - 0.25, z - sign * 0.67],
        b = [x, 10.59, z + sign * 0.8];
      beam(out, 'trim', a, b, 0.176, detail < 0 ? 0.198 : 0.25, tint.frame);
      if (detail >= 0) {
        const p = [x, 10.3, z + sign * 0.56];
        beam(out, 'fitting', p, b, 0.192, 0.265, tint.gold);
      }
    }
  }
}

function build(out, detail) {
  foundation(out);
  for (const zone of site.zones) {
    body(out, zone, detail);
    zoneRoof(out, zone, detail);
  }
  porch(out, detail);
  finials(out, detail);
}
export const { buildSkyline, buildDistrict, buildStreet, buildCloseup } = outwardLevels({
  buildSkyline: (out) => build(out, -1),
  buildDistrict: (out) => build(out, 0),
  buildStreet: (out) => build(out, 1),
  buildCloseup: (out) => build(out, 2),
});
