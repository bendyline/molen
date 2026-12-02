/** The palace exterior facing Goiânia's Praça Cívica. */
import {
  extrude,
  outwardRing,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { courtyard, middle, outline, stair, upper, cover } from './site-outline.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.87 },
  base: { slot: 'foundation', graph: 'stone_granite', roughness: 0.9 },
  trim: { slot: 'trim', graph: 'stone_sandstone', roughness: 0.83 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.91 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.14, roughness: 0.37 },
  metal: { slot: 'trim', graph: 'metal_painted', metallic: 0.46, roughness: 0.72 },
};
export const footing = -2.55;

const emerald = rgb('72a07b');
const terrace = rgb('689175');
const wing = rgb('7a9b81');
const pilaster = rgb('85af89');
const edge = rgb('8eae91');
const damp = rgb('788b79');
const foundation = rgb('959c8e');
const stepsStone = rgb('b1b5a7');
const roof = rgb('7f8473');
const windowTint = rgb('445654');
const transomTint = rgb('5b6d63');
const frameTint = rgb('9baa96');
const metalTint = rgb('424d47');
const front = 24.1;
const axis = -3.475;

function volume(out, slot, polygons, cap, bottom, top, color, topSlot = slot, topTint = color) {
  const [outer, ...holes] = polygons;
  extrude(out, slot, outer, bottom, top, color, { holes, top: false });
  if (!cap) return;
  const points = polygons.flat().map(([x, z]) => [x, top, z]);
  for (let i = 0; i < cap.length; i += 3) {
    tri(out, topSlot, points[cap[i]], points[cap[i + 2]], points[cap[i + 1]], topTint);
  }
}

function frieze(out, points, y, high, depth, tint = edge) {
  for (let i = 0; i < points.length; i++) {
    const a = points[i],
      b = points[(i + 1) % points.length];
    beam(out, 'trim', [a[0], y, a[1]], [b[0], y, b[1]], depth, high, tint);
  }
}

function entranceSteps(out) {
  const [l, b, r, f] = stair;
  box(out, 'base', [l, -1.44, b], [r, -0.33, f], foundation);
  for (let i = 0; i < 5; i++) {
    const low = -0.34 + i * 0.17;
    box(out, 'trim', [l, low, b], [r, low + 0.176, f - i * 0.77], stepsStone);
  }
}

function glazedBay(out, point, width, height, tier, door = false) {
  const w = width / 2;
  const face = door ? transomTint : windowTint;
  quad4(
    out,
    'glass',
    point(-w, 0, 0.029),
    point(w, 0, 0.029),
    point(w, height, 0.029),
    point(-w, height, 0.029),
    face,
  );
  if (tier) {
    for (const x of [-w, w]) {
      beam(out, 'metal', point(x, 0, 0.07), point(x, height, 0.07), 0.078, 0.08, frameTint);
    }
    beam(out, 'trim', point(-w - 0.09, -0.03, 0.07), point(w + 0.09, -0.03, 0.07), 0.2, 0.11, edge);
    beam(out, 'metal', point(-w, height, 0.066), point(w, height, 0.066), 0.075, 0.081, frameTint);
  }
  if (tier >= 2) {
    beam(
      out,
      'metal',
      point(0, 0.035, 0.06),
      point(0, height - 0.035, 0.06),
      0.06,
      0.059,
      frameTint,
    );
    beam(
      out,
      'metal',
      point(-w, height * 0.73, 0.07),
      point(w, height * 0.73, 0.07),
      0.057,
      0.06,
      frameTint,
    );
  }
  if (door && tier === 3) {
    for (const x of [-0.17, 0.17])
      beam(out, 'metal', point(x, 0.68, 0.1), point(x, 1.22, 0.1), 0.055, 0.055, metalTint);
  }
}

