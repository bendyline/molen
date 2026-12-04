import {
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  wall: { graph: 'stone_sandstone', slot: 'wall', roughness: 0.89 },
  slab: { graph: 'stone_sandstone', slot: 'foundation', roughness: 0.9 },
  trim: { graph: 'stone_limestone', slot: 'trim', roughness: 0.86 },
  dome: { graph: 'stone_sandstone', slot: 'roof', roughness: 0.88 },
};
const wall = rgb('aa6046');
const stone = rgb('944d3a');
const accent = rgb('c98764');
const limestone = rgb('c6a788');
const canopy = rgb('bd9a79');
const dark = rgb('59433e');
const turns = [
  ([x, y, z]) => [x, y, z],
  ([x, y, z]) => [z, y, -x],
  ([x, y, z]) => [-x, y, -z],
  ([x, y, z]) => [-z, y, x],
];

function face(out, slot, pts, preferred, color) {
  const n = normalFor(...pts.slice(0, 3));
  const winding = n.reduce((sum, value, index) => sum + value * preferred[index], 0) > 0
    ? pts
    : [...pts].reverse();
  quad(out, slot, winding, normalFor(...winding.slice(0, 3)), color);
}

function block(out, turn, slot, lo, hi, color) {
  const corners = [
    turn(lo),
    turn(hi),
  ];
  box(out, slot,
    corners[0].map((v, i) => Math.min(v, corners[1][i])),
    corners[0].map((v, i) => Math.max(v, corners[1][i])),
    color);
}

function arcade(out, turn, detail) {
  const bayWidth = 4.52;
  if (detail === 0) {
    block(out, turn, 'wall', [-21.38, 0.92, 18], [21.38, 7.6, 21.38], wall);
    for (const x of [-18.08, -9.04, 0, 9.04, 18.08]) {
      const contour = [[x - 1.44, 0.95, 21.40],[x + 1.44, 0.95, 21.40],
        [x + 1.44, 4.16, 21.40],[x, 6.00, 21.40],[x - 1.44, 4.16, 21.40]];
      const positions = contour.map(turn);
      out.addConvexPolygon('wall', 'palette:#ffffff', positions, turn([0, 0, 1]), p => [p[0], p[1]], dark);
    }
    return;
  }
  const sides = detail === 1 ? 4 : 11;
  const front = turn([0, 0, 1]);
  for (let i = -4; i <= 4; i++) {
    const center = i * bayWidth;
    const spring = i === 0 ? 4.63 : 4.26;
    const radius = i === 0 ? 1.76 : 1.51;
    const edge = (theta, depth) => {
      const x = Math.cos(theta) * radius;
      return turn([center + x, spring + Math.sin(theta) * radius * 1.13, depth]);
    };
    block(out, turn, 'wall', [center - bayWidth / 2, 0.92, 18.0], [center - radius, 6.65, 21.38], wall);
    block(out, turn, 'wall', [center + radius, 0.92, 18.0], [center + bayWidth / 2, 6.65, 21.38], wall);
    for (let n = 0; n < sides; n++) {
      const a = Math.PI * n / sides;
      const b = Math.PI * (n + 1) / sides;
      const poly = (theta, offset, depth) => {
        const p = edge(theta, depth);
        return [p[0], p[1] + offset, p[2]];
      };
      for (const z of [18.0, 21.38]) {
        const outer = z > 20 ? front : front.map(value => -value);
        const from = edge(a, z);
        const to = edge(b, z);
        face(out, 'wall', [from, to, [to[0], 6.77, to[2]], [from[0], 6.77, from[2]]], outer, wall);
      }
      const soffit = [edge(a, 18.0), edge(b, 18.0), edge(b, 21.40), edge(a, 21.40)];
      face(out, 'wall', soffit, [0, -1, 0], stone);
      if (detail > 0) {
        face(out, 'wall', [edge(a, 21.428), edge(b, 21.428),
          poly(b, 0.20, 21.428), poly(a, 0.20, 21.428)], front, accent);
      }
    }
    if (detail > 1) {
      for (const side of [-1, 1]) {
        const x = center + side * (radius + 0.31);
        block(out, turn, 'wall', [x - 0.19, 1.15, 21.39], [x + 0.19, 5.42, 21.56], accent);
        block(out, turn, 'trim', [x - 0.26, 1.3, 21.53], [x + 0.26, 1.43, 21.58], limestone);
      }
    }
  }
  block(out, turn, 'wall', [-21.35, 6.65, 18], [21.35, 7.32, 21.56], wall);
  block(out, turn, 'slab', [-21.67, 7.27, 20.98], [21.67, 7.56, 21.77], accent);
  block(out, turn, 'wall', [-21.04, 7.54, 21], [21.04, 8.09, 21.44], stone);
}

