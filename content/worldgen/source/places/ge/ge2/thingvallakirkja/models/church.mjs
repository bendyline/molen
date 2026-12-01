import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import { readFileSync } from 'node:fs';
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

const { east, length, width, foundationBottom } = JSON.parse(
  readFileSync(new URL('../church-plan.json', import.meta.url)),
);
const west = -length / 2,
  back = length / 2,
  side = width / 2;
const white = rgb('faf9f4'),
  green = rgb('68947a'),
  dark = rgb('53585a'),
  skirt = rgb('393d3e');
const glass = rgb('2d3940'),
  basalt = rgb('52514b'),
  reddish = rgb('86473b');
const board = (slot, graph, roughness = 0.85, metallic = 0) => ({
  slot,
  graph,
  roughness,
  metallic,
});
export const surfaces = {
  siding: board('wall', 'wood_board_batten'),
  painted: board('trim', 'wood_plain'),
  roof: board('roof', 'metal_standing_seam', 0.68, 0.12),
  stone: board('foundation', 'stone_basalt_raw', 0.94),
  metal: board('trim', 'metal_painted', 0.65, 0.12),
};

const rot = ([x, y, z]) => [east[0] * x - east[1] * z, y, east[1] * x + east[0] * z];
function oriented(out) {
  const rotate = (method) => (slot, ref, points, normal, uv, color) =>
    out[method](slot, ref, points.map(rot), rot(normal), uv, color);
  return {
    addQuad: rotate('addQuad'),
    addTriangle: rotate('addTriangle'),
    addConvexPolygon: rotate('addConvexPolygon'),
  };
}
function face(out, slot, points, tint) {
  const method = points.length === 4 ? 'addQuad' : 'addTriangle';
  out[method](slot, 'palette:#ffffff', points, normalFor(...points), [], tint);
}
function arm(out, toPoint, slot, a, b, size, color) {
  beam(out, slot, toPoint(...a), toPoint(...b), size, size, color);
}

function opening(out, center, base, w, h, toPoint, kind, tier) {
  const radius = w / 2,
    shoulder = base + h - radius,
    arc = tier ? 7 : 4;
  const tint = kind === 'entrance' ? reddish : glass;
  const at = (u, v, step = 0) => toPoint(center + u, v, step);
  const top = Array.from({ length: arc + 1 }, (_, i) => {
    const angle = (Math.PI * i) / arc;
    return [radius * Math.cos(angle), shoulder + radius * Math.sin(angle)];
  });
  const boundary = [[-radius, base], [radius, base], ...top];
  const points = boundary.map((p) => at(...p));
  out.addConvexPolygon(
    'metal',
    'palette:#ffffff',
    points,
    normalFor(...points),
    () => [0, 0],
    tint,
  );
  if (kind === 'entrance') {
    const light = [
      [-0.7 * radius, shoulder - 0.2],
      [0.7 * radius, shoulder - 0.2],
      ...top.slice(1, -1).map(([x, y]) => [x * 0.7, shoulder + (y - shoulder) * 0.7]),
    ].map((p) => at(...p, 0.04));
    out.addConvexPolygon(
      'metal',
      'palette:#ffffff',
      light,
      normalFor(...light),
      () => [0, 0],
      glass,
    );
  }
  if (kind === 'window' && w > 0.8)
    for (const sign of [-1, 1]) {
      const edge = sign * (radius + 0.08),
        outside = sign * (radius + 0.255);
      const leaf = [
        [edge, base],
        [outside, base],
        [outside, shoulder],
        [edge, shoulder],
      ];
      face(
        out,
        'painted',
        (sign > 0 ? leaf : leaf.reverse()).map(([u, v]) => at(u, v, 0.02)),
        green,
      );
    }
  if (!tier) return;
  const border = kind === 'bell' ? green : white;
  for (let i = 0; i < boundary.length; i++)
    arm(
      out,
      (u, v) => at(u, v, 0.035),
      'painted',
      boundary[i],
      boundary[(i + 1) % boundary.length],
      kind === 'bell' ? 0.043 : 0.068,
      border,
    );
  for (const y of [shoulder - 0.09, ...(kind === 'window' ? [base + h * 0.4] : [])])
    arm(
      out,
      (u, v) => at(u, v, 0.055),
      'painted',
      [-radius * 0.93, y],
      [radius * 0.93, y],
      0.043,
      white,
    );
  if (kind !== 'entrance')
    arm(out, (u, v) => at(u, v, 0.062), 'painted', [0, base], [0, base + h - 0.025], 0.043, white);
  if (tier >= 2 && kind === 'bell')
    for (let y = base + 0.09; y < shoulder; y += 0.098)
      arm(
        out,
        (u, v) => at(u, v, 0.051),
        'painted',
        [-radius * 0.85, y],
        [radius * 0.85, y],
        0.036,
        rgb('748c7a'),
      );
  if (tier >= 2 && kind === 'window')
    for (const sign of [-1, 1])
      arm(
        out,
        (u, v) => at(u, v, 0.057),
        'painted',
        [0, shoulder],
        [sign * radius * 0.66, shoulder + radius * 0.7],
        0.028,
        white,
      );
}

