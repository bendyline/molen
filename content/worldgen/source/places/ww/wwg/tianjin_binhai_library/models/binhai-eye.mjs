/** The park-side reading room, smaller concourse eye, shelf terraces and circular skylight. */
import {
  beamPath,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  profile,
  quad,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { entranceBay, halfX, halfZ } from './geometry-controls.mjs';

export const surfaces = {
  foundation: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.88, metallic: 0 },
  louver: { graph: 'metal_painted', slot: 'trim', roughness: 0.56, metallic: 0.24 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.85, metallic: 0 },
  shelf: { localRef: 'palette:#fffaff', slot: 'wall', roughness: 0.82, metallic: 0 },
  glass: {
    localRef: 'palette:#ffffff',
    slot: 'window',
    roughness: 0.29,
    metallic: 0.065,
    alphaMode: 'BLEND',
    baseColorFactor: [0.78, 0.87, 1, 0.26],
  },
  canopyGlass: {
    localRef: 'palette:#d6e8ff',
    slot: 'window',
    roughness: 0.35,
    metallic: 0.07,
    alphaMode: 'BLEND',
    baseColorFactor: [0.67, 0.81, 0.91, 0.29],
    doubleSided: true,
  },
};

const tau = 2 * Math.PI;
const stone = [0.43, 0.45, 0.45];
const dark = [0.058, 0.08, 0.103];
const metal = [0.135, 0.162, 0.202];
const frames = [0.045, 0.066, 0.091];
const membrane = [0.25, 0.29, 0.32];
const roofCourt = [0.31, 0.33, 0.32];
const skylight = [0.15, 0.22, 0.23];
const bronze = [0.29, 0.216, 0.14];
const glass = [0.21, 0.34, 0.47];
const white = [0.95, 0.935, 0.894];
const ivory = [0.83, 0.807, 0.76];
const shelving = [0.4, 0.39, 0.35];
const roofY = 26.28;
// Generic rule: the auditorium sphere and skylight sit on the library centre.
const sphereX = 0;
const ref = 'palette:#ffffff';

const east = {
  x: 4.25,
  edge: [
    [0, 7.9],
    [1.8, 13.5],
    [4.1, 21.7],
    [7.2, 26.4],
    [9.2, 26],
    [12.2, 21.6],
    [15.35, 14.4],
    [17.05, 5.4],
    [17.62, 0],
  ],
};
const west = {
  x: 6.7,
  edge: [
    [0, 5.7],
    [1.6, 10.35],
    [3.7, 16.65],
    [6.0, 18.4],
    [8.2, 17.5],
    [10.45, 13.6],
    [12.8, 6.8],
    [13.65, 0],
  ],
};
const scaled = (color, factor) => color.map((value) => value * factor);

function panel(out, slot, points, color) {
  const n = normalFor(...points.slice(0, 3));
  if (points.length === 3) {
    out.addTriangle(
      slot,
      ref,
      points,
      n,
      [
        [0, 0],
        [1, 0],
        [1, 1],
      ],
      color,
    );
  } else {
    quad(out, slot, points, n, color);
  }
}

function eyeWidth(y, { edge }) {
  for (let i = 1; i < edge.length; i++) {
    const [h, w] = edge[i - 1];
    const [j, v] = edge[i];
    if (y <= j) return w + (v - w) * Math.max(0, (y - h) / (j - h));
  }
  return 0;
}

