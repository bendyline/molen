import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  profile,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  sandstone: { graph: 'stone_limestone_weathered', slot: 'wall', roughness: 0.87, metallic: 0 },
  trim: { graph: 'stone_limestone', slot: 'trim', roughness: 0.85, metallic: 0 },
  base: { graph: 'stone_ashlar', slot: 'foundation', roughness: 0.93, metallic: 0 },
  copper: { graph: 'metal_copper', slot: 'roof', roughness: 0.67, metallic: 0.2 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'dark Victorian timber and glazing',
    slot: 'window',
    roughness: 0.58,
    metallic: 0.06,
  },
};

const sandstone = [0.76, 0.66, 0.51];
const honey = [0.83, 0.75, 0.61];
const step = [0.66, 0.61, 0.52];
const tarnish = [0.37, 0.53, 0.49];
const darkCopper = [0.35, 0.48, 0.43];
const pane = [0.22, 0.26, 0.245];
const round = (y, r, slot, tint) => [y, r, r, slot, tint];

function panel(out, slot, vertices, direction, tint) {
  const n = normalFor(...vertices.slice(0, 3));
  const order =
    n.reduce((sum, value, i) => sum + value * direction[i], 0) > 0
      ? vertices
      : vertices.toReversed();
  quad(out, slot, order, normalFor(...order.slice(0, 3)), tint);
}

function arch(out, point, facing, center, half, base, spring, rise, level) {
  const fill = (slot, w, h, d, color) => {
    panel(
      out,
      slot,
      [
        point(center - w, base, d),
        point(center + w, base, d),
        point(center + w, spring, d),
        point(center - w, spring, d),
      ],
      facing,
      color,
    );
    const sides = level > 1 ? 10 : level ? 7 : 4;
    const p = (i) =>
      point(
        center + w * Math.cos((Math.PI * i) / sides),
        spring + h * Math.sin((Math.PI * i) / sides),
        d,
      );
    for (let i = 0; i < sides; i++) {
      const vertices = [point(center, spring, d), p(i), p(i + 1)];
      const n = normalFor(...vertices);
      const order =
        n.reduce((sum, value, j) => sum + value * facing[j], 0) > 0
          ? vertices
          : vertices.toReversed();
      out.addTriangle(
        slot,
        'palette:#ffffff',
        order,
        normalFor(...order),
        [
          [0.5, 0.5],
          [1, 1],
          [0, 1],
        ],
        color,
      );
    }
  };
  fill('trim', half + 0.21, rise + 0.21, 0.03, honey);
  fill('glass', half, rise, 0.06, pane);
}

function block(out, x0, x1, z0, z1, h, detail) {
  box(out, 'base', [x0 - 0.3, 0, z0 - 0.3], [x1 + 0.3, 0.7, z1 + 0.3], step);
  box(out, 'sandstone', [x0, 0.7, z0], [x1, h, z1], sandstone);
  for (const y of [5.39, 12.32, h - 0.85]) {
    box(out, 'trim', [x0 - 0.22, y, z0 - 0.26], [x1 + 0.22, y + 0.48, z1 + 0.26], honey);
  }
  box(out, 'copper', [x0 + 0.38, h, z0 + 0.35], [x1 - 0.38, h + 0.6, z1 - 0.35], darkCopper);
  const count = detail ? Math.round((x1 - x0) / 5.2) : Math.max(2, Math.round((x1 - x0) / 7.2));
  for (const sign of [-1, 1]) {
    const z = sign > 0 ? z1 : z0;
    const face = (x, y, d) => [x, y, z + sign * d];
    for (let i = 0; i < count; i++) {
      const x = x0 + ((x1 - x0) * (i + 0.5)) / count;
      if (detail) arch(out, face, [0, 0, sign], x, 1.19, 1.8, 3.55, 0.79, detail);
      else
        panel(
          out,
          'glass',
          [
            face(x - 1.14, 1.8, 0.055),
            face(x + 1.14, 1.8, 0.055),
            face(x + 1.14, 4.15, 0.055),
            face(x - 1.14, 4.15, 0.055),
          ],
          [0, 0, sign],
          pane,
        );
      arch(out, face, [0, 0, sign], x, 1.28, 7.02, 10.51, 1.0, detail);
      if (detail > 1) {
        arch(out, face, [0, 0, sign], x, 0.98, 13.26, 15.02, 0.63, detail);
      }
    }
  }
}

