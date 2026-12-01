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
  window: { slot: 'window', graph: 'window_sliding', roughness: 0.7 },
  shutter: { slot: 'trim', graph: 'metal_painted', roughness: 0.87 },
};
const c = {
  blue: rgb('7ea9bc'),
  blueDark: rgb('658c9f'),
  blueLight: rgb('94b9c9'),
  red: rgb('ad5342'),
  redDeep: rgb('9a4840'),
  ivory: rgb('e4ddd0'),
  edge: rgb('d3cebd'),
  frame: rgb('4d5856'),
  dark: rgb('75695c'),
  glass: rgb('6f8388'),
  roof: rgb('c0baab'),
};
const { u, v } = site.axes;
const W = ([x, y, z]) => [x * u[0] + z * v[0], y, x * u[1] + z * v[1]];
const orient = (out) => ({
  addQuad(s, r, p, n, uv, col) {
    out.addQuad(s, r, p.map(W), W(n), uv, col);
  },
  addTriangle(s, r, p, n, uv, col) {
    out.addTriangle(s, r, p.map(W), W(n), uv, col);
  },
});
const east = -6.25,
  west = 6.125,
  back = -2.67,
  front = 2.62,
  deckY = 2.72,
  roof = 5.45,
  step = -0.53;
function windowWall(out, x0, x1, ground, top, c0, openings, detail) {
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

function base(out, detail) {
  windowWall(
    out,
    [east, front],
    [2.18, front],
    -0.32,
    deckY,
    c.blue,
    [
      [
        0.73,
        1.53,
        [
          [0.76, 1.49],
          [3.42, 5.54],
        ],
      ],
    ],
    detail,
  );
  windowWall(
    out,
    [west, back],
    [east, back],
    -0.32,
    deckY,
    c.ivory,
    [
      [
        0.73,
        1.72,
        [
          [1.13, 3.51],
          [5.86, 7.28],
          [8.63, 10.79],
        ],
      ],
    ],
    detail,
  );
  windowWall(
    out,
    [east, back],
    [east, front],
    -0.32,
    deckY,
    c.blueDark,
    [[0.97, 1.84, [[1.15, 3.74]]]],
    detail,
  );
  abox(out, 'wall', [east + 0.14, -0.34, back + 0.195], [2.1, deckY - 0.09, front - 0.245], c.dark);
  abox(out, 'wall', [2.13, -0.34, back + 0.01], [west, deckY - 0.008, 0.12], c.ivory);
  windowWall(
    out,
    [2.13, 0.3],
    [west, 0.3],
    -0.32,
    deckY - 0.17,
    c.red,
    [
      [
        0.06,
        2.03,
        [
          [0.23, 1.6],
          [2.46, 3.33],
        ],
      ],
    ],
    detail,
  );
  abox(out, 'wall', [2.13, -0.35, 0.048], [west, deckY - 0.12, 0.108], c.redDeep);
  abox(out, 'deck', [2.1, -0.16, 0.23], [west, 0.05, front], c.roof);
  // The shaded entry is a genuine open recess. Its slim side post supports the projecting front deck.
  abox(out, 'wall', [west - 0.19, -0.31, front - 0.19], [west, deckY, front], c.ivory);
  abox(out, 'wall', [west - 0.17, -0.31, back], [west, deckY, 0.32], c.ivory);
  abox(
    out,
    'deck',
    [east - 0.017, deckY - 0.24, back],
    [west + 0.014, deckY, front - 0.014],
    c.blue,
  );
}
function upper(out, detail) {
  windowWall(
    out,
    [east, front],
    [step, front],
    deckY - 0.073,
    roof - 0.18,
    c.blue,
    [[3.27, 4.3, [[2.77, 3.84]]]],
    detail,
  );
  windowWall(
    out,
    [step, back],
    [east, back],
    deckY - 0.07,
    roof - 0.18,
    c.ivory,
    [
      [
        3.39,
        4.42,
        [
          [0.83, 2.17],
          [3.2, 4.63],
        ],
      ],
    ],
    detail,
  );
  windowWall(
    out,
    [east, back],
    [east, front],
    deckY - 0.08,
    roof - 0.18,
    c.blueDark,
    [[3.31, 4.34, [[1.18, 3.72]]]],
    detail,
  );
  windowWall(
    out,
    [step, front],
    [step, back],
    deckY - 0.07,
    roof - 0.18,
    c.ivory,
    [[deckY + 0.053, 4.84, [[2.76, 3.7]]]],
    detail,
  );
  abox(
    out,
    'wall',
    [east + 0.17, deckY, back + 0.24],
    [step - 0.24, roof - 0.18, front - 0.232],
    c.dark,
  );
  abox(
    out,
    'deck',
    [east - 0.027, roof - 0.27, back - 0.02],
    [step + 0.031, roof - 0.126, front - 0.009],
    c.roof,
  );
  for (const [z, Z] of [
    [back - 0.022, back + 0.135],
    [front - 0.083, front + 0.031],
  ])
    abox(out, 'wall', [east - 0.021, roof - 0.23, z], [step + 0.018, roof + 0.039, Z], c.blue);
  for (const x of [east, step - 0.13])
    abox(out, 'wall', [x, roof - 0.23, back], [x + 0.134, roof + 0.039, front], c.blue);
}
function pergola(out, detail) {
  const x0 = step - 0.02,
    x1 = west - 0.087,
    z0 = 0.42,
    z1 = front;
  const y = roof - 0.25;
  abox(out, 'wall', [x0, deckY - 0.11, z1 - 0.151], [west, deckY + 0.86, z1 + 0.022], c.blue);
  abox(out, 'wall', [x0, deckY - 0.092, back], [west, deckY + 0.68, back + 0.163], c.ivory);
  abox(out, 'wall', [west - 0.132, deckY - 0.1, back], [west, deckY + 0.76, z1], c.ivory);
  const posts = [x0 + 0.052, 3.04, west - 0.141];
  for (const [i, x] of posts.entries()) {
    abox(
      out,
      'wall',
      [x - 0.064, deckY + 0.82, z1 - 0.16],
      [x + 0.064, y + 0.02, z1 + 0.021],
      c.blue,
    );
    if (i !== 0)
      abox(out, 'wall', [x - 0.064, deckY, z0 - 0.06], [x + 0.064, y, z0 + 0.061], c.ivory);
  }
  abox(out, 'wall', [x0, y - 0.106, z1 - 0.17], [x1, y + 0.064, z1 + 0.024], c.blueLight);
  abox(out, 'wall', [x0, y - 0.09, z0 - 0.07], [x1, y + 0.054, z0 + 0.073], c.blue);
  for (const x of [x0, x1])
    abox(out, 'wall', [x - 0.064, y - 0.09, z0], [x + 0.065, y + 0.056, z1], c.blue);
  const columns = [3, 7, 11, 13][detail],
    rows = [2, 3, 5, 5][detail];
  for (let i = 1; i < columns; i++) {
    const x = x0 + ((x1 - x0) * i) / columns;
    abox(out, 'wall', [x - 0.039, y - 0.046, z0], [x + 0.04, y + 0.035, z1], c.blueLight);
  }
  for (let i = 1; i < rows; i++) {
    const z = z0 + ((z1 - z0) * i) / rows;
    abox(out, 'wall', [x0, y - 0.051, z - 0.035], [x1, y - 0.006, z + 0.035], c.blueLight);
  }
}
function build(sink, detail) {
  const out = orient(sink);
  base(out, detail);
  upper(out, detail);
  pergola(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