function plazaFacade(out, tier) {
  entranceSteps(out);
  const point = (x, y, z) => (u, v, d) => [x + u, y + v, z + d];
  const orders = [axis - 11.8, axis - 7.9, axis - 3.93, axis, axis + 3.93, axis + 7.9, axis + 11.8];
  for (const x of orders) {
    glazedBay(out, point(x, 10.48, 24.087), 2.28, 1.84, tier);
    glazedBay(out, point(x, 5.1, front), 2.36, 2.58, tier);
    if (Math.abs(x - axis) < 4.3) glazedBay(out, point(x, 0.53, front), 2.35, 2.88, tier - 1, true);
    else glazedBay(out, point(x, 1.07, front), 2.08, 1.92, tier);
  }
  for (const x of [
    axis - 13.08,
    axis - 9.81,
    axis - 5.89,
    axis - 1.96,
    axis + 1.96,
    axis + 5.89,
    axis + 9.81,
    axis + 13.08,
  ])
    box(out, 'wall', [x - 0.16, 0.29, 23.93], [x + 0.16, 9.51, 24.3], pilaster);
  box(out, 'trim', [axis - 12.74, 4.15, 23.65], [axis + 12.74, 4.54, 26.24], edge);
  box(out, 'wall', [axis - 12.64, 4.53, 23.87], [axis + 12.64, 4.66, 26.04], terrace);
  const span = 25.05;
  if (tier) {
    const count = tier < 3 ? 26 : 36;
    for (let i = 0; i <= count; i++) {
      const x = axis - span / 2 + (i * span) / count;
      const w = i % 4 === 0 ? 0.147 : 0.09;
      box(out, 'trim', [x - w, 4.59, 25.63], [x + w, 5.35, 25.94], edge);
    }
    box(
      out,
      'trim',
      [axis - span / 2 - 0.14, 5.26, 25.6],
      [axis + span / 2 + 0.14, 5.42, 25.99],
      edge,
    );
    for (const x of [axis - span / 2, axis + span / 2])
      box(out, 'trim', [x - 0.14, 5.26, 24.06], [x + 0.14, 5.42, 25.86], edge);
  } else {
    box(
      out,
      'trim',
      [axis - span / 2 - 0.14, 4.83, 25.6],
      [axis + span / 2 + 0.14, 5.11, 25.99],
      edge,
    );
  }
  box(out, 'trim', [axis - 12.74, 8.55, 23.93], [axis + 12.74, 8.8, 24.32], pilaster);
  box(out, 'wall', [axis - 13.31, 12.82, 23.94], [axis + 13.31, 13.49, 24.23], emerald);
  box(out, 'trim', [axis - 13.43, 13.47, 23.92], [axis + 13.43, 13.68, 24.27], edge);
  if (tier >= 2) {
    for (const x of [axis - 10.5, axis + 10.5])
      box(out, 'metal', [x - 0.15, 2.03, 24.26], [x + 0.15, 2.56, 24.43], metalTint);
    for (const x of [axis - 7.52, axis + 7.52, axis])
      box(out, 'trim', [x - 0.71, 8.91, 24.07], [x + 0.71, 9.2, 24.34], damp);
  }
}

function rows(out, polygon, y, tier, excludeFront = false, inside = false) {
  const ring = outwardRing(polygon);
  if (inside) ring.reverse();
  for (let i = 0; i < ring.length; i++) {
    const [x, z] = ring[i],
      [X, Z] = ring[(i + 1) % ring.length];
    const length = Math.hypot(X - x, Z - z);
    if (length < 6.5 || (excludeFront && z > 23.97 && Z > 23.97)) continue;
    const u = (X - x) / length,
      v = (Z - z) / length;
    const count = Math.max(2, Math.round(length / (tier === 3 ? 3.9 : 4.85)));
    for (let bay = 0; bay < count; bay++) {
      const t = ((bay + 0.5) * length) / count;
      const point = (dx, dy, off) => [
        x + u * (t + dx) - v * off,
        y + dy,
        z + v * (t + dx) + u * off,
      ];
      glazedBay(out, point, (length / count) * 0.45, 1.63, tier);
    }
  }
}

function build(out, tier) {
  volume(out, 'base', [outline, courtyard], undefined, footing, 0.21, foundation);
  volume(out, 'wall', [outline, courtyard], cover.main, 0.18, 4.05, wing, 'roof', roof);
  volume(out, 'wall', middle, cover.middle, 3.99, 9.55, emerald, 'roof', roof);
  volume(out, 'wall', upper, cover.upper, 9.49, 13.34, emerald, 'roof', roof);
  frieze(out, upper[0], 13.22, 0.23, 0.25);
  plazaFacade(out, tier);
  if (tier) {
    frieze(out, middle[0], 8.74, 0.16, 0.18, pilaster);
    rows(out, outline, 1.22, tier - 1, true);
    rows(out, middle[0], 5.75, tier - 1, true);
    rows(out, upper[0], 10.55, tier - 1, true);
  }
  if (tier >= 2) {
    rows(out, courtyard, 5.78, tier - 1, false, true);
    frieze(out, outline, 0.82, 0.17, 0.18, damp);
  }
  if (tier === 3) {
    for (const x of [-7.4, 0.5])
      box(out, 'roof', [x - 0.39, 13.32, -4.4], [x + 0.39, 13.61, -3.3], roof);
    frieze(out, upper[0], 11.9, 0.105, 0.14, pilaster);
  }
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildMaster = (out) => build(out, 3);
