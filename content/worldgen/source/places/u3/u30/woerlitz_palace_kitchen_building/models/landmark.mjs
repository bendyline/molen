/** Wörlitz Küchengebäude, the U-shaped kitchen ranges and classical garden front. */
import { readFileSync } from 'node:fs';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  lathe,
  opening,
  pointedArch,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

const site = JSON.parse(readFileSync(new URL('../site-controls.json', import.meta.url)));
const outline = site.outline;
const straw = rgb('e0bf7f');
const yellow = rgb('e9c783');
const white = rgb('e6e1ce');
const foot = rgb('bdbaaa');
const clay = rgb('9a5243');
const shade = rgb('82483b');
const wood = rgb('604130');
const glass = rgb('52606a');
const trellis = rgb('a98150');
const antique = rgb('ae8c50');
const eave = 6.62;
const crest = 9.62;
const capY = 7.82;
const garden = face(2, 4);

export const surfaces = {
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.9 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.87 },
  base: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.93 },
  roof: { slot: 'roof', graph: 'tile_flat', roughness: 0.89 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.83 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'woerlitz-kitchen-dark-window',
    roughness: 0.34,
    metallic: 0.06,
  },
  gravel: { slot: 'foundation', graph: 'gravel', roughness: 0.94 },
};

function face(a, b) {
  return wallFace(outline[b], outline[a]);
}

function quadOn(out, slot, f, a, b, y0, y1, depth, color) {
  quad4(
    out,
    slot,
    f.P(a, y0, depth),
    f.P(b, y0, depth),
    f.P(b, y1, depth),
    f.P(a, y1, depth),
    color,
  );
}

function molding(out, f, a, b, y0, y1, depth, tier) {
  if (tier === 0) quadOn(out, 'trim', f, a, b, y0, y1, depth, white);
  else fbox(out, 'trim', f, a, b, y0, y1, -0.015, depth, white);
}

function grade(x, z) {
  const [ox, oz] = site.gradeOrigin;
  const i = Math.floor(x - ox),
    j = Math.floor(z - oz);
  const u = x - ox - i,
    v = z - oz - j,
    g = site.gradeGrid;
  return (
    (g[j][i] * (1 - u) + g[j][i + 1] * u) * (1 - v) +
    (g[j + 1][i] * (1 - u) + g[j + 1][i + 1] * u) * v
  );
}

const at = (p, y) => [p[0], y, p[1]];

function top(out, slot, vertices, color) {
  const signed = vertices.reduce((area, p, i) => {
    const q = vertices[(i + 1) % vertices.length];
    return area + p[0] * q[2] - q[0] * p[2];
  }, 0);
  const [a, b, c, d] = signed > 0 ? vertices.toReversed() : vertices;
  if (d) quad4(out, slot, a, b, c, d, color);
  else tri(out, slot, a, b, c, color);
}

function roofs(out, tier) {
  const north = -9.9,
    south = 10.6;
  const backNorth = [-4.63, crest, north],
    backSouth = [-4.62, crest, south];
  const endNorth = [14.546, crest, north],
    endSouth = [15.242, crest, south];
  const northOuter = at(outline[6], eave),
    southOuter = at(outline[0], eave);
  const valleyNorth = at(outline[10], eave),
    valleySouth = at(outline[11], eave);
  const backBreakNorth = [-8.67, eave, north],
    backBreakSouth = [-8.67, eave, south];
  const backInside = [-8.65, capY - 0.43, 0.53];
  for (const [points, tint] of [
    [[northOuter, at(outline[7], eave), endNorth, backNorth], clay],
    [[endNorth, at(outline[8], eave), valleyNorth, backNorth], shade],
    [[southOuter, at(outline[13], eave), endSouth, backSouth], shade],
    [[endSouth, at(outline[12], eave), valleySouth, backSouth], clay],
    [[backNorth, valleyNorth, valleySouth, backSouth], clay],
    [[northOuter, backNorth, backBreakNorth], clay],
    [[southOuter, backSouth, backBreakSouth], shade],
    [[backBreakNorth, backNorth, backInside], clay],
    [[backInside, backNorth, backSouth], shade],
    [[backInside, backSouth, backBreakSouth], shade],
  ])
    top(out, 'roof', points, tint);
  // The low pitched hidden side of the classical front ends below its parapet.
  withFootprintCaps(out).addCap(
    'roof',
    'palette:#ffffff',
    [
      outline[0],
      outline[1],
      outline[2],
      outline[4],
      outline[5],
      outline[6],
      [-8.58, -14.3],
      [-8.58, 15.02],
    ],
    [],
    () => capY - 0.43,
    [0, 1, 0],
    (p) => p,
    shade,
  );
  if (tier >= 1) {
    for (const [a, b] of [
      [backNorth, endNorth],
      [backSouth, endSouth],
      [backNorth, backSouth],
    ]) {
      const lift = (p) => [p[0], p[1] + 0.05, p[2]];
      beam(out, 'roof', lift(a), lift(b), 0.19, 0.14, shade);
    }
  }
}

