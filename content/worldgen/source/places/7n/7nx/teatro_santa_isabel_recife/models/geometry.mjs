import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  profile,
  quad,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  wall: { graph: 'plaster_lime', slot: 'wall', roughness: 0.91, metallic: 0 },
  trim: { graph: 'stone_limestone', slot: 'trim', roughness: 0.91, metallic: 0 },
  base: { graph: 'stone_ashlar', slot: 'foundation', roughness: 0.92, metallic: 0 },
  roof: { graph: 'tile_flat', slot: 'roof', roughness: 0.88, metallic: 0 },
  inset: {
    localRef: 'palette:#ffffff',
    name: 'muted green theatre glazing and doors',
    slot: 'window',
    roughness: 0.52,
    metallic: 0.03,
  },
};

const pink = [0.81, 0.64, 0.58];
const cream = [0.84, 0.79, 0.69];
const footing = [0.66, 0.63, 0.56];
const tile = [0.57, 0.34, 0.267];
const sage = [0.22, 0.29, 0.272];

function panel(out, slot, p, normal, color) {
  const check = normalFor(...p.slice(0, 3));
  const order =
    check.reduce((sum, factor, i) => sum + factor * normal[i], 0) > 0 ? p : p.toReversed();
  quad(out, slot, order, normalFor(...order.slice(0, 3)), color);
}

function triangle(out, slot, p, normal, color) {
  const check = normalFor(...p);
  const order =
    check.reduce((sum, factor, i) => sum + factor * normal[i], 0) > 0 ? p : p.toReversed();
  out.addTriangle(
    slot,
    'palette:#ffffff',
    order,
    normalFor(...order),
    [
      [0, 0],
      [1, 0],
      [0.5, 1],
    ],
    color,
  );
}

function roof(out, halfWidth, z0, z1, baseY, crestY, ridge0, ridge1) {
  const lo = [-halfWidth, baseY, z0],
    ro = [halfWidth, baseY, z0];
  const lf = [-halfWidth, baseY, z1],
    rf = [halfWidth, baseY, z1];
  const m0 = [0, crestY, ridge0],
    m1 = [0, crestY, ridge1];
  panel(out, 'roof', [lo, lf, m1, m0], [0, 1, 0], tile);
  panel(out, 'roof', [rf, ro, m0, m1], [0, 1, 0], tile);
  triangle(out, 'roof', [ro, lo, m0], [0, 1, 0], tile);
  triangle(out, 'roof', [lf, rf, m1], [0, 1, 0], tile);
}

function arch(out, point, facing, t, radius, floor, spring, rise, detail) {
  const rect = (slot, w, y0, y1, depth, c) =>
    panel(
      out,
      slot,
      [
        point(t - w, y0, depth),
        point(t + w, y0, depth),
        point(t + w, y1, depth),
        point(t - w, y1, depth),
      ],
      facing,
      c,
    );
  const crown = (slot, width, height, depth, c) => {
    const steps = detail > 1 ? 12 : detail ? 8 : 5;
    const vertex = (i) =>
      point(
        t + Math.cos((i * Math.PI) / steps) * width,
        spring + Math.sin((i * Math.PI) / steps) * height,
        depth,
      );
    for (let i = 0; i < steps; i++) {
      triangle(out, slot, [point(t, spring, depth), vertex(i), vertex(i + 1)], facing, c);
    }
  };
  const trim = detail ? 0.25 : 0.18;
  rect('trim', radius + trim, floor - 0.13, spring, 0.041, cream);
  crown('trim', radius + trim, rise + trim, 0.041, cream);
  rect('inset', radius, floor, spring, 0.063, sage);
  crown('inset', radius, rise, 0.063, sage);
  if (detail > 1) {
    rect('trim', radius + 0.25, floor - 0.2, floor - 0.13, 0.14, cream);
    rect('trim', 0.043, floor, spring, 0.087, footing);
    rect('trim', radius, spring - 0.047, spring + 0.047, 0.089, footing);
  }
}

