import {
  beam,
  beamPath,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fan,
  fbox,
  gableRoof,
  lathe,
  opening,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.94 },
  stone: { slot: 'foundation', graph: 'stone_granite', roughness: 0.96 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.72 },
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.8 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.71 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Dark blue historic panes',
    roughness: 0.54,
  },
};

const [brick, rib, darkBrick, stone, roof, paint, wood, glass, iron, roofEdge] = [
  'a85741',
  'b4654a',
  '874635',
  '968673',
  '535c5b',
  'd6b867',
  '72523e',
  '3d4b4d',
  '2c3230',
  '737a71',
].map(rgb);
const [left, right, back, front] = [-4.69, 9.25, -10.713, 15.645];
const middle = (left + right) / 2,
  eave = 11.51,
  peak = 13.97,
  base = 0.47;
const { east, south } = site.axes;
const point = (x, y, z) => [east[0] * x + south[0] * z, y, east[1] * x + south[1] * z];
const coord = (x, z) => {
  const [a, , b] = point(x, 0, z);
  return [a, b];
};
const face = (a, b) => wallFace(coord(...a), coord(...b));
const rect = (a, b, c, d) =>
  [
    [a, c],
    [a, d],
    [b, d],
    [b, c],
  ].map((p) => coord(...p));
const fill = (out, s, ring, y0, y1, color) =>
  extrude(withFootprintCaps(out), s, outwardRing(ring), y0, y1, color, { bottom: true });
const box = (out, s, x0, x1, z0, z1, y0, y1, color) =>
  fill(out, s, rect(x0, x1, z0, z1), y0, y1, color);
const trim = (out, s, f, a, b, y, h, d, color) =>
  fbox(out, s, f, a, b, y, y + h, -0.028, d, color, { bottom: true });
const frontFace = face([left, front], [right, front]),
  backFace = face([right, back], [left, back]);
const sideFaces = [face([right, front], [right, back]), face([left, back], [left, front])];
const run = (out, s, pts, width, color) =>
  beamPath(
    out,
    s,
    pts.map((p) => point(...p)),
    width,
    width,
    color,
  );

function workshopWindow(out, f, u, y, w, h, level, frame = paint) {
  opening(out, f, u, y, w, h, {
    glassSlot: 'glass',
    frameSlot: 'wood',
    glass,
    frame,
    d: 0.037,
    frameWidth: level < 2 ? 0 : 0.088,
    frameDepth: 0.091,
    sill: false,
    mullions: level < 2 ? 0 : level === 2 ? 2 : 4,
    transoms: level < 2 ? 0 : level === 2 ? 3 : 5,
    mullionColor: frame,
  });
  if (level < 1) return;
  const top = y + h + 0.16,
    a = u - w / 2 - 0.118,
    b = u + w / 2 + 0.118;
  if (level === 1) {
    const flat = (s, x0, x1, y0, y1, c) =>
      quad4(
        out,
        s,
        f.P(x0, y0, 0.054),
        f.P(x1, y0, 0.054),
        f.P(x1, y1, 0.054),
        f.P(x0, y1, 0.054),
        c,
      );
    for (const x of [u - w / 2, u, u + w / 2]) flat('wood', x - 0.043, x + 0.043, y, y + h, frame);
    for (const v of [y, y + h * 0.5, y + h])
      flat('wood', u - w / 2, u + w / 2, v - 0.044, v + 0.044, frame);
    flat('brick', a, b, top - 0.086, top + 0.039, rib);
    flat('brick', a, b, y - 0.17, y - 0.041, darkBrick);
    return;
  }
  trim(out, 'brick', f, u - w / 2 - 0.17, u + w / 2 + 0.17, y - 0.19, 0.17, 0.176, darkBrick);
  const segments = level === 3 ? 7 : 4;
  for (let i = 0; i < segments; i++) {
    const t = i / segments,
      q = (i + 1) / segments;
    const p = a + (b - a) * t,
      r = a + (b - a) * q;
    const yy = (t) => top + 0.19 * 4 * t * (1 - t);
    quad4(
      out,
      'brick',
      f.P(p, yy(t) - 0.126, 0.116),
      f.P(r, yy(q) - 0.126, 0.116),
      f.P(r, yy(q), 0.116),
      f.P(p, yy(t), 0.116),
      rib,
    );
  }
}