function build(target, tier) {
  const out = oriented(target),
    eave = 3.58,
    ridge = 6.31,
    ledge = 0.38;
  box(
    out,
    'stone',
    [west - 0.023, foundationBottom, -side - 0.023],
    [back + 0.023, ledge, side + 0.023],
    basalt,
  );
  box(out, 'siding', [west, ledge, -side], [back, eave, side], white);
  for (const [x, sign] of [
    [west, -1],
    [back, 1],
  ]) {
    const p = [
      [x, eave, -side],
      [x, eave, side],
      [x, ridge - 0.09, 0],
    ];
    face(out, 'siding', sign === -1 ? p : p.reverse(), white);
    for (const z of [-side, side])
      beam(out, 'painted', [x, eave, z], [x, ridge, 0], 0.092, 0.123, green);
  }
  for (const sign of [-1, 1]) {
    const end = sign * (side + 0.16),
      y = eave - 0.1;
    const p = [
      [west - 0.16, y, end],
      [back + 0.16, y, end],
      [back + 0.16, ridge, 0],
      [west - 0.16, ridge, 0],
    ];
    face(out, 'roof', sign > 0 ? p : p.reverse(), dark);
    beam(
      out,
      'painted',
      [west - 0.19, y - 0.028, end],
      [back + 0.19, y - 0.028, end],
      0.12,
      0.093,
      green,
    );
    for (const x of [west, back])
      box(
        out,
        'painted',
        [x - 0.06, ledge, sign * side - 0.071],
        [x + 0.06, eave, sign * side + 0.071],
        white,
      );
    for (const x of [-2.61, 0.02, 2.59])
      opening(
        out,
        sign * x,
        1.16,
        0.88,
        1.63,
        (u, v, s) => [sign * u, v, sign * (side + 0.024 + s)],
        'window',
        tier,
      );
  }
  const front = (u, v, s) => [west - 0.026 - s, v, u];
  opening(out, 0, 0.49, 1.03, 2.32, front, 'entrance', tier);
  opening(out, 0, 4.05, 0.57, 1.06, front, 'window', tier);
  const backView = (u, v, s) => [back + 0.026 + s, v, -u];
  opening(out, 0, 1.48, 0.86, 1.6, backView, 'window', tier);
  for (let i = 0; i < 3; i++)
    box(
      out,
      'stone',
      [west - 0.25 * (3 - i), i === 0 ? foundationBottom : 0.15 + (i - 1) * 0.115, -1.14],
      [west + 0.01, 0.15 + i * 0.115, 1.14],
      basalt,
    );
  const towerX = west + 1.13,
    half = 1.035,
    belfry = 7.32,
    lintel = 8.22;
  box(
    out,
    'roof',
    [towerX - half - 0.09, 4.94, -half - 0.09],
    [towerX + half + 0.09, 6.38, half + 0.09],
    skirt,
  );
  box(out, 'siding', [towerX - half, 6.38, -half], [towerX + half, lintel, half], white);
  for (const sign of [-1, 1]) {
    opening(
      out,
      sign * towerX,
      belfry - 0.51,
      0.67,
      1.17,
      (u, v, s) => [sign * u, v, sign * (half + 0.014 + s)],
      'bell',
      tier,
    );
    opening(
      out,
      0,
      belfry - 0.51,
      0.67,
      1.17,
      (u, v, s) => [towerX + sign * (half + 0.016 + s), v, -sign * u],
      'bell',
      tier,
    );
    for (const z of [-half, half])
      box(
        out,
        'painted',
        [towerX + sign * half - 0.059, 6.39, z - 0.059],
        [towerX + sign * half + 0.059, lintel, z + 0.059],
        green,
      );
  }
  const apron = 1.21,
    top = [towerX, 10.43, 0];
  const edge = [
    [towerX - apron, lintel, -apron],
    [towerX - apron, lintel, apron],
    [towerX + apron, lintel, apron],
    [towerX + apron, lintel, -apron],
  ];
  const lift = edge.map(([x, , z]) => [towerX + (x - towerX) * 0.72, lintel + 0.66, z * 0.72]);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    face(out, 'roof', [edge[i], edge[j], lift[j], lift[i]], dark);
    face(out, 'roof', [lift[i], lift[j], top], dark);
    beam(out, 'painted', edge[i], edge[j], 0.09, 0.095, green);
    if (tier >= 2) beam(out, 'painted', edge[i], lift[i], 0.036, 0.036, white);
    if (tier === 3)
      for (let step = 1; step <= 8; step++) {
        const point = edge[i].map((v, axis) => v + ((edge[j][axis] - v) * step) / 9);
        const [x, y, z] = point;
        box(
          out,
          'painted',
          [x - 0.031, y - 0.118, z - 0.031],
          [x + 0.031, y - 0.035, z + 0.031],
          white,
        );
      }
  }
  tube(out, 'metal', top, [towerX, 10.91, 0], 0.035, basalt, 5);
  if (tier) {
    beam(out, 'metal', [towerX - 0.21, 10.73, 0], [towerX + 0.27, 10.73, 0], 0.033, 0.03, basalt);
    face(
      out,
      'metal',
      [
        [towerX + 0.24, 10.65, 0.011],
        [towerX + 0.24, 10.81, 0.011],
        [towerX + 0.045, 10.735, 0.011],
      ],
      basalt,
    );
  }
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
