/** Folded aluminium concert hall and the two public arrival levels at La Villette. */
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

/** What lies on what where two surfaces share a plane, from lower to higher. */
const LAYERS = ['roof'];

export const surfaces = {
  wall: { slot: 'wall', graph: 'concrete_plain', roughness: 0.78 },
  metal: { slot: 'trim', graph: 'metal_painted', metallic: 0.38, roughness: 0.48 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.81 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Dark recessed concert-hall glazing',
    roughness: 0.35,
    metallic: 0.31,
  },
};

const pearl = rgb('c1c3bf');
const pale = rgb('d1d0c8');
const paving = rgb('b1ada2');
const stone = rgb('8f9089');
const silver = rgb('a8adac');
const slate = rgb('696f72');
const dark = rgb('30363a');
const glass = rgb('3f5159');
const panels = ['a6a9a7', 'b7bab6', '929997', 'b3b6b4', '9ca2a0', 'aaafac', 'c0c2bd'].map(rgb);

// Use local east and south metres. Heights reference 51.3 m NGF, with roof controls from IGN
// BD TOPO and the exposed folds, south-ridge screen and promenades from the IGN orthophoto.
const lowerHall = [
  [-55.8, 9, -22.3],
  [32.3, 6.4, -89.4],
  [36, 10.5, -71],
  [42, 11.8, -35],
  [46.5, 11.8, 4],
  [47.3, 11.8, 51],
  [53.8, 11.8, 55],
  [-18.5, 11.8, 80],
  [-29.4, 11.8, 83],
  [-38.2, 11.8, 84],
  [-44.2, 11.8, 62.9],
  [-48.5, 11.8, 32.6],
];
const hillRim = [
  [-52.6, 14.5, -16.3],
  [-46.5, 12.8, -23.2],
  [28, 6.7, -84],
  [30.4, 11.5, -73.7],
  [35.7, 19.6, -43.1],
  [37.3, 23.9, -29.5],
  [40.9, 28.4, 4],
  [43.7, 29.2, 47.4],
  [24.3, 31.6, 52.5],
  [-15.4, 29.7, 66.3],
  [-28.7, 27.3, 68.3],
  [-33.7, 25.1, 55.4],
  [-41, 23.6, 36.4],
  [-43.1, 26.1, 18.8],
  [-44.2, 24.2, -2.1],
];
const roofWalk = [
  [28, 6.7, -84],
  [-46.5, 12.8, -23.2],
  [26, 17.3, -58],
  [-32, 22, -18],
  [20.5, 27.4, -29.2],
  [-29.8, 31.5, 5.9],
  [-16, 35.3, 5.696],
];
const summit = [
  [-31, 35.3, 22],
  [-8, 35.3, -3],
  [24, 35.3, 10],
  [39.6, 35.3, 26],
  [33, 35.3, 43],
  [19, 35.3, 51],
  [-14, 35.3, 60],
  [-28.7, 35.3, 58],
];
const southTerrace = [
  [-33, 11.8, 76],
  [42.5, 11.8, 48.2],
  [45.1, 11.8, 51],
  [48.5, 11.8, 86],
  [52.7, 11.8, 127],
  [36.8, 11.8, 113],
  [17.8, 11.8, 102.1],
  [1.4, 11.8, 103.3],
  [-6.8, 11.8, 96.7],
  [-29.5, 11.8, 78.3],
];

function triangle(out, slot, a, b, c, color) {
  out.addTriangle(
    slot,
    'palette:#ffffff',
    [a, b, c],
    normalFor(a, b, c),
    [
      [0, 0],
      [1, 0],
      [1, 1],
    ],
    color,
  );
}

function quad(out, slot, a, b, c, d, color) {
  triangle(out, slot, a, b, c, color);
  triangle(out, slot, a, c, d, color);
}

function upTriangle(out, slot, a, b, c, color) {
  if (normalFor(a, b, c)[1] < 0) triangle(out, slot, a, c, b, color);
  else triangle(out, slot, a, b, c, color);
}

const atY = ([x, , z], y) => [x, y, z];
const raised = ([x, y, z], distance) => [x, y + distance, z];
const lerp = (a, b, t) => a.map((value, i) => value + (b[i] - value) * t);

function cap(out, slot, points, color) {
  const indices = earcut(points.flatMap(([x, , z]) => [x, z]));
  for (let i = 0; i < indices.length; i += 3) {
    upTriangle(
      out,
      slot,
      points[indices[i]],
      points[indices[i + 1]],
      points[indices[i + 2]],
      color,
    );
  }
}