function pointedRelief(out, f, u, y, w, h, level) {
  if (level < 1) return;
  const a = w * 0.5,
    t = y + h - 0.38;
  const P = (x, z, d = 0.202) => f.P(u + x, z, d);
  const points = [P(-a, y), P(a, y), P(a, t), P(0, y + h), P(-a, t)];
  fan(out, 'brick', points, darkBrick);
  if (level >= 2)
    for (let i = 1; i < points.length; i++)
      beam(out, 'brick', points[i - 1], points[i], 0.084, 0.095, rib);
}

function finial(out, x, z, y, level) {
  const ring = coord(x, z),
    facets = level < 2 ? 4 : 8;
  box(out, 'brick', x - 0.46, x + 0.46, z - 0.44, z + 0.44, y - 0.12, y + 0.77, rib);
  box(out, 'brick', x - 0.535, x + 0.535, z - 0.51, z + 0.51, y + 0.55, y + 0.72, rib);
  lathe(
    out,
    'roof',
    ring,
    [
      [y + 0.74, 0.55, 0.53],
      [y + 0.93, 0.46, 0.44],
      [y + 1.33, 0.242, 0.24],
      [y + 3.04, 0.076, 0.076],
      [y + 3.14, 0.125, 0.125],
    ],
    facets,
    roof,
    { rotation: Math.atan2(east[1], east[0]) + Math.PI / 4 },
  );
  if (level < 1) return;
  run(
    out,
    'iron',
    [
      [x, y + 3.105, z],
      [x, y + 3.6, z],
    ],
    0.039,
    iron,
  );
  for (const sign of [-1, 1])
    run(
      out,
      'iron',
      [
        [x, y + 3.19, z],
        [x + sign * 0.135, y + 3.33, z],
        [x + sign * 0.24, y + 3.62, z],
        [x + sign * 0.208, y + 3.77, z],
      ],
      0.026,
      roofEdge,
    );
  run(
    out,
    'iron',
    [
      [x - 0.13, y + 3.69, z],
      [x + 0.16, y + 3.69, z],
    ],
    0.021,
    roofEdge,
  );
}

function doorway(out, level) {
  const f = frontFace,
    u = 1.94;
  opening(out, f, u, 0.48, 1.43, 2.42, {
    head: 'flat',
    glassSlot: 'wood',
    frameSlot: 'wood',
    glass: wood,
    frame: darkBrick,
    frameWidth: 0.093,
    frameDepth: 0.182,
    sill: false,
    d: 0.038,
  });
  trim(out, 'stone', f, u - 0.87, u + 0.87, 0.0, 0.23, 0.86, stone);
  trim(out, 'stone', f, u - 0.82, u + 0.82, 0.23, 0.23, 0.54, stone);
  gableRoof(
    out,
    'roof',
    coord(left + u, front + 0.045),
    coord(left + u, front + 0.88),
    2.09,
    2.91,
    3.5,
    roof,
    { overhang: 0.04, endSlot: 'wood', endColor: wood },
  );
  if (level === 0) return;
  for (const dx of [-0.69, 0.69])
    beam(out, 'wood', f.P(u + dx, 2.4, 0.064), f.P(u + dx, 2.96, 0.77), 0.114, 0.13, wood);
  trim(out, 'iron', f, u + 0.34, u + 0.45, 1.54, 0.28, 0.12, iron);
  if (level > 1) trim(out, 'wood', f, u - 0.025, u + 0.025, 0.5, 2.2, 0.076, wood);
}

