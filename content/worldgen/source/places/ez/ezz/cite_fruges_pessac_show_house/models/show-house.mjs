import {
  abox,
  fbox,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.91 },
  deck: { slot: 'roof', graph: 'concrete_plain', roughness: 0.94 },
  glass: { slot: 'window', graph: 'window_sliding', roughness: 0.71 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.84 },
};
const c = {
  orange: rgb('bd563e'),
  orangeDeep: rgb('a54a36'),
  mint: rgb('91beaa'),
  mintLight: rgb('a4cdb8'),
  cream: rgb('dfdbca'),
  stone: rgb('d0cbbb'),
  white: rgb('e9e5d8'),
  lip: rgb('b66e56'),
  frame: rgb('624b42'),
  greenGlass: rgb('627b78'),
  glass: rgb('6b7f89'),
  dark: rgb('655f55'),
  plaster: rgb('d3c9b2'),
  roof: rgb('a79c87'),
};
const { u, v } = site.axes;
const W = ([x, y, z]) => [u[0] * x + v[0] * z, y, u[1] * x + v[1] * z];
const rotate = (out) => ({
  addQuad(slot, ref, points, n, uv, clr) {
    out.addQuad(slot, ref, points.map(W), W(n), uv, clr);
  },
  addTriangle(slot, ref, points, n, uv, clr) {
    out.addTriangle(slot, ref, points.map(W), W(n), uv, clr);
  },
});
const a = -3.93,
  b = 3.885,
  n = -2.62,
  s = 1.53,
  terrace = 8.2;