function facade(out, tier, side) {
  const model = side > 0 ? east : west;
  const z = side * (halfZ - 0.32);
  const rows = [8, 24, 55][tier];
  const tip = side * halfZ;
  const half = halfX - 0.06;
  const draw = (slot, points, color) =>
    panel(out, slot, side > 0 ? points : [...points].reverse(), color);
  const patch = (slot, x0, x1, y0, y1, color, depth = 0) => {
    const p = z + side * depth;
    draw(
      slot,
      [
        [x0, y0, p],
        [x1, y0, p],
        [x1, y1, p],
        [x0, y1, p],
      ],
      color,
    );
  };
  const outside = (a, b, y0, y1) => {
    const p0 = [
      [-half, y0, z],
      [model.x - a, y0, z],
      [model.x - b, y1, z],
      [-half, y1, z],
    ];
    const p1 = [
      [model.x + a, y0, z],
      [half, y0, z],
      [half, y1, z],
      [model.x + b, y1, z],
    ];
    draw('louver', p0, dark);
    draw('louver', p1, dark);
  };
  const boundaries = [
    ...new Set([
      0.04,
      ...Array.from({ length: rows - 1 }, (_, i) => (roofY * (i + 1)) / rows),
      model.edge.at(-1)[0],
      roofY,
    ]),
  ].sort((a, b) => a - b);
  for (let i = 1; i < boundaries.length; i++) {
    const a = boundaries[i - 1];
    const b = boundaries[i];
    const w0 = eyeWidth(a, model);
    const w1 = eyeWidth(b, model);
    outside(w0, w1, a, b);
    if (w0 > 0 && w1 > 0) {
      draw(
        'glass',
        [
          [model.x - w0, a, z],
          [model.x + w0, a, z],
          [model.x + w1, b, z],
          [model.x - w1, b, z],
        ],
        glass,
      );
    } else if (w0 > 0 || w1 > 0) {
      draw(
        'glass',
        w0 > 0
          ? [
              [model.x - w0, a, z],
              [model.x + w0, a, z],
              [model.x, b, z],
            ]
          : [
              [model.x, a, z],
              [model.x + w1, b, z],
              [model.x - w1, b, z],
            ],
        glass,
      );
    }
  }
  const thick = [0.24, 0.17, 0.145][tier];
  for (let i = 1; i < rows; i++) {
    const y = (roofY * i) / rows;
    const extent = eyeWidth(y, model);
    const x0 = model.x - extent;
    const x1 = model.x + extent;
    const z0 = Math.min(z, tip),
      z1 = Math.max(z, tip);
    const hue = scaled(metal, i % 6 === 0 ? 1.1 : 0.94);
    if (extent < 0.02) box(out, 'louver', [-half, y, z0], [half, y + thick, z1], hue);
    else {
      box(out, 'louver', [-half, y, z0], [x0, y + thick, z1], hue);
      box(out, 'louver', [x1, y, z0], [half, y + thick, z1], hue);
    }
  }
  if (tier === 0) return;
  const spacing = tier === 2 ? 2.35 : 4.7;
  const top = model.edge.at(-1)[0];
  for (
    let u = -Math.floor(model.edge[3][1] / spacing);
    u <= Math.floor(model.edge[3][1] / spacing);
    u++
  ) {
    let from = 0.08,
      to = top;
    const width = Math.abs(u * spacing);
    while (from < top && eyeWidth(from, model) < width) from += 0.2;
    while (to > from && eyeWidth(to, model) < width) to -= 0.2;
    if (to - from < 0.25) continue;
    const x = model.x + u * spacing;
    patch('louver', x - 0.055, x + 0.055, from, to, frames, 0.07);
  }
  for (let y = 3.3; y < top; y += tier === 2 ? 2.9 : 5.8) {
    const w = eyeWidth(y, model);
    patch('louver', model.x - w, model.x + w, y - 0.052, y + 0.052, frames, 0.079);
  }
  entry(out, model.x, z, side, tier);
}

function entry(out, x, z, side, tier) {
  const depth = side > 0 ? 1.2 : 0.47;
  const a = Math.min(z, z + side * depth),
    b = Math.max(z, z + side * depth);
  const half = side > 0 ? 3.85 : 3.37;
  box(out, 'louver', [x - half, 3.15, a], [x + half, 3.38, b], frames);
  box(out, 'foundation', [x - half, 0.018, a], [x + half, 0.138, b], stone);
  for (const fraction of [-1, -0.5, 0, 0.5, 1]) {
    const post = x + fraction * half;
    const pane = z + side * (depth - 0.08);
    box(out, 'louver', [post - 0.09, 0.08, pane - 0.07], [post + 0.09, 3.17, pane + 0.07], frames);
    if (tier === 2 && fraction > -1) {
      const p0 = [post - half * 0.5 + 0.1, 0.12, pane];
      const p1 = [post - 0.1, 0.12, pane];
      const p2 = [post - 0.1, 3.13, pane];
      const p3 = [post - half * 0.5 + 0.1, 3.13, pane];
      panel(out, 'glass', side > 0 ? [p0, p1, p2, p3] : [p3, p2, p1, p0], glass);
    }
  }
}

function sideWalls(out, tier) {
  const rows = [4, 18, 54][tier];
  for (const side of [-1, 1]) {
    const face = side * (halfX - 0.3);
    const [a, b] = [Math.min(face, side * halfX), Math.max(face, side * halfX)];
    box(
      out,
      'louver',
      [face - 0.045, 0.04, -halfZ + 0.3],
      [face + 0.045, roofY, halfZ - 0.3],
      dark,
    );
    for (let row = 1; row < rows; row++) {
      const y = (roofY * row) / rows;
      box(
        out,
        'louver',
        [a, y, -halfZ + 0.18],
        [b, y + 0.15, halfZ - 0.18],
        scaled(metal, row % 7 === 0 ? 1.05 : 0.93),
      );
    }
  }
}

