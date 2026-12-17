import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  rock: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.97 },
  carved: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.91 },
  floor: { slot: 'foundation', graph: 'stone_limestone', roughness: 0.96 },
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.98 },
};
const [rock, litRock, shadeRock, golden, coarse, plaster, earth] = [
  'b8a683',
  'c7b798',
  '8b765c',
  'c6ae83',
  '9d8768',
  'b6a78f',
  'ad9d7f',
].map(rgb);
const mainFloor = -3.54,
  beamBottom = -0.81,
  beamUpper = -0.47;
const east = site.axes.east,
  south = site.axes.south;
const P = (x, y, z) => [east[0] * x + south[0] * z, y, east[1] * x + south[1] * z];
const XZ = (x, z) => {
  const [a, , b] = P(x, 0, z);
  return [a, b];
};
const rect = (a, b, c, d) =>
  [
    [a, c],
    [a, d],
    [b, d],
    [b, c],
  ].map((q) => XZ(...q));
const fill = (o, s, path, y0, y1, tint) =>
  extrude(withFootprintCaps(o), s, outwardRing(path), y0, y1, tint, { bottom: true });
const block = (o, s, a, b, c, d, lo, hi, k) => fill(o, s, rect(a, b, c, d), lo, hi, k);
const face = (a, b) => wallFace(XZ(...a), XZ(...b));
const faceBox = (o, s, f, a, b, lo, hi, d0, d1, k) =>
  fbox(o, s, f, a, b, lo, hi, d0, d1, k, { bottom: true });
const sample = (s, p) =>
  (((Math.imul(s + 17, 685327913) ^ Math.imul(p + 23, 1299721)) >>> 0) % 601) / 600;
// The open aperture is the mapped rim and covered-route bound inset 1 m (site-controls apertureBox).
const [x0, x1, z0, z1] = site.apertureBox;
const [west, eastWall, north, southWall] = [-5.87, 5.69, -5.43, 5.42];

function paver(out, a, b, c, d, y, tint = earth) {
  quad4(out, 'floor', P(a, y, c), P(a, y, d), P(b, y, d), P(b, y, c), tint);
}

function courtyardFloor(out, level) {
  paver(out, west, eastWall, north, southWall, mainFloor);
  for (const [a, b, c, d] of [
    [x0 - 0.3, x1 + 0.3, z0 - 0.41, z0 - 0.02],
    [x0 - 0.32, x1 + 0.32, z1 + 0.02, z1 + 0.41],
    [x0 - 0.42, x0 + 0.007, z0 - 0.029, z1 + 0.031],
    [x1 - 0.006, x1 + 0.42, z0 - 0.029, z1 + 0.031],
  ])
    paver(out, a, b, c, d, mainFloor + 0.045, rock);
  if (level < 2) return;
  for (const [a, b, c, d] of [
    [x0 - 0.91, x0 - 0.57, -0.88, 1.61],
    [x1 + 0.57, x1 + 0.94, -1.28, 1.45],
    [-2.3, -0.61, z1 + 0.54, z1 + 0.99],
  ])
    paver(out, a, b, c, d, mainFloor + 0.012, coarse);
  for (const [a, b] of [
    [-0.47, 1.29],
    [1.26, 2.56],
    [-2.44, -0.59],
  ])
    beam(
      out,
      'rock',
      P(a, mainFloor + 0.011, 0.63),
      P(b, mainFloor + 0.013, 0.65),
      0.019,
      0.018,
      coarse,
    );
}

