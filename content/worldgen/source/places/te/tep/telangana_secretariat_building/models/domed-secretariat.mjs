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
  ivory: rgb('f4efe5'),
  crown: rgb('f5eee4'),
  warm: rgb('caad89'),
  pink: rgb('a86e55'),
  roof: rgb('d1cabc'),
  glass: rgb('507985'),
  shadow: rgb('39474a'),
  gold: rgb('584c3b'),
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

const maximumHeight = 80.772;
const floor = 4.2672;
const wings = { width: 186.25, depth: 94.0, parapet: 34.7 };

function window(
  out,
  orientation,
  across,
  y,
  plane,
  width,
  height,
  tint = color.glass,
  direction = Math.sign(plane),
) {
  const point = (u, v) => (orientation ? [u, v, plane] : [plane, v, u]);
  const hint = orientation ? [0, 0, direction] : [direction, 0, 0];
  ringFace(
    out,
    'glass',
    [
      point(across - width * 0.5, y),
      point(across + width * 0.5, y),
      point(across + width * 0.5, y + height),
      point(across - width * 0.5, y + height),
    ],
    hint,
    tint,
  );
}

function arch(out, x, z, y, width, height, facing, segments = 10, tint = color.glass) {
  const edge = [
    [x - width / 2, y, z],
    [x + width / 2, y, z],
    [x + width / 2, y + height - width / 2, z],
  ];
  for (let i = 1; i <= segments; i++) {
    const a = (i * Math.PI) / segments;
    edge.push([
      x + (width / 2) * Math.cos(a),
      y + height - width / 2 + (width / 2) * Math.sin(a),
      z,
    ]);
  }
  const normal = [0, 0, facing];
  out.addConvexPolygon(
    'glass',
    'palette:#ffffff',
    facing > 0 ? edge : edge.reverse(),
    normal,
    ([u, v]) => [u, v],
    tint,
  );
}

function bun(out, x, z, y, r, height, segments, detail) {
  const ring = (t, scale, slot = 'plaster', tint = color.crown) => [
    y + height * t,
    r * scale,
    slot,
    tint,
  ];
  const full = [
    ring(0, 0.89),
    ring(0.08, 0.9),
    ring(0.11, 1.0, 'sandstone', color.warm),
    ring(0.17, 1.0),
    ring(0.32, 1.0),
    ring(0.53, 0.83),
    ring(0.71, 0.62),
    ring(0.86, 0.36),
    ring(0.93, 0.14),
    ring(0.95, 0.11),
    ring(1, 0),
  ];
  profile(
    out,
    x,
    z,
    detail === 2 ? full : [full[0], full[3], full[5], full[7], full[10]],
    segments,
  );
}

