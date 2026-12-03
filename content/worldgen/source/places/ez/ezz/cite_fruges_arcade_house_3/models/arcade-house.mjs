import {
  abox,
  fbox,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.94 },
  deck: { slot: 'roof', graph: 'concrete_plain', roughness: 0.95 },
  window: { slot: 'window', graph: 'window_sliding', roughness: 0.68 },
  shutter: { slot: 'trim', graph: 'wood_painted_lap', roughness: 0.87 },
  chimney: { slot: 'wall', graph: 'brick', roughness: 0.94 },
};
const c = {
  red: rgb('a35046'),
  redShadow: rgb('974339'),
  mint: rgb('a6c8b8'),
  frame: rgb('abb4a7'),
  white: rgb('e5e1d5'),
  edge: rgb('d5d0c0'),
  concrete: rgb('bea993'),
  shade: rgb('d3d0c0'),
  dark: rgb('6c655a'),
  glass: rgb('6d858d'),
  brick: rgb('b97e5d'),
};
const { u, v } = site.axes;
const W = ([x, y, z]) => [x * u[0] + z * v[0], y, x * u[1] + z * v[1]];
function orient(out) {
  return {
    addQuad(s, r, pts, n, uv, clr) {
      out.addQuad(s, r, pts.map(W), W(n), uv, clr);
    },
    addTriangle(s, r, pts, n, uv, clr) {
      out.addTriangle(s, r, pts.map(W), W(n), uv, clr);
    },
  };
}
const west = -2.52,
  east = 2.56,
  north = -8.68,
  south = 8.69;
const southCore = 2.73,
  northCore = -5.49,
  roof = 5.56,
  deckY = 2.62;
