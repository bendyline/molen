/** The Belvedere mansion, raised portico, broad stairs and stucco arcades. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  profile,
  quad,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  plaster: { graph: 'concrete_plain', slot: 'wall', roughness: 0.9, metallic: 0 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.86, metallic: 0 },
  frame: { graph: 'metal_painted', slot: 'trim', roughness: 0.68, metallic: 0 },
  pane: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.6, metallic: 0 },
};

const stucco = [0.88, 0.853, 0.775];
const white = [0.93, 0.911, 0.851];
const stone = [0.67, 0.62, 0.541];
const roof = [0.54, 0.533, 0.501];
const timber = [0.24, 0.36, 0.324];
const recess = [0.24, 0.236, 0.191];

function arch(out, x, y, z, half, straight, side, detail, panel = timber) {
  const centerY = y + straight;
  const ref = 'palette:#ffffff';
  const edge = (a, r, depth) => [x + r * Math.cos(a), centerY + r * Math.sin(a), z + side * depth];
  const front = (points) => (side === 1 ? points : points.reverse());
  const p = [
    [x - half, y, z],
    [x + half, y, z],
    [x + half, centerY, z],
    [x - half, centerY, z],
  ];
  quad(out, 'pane', front(p), [0, 0, side], panel);
  const sides = detail ? 8 : 4;
  const center = [x, centerY, z];
  for (let i = 0; i < sides; i++) {
    const a = (Math.PI * i) / sides;
    const b = (Math.PI * (i + 1)) / sides;
    const points = front([center, edge(a, half, 0), edge(b, half, 0)]);
    out.addTriangle(
      'pane',
      ref,
      points,
      normalFor(...points),
      [
        [0, 0],
        [1, 0],
        [1, 1],
      ],
      recess,
    );
    if (!detail) continue;
    const band = front([
      edge(a, half, 0.05),
      edge(a, half + 0.16, 0.05),
      edge(b, half + 0.16, 0.05),
      edge(b, half, 0.05),
    ]);
    quad(out, 'plaster', band, [0, 0, side], white);
  }
  if (detail) {
    box(
      out,
      'frame',
      [x - 0.035, y, z - 0.045],
      [x + 0.035, centerY + half * 0.94, z + 0.045],
      recess,
    );
    box(
      out,
      'frame',
      [x - half, y + straight * 0.69, z - 0.045],
      [x + half, y + straight * 0.69 + 0.068, z + 0.045],
      recess,
    );
  }
}

function classicalColumn(out, x, z, from, to, tier) {
  const radius = (to - from) * 0.042;
  const sides = tier === 'master' ? 10 : tier === 'district' ? 8 : 6;
  const height = to - from;
  const station = (h, r) => [from + height * h, r * radius, r * radius, 'plaster', white];
  if (tier === 'district') {
    profile(out, [station(0, 1.47), station(0.12, 1), station(0.87, 0.83), station(1, 1.37)], 6, [
      x,
      z,
    ]);
    return;
  }
  profile(
    out,
    [
      station(0, 1.54),
      station(0.05, 1.54),
      station(0.1, 1.06),
      station(0.86, 0.8),
      station(0.94, 1.29),
      station(1, 1.37),
    ],
    sides,
    [x, z],
  );
}

import { prism } from '../../../../../../../../packages/worldgen/scripts/attraction-structure-kit.mjs';
import plan from '../site-controls.json' with { type: 'json' };

const door = [0.24, 0.137, 0.079];
const aged = [0.74, 0.738, 0.7];
const stoneStep = [0.47, 0.444, 0.404];

function staircase(out, side, flight, tier) {
  const start = flight.roof;
  const count = tier === 'master' ? (side === 1 ? 30 : 23) : tier === 'district' ? 12 : 3;
  const run = flight.base - start;
  const x = flight.center;
  for (let i = 0; i < count; i++) {
    const a = side * (start + (run * i) / count),
      b = side * (start + (run * (i + 1)) / count);
    const width = flight.width * 0.5 + ((side === 1 ? 1.3 : 0.55) * i) / count;
    const top = flight.platformHeight * (1 - i / count);
    box(
      out,
      'plaster',
      [x - width, -0.28, Math.min(a, b)],
      [x + width, top, Math.max(a, b)],
      stoneStep,
    );
  }
  if (tier === 'skyline') return;
  const guide = (end, t) => [
    x + end * (flight.width * 0.5 + (side === 1 ? 1.3 : 0.55) * t + 0.19),
    flight.platformHeight * (1 - t) + 0.8,
    side * (start + run * t),
  ];
  for (const end of [-1, 1]) {
    const [ax, ay, az] = guide(end, 0),
      [bx, by, bz] = guide(end, 1);
    const edge = [
      [ax - 0.22, ay, az],
      [bx - 0.22, by, bz],
      [bx + 0.22, by, bz],
      [ax + 0.22, ay, az],
    ];
    quad(out, 'plaster', edge, [0, 1, 0], white);
    const posts = tier === 'master' ? 19 : 8;
    for (let i = 0; i <= posts; i++) {
      const [xx, y, z] = guide(end, i / posts);
      const w = i === 0 || i === posts ? 0.18 : 0.071;
      box(out, 'plaster', [xx - w, y - 0.79, z - w], [xx + w, y, z + w], white);
    }
  }
}

function balustrade(out, left, right, z, y, tier) {
  box(out, 'plaster', [left, y, z - 0.17], [right, y + 0.145, z + 0.17], stucco);
  box(out, 'plaster', [left, y + 0.72, z - 0.16], [right, y + 0.85, z + 0.16], white);
  if (tier !== 'master') return;
  const n = Math.max(2, Math.floor((right - left) / 0.7));
  for (let i = 0; i <= n; i++) {
    const x = left + ((right - left) * i) / n;
    box(out, 'plaster', [x - 0.07, y + 0.14, z - 0.1], [x + 0.07, y + 0.74, z + 0.1], white);
  }
}

function straightPanel(out, x, bottom, z, width, height, side, color) {
  const points = [
    [x - width * 0.5, bottom, z],
    [x + width * 0.5, bottom, z],
    [x + width * 0.5, bottom + height, z],
    [x - width * 0.5, bottom + height, z],
  ];
  quad(out, 'pane', side === 1 ? points : points.reverse(), [0, 0, side], color);
  box(
    out,
    'plaster',
    [x - width * 0.58, bottom - 0.17, z - 0.11],
    [x + width * 0.58, bottom, z + 0.11],
    white,
  );
}

function serviceRange(out, shape, tier) {
  const [x0, z0, x1, z1] = shape.bounds;
  const skirt = shape.name === 'south-east terrace' ? [0.82, 0.799, 0.748] : stucco;
  box(out, 'plaster', [x0, 4.21, z0], [x1, shape.top - 0.11, z1], skirt);
  box(
    out,
    'roof',
    [x0 + 0.09, shape.top - 0.12, z0 + 0.09],
    [x1 - 0.08, shape.top + 0.09, z1 - 0.08],
    roof,
  );
  box(
    out,
    'plaster',
    [x0 - 0.12, shape.top - 0.44, z0 - 0.12],
    [x1 + 0.11, shape.top - 0.17, z1 + 0.11],
    white,
  );
  if (tier === 'skyline' || shape.name === 'main central range') return;
  const count = Math.min(tier === 'master' ? 9 : 4, Math.max(2, Math.floor((x1 - x0) / 4.2)));
  for (const side of [-1, 1]) {
    for (let i = 0; i < count; i++) {
      const x = x0 + ((x1 - x0) * (i + 0.5)) / count;
      const z = side === 1 ? z1 + 0.024 : z0 - 0.024;
      if (i % 2 === 0 || shape.top < 11.2) straightPanel(out, x, 5.48, z, 1.46, 2.12, side, timber);
      else arch(out, x, 5.42, z, 0.72, 1.78, side, tier === 'master');
      if (shape.top > 12) straightPanel(out, x, shape.top - 3.61, z, 1.13, 1.77, side, timber);
    }
  }
  if (tier === 'master' && x1 > 52 && z1 - z0 > 6) {
    const num = Math.min(5, Math.max(2, Math.floor((z1 - z0) / 3.65)));
    for (let i = 0; i < num; i++) {
      const z = z0 + ((z1 - z0) * (i + 0.5)) / num;
      box(out, 'pane', [x1 + 0.016, 5.02, z - 0.67], [x1 + 0.026, 7.17, z + 0.67], timber);
      box(out, 'plaster', [x1 + 0.01, 4.95, z - 0.78], [x1 + 0.14, 5.09, z + 0.78], white);
      if (shape.top > 11.6) {
        box(
          out,
          'pane',
          [x1 + 0.018, shape.top - 3.95, z - 0.52],
          [x1 + 0.025, shape.top - 2.23, z + 0.52],
          timber,
        );
        box(
          out,
          'plaster',
          [x1 + 0.01, shape.top - 4.03, z - 0.61],
          [x1 + 0.112, shape.top - 3.91, z + 0.61],
          white,
        );
      }
    }
  }
}

function pavilion(out, side, flight, tier) {
  const x = flight.center,
    half = side === 1 ? 9.25 : 8.85;
  const front = side * flight.roof;
  const back = side === 1 ? 27.78 : -19.05;
  const deck = flight.platformHeight;
  const middle = side === 1 ? 11.72 : 10.5;
  const height = side === 1 ? 19.4 : 16.35;
  const bodyZ = front - side * 1.55,
    postZ = front - side * 0.55;
  const f = (material, left, y0, z0, right, y1, z1, paint) =>
    box(out, material, [x + left, y0, Math.min(z0, z1)], [x + right, y1, Math.max(z0, z1)], paint);
  f('plaster', -half, -1.22, back, half, deck, front, aged);
  f('plaster', -half + 0.26, deck, back, half - 0.26, height - 0.64, bodyZ, white);
  f('roof', -half + 0.27, height - 0.62, back + 0.1, half - 0.27, height - 0.35, bodyZ, roof);
  f('plaster', -half - 0.25, middle - 0.5, back, half + 0.25, middle + 0.09, front, stucco);
  f(
    'plaster',
    -half - 0.3,
    middle - 0.28,
    back,
    half + 0.3,
    middle + 0.13,
    front + side * 0.22,
    white,
  );
  f(
    'plaster',
    -half - 0.35,
    height - 0.72,
    back,
    half + 0.35,
    height - 0.1,
    front + side * 0.16,
    white,
  );
  f('plaster', -half - 0.16, height - 0.1, back, half + 0.16, height + 0.13, front, stucco);
  if (tier === 'skyline') return;
  const spacing = (half - 0.53) * 0.4;
  for (let i = 0; i < 6; i++) {
    const u = (i - 2.5) * spacing;
    classicalColumn(out, x + u, postZ, deck, middle - 0.35, tier);
    classicalColumn(out, x + u, postZ, middle + 0.45, height - 0.77, tier);
  }
  for (let i = 0; i < 5; i++) {
    const u = (i - 2) * spacing;
    arch(
      out,
      x + u,
      deck + 0.02,
      bodyZ + side * 0.081,
      1.03,
      2.86,
      side,
      tier === 'master',
      side === 1 ? door : timber,
    );
    straightPanel(
      out,
      x + u,
      middle + 1.03,
      bodyZ + side * 0.084,
      1.63,
      2.29,
      side,
      side === 1 ? door : timber,
    );
    const pediment = [
      [x + u - 1.03, middle + 3.58, bodyZ + side * 0.12],
      [x + u + 1.03, middle + 3.58, bodyZ + side * 0.12],
      [x + u, middle + 4.03, bodyZ + side * 0.12],
    ];
    const points = side > 0 ? pediment : pediment.reverse();
    out.addTriangle(
      'plaster',
      'palette:#ffffff',
      points,
      normalFor(...points),
      [
        [0, 0],
        [1, 0],
        [0.5, 1],
      ],
      stucco,
    );
    if (i !== 2)
      balustrade(out, x + u - 1.35, x + u + 1.35, front - side * 0.06, middle + 0.15, tier);
  }
  if (tier === 'master') {
    for (const u of [-0.78, -0.41, 0, 0.41, 0.78])
      f(
        'plaster',
        u * half - 0.65,
        height + 0.04,
        front - side * 0.24,
        u * half + 0.65,
        height + 0.43,
        front + side * 0.03,
        white,
      );
    for (const sideX of [-1, 1]) {
      for (let i = 1; i < 4; i++) {
        const z = front + ((back - front) * i) / 4;
        classicalColumn(out, x + sideX * (half - 0.11), z, deck, middle - 0.33, tier);
        classicalColumn(out, x + sideX * (half - 0.11), z, middle + 0.37, height - 0.78, tier);
      }
    }
  }
}

function plinthDetail(out, ring) {
  const direction = Math.sign(
    ring.reduce((sum, [x, z], i) => {
      const [u, v] = ring[(i + 1) % ring.length];
      return sum + x * v - u * z;
    }, 0),
  );
  for (let i = 0; i < ring.length; i++) {
    const [x, z] = ring[i],
      [u, v] = ring[(i + 1) % ring.length];
    const len = Math.hypot(u - x, v - z);
    if (len < 5.7) continue;
    const nx = (direction * (v - z)) / len,
      nz = (-direction * (u - x)) / len;
    const point = (along, y, depth) => [
      x + ((u - x) * along) / len + nx * depth,
      y,
      z + ((v - z) * along) / len + nz * depth,
    ];
    const band = (a, b, y, h, depth, color, key = 'plaster') => {
      const points = [
        point(a, y, depth),
        point(b, y, depth),
        point(b, y + h, depth),
        point(a, y + h, depth),
      ];
      quad(out, key, direction === 1 ? points.reverse() : points, [nx, 0, nz], color);
    };
    for (const y of [0.44, 1.17, 2.22, 3.81])
      band(0.08, len - 0.08, y, 0.042, 0.015, [0.57, 0.566, 0.524]);
    const count = Math.min(7, Math.floor(len / 5.4));
    for (let bay = 0; bay < count; bay++) {
      const center = (len * (bay + 0.5)) / count;
      band(center - 0.57, center + 0.57, 1.22, 1.45, 0.027, recess, 'pane');
      band(center - 0.47, center + 0.47, 1.32, 1.19, 0.041, timber, 'pane');
      band(center - 0.64, center + 0.64, 1.11, 0.13, 0.061, white);
    }
  }
}

function mansion(out, tier) {
  // The mapped north protrusion includes the stair landing. Let the separate pavilion and
  // stair meshes meet at that lower deck instead of filling the approach with the main plinth.
  const plinth = plan.outline.map(([x, z]) => [
    x,
    Math.abs(x - plan.north.center) < 10.1 ? Math.max(z, -27.5) : z,
  ]);
  prism(out, 'plaster', plinth, -1.55, 4.48, aged);
  for (const shape of plan.masses) serviceRange(out, shape, tier);
  for (const [side, flight] of [
    [1, plan.south],
    [-1, plan.north],
  ]) {
    pavilion(out, side, flight, tier);
    staircase(out, side, flight, tier);
  }
  if (tier === 'master') plinthDetail(out, plinth);
}

export const buildMaster = (out) => mansion(out, 'master');
export const buildDistrict = (out) => mansion(out, 'district');
export const buildSkyline = (out) => mansion(out, 'skyline');
