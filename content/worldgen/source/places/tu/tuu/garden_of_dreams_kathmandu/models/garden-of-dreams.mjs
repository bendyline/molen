import {
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { box, profile } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'plaster_lime', roughness: 0.93 },
  trim: { slot: 'trim', graph: 'stone_sandstone', roughness: 0.89 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.92 },
  paving: { slot: 'foundation', graph: 'stone_sandstone', roughness: 0.96 },
  water: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.42 },
  shade: { slot: 'wall', localRef: 'palette:#ffffff', roughness: 0.93 },
};
const cream = rgb('e3d4b8'),
  pale = rgb('ebddc2'),
  stone = rgb('b5a28a');
const roof = rgb('ac6f57'),
  path = rgb('b6a68f'),
  dark = rgb('635e4c');
const water = rgb('6e887d'),
  grass = rgb('87946b');
const point = (r, a, x, y, z) => [x + r * Math.cos(a), y, z + r * Math.sin(a)];

function recess(out, x, z, y, r, h, n) {
  const e = y + h * 0.57;
  quad4(out, 'shade', [x - r, y, z], [x + r, y, z], [x + r, e, z], [x - r, e, z], dark);
  for (let i = 0; i < n; i++) {
    const a = (Math.PI * i) / n,
      b = (Math.PI * (i + 1)) / n;
    tri(
      out,
      'shade',
      [x, e, z],
      [x + r * Math.cos(a), e + h * 0.43 * Math.sin(a), z],
      [x + r * Math.cos(b), e + h * 0.43 * Math.sin(b), z],
      dark,
    );
  }
}
function column(out, x, z, y, top, r, n) {
  profile(
    out,
    [
      [y, r * 1.21, r * 1.21],
      [y + 0.15, r * 1.2, r * 1.2, 'trim', stone],
      [y + 0.26, r, r, 'stone', pale],
      [top - 0.14, r * 0.89, r * 0.89, 'stone', pale],
      [top, r * 1.19, r * 1.19, 'trim', pale],
    ],
    n,
    [x, z],
  );
}
function dome(out, x, z, y, r, h, n) {
  profile(
    out,
    [
      [y, r, r],
      [y + 0.31, r, r, 'trim', pale],
      [y + 0.73, r * 0.95, r * 0.95, 'roof', roof],
      [y + h * 0.45, r * 0.87, r * 0.87, 'roof', roof],
      [y + h * 0.72, r * 0.61, r * 0.61, 'roof', roof],
      [y + h * 0.88, r * 0.29, r * 0.29, 'roof', roof],
      [y + h, r * 0.06, r * 0.06, 'trim', stone],
    ],
    n,
    [x, z],
  );
}
function mainPavilion(out, tier) {
  const x = 0,
    z = 0;
  box(out, 'paving', [x - 14.76, 0, z - 7.49], [x + 14.76, 0.56, z + 7.5], path);
  box(out, 'stone', [x - 12.96, 0.55, z - 6.42], [x + 12.96, 6.24, z + 3.25], cream);
  box(out, 'stone', [x - 5.65, 6.19, z - 5.82], [x + 5.65, 7.36, z + 3.61], cream);
  box(out, 'trim', [x - 13.17, 6.14, z - 6.6], [x + 13.17, 6.54, z + 5.8], pale);
  const n = tier === 2 ? 24 : tier === 1 ? 12 : 8;
  dome(out, x, z - 0.63, 7.35, 4.81, 3.83, n);
  for (const off of [-10.73, -5.45, 5.45, 10.73]) {
    if (tier) column(out, x + off, z + 5.19, 0.57, 6.29, 0.37, tier === 2 ? 9 : 6);
    else
      box(out, 'stone', [x + off - 0.31, 0.57, z + 4.88], [x + off + 0.31, 6.29, z + 5.5], cream);
  }
  if (tier) {
    recess(out, x, z + 3.28, 0.64, 2.51, 5.21, tier === 2 ? 14 : 6);
    for (const dx of [-8.13, 8.13])
      recess(out, x + dx, z + 3.277, 1.28, 1.33, 3.98, tier === 2 ? 11 : 5);
    for (let i = 0; i < 3; i++)
      box(
        out,
        'paving',
        [x - 5.83, 0, z + 6.25],
        [x + 5.83, (i + 1) * 0.19, z + 8.56 - i * 0.49],
        path,
      );
  }
}

