import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  profile,
  quad,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  marble: { graph: 'stone_marble', slot: 'wall', roughness: 0.67, metallic: 0 },
  stone: { graph: 'stone_ashlar', slot: 'foundation', roughness: 0.91, metallic: 0 },
  glazed: { graph: 'tile_glazed', slot: 'roof', roughness: 0.53, metallic: 0.06 },
  edging: { graph: 'stone_limestone', slot: 'trim', roughness: 0.8, metallic: 0 },
  void: {
    localRef: 'palette:#ffffff',
    name: 'recessed bronze and dark entrance glass',
    slot: 'window',
    roughness: 0.55,
    metallic: 0.11,
  },
};

const white = [0.88, 0.87, 0.81];
const warm = [0.8, 0.78, 0.68];
const floor = [0.74, 0.71, 0.63];
const turquoise = [0.29, 0.62, 0.72];
const blue = [0.26, 0.55, 0.66];
const shadow = [0.27, 0.28, 0.24];
const blueGray = [0.43, 0.53, 0.54];
const brass = [0.66, 0.53, 0.31];
const round = (y, r, slot, tint) => [y, r, r, slot, tint];

function panel(out, slot, p, facing, color) {
  const normal = normalFor(...p.slice(0, 3));
  const order = normal.reduce((sum, n, i) => sum + n * facing[i], 0) > 0 ? p : p.toReversed();
  quad(out, slot, order, normalFor(...order.slice(0, 3)), color);
}

function pointedArch(out, point, n, t, radius, floorY, spring, capY, detail, trim = 0.26) {
  const rect = (slot, width, y0, y1, offset, tint) =>
    panel(
      out,
      slot,
      [
        point(t - width, y0, offset),
        point(t + width, y0, offset),
        point(t + width, y1, offset),
        point(t - width, y1, offset),
      ],
      n,
      tint,
    );
  const top = (slot, w, h, offset, tint) => {
    const steps = detail > 1 ? 9 : detail ? 6 : 4;
    const archPoint = (i) => {
      const a = (i * Math.PI) / steps;
      return point(t + Math.cos(a) * w, spring + Math.pow(Math.sin(a), 0.68) * h, offset);
    };
    for (let i = 0; i < steps; i++) {
      const points = [point(t, spring, offset), archPoint(i), archPoint(i + 1)];
      const normal = normalFor(...points);
      const order =
        normal.reduce((sum, x, axis) => sum + x * n[axis], 0) > 0 ? points : points.toReversed();
      out.addTriangle(
        slot,
        'palette:#ffffff',
        order,
        normalFor(...order),
        [
          [0.5, 0],
          [0, 1],
          [1, 1],
        ],
        tint,
      );
    }
  };
  const rise = capY - spring;
  rect('edging', radius + trim, floorY - 0.1, spring, 0.035, warm);
  top('edging', radius + trim, rise + trim, 0.035, warm);
  rect('void', radius, floorY, spring, 0.061, shadow);
  top('void', radius, rise, 0.061, shadow);
}

function minaret(out, x, z, detail) {
  box(out, 'stone', [x - 2.97, 0, z - 2.97], [x + 2.97, 0.75, z + 2.97], floor);
  const sides = [8, 18, 24][detail];
  profile(
    out,
    [
      round(0.75, 2.25, 'marble', white),
      round(4.6, 2.25, 'marble', white),
      round(26.8, 1.43, 'marble', white),
      round(28.71, 1.46, 'edging', warm),
      round(29.4, 2.15, 'edging', white),
      round(30.41, 2.15, 'marble', white),
      round(30.52, 1.46, 'edging', white),
      round(34.1, 1.22, 'marble', white),
      round(35.8, 1.13, 'glazed', blue),
      round(37.11, 0.41, 'glazed', turquoise),
      round(37.55, 0.18, 'marble', white),
      round(38, 0.075, 'edging', brass),
    ],
    sides,
    [x, z],
  );
  if (detail)
    profile(out, [round(15, 1.91, 'edging', warm), round(15.4, 1.91, 'glazed', blueGray)], sides, [
      x,
      z,
    ]);
  if (detail > 1) {
    const front = (u, y, d) => [x + u, y, z + 1.26 + d];
    pointedArch(out, front, [0, 0, 1], 0, 0.28, 30.8, 32.8, 33.6, detail, 0.1);
  }
}