function aluminium(out, a, b, c, d, detail, index = 0) {
  const width = Math.hypot(b[0] - a[0], b[2] - a[2]);
  const height = Math.max(Math.abs(d[1] - a[1]), Math.abs(c[1] - b[1]));
  const pitch = [Infinity, 7.2, 4.1, 2.1][detail];
  const cols = Math.max(1, Math.ceil(width / pitch));
  const rows = Math.max(1, Math.ceil(height / pitch));
  for (let row = 0; row < rows; row++) {
    const aa = lerp(a, d, row / rows);
    const bb = lerp(b, c, row / rows);
    const dd = lerp(a, d, (row + 1) / rows);
    const cc = lerp(b, c, (row + 1) / rows);
    for (let col = 0; col < cols; col++) {
      const p = lerp(aa, bb, col / cols);
      const q = lerp(aa, bb, (col + 1) / cols);
      const r = lerp(dd, cc, (col + 1) / cols);
      const s = lerp(dd, cc, col / cols);
      const tint = (col * 3 + row * 5 + index * 2 + col * row) % panels.length;
      const first = panels[tint];
      const second = panels[(tint + 3) % panels.length];
      if ((row + col) % 2 === 0) {
        triangle(out, 'metal', p, q, r, first);
        triangle(out, 'metal', p, r, s, second);
      } else {
        triangle(out, 'metal', p, q, s, first);
        triangle(out, 'metal', q, r, s, second);
      }
    }
  }
}

function shell(out, points, base, slot, color, detail = 0, capped = true) {
  if (capped) cap(out, slot, points, color);
  const signedArea = points.reduce((area, [x, , z], i) => {
    const [nx, , nz] = points[(i + 1) % points.length];
    return area + x * nz - z * nx;
  }, 0);
  const ring = signedArea >= 0 ? [...points].reverse() : points;
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i];
    const b = ring[(i + 1) % ring.length];
    if (slot === 'metal') aluminium(out, atY(a, base), atY(b, base), b, a, detail, i);
    else quad(out, 'wall', atY(a, base), atY(b, base), b, a, color);
  }
}

function foldedRoof(out, detail) {
  // The alternating turns are part of the roof breaks rather than a path hidden underneath
  // a separately triangulated roof. Their pale caps mark continuous public circulation.
  const [a, b, c, d, e, f, g] = roofWalk;
  for (let i = 0; i < roofWalk.length - 2; i++) {
    upTriangle(
      out,
      'metal',
      roofWalk[i],
      roofWalk[i + 1],
      roofWalk[i + 2],
      panels[(i * 2) % panels.length],
    );
  }
  const zones = [
    [a, hillRim[3], hillRim[4], c],
    [c, hillRim[4], hillRim[5], e],
    [e, hillRim[5], hillRim[6], summit[2], summit[1]],
    [e, summit[1], g],
    [b, hillRim[0], hillRim[14], d],
    [d, hillRim[14], hillRim[13], f],
    [f, hillRim[13], summit[0], g],
    [g, summit[1], summit[0]],
    [hillRim[6], hillRim[7], summit[3], summit[2]],
    [hillRim[7], hillRim[8], summit[4], summit[3]],
    [hillRim[8], hillRim[9], summit[6], summit[5], summit[4]],
    [hillRim[9], hillRim[10], summit[7], summit[6]],
    [hillRim[10], hillRim[11], hillRim[12], summit[7]],
    [hillRim[12], hillRim[13], summit[0], summit[7]],
  ];
  for (const [i, zone] of zones.entries()) cap(out, 'metal', zone, panels[(i + 1) % panels.length]);
  cap(out, 'roof', summit, pale);
  if (detail) {
    for (let i = 1; i < summit.length; i++) {
      const a = summit[i];
      const b = summit[(i + 1) % summit.length];
      beam(out, 'metal', raised(a, 0.8), raised(b, 0.8), 0.16, 0.11, slate);
      if (detail >= 2) {
        const count = Math.ceil(Math.hypot(b[0] - a[0], b[2] - a[2]) / 4.1);
        for (let post = 0; post < count; post++) {
          const p = lerp(a, b, post / count);
          beam(out, 'metal', p, raised(p, 0.86), 0.1, 0.1, slate);
        }
      }
    }
  }
}

