import {
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  concrete: { graph: 'concrete_plain', slot: 'wall', roughness: 0.86, metallic: 0 },
  trim: { graph: 'stone_limestone', slot: 'trim', roughness: 0.8, metallic: 0 },
  base: { graph: 'stone_ashlar', slot: 'foundation', roughness: 0.91, metallic: 0 },
  roof: { graph: 'concrete_plain', slot: 'roof', roughness: 0.88, metallic: 0 },
  recess: {
    localRef: 'palette:#ffffff',
    name: 'Recessed louvers and entry',
    slot: 'window',
    roughness: 0.64,
    metallic: 0.08,
  },
  metal: { graph: 'metal_painted', slot: 'trim', roughness: 0.67, metallic: 0.09 },
};

const pale = [0.79, 0.765, 0.71];
const trim = [0.86, 0.83, 0.76];
const step = [0.56, 0.55, 0.51];
const dark = [0.27, 0.29, 0.26];
const louvers = [0.38, 0.39, 0.36];
const radialStep = Math.PI / 3;

function ring(radius, y, count, z = 0) {
  return Array.from({ length: count }, (_, i) => {
    const angle = (i * 2 * Math.PI) / count;
    return [radius * Math.sin(angle), y, z + radius * Math.cos(angle)];
  });
}

function stacked(out, slot, profile, count, color, z = 0) {
  loft(
    out,
    slot,
    profile.map(([y, radius]) => ring(radius, y, count, z)),
    color,
  );
}

function rotate([x, y, z], angle) {
  const c = Math.cos(angle),
    s = Math.sin(angle);
  return [x * c + z * s, y, z * c - x * s];
}

function pier(out, angle, profile) {
  const levels = profile.map(([y, width, face, back]) =>
    [
      [-width, y, face],
      [width, y, face],
      [width, y, back],
      [-width, y, back],
    ].map((point) => rotate(point, angle)),
  );
  loft(out, 'concrete', levels, pale);
}

const shaftRadius = (height) => 4.41 - (height - 0.38) * 0.0127;

function facade(out, slot, angle, left, right, bottom, top, offset, tint) {
  const bottomDepth = shaftRadius(bottom) + offset;
  const topDepth = shaftRadius(top) + offset;
  const corners = [
    [left, bottom, bottomDepth],
    [right, bottom, bottomDepth],
    [right, top, topDepth],
    [left, top, topDepth],
  ].map((point) => rotate(point, angle));
  quad(out, slot, corners, normalFor(...corners.slice(0, 3)), tint);
}

function louverPair(out, angle, bottom, top, detail) {
  facade(out, 'trim', angle, -1.37, 1.37, bottom - 0.13, top + 0.14, 0.016, trim);
  for (const side of [-1, 1]) {
    const left = side < 0 ? -1.12 : 0.12;
    const right = side < 0 ? -0.12 : 1.12;
    facade(out, 'recess', angle, left, right, bottom, top, 0.034, dark);
    if (detail === 2) {
      for (let y = bottom + 0.14; y < top - 0.14; y += 0.35) {
        facade(
          out,
          'metal',
          angle,
          left,
          right,
          y,
          Math.min(y + 0.137, top - 0.06),
          0.053,
          louvers,
        );
      }
    }
  }
}

function tower(out, detail) {
  const n = [12, 24, 48][detail];
  // The street plinth is set within the mapped footprint, which extends towards the entry.
  stacked(
    out,
    'base',
    [
      [-0.62, 5.28],
      [0.18, 5.28],
      [0.4, 5.07],
    ],
    n,
    step,
    0.44,
  );
  stacked(
    out,
    'concrete',
    [
      [0.38, 4.41],
      [16.9, 4.2],
    ],
    n,
    pale,
  );
  stacked(
    out,
    'trim',
    [
      [16.45, 4.17],
      [16.8, 4.59],
      [17.24, 5.24],
      [17.57, 5.31],
      [17.94, 5.14],
    ],
    n,
    trim,
  );
  stacked(
    out,
    'concrete',
    [
      [17.8, 4.97],
      [23.8, 4.7],
    ],
    n,
    pale,
  );
  stacked(
    out,
    'roof',
    [
      [25.95, 4.59],
      [26.33, 4.83],
      [26.79, 4.81],
      [27, 4.57],
    ],
    n,
    pale,
  );
  stacked(
    out,
    'concrete',
    [
      [23.71, 2.65],
      [26.14, 2.65],
    ],
    n,
    [0.52, 0.49, 0.44],
  );
  for (let i = 0; i < 6; i++) {
    const angle = (i + 0.5) * radialStep;
    pier(out, angle, [
      [0.26, 0.67, 5.14, 4.07],
      [16.8, 0.47, 5.35, 3.99],
      [18.82, 0.39, 5.22, 4.51],
    ]);
    pier(out, angle, [
      [23.29, 0.36, 4.93, 4.28],
      [26.59, 0.31, 4.97, 4.34],
      [27, 0.27, 4.7, 4.25],
    ]);
  }
  facade(out, 'recess', 0, -0.85, 0.85, 0.42, 3.55, 0.055, dark);
  if (detail) {
    for (const [left, right] of [
      [-1.11, -0.87],
      [0.87, 1.11],
    ])
      facade(out, 'trim', 0, left, right, 0.39, 4.18, 0.08, trim);
    facade(out, 'trim', 0, -1.11, 1.11, 3.55, 4.18, 0.08, trim);
    facade(out, 'metal', 0, -0.032, 0.032, 0.42, 3.52, 0.086, louvers);
    box(out, 'base', [-1.2, 0.016, 4.35], [1.2, 0.19, 5.33], step);
    box(out, 'base', [-1.2, 0.19, 4.35], [1.2, 0.39, 4.95], step);
    for (let i = 0; i < 6; i++) {
      const angle = i * radialStep;
      louverPair(out, angle, 9.35, 14.65, detail);
      if (i !== 0) louverPair(out, angle, 2.8, 7.4, detail);
    }
  }
}

export const buildMaster = (out) => tower(out, 2);
export const buildDistrict = (out) => tower(out, 1);
export const buildSkyline = (out) => tower(out, 0);
