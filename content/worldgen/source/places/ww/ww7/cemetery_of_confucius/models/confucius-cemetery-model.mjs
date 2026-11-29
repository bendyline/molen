import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  courtyardFrame,
  courtyardRoof,
  footprint,
} from '../../../../../../../../packages/worldgen/scripts/place-courtyard-roof.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  abox,
  extrude,
  fbox,
  lathe,
  quad4,
  rgb,
  roundArch,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.92 },
  stone: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.96 },
  relief: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.95 },
  wood: { slot: 'wall', graph: 'wood_plain', roughness: 0.92 },
  trim: { slot: 'trim', graph: 'wood_plain', roughness: 0.91 },
  wall: { slot: 'wall', graph: 'brick', roughness: 0.98 },
  earth: { slot: 'foundation', graph: 'earth_rammed', roughness: 1 },
};

const ash = rgb('a6a398'),
  trim = rgb('b5b0a0'),
  dark = rgb('68635a'),
  mound = rgb('8f8969');
const red = rgb('906759'),
  wood = rgb('7b493f'),
  shadow = rgb('4f4037'),
  gold = rgb('a48c64');
const blueGreen = rgb('687a70'),
  ochre = rgb('a37b4a');
const xz = ([x, , z]) => [x, z];

function grave(out, mesh, g, index, level) {
  const [x, z] = g.center,
    y = g.grade;
  const base = g.width / 2,
    depth = g.depth / 2;
  const bands =
    level === 0
      ? [
          [0, 1],
          [0.64, 0.66],
          [1, 0],
        ]
      : [
          [0, 1],
          [0.24, 0.91],
          [0.51, 0.75],
          [0.79, 0.52],
          [0.94, 0.29],
          [1, 0],
        ];
  lathe(
    out,
    'earth',
    g.center,
    [[y - 1.1, base, depth], ...bands.map(([h, r]) => [y + h * g.height, base * r, depth * r])],
    [8, 12, 18, 26][level],
    mound,
  );
  const threshold = x + base + 0.51,
    step = index === 0 ? 2.6 : 1.45;
  extrude(
    mesh,
    'stone',
    [
      [threshold - 1, z - step],
      [threshold - 1, z + step],
      [threshold + 4.5, z + step],
      [threshold + 4.5, z - step],
    ],
    y - 0.76,
    y + 0.28,
    ash,
  );
  const frame = wallFace([threshold + 0.12, z + step], [threshold + 0.12, z - step]),
    mid = step;
  const width = index === 0 ? 1.62 : 0.95,
    top = y + (index === 0 ? 5.64 : 2.77);
  fbox(
    out,
    'stone',
    frame,
    mid - width * 0.62,
    mid + width * 0.62,
    y + 0.26,
    y + 0.94,
    -0.61,
    0.61,
    ash,
  );
  fbox(
    out,
    'relief',
    frame,
    mid - width * 0.5,
    mid + width * 0.5,
    y + 0.91,
    top - 0.43,
    -0.29,
    0.29,
    trim,
  );
  fbox(
    out,
    'relief',
    frame,
    mid - width * 0.53,
    mid + width * 0.53,
    top - 0.5,
    top - 0.12,
    -0.32,
    0.32,
    ash,
  );
  fbox(
    out,
    'relief',
    frame,
    mid - width * 0.43,
    mid + width * 0.43,
    top - 0.13,
    top,
    -0.29,
    0.29,
    trim,
  );
  if (index !== 0 || level < 1) return;
  for (const [i, [a, b]] of [
    [
      [-12, -10],
      [11.2, -10],
    ],
    [
      [-12, 10],
      [11.2, 10],
    ],
    [
      [-12, -10],
      [-12, 10],
    ],
  ].entries()) {
    const f = wallFace([x + a[0], z + a[1]], [x + b[0], z + b[1]]);
    fbox(out, 'wall', f, 0, f.length, y - 0.35, y + 0.78, -0.29, 0.29, i === 2 ? dark : ash);
    fbox(out, 'stone', f, -0.09, f.length + 0.09, y + 0.71, y + 0.9, -0.35, 0.35, trim);
  }
  const altar = [threshold + 2.24, z];
  abox(
    out,
    'wood',
    [altar[0] - 0.59, y + 0.26, z - 1.08],
    [altar[0] + 0.59, y + 1.41, z + 1.08],
    shadow,
  );
  abox(
    out,
    'wood',
    [altar[0] - 0.68, y + 1.32, z - 1.15],
    [altar[0] + 0.68, y + 1.53, z + 1.15],
    wood,
  );
  lathe(
    out,
    'relief',
    altar,
    [
      [y + 1.53, 0.36, 0.46],
      [y + 1.68, 0.46, 0.58],
      [y + 2.09, 0.42, 0.52],
      [y + 2.24, 0.19, 0.22],
    ],
    level === 3 ? 10 : 6,
    ash,
  );
  if (level < 2) return;
  for (const d of [-0.69, 0.69])
    abox(
      out,
      'wood',
      [altar[0] + 0.6, y + 0.56, z + d - 0.085],
      [altar[0] + 0.633, y + 1.51, z + d + 0.085],
      red,
    );
  // The visible upper inscription is cut into the east-facing stele.
  const strokes = [
    [
      [-3, 1, 3, 1],
      [0, 3, 0, 1],
      [0, 1, -3, -3],
      [0, 1, 3, -3],
    ],
    [
      [-3, 2, 2, 2],
      [-3, 2, -3, -3],
      [-3, 0, -1, 0],
      [-1, 0, -1, -2],
      [0, 3, 2, -3],
      [2, -3, 3, -2],
      [2, 3, 3, 3],
      [2, 1, -1, -2],
    ],
    [
      [-3, 3, 3, 3],
      [0, 3, -2, 1],
      [-2, 1, 2, 1],
      [1, 2, 2, 1],
      [0, 0, 0, -3],
      [-2, -1, 2, -1],
      [-3, -3, 3, -3],
    ],
    [
      [-3, 3, 0, 3],
      [-3, 2, -1, 2],
      [-3, 3, -3, 0],
      [-1, 3, -1, 0],
      [-3, 0, 0, 0],
      [1, 3, 3, 3],
      [3, 3, 3, 1],
      [1, 1, 3, 1],
      [1, 3, 1, 1],
      [-2, -1, 2, -1],
      [0, 0, 0, -3],
      [-3, -3, 3, -3],
    ],
    [
      [0, 3, 1, 2],
      [-3, 1, 3, 1],
      [-2, 0, 2, -2],
      [2, 1, 0, -1],
      [0, -1, -3, -3],
      [0, -1, 3, -3],
    ],
  ];
  for (const [i, glyph] of strokes.entries()) {
    const h = top - 1.0 - i * 0.49;
    for (const [a, b, c, d] of glyph)
      beam(
        out,
        'relief',
        frame.P(mid + a * 0.053, h + b * 0.05, 0.295),
        frame.P(mid + c * 0.053, h + d * 0.05, 0.295),
        0.036,
        0.02,
        gold,
      );
  }
}

