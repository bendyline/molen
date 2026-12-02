import {
  abox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'stone_granite', roughness: 0.9 },
  deck: { slot: 'wall', graph: 'concrete_plain', roughness: 0.85 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.8 },
  arch: { slot: 'trim', graph: 'metal_painted', roughness: 0.7 },
};

const stone = rgb('b0a894');
const grayStone = rgb('8f9585');
const deck = rgb('c1bba8');
const interior = rgb('e0d2ad');
const mint = rgb('78b7ab');
const trim = rgb('8bcbc0');
const accent = ['b85e63', 'cb9051', 'c9af53', '63956b', '607da3', '80689f'].map(rgb);
const tau = 2 * Math.PI;

function slab(out, radiusX, radiusZ, centerZ, y0, y1, count, color, cap) {
  for (let i = 0; i < count; i++) {
    const a = (tau * i) / count,
      b = (tau * (i + 1)) / count;
    const x0 = radiusX * Math.cos(a),
      z0 = centerZ + radiusZ * Math.sin(a);
    const x1 = radiusX * Math.cos(b),
      z1 = centerZ + radiusZ * Math.sin(b);
    quad4(out, 'base', [x0, y0, z0], [x0, y1, z0], [x1, y1, z1], [x1, y0, z1], color);
    tri(out, 'deck', [0, y1, centerZ], [x1, y1, z1], [x0, y1, z0], cap);
    tri(out, 'base', [0, y0, centerZ], [x0, y0, z0], [x1, y0, z1], color);
  }
}

function make(out, detail) {
  const segmentCount = detail === 0 ? 16 : detail === 1 ? 24 : 40;
  const archCenter = 1.42;
  const rows = [
    [3.92, 15.5, 12.54],
    [0, 15.43, 12.3],
    [-3.68, 14.4, 11.68],
    [-6.95, 12.7, 10.52],
    [-10.4, 10.2, 8.67],
    [-13.57, 6.96, 6.38],
    [-16.32, 3.95, 3.69],
    [-17.6, 0.8, 1.54],
  ];
  const resolution = detail === 0 ? [0, 2, 4, 6, 7] : rows.map((_, index) => index);
  const contour = (i, j, scale = 1) => {
    const [z, radiusX, radiusY] = rows[i];
    const a = (Math.PI * j) / segmentCount;
    return [-Math.cos(a) * radiusX * scale, archCenter + Math.sin(a) * radiusY * scale, z];
  };
  slab(out, 16.1, 12.5, -5.3, 0, 1.42, detail === 0 ? 16 : 36, grayStone, stone);
  abox(out, 'deck', [-14.96, 1.4, -4.18], [14.96, 1.63, 4.2], deck);
  abox(out, 'base', [-6.8, 0, 5.52], [6.8, 0.46, 8.68], grayStone);
  abox(out, 'base', [-6.6, 0.23, 4.7], [6.6, 0.86, 7.81], stone);
  abox(out, 'base', [-6.3, 0.59, 4.39], [6.3, 1.25, 6.91], stone);
  abox(out, 'base', [-6, 0.97, 3.51], [6, 1.48, 6.06], deck);
  abox(out, 'deck', [-1.35, 0.03, -18.2], [1.35, 3.72, -15.77], interior);

  for (let k = 1; k < resolution.length; k++) {
    const i = resolution[k - 1],
      next = resolution[k];
    for (let j = 0; j < segmentCount; j++) {
      const start = contour(i, j),
        end = contour(i, j + 1);
      const startRear = contour(next, j),
        endRear = contour(next, j + 1);
      const paint = accent[Math.min(5, Math.floor((k * 6) / resolution.length))];
      quad4(out, 'roof', start, end, endRear, startRear, paint);
      quad4(
        out,
        'roof',
        contour(i, j + 1, 0.963),
        contour(i, j, 0.963),
        contour(next, j, 0.963),
        contour(next, j + 1, 0.963),
        interior,
      );
    }
  }

  for (let j = 0; j < segmentCount; j++) {
    const left = contour(0, j),
      right = contour(0, j + 1);
    const face = (v) => [v[0], v[1], v[2] + 0.18];
    quad4(
      out,
      'arch',
      face(left),
      face(contour(0, j, 0.913)),
      face(contour(0, j + 1, 0.913)),
      face(right),
      trim,
    );
    quad4(
      out,
      'arch',
      face(contour(0, j, 0.913)),
      contour(0, j, 0.963),
      contour(0, j + 1, 0.963),
      face(contour(0, j + 1, 0.913)),
      mint,
    );
    quad4(out, 'arch', left, face(left), face(right), right, mint);
    if (j % (detail === 0 ? 4 : 3) !== 0 || j === 0 || j + 2 >= segmentCount) continue;
    const low = face(contour(0, j, 0.826));
    tri(out, 'arch', face(contour(0, j, 0.915)), low, face(contour(0, j + 1, 0.915)), mint);
  }

  for (const side of [-1, 1]) {
    const left = side < 0 ? -15.62 : 14.65;
    const right = side < 0 ? -14.65 : 15.62;
    abox(out, 'arch', [left, 1.41, -3.9], [right, 4.78, 4.13], trim);
    for (const [i, color] of accent.entries()) {
      const z = 3.82 - 0.44 * i;
      abox(out, 'arch', [left - 0.015, 1.45, z], [right + 0.015, 4.76, z + 0.21], color);
    }
    if (detail > 0) {
      const x = side * 12.99;
      abox(out, 'deck', [x - 0.84, 1.63, 2.22], [x + 0.84, 4.2, 3.02], interior);
    }
  }
}
export const buildSkyline = (out) => make(out, 0);
export const buildDistrict = (out) => make(out, 1);
export const buildMaster = (out) => make(out, 2);