const glyphs = {
  1: [
    [
      [-0.16, 0.32],
      [0.04, 0.54],
      [0.04, -0.53],
    ],
    [
      [-0.14, -0.53],
      [0.24, -0.53],
    ],
  ],
  8: [
    [
      [0, 0],
      [-0.23, 0.18],
      [-0.24, 0.4],
      [0, 0.54],
      [0.22, 0.4],
      [0.21, 0.18],
      [0, 0],
      [-0.27, -0.2],
      [-0.26, -0.39],
      [0, -0.54],
      [0.27, -0.39],
      [0.27, -0.2],
      [0, 0],
    ],
  ],
  9: [
    [
      [0.21, 0.04],
      [-0.04, 0.025],
      [-0.24, 0.23],
      [-0.23, 0.42],
      [0.02, 0.55],
      [0.23, 0.42],
      [0.21, 0.04],
      [0.11, -0.3],
      [-0.16, -0.51],
    ],
  ],
  3: [
    [
      [-0.2, 0.43],
      [0.02, 0.55],
      [0.23, 0.36],
      [0.16, 0.12],
      [0, 0],
      [0.2, -0.14],
      [0.23, -0.37],
      [0.01, -0.52],
      [-0.23, -0.43],
    ],
  ],
};
function datePlaque(out, f, level) {
  if (level < 2) return;
  const center = f.length / 2,
    y = 11.89;
  const O = (u, h) => f.P(u, h, 0.32);
  const plate = Array.from({ length: level === 3 ? 24 : 12 }, (_, i) => {
    const a = (i * 2 * Math.PI) / (level === 3 ? 24 : 12);
    return O(center + 0.288 * Math.cos(a), y + 0.284 * Math.sin(a));
  });
  fan(out, 'stone', plate, stone);
  for (const [i, num] of [1, 8, 9, 3].entries()) {
    const u = center + [-1.45, -0.69, 0.72, 1.48][i];
    for (const stroke of glyphs[num])
      beamPath(
        out,
        'iron',
        stroke.map(([x, z]) => O(u + x, y + z * 0.7)),
        0.051,
        0.064,
        iron,
      );
  }
}

function ceremonialGables(out, level) {
  for (const [n, f] of [frontFace, backFace].entries()) {
    const foundation = [0.99, 3.97, 6.88, 9.61],
      ht = [1.57, 1.71, 1.7, 1.23];
    for (const [row, y] of foundation.entries()) {
      for (const [col, u] of [1.93, 5.03, 8.04, 11.28].entries()) {
        if (n === 0 && row === 0 && col === 0) continue;
        if (n === 1 && level === 0 && row > 0) continue;
        workshopWindow(
          out,
          f,
          u,
          y,
          row === 3 ? 1.14 : 1.24,
          ht[row],
          level,
          row === 0 ? paint : row % 2 ? wood : paint,
        );
      }
    }
    for (const yy of [3.32, 6.39]) {
      trim(out, 'brick', f, -0.04, f.length + 0.04, yy, 0.207, 0.238, rib);
      trim(out, 'roof', f, -0.07, f.length + 0.07, yy + 0.21, 0.067, 0.261, roofEdge);
      if (level > 1)
        for (let u = 0.2; u < f.length - 0.11; u += level === 2 ? 0.53 : 0.33)
          trim(out, 'brick', f, u - 0.084, u + 0.084, yy - 0.135, 0.135, 0.18, rib);
    }
    for (const u of [0.22, f.length * 0.5, f.length - 0.23]) {
      trim(
        out,
        'brick',
        f,
        u - 0.32,
        u + 0.32,
        0.44,
        u === f.length * 0.5 ? 13.3 : 11.2,
        0.32,
        rib,
      );
      if (level > 0) {
        pointedRelief(out, f, u, 3.76, 0.43, 1.46, level);
        if (u !== f.length * 0.5) pointedRelief(out, f, u, 7.02, 0.41, 2.38, level);
      }
    }
    for (const side of [-1, 1]) {
      const u = f.length * 0.5,
        edge = side < 0 ? 0.02 : f.length - 0.02;
      beam(out, 'brick', f.P(edge, eave, 0.22), f.P(u, peak, 0.22), 0.172, 0.166, rib);
      if (level === 0) continue;
      for (let i = 0; i < (level === 3 ? 21 : 11); i++) {
        const t = (i + 0.4) / (level === 3 ? 21 : 11),
          xx = edge + (u - edge) * t,
          y = eave + (peak - eave) * t;
        trim(out, 'brick', f, xx - 0.095, xx + 0.095, y - 0.36, 0.26, 0.19, rib);
      }
    }
    if (n === 0) datePlaque(out, f, level);
  }
  doorway(out, level);
}