function roof(out, tier) {
  const glassInset = 9.8;
  const sides = [12, 20, 40][tier];
  const point = (angle, y, r) => [sphereX + r * Math.cos(angle), y, r * Math.sin(angle)];
  // Generic rule: two 11 m roof courts centred two-thirds of the half-length either side.
  const courts = [
    [-42.57, -31.57],
    [31.57, 42.57],
  ];
  const boundaries = [
    -halfX + 0.08,
    courts[0][0],
    courts[0][1],
    courts[1][0],
    courts[1][1],
    halfX - 0.08,
  ];
  const cap = roofY - 0.09;
  const outer = halfZ - 0.05;
  for (let i = 1; i < boundaries.length; i++) {
    const a = boundaries[i - 1];
    const b = boundaries[i];
    const top = [2, 4].includes(i) ? roofY - 0.87 : cap;
    if (i === 3) continue;
    box(out, 'roof', [a, cap - 0.31, -outer], [b, cap, -10.2], membrane);
    box(out, 'roof', [a, cap - 0.31, 2.1], [b, cap, outer], membrane);
    box(out, 'roof', [a, top - 0.34, -10.2], [b, top, 2.1], i % 2 === 0 ? roofCourt : membrane);
    if (i % 2 === 0 && tier > 0) {
      box(out, 'roof', [a, top, -10.2], [a + 0.17, cap + 0.04, 2.1], membrane);
      box(out, 'roof', [b - 0.17, top, -10.2], [b, cap + 0.04, 2.1], membrane);
    }
  }
  const north = courts[1][0],
    south = courts[0][1];
  const cornerAngles = [south, north].flatMap((x) =>
    [-outer, outer].map((z) => (Math.atan2(z, x - sphereX) + tau) % tau),
  );
  const angles = [
    ...Array.from({ length: sides + 1 }, (_, i) => (i * tau) / sides),
    ...cornerAngles,
  ].sort((a, b) => a - b);
  for (let i = 1; i < angles.length; i++) {
    const a = angles[i - 1],
      b = angles[i];
    const ap = point(a, cap, glassInset);
    const bp = point(b, cap, glassInset);
    const reach = (angle) => {
      const co = Math.cos(angle),
        si = Math.sin(angle);
      const x = (co > 0 ? north - sphereX : sphereX - south) / Math.max(Math.abs(co), 1e-8);
      const z = outer / Math.max(Math.abs(si), 1e-8);
      return point(angle, cap, Math.min(x, z));
    };
    const at = point(a, 28.88 + 0.57 * Math.cos(a), glassInset);
    const bt = point(b, 28.88 + 0.57 * Math.cos(b), glassInset);
    panel(out, 'roof', [ap, bp, reach(b), reach(a)], membrane);
    panel(out, 'louver', [ap, at, bt, bp], metal);
    panel(out, 'roof', [[sphereX, 28.88, 0], bt, at], skylight);
  }
  for (const z of [-halfZ + 0.19, halfZ - 0.19]) {
    box(out, 'louver', [-halfX, roofY - 0.25, z - 0.19], [halfX, roofY + 0.12, z + 0.19], metal);
  }
}

function shelves(out, tier) {
  const levels = [3, 9, 30][tier];
  const segments = [5, 10, 17][tier];
  for (const side of [-1, 1]) {
    for (let level = 0; level < levels; level++) {
      const t = level / levels;
      const y = 0.88 + 23.9 * t;
      const point = (u, edge) => {
        const drift = 6.8 * Math.sin(Math.PI * u) * Math.sin(Math.PI * (t + 0.13));
        return [
          sphereX + side * (11.9 + 18.6 * t + drift + edge),
          y,
          2 * (halfZ - 1.15) * (u - 0.5),
        ];
      };
      for (let i = 0; i < segments; i++) {
        const a = i / segments,
          b = (i + 1) / segments;
        const p = point(a, 0),
          q = point(b, 0);
        const top = [p, point(a, 3.6), point(b, 3.6), q];
        const cell = [p, q, [q[0], y - 0.47, q[2]], [p[0], y - 0.47, p[2]]];
        panel(out, 'shelf', side > 0 ? top.reverse() : top, white);
        panel(out, 'shelf', side > 0 ? cell.reverse() : cell, level % 4 === 0 ? ivory : white);
        if (tier === 2) {
          const r = point(a, -0.015),
            s = point(b, -0.015);
          const band = [
            [r[0], y - 0.31, r[2]],
            [s[0], y - 0.31, s[2]],
            [s[0], y - 0.42, s[2]],
            [r[0], y - 0.42, r[2]],
          ];
          panel(
            out,
            'shelf',
            side > 0 ? band.reverse() : band,
            scaled(shelving, 0.83 + 0.07 * ((i + 3 * level) % 5)),
          );
        }
      }
    }
  }
  const sides = [10, 20, 42][tier],
    sections = [5, 12, 26][tier];
  const rings = Array.from({ length: sections + 1 }, (_, i) => {
    const theta = (Math.PI * i) / sections;
    const r = Math.max(0.028, 10.5 * Math.sin(theta));
    return [10.55 - 10.5 * Math.cos(theta), r, r, 'shelf', white];
  });
  profile(out, rings, sides, [sphereX, 0]);
  if (tier === 0) return;
  const overhead = [15, 26][tier - 1];
  const contours = [8, 15][tier - 1];
  const cloud = (a, t) => [
    sphereX + (9.6 + 26.4 * t) * Math.cos(a),
    26.3 - 5.0 * Math.pow(t, 1.3),
    (9.6 + 16.4 * t) * Math.sin(a),
  ];
  for (let row = 1; row <= contours; row++) {
    const a = (row - 1) / contours,
      b = row / contours;
    for (let i = 0; i < overhead; i++) {
      const u = (i * tau) / overhead,
        v = ((i + 1) * tau) / overhead;
      const p = cloud(u, b),
        q = cloud(v, b);
      panel(out, 'shelf', [cloud(u, a), p, q, cloud(v, a)], row % 3 === 0 ? white : ivory);
      if (tier === 2)
        panel(out, 'shelf', [p, [p[0], p[1] - 0.26, p[2]], [q[0], q[1] - 0.26, q[2]], q], white);
    }
  }
}

