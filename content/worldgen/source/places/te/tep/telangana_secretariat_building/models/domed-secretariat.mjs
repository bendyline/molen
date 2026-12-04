/** The courtyard, two principal domes and eastern portico of the Hyderabad Secretariat. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  B,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';

export const surfaces = {
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.94 },
  sandstone: { slot: 'trim', graph: 'stone_sandstone', roughness: 0.88 },
  foundation: { slot: 'foundation', graph: 'stone_sandstone_raw', roughness: 0.97 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.93 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.28, metallic: 0.09 },
  finial: { slot: 'trim', graph: 'metal_painted', roughness: 0.62, metallic: 0.23 },
};

const color = {
  ivory: rgb('eee4d5'),
  crown: rgb('f0e5d0'),
  warm: rgb('d5b8a8'),
  pink: rgb('ad7967'),
  roof: rgb('b3a38e'),
  glass: rgb('526b70'),
  shadow: rgb('39474a'),
  gold: rgb('ab8038'),
};

function ringFace(out, material, points, hint, tint) {
  const n = normalFor(...points.slice(0, 3));
  const facing = n[0] * hint[0] + n[1] * hint[1] + n[2] * hint[2];
  const face = facing >= 0 ? points : [...points].reverse();
  const normal = normalFor(...face.slice(0, 3));
  const uv = face.map(([x, y, z]) => [x + z, y]);
  if (face.length === 3) out.addTriangle(material, 'palette:#ffffff', face, normal, uv, tint);
  else out.addQuad(material, 'palette:#ffffff', face, normal, uv, tint);
}

function profile(out, x, z, rings, segments) {
  const point = (angle, [y, radius]) => [
    x + Math.cos(angle) * radius,
    y,
    z + Math.sin(angle) * radius,
  ];
  for (let i = 0; i < segments; i++) {
    const a = (i * 2 * Math.PI) / segments;
    const b = ((i + 1) * 2 * Math.PI) / segments;
    const radial = [Math.cos((a + b) / 2), 0, Math.sin((a + b) / 2)];
    for (let j = 1; j < rings.length; j++) {
      const lower = rings[j - 1];
      const upper = rings[j];
      const [y, r, material = 'plaster', tint = color.crown] = upper;
      const corners = [point(a, lower), point(b, lower), point(b, upper)];
      if (r) corners.push(point(a, upper));
      const outward = y === lower[0] ? [0, r < lower[1] ? 1 : -1, 0] : radial;
      ringFace(out, material, corners, outward, tint);
    }
  }
}

function dome(out, x, base, z, radius, height, segments, principal, detail) {
  const r = (a) => radius * a;
  const h = (a) => base + height * a;
  const rings = [
    [base, r(0.86)],
    [h(0.09), r(0.86)],
    [h(0.09), r(1.03), 'sandstone', color.warm],
    [h(0.17), r(1.03), 'sandstone', color.warm],
    [h(0.27), r(1.0)],
    [h(0.49), r(0.96)],
    [h(0.69), r(0.69)],
    [h(0.81), r(0.34)],
    [h(0.88), r(0.16)],
    [h(0.9), r(0.17), 'finial', color.gold],
    [h(0.95), r(0.085), 'finial', color.gold],
    [h(1), 0, 'finial', color.gold],
  ];
  if (detail < 2 && !principal) {
    const simple = [rings[0], rings[3], rings[5], rings[6], rings[8], rings[11]];
    profile(out, x, z, simple, segments);
  } else profile(out, x, z, rings, segments);
  if (detail === 2 && principal) {
    for (let i = 0; i < 12; i++) {
      const a = (i * 2 * Math.PI) / 12;
      B(
        out,
        'sandstone',
        x + Math.cos(a) * r(0.98),
        h(0.18),
        z + Math.sin(a) * r(0.98),
        0.42,
        height * 0.19,
        0.42,
        color.warm,
      );
    }
  }
}

function arch(out, x, y, z, width, height, facing, detail) {
  const radius = width / 2;
  const impost = y + height - radius;
  const segments = detail === 2 ? 10 : 6;
  const edge = [
    [x - radius, y, z],
    [x + radius, y, z],
    [x + radius, impost, z],
  ];
  for (let i = 1; i <= segments; i++) {
    const a = (i * Math.PI) / segments;
    edge.push([x + radius * Math.cos(a), impost + radius * Math.sin(a), z]);
  }
  const normal = [0, 0, facing];
  const points = facing > 0 ? edge : edge.reverse();
  out.addConvexPolygon(
    'glass',
    'palette:#ffffff',
    points,
    normal,
    ([u, v]) => [u, v],
    color.shadow,
  );
  if (detail === 2) {
    const trimDepth = z + facing * 0.05;
    for (const side of [-1, 1])
      B(out, 'sandstone', x + side * radius, y, trimDepth, 0.19, impost - y, 0.14, color.warm);
    B(out, 'sandstone', x, y - 0.15, trimDepth, width + 0.5, 0.18, 0.2, color.warm);
  }
}

function facade(out, facing, detail) {
  const z = facing * 42.82;
  const bayCount = detail === 2 ? 10 : detail === 1 ? 6 : 0;
  for (const direction of [-1, 1]) {
    const center = direction * 53.6;
    B(out, 'sandstone', center, 3.7, z, 69.2, 0.54, 0.76, color.warm);
    B(out, 'sandstone', center, 27.25, z, 69.2, 1.48, 1.28, color.warm);
    B(out, 'plaster', center, 29.17, z - facing * 0.22, 68.6, 1.68, 1.03, color.ivory);
    if (!detail) {
      B(out, 'glass', center, 9.25, z, 65.5, 1.65, 0.45, color.glass);
      B(out, 'glass', center, 20.75, z, 65.5, 1.65, 0.45, color.glass);
    }
    for (let i = 0; i < bayCount; i++) {
      const x = direction * (21.5 + ((i + 0.5) * 63.3) / bayCount);
      arch(out, x, 5.2, z + facing * 0.25, 3.22, 5.1, facing, detail);
      for (const y of detail === 2 ? [11.55, 15.29, 19.04, 22.82] : [12.3, 20.45]) {
        B(out, 'glass', x, y, z, 3.0, 2.26, 0.34, color.glass);
        if (detail === 2) B(out, 'sandstone', x, y - 0.22, z, 3.38, 0.21, 0.62, color.warm);
      }
      if (detail === 2)
        B(out, 'plaster', x + direction * 3.11, 4.25, z, 0.55, 22.5, 0.59, color.ivory);
    }
  }
}

function build(out, detail) {
  const width = 182.88;
  const mainHeight = 80.772;
  for (const facing of [-1, 1]) {
    const z = 29.8 * facing;
    B(out, 'foundation', 0, 0, z, width, 2.72, 31.84, color.pink);
    B(out, 'plaster', 0, 2.7, z, 177.5, 26.31, 26.1, color.ivory);
    B(out, 'roof', 0, 28.93, z, 179.0, 0.67, 27.0, color.roof);
    B(out, 'plaster', 0, 2.7, facing * 27.5, 40.5, 34.2, 39.1, color.ivory);
    B(out, 'sandstone', 0, 35.4, facing * 28.5, 40.8, 2.0, 35.4, color.warm);
    B(out, 'plaster', 0, 37.4, facing * 27, 32.1, 2.0, 32.1, color.ivory);
    B(out, 'sandstone', 0, 39.4, facing * 27, 29.5, 0.9, 29.5, color.warm);
    const height = facing > 0 ? mainHeight - 40.3 : 39.1;
    dome(
      out,
      0,
      40.3,
      facing * 27,
      14.3,
      height,
      detail === 2 ? 28 : detail ? 12 : 8,
      true,
      detail,
    );
    facade(out, facing, detail);
    for (const x of [-77.8, 77.8]) {
      B(out, 'plaster', x, 28.95, facing * 33.4, 17.2, 6.85, 17.0, color.ivory);
      B(out, 'sandstone', x, 35.7, facing * 33.4, 18.3, 0.66, 18.1, color.warm);
      dome(
        out,
        x,
        36.35,
        facing * 33.4,
        7.25,
        15.2,
        detail === 2 ? 24 : detail ? 12 : 6,
        false,
        detail,
      );
    }
    if (detail) {
      for (const x of detail === 2
        ? [-61.5, -48, -34.5, 34.5, 48, 61.5]
        : [-61.5, -34.5, 34.5, 61.5]) {
        dome(out, x, 30.2, facing * 36.9, 1.55, 4.25, detail === 2 ? 12 : 6, false, 0);
      }
    }
  }
  for (const sign of [-1, 1]) {
    B(out, 'foundation', sign * 75.8, 0, 0, 31.25, 2.72, 35.4, color.pink);
    B(out, 'plaster', sign * 76.5, 2.7, 0, 24.5, 26.31, 35.0, color.ivory);
    B(out, 'roof', sign * 76.5, 28.93, 0, 25.2, 0.67, 35.0, color.roof);
    B(out, 'sandstone', sign * 88.95, 27.2, 0, 0.75, 1.4, 35.0, color.warm);
    for (const y of [6.7, 12.1, 17.4, 22.7]) {
      const count = detail ? 5 : 1;
      for (let i = 0; i < count; i++)
        B(
          out,
          'glass',
          sign * 88.95,
          y,
          ((i + 0.5) * 29) / count - 14.5,
          0.45,
          2.48,
          detail ? 2.85 : 27.0,
          color.glass,
        );
    }
  }
  B(out, 'sandstone', 0, 1.04, 46.95, 38.7, 1.66, 12.65, color.warm);
  const steps = detail === 2 ? 8 : 3;
  for (let i = 0; i < steps; i++)
    B(
      out,
      'foundation',
      0,
      (i * 1.1) / steps,
      56.85 - i * 0.5,
      35.8,
      1.1 / steps + 0.035,
      4.4 + i * 0.38,
      color.pink,
    );
  B(out, 'plaster', 0, 25.4, 46.7, 39.3, 4.1, 11.75, color.ivory);
  B(out, 'sandstone', 0, 28.75, 46.72, 40.2, 0.72, 12.72, color.warm);
  B(out, 'plaster', 0, 29.47, 46.72, 38.8, 1.64, 11.6, color.ivory);
  for (const [x, width] of [
    [-17.2, 4.1],
    [-6.4, 2.9],
    [6.4, 2.9],
    [17.2, 4.1],
  ]) {
    B(out, 'plaster', x, 2.7, 50.9, width, 22.7, 2.65, color.ivory);
    B(out, 'sandstone', x, 2.7, 50.9, width + 0.3, 1.25, 3.0, color.warm);
    B(out, 'sandstone', x, 23.05, 50.9, width + 0.35, 0.95, 3.1, color.warm);
  }
  for (const [x, w, height] of [
    [-11.85, 8.7, 15.8],
    [0, 10.1, 20.85],
    [11.85, 8.7, 15.8],
  ]) {
    arch(out, x, 3.02, 47.1, w, height, 1, detail);
    if (detail) {
      B(
        out,
        'plaster',
        x,
        height + 3.25,
        51.2,
        w + 0.35,
        25.4 - (height + 3.25),
        1.95,
        color.ivory,
      );
    }
  }
}
export function buildSkyline(out) {
  for (const facing of [-1, 1]) {
    B(out, 'plaster', 0, 0, facing * 29.8, 182.88, 29.0, 31.84, color.ivory);
    B(out, 'sandstone', 0, 27.6, facing * 42.5, 181.0, 1.38, 1.25, color.warm);
    B(out, 'plaster', 0, 29, facing * 27, 40.8, 11.3, 34.5, color.ivory);
    dome(out, 0, 40.3, facing * 27, 14.3, facing > 0 ? 40.472 : 39.1, 8, true, 0);
    for (const x of [-77.8, 77.8]) {
      B(out, 'plaster', x, 29, facing * 33.4, 17.2, 7.35, 17.0, color.ivory);
      dome(out, x, 36.35, facing * 33.4, 7.25, 15.2, 6, false, 0);
    }
  }
  for (const sign of [-1, 1]) B(out, 'plaster', sign * 75.8, 0, 0, 31.25, 29, 35.4, color.ivory);
  B(out, 'plaster', 0, 0, 48.1, 39.0, 29.8, 12.0, color.ivory);
  for (const [x, w, height] of [
    [-11.85, 8.7, 15.8],
    [0, 10.1, 20.85],
    [11.85, 8.7, 15.8],
  ])
    arch(out, x, 3.02, 54.12, w, height, 1, 0);
}
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