function dome(out, detail) {
  profile(
    out,
    [
      round(16.15, 13.7, 'marble', white),
      round(17.14, 13.7, 'edging', warm),
      round(18.05, 12.9, 'marble', white),
      round(20.6, 12.52, 'marble', white),
      round(21.52, 12.35, 'glazed', blue),
      round(24.79, 12.94, 'glazed', turquoise),
      round(27.87, 11.64, 'glazed', turquoise),
      round(30.3, 8.47, 'glazed', turquoise),
      round(32.2, 5.03, 'glazed', turquoise),
      round(33.38, 1.45, 'glazed', blue),
      round(33.94, 0.4, 'edging', brass),
      round(34.78, 0.13, 'edging', brass),
    ],
    [12, 28, 44][detail],
    [0, -11.9],
  );
}

function architecture(out, detail) {
  box(out, 'stone', [-31.8, 0, -28.64], [31.8, 0.58, 26.94], floor);
  box(out, 'marble', [-23.67, 0.58, -27.89], [23.67, 16.72, 8.42], white);
  box(out, 'edging', [-24.17, 16.17, -28.1], [24.17, 17.26, 8.61], warm);
  dome(out, detail);
  for (const sign of [-1, 1]) {
    const x0 = sign > 0 ? 12.6 : -27.22;
    const x1 = sign > 0 ? 27.22 : -12.6;
    box(out, 'marble', [x0, 0.57, 6.69], [x1, 8.51, 24.16], white);
    box(out, 'edging', [x0 - 0.34, 8.23, 6.36], [x1 + 0.34, 9.03, 24.53], warm);
    const frontWing = (t, y, d) => [t, y, 24.16 + d];
    for (let i = 0; i < (detail ? 4 : 3); i++) {
      const t = x0 + 2.24 + i * (detail ? 3.46 : 5.1);
      pointedArch(out, frontWing, [0, 0, 1], t, 1.31, 0.71, 4.5, 6.95, detail);
    }
    const x = sign * 27.18;
    minaret(out, x, 13.35, detail);
    if (detail > 1) {
      const side = (t, y, d) => [sign * (23.67 + d), y, t];
      for (const z of [-23, -15.1, -7.2, 0.7])
        pointedArch(out, side, [sign, 0, 0], z, 1.85, 6.21, 10.6, 13.0, detail);
    }
  }
  box(out, 'marble', [-11.3, 0.58, 3.8], [11.3, 21.04, 12.58], white);
  box(out, 'edging', [-11.7, 20.55, 3.85], [11.7, 21.51, 12.88], warm);
  box(out, 'edging', [-8.63, 0.98, 12.55], [8.63, 19.63, 12.94], warm);
  box(out, 'marble', [-8.06, 1.0, 12.88], [8.06, 19.03, 13.03], white);
  const front = (t, y, d) => [t, y, 13.03 + d];
  pointedArch(out, front, [0, 0, 1], 0, 5.44, 0.83, 10.85, 17.45, detail, 0.66);
  if (detail) {
    for (const sign of [-1, 1]) {
      const x = sign * 7.8;
      box(out, 'glazed', [x - 0.16, 1.39, 13.0], [x + 0.16, 18.65, 13.15], blueGray);
    }
    box(out, 'glazed', [-7.9, 18.3, 13.03], [7.9, 18.68, 13.15], blueGray);
    box(out, 'edging', [-0.32, 1.02, 13.07], [0.32, 5.15, 13.19], brass);
  }
  for (let i = 0; i < 3; i++) {
    box(
      out,
      'stone',
      [-9.14 + 0.48 * i, 0.23 * i, 12.68],
      [9.14 - 0.48 * i, 0.23 * (i + 1), 16.1 - 0.63 * i],
      floor,
    );
  }
}

export const buildSkyline = (out) => architecture(out, 0);
export const buildDistrict = (out) => architecture(out, 1);
export const buildMaster = (out) => architecture(out, 2);