function post(out, x, z, level, seed) {
  const y = mainFloor + 0.043,
    n = [8, 12, 20, 32][level];
  const rings =
    level < 2
      ? [
          [y, 0.303],
          [beamBottom - 0.185, 0.255],
        ]
      : [
          [y, 0.303],
          [y + 0.87, 0.306],
          [y + 0.895, 0.298],
          [y + 1.71, 0.283],
          [y + 1.735, 0.277],
          [beamBottom - 0.185, 0.255],
        ];
  const point = ([h, r], i) => {
    const a = (i * 2 * Math.PI) / n,
      flute = level >= 2 && i % 2 ? 0.91 : 1;
    return P(x + r * flute * Math.cos(a), h, z + r * flute * Math.sin(a));
  };
  for (let j = 1; j < rings.length; j++)
    for (let i = 0; i < n; i++) {
      const u = point(rings[j - 1], i),
        v = point(rings[j - 1], i + 1),
        w = point(rings[j], i),
        t = point(rings[j], i + 1);
      const tint = golden.map((c) => c * (0.93 + 0.1 * sample(seed, i) + (j % 3) * 0.017));
      quad4(out, 'carved', u, w, t, v, tint);
    }
  if (level > 0)
    block(
      out,
      'carved',
      x - 0.294,
      x + 0.294,
      z - 0.29,
      z + 0.29,
      beamBottom - 0.21,
      beamBottom - 0.07,
      golden,
    );
  block(
    out,
    'carved',
    x - 0.376,
    x + 0.376,
    z - 0.366,
    z + 0.366,
    beamBottom - 0.081,
    beamBottom + 0.025,
    litRock,
  );
}

function cornice(out, level) {
  const apert = [
    face([x0, z0], [x1, z0]),
    face([x1, z0], [x1, z1]),
    face([x1, z1], [x0, z1]),
    face([x0, z1], [x0, z0]),
  ];
  for (const [i, f] of apert.entries()) {
    faceBox(out, 'carved', f, -0.03, f.length + 0.03, beamBottom, beamUpper, -0.29, 0.223, golden);
    faceBox(out, 'carved', f, -0.048, f.length + 0.048, beamUpper, -0.18, -0.27, 0.195, golden);
    faceBox(out, 'carved', f, -0.06, f.length + 0.06, -0.18, -0.077, -0.32, 0.272, litRock);
    if (level === 0) continue;
    const count = i % 2 ? 7 : 8;
    for (let n = 0; n < count; n++) {
      const u = ((n + 0.48) * f.length) / count;
      faceBox(out, 'carved', f, u - 0.16, u + 0.16, -0.49, -0.151, 0.189, 0.229, golden);
      if (level > 1)
        for (const a of [-0.1, 0, 0.1])
          faceBox(
            out,
            'carved',
            f,
            u + a - 0.025,
            u + a + 0.025,
            -0.48,
            -0.16,
            0.225,
            0.27,
            litRock,
          );
    }
  }
}

