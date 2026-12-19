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
    Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / (detail ? 2.12 : 3.85)),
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
  const points = detail ? 12 : 5;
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

function museum(out, detail) {
  box(out, 'stone', [-26, 0, -18], [26, 0.25, 20], stone);
  box(out, 'plaster', [-21, 0.22, -14.7], [21, 12.1, 12.8], tan);
  box(out, 'plaster', [-17.4, 11.95, -14.25], [18.4, 17.55, 7.05], lightTan);
  box(out, 'plaster', [-10.6, 17.42, -12.7], [11.7, 20.35, 1.2], tan);
  box(out, 'plaster', [-13.6, 0.21, 12.65], [13.6, 6.58, 15.38], shade);
  box(out, 'stone', [-14.15, 6.53, 12.53], [14.15, 7.14, 15.85], lightTan);
  if (detail) {
    box(out, 'lime', [-21.17, 11.25, -14.89], [21.17, 11.61, 12.91], lightTan);
    box(out, 'lime', [-17.65, 16.75, -14.45], [18.66, 17.08, 7.25], lightTan);
    box(out, 'stone', [-6.57, 5.6, 15.35], [6.57, 6.17, 15.47], tan);
  }
  for (const x of [-8.7, 0, 8.7])
    portal(out, x, 0.43, x === 0 ? 4.25 : 3.1, x === 0 ? 4.82 : 4.03, 15.38, detail);
  for (const x of [-13.8, -9.5, -5, 0, 5, 9.5, 13.8]) {
    portal(out, x, 8.33, 1.36, 2.22, 12.8, detail);
    if (detail && Math.abs(x) < 13) portal(out, x, 13.36, 1.54, 2.61, 7.06, detail);
    if (detail) portal(out, x, 8.09, 1.31, 2.39, 14.7, detail, 2);
  }
  if (detail)
    for (const dir of [1, 3])
      for (const x of [-8.8, -3.7, 1.4, 6.5]) {
        portal(out, x, 7.42, 1.23, 2.54, 21, detail, dir);
        portal(out, x, 13.5, 1.17, 2.18, dir === 1 ? 18.4 : 17.4, detail, dir);
      }
  for (const x of [-17.8, 17.8]) bastion(out, x, 10.6, 5.3, 17.15, detail);
  for (const x of [-18.1, 18.1]) bastion(out, x, -11.7, 4.35, x < 0 ? 19.8 : 20.4, detail);

  if (detail) {
    parapet(out, -20.96, 20.96, -14.66, 12.78, 12.12, detail);
    parapet(out, -17.32, 18.33, -14.23, 7.03, 17.56, detail);
    parapet(out, -10.59, 11.68, -12.63, 1.19, 20.36, detail);
    parapet(out, -13.75, 13.75, 13.0, 15.72, 7.14, detail);
  } else {
    straightCrest(out, [-15.5, 12.76], [15.5, 12.76], 12.1, detail);
    straightCrest(out, [-16.1, 7.05], [16.8, 7.05], 17.54, detail);
    straightCrest(out, [-10.6, 1.2], [11.7, 1.2], 20.35, detail);
    straightCrest(out, [-13.6, 15.7], [13.6, 15.7], 7.1, detail);
  }
  for (let j = 0; j < 3; j++)
    box(out, 'stone', [-12.2, 0.2, 15.25], [12.2, 0.31 + j * 0.11, 17.5 - j * 0.58], stone);
}

export const buildSkyline = outward((out) => museum(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => museum(out, 1));
export const buildMaster = outward((out) => museum(out, 2));