function column(out, x, y0, y1, z, detail) {
  if (!detail) {
    box(out, 'trim', [x - 0.47, y0, z - 0.46], [x + 0.47, y1, z + 0.46], cream);
    return;
  }
  const steps = detail > 1 ? 10 : 6;
  profile(
    out,
    [
      [y0, 0.56, 0.56, 'trim', cream],
      [y0 + 0.22, 0.56, 0.56, 'trim', cream],
      [y0 + 0.3, 0.43, 0.43, 'trim', cream],
      [y1 - 0.3, 0.35, 0.35, 'trim', cream],
      [y1 - 0.18, 0.5, 0.5, 'trim', cream],
      [y1, 0.51, 0.51, 'trim', cream],
    ],
    steps,
    [x, z],
  );
}

function architecture(out, detail) {
  box(out, 'base', [-19.74, 0, -32.28], [19.74, 0.61, 22.33], footing);
  box(out, 'wall', [-19.39, 0.61, -32], [19.39, 15.61, 21.83], pink);
  for (const [y0, y1] of [
    [0.66, 0.98],
    [5.62, 5.97],
    [13.98, 14.32],
    [15.11, 15.89],
  ]) {
    box(out, 'trim', [-19.7, y0, -32.31], [19.7, y1, 22.07], cream);
  }
  roof(out, 19.77, -32.44, 22.15, 15.89, 22.03, -21.43, 9.94);
  box(out, 'base', [-12.45, 0, 22.32], [12.45, 0.27, 25.66], footing);
  box(out, 'base', [-11.87, 0.27, 22.32], [11.87, 0.54, 25.18], footing);
  box(out, 'base', [-11.39, 0.54, 22.09], [11.39, 0.83, 24.65], footing);
  box(out, 'wall', [-11.16, 0.83, 21.81], [11.16, 14.26, 23.22], pink);
  box(out, 'trim', [-11.67, 6.06, 22.08], [11.67, 6.57, 24.43], cream);
  box(out, 'trim', [-11.74, 13.81, 22.09], [11.74, 14.78, 24.49], cream);
  triangle(
    out,
    'wall',
    [
      [-11.6, 14.77, 24.22],
      [11.6, 14.77, 24.22],
      [0, 19.8, 24.22],
    ],
    [0, 0, 1],
    pink,
  );
  for (const sign of [-1, 1]) {
    panel(
      out,
      'trim',
      [
        [0, 19.8, 24.43],
        [sign * 11.81, 14.66, 24.43],
        [sign * 11.81, 15.18, 24.43],
        [0, 20.35, 24.43],
      ],
      [0, 0, 1],
      cream,
    );
    panel(
      out,
      'roof',
      [
        [0, 20.35, 24.43],
        [sign * 11.81, 15.18, 24.43],
        [sign * 11.81, 15.18, 20.95],
        [0, 20.35, 20.95],
      ],
      [0, 1, 0],
      tile,
    );
  }
  for (const x of [-9.5, -3.14, 3.14, 9.5]) column(out, x, 6.57, 13.81, 23.89, detail);
  const main = (x, y, d) => [x, y, 23.22 + d];
  for (const x of [-6.32, 0, 6.32]) {
    arch(out, main, [0, 0, 1], x, 2.03, 1.19, 4.35, 1.43, detail);
    arch(out, main, [0, 0, 1], x, 1.21, 7.39, 10.5, 1.06, detail);
    if (detail) box(out, 'trim', [x - 1.63, 7.13, 23.2], [x + 1.63, 7.4, 23.66], cream);
  }
  const fore = (x, y, d) => [x, y, 21.83 + d];
  for (const x of [-16.29, 16.29]) {
    arch(out, fore, [0, 0, 1], x, 1.44, 1.23, 4.35, 1.05, detail);
    arch(out, fore, [0, 0, 1], x, 1.43, 7.37, 10.8, 1.32, detail);
  }
  const positions = detail ? [-26.5, -18.4, -10.3, -2.2, 5.9, 14] : [-26.5, -14, -0.8, 14];
  for (const sign of [-1, 1]) {
    const side = (z, y, d) => [sign * (19.39 + d), y, z];
    for (const z of positions) {
      arch(out, side, [sign, 0, 0], z, 1.11, 1.49, 4.05, 1.12, detail);
      arch(out, side, [sign, 0, 0], z, 1.17, 7.62, 10.7, 1.28, detail);
    }
  }
}

export const buildSkyline = (out) => architecture(out, 0);
export const buildDistrict = (out) => architecture(out, 1);
export const buildMaster = (out) => architecture(out, 2);
