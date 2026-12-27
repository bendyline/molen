import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  profile,
  quad,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  plaster: { graph: 'plaster_tadelakt', slot: 'wall', roughness: 0.93, metallic: 0 },
  stone: { graph: 'stone_sandstone', slot: 'foundation', roughness: 0.9, metallic: 0 },
  lime: { graph: 'plaster_lime', slot: 'trim', roughness: 0.89, metallic: 0 },
  wood: { graph: 'wood_plain', slot: 'door', roughness: 0.86, metallic: 0 },
};

const tan = [0.74, 0.56, 0.37];
const shade = [0.64, 0.45, 0.3];
const lightTan = [0.79, 0.64, 0.46];
const lime = [0.88, 0.81, 0.66];
const wood = [0.35, 0.25, 0.18];
const deep = [0.25, 0.22, 0.17];
const stone = [0.65, 0.59, 0.49];
const facadeProfile = [
  [-0.5, 0],
  [0.5, 0],
  [0.5, 0.54],
  [0.36, 0.75],
  [0, 1],
  [-0.36, 0.75],
  [-0.5, 0.54],
];

function arch(out, x, bottom, w, h, z, slot, tint, dir = 0) {
  function point(u, v) {
    if (dir === 0) return [x + u * w, bottom + v * h, z];
    if (dir === 1) return [z, bottom + v * h, -(x + u * w)];
    if (dir === 2) return [-(x + u * w), bottom + v * h, -z];
    return [-z, bottom + v * h, x + u * w];
  }
  const coords = facadeProfile.map(([u, v]) => point(u, v));
  const normal = normalFor(...coords.slice(0, 3));
  out.addConvexPolygon(
    slot,
    'palette:#ffffff',
    coords,
    normal,
    ([x, y, z]) => [dir % 2 === 0 ? x : z, y],
    tint,
  );
}

function portal(out, x, bottom, w, h, z, detail, dir = 0) {
  arch(out, x, bottom - 0.09, w + 0.21, h + 0.27, z + 0.023, 'lime', lightTan, dir);
  arch(out, x, bottom, w, h, z + 0.046, 'wood', wood, dir);
  if (detail === 2 && dir === 0) {
    for (const a of [-0.26, 0, 0.26]) {
      const u = x + a * w;
      quad(
        out,
        'wood',
        [
          [u - 0.022, bottom + 0.23, z + 0.065],
          [u + 0.022, bottom + 0.23, z + 0.065],
          [u + 0.022, bottom + 0.59 * h, z + 0.065],
          [u - 0.022, bottom + 0.59 * h, z + 0.065],
        ],
        [0, 0, 1],
        deep,
      );
    }
  }
}

function tooth(out, p, q, y, h, thickness) {
  const [a, b] = p;
  const [c, d] = q;
  const dist = Math.hypot(c - a, d - b);
  const u = ((b - d) / dist) * thickness;
  const v = ((c - a) / dist) * thickness;
  const A = [a, y, b];
  const B = [c, y, d];
  const C = [(a + c) / 2, y + h, (b + d) / 2];
  const shift = ([x, y, z]) => [x + u, y, z + v];
  const at = [A, B, C];
  const back = [shift(C), shift(B), shift(A)];
  for (const points of [at, back]) {
    out.addTriangle(
      'lime',
      'palette:#ffffff',
      points,
      normalFor(...points),
      [
        [0, 0],
        [1, 0],
        [0.5, 1],
      ],
      lime,
    );
  }
  for (const [left, right] of [
    [A, C],
    [C, B],
  ]) {
    const points = [left, right, shift(right), shift(left)];
    quad(out, 'lime', points, normalFor(...points.slice(0, 3)), lime);
  }
}

function straightCrest(out, a, b, y, detail) {
  const count = Math.max(
    2,
    Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / (detail ? 2.32 : 4.89)),
  );
  const point = (t) => a.map((v, k) => v + (b[k] - v) * t);
  for (let i = 0; i < count; i++)
    tooth(out, point((i + 0.16) / count), point((i + 0.83) / count), y, detail ? 0.81 : 0.68, 0.29);
}

function parapet(out, x0, x1, z0, z1, h, detail) {
  box(out, 'plaster', [x0, h - 0.27, z1 - 0.36], [x1, h + 0.58, z1], tan);
  box(out, 'plaster', [x0, h - 0.27, z0], [x1, h + 0.58, z0 + 0.36], tan);
  box(out, 'plaster', [x0, h - 0.27, z0 + 0.34], [x0 + 0.36, h + 0.58, z1 - 0.34], tan);
  box(out, 'plaster', [x1 - 0.36, h - 0.27, z0 + 0.34], [x1, h + 0.58, z1 - 0.34], tan);
  const corners = [
    [x0, z1],
    [x1, z1],
    [x1, z0],
    [x0, z0],
  ];
  for (let i = 0; i < 4; i++)
    straightCrest(out, corners[i], corners[(i + 1) % 4], h + 0.58, detail);
}