function window(out, f, u, y, w, h, tier, upper = false) {
  if (tier === 1)
    quadOn(out, 'trim', f, u - w / 2 - 0.1, u + w / 2 + 0.1, y - 0.08, y + h + 0.1, 0.013, white);
  opening(out, f, u, y, w, h, {
    glassSlot: 'glass',
    frameSlot: 'trim',
    glass,
    frame: white,
    frameWidth: tier >= 2 ? 0.105 : 0,
    frameDepth: 0.11,
    d: 0.024,
    sill: tier >= 2,
    mullions: tier >= 2 ? 1 : 0,
    transoms: tier === 3 && !upper ? 1 : 0,
    mullionColor: wood,
  });
}

function wings(out, tier) {
  for (const [f, count, courtyard] of [
    [face(6, 7), 8, false],
    [face(13, 0), 8, false],
    [wallFace(outline[10], outline[8]), 5, true],
    [face(10, 11), 3, true],
    [face(11, 12), 5, true],
  ]) {
    molding(out, f, 0, f.length, eave - 0.16, eave + 0.05, 0.17, tier);
    const lower = !courtyard || f.length > 14;
    for (let i = 0; i < count; i++) {
      const u = (f.length * (i + 0.5)) / count;
      window(out, f, u, 4.44, 0.87, 1.28, tier, true);
      if (lower && (tier >= 1 || i % 2 === 0)) window(out, f, u, 0.92, 0.94, 1.59, tier);
    }
  }
  const mapped = wallFace(outline[10], outline[8]);
  const d = site.entrances[1].map((v, i) => v - mapped.origin[i]);
  const u = d[0] * mapped.along[0] + d[1] * mapped.along[1];
  const ground = grade(...site.entrances[1]);
  fbox(out, 'wood', mapped, u - 0.56, u + 0.56, ground + 0.04, 2.76, 0.019, 0.115, wood);
  fbox(out, 'base', mapped, u - 0.74, u + 0.74, ground - 0.16, ground + 0.1, -0.02, 0.41, foot);
  const lean = face(10, 11),
    a = 1.02,
    b = lean.length - 5.6,
    depth = 1.81;
  top(
    out,
    'roof',
    [lean.P(a, 3.63), lean.P(b, 3.63), lean.P(b, 2.87, depth), lean.P(a, 2.87, depth)],
    shade,
  );
  quadOn(out, 'wood', lean, a, b, 2.77, 2.87, depth, wood);
  for (const u of tier === 0 ? [a, b] : [a, (a + b) / 2, b]) {
    const p = lean.P(u, 0, depth);
    fbox(
      out,
      'wood',
      lean,
      u - 0.06,
      u + 0.06,
      grade(p[0], p[2]) - 0.1,
      2.8,
      depth - 0.07,
      depth + 0.05,
      wood,
    );
  }
}