function clippedApron(out, level) {
  // The rock bridge above the four porticoes shares an edge grid around the opening.
  // Match the sampled outside grade and preserve a shallow broken rim at the cut stone.
  const subdivide = (a, b, count) =>
    Array.from({ length: count }, (_, i) => a + ((b - a) * i) / count);
  const bands = [1, 2, 3, 4][level];
  const lanes = level === 0 ? 1 : bands * 2 + 1;
  const xs = [
    ...subdivide(west, x0, bands),
    ...subdivide(x0, x1, lanes),
    ...subdivide(x1, eastWall, bands),
    eastWall,
  ];
  const zs = [
    ...subdivide(north, z0, bands),
    ...subdivide(z0, z1, lanes),
    ...subdivide(z1, southWall, bands),
    southWall,
  ];
  const high = (x, z) => {
    const edge = Math.min(x - west, eastWall - x, z - north, southWall - z);
    const shade = Math.min(Math.max(edge, 0), 1);
    return (
      x * 0.033 +
      shade * (0.09 + 0.062 * Math.sin(x * 1.67 + z * 1.38) + 0.042 * Math.sin(x * 2.21 - z * 2.04))
    );
  };
  const at = (i, j, y = high(xs[i], zs[j])) => P(xs[i], y, zs[j]);
  const faceSide = (a, b) =>
    quad4(out, 'rock', [a[0], -0.29, a[2]], [b[0], -0.29, b[2]], b, a, rock);
  block(out, 'rock', west, x0, north, southWall, beamUpper, -0.281, rock);
  block(out, 'rock', x1, eastWall, north, southWall, beamUpper, -0.281, rock);
  block(out, 'rock', x0, x1, north, z0, beamUpper, -0.281, rock);
  block(out, 'rock', x0, x1, z1, southWall, beamUpper, -0.281, rock);
  for (let i = 1; i < xs.length; i++) {
    for (let j = 1; j < zs.length; j++) {
      const innerX = xs[i - 1] >= x0 && xs[i] <= x1;
      const innerZ = zs[j - 1] >= z0 && zs[j] <= z1;
      if (innerX && innerZ) continue;
      const a = at(i - 1, j - 1),
        b = at(i - 1, j),
        c = at(i, j),
        d = at(i, j - 1);
      const first = litRock.map((k) => k * (0.92 + 0.095 * sample(i, j)));
      const second = litRock.map((k) => k * (0.93 + 0.08 * sample(i + 2, j + 4)));
      tri(out, 'rock', a, b, c, first);
      tri(out, 'rock', a, c, d, second);
      if (i === 1 || (xs[i - 1] === x1 && innerZ)) faceSide(a, b);
      if (i === xs.length - 1 || (xs[i] === x0 && innerZ)) faceSide(c, d);
      if (j === 1 || (zs[j - 1] === z1 && innerX)) faceSide(d, a);
      if (j === zs.length - 1 || (zs[j] === z0 && innerX)) faceSide(b, c);
    }
  }
}

function wallWithDoors(out, axis, k, a, b, portals) {
  let left = a;
  const wall = (p, q, lo, hi) =>
    axis === 'z'
      ? block(out, 'rock', p, q, k - 0.18, k + 0.18, lo, hi, rock)
      : block(out, 'rock', k - 0.18, k + 0.18, p, q, lo, hi, rock);
  for (const [p, q, h] of portals) {
    if (p > left) wall(left, p, mainFloor, -0.215);
    if (h < -0.215) wall(p, q, h, -0.215);
    left = q;
  }
  if (left < b) wall(left, b, mainFloor, -0.215);
}