function xiangHall(out, mesh, level) {
  const b = site.hall,
    p = courtyardFrame(b),
    y = b.grade;
  const w = b.width / 2,
    d = b.depth / 2,
    eave = y + 4.85;
  extrude(mesh, 'stone', b.ring, y - 1.28, y + 0.63, ash);
  extrude(
    mesh,
    'wood',
    footprint(p, -w * 0.89, w * 0.89, -d * 0.85, d * 0.52),
    y + 0.62,
    eave,
    wood,
  );
  courtyardRoof(out, mesh, p, w * 1.08, d * 1.12, eave, b.height - 4.85, ochre, level);
  const facade = wallFace(xz(p(-w * 0.86, 0, d * 0.74)), xz(p(w * 0.86, 0, d * 0.74)));
  for (let i = 0; i <= 5; i++) {
    const u = (i * facade.length) / 5;
    fbox(out, 'stone', facade, u - 0.3, u + 0.3, y + 0.6, y + 1.13, -0.36, 0.35, trim);
    fbox(out, 'wood', facade, u - 0.19, u + 0.19, y + 1.12, eave, -0.2, 0.22, wood);
    if (level >= 2)
      fbox(
        out,
        'trim',
        facade,
        u - 0.32,
        u + 0.32,
        eave - 0.53,
        eave - 0.19,
        -0.33,
        0.36,
        blueGreen,
      );
  }
  fbox(out, 'trim', facade, 0, facade.length, eave - 0.45, eave + 0.08, -0.29, 0.34, shadow);
}

