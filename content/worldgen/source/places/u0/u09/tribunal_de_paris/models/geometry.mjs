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
    metallic: 0.08,
    roughness: 0.32,
  },
};
const silver = rgb('d0d8d7');
const frame = rgb('adbcbc');
const concrete = rgb('adb1a6');
const line = rgb('9fb1b9');
const podiumPane = rgb('9dbac8');
const podiumBand = rgb('7f9dac');
const sidePane = rgb('b9cfd9');
const screen = rgb('d0dde1');
const endWindow = rgb('7f9fb3');
const soffit = rgb('c3c9c8');
const shadow = rgb('4d616a');
const solar = rgb('40535d');
const leaf = ['5d7a4c', '6f8a57', '547148', '7f9560'].map(rgb);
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
// Roof heights y1 are IGN LiDAR HD surface heights over the door's floor. The long glass screens run past the end
// walls and rise to `rim`; soffits, rims and the solar rows are scaled from open photographs (reference-rights/open-review.md).
const tiers = [
  { x0: -26.39, x1: 85.96, z0: -34.19, z1: -10.93, y0: 31.21, y1: 67.5, rim: 69.5, solar: [-23, 12, 36] },
  { x0: 7.07, x1: 82.42, z0: -34.18, z1: -10.97, y0: 71.5, y1: 106.9, rim: 109, solar: [9.6, 28.5, 44.8] },
  { x0: 28.93, x1: 80.01, z0: -34.12, z1: -10.91, y0: 111, y1: 146.8, rim: 152.6, solar: [31.9, 42.5, 50.4] },
];
const wing = 1.3; // how far a screen runs past the end wall
const thick = 0.35;
const lift = { x0: 57.3, x1: 61.7, y1: 152.2 };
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
function perimeterWalls(out, ring, y0, y1, slot, color, side = 1) {
  const winding =
    side *
    (ring.reduce((a, [x, z], i) => {
      const [u, v] = ring[(i + 1) % ring.length];
      return a + x * v - u * z;
    }, 0) > 0
      ? 1
      : -1);
  for (let i = 0; i < ring.length; i++) {
    const [x, z] = ring[i],
      [u, v] = ring[(i + 1) % ring.length],
      dir = [(v - z) * winding, 0, (x - u) * winding];
    sheet(out, slot, [x, y0, z], [u, y0, v], [u, y1, v], [x, y1, z], color, dir);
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
    beam(out, 'metal', [x, y, z], [x, y + height * 0.5, z], 0.12 * scale, 0.13 * scale, concrete);
  const count = detail > 1 ? 5 : 4,
    r = 0.95 * scale;
  const ring = (h, k) =>
    Array.from({ length: count }, (_, i) => [
      x + r * k * Math.cos((i * 2 * pi) / count + n),
      y + height * h,
      z + r * k * Math.sin((i * 2 * pi) / count + n),
    ]);
  // A round crown: a wide ring and a narrow one between two tips; the far level keeps the wide one.
  const [wide, high] = [ring(detail ? 0.58 : 0.66, 1), ring(0.96, 0.68)];
  for (let i = 0; i < count; i++) {
    const j = (i + 1) % count;
    const dir = [(wide[i][0] + wide[j][0]) / 2 - x, 0.3, (wide[i][2] + wide[j][2]) / 2 - z];
    const under = [dir[0], -0.3, dir[2]];
    const tint = leaf[(n + (i % 2)) % leaf.length];
    triangle(out, 'green', [wide[i], [x, y + height * 0.26, z], wide[j]], tint, under);
    const tip = [x, y + height * 1.16, z];
    if (detail) {
      sheet(out, 'green', wide[i], wide[j], high[j], high[i], tint, dir);
      triangle(out, 'green', [high[i], high[j], tip], leaf[(n + i) % leaf.length], dir);
    } else triangle(out, 'green', [wide[i], wide[j], tip], tint, dir);
  }
}
function podiumCrown(out, detail) {
  roof(out, podium, 27.19, 'green', leaf[3]);
  perimeterWalls(out, podium, 27.1, 29.2, 'glass', podiumPane, -1);
  // The grove on the socle's roof: rows of trees along the forecourt side.
  const count = [11, 22, 30, 30][detail];
  for (let row = 0; row < (detail > 1 ? 2 : 1); row++)
    for (let i = 0; i < count; i++) {
      const x = -72 + (i * 153) / (count - 1) + row * 2.4;
      const scale = (detail > 1 ? 1.65 : detail ? 2 : 2.4) + (i % 4) * 0.14;
      tree(out, x, 18.6 - row * 6 - (i % 3) * 1.3, 27.2, scale, i + row, detail);
    }
  if (detail === 0) return;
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
        const ring = Array.from({ length: detail === 1 ? 4 : 5 }, (_, j) => {
          const t = (j * 2 * pi) / (detail === 1 ? 4 : 5);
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
  perimeterWalls(out, bastion, -1.06, 1.05, 'wall', concrete);
  perimeterWalls(out, bastion, 1.05, 30.93, 'glass', podiumPane);
  roof(out, bastion, 31.8, 'green', leaf[2]);
  perimeterWalls(out, bastion, 30.93, 32.22, 'metal', silver);
  perimeterWalls(out, lowWing, -1.02, 11.85, 'wall', concrete);
  roof(out, lowWing, 11.84, 'green', leaf[3]);
  if (!detail) return;
  // South, end and court sides are glazed like the socle; the end is free above the low wing only.
  curtain(out, bastion[1], bastion[0], 1.1, 30.9, detail);
  curtain(out, bastion[2], bastion[1], 12, 30.9, detail);
  curtain(out, bastion[3], bastion[2], 1.1, 30.9, detail);
}
/** One glass screen of a long side: two sheets beside the lift, a fine grid, and rows of solar panels on arms. */
function longSide(out, tier, edge, facade, detail) {
  const { x0, x1, y0, y1, rim, solar: rows } = tier;
  const [near, far] = [edge, edge + facade * thick];
  const slab = (a, b, low, high) =>
    box(out, 'glass', [a, low, Math.min(near, far)], [b, high, Math.max(near, far)], screen);
  const flat = rim - y1 > 4; // the top screen stands free over the roof and leaves the lift head open
  for (const [a, b, open] of [
    [x0 - wing, lift.x0, 55.2],
    [lift.x1, x1 + wing, 63.8],
  ]) {
    slab(a, b, y0, flat ? y1 : rim);
    if (flat) slab(a < open && b === lift.x0 ? a : open, b === lift.x0 ? open : b, y1, rim);
    if (!detail) continue;
    const face = [0, 0, facade];
    const z = far + facade * 0.04;
    const floors = [0, 5, 10, 10][detail];
    for (let j = 1; j < floors; j++) {
      const y = y0 + ((y1 - y0) * j) / floors;
      sheet(out, 'metal', [a, y, z], [b, y, z], [b, y + 0.2, z], [a, y + 0.2, z], line, face);
    }
    const bay = [0, 6.4, 3.2, 1.6][detail];
    for (let x = a + bay; x < b - 0.6; x += bay)
      sheet(
        out,
        'metal',
        [x, y0, z],
        [x + 0.12, y0, z],
        [x + 0.12, y1, z],
        [x, y1, z],
        line,
        face,
      );
  }
  // Three rows; towards the south they step back, as the photograph from the west shows.
  const [reach, depth] = [2.9, 1.5];
  for (let row = 0; row < (detail ? 3 : 1); row++) {
    const y = y1 - 1.5 - row * 3.55;
    for (const [a, b] of [
      [rows[row], lift.x0 - 0.6],
      [lift.x1 + 1.6, x1 - 2.6],
    ]) {
      const count = detail > 1 ? Math.max(2, Math.round((b - a) / 2.9)) : 1;
      const step = (b - a) / count;
      const [z0, z1] = [far + facade * (reach - depth), far + facade * reach].sort((p, q) => p - q);
      for (let i = 0; i < count; i++) {
        const x = a + step * i;
        box(out, 'metal', [x, y, z0], [x + step * (detail > 1 ? 0.88 : 1), y + 0.12, z1], solar);
        if (detail > 1 && i % 3 === 0)
          beam(out, 'metal', [x, y - 1.1, far], [x, y, far + facade * reach], 0.12, 0.12, silver);
      }
    }
  }
}
function towerWalls(out, tier, detail) {
  const { x0, x1, z0, z1, y0, y1 } = tier;
  box(out, 'glass', [x0, y0, z0], [x1, y1, z1], sidePane);
  box(out, 'metal', [x0 - 0.12, y0 - 0.3, z0 - 0.1], [x1 + 0.12, y0 + 0.5, z1 + 0.1], soffit);
  box(out, 'metal', [x0 - 0.12, y1 - 0.5, z0], [x1 + 0.12, y1 + 0.02, z1], silver);
  longSide(out, tier, z1, 1, detail);
  longSide(out, tier, z0, -1, detail);
  if (!detail) return;
  // End walls: a band of windows on every floor under white panels.
  const floors = 10,
    pitch = (y1 - y0 - 0.5) / floors;
  for (const x of [x0, x1]) {
    const face = [x === x0 ? -1 : 1, 0, 0],
      t = x + face[0] * 0.04;
    for (let j = 0; j < floors; j++) {
      const y = y0 + 0.75 + pitch * j;
      const band = (za, zb, low, high, slot, color, d) =>
        sheet(
          out,
          slot,
          [t + face[0] * d, low, za],
          [t + face[0] * d, low, zb],
          [t + face[0] * d, high, zb],
          [t + face[0] * d, high, za],
          color,
          face,
        );
      band(z0 + 0.5, z1 - 0.5, y, y + 1.5, 'glass', endWindow, 0);
      if (detail > 1)
        for (let k = 1; k < 13; k++) {
          const z = z0 + 0.5 + ((z1 - z0 - 1) * k) / 13;
          band(z - 0.12, z + 0.12, y, y + 1.5, 'glass', sidePane, 0.04);
        }
    }
  }
}
/** A roof garden: paving, a low rail, and trees round the edges; hedges stand along the open floor under the next block. */
function garden(out, base, next, level, detail) {
  const y = base.y1,
    x0 = base.x0,
    x1 = next.x0,
    { z0, z1 } = base;
  box(out, 'green', [x0 + 0.4, y - 0.03, z0 + 0.3], [x1 - 0.3, y + 0.2, z1 - 0.3], leaf[3]);
  box(out, 'metal', [x0 - 0.1, y, z0], [x0 + 0.1, y + 1, z1], silver);
  box(out, 'glass', [x1 + 1.6, y, z0 + 2.6], [next.x1 - 1.8, next.y0, z1 - 2.6], shadow);
  const edge = [];
  const across = [2, 3, 5, 5][detail];
  for (let i = 0; i < across; i++)
    edge.push([x0 + 2.6, z0 + 2.4 + ((z1 - z0 - 4.8) * i) / (across - 1)]);
  const along = detail ? Math.round((x1 - x0) / [1, 9, 5, 5][detail]) : 0;
  for (let i = 1; i <= along; i++)
    for (const z of [z0 + 2.4, z1 - 2.4]) edge.push([x0 + 2.6 + ((x1 - x0 - 4) * i) / (along + 0.4), z]);
  for (const [i, [x, z]] of edge.entries())
    tree(out, x, z, y + 0.18, 1.6 + (i % 3) * 0.14, i + level, detail);
  if (detail)
    for (let x = x1 + 4; x < next.x1 - 3; x += detail === 1 ? 12 : 7)
      if (x < lift.x0 - 2 || x > lift.x1 + 2)
        for (const z of [z0 + 1.2, z1 - 1.2]) tree(out, x, z, y, 0.8, Math.round(x), detail);
}
function tower(out, detail) {
  box(out, 'glass', [-22.5, 27.05, -32.4], [84.9, 31.3, -12.6], shadow);
  for (const [i, tier] of tiers.entries()) {
    towerWalls(out, tier, detail);
    if (i < tiers.length - 1) garden(out, tier, tiers[i + 1], i, detail);
  }
  // The outside lifts: a dark shaft between white posts on both long sides, with a landing on every floor.
  for (const z of [-34.75, -10.35]) {
    box(out, 'glass', [lift.x0, 27.3, z - 0.74], [lift.x1, lift.y1, z + 0.74], shadow);
    for (const x of [lift.x0 + 0.05, lift.x1 - 0.05])
      beam(out, 'metal', [x, 27.35, z], [x, lift.y1, z], 0.24, 1.9, silver);
    if (detail)
      for (let y = 31; y < 150; y += detail === 1 ? 7.1 : 3.55)
        box(out, 'metal', [lift.x0, y, z - 0.86], [lift.x1, y + 0.3, z + 0.86], frame);
  }
  // Plant rooms and solar panels on the roof between the two screens, and the aerials.
  const roofTop = tiers[2].y1;
  box(out, 'wall', [51, roofTop - 0.5, -27.3], [57.4, 152.4, -16], concrete);
  box(out, 'wall', [64.8, roofTop - 0.5, -27.3], [71, 152.4, -16], concrete);
  box(out, 'wall', [57.4, roofTop - 0.5, -27.3], [64.8, 148.6, -16], concrete);
  box(out, 'metal', [35.5, roofTop - 0.5, -26.6], [44.6, 148.1, -16.4], solar);
  for (const x of [54.2, 67.9]) beam(out, 'metal', [x, 152.3, -21.6], [x, 160, -21.6], 0.2, 0.2, silver);
}
/** A glazed wall between two plan points: tall floors under darker bands, and uprights. */
function curtain(out, [x, z], [u, v], y0, y1, detail) {
  const length = Math.hypot(u - x, v - z);
  const n = [-(v - z) / length, 0, (u - x) / length];
  const at = (t, y, d) => [x + (u - x) * t + n[0] * d, y, z + (v - z) * t + n[2] * d];
  const strip = (a, b, low, high, d, slot, color) =>
    sheet(out, slot, at(a, low, d), at(b, low, d), at(b, high, d), at(a, high, d), color, n);
  for (const y of [8.5, 17.4, 26])
    if (y < y1 - 0.8) strip(0, 1, y, y + 1.1, 0.03, 'glass', podiumBand);
  const count = Math.max(1, Math.round(length / [99, 5.4, 2.7, 1.35][detail]));
  for (let i = 1; i < count; i++)
    strip(i / count - 0.06 / length, i / count + 0.06 / length, y0, y1, 0.065, 'metal', line);
}
function build(out, detail) {
  perimeterWalls(out, podium, -1.38, 1.05, 'wall', concrete);
  perimeterWalls(out, podium, 1.05, 29.2, 'glass', podiumPane);
  if (detail) {
    const n = podium.length;
    // Every outer side; the two inner corners behind the Bastion stay plain.
    for (let i = 0; i < n; i++)
      if (i !== 1 && i !== 2) curtain(out, podium[(i + 1) % n], podium[i], 1.1, 29.1, detail);
  }
  podiumCrown(out, detail);
  bastionRoofs(out, detail);
  atrium(out, detail);
  tower(out, detail);
  if (detail > 1) topEdge(out, podium, 29.2, 0.105);
}
export const buildSkyline = layered((out) => build(out, 0));
export const buildDistrict = layered((out) => build(out, 1));
export const buildStreet = layered((out) => build(out, 2));
export const buildCloseup = layered((out) => build(out, 3));
