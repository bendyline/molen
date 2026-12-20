/** East-facing glazed socle, Bastion and three stepped office volumes at Porte de Clichy. */
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import triangulate from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'concrete_plain', roughness: 0.82 },
  green: { slot: 'roof', graph: 'membrane', roughness: 0.96 },
  metal: { slot: 'trim', graph: 'metal_painted', metallic: 0.38, roughness: 0.43 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Muted double-skin curtain wall',
    metallic: 0.24,
    roughness: 0.32,
  },
};
const silver = rgb('d0d8d7');
const frame = rgb('adbcbc');
const concrete = rgb('adb1a6');
const podiumPane = rgb('829eaa');
const sidePane = rgb('91a9b1');
const bright = rgb('a9bcc3');
const blue = rgb('8ca8b5');
const rearPane = rgb('899da4');
const shadow = rgb('4d616a');
const solar = rgb('40535d');
const leaf = ['617754', '748365', '597452', '82916a'].map(rgb);
const top = 153.15;
const pi = Math.PI;

// Pairs are local X/Z, with +X towards the north and +Z towards the public forecourt.
const podium = [
  [-83.14, 23.26],
  [-79.31, -11.83],
  [-43.05, -12.13],
  [-42.13, -33.22],
  [86.95, -34.13],
  [90.75, -33.79],
  [90.76, -30.65],
  [94.02, -30.65],
  [94.42, 5.91],
  [92.61, 5.87],
  [92.32, 13.79],
  [85.52, 13.49],
  [85.21, 23.26],
];
const bastion = [
  [-79.31, -11.83],
  [-68.36, -114.06],
  [-46.99, -115.0],
  [-42.13, -33.22],
  [-38.97, -33.41],
  [-38.84, -12.51],
];
const lowWing = [
  [-68.36, -114.06],
  [-77.81, -144.5],
  [-49.1, -146.38],
  [-46.99, -115.0],
];
const tiers = [
  { x0: -26.39, x1: 85.96, z0: -34.19, z1: -10.93, y0: 31.21, y1: 67.55 },
  { x0: 7.07, x1: 82.42, z0: -34.18, z1: -10.97, y0: 74.59, y1: 106.91 },
  { x0: 28.93, x1: 80.01, z0: -34.12, z1: -10.91, y0: 113.95, y1: top },
];
const doors = { x0: 27.22, x1: 45.14, z: 23.26, edge: 30.05 };