function gable(out, f, tier, hasDoor) {
  const half = f.length / 2;
  const side =
    tier === 0
      ? [
          [0, eave],
          [0.1, 7.65],
          [0.32, 8.84],
          [0.35, 9.84],
        ]
      : [
          [0, eave],
          [0.016, 7.13],
          [0.077, 7.61],
          [0.155, 7.99],
          [0.239, 8.31],
          [0.308, 8.64],
          [0.346, 9.12],
          [0.351, 9.84],
        ];
  const outline = [...side, ...side.toReversed().map(([u, y]) => [1 - u, y])];
  for (let i = 0; i < outline.length - 1; i++) {
    const [a, y] = outline[i],
      [b, h] = outline[i + 1];
    quad4(
      out,
      'wall',
      f.P(a * f.length, eave - 0.025, 0.024),
      f.P(b * f.length, eave - 0.025, 0.024),
      f.P(b * f.length, h, 0.024),
      f.P(a * f.length, y, 0.024),
      straw,
    );
    quad4(
      out,
      'wall',
      f.P(b * f.length, eave - 0.025, -0.25),
      f.P(a * f.length, eave - 0.025, -0.25),
      f.P(a * f.length, y, -0.25),
      f.P(b * f.length, h, -0.25),
      straw,
    );
    quad4(
      out,
      'trim',
      f.P(a * f.length, y, 0.024),
      f.P(b * f.length, h, 0.024),
      f.P(b * f.length, h, -0.25),
      f.P(a * f.length, y, -0.25),
      white,
    );
    if (i !== side.length - 1)
      beam(
        out,
        'trim',
        f.P(a * f.length, y, 0.137),
        f.P(b * f.length, h, 0.137),
        0.162,
        0.245,
        white,
      );
  }
  const apex = 10.91,
    a = half - 1.72,
    b = half + 1.72;
  tri(out, 'wall', f.P(a, 9.7, 0.045), f.P(b, 9.7, 0.045), f.P(half, apex, 0.045), straw);
  tri(out, 'wall', f.P(b, 9.7, -0.31), f.P(a, 9.7, -0.31), f.P(half, apex, -0.31), straw);
  top(
    out,
    'roof',
    [
      f.P(a, 9.75, 0.128),
      f.P(half, apex + 0.03, 0.128),
      f.P(half, apex + 0.03, -0.33),
      f.P(a, 9.75, -0.33),
    ],
    shade,
  );
  top(
    out,
    'roof',
    [
      f.P(half, apex + 0.03, 0.128),
      f.P(b, 9.75, 0.128),
      f.P(b, 9.75, -0.33),
      f.P(half, apex + 0.03, -0.33),
    ],
    clay,
  );
  molding(out, f, a - 0.05, b + 0.05, 9.67, 9.84, 0.23, tier);
  for (const u of [a, b])
    beam(out, 'trim', f.P(u, 9.82, 0.16), f.P(half, apex, 0.16), 0.12, 0.19, white);
  for (const u of [half - 0.42, half + 0.42]) {
    const end = f.P(u, 0, 0.025);
    lathe(
      out,
      'trim',
      [end[0], end[2]],
      [
        [10.72, 0.11, 0.11],
        [10.99, 0.1, 0.1],
        [11.34, 0.013, 0.013],
      ],
      tier === 0 ? 5 : 8,
      foot,
    );
  }
  for (const u of [0.16, f.length - 0.16]) {
    molding(out, f, u - 0.13, u + 0.13, 0.26, eave, 0.17, tier);
    molding(out, f, u - 0.25, u + 0.25, eave - 0.13, eave + 0.05, 0.21, tier);
  }
  window(out, f, half, 8.16, 0.83, 0.91, tier, true);
  if (hasDoor)
    opening(out, f, half + 0.84, 0.04, 1.04, 1.88, {
      head: 'round',
      glassSlot: 'wood',
      frameSlot: 'trim',
      glass: wood,
      frame: white,
      frameWidth: tier >= 1 ? 0.105 : 0,
      sill: false,
    });
  if (tier >= 1) {
    const y = 5.02;
    molding(out, f, half - 1.0, half + 1.0, y - 0.1, y, 0.073, tier);
    molding(out, f, half - 1.15, half + 1.15, 6.98, 7.05, 0.08, tier);
    for (const u of [half - 0.63, half, half + 0.63]) {
      const path = [
        [-0.3, 0],
        ...pointedArch(0.3, 0.43, tier >= 2 ? 4 : 2).map(([x, h]) => [x, 1.34 + h]),
        [0.3, 0],
      ];
      for (let i = 0; i < path.length - 1; i++) {
        const [a, b] = path[i],
          [c, d] = path[i + 1];
        beam(out, 'trim', f.P(u + a, y + b, 0.058), f.P(u + c, y + d, 0.058), 0.055, 0.047, white);
      }
    }
    for (const h of tier === 1 ? [0.72, 2.64] : [0.73, 1.37, 2.0, 2.64]) {
      fbox(out, 'wood', f, 0.99, f.length - 0.99, h, h + 0.044, 0.096, 0.15, trellis);
    }
    const posts = tier === 1 ? 7 : 15;
    for (let i = 0; i < posts; i++) {
      const u = 1 + ((f.length - 2) * i) / (posts - 1);
      if (hasDoor && Math.abs(u - half - 0.84) < 0.65) continue;
      fbox(out, 'wood', f, u - 0.031, u + 0.031, 0.36, 2.84, 0.086, 0.154, trellis);
    }
  }
}