function domedCupola(out, x, z, roofY, r, h, detail) {
  const ring = (f, scale, slot, tint) => round(roofY + f * h, r * scale, slot, tint);
  const tiers = [
    ring(0, 1.0, 'sandstone', sandstone),
    ring(0.2, 1.0, 'sandstone', sandstone),
    ring(0.23, 1.06, 'trim', honey),
    ring(0.25, 0.96, 'copper', tarnish),
    ring(0.46, 0.92, 'copper', tarnish),
    ring(0.68, 0.72, 'copper', tarnish),
    ring(0.83, 0.46, 'copper', tarnish),
    ring(0.89, 0.21, 'copper', tarnish),
    ring(0.93, 0.14, 'trim', honey),
    ring(1, 0.041, 'copper', darkCopper),
  ];
  profile(
    out,
    detail ? tiers : [tiers[0], tiers[2], tiers[3], tiers[5], tiers[7], tiers[9]],
    [8, 16, 24][detail],
    [x, z],
  );
  if (detail > 1) {
    for (let i = 0; i < 16; i++) {
      const a = (i * Math.PI) / 8;
      const at = ([y, reach]) => [
        x + (reach + 0.019) * Math.cos(a),
        y,
        z + (reach + 0.019) * Math.sin(a),
      ];
      for (let j = 4; j <= 7; j++)
        tube(out, 'copper', at(tiers[j - 1]), at(tiers[j]), 0.058, darkCopper, 4);
    }
  }
}

function entrance(out, detail) {
  for (let i = 0; i < 6; i++) {
    const d = 0.47 * i;
    box(out, 'base', [-17.9 + d, 0.29 * i, 25.85], [17.9 - d, 0.29 * (i + 1), 39.13 - d], step);
  }
  const front = (x, y, d) => [x, y, 28.13 + d];
  for (const x of [-8.3, 0, 8.3]) arch(out, front, [0, 0, 1], x, 2.24, 1.95, 5.82, 2.47, detail);
  box(out, 'sandstone', [-16.8, 15.66, 27.27], [16.8, 18.14, 36.6], sandstone);
  box(out, 'trim', [-17.25, 17.81, 27.12], [17.25, 18.71, 36.98], honey);
  const vertices = [
    [-16.74, 18.69, 36.39],
    [16.74, 18.69, 36.39],
    [0, 25.76, 36.39],
  ];
  out.addTriangle(
    'sandstone',
    'palette:#ffffff',
    vertices,
    [0, 0, 1],
    [
      [0, 0],
      [1, 0],
      [0.5, 1],
    ],
    sandstone,
  );
  for (const side of [-1, 1]) {
    const peak = [0, 26.08, 37.0];
    const end = [side * 17.31, 18.57, 37.0];
    panel(
      out,
      'trim',
      [peak, end, [end[0], 19.16, end[2]], [peak[0], 26.65, peak[2]]],
      [0, 0, 1],
      honey,
    );
    panel(
      out,
      'copper',
      [
        [0, 26.65, 36.98],
        [end[0], 19.16, 36.98],
        [end[0], 19.16, 26.79],
        [0, 26.65, 26.79],
      ],
      [0, 1, 0],
      darkCopper,
    );
  }
  for (const x of [-13.5, -8.1, -2.7, 2.7, 8.1, 13.5]) {
    if (detail)
      profile(
        out,
        [
          round(1.74, 0.86, 'trim', honey),
          round(2.01, 0.88, 'trim', honey),
          round(2.27, 0.65, 'trim', honey),
          round(15.08, 0.58, 'trim', honey),
          round(15.36, 0.8, 'trim', honey),
          round(15.72, 0.81, 'trim', honey),
        ],
        detail > 1 ? 12 : 7,
        [x, 34.19],
      );
    else box(out, 'trim', [x - 0.61, 1.74, 33.58], [x + 0.61, 15.67, 34.8], honey);
  }
}

function building(out, detail) {
  block(out, -52.3, -17.0, -28.4, 24.7, 18.8, detail);
  block(out, 17.0, 52.3, -28.4, 24.7, 18.8, detail);
  box(out, 'base', [-18.2, 0, -26.77], [18.2, 0.7, 28.13], step);
  box(out, 'sandstone', [-17.75, 0.7, -26.77], [17.75, 21.08, 28.13], sandstone);
  box(out, 'trim', [-18.18, 20.72, -27.1], [18.18, 21.51, 28.38], honey);
  domedCupola(out, 0, 14.25, 21.51, 12.05, 23.32, detail);
  for (const x of [-40.1, 40.1]) {
    box(out, 'trim', [x - 7.3, 18.79, 9.7], [x + 7.3, 20.6, 24.2], honey);
    domedCupola(out, x, 17.1, 20.53, 5.61, 9.67, detail > 1 ? 1 : detail);
  }
  entrance(out, detail);
}

export const buildSkyline = (out) => building(out, 0);
export const buildDistrict = (out) => building(out, 1);
export const buildMaster = (out) => building(out, 2);