function principal(out, facing, detail) {
  const z = 35.1 * facing;
  B(out, 'plaster', 0, 2.35, z, 40.5, 49.9, 23.9, color.ivory);
  B(out, 'sandstone', 0, 32.1, 47.15 * facing, 39.2, 0.8, 0.8, color.warm);
  B(out, 'sandstone', 0, 51.6, z, 39.7, 1.16, 23.9, color.warm);
  B(out, 'plaster', 0, 52.76, 34.75 * facing, 36.1, 4.0, 20.5, color.ivory);
  B(out, 'plaster', 0, 56.72, z, 22.4, 5.3, 18.65, color.ivory);
  B(out, 'sandstone', 0, 61.55, z, 21.95, 0.86, 18.9, color.warm);
  const size = detail === 2 ? 30 : detail === 1 ? 14 : 8;
  const rings = [
    [62.0, 7.49],
    [62.35, 8.23, 'sandstone', color.warm],
    [63.18, 8.23],
    [64.0, 8.23],
    [65.1, 8.13],
    [67.1, 7.82],
    [69.2, 7.15],
    [71.2, 6.06],
    [73.1, 4.76],
    [74.9, 3.15],
    [75.95, 1.73],
    [76.65, 0.8],
  ];
  profile(
    out,
    0,
    z,
    detail === 2 ? rings : rings.filter((_, i) => [0, 1, 3, 6, 8, 10, 11].includes(i)),
    size,
  );
  // An emblem silhouette finishes the documented 265-foot profile.
  profile(
    out,
    0,
    z,
    [
      [76.65, 0.8],
      [77.15, 1.0, 'finial', color.gold],
      [78.48, 1.0, 'finial', color.gold],
      [78.62, 0.64, 'finial', color.gold],
      [80.05, 0.6, 'finial', color.gold],
      [maximumHeight, 0.36, 'finial', color.gold],
    ],
    detail === 2 ? 14 : detail === 1 ? 8 : 5,
  );
  const face = 47.13 * facing;
  arch(out, 0, face, 35.6, 11.45, 15.25, facing, detail === 2 ? 12 : 6);
  if (detail === 2) {
    for (let column = -2; column <= 2; column++)
      B(
        out,
        'sandstone',
        column * 2.27,
        35.62,
        face + 0.046 * facing,
        0.08,
        11.5,
        0.11,
        color.warm,
      );
    for (let row = 0; row < 8; row++)
      B(
        out,
        'sandstone',
        0,
        35.93 + row * 1.43,
        face + 0.043 * facing,
        11.26,
        0.09,
        0.09,
        color.warm,
      );
    const court = 23.12 * facing;
    arch(out, 0, court, 35.62, 10.94, 15.04, -facing, 10);
    for (const x of [-15.6, -9.12, 9.12, 15.6])
      B(out, 'plaster', x, 34.9, court, 0.6, 16.61, 0.63, color.ivory);
    for (let row = 0; row < 6; row++)
      for (let column = 0; column < 7; column++) {
        window(
          out,
          true,
          (column - 3) * 4.85,
          7.7 + row * floor,
          court,
          2.07,
          2.52,
          color.glass,
          -facing,
        );
      }
    for (const x of [-12.5, 12.5])
      for (const y of [38.5, 43.95, 48.05])
        window(out, true, x, y, court, 1.66, 2.6, color.glass, -facing);
  }
  if (detail) {
    for (const side of [-1, 1])
      for (const x of [8.23, 13.6, 17.75]) {
        const across = x * side;
        B(out, 'plaster', across, 34.35, face, 0.57, 17.04, 0.53, color.ivory);
        for (let row = 0; row < 3; row++)
          window(
            out,
            true,
            across + side * 1.54,
            37.48 + row * 3.75,
            face + 0.16 * facing,
            1.31,
            2.1,
          );
        const xTop = across * 0.52;
        window(out, true, xTop, 57.12, 44.11 * facing, 1.56, 3.28);
      }
    for (let i = 0; i < 5; i++)
      for (let row = 0; row < 5; row++)
        window(out, true, (i - 2) * 6.1, 13.4 + row * floor, face + 0.04 * facing, 2.1, 2.62);
  }
  for (const x of [-12.5, 12.5])
    for (const shift of [-7.7, 7.7]) {
      B(out, 'plaster', x, 53.0, z + shift, 7.4, 4.25, 7.3, color.ivory);
      bun(out, x, z + shift, 56.9, 3.85, 5.02, detail === 2 ? 12 : detail === 1 ? 6 : 5, detail);
    }
  if (detail)
    for (const x of [-21.19, 21.19])
      for (const shift of detail === 2 ? [-6.0, 6.0] : [6.0 * facing]) {
        B(out, 'plaster', x, 34.4, z + shift, 5.73, 8.51, 5.82, color.ivory);
        bun(out, x, z + shift, 42.9, 3.02, 5.3, detail === 2 ? 12 : detail === 1 ? 6 : 5, detail);
      }
}

function facade(out, orientation, sign, detail) {
  const extent = orientation ? wings.width : wings.depth - 36.0;
  const plane = (orientation ? 47.04 : 93.22) * sign;
  const bands = orientation ? [-1, 1] : [0];
  const columns = orientation ? (detail === 2 ? 12 : 7) : detail === 2 ? 9 : 5;
  for (const side of bands) {
    const edge = orientation ? 20.35 : -extent * 0.49;
    const span = orientation ? wings.width * 0.49 - edge : extent * 0.98;
    const start = orientation ? edge * side : edge;
    const center = orientation ? (edge + span / 2) * side : 0;
    const trim = (y, h, width) =>
      orientation
        ? B(out, 'sandstone', center, y, plane, width, h, 0.65, color.warm)
        : B(out, 'sandstone', plane, y, center, 0.65, h, width, color.warm);
    trim(6.32, 0.34, span);
    trim(32.53, 1.15, span);
    if (!detail) {
      for (const y of [11.6, 22.6])
        window(out, orientation, center, y, plane + sign * 0.22, span * 0.96, 1.9);
      continue;
    }
    for (let i = 0; i < columns; i++) {
      const d = ((i + 0.5) * span) / columns;
      const across = orientation ? start + d * side : start + d;
      if (orientation)
        arch(out, across, plane + sign * 0.18, 2.41, 2.55, 4.3, sign, detail === 2 ? 6 : 4);
      for (let row = 0; row < 6; row += detail === 2 ? 1 : 2) {
        const y = 7.32 + row * floor;
        const n = detail === 2 ? 2 : 1;
        for (let division = 0; division < n; division++) {
          const offset = division === 0 ? -0.6 : 0.6;
          window(
            out,
            orientation,
            across + (n > 1 ? offset : 0),
            y,
            plane + sign * 0.26,
            n > 1 ? 1.02 : 2.25,
            2.13,
          );
        }
      }
      if (detail === 2) {
        const y = 6.5;
        const edge = across + (orientation ? side : 1) * 3.06;
        if (orientation) B(out, 'plaster', edge, y, plane, 0.55, 25.76, 0.79, color.ivory);
        else B(out, 'plaster', plane, y, edge, 0.79, 25.76, 0.55, color.ivory);
      }
    }
  }
}