function windowWall(out, x0, x1, ground, top, c0, openings, mode, detail) {
  const F = wallFace(x0, x1),
    len = F.length;
  const face = (s, S, y, Y, d, col) =>
    quad4(out, 'wall', F.P(s, y, d), F.P(S, y, d), F.P(S, Y, d), F.P(s, Y, d), col);
  let v = ground;
  for (const [lo, hi, bays] of openings) {
    face(0, len, v, lo, 0, c0);
    let edge = 0;
    for (const [start, stop] of bays) {
      face(edge, start, lo, hi, 0, c0);
      const p = F.P;
      const a = [p(start, lo, 0), p(stop, lo, 0), p(stop, hi, 0), p(start, hi, 0)];
      const b = [p(start, lo, -0.17), p(stop, lo, -0.17), p(stop, hi, -0.17), p(start, hi, -0.17)];
      for (let k = 0; k < 4; k++)
        quad4(out, 'wall', a[k], a[(k + 1) % 4], b[(k + 1) % 4], b[k], c.edge);
      if (mode === 'shutter') {
        fbox(
          out,
          'shutter',
          F,
          start + 0.027,
          stop - 0.027,
          lo + 0.028,
          hi - 0.028,
          -0.197,
          -0.158,
          c.mint,
        );
        if (detail >= 2)
          for (let i = 1; i < 10; i++) {
            const y = lo + ((hi - lo) * i) / 10;
            face(start + 0.064, stop - 0.064, y, y + 0.008, -0.154, c.frame);
          }
      } else {
        out.addQuad(
          'window',
          'metric:uv',
          b,
          [F.normal[0], 0, F.normal[1]],
          [
            [0.16, 0.18],
            [0.84, 0.18],
            [0.84, 0.82],
            [0.16, 0.82],
          ],
          c.glass,
        );
        fbox(
          out,
          'shutter',
          F,
          start + 0.04,
          stop - 0.04,
          lo + 0.036,
          lo + 0.068,
          -0.179,
          -0.145,
          c.dark,
        );
        if (detail >= 1) {
          const m = (start + stop) * 0.5;
          fbox(
            out,
            'shutter',
            F,
            m - 0.018,
            m + 0.018,
            lo + 0.04,
            hi - 0.034,
            -0.178,
            -0.143,
            c.dark,
          );
        }
      }
      if (detail >= 1)
        fbox(
          out,
          'wall',
          F,
          start - 0.036,
          stop + 0.039,
          lo - 0.041,
          lo + 0.015,
          -0.18,
          0.031,
          c.edge,
        );
      edge = stop;
    }
    face(edge, len, lo, hi, 0, c0);
    v = hi;
  }
  if (v < top) face(0, len, v, top, 0, c0);
}
function cores(out, detail) {
  const level = roof - 0.15;
  windowWall(
    out,
    [east, south],
    [east, southCore],
    -0.37,
    level,
    c.red,
    [
      [
        0.8,
        1.85,
        [
          [0.27, 2.74],
          [3.04, 5.63],
        ],
      ],
      [
        3.48,
        4.61,
        [
          [0.27, 2.74],
          [3.04, 5.63],
        ],
      ],
    ],
    'shutter',
    detail,
  );
  windowWall(
    out,
    [west, southCore],
    [west, south],
    -0.36,
    level,
    c.redShadow,
    [
      [
        0.98,
        1.87,
        [
          [0.37, 2.81],
          [3.12, 5.53],
        ],
      ],
      [
        3.44,
        4.55,
        [
          [0.31, 2.78],
          [3.12, 5.54],
        ],
      ],
    ],
    'glass',
    detail,
  );
  windowWall(
    out,
    [east, southCore],
    [west, southCore],
    -0.36,
    level,
    c.white,
    [
      [0.12, 2.12, [[2.84, 3.79]]],
      [3.55, 4.51, [[0.28, 1.41]]],
    ],
    'shutter',
    detail,
  );
  windowWall(out, [west, south], [east, south], -0.38, level, c.red, [], 'glass', detail);
  abox(
    out,
    'wall',
    [west + 0.19, -0.29, southCore + 0.18],
    [east - 0.24, level, south - 0.14],
    c.dark,
  );
  abox(
    out,
    'deck',
    [west - 0.063, level, northCore + 0.006],
    [east + 0.054, roof, northCore + 0.157],
    c.edge,
  );
  abox(out, 'wall', [west, level, southCore], [east, roof, south], c.red);
  abox(out, 'wall', [west + 0.01, -0.33, north], [east, roof - 0.13, north + 0.19], c.white);
  windowWall(
    out,
    [east, northCore],
    [east, north],
    -0.32,
    level,
    c.white,
    [
      [1.06, 1.81, [[0.35, 2.1]]],
      [3.41, 4.51, [[0.39, 2.2]]],
    ],
    'glass',
    detail,
  );
  windowWall(
    out,
    [west, north],
    [west, northCore],
    -0.33,
    level,
    c.white,
    [
      [1.13, 1.89, [[0.61, 2.33]]],
      [3.46, 4.49, [[0.58, 2.38]]],
    ],
    'glass',
    detail,
  );
  abox(
    out,
    'wall',
    [west + 0.21, -0.29, north + 0.16],
    [east - 0.22, level, northCore - 0.14],
    c.dark,
  );
  abox(out, 'deck', [west - 0.035, level, north], [east + 0.025, roof, northCore + 0.035], c.edge);
}
function cheek(out, detail) {
  // The photographed left spring wall carries the return shutter under the roof, leaving the central opening clear.
  windowWall(
    out,
    [east, 2.736],
    [east, 0.97],
    deckY - 0.068,
    5.49,
    c.white,
    [[3.49, 4.54, [[0.25, 1.38]]]],
    'shutter',
    detail,
  );
  abox(out, 'wall', [east - 0.238, deckY - 0.076, 0.98], [east - 0.181, 5.43, 2.73], c.white);
  abox(out, 'wall', [west + 0.134, deckY - 0.07, 1.33], [west + 0.294, 5.52, 2.73], c.edge);
  const cap = [2.732, 0.966];
  quad4(
    out,
    'wall',
    [east, 5.49, cap[0]],
    [east, 5.49, cap[1]],
    [east, 5.74, cap[1]],
    [east, 5.53, cap[0]],
    c.white,
  );
  abox(
    out,
    'wall',
    [west - 0.006, -0.36, northCore - 0.17],
    [east + 0.005, 5.41, northCore - 0.023],
    c.white,
  );
}
function arch(out, detail) {
  // Thin reinforced shell over the open glazed-white bridge terrace. There is open air beneath its crown.
  const z0 = northCore - 0.13,
    z1 = southCore + 0.04,
    span = z1 - z0,
    steps = [7, 12, 20, 26][detail];
  const x0 = west - 0.033,
    x1 = east + 0.028;
  const cap = (z) => {
    const t = (z - z0) / span;
    return 5.5 + 0.59 * 4 * t * (1 - t);
  };
  for (let i = 0; i < steps; i++) {
    const z = z0 + span * (i / steps),
      Z = z0 + span * ((i + 1) / steps);
    const y = cap(z),
      Y = cap(Z),
      t = 0.19;
    quad4(out, 'deck', [x0, y, z], [x0, Y, Z], [x1, Y, Z], [x1, y, z], c.shade);
    quad4(out, 'deck', [x1, y - t, z], [x1, Y - t, Z], [x0, Y - t, Z], [x0, y - t, z], c.white);
    quad4(out, 'wall', [x1, y - t, z], [x1, y, z], [x1, Y, Z], [x1, Y - t, Z], c.white);
    quad4(out, 'wall', [x0, Y - t, Z], [x0, Y, Z], [x0, y, z], [x0, y - t, z], c.edge);
    if (detail >= 1)
      quad4(
        out,
        'wall',
        [x1 + 0.006, y - 0.037, z],
        [x1 + 0.006, y + 0.002, z],
        [x1 + 0.006, Y + 0.002, Z],
        [x1 + 0.006, Y - 0.037, Z],
        c.redShadow,
      );
  }
  abox(
    out,
    'deck',
    [west - 0.016, deckY - 0.183, northCore - 0.104],
    [east + 0.024, deckY, southCore + 0.031],
    c.concrete,
  );
  for (const x of [west, east - 0.18])
    abox(out, 'wall', [x, deckY - 0.093, northCore], [x + 0.182, 3.39, southCore], c.white);
  for (const [z, Z] of [
    [northCore - 0.087, northCore + 0.83],
    [southCore - 0.71, southCore + 0.06],
  ]) {
    abox(out, 'wall', [east - 0.79, deckY - 0.11, z], [east + 0.011, 5.4, Z], c.white);
    abox(out, 'wall', [west - 0.011, deckY - 0.11, z], [west + 0.61, 5.39, Z], c.white);
  }
  for (const [z, Z] of [
    [northCore, northCore + 0.43],
    [southCore - 0.41, southCore],
  ]) {
    abox(out, 'wall', [east - 0.37, -0.36, z], [east - 0.04, deckY - 0.18, Z], c.white);
    abox(out, 'wall', [west + 0.022, -0.34, z], [west + 0.35, deckY - 0.18, Z], c.edge);
  }
}
function caps(out, detail) {
  for (const [x, z] of [
    [0.91, 5.72],
    [-0.92, 7.01],
  ]) {
    abox(
      out,
      'chimney',
      [x - 0.19, roof - 0.16, z - 0.19],
      [x + 0.19, roof + 0.67, z + 0.19],
      c.brick,
    );
    if (detail >= 1)
      abox(
        out,
        'chimney',
        [x - 0.125, roof + 0.67, z - 0.125],
        [x + 0.125, roof + 0.91, z + 0.125],
        c.brick,
      );
    if (detail >= 2)
      abox(
        out,
        'chimney',
        [x - 0.164, roof + 0.89, z - 0.158],
        [x + 0.164, roof + 0.984, z + 0.158],
        c.redShadow,
      );
  }
}
function build(sink, detail) {
  const out = orient(sink);
  cores(out, detail);
  arch(out, detail);
  cheek(out, detail);
  caps(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
