import {
  beam,
  normalFor,
  sphere,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { quad, tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import controls from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  boulder: { slot: 'foundation', graph: 'stone_granite', roughness: 0.94 },
  plinth: { slot: 'foundation', graph: 'stone_drywall', roughness: 0.97 },
  log: { slot: 'wall', graph: 'wood_weatherboard', roughness: 0.93 },
  trim: { slot: 'trim', graph: 'wood_plain', roughness: 0.91 },
  roof: { slot: 'roof', graph: 'wood_vertical', roughness: 0.92 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.88 },
};

const wood = rgb('6c5540');
const ends = rgb('503e30');
const boards = rgb('968878');
const edge = rgb('8a7960');
const cut = rgb('a28d70');
const rubble = rgb('827b6c');
const iron = rgb('453f36');
const stones = ['81796c', '948570', 'a2947b', '6b655c', 'b29c76', '868681'].map(rgb);
const dist = (a, b) => Math.hypot(b[0] - a[0], b[2] - a[2]);
const normal = (a, b) => [(b[2] - a[2]) / dist(a, b), (a[0] - b[0]) / dist(a, b)];
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const material = 'palette:#ffffff';
const runs = controls.wallRuns;
const getCorner = (i) => runs[(i + runs.length) % runs.length][0];
let perimeter = 0;
const track = runs.map((points, i) => {
  const a = points[0],
    b = points.at(-1);
  const length = dist(a, b);
  const outward = normal(a, b);
  const corner = (other) => {
    const dx = (outward[0] + other[0]) / 2,
      dz = (outward[1] + other[1]) / 2;
    const projection = dx * outward[0] + dz * outward[1];
    return [dx / projection, dz / projection];
  };
  const start = perimeter;
  perimeter += length;
  return {
    points,
    start,
    length,
    outward,
    startMiter: corner(normal(getCorner(i - 1), a)),
    endMiter: corner(normal(b, getCorner(i + 2))),
    tangent: [(b[0] - a[0]) / length, (b[2] - a[2]) / length],
  };
});

const gates = controls.gateControls.map((gate) => {
  const run = track[gate.segment];
  return {
    ...gate,
    wallWidth: gate.kind === 'west' ? 8.96 : gate.width,
    distance: run.start + run.length * gate.fraction,
    run,
  };
});

function station(run, meters) {
  const fraction = meters / run.length;
  const pos = fraction * (run.points.length - 1);
  const index = Math.min(run.points.length - 2, Math.floor(pos));
  const center = mix(run.points[index], run.points[index + 1], pos - index);
  const offset =
    meters < 1e-7 ? run.startMiter : meters > run.length - 1e-7 ? run.endMiter : run.outward;
  return { center, offset };
}

function offsetPoint({ center: [x, y, z], offset: [nx, nz] }, across, height) {
  return [x + nx * across, y + height, z + nz * across];
}

function face(out, surface, points, color) {
  const n = normalFor(points[0], points[1], points[2]);
  if (points.length === 4) quad(out, surface, points, n, color);
  else out.addConvexPolygon(surface, material, points, n, (p) => [p[0], p[2]], color);
}

function part(out, surface, start, end, profile, color, caps = []) {
  const a = profile.map(([u, y]) => offsetPoint(start, u, y));
  const b = profile.map(([u, y]) => offsetPoint(end, u, y));
  for (let i = 0; i < profile.length; i++) {
    const next = (i + 1) % profile.length;
    face(out, surface, [a[i], b[i], b[next], a[next]], color);
  }
  if (caps[0]) face(out, surface, a, color);
  if (caps[1]) face(out, surface, b.reverse(), color);
}

const stoneProfile = [
  [-0.72, -1.25],
  [-0.68, 0.22],
  [-0.51, 0.69],
  [0.51, 0.69],
  [0.67, 0.22],
  [0.73, -1.25],
];
const logProfile = [
  [-0.36, 0.64],
  [-0.36, 1.47],
  [0.36, 1.47],
  [0.36, 0.64],
];
const roofProfile = [
  [-0.68, 1.36],
  [-0.68, 1.48],
  [0, 1.84],
  [0.68, 1.48],
  [0.68, 1.36],
];
const fasciaProfile = [
  [-0.06, 1.8],
  [-0.06, 1.88],
  [0.06, 1.88],
  [0.06, 1.8],
];

function perimeterWall(out, lod) {
  for (const [index, run] of track.entries()) {
    const { start, length } = run;
    const openings = gates.filter(
      (gate) =>
        gate.distance + gate.wallWidth / 2 > start &&
        gate.distance - gate.wallWidth / 2 < start + length,
    );
    const interval = length / (run.points.length - 1);
    const stride = [run.points.length, 2, 1, 1][lod];
    const cuts = [0, length];
    for (let i = stride; i < run.points.length - 1; i += stride) cuts.push(i * interval);
    for (const gate of openings) {
      for (const end of [gate.distance - gate.wallWidth / 2, gate.distance + gate.wallWidth / 2]) {
        if (end > start && end < start + length) cuts.push(end - start);
      }
    }
    cuts.sort((a, b) => a - b);
    const intersects = (m) =>
      openings.some((g) => Math.abs(start + m - g.distance) < g.wallWidth / 2 - 1e-7);
    for (let i = 1; i < cuts.length; i++) {
      const from = cuts[i - 1],
        to = cuts[i];
      if (to - from < 1e-7 || intersects((from + to) / 2)) continue;
      const a = station(run, from),
        b = station(run, to);
      const caps = [intersects(from + -1e-5), intersects(to + 1e-5)];
      part(
        out,
        'plinth',
        a,
        b,
        lod
          ? stoneProfile
          : [
              [-0.69, -1.25],
              [-0.51, 0.7],
              [0.51, 0.7],
              [0.69, -1.25],
            ],
        rubble,
        caps,
      );
      part(out, 'log', a, b, logProfile, wood, caps);
      part(out, 'roof', a, b, roofProfile, boards, caps);
      if (lod) part(out, 'trim', a, b, fasciaProfile, edge, caps);
      if (lod < 2) continue;
      for (const [side, height] of [
        [-0.34, 0.78],
        [-0.34, 1.01],
        [-0.34, 1.24],
        [0.34, 0.89],
        [0.34, 1.12],
      ]) {
        tube(
          out,
          'log',
          offsetPoint(a, side, height),
          offsetPoint(b, side, height),
          0.085,
          wood,
          5,
        );
      }
    }
    if (!lod) continue;
    for (let s = Math.min(2.1, length / 2); s < length - 1.05; s += 3.9) {
      if (openings.some((g) => Math.abs(start + s - g.distance) < g.wallWidth / 2 + 1.3)) continue;
      const a = station(run, s - 0.65),
        b = station(run, s + 0.65);
      part(
        out,
        'log',
        a,
        b,
        [
          [0.25, 0.15],
          [0.33, 1.41],
          [1.06, 0.88],
          [1.08, 0.14],
        ],
        wood,
        [true, true],
      );
      if (lod >= 2)
        beam(out, 'trim', offsetPoint(a, 0.38, 1.43), offsetPoint(a, 0.99, 0.87), 0.2, 0.13, edge);
    }
    if (lod < 2) continue;
    const rows =
      lod >= 3
        ? [
            [0.15, -0.63, 0.83],
            [0.47, -0.55, 0.72],
            [0.27, 0.58, 1.15],
          ]
        : [
            [0.26, -0.61, 1.44],
            [0.23, 0.57, 2.3],
          ];
    for (const [row, [height, side, spacing]] of rows.entries()) {
      for (let k = 0, s = spacing * (0.55 + 0.21 * row); s < length - 0.24; s += spacing, k++) {
        if (openings.some((g) => Math.abs(start + s - g.distance) < g.wallWidth / 2 + 0.38))
          continue;
        const variant = (index * 7 + k * 19 + row * 13) % 37;
        const a = station(run, s);
        const c = offsetPoint(
          a,
          side + 0.032 * (variant % 3),
          height + 0.055 * (variant % 5) - 0.09,
        );
        const width = 0.26 + 0.026 * (variant % 9),
          depth = 0.16 + 0.027 * (variant % 7);
        const axis = run.tangent;
        const rx = Math.abs(axis[0]) * width + Math.abs(axis[1]) * depth;
        const rz = Math.abs(axis[1]) * width + Math.abs(axis[0]) * depth;
        sphere(
          out,
          'boulder',
          c,
          [rx, 0.16 + 0.027 * (variant % 7), rz],
          stones[variant % stones.length],
          lod >= 3 ? 7 : 5,
          lod >= 3 ? 3 : 2,
        );
      }
    }
    if (lod < 3) continue;
    for (let s = 0.31; s < length - 0.14; s += 0.41) {
      if (intersects(s)) continue;
      const a = station(run, s);
      for (const side of [-1, 1]) {
        const c = offsetPoint(a, 0, 1.846),
          d = offsetPoint(a, 0.674 * side, 1.486);
        const offset = run.tangent.map((v) => v * 0.012);
        const e = [d[0] + offset[0], d[1], d[2] + offset[1]];
        const f = [c[0] + offset[0], c[1], c[2] + offset[1]];
        face(out, 'roof', side > 0 ? [c, d, e, f] : [c, f, e, d], edge);
      }
    }
  }
}

function gate(out, g, lod) {
  const r = g.run;
  const at = station(r, r.length * g.fraction);
  const [tx, tz] = r.tangent;
  const [sx, sz] = r.outward;
  const [x, y, z] = at.center;
  const p = (u, v, h) => [x + u * tx + v * sx, y + h, z + u * tz + v * sz];
  const timber = (a, b, w, d, c = wood) => beam(out, 'trim', p(...a), p(...b), w, d, c);
  const gable = (v0, v1, profile) => {
    const a = p(0, v0, 0),
      b = p(0, v1, 0);
    const start = { center: a, offset: r.tangent };
    const end = { center: b, offset: r.tangent };
    part(out, 'roof', end, start, profile, boards, [true, true]);
  };
  const main = g.kind === 'west';
  const north = g.kind === 'north';
  const half = g.width / 2;
  const eaves = main ? 3.08 : 1.99;
  const roofRise = main ? 0.91 : 0.59;
  const depth = main ? 1.24 : 0.75;
  const width = half + (main ? 0.47 : 0.34);
  for (const side of [-1, 1]) {
    const u = side * (half + 0.045);
    for (const v of lod ? [-0.32, 0.32] : [0]) {
      timber([u, v, -0.42], [u, v, eaves + 0.013], 0.21, 0.23, ends);
      if (lod >= 2)
        timber([u, v * 1.3, eaves - 0.62], [u * 0.7, v * 1.3, eaves - 0.06], 0.1, 0.12, edge);
    }
  }
  for (const v of [-0.38, 0.38])
    timber([-half - 0.17, v, eaves - 0.16], [half + 0.17, v, eaves - 0.16], 0.23, 0.22);
  timber([-half - 0.08, 0, -0.039], [half + 0.08, 0, -0.039], 1.12, 0.13, cut);
  if (north) {
    const newY = eaves + roofRise * 1.3;
    const top = p(0, 0, newY);
    const corners = [
      [-width, -depth],
      [width, -depth],
      [width, depth],
      [-width, depth],
    ].map(([u, v]) => p(u, v, eaves));
    for (let i = 0; i < 4; i++) face(out, 'roof', [corners[i], corners[(i + 1) % 4], top], boards);
    timber([0, 0, newY - 0.06], [0, 0, newY + 0.48], 0.06, 0.06, edge);
    timber([-0.16, 0, newY + 0.31], [0.16, 0, newY + 0.31], 0.047, 0.052, edge);
  } else {
    gable(-depth, depth, [
      [-width, eaves - 0.07],
      [-width, eaves],
      [0, eaves + roofRise],
      [width, eaves],
      [width, eaves - 0.07],
    ]);
    for (const v of [-depth - 0.013, depth + 0.013]) {
      timber([-width, v, eaves - 0.03], [0, v, eaves + roofRise], 0.115, 0.08, edge);
      timber([0, v, eaves + roofRise], [width, v, eaves - 0.03], 0.115, 0.08, edge);
    }
    timber(
      [0, -depth - 0.18, eaves + roofRise],
      [0, depth + 0.18, eaves + roofRise],
      0.12,
      0.13,
      edge,
    );
  }
  if (!main) {
    if (lod) {
      for (let i = 0; i < 5; i++) {
        const u = (i - 2) * (g.width / 6);
        timber([u, 0.18, 0.08], [u, 0.18, eaves - 0.22], 0.065, 0.074, edge);
        if (lod >= 2)
          for (let j = 0; j < 5; j++) {
            const h = 0.36 + j * 0.33;
            timber([u, 0.18, h - 0.08], [u, 0.18, h + 0.08], 0.116, 0.055, cut);
          }
      }
      for (const h of [0.12, 0.45, 0.82, 1.19, 1.56, eaves - 0.14]) {
        timber([-half, 0.18, h], [half, 0.18, h], 0.084, 0.065, edge);
      }
    }
    return;
  }
  for (const side of [-1, 1]) {
    const u = side * (half + 1.65);
    const a = { center: p(u - 1.47, 0, 0.01), offset: r.outward };
    const b = { center: p(u + 1.47, 0, 0.01), offset: r.outward };
    part(
      out,
      'plinth',
      a,
      b,
      [
        [-0.98, -0.44],
        [-0.98, 0.3],
        [1.52, 0.3],
        [1.52, -0.44],
      ],
      rubble,
      [true, true],
    );
    part(
      out,
      'log',
      a,
      b,
      [
        [-0.95, 0.3],
        [-0.95, 2.18],
        [1.49, 2.18],
        [1.49, 0.3],
      ],
      wood,
      [true, true],
    );
    part(
      out,
      'roof',
      a,
      b,
      [
        [-1.21, 2.07],
        [-1.21, 2.22],
        [0.23, 2.83],
        [1.72, 2.24],
        [1.72, 2.07],
      ],
      boards,
      [true, true],
    );
    timber([u - 1.62, -1.07, 0.18], [u + 1.62, -1.07, 0.18], 0.39, 0.15, cut);
    if (lod) {
      const window = u - 0.19 * side;
      timber([window, -0.977, 0.74], [window, -0.977, 1.83], 1.02, 0.094, ends);
      timber([window - 0.6, -1.0, 0.65], [window + 0.6, -1.0, 0.65], 0.2, 0.21, cut);
      timber([window - 0.62, -1.06, 1.89], [window + 0.62, -1.06, 1.89], 0.15, 0.14, edge);
      for (const t of [-0.56, 0.56])
        timber([window + t, -1.06, 0.68], [window + t, -1.06, 1.88], 0.115, 0.117, edge);
      for (const v of [-0.78, 0.78])
        timber([side * (half - 0.1), v, 0.05], [side * (half - 0.1), v, 2.27], 0.15, 0.19, cut);
      if (lod >= 2) {
        for (let j = 0; j < 7; j++) {
          tube(
            out,
            'log',
            p(u - 1.51, -0.95, 0.44 + j * 0.245),
            p(u + 1.51, -0.95, 0.44 + j * 0.245),
            0.075,
            wood,
            6,
          );
          timber(
            [side * (half - 0.18), 0.44, 0.33 + j * 0.275],
            [side * (half - 0.18), 0.44, 0.51 + j * 0.275],
            0.105,
            0.07,
            edge,
          );
        }
        for (const v of [0.72, 1.18])
          beam(
            out,
            'iron',
            p(side * (half - 0.181), v, 1.02),
            p(side * (half - 0.181), v, 1.33),
            0.046,
            0.041,
            iron,
          );
      }
    }
  }
}

function build(out, tier) {
  perimeterWall(out, tier);
  for (const entry of gates) gate(out, entry, tier);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