function triangle(out, slot, points, color, direction) {
  let n = normalFor(...points);
  if (n.reduce((a, b, i) => a + b * direction[i], 0) < 0) {
    points = [points[0], points[2], points[1]];
    n = normalFor(...points);
  }
  out.addTriangle(
    slot,
    'palette:#ffffff',
    points,
    n,
    points.map(([x, y, z]) => [x + z, slot === 'green' ? z : y]),
    color,
  );
}
function sheet(out, slot, a, b, c, d, color, direction) {
  triangle(out, slot, [a, b, c], color, direction);
  triangle(out, slot, [a, c, d], color, direction);
}
function roof(out, ring, y, slot, color) {
  const pts = ring.map(([x, z]) => [x, y, z]);
  const idx = triangulate(ring.flat());
  for (let i = 0; i < idx.length; i += 3)
    triangle(
      out,
      slot,
      idx.slice(i, i + 3).map((j) => pts[j]),
      color,
      [0, 1, 0],
    );
}
function perimeterWalls(out, ring, y0, y1, slot, color) {
  const winding =
    ring.reduce((a, [x, z], i) => {
      const [u, v] = ring[(i + 1) % ring.length];
      return a + x * v - u * z;
    }, 0) > 0
      ? 1
      : -1;
  for (let i = 0; i < ring.length; i++) {
    const [x, z] = ring[i],
      [u, v] = ring[(i + 1) % ring.length],
      dir = [(v - z) * winding, 0, (x - u) * winding];
    sheet(out, slot, [x, y0, z], [u, y0, v], [u, y1, v], [x, y1, z], color, dir);
  }
}
function panelWall(out, bounds, edge, base, facade, floors, bays, detail) {
  const { x0, x1, y0, y1 } = bounds;
  const z = edge;
  const direction = [0, 0, facade];
  sheet(out, 'glass', [x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], base, direction);
  const a = z + facade * 0.025,
    b = z + facade * 0.065;
  for (let j = 1; j < floors; j++) {
    const y = y0 + ((y1 - y0) * j) / floors;
    sheet(
      out,
      'metal',
      [x0, y, a],
      [x1, y, a],
      [x1, y + 0.17, b],
      [x0, y + 0.17, b],
      silver,
      direction,
    );
  }
  for (let j = 1; j < bays; j++) {
    const x = x0 + ((x1 - x0) * j) / bays;
    sheet(
      out,
      'metal',
      [x, y0, b],
      [x + 0.13, y0, b],
      [x + 0.13, y1, b],
      [x, y1, b],
      frame,
      direction,
    );
    if (detail > 1 && j % 4 === 2) {
      const y = y0 + 0.65,
        width = (x1 - x0) / bays;
      sheet(
        out,
        'glass',
        [x + 0.18, y, a],
        [x + width - 0.1, y, a],
        [x + width - 0.1, y1 - 0.5, a],
        [x + 0.18, y1 - 0.5, a],
        bright,
        direction,
      );
    }
  }
}
function topEdge(out, ring, y, h) {
  for (let i = 0; i < ring.length; i++) {
    const [x, z] = ring[i],
      [u, v] = ring[(i + 1) % ring.length];
    beam(out, 'metal', [x, y, z], [u, y, v], h, 0.14, frame);
  }
}
function tree(out, x, z, y, scale, n, detail) {
  const height = 2.75 * scale;
  if (detail > 1)
    beam(out, 'metal', [x, y, z], [x, y + height * 0.58, z], 0.12 * scale, 0.13 * scale, concrete);
  const count = detail > 1 ? 6 : 4,
    r = 0.95 * scale;
  const points = Array.from({ length: count }, (_, i) => [
    x + r * Math.cos((i * 2 * pi) / count),
    y + height * 0.66,
    z + r * Math.sin((i * 2 * pi) / count),
  ]);
  for (let i = 0; i < count; i++) {
    const j = (i + 1) % count;
    const dir = [(points[i][0] + points[j][0]) / 2 - x, 0, (points[i][2] + points[j][2]) / 2 - z];
    const tint = leaf[(n + (i % 2)) % leaf.length];
    triangle(out, 'green', [points[i], points[j], [x, y + height * 1.18, z]], tint, dir);
    triangle(out, 'green', [points[i], [x, y + height * 0.32, z], points[j]], tint, dir);
  }
}
function podiumCrown(out, detail) {
  roof(out, podium, 27.19, 'green', leaf[3]);
  perimeterWalls(out, podium, 26.57, 27.68, 'metal', silver);
  if (detail === 0) return;
  const count = detail === 1 ? 18 : 32;
  for (let i = 0; i < count; i++) {
    const x = -70 + (i * 149) / (count - 1);
    tree(out, x, 18 - (i % 3) * 2.05, 27.23, 1.08 + (i % 5) * 0.11, i, detail);
  }
  const stacks = [
    { x0: -54, x1: -43, z0: -10, z1: 6 },
    { x0: -22, x1: 24, z0: -7, z1: 2 },
    { x0: 47, x1: 56, z0: -8, z1: 8 },
  ];
  for (const bank of stacks) {
    const step = detail === 1 ? 5.8 : 3.05;
    for (let x = bank.x0; x < bank.x1; x += step)
      for (let z = bank.z0; z < bank.z1; z += step) {
        const low = 27.25,
          r = detail === 1 ? 0.86 : 0.76;
        const ring = Array.from({ length: detail === 1 ? 4 : 6 }, (_, j) => {
          const t = (j * 2 * pi) / (detail === 1 ? 4 : 6);
          return [x + r * Math.cos(t), z + r * Math.sin(t)];
        });
        perimeterWalls(out, ring, low, low + 1.09, 'metal', silver);
        roof(out, ring, low + 1.1, 'glass', sidePane);
      }
  }
}
function atrium(out, detail) {
  const { x0, x1, z, edge } = doors;
  box(out, 'metal', [x0, 3.7, z - 0.14], [x1, 3.88, edge], silver);
  box(out, 'metal', [x0 - 0.19, 3.57, edge - 0.22], [x1 + 0.11, 4.04, edge + 0.04], frame);
  for (const x of [x0 + 0.26, x1 - 0.26]) {
    box(out, 'metal', [x - 0.13, -0.15, edge - 0.44], [x + 0.13, 3.8, edge - 0.18], silver);
  }
  if (!detail) return;
  const dx = (x1 - x0 - 1.0) / 8;
  for (let i = 0; i < 8; i++) {
    const x = x0 + 0.55 + i * dx;
    box(
      out,
      'glass',
      [x, 0, z + 0.04],
      [x + dx - 0.06, 3.1, z + 0.1],
      i % 3 === 1 ? sidePane : shadow,
    );
    box(out, 'metal', [x - 0.033, 0, z + 0.09], [x + 0.05, 3.18, z + 0.18], silver);
  }
  box(out, 'metal', [x0 + 0.37, 3.04, z + 0.03], [x1 - 0.43, 3.19, z + 0.2], frame);
  box(out, 'metal', [x0 + 0.37, -0.03, z + 0.03], [x1 - 0.43, 0.007, z + 0.15], frame);
  beam(out, 'metal', [44, 8.8, z + 0.15], [48.6, 8.8, z + 5.45], 0.1, 0.1, silver);
  const lines = [rgb('426195'), rgb('e4e8df'), rgb('9d5647')];
  for (let i = 0; i < 3; i++)
    box(
      out,
      'glass',
      [47.0 + i * 0.59, 7.18, z + 5.3],
      [47.6 + i * 0.59, 8.79, z + 5.36],
      lines[i],
    );
}
function bastionRoofs(out, detail) {
  perimeterWalls(out, bastion, -1.06, 31.82, 'wall', concrete);
  roof(out, bastion, 31.8, 'green', leaf[2]);
  perimeterWalls(out, bastion, 30.93, 32.22, 'metal', silver);
  perimeterWalls(out, lowWing, -1.02, 11.85, 'wall', concrete);
  roof(out, lowWing, 11.84, 'green', leaf[3]);
  if (!detail) return;
  for (let i = 0; i < 8; i++) {
    const z = -109 + i * 12;
    if (z > -14) continue;
    const x = -67 + (i % 3) * 2.7;
    tree(out, x, z, 31.85, 0.84 + (i % 3) * 0.12, i + 3, detail);
  }
  const divisions = detail === 1 ? 9 : 17;
  for (let i = 1; i < divisions; i++) {
    const z = -111 + (i * 94) / divisions;
    const x = -68.36 - ((z + 114.06) * 10.95) / 102.23;
    beam(out, 'metal', [x - 0.045, 0.3, z], [x - 0.045, 29.9, z], 0.096, 0.18, frame);
  }
}
function towerWalls(out, tier, level, detail) {
  const { x0, x1, z0, z1, y0, y1 } = tier;
  box(out, 'glass', [x0, y0, z0], [x1, y1, z1], level === 2 ? blue : sidePane);
  box(out, 'metal', [x0 - 0.08, y0, z0 - 0.14], [x1 + 0.11, y0 + 0.73, z1 + 0.14], silver);
  box(out, 'metal', [x0 - 0.08, y1 - 0.34, z0 - 0.2], [x1 + 0.11, y1, z1 + 0.2], silver);
  const bays = [2, 13, 25, 31][detail] - Math.min(level, detail);
  const floors = [1, 7, 10, 11][detail];
  panelWall(
    out,
    { x0, x1, y0: y0 + 0.69, y1: y1 - 0.38 },
    z1 + 0.03,
    bright,
    1,
    floors,
    bays,
    detail,
  );
  panelWall(
    out,
    { x0, x1, y0: y0 + 0.69, y1: y1 - 0.38 },
    z0 - 0.03,
    rearPane,
    -1,
    floors,
    bays,
    detail,
  );
  if (detail > 0) {
    for (const x of [x0, x1]) {
      const direction = [x === x0 ? -1 : 1, 0, 0],
        t = x + direction[0] * 0.03;
      for (let j = 1; j < floors; j++) {
        const y = y0 + 0.25 + ((y1 - y0 - 0.75) * j) / floors;
        sheet(
          out,
          'metal',
          [t, y, z0],
          [t, y, z1],
          [t, y + 0.16, z1],
          [t, y + 0.16, z0],
          frame,
          direction,
        );
      }
      for (let j = 1; j < 8; j++) {
        const z = z0 + ((z1 - z0) * j) / 8;
        sheet(
          out,
          'metal',
          [t, y0 + 0.72, z],
          [t, y0 + 0.72, z + 0.095],
          [t, y1 - 0.42, z + 0.095],
          [t, y1 - 0.42, z],
          frame,
          direction,
        );
      }
    }
  }
  const count = detail === 0 ? 2 : detail === 1 ? 8 : 15;
  for (const edge of [z1, z0]) {
    const sign = edge === z1 ? 1 : -1;
    for (let row = 0; row < (detail > 1 ? 3 : 2); row++) {
      const y = y1 - 4.0 - row * 3.05;
      for (let i = 0; i < count; i++) {
        const spacing = (x1 - x0 - 6) / count,
          x = x0 + 3.0 + spacing * i;
        const z = edge + sign * 0.19,
          tip = edge + sign * (row === 2 ? 1.01 : 1.53);
        sheet(
          out,
          'metal',
          [x, y, z],
          [x + spacing * 0.87, y, z],
          [x + spacing * 0.87, y - 0.62, tip],
          [x, y - 0.62, tip],
          solar,
          [0, 1, 0],
        );
        if (detail > 1 && i % 3 === 0)
          beam(out, 'metal', [x, y - 0.1, z], [x, y - 0.63, tip], 0.075, 0.09, silver);
      }
    }
  }
}
function garden(out, base, next, y, h, level, detail) {
  const x0 = base.x0 + 0.7,
    x1 = next.x0 - 0.35,
    z0 = base.z0 + 0.55,
    z1 = base.z1 - 0.45;
  box(out, 'green', [x0, y - 0.03, z0], [x1, y + 0.2, z1], leaf[level % leaf.length]);
  box(out, 'metal', [x0, y, z1], [x1, y + 0.95, z1 + 0.13], silver);
  box(out, 'metal', [x0, y, z0 - 0.12], [x0 + 0.13, y + 0.91, z1], silver);
  box(out, 'glass', [next.x0 + 2.1, y, next.z0 + 1.41], [next.x1 - 2.3, h, next.z1 - 1.5], shadow);
  const count = detail === 0 ? 2 : detail === 1 ? 6 : 14;
  for (let i = 0; i < count; i++) {
    const x = x0 + 1.3 + ((x1 - x0 - 2.85) * i) / Math.max(count - 1, 1);
    const z = z0 + 2.1 + (i % 3) * 4.1;
    tree(out, x, z, y + 0.18, 0.87 + (i % 5) * 0.14, i + level, detail);
  }
}
function tower(out, detail) {
  box(out, 'glass', [-22.5, 27.05, -32.4], [84.9, 31.3, -12.6], shadow);
  for (const [i, tier] of tiers.entries()) {
    towerWalls(out, tier, i, detail);
    if (i < tiers.length - 1) garden(out, tier, tiers[i + 1], tier.y1, tiers[i + 1].y0, i, detail);
  }
  // The paired exposed lift fins run up the long façades.
  for (const z of [-35.35, -9.75]) {
    box(out, 'glass', [57.5, 27.3, z - 0.74], [61.5, 155.2, z + 0.74], shadow);
    for (const x of [57.53, 61.43])
      beam(out, 'metal', [x, 27.35, z], [x, 155.2, z], 0.2, 0.23, silver);
    if (detail)
      for (let i = 2; i < 37; i += detail === 1 ? 4 : 2) {
        const y = 27.85 + 3.47 * i;
        box(out, 'metal', [57.57, y, z - 0.78], [61.48, y + 0.15, z + 0.78], frame);
      }
  }
  box(out, 'wall', [39, top - 0.005, -30.6], [70, 155.0, -14.8], concrete);
  for (const x of [32.7, 77.7])
    for (const z of [-34.03, -10.97])
      beam(out, 'metal', [x, top - 0.6, z], [x, 160, z], 0.16, 0.16, silver);
  if (detail)
    for (const z of [-30.2, -24.4, -18.6]) {
      box(out, 'metal', [40.5, 155.01, z], [57.2, 155.1, z + 3.7], solar);
      box(out, 'metal', [59.3, 155.01, z], [68.4, 155.1, z + 3.7], solar);
    }
}
function build(out, detail) {
  perimeterWalls(out, podium, -1.38, 1.05, 'wall', concrete);
  perimeterWalls(out, podium, 1.05, 27.19, 'glass', podiumPane);
  const count = [2, 27, 53, 64][detail];
  panelWall(
    out,
    { x0: -82.9, x1: 85.1, y0: 0.02, y1: 26.72 },
    23.29,
    podiumPane,
    1,
    [1, 4, 7, 8][detail],
    count,
    detail,
  );
  panelWall(
    out,
    { x0: -41.75, x1: 86.28, y0: 1.11, y1: 26.83 },
    -34.25,
    sidePane,
    -1,
    [1, 4, 6, 8][detail],
    Math.round(count * 0.74),
    detail,
  );
  podiumCrown(out, detail);
  bastionRoofs(out, detail);
  atrium(out, detail);
  tower(out, detail);
  if (detail > 1) topEdge(out, podium, 27.68, 0.105);
}
export const buildSkyline = layered((out) => build(out, 0));
export const buildDistrict = layered((out) => build(out, 1));
export const buildStreet = layered((out) => build(out, 2));
export const buildCloseup = layered((out) => build(out, 3));