function dormers(out, tier) {
  for (const [f, locations, far] of [
    [face(6, 7), [12.2, 19.2], true],
    [wallFace(outline[10], outline[8]), [5.7, 10.7], false],
    [face(11, 12), [5.8, 11.6], false],
  ]) {
    for (const u of locations) {
      const y = 7.21,
        d = -0.92,
        w = 0.44,
        front = 0.88;
      fbox(out, 'wall', f, u - w, u + w, y, y + 0.87, d - 1.12, d + front, straw);
      quadOn(out, 'glass', f, u - 0.23, u + 0.23, y + 0.1, y + 0.73, d + front + 0.016, glass);
      top(
        out,
        'roof',
        [
          f.P(u - w - 0.08, y + 0.8, d + front + 0.06),
          f.P(u, y + 1.14, d + front + 0.06),
          f.P(u, y + 1.14, d - 1.07),
          f.P(u - w - 0.08, y + 0.8, d - 1.07),
        ],
        clay,
      );
      top(
        out,
        'roof',
        [
          f.P(u, y + 1.14, d + front + 0.06),
          f.P(u + w + 0.08, y + 0.8, d + front + 0.06),
          f.P(u + w + 0.08, y + 0.8, d - 1.07),
          f.P(u, y + 1.14, d - 1.07),
        ],
        shade,
      );
      if (tier >= 2) {
        for (const x of [u - 0.33, u + 0.33])
          molding(out, f, x - 0.034, x + 0.034, y, y + 0.87, d + front + 0.04, tier);
      }
      if (far && tier === 1) break;
    }
  }
  for (const [f, u, depth] of [
    [face(6, 7), 9.2, -3.8],
    [face(13, 0), 11, -4.4],
    [face(13, 0), 19, -4.2],
  ]) {
    fbox(out, 'wall', f, u - 0.39, u + 0.39, 8.8, 10.17, depth - 0.41, depth + 0.41, straw);
    fbox(out, 'trim', f, u - 0.47, u + 0.47, 10.1, 10.24, depth - 0.49, depth + 0.49, white);
  }
}