function foldedBand(out, line, detail, index) {
  const inner = line.map(([x, y, z]) => [x + 7.7, y - 0.33, z - 0.7]);
  for (let i = 0; i < line.length - 1; i++) {
    const a = line[i];
    const b = line[i + 1];
    upTriangle(out, 'metal', a, b, inner[i + 1], pearl);
    upTriangle(out, 'metal', a, inner[i + 1], inner[i], silver);
    aluminium(out, raised(b, -3.3), raised(a, -3.3), a, b, detail, index + i);
  }
}

function northWalk(out, detail) {
  const edges = roofWalk.map(([x, y, z], i) => {
    const rise = i === 0 ? 0.05 : i === roofWalk.length - 1 ? 0 : 0.38;
    return [
      [x, y + rise, z - 1.8],
      [x, y + rise, z + 1.8],
    ];
  });
  for (let i = 0; i < roofWalk.length - 1; i++) {
    const [a, b] = edges[i];
    const [c, d] = edges[i + 1];
    upTriangle(out, 'roof', a, b, d, pale);
    upTriangle(out, 'roof', a, d, c, pale);
    quad(out, 'metal', raised(a, -1), a, c, raised(c, -1), silver);
    quad(out, 'metal', b, raised(b, -1), raised(d, -1), d, silver);
    if (detail) beam(out, 'metal', raised(b, 0.8), raised(d, 0.8), 0.15, 0.1, slate);
  }
}

function signScreen(out, detail) {
  const line = [
    [-43.4, 47.1, 77.8],
    [-29.5, 49.5, 75],
    [-14.6, 49.5, 70.2],
    [18.4, 49.5, 59],
    [42.4, 49.5, 51.4],
    [54.05, 46.9, 44.2],
  ];
  const lower = [28.7, 32.2, 32.5, 33.7, 33.4, 26.5];
  const behind = ([x, y, z]) => [x - 1, y, z - 2.7];
  for (let i = 0; i < line.length - 1; i++) {
    const a = line[i];
    const b = line[i + 1];
    const lo = atY(a, lower[i]);
    const next = atY(b, lower[i + 1]);
    aluminium(out, lo, next, b, a, detail, i);
    quad(out, 'metal', behind(next), behind(lo), behind(a), behind(b), slate);
    quad(out, 'metal', a, b, behind(b), behind(a), pearl);
    quad(out, 'metal', next, lo, behind(lo), behind(next), slate);
    if (detail)
      beam(out, 'metal', raised(behind(a), -0.18), raised(behind(b), -0.18), 0.31, 0.2, grayScreen);
  }
  for (const i of [0, line.length - 1]) {
    const a = line[i];
    const bottom = atY(a, lower[i]);
    const points = [bottom, a, behind(a), behind(bottom)];
    if (i === 0) points.reverse();
    quad(out, 'metal', ...points, silver);
  }
  beam(out, 'metal', [-39, 12, 76], [-31.1, 34.5, 73.2], 3.7, 3.3, slate);
  beam(out, 'metal', [44, 11.7, 50.8], [49.4, 34.1, 48.6], 3.9, 3.9, slate);
}

const grayScreen = rgb('565c60');

function publicStair(out, detail) {
  const lowerLeft = [-33, 1.1, 140];
  const lowerRight = [-13, 1.1, 137.4];
  const upperLeft = [-19, 11.8, 101.3];
  const upperRight = [0, 11.8, 103.1];
  const count = [8, 18, 36, 60][detail];
  for (let i = 0; i < count; i++) {
    const u = i / count;
    const v = (i + 1) / count;
    const top = 1.1 + (11.8 - 1.1) * v;
    const left = atY(lerp(lowerLeft, upperLeft, u), top);
    const right = atY(lerp(lowerRight, upperRight, u), top);
    const nextLeft = atY(lerp(lowerLeft, upperLeft, v), top);
    const nextRight = atY(lerp(lowerRight, upperRight, v), top);
    const riser = -(11.8 - 1.1) / count;
    upTriangle(out, 'roof', left, right, nextRight, paving);
    upTriangle(out, 'roof', left, nextRight, nextLeft, paving);
    quad(out, 'wall', raised(left, riser), raised(right, riser), right, left, stone);
    quad(out, 'wall', atY(nextLeft, -0.5), atY(left, -0.5), left, nextLeft, stone);
    quad(out, 'wall', atY(right, -0.5), atY(nextRight, -0.5), nextRight, right, stone);
  }
  if (detail) {
    for (const [a, b] of [
      [lowerLeft, upperLeft],
      [lowerRight, upperRight],
    ]) {
      beam(out, 'metal', raised(a, 0.88), raised(b, 0.88), 0.13, 0.12, slate);
      if (detail > 1)
        for (let i = 0; i <= 12; i++) {
          const p = lerp(a, b, i / 12);
          beam(out, 'metal', p, raised(p, 0.88), 0.1, 0.09, slate);
        }
    }
  }
}