function wall(out, frame, y0, y1, shade, windows, detail) {
  const F = wallFace(...frame),
    end = F.length;
  const face = (start, stop, low, high, d, col = shade) =>
    quad4(
      out,
      'wall',
      F.P(start, low, d),
      F.P(stop, low, d),
      F.P(stop, high, d),
      F.P(start, high, d),
      col,
    );
  let y = y0;
  for (const row of windows) {
    const [lo, hi, start, stop] = row;
    face(0, end, y, lo, 0);
    face(0, start, lo, hi, 0);
    face(stop, end, lo, hi, 0);
    const d = 0.158;
    const p = (x, y, depth) => F.P(x, y, depth);
    quad4(
      out,
      'wall',
      p(start, lo, 0),
      p(start, lo, -d),
      p(start, hi, -d),
      p(start, hi, 0),
      c.cream,
    );
    quad4(out, 'wall', p(stop, lo, 0), p(stop, hi, 0), p(stop, hi, -d), p(stop, lo, -d), c.cream);
    quad4(out, 'wall', p(start, lo, -d), p(start, lo, 0), p(stop, lo, 0), p(stop, lo, -d), c.cream);
    quad4(out, 'wall', p(stop, hi, -d), p(stop, hi, 0), p(start, hi, 0), p(start, hi, -d), c.cream);
    const glass = [
      p(start + 0.044, lo + 0.042, -d),
      p(stop - 0.044, lo + 0.042, -d),
      p(stop - 0.044, hi - 0.041, -d),
      p(start + 0.044, hi - 0.041, -d),
    ];
    out.addQuad(
      'glass',
      'metric:uv',
      glass,
      [F.normal[0], 0, F.normal[1]],
      [
        [0.15, 0.18],
        [0.85, 0.18],
        [0.85, 0.81],
        [0.15, 0.81],
      ],
      row[4] ?? c.glass,
    );
    fbox(out, 'metal', F, start, stop, lo + 0.022, lo + 0.066, -d - 0.012, -d + 0.014, c.frame);
    fbox(out, 'metal', F, start, stop, hi - 0.056, hi - 0.015, -d - 0.012, -d + 0.014, c.frame);
    if (detail > 0) {
      const count = Math.max(1, Math.round((stop - start) / (detail === 1 ? 1.35 : 1.04)));
      for (let i = 0; i <= count; i++) {
        const x = start + 0.028 + (i * (stop - start - 0.056)) / count;
        fbox(
          out,
          'metal',
          F,
          x - 0.021,
          x + 0.021,
          lo + 0.053,
          hi - 0.048,
          -d - 0.012,
          -d + 0.014,
          c.frame,
        );
      }
      fbox(out, 'wall', F, start - 0.044, stop + 0.044, lo - 0.049, lo + 0.024, -d, 0.029, c.cream);
    }
    y = hi;
  }
  if (y1 > y) face(0, end, y, y1, 0);
}
function structure(out, detail) {
  // The east curtain contains physically open reveals for the two original ribbon windows and lower museum entrance.
  const front = [
    [b, s],
    [b, n],
  ];
  wall(
    out,
    front,
    -0.34,
    terrace,
    c.orange,
    [
      [0.23, 2.19, 0.68, 1.62, c.greenGlass],
      [3.49, 4.45, 0.47, 3.78],
      [6.17, 7.2, 0.44, 3.76],
    ],
    detail,
  );
  // The adjoining house touches this blind western party wall.
  wall(
    out,
    [
      [a, n],
      [a, s],
    ],
    -0.34,
    terrace,
    c.plaster,
    [],
    detail,
  );
  wall(
    out,
    [
      [b, n],
      [a, n],
    ],
    -0.34,
    terrace,
    c.white,
    [
      [1.33, 2.0, 1.82, 3.61, c.greenGlass],
      [3.62, 4.61, 1.14, 6.65],
      [6.06, 7.05, 1.16, 6.65],
    ],
    detail,
  );
  wall(
    out,
    [
      [a, s],
      [b, s],
    ],
    -0.34,
    terrace,
    c.mint,
    [
      [1.03, 2.03, 0.63, 2.86, c.greenGlass],
      [3.72, 4.64, 0.53, 1.49, c.greenGlass],
      [5.24, 7.1, 0.55, 1.49, c.greenGlass],
    ],
    detail,
  );
  abox(
    out,
    'deck',
    [a - 0.015, terrace - 0.38, n - 0.015],
    [b - 0.007, terrace, s + 0.022],
    c.stone,
  );
  abox(out, 'wall', [a, -0.34, s], [b, 0.13, 2.55], c.mintLight);
  abox(out, 'wall', [b - 0.19, -0.34, s], [b + 0.002, terrace + 0.22, 2.63], c.orange);
  abox(
    out,
    'wall',
    [a + 0.06, terrace - 0.17, s - 0.12],
    [3.32, terrace + 0.31, s + 0.022],
    c.mintLight,
  );
  abox(out, 'deck', [b - 0.31, 0.01, 0.06], [b + 0.16, 0.113, 0.94], c.stone);
}
function slopeBox(out, slot, x, X, y, Y, z, Z, depth, color) {
  const a = [x, y, z],
    b = [x, y, Z],
    c = [X, Y, Z],
    d = [X, Y, z];
  const floor = ([x, y, z]) => [x, y - depth, z];
  quad4(out, slot, a, b, c, d, color);
  quad4(out, slot, floor(a), floor(d), floor(c), floor(b), color);
  quad4(out, slot, floor(a), a, d, floor(d), color);
  quad4(out, slot, floor(b), floor(c), c, b, color);
  quad4(out, slot, floor(a), floor(b), b, a, color);
  quad4(out, slot, floor(d), d, c, floor(c), color);
}
function staircase(out, detail) {
  const start = -3.47,
    end = 3.38,
    z0 = 1.57,
    z1 = 2.54,
    y0 = 5.17,
    high = terrace;
  const steps = [4, 9, 17, 18][detail];
  const low = y0 - 0.27,
    top = high - 0.28;
  const a = [start, low, z0],
    b = [end, top, z0],
    c0 = [end, top, z1],
    d = [start, low, z1];
  quad4(out, 'deck', a, b, c0, d, c.white);
  for (let i = 0; i < steps; i++) {
    const x = start + ((end - start) * i) / steps,
      X = start + ((end - start) * (i + 1)) / steps;
    const y = y0 + ((high - y0) * (i + 1)) / steps,
      underside = low + ((top - low) * i) / steps;
    abox(out, 'deck', [x, underside, z0], [X, y, z1], c.white, { bottom: false });
  }
  slopeBox(
    out,
    'deck',
    start - 0.025,
    end,
    y0 + 0.065,
    high + 0.03,
    z1 - 0.1,
    z1 + 0.005,
    0.39,
    c.white,
  );
  abox(out, 'deck', [a[0] - 0.42, y0 - 0.27, z0], [start + 0.015, y0, z1], c.white);
  abox(out, 'deck', [end - 0.02, high - 0.31, z0], [3.89, high + 0.011, z1], c.cream);
  if (detail >= 1) {
    slopeBox(out, 'metal', start, end, y0 + 0.847, high + 0.847, 2.548, 2.583, 0.044, c.frame);
    for (const t of [0, 0.21, 0.42, 0.63, 0.84, 1]) {
      const x = start + (end - start) * t,
        y = y0 + (high - y0) * t;
      abox(out, 'metal', [x - 0.021, y - 0.018, 2.54], [x + 0.021, y + 0.812, 2.582], c.frame);
    }
  }
}
function roof(out, detail) {
  const roofZ = 2.62;
  abox(out, 'wall', [a, terrace, n], [a + 0.19, terrace + 2.49, roofZ], c.cream);
  abox(
    out,
    'deck',
    [a - 0.02, terrace + 2.46, n - 0.035],
    [-0.51, terrace + 2.69, roofZ + 0.015],
    c.cream,
  );
  abox(out, 'wall', [a, terrace, roofZ - 0.18], [-1.64, terrace + 2.47, roofZ], c.mint);
  abox(out, 'wall', [a, terrace, n], [-1.69, terrace + 2.47, n + 0.19], c.cream);
  abox(out, 'wall', [-0.73, terrace, n], [b + 0.063, terrace + 0.34, n + 0.156], c.cream);
  abox(out, 'wall', [b - 0.145, terrace, n], [b + 0.067, terrace + 0.42, roofZ], c.orangeDeep);
  for (const z of [n + 0.09, -1.29, 0.11, 1.42, roofZ - 0.07]) {
    abox(
      out,
      'wall',
      [b - 0.136, terrace + 0.39, z - 0.062],
      [b + 0.068, terrace + 1.16, z + 0.062],
      c.orange,
    );
  }
  abox(
    out,
    'metal',
    [b - 0.141, terrace + 1.12, n],
    [b + 0.068, terrace + 1.18, roofZ],
    c.orangeDeep,
  );
  for (const z of [n + 0.065, s + 0.005]) {
    abox(
      out,
      'metal',
      [-1.86, terrace + 1.12, z - 0.037],
      [z > 0 ? 3.29 : b - 0.06, terrace + 1.18, z + 0.037],
      c.orangeDeep,
    );
    for (const x of [-1.8, 0.11, 1.91, z > 0 ? 3.24 : 3.79])
      abox(
        out,
        'metal',
        [x - 0.025, terrace + 0.29, z - 0.024],
        [x + 0.025, terrace + 1.14, z + 0.024],
        c.orangeDeep,
      );
  }
  if (detail >= 1) {
    for (const y of [8.79, 8.97, 9.13]) {
      abox(out, 'metal', [b - 0.036, y, n], [b - 0.015, y + 0.017, roofZ], c.frame);
      for (const z of [n + 0.078, s + 0.005])
        abox(
          out,
          'metal',
          [-1.86, y, z - 0.012],
          [z > 0 ? 3.29 : b - 0.019, y + 0.017, z + 0.012],
          c.frame,
        );
    }
    abox(
      out,
      'wall',
      [a + 0.8, terrace + 2.6, n + 0.57],
      [a + 1.06, terrace + 3.21, n + 0.85],
      c.white,
    );
  }
}

function build(sink, detail) {
  const out = rotate(sink);
  structure(out, detail);
  abox(out, 'wall', [a + 0.24, 0.18, n + 0.248], [b - 0.239, terrace - 0.381, s - 0.252], c.dark);
  staircase(out, detail);
  roof(out, detail);
  abox(out, 'wall', [b - 0.001, terrace - 0.37, s], [b + 0.011, terrace + 0.27, 2.625], c.orange);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