function summerHall(out, tier) {
  for (const f of [face(0, 1), face(1, 2), garden, face(4, 5), face(5, 6)]) {
    quadOn(out, 'wall', f, 0, f.length, eave - 0.014, capY - 0.2, 0.004, yellow);
    molding(out, f, 0, f.length, 7.09, 7.56, 0.2, tier);
    molding(out, f, 0, f.length, 7.57, 7.73, 0.31, tier);
    molding(out, f, 0, f.length, 8.0, 8.12, 0.24, tier);
    molding(out, f, 0, f.length, 7.74, 7.85, 0.19, tier);
    if (tier >= 1) {
      const count = Math.max(1, Math.round(f.length / (tier === 1 ? 0.78 : 0.38)));
      for (let i = 0; i < count; i++) {
        const u = (f.length * (i + 0.5)) / count;
        fbox(out, 'trim', f, u - 0.057, u + 0.057, 7.81, 8.02, 0.034, 0.19, white);
      }
    }
  }
  for (const u of [1.86, 5.4, 8.94]) {
    opening(out, garden, u, 0.2, 1.98, 5.8, {
      head: 'round',
      glassSlot: 'glass',
      frameSlot: 'wood',
      glass,
      frame: wood,
      frameWidth: tier >= 1 ? 0.104 : 0,
      frameDepth: 0.16,
      d: 0.069,
      sill: false,
      mullions: tier >= 1 ? 1 : 0,
      transoms: tier >= 2 ? 3 : 0,
      mullionColor: wood,
    });
    const [x, , z] = garden.P(u, 0.0, 0.31);
    const y = grade(x, z);
    fbox(out, 'base', garden, u - 1.15, u + 1.15, y - 0.16, 0.2, -0.02, 0.68, foot);
  }
  for (const u of [0.22, 3.63, 7.17, 10.74]) {
    const [x, , z] = garden.P(u, 0, 0.16);
    const profile =
      tier === 0
        ? [
            [0.2, 0.29, 0.29],
            [6.85, 0.22, 0.22],
            [7.1, 0.32, 0.32],
          ]
        : [
            [0.19, 0.36, 0.36],
            [0.31, 0.36, 0.36],
            [0.46, 0.29, 0.29],
            [6.66, 0.22, 0.22],
            [6.82, 0.27, 0.27],
            [7.09, 0.35, 0.35],
          ];
    lathe(out, 'trim', [x, z], profile, tier === 0 ? 6 : tier === 1 ? 10 : 16, white);
  }
  for (const f of [face(0, 1), face(5, 6)]) {
    const u = f.length * 0.5;
    molding(out, f, 0.22, 0.55, 0.29, 7.11, 0.19, tier);
    molding(out, f, f.length - 0.55, f.length - 0.22, 0.29, 7.11, 0.19, tier);
    opening(out, f, u, 0.75, 1.44, 4.11, {
      head: 'round',
      glassSlot: 'wall',
      frameSlot: 'trim',
      glass: antique,
      frame: white,
      frameWidth: tier >= 1 ? 0.17 : 0,
      frameDepth: 0.19,
      d: 0.065,
      sill: true,
    });
    if (tier >= 1) {
      molding(out, f, u - 1.31, u + 1.31, 5.07, 5.28, 0.12, tier);
      molding(out, f, u - 1.17, u + 1.17, 6.11, 6.27, 0.13, tier);
      const [x, , z] = f.P(u, 0, 0.19);
      lathe(
        out,
        'trim',
        [x, z],
        [
          [0.93, 0.31, 0.24],
          [1.19, 0.273, 0.242],
          [1.83, 0.2, 0.17],
          [2.14, 0.31, 0.23],
          [2.57, 0.2, 0.17],
          [2.65, 0.23, 0.17],
          [2.94, 0.118, 0.11],
          [2.99, 0.043, 0.04],
        ],
        tier >= 2 ? 10 : 6,
        white,
      );
      if (tier >= 2) {
        const path = [
          [-1.1, 5.91],
          [-0.73, 5.57],
          [-0.38, 5.45],
          [0, 5.41],
          [0.41, 5.47],
          [0.78, 5.59],
          [1.12, 5.93],
        ];
        for (let i = 0; i < path.length - 1; i++) {
          const [a, b] = path[i],
            [c, d] = path[i + 1];
          beam(out, 'trim', f.P(u + a, b, 0.11), f.P(u + c, d, 0.11), 0.085, 0.068, white);
        }
      }
    }
  }
}

function court(out, tier) {
  const [a, b, c, d] = site.court;
  const steps = tier < 2 ? 4 : 8;
  const y = rgb('a59481');
  const mix = (p, q, t) => p.map((v, i) => v + (q[i] - v) * t);
  const p = (u, v) => {
    const point = mix(mix(a, d, u / steps), mix(b, c, u / steps), v / steps);
    return at(point, grade(...point) + 0.14);
  };
  for (let i = 0; i < steps; i++) {
    for (let j = 0; j < steps; j++) {
      top(out, 'gravel', [p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1)], y);
    }
  }
}

function build(out, tier) {
  const footing = Math.min(...outline.map((p) => grade(...p))) - 0.22;
  extrude(out, 'base', outline, footing, 0.24, foot, { top: false });
  extrude(out, 'wall', outline, 0.24, eave, straw, { top: false });
  roofs(out, tier);
  wings(out, tier);
  gable(out, face(7, 8), tier, true);
  gable(out, face(12, 13), tier, false);
  if (tier >= 1) dormers(out, tier);
  summerHall(out, tier);
  court(out, tier);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildMaster = (out) => build(out, 3);
export const buildCloseup = buildMaster;