function podium(out, detail) {
  const { width, parapet } = wings;
  for (const sign of [-1, 1]) {
    B(out, 'foundation', 0, -2.5, 37.1 * sign, width, 7.0, 20.0, color.pink);
    B(out, 'plaster', 0, 2.42, 37.1 * sign, width, 31.5, 19.9, color.ivory);
    B(out, 'roof', 0, 33.8, 37.4 * sign, width, 0.88, 20.0, color.roof);
    B(out, 'foundation', 84.25 * sign, -2.5, 0, 17.75, 7.0, 54.3, color.pink);
    B(out, 'plaster', 84.25 * sign, 2.42, 0, 17.75, 31.48, 54.4, color.ivory);
    B(out, 'roof', 84.25 * sign, 33.7, 0, 17.85, 1.0, 54.4, color.roof);
    facade(out, true, sign, detail);
    facade(out, false, sign, detail);
    const courtyardZ = 27.0 * sign;
    if (detail)
      for (let row = 0; row < 6; row += detail === 2 ? 1 : 2) {
        const y = 7.27 + row * floor;
        B(out, 'glass', 0, y, courtyardZ, 147.8, 2.4, 0.28, color.shadow);
      }
    const posts = detail === 2 ? 27 : 9;
    for (let index = 0; index < posts; index++) {
      const x = -73.0 + (index * 146.0) / (posts - 1);
      B(out, 'plaster', x, 7.05, courtyardZ, 0.67, 25.85, 0.75, color.ivory);
    }
    B(out, 'sandstone', 0, parapet - 0.55, sign * 46.55, width, 0.55, 0.72, color.pink);
  }
  const caps = detail
    ? [
        ...[-89.5, 89.5].flatMap((x) =>
          [-43.1, -10.65, 12.6, 43.1].map((z) => [x, z, Math.abs(z) > 30 ? 5.3 : 4.25]),
        ),
        ...[-50.4, -65.4, 50.4, 65.4].flatMap((x) =>
          [-42.1, 42.1].map((z) => [x, z, Math.abs(x) > 60 ? 4.3 : 4.8]),
        ),
      ]
    : [
        [-89.5, -43.1, 5.3],
        [-89.5, 43.1, 5.3],
        [89.5, -43.1, 5.3],
        [89.5, 43.1, 5.3],
      ];
  for (const [x, z, r] of caps) {
    const size = detail === 2 ? 11 : detail === 1 ? 6 : 5;
    const height = r * 0.99;
    const tower = 34.0 + (r >= 4.7 ? 6.35 : 3.23);
    const rotationSupport = Math.abs(x) > 80 && Math.abs(z) > 30;
    if (rotationSupport) {
      B(out, 'plaster', x, 0, z, r * 1.94, 34.1, r * 1.7, color.ivory);
      window(out, true, x, 13.0, z + Math.sign(z) * r * 0.86, r * 0.32, 11.32);
    }
    const drum = [
      [33.65, r * 0.91],
      [tower - 0.76, r * 0.91],
      [tower - 0.62, r * 1.07],
      [tower, r * 1.07],
    ];
    profile(out, x, z, detail === 2 ? drum : [drum[0], drum[3]], size);
    bun(out, x, z, tower, r, height, size, detail);
  }
}