function longWalls(out, level) {
  if (level === 0) return;
  for (const [side, f] of sideFaces.entries()) {
    for (const yy of [3.32, 6.39, 11.35])
      trim(out, yy === 11.35 ? 'brick' : 'roof', f, 0, f.length, yy, 0.118, 0.145, roofEdge);
    for (const [i, u] of [3.1, 7.85, 12.59, 17.36, 22.55].entries()) {
      const first = side === 0 ? 0 : 2;
      for (let row = first; row < 4; row++) {
        if (side === 0 && i === 2) continue;
        const y = [0.95, 3.92, 7.05, 9.77][row];
        workshopWindow(out, f, u, y, 1.11, row === 3 ? 1.06 : 1.63, level, i % 2 ? wood : paint);
      }
    }
    if (level < 2) continue;
    for (const u of [1.2, 9.6, 17.55, 25.4])
      beamPath(
        out,
        'iron',
        [
          f.P(u, 11.65, 0.22),
          f.P(u, 8.13, 0.26),
          f.P(u + 0.19, 7.63, 0.29),
          f.P(u + 0.19, 0.36, 0.28),
        ],
        0.097,
        0.088,
        roofEdge,
      );
  }
}

function wing(out, level) {
  const [a, b, c, d] = site.annexLocal;
  const ring = [a, b, c, d].map((p) => coord(...p));
  fill(out, 'brick', ring, base, 3.69, brick);
  const P = ([x, z], y) => point(x, y, z);
  quad4(out, 'roof', P(d, 3.67), P(a, 5.92), P(b, 5.92), P(c, 3.67), roof);
  tri(out, 'brick', P(d, 3.64), P(a, 3.64), P(a, 5.92), brick);
  tri(out, 'brick', P(b, 3.64), P(c, 3.64), P(b, 5.92), brick);
  const fo = face(d, a),
    side = face(c, d);
  workshopWindow(out, fo, 3.76, 1.02, 1.13, 1.11, level, wood);
  if (level > 0) {
    workshopWindow(out, fo, 3.76, 3.11, 1.07, 0.86, level, wood);
    opening(out, fo, 1.56, 0.47, 1.61, 1.36, {
      glassSlot: 'wood',
      frameSlot: 'brick',
      glass: wood,
      frame: darkBrick,
      frameWidth: 0.1,
      frameDepth: 0.092,
      d: 0.036,
      sill: false,
    });
    for (const u of [4.1, 8.47, 12.79, 16.67])
      workshopWindow(out, side, u, 1.84, 1.02, 1.1, level, wood);
  }
}

function chimney(out, level) {
  const x = right + 0.245,
    z = 1.45;
  box(out, 'stone', x - 1.14, x + 1.48, z - 1.16, z + 1.16, -0.55, 0.48, stone);
  box(out, 'brick', x - 1.1, x + 1.34, z - 1.01, z + 1.03, 0.48, 4.29, brick);
  box(out, 'brick', x - 0.66, x + 0.76, z - 0.68, z + 0.68, 4.25, 15.72, rib);
  for (const [y, w, h] of [
    [3.92, 1.34, 0.13],
    [4.27, 1.28, 0.14],
    [15.1, 0.91, 0.16],
    [15.39, 0.96, 0.15],
    [15.61, 0.85, 0.25],
  ])
    box(out, 'brick', x - w, x + w, z - w, z + w, y, y + h, rib);
  const F = face([x + 0.76, z + 0.68], [x + 0.76, z - 0.68]);
  pointedRelief(out, F, F.length / 2, 5.29, 0.81, 8.92, level);
  if (level >= 2)
    for (const n of [-1, 1]) {
      const f = face([x + n * 0.78, z + n * 0.695], [x - n * 0.78, z + n * 0.695]);
      pointedRelief(out, f, f.length * 0.5, 5.53, 0.54, 8.36, level);
    }
}

function build(out, level) {
  fill(out, 'stone', site.outline, -0.9, base, stone);
  box(out, 'brick', left, right, back, front, base, eave, brick);
  wing(out, level);
  longWalls(out, level);
  gableRoof(
    out,
    'roof',
    coord(middle, back),
    coord(middle, front),
    right - left + 0.09,
    eave,
    peak,
    roof,
    { overhang: 0.11, endSlot: 'brick', endColor: brick },
  );
  ceremonialGables(out, level);
  for (const z of [front - 0.21, back + 0.26])
    for (const x of [left + 0.21, right - 0.21]) finial(out, x, z, eave - 0.14, level);
  finial(out, middle, front - 0.19, peak - 0.34, level);
  if (level > 0) finial(out, middle, back + 0.26, peak - 0.41, level);
  chimney(out, level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