function pavilion(out, x, z, radius, height, detail) {
  const rings = (y, r) => radialRing(y, r, r, detail > 1 ? 16 : 8, [x, z], Math.PI / 8);
  loft(out, 'wall', [rings(7.3, radius), rings(8.42, radius)], wall);
  const pierCount = detail === 0 ? 3 : 8;
  for (let i = 0; i < pierCount; i++) {
    const angle = 2 * Math.PI * i / pierCount + Math.PI / 8;
    const px = x + Math.cos(angle) * radius * 0.73;
    const pz = z + Math.sin(angle) * radius * 0.73;
    box(out, 'wall', [px - 0.17, 8.41, pz - 0.17], [px + 0.17, height - 1.9, pz + 0.17], wall);
  }
  loft(out, 'slab', [rings(height - 1.91, radius * 1.04), rings(height - 1.65, radius * 1.11)], limestone);
  if (detail === 0) {
    loft(out, 'dome', [rings(height - 1.65, radius * 0.89), rings(height - 0.8, radius * 0.61), rings(height, 0.04)], canopy);
    return;
  }
  loft(out, 'dome', [
    rings(height - 1.65, radius * 0.89), rings(height - 1.28, radius * 0.83),
    rings(height - 0.80, radius * 0.61), rings(height - 0.39, radius * 0.28),
    rings(height - 0.08, radius * 0.055), rings(height, 0.04),
  ], canopy);
}

function build(out, detail) {
  box(out, 'slab', [-22.0, -4.5, -22.0], [22.0, 0.89, 22.0], stone);
  // Seat the immediate garden walks where the retained hillside meets the raised base.
  box(out, 'slab', [-25.2, -1.0, -25.2], [-21.94, 0.56, 22.04], limestone);
  box(out, 'slab', [-21.95, -1.0, -25.2], [7.9, 0.56, -21.94], limestone);
  box(out, 'slab', [-21.73, 0.87, -21.73], [21.73, 1.04, 21.73], accent);
  if (detail === 0) {
    box(out, 'slab', [-2.45, -0.86, 21.9], [2.45, 0.44, 26.83], stone);
  } else {
    // Seat the central exterior steps on the park's retained walk.
    for (let index = 0; index < 6; index++) {
      const height = -0.40 + index * 0.237;
      const near = Math.max(21.87, 27.30 - (index + 1) * 0.93);
      const far = 27.30 - index * 0.93;
      const x = 2.45;
      const crossfall = 0.093 * (1 - index / 5);
      const left = height + crossfall * x;
      const right = height - crossfall * x;
      const low = -0.86;
      const a = [-x, left, near];
      const b = [x, right, near];
      const c = [x, right, far];
      const d = [-x, left, far];
      face(out, 'slab', [a, b, c, d], [0, 1, 0], stone);
      face(out, 'slab', [[-x, low, far], [x, low, far], c, d], [0, 0, 1], stone);
      face(out, 'slab', [[-x, low, near], [-x, low, far], d, a], [-1, 0, 0], stone);
      face(out, 'slab', [[x, low, near], [x, low, far], c, b], [1, 0, 0], stone);
    }
  }
  box(out, 'wall', [-15.34, 0.92, -15.34], [15.34, 6.64, 15.34], dark);
  box(out, 'slab', [-21.5, 6.64, -21.5], [21.5, 7.27, 21.5], wall);
  for (const turn of turns) arcade(out, turn, detail);
  for (const x of [-18.7, 18.7]) {
    for (const z of [-18.7, 18.7]) pavilion(out, x, z, 2.30, 13.7, detail);
  }
  for (const turn of detail === 0 ? [] : [turns[0], turns[2]]) {
    const [x, , z] = turn([0, 0, 17.85]);
    pavilion(out, x, z, 1.97, 12.8, detail);
  }
  if (detail > 0) box(out, 'trim', [-1.31, 7.25, -0.91], [1.31, 8.11, 0.91], limestone);
}

export const buildSkyline = out => build(out, 0);
export const buildDistrict = out => build(out, 1);
export const buildStreet = out => build(out, 2);
export const buildCloseup = out => build(out, 3);