function smallPavilion(out, x, z, width, depth, height, tier) {
  box(out, 'paving', [x - width, 0, z - depth], [x + width, 0.37, z + depth], path);
  box(
    out,
    'stone',
    [x - width + 0.41, 0.37, z - depth + 0.51],
    [x + width - 0.41, height, z + depth - 2.3],
    cream,
  );
  box(
    out,
    'trim',
    [x - width - 0.16, height - 0.21, z - depth - 0.16],
    [x + width + 0.16, height + 0.21, z + depth + 0.16],
    pale,
  );
  profile(
    out,
    [
      [height + 0.19, width * 1.38, depth * 1.38],
      [height + 0.58, width * 1.32, depth * 1.32, 'trim', pale],
      [height + 2.05, width * 0.65, depth * 0.72, 'roof', roof],
    ],
    4,
    [x, z],
    Math.PI / 4,
  );
  for (const sign of [-1, 1]) {
    const xx = x + sign * (width - 0.88);
    box(
      out,
      'stone',
      [xx - 0.28, 0.37, z + depth - 1.03],
      [xx + 0.28, height, z + depth - 0.47],
      pale,
    );
    if (tier)
      recess(
        out,
        x + sign * width * 0.42,
        z + depth - 2.279,
        0.44,
        width * 0.26,
        height * 0.75,
        tier === 2 ? 10 : 5,
      );
  }
}
// Rotate a pavilion around its own centre without rotating the estate.
function facing(out, x, z, c, s) {
  const rotate = ([u, y, v]) => [u * c + v * s, y, v * c - u * s];
  const pointAt = ([u, y, v]) => [x + u * c + v * s, y, z + v * c - u * s];
  const face = (name) => (slot, ref, p, normal, uv, tint) =>
    out[name](slot, ref, p.map(pointAt), rotate(normal), uv, tint);
  return {
    addQuad: face('addQuad'),
    addTriangle: face('addTriangle'),
    addConvexPolygon: face('addConvexPolygon'),
    addCap: (slot, ref, rings, holes, height, normal, uv, tint) => {
      const mapped = (ring) => ring.map(([u, v]) => [x + u * c + v * s, z + v * c - u * s]);
      return out.addCap(
        slot,
        ref,
        mapped(rings),
        holes.map(mapped),
        height,
        rotate(normal),
        uv,
        tint,
      );
    },
  };
}