function porticos(out, detail) {
  // The published eastern canopy clears the existing covered arrival lane.
  const size = { width: 39.24, depth: 23.87, height: 12 };
  B(out, 'plaster', 0, size.height, 56.585, size.width, 1.0, size.depth, color.ivory);
  B(out, 'sandstone', 0, 12.84, 56.585, size.width + 0.24, 0.26, size.depth + 0.22, color.pink);
  B(out, 'plaster', 0, 13.1, 56.585, size.width - 0.61, 0.72, size.depth - 0.72, color.ivory);
  for (const x of [-17, 17])
    for (const z of [48.9, 66.68]) {
      B(out, 'plaster', x, 0, z, 1.26, 12.0, 1.3, color.ivory);
      if (detail) B(out, 'sandstone', x, 0, z, 1.68, 0.48, 1.68, color.warm);
    }
  B(out, 'foundation', 0, 0, 48.3, 19.3, 1.13, 3.4, color.pink);
  for (let i = 0; i < 5; i++)
    B(out, 'sandstone', 0, i * 0.188, 52.31 - i * 0.55, 18.9, 0.19, 1.57, color.warm);
  arch(out, 0, 47.18, 1.12, 6.7056, 7.3152, 1, detail === 2 ? 12 : 6, rgb('4e524a'));
  if (detail === 2)
    for (const x of [-3.23, -1.86, 0, 1.86, 3.23])
      B(out, 'sandstone', x, 1.12, 47.21, 0.1, 5.52, 0.12, color.warm);

  B(out, 'plaster', 0, 10.2, -52.46, 26.9, 0.86, 15.1, color.ivory);
  B(out, 'sandstone', 0, 10.99, -52.46, 27.0, 0.26, 15.24, color.pink);
  for (const x of [-11, 11])
    for (const z of [-57.3, -46.8]) B(out, 'plaster', x, 0, z, 1.23, 10.2, 1.23, color.ivory);
  B(out, 'foundation', 0, 0, -48.38, 15.6, 3.72, 5.5, color.pink);
  arch(out, 0, -47.12, 3.72, 5.46, 6.6, -1, detail === 2 ? 9 : 5);
  for (const sign of [-1, 1]) {
    B(out, 'plaster', 100.1 * sign, 8.6, 0, 14.0, 1.17, 15.96, color.ivory);
    B(out, 'sandstone', 100.1 * sign, 9.63, 0, 14.17, 0.33, 16.14, color.pink);
    for (const z of [-6.45, 6.45])
      B(out, 'plaster', 105.7 * sign, -0.2, z, 0.84, 8.8, 0.86, color.ivory);
    B(out, 'foundation', 94.8 * sign, 0, 0, 3.1, 1.1, 13.6, color.pink);
  }
}

function build(out, detail) {
  podium(out, detail);
  principal(out, 1, detail);
  principal(out, -1, detail);
  porticos(out, detail);
}

export function buildSkyline(out) {
  for (const sign of [-1, 1]) {
    B(out, 'plaster', 0, -2.5, 37.1 * sign, 186.25, 36.5, 20.0, color.ivory);
    B(out, 'plaster', 84.25 * sign, -2.5, 0, 17.75, 36.5, 54.3, color.ivory);
    B(out, 'sandstone', 0, -2.5, 46.75 * sign, 186.25, 5.68, 0.72, color.pink);
    B(out, 'plaster', 0, 33.5, 35.1 * sign, 39.2, 19.35, 23.1, color.ivory);
    B(out, 'plaster', 0, 52.85, 35.1 * sign, 21.7, 9.0, 18.6, color.ivory);
    arch(out, 0, 47.27 * sign, 35.6, 11.45, 15.25, sign, 5);
    profile(
      out,
      0,
      35.1 * sign,
      [
        [61.8, 7.5],
        [63.6, 8.23],
        [68.3, 7.32],
        [73.9, 4.2],
        [76.5, 0.85],
        [maximumHeight, 0.36, 'finial', color.gold],
      ],
      9,
    );
    for (const x of [-89.5, 89.5]) {
      B(out, 'plaster', x, 29.0, 43.1 * sign, 10.6, 11.35, 9.0, color.ivory);
      bun(out, x, 43.1 * sign, 40.35, 5.3, 5.25, 6, 1);
    }
  }
  B(out, 'plaster', 0, 12.0, 56.58, 39.24, 1.8, 23.87, color.ivory);
  for (const x of [-17, 17]) B(out, 'plaster', x, 0, 66.55, 1.3, 12.0, 1.3, color.ivory);
}
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