function arch(out, f, depth, grade, w, level) {
  const spring = grade + 2.6,
    radius = 2.02,
    top = grade + 6.33;
  const points = roundArch(radius, [6, 9, 12, 18][level]);
  for (const sign of [-1, 1]) {
    const a = sign === -1 ? -w : radius,
      b = sign === -1 ? -radius : w;
    fbox(out, 'wall', f, a, b, grade - 1.31, top, -depth, depth, red);
  }
  for (let i = 0; i < points.length - 1; i++) {
    const [u, y] = points[i],
      [v, z] = points[i + 1];
    const a = spring + y,
      b = spring + z;
    quad4(
      out,
      'wall',
      f.P(u, a + 0.28, depth),
      f.P(v, b + 0.28, depth),
      f.P(v, top, depth),
      f.P(u, top, depth),
      red,
    );
    quad4(
      out,
      'wall',
      f.P(v, b, -depth),
      f.P(u, a, -depth),
      f.P(u, top, -depth),
      f.P(v, top, -depth),
      red,
    );
    quad4(
      out,
      'relief',
      f.P(u, a, depth + 0.075),
      f.P(v, b, depth + 0.075),
      f.P(v, b + 0.29, depth + 0.075),
      f.P(u, a + 0.29, depth + 0.075),
      i % 3 === 0 ? trim : ash,
    );
    quad4(
      out,
      'stone',
      f.P(v, b, -depth),
      f.P(u, a, -depth),
      f.P(u, a, depth),
      f.P(v, b, depth),
      dark,
    );
  }
  fbox(out, 'stone', f, -w, w, top - 0.16, top + 0.22, -depth - 0.08, depth + 0.08, ash);
}

function entry(out, mesh, level) {
  const b = site.gate,
    p = courtyardFrame(b),
    y = b.grade,
    w = b.width / 2,
    d = b.depth / 2;
  const f = wallFace(xz(p(0, 0, 0)), xz(p(1, 0, 0)));
  arch(out, f, d * 0.78, y, w, level);
  const deck = y + 6.53,
    eave = y + 10.4;
  extrude(mesh, 'wood', footprint(p, -w * 0.8, w * 0.8, -d * 0.6, d * 0.58), deck, eave, shadow);
  const front = wallFace(xz(p(-w * 0.82, 0, d * 0.66)), xz(p(w * 0.82, 0, d * 0.66)));
  for (let i = 0; i <= 6; i++) {
    const u = (i * front.length) / 6;
    fbox(out, 'wood', front, u - 0.17, u + 0.17, deck, eave, -0.16, 0.19, wood);
    if (level >= 2 && i < 6)
      for (let k = 1; k < 7; k++) {
        const v = u + (k * front.length) / 42;
        fbox(out, 'trim', front, v - 0.027, v + 0.027, deck + 0.63, eave - 0.28, -0.02, 0.08, wood);
      }
  }
  courtyardRoof(out, mesh, p, w * 0.95, d * 0.93, eave, 1.75, blueGreen, level);
  if (level === 0) return;
  fbox(out, 'relief', f, -1.36, 1.36, y + 5.14, y + 5.89, d * 0.78, d * 0.78 + 0.09, ash);
  for (const s of [-1, 1]) {
    const side = wallFace(xz(p(s * 3.27, 0, d * 0.85)), xz(p(s * 3.27, 0, d * 2.65)));
    for (let i = 0; i <= 8; i++) {
      const u = (i * side.length) / 8,
        width = i % 4 === 0 ? 0.16 : 0.064;
      fbox(
        out,
        'stone',
        side,
        u - width,
        u + width,
        y - 0.32,
        y + (i % 4 === 0 ? 1.33 : 0.97),
        -0.12,
        0.12,
        trim,
      );
    }
    fbox(out, 'stone', side, 0, side.length, y + 0.95, y + 1.11, -0.16, 0.16, ash);
    const [x, , z] = p(s * 4.65, 0, d * 1.4);
    abox(out, 'stone', [x - 0.5, y - 0.3, z - 0.49], [x + 0.5, y + 1.01, z + 0.49], ash);
    lathe(
      out,
      'relief',
      [x, z],
      [
        [y + 1.01, 0.36, 0.4],
        [y + 1.39, 0.37, 0.34],
        [y + 1.64, 0.24, 0.28],
        [y + 1.94, 0.28, 0.31],
        [y + 2.14, 0.2, 0.22],
      ],
      level === 3 ? 10 : 6,
      trim,
    );
  }
}

function build(out, level) {
  const mesh = withFootprintCaps(out);
  for (const [i, g] of site.graves.entries()) grave(out, mesh, g, i, level);
  xiangHall(out, mesh, level);
  entry(out, mesh, level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