function bastion(out, x, z, r, height, detail) {
  const steps = detail === 2 ? 24 : detail === 1 ? 14 : 8;
  profile(
    out,
    [
      [0.26, r, r, 'stone', stone],
      [2.2, r * 0.985, r * 0.985, 'plaster', shade],
      [height - 3.2, r * 0.88, r * 0.88, 'plaster', tan],
      [height - 2.65, r * 0.94, r * 0.94, 'lime', lightTan],
      [height - 0.63, r * 0.95, r * 0.95, 'plaster', tan],
      [height, r * 0.98, r * 0.98, 'lime', lime],
    ],
    steps,
    [x, z],
  );
  const points = detail ? 12 : 4;
  const p = (a) => [x + r * 0.96 * Math.cos(a), z + r * 0.96 * Math.sin(a)];
  for (let i = 0; i < points; i++) {
    const a = ((i + 0.17) * 2 * Math.PI) / points;
    const b = ((i + 0.72) * 2 * Math.PI) / points;
    tooth(out, p(b), p(a), height, detail ? 0.74 : 0.63, 0.22);
  }
  if (detail) {
    for (let i = 0; i < steps; i += 3) {
      const a = ((i + 0.5) * Math.PI * 2) / steps;
      const y = height - 5.13;
      const p = (a, h, d) => [x + d * Math.cos(a), h, z + d * Math.sin(a)];
      const points = [
        p(a + 0.065, y, r * 0.915),
        p(a - 0.065, y, r * 0.915),
        p(a - 0.065, y + 1.18, r * 0.901),
        p(a + 0.065, y + 1.18, r * 0.901),
      ];
      quad(out, 'wood', points, normalFor(...points.slice(0, 3)), deep);
    }
  }
}

// The OSM footprint gives two rounded front projections, two square rear
// projections and a larger corner at the northwest. Heights are estimates.
function museum(out, detail) {
  const wall = (a, b, c, d, h, tint, trim = true) => {
    box(out, 'stone', [a, 0, b], [c, 4.36, d], stone);
    box(out, 'plaster', [a + 0.01, 4.31, b + 0.01], [c - 0.01, h, d - 0.01], tint);
    box(out, 'lime', [a - 0.15, h - 0.58, b - 0.15], [c + 0.15, h + 0.05, d + 0.15], lime);
    if (trim && detail === 2)
      parapet(out, a + 0.04, c - 0.04, b + 0.04, d - 0.04, h + 0.01, detail);
    else straightCrest(out, [a, d], [c, d], h + 0.05, 0);
  };
  wall(-35.13, -33.22, 37.65, 33.37, 15.91, tan);
  box(out, 'plaster', [-29.12, 15.65, -27.21], [30.55, 19.83, 28.73], lightTan);
  box(out, 'lime', [-29.28, 19.23, -27.37], [30.71, 19.92, 28.92], lime);
  box(out, 'plaster', [-21.4, 19.71, -21.83], [23.46, 23.57, 21.56], tan);
  box(out, 'lime', [-21.6, 23.36, -22.03], [23.66, 23.92, 21.76], lime);
  if (detail === 2) {
    parapet(out, -29.12, 30.55, -27.21, 28.73, 19.85, 2);
    parapet(out, -21.4, 23.46, -21.83, 21.56, 23.85, 2);
  } else if (detail) straightCrest(out, [-21, 21.56], [23, 21.56], 23.92, 0);
  wall(-18.31, 32.94, 18.79, 36.71, 13.81, shade, false);
  wall(-5.58, 36.36, 5.66, 37.51, 11.51, tan, false);
  for (const x of [-8.42, 8.39]) bastion(out, x, 35.53, 3.54, 20.14, detail);
  wall(-11.92, -38.65, -6.64, -32.97, 17.13, shade, false);
  wall(4.91, -38.51, 10.4, -32.99, 17.45, shade, false);
  wall(29.65, -37.61, 39.99, -25.34, 19.14, lightTan, false);
  portal(out, 0, 4.42, 6.1, 5.76, 37.51, detail);
  for (let j = 0; j < 3; j++)
    box(out, 'stone', [-4.54, 0.11, 37.44], [4.54, 4.17 + j * 0.115, 39.19 - j * 0.48], stone);
  if (!detail) return;
  for (const x of [-15, -11.9, 12, 15]) portal(out, x, 4.25, 1.68, 4.23, 36.71, detail);
  for (const x of [-31, -26, -21, 22, 27, 32])
    for (const y of [6.82, 11.84]) portal(out, x, y, 1.54, 2.31, 33.37, detail);
  for (const x of [-24, -19, -14, -9, -4, 1, 6, 11, 16, 21, 26]) {
    portal(out, x, 16.68, 1.54, 2.01, 28.73, detail);
    if (detail === 2) {
      if (Math.abs(x) < 19) portal(out, x, 20.74, 1.48, 2.21, 21.56, detail);
      for (const y of [7.51, 11.75]) portal(out, x, y, 1.61, 2.19, 33.22, detail, 2);
    }
  }
  for (const dir of [1, 3])
    for (let x = -27; x <= 27; x += detail === 2 ? 5 : 9) {
      for (const y of detail === 2 ? [6.91, 11.72] : [9.12])
        portal(out, x, y, 1.56, 2.43, dir === 1 ? 37.65 : 35.13, detail, dir);
      if (detail === 2 && Math.abs(x) < 24)
        portal(out, x, 16.71, 1.42, 2.14, dir === 1 ? 30.55 : 29.12, detail, dir);
    }
}
export const buildSkyline = outward((out) => museum(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => museum(out, 1));
export const buildMaster = outward((out) => museum(out, 2));