// Grass steps face the curved water feature on the western side of the garden.
// The top row rises just over a metre. The rear face closes it against the path.
function stage(out, tier) {
  const n = tier === 2 ? 22 : tier === 1 ? 12 : 7,
    rows = tier === 2 ? 7 : tier === 1 ? 4 : 2;
  const arc = (r, i, y) => point(r, Math.PI * (0.65 + (0.7 * i) / n), -24.5, y, 3);
  for (let j = 0; j < rows; j++) {
    const a = 8.6 + (11 * j) / rows,
      b = 8.6 + (11 * (j + 1)) / rows,
      y = (1.12 * j) / rows,
      top = (1.12 * (j + 1)) / rows;
    for (let i = 0; i < n; i++) {
      quad4(
        out,
        'paving',
        arc(a, i, y),
        arc(a, i + 1, y),
        arc(a, i + 1, top),
        arc(a, i, top),
        stone,
      );
      quad4(
        out,
        'paving',
        arc(a, i, top),
        arc(a, i + 1, top),
        arc(b, i + 1, top),
        arc(b, i, top),
        grass,
      );
      if (j === rows - 1)
        quad4(
          out,
          'paving',
          arc(b, i, top),
          arc(b, i + 1, top),
          arc(b, i + 1, 0),
          arc(b, i, 0),
          stone,
        );
    }
    for (const i of [0, n])
      quad4(out, 'paving', arc(a, i, 0), arc(a, i, top), arc(b, i, top), arc(b, i, 0), stone);
  }
  // OSM way 1086403548. Leave a small strip of stone between the water and the seats.
  for (let i = 0; i < n; i++) {
    const p = (r, k, y) => point(r, Math.PI * (0.57 + (0.86 * k) / n), -24.5, y, 3);
    for (const [a, b, colour, y] of [
      [5.2, 5.5, pale, 0.19],
      [5.5, 7.5, water, 0.12],
      [7.5, 7.8, pale, 0.19],
    ]) {
      quad4(out, 'water', p(a, i, y), p(a, i + 1, y), p(b, i + 1, y), p(b, i, y), colour);
      if (colour === pale)
        for (const r of [a, b])
          quad4(out, 'paving', p(r, i, 0), p(r, i + 1, 0), p(r, i + 1, y), p(r, i, y), stone);
    }
  }
}
function paths(out, tier) {
  // Walks loop around pond 1086390790 and the parallel lawn beds.
  const pad = (x, z, w, d, h, tint, slot = 'paving') =>
    box(out, slot, [x, 0, z], [x + w, h, z + d], tint);
  pad(-1.05, -4.2, 5.81, 15.87, 0.12, water, 'water');
  for (const x of [-1.35, 4.76]) pad(x, -4.5, 0.3, 16.5, 0.23, pale);
  for (const z of [-4.5, 11.67]) pad(-1.05, z, 5.81, 0.3, 0.23, pale);
  for (const x of [-11.9, -3.72, 5.21, 12.23]) pad(x, -10.7, 1.41, 30.4, 0.09, path);
  pad(-24.1, 2.26, 12.2, 1.6, 0.095, path);
  for (const z of [-11.9, 19.7]) pad(-11.9, z, 34.1, 1.2, 0.085, path);
  for (const z of [-8.5, 0.2, 9.0]) pad(6.62, z, 5.61, 1.25, 0.09, path);
  for (const z of [-7, 2, 11]) pad(7.1, z, 4.7, 6.4, 0.08, grass, 'water');
  for (const z of [-7, 13]) pad(16.3, z, 5.12, 6.2, 0.08, grass, 'water');
  for (const z of [-8.6, 5.46]) pad(-9.78, z, 5.29, 10.6, 0.075, grass, 'water');
  pad(17.35, 4.8, 3, 2.6, 0.13, water, 'water');
  if (!tier) return;
  for (const z of [-21, 25]) {
    pad(-12.7, z - 1.35, 33.5, 2.7, 0.1, path);
    const n = tier === 2 ? 11 : 6;
    for (let j = 0; j < n; j++) {
      const x = -12.4 + (32.9 * j) / (n - 1);
      for (const sign of [-1, 1]) {
        const v = z + sign * 1.06;
        box(out, 'stone', [x - 0.13, 0.09, v - 0.13], [x + 0.13, 3.13, v + 0.13], cream);
      }
      box(out, 'trim', [x - 0.12, 3.07, z - 1.36], [x + 0.12, 3.26, z + 1.36], pale);
    }
    for (const sign of [-1, 1]) {
      const v = z + sign * 1.06;
      box(out, 'trim', [-12.67, 2.9, v - 0.14], [20.79, 3.08, v + 0.14], pale);
    }
  }
}
function build(out, tier) {
  paths(out, tier);
  mainPavilion(facing(out, 31.35, 4.85, 0, -1), tier);
  smallPavilion(out, -25.1, -18.2, 4.9, 3.86, 4.2, tier);
  smallPavilion(facing(out, -28, 20, -1, 0), 0, 0, 4.3, 4.71, 4.4, tier);
  stage(out, tier);
}
export const buildMaster = outward((out) => build(out, 2));
export const buildDistrict = outward((out) => build(out, 1));
export const buildSkyline = outward((out) => build(out, 0));