function westAndEastChambers(out, level) {
  wallWithDoors(out, 'x', west, north, southWall, [
    [-5.1, -3.13, -0.69],
    [-0.63, 1.1, -1.45],
  ]);
  wallWithDoors(out, 'x', eastWall, north, southWall, [[-1.54, 0.77, -1.26]]);
  wallWithDoors(out, 'z', north, west, eastWall, []);
  wallWithDoors(out, 'z', southWall, west, eastWall, []);
  for (const [side, k, en, lo, hi] of [
    [-1, west, -8.01, -0.62, 1.09],
    [1, eastWall, 8.21, -1.53, 0.76],
  ]) {
    const a = Math.min(k, en),
      b = Math.max(k, en);
    paver(out, a, b, lo, hi, mainFloor + 0.008);
    for (const z of [lo - 0.16, hi + 0.16])
      block(
        out,
        side < 0 ? 'plaster' : 'rock',
        a,
        b,
        z - 0.15,
        z + 0.15,
        mainFloor,
        -1.12,
        side < 0 ? plaster : shadeRock,
      );
    if (level < 2) {
      block(out, 'rock', en - 0.12, en + 0.12, lo, hi, mainFloor, -0.92, shadeRock);
      continue;
    }
    const n = level === 3 ? 12 : 7,
      r = (hi - lo) * 0.5,
      mid = (hi + lo) * 0.5;
    for (let i = 0; i < n; i++) {
      const U = (2 * i) / n - 1,
        V = (2 * (i + 1)) / n - 1;
      const u = mid + U * r,
        v = mid + V * r;
      const height = (t) => -1.77 + 0.67 * Math.sqrt(1 - t * t);
      quad4(
        out,
        'rock',
        P(a, height(U), u),
        P(b, height(U), u),
        P(b, height(V), v),
        P(a, height(V), v),
        shadeRock,
      );
    }
    if (side < 0) {
      for (const z of [-0.61, 0.02, 0.67, 1.02])
        block(out, 'plaster', en - 0.1, en + 0.12, z - 0.09, z + 0.09, mainFloor, -1.53, plaster);
      block(out, 'plaster', en - 0.11, en + 0.124, lo, hi, -1.85, -1.03, plaster);
    } else block(out, 'rock', en - 0.11, en + 0.12, lo, hi, mainFloor, -1.14, shadeRock);
  }
  if (level > 0) {
    const f = face([west, north + 0.175], [eastWall, north + 0.175]);
    faceBox(
      out,
      'rock',
      f,
      5.41,
      6.09,
      mainFloor + 1.46,
      mainFloor + 1.98,
      0.005,
      0.127,
      shadeRock,
    );
    block(out, 'rock', -0.51, 0.48, z0 - 0.62, z0 - 0.16, mainFloor, mainFloor + 0.94, coarse);
  }
  if (level >= 2) {
    const x = -4.67,
      z = -4.2,
      w = 0.37;
    for (const [a, b, c, d] of [
      [x - w, x + w, z - w - 0.14, z - w],
      [x - w, x + w, z + w, z + w + 0.14],
      [x - w - 0.14, x - w, z - w, z + w],
      [x + w, x + w + 0.14, z - w, z + w],
    ])
      block(out, 'carved', a, b, c, d, mainFloor - 0.25, mainFloor + 0.11, litRock);
  }
}

function steps(out, level) {
  const [a, b] = site.stairPlan,
    left = a[0],
    right = b[0],
    z = (a[1] + b[1]) * 0.5;
  const start = -0.305,
    end = -2.95,
    n = [7, 9, 12, 12][level];
  for (let i = 0; i < n; i++) {
    const u = left + ((right - left) * i) / n,
      v = left + ((right - left) * (i + 1)) / n;
    const top = start + ((end - start) * i) / (n - 1),
      low = top - 0.28;
    block(out, 'carved', u, v + 0.004, z - 0.69, z + 0.69, low, top, i % 3 === 2 ? rock : golden);
  }
  for (const s of [-1, 1]) {
    const lo = z + s * 0.69,
      hi = z + s * 0.97;
    block(
      out,
      'rock',
      left,
      right + 0.02,
      Math.min(lo, hi),
      Math.max(lo, hi),
      mainFloor,
      -0.289,
      rock,
    );
  }
  block(out, 'rock', left + 0.89, west + 0.1, z - 0.97, z + 0.97, -0.69, -0.15, rock);
  const landing = west + 0.62;
  for (let i = 0; i < 3; i++) {
    const a = right + ((landing - right) * i) / 3,
      b = right + ((landing - right) * (i + 1)) / 3;
    block(
      out,
      'carved',
      a,
      b + 0.003,
      z - 0.64,
      z + 0.64,
      mainFloor - 0.06,
      end + ((mainFloor - end) * (i + 1)) / 3,
      golden,
    );
  }
}

function build(out, level) {
  courtyardFloor(out, level);
  const xs = [x0, x0 + (x1 - x0) / 3, x1 - (x1 - x0) / 3, x1],
    zs = [z0, z0 + (z1 - z0) / 3, z1 - (z1 - z0) / 3, z1];
  for (const [j, z] of zs.entries())
    for (const [i, x] of xs.entries())
      if (i === 0 || i === 3 || j === 0 || j === 3) post(out, x, z, level, i + j * 4);
  cornice(out, level);
  clippedApron(out, level);
  westAndEastChambers(out, level);
  steps(out, level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