function arrival(out, detail) {
  const walkway = [
    [52.7, 11.8, 127],
    [36.8, 11.8, 113],
    [51.8, 8.3, 165],
    [67.5, 5.36, 204],
    [72.6, 5.65, 222.2],
    [72.7, 5.95, 201.5],
    [65.7, 8.9, 164.2],
  ];
  shell(out, walkway, -0.55, 'roof', paving);
  shell(out, southTerrace, -0.55, 'roof', paving);
  cap(
    out,
    'roof',
    [
      [-20, 11.8, 101],
      [0, 11.8, 103.1],
      [11, 11.8, 98.8],
      [-20, 11.8, 88],
    ],
    paving,
  );
  if (detail)
    for (const chain of [[walkway[0], ...walkway.slice(4).reverse()], walkway.slice(1, 5)]) {
      for (let i = 0; i < chain.length - 1; i++) {
        beam(out, 'metal', raised(chain[i], 0.78), raised(chain[i + 1], 0.78), 0.21, 0.13, slate);
      }
    }
  publicStair(out, detail);

  // Upper hall and the park-side doors read as separate dark openings beneath their canopies.
  const upperA = [-21, 11.8, 80.8];
  const upperB = [38, 11.8, 57.8];
  const lowerA = [-51.1, 1, 23];
  const lowerB = [-44.9, 1, 62];
  for (const [a, b, height] of [
    [upperA, upperB, 6.5],
    [lowerA, lowerB, 5.0],
  ]) {
    quad(out, 'glass', a, b, raised(b, height), raised(a, height), glass);
    quad(out, 'glass', b, a, raised(a, height), raised(b, height), glass);
    if (detail)
      for (let i = 0; i <= [0, 8, 15, 22][detail]; i++) {
        const p = lerp(a, b, i / [1, 8, 15, 22][detail]);
        beam(out, 'metal', p, raised(p, height), 0.15, 0.13, dark);
      }
  }
  const soffit = [
    [-38, 17.9, 83],
    [49, 17.7, 49],
    [40, 23.6, 45],
    [-32, 24.5, 73],
  ];
  cap(out, 'metal', soffit, pearl);
  quad(
    out,
    'metal',
    soffit[0],
    soffit[1],
    raised(soffit[1], -0.65),
    raised(soffit[0], -0.65),
    slate,
  );
  quad(out, 'metal', soffit[1], soffit[0], soffit[3], soffit[2], dark);
}

function hall(out, detail) {
  shell(out, lowerHall, -1.25, 'wall', stone);
  shell(out, hillRim, 4.9, 'metal', silver, detail, false);
  foldedRoof(out, detail);
  northWalk(out, detail);
  foldedBand(
    out,
    [
      [-54.8, 12.7, -21],
      [-56, 16.8, 0],
      [-51.8, 20.8, 27.2],
      [-46.3, 20.9, 49.1],
      [-41.3, 17.1, 71.1],
    ],
    detail,
    0,
  );
  foldedBand(
    out,
    [
      [-52.8, 22.1, -16.1],
      [-50, 26.7, 0.4],
      [-49, 30, 20.3],
      [-45, 28.1, 33.8],
      [-33.5, 32.7, 57.3],
    ],
    detail,
    2,
  );
  foldedBand(
    out,
    [
      [-40.5, 34.1, -14],
      [-42.7, 34, 5],
      [-41.6, 32.8, 22],
      [-39.3, 30.2, 35],
      [-30, 35.3, 58.6],
    ],
    detail,
    4,
  );
  signScreen(out, detail);
  arrival(out, detail);
}

export const buildSkyline = layered(outward((out) => hall(out, 0)), { over: LAYERS });
export const buildDistrict = layered(outward((out) => hall(out, 1)), { over: LAYERS });
export const buildStreet = layered(outward((out) => hall(out, 2)), { over: LAYERS });
export const buildCloseup = layered(outward((out) => hall(out, 3)), { over: LAYERS });