function canopy(out, tier) {
  const { minX, maxX, minZ, maxZ } = entranceBay;
  const roof = 29.88;
  // One umbrella column at the centre of each 30 m cell.
  const centers = [-15, 15];
  const columnsZ = -42.8;
  if (tier === 0) {
    panel(
      out,
      'roof',
      [
        [minX, roof, minZ],
        [minX, roof, maxZ],
        [maxX, roof, maxZ],
        [maxX, roof, minZ],
      ],
      bronze,
    );
    return;
  }
  const roofSegments = tier === 1 ? 6 : 12;
  const roofColor = [0.41, 0.52, 0.58];
  for (let i = 0; i < roofSegments; i++) {
    const x = minX + ((maxX - minX) * i) / roofSegments;
    const far = minX + ((maxX - minX) * (i + 1)) / roofSegments;
    panel(
      out,
      'canopyGlass',
      [
        [x, roof, minZ],
        [x, roof, maxZ],
        [far, roof, maxZ],
        [far, roof, minZ],
      ],
      roofColor,
    );
    box(out, 'louver', [x - 0.13, roof - 0.34, minZ], [x + 0.13, roof + 0.03, maxZ], bronze);
  }
  for (const z of [minZ, -49.5, -42.8, -36.2, maxZ]) {
    box(out, 'louver', [minX, roof - 0.32, z - 0.11], [maxX, roof + 0.03, z + 0.11], bronze);
  }
  for (const x of centers) {
    box(out, 'louver', [x - 0.59, 0, columnsZ - 0.59], [x + 0.59, 17.4, columnsZ + 0.59], bronze);
    const arms = tier === 1 ? 4 : 8;
    for (let i = 0; i < arms; i++) {
      const phase = (tau * i) / arms;
      const c = Math.cos(phase),
        s = Math.sin(phase);
      const rx = Math.min(
        c > 0 ? (maxX - x) / Math.max(c, 0.0001) : (x - minX) / Math.max(-c, 0.0001),
        s > 0 ? (maxZ - columnsZ) / Math.max(s, 0.0001) : (columnsZ - minZ) / Math.max(-s, 0.0001),
        13.1,
      );
      const rings =
        tier === 1
          ? [
              [17, 0.52],
              [25, 0.19 * rx],
              [roof - 0.25, rx],
            ]
          : [
              [17, 0.52],
              [20.75, 0.95],
              [25, 0.19 * rx],
              [28.1, 0.64 * rx],
              [roof - 0.25, rx],
            ];
      beamPath(
        out,
        'louver',
        rings.map(([y, r]) => [x + r * c, y, columnsZ + r * s]),
        0.2,
        0.29,
        bronze,
      );
    }
  }
}

function library(out, tier) {
  box(out, 'foundation', [-halfX, 0, -halfZ], [halfX, 0.13, halfZ], stone);
  for (const side of [-1, 1]) facade(out, tier, side);
  sideWalls(out, tier);
  roof(out, tier);
  shelves(out, tier);
  canopy(out, tier);
}

export const buildSkyline = (out) => library(out, 0);
export const buildDistrict = (out) => library(out, 1);
export const buildMaster = (out) => library(out, 2);
