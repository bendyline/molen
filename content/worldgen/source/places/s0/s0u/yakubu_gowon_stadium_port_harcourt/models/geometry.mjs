/** Elekahia's open sports bowl, separate color sectors and long stand canopy. */
import {
  beam,
  beamPath,
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.89 },
  seats: { slot: 'trim', graph: 'metal_painted', roughness: 0.82 },
  canopy: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.78 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.71 },
  pitch: {
    slot: 'foundation',
    localRef: 'palette:#74865c',
    name: 'Playing surface and markings',
    roughness: 0.94,
  },
  track: {
    slot: 'foundation',
    localRef: 'palette:#9e6b58',
    name: 'Running track and lane paint',
    roughness: 0.89,
  },
  glass: {
    slot: 'window',
    localRef: 'palette:#4b625e',
    name: 'Press and seating space glazing',
    roughness: 0.42,
  },
};
const concrete = rgb('a6aaa1'),
  trim = rgb('b9bcb0'),
  steel = rgb('77847e');
const green = rgb('748856'),
  greenAlt = rgb('6f8253'),
  clay = rgb('a06b57'),
  dirt = rgb('b2a287');
const paint = rgb('d4cbbb'),
  red = rgb('a05e54'),
  blue = rgb('567b96');
const pane = rgb('536a64'),
  roof = rgb('7e8884'),
  pale = rgb('b3bdb5'),
  dark = rgb('52605b');

function B(out, slot, x0, x1, z0, z1, y0, y1, col) {
  box(out, slot, [x0, y0, z0], [x1, y1, z1], col);
}
function oval(y, rx, rz, n) {
  return Array.from({ length: n }, (_, i) => {
    const a = (-2 * Math.PI * i) / n;
    const soften = (v) => Math.sign(v) * Math.pow(Math.abs(v), 0.7);
    return [rx * soften(Math.cos(a)), y, rz * soften(Math.sin(a))];
  });
}
function innerStrip(out, slot, h0, w0, d0, h1, w1, d1, n, c) {
  loft(out, slot, [oval(h0, w0, d0, n).reverse(), oval(h1, w1, d1, n).reverse()], c, {
    cap: false,
  });
}

function turf(out, detail) {
  const n = [14, 24, 32, 40][detail];
  loft(out, 'pitch', [oval(-0.21, 90, 50, n), oval(0.08, 90, 50, n)], green);
  innerStrip(out, 'track', 0.112, 81, 39, 0.112, 91.35, 50.58, n, clay);
  innerStrip(out, 'base', 0.128, 91.31, 50.55, 0.128, 94.19, 53.21, n, dirt);
  if (detail === 0) return;
  const lineCount = detail === 1 ? 4 : 7;
  for (let i = 0; i < lineCount; i++) {
    const s = (i + 1) / (lineCount + 1),
      x = 81 + s * 10.35,
      z = 39 + s * 11.56;
    innerStrip(out, 'track', 0.147, x, z, 0.147, x + 0.104, z + 0.103, n, paint);
  }
  for (let i = 0; i < 8; i++) {
    const a = -52.5 + (105 * i) / 8,
      b = -52.5 + (105 * (i + 1)) / 8;
    B(out, 'pitch', a, b, -33.8, 33.8, 0.08, 0.102, i % 2 ? green : greenAlt);
  }
  const stripes = [
    [-52, -33.8, 52, -33.8],
    [-52, 33.8, 52, 33.8],
    [-52, -33.8, -52, 33.8],
    [52, -33.8, 52, 33.8],
    [0, -33.8, 0, 33.8],
    [-52, -19.5, -36, -19.5],
    [-36, -19.5, -36, 19.5],
    [-36, 19.5, -52, 19.5],
    [52, -19.5, 36, -19.5],
    [36, -19.5, 36, 19.5],
    [36, 19.5, 52, 19.5],
  ];
  for (const [x, z, a, b] of stripes)
    beam(out, 'pitch', [x, 0.137, z], [a, 0.137, b], 0.095, 0.037, paint);
}

function bowl(out, detail) {
  const n = [14, 22, 30, 40][detail],
    count = [4, 7, 11, 14][detail];
  for (let row = 0; row < count; row++) {
    const a = row / count,
      b = (row + 1) / count;
    const y = 0.34 + a * 12.1;
    const inner = oval(y, 94.16 + a * 24.25, 53.22 + a * 18.15, n);
    const outer = oval(y, 94.16 + b * 24.25, 53.22 + b * 18.15, n);
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      const walkway = i % 7 === 0 || row % 5 === 0;
      const section = Math.floor((4 * i) / n);
      const color = walkway ? concrete : section % 2 === 0 ? blue : red;
      const tread = [inner[j], inner[i], outer[i], outer[j]];
      quad(out, walkway ? 'base' : 'seats', tread, normalFor(...tread), color);
      const upper1 = outer[i].map((v, k) => (k === 1 ? v + 12.1 / count : v));
      const upper2 = outer[j].map((v, k) => (k === 1 ? v + 12.1 / count : v));
      const riser = [outer[j], outer[i], upper1, upper2];
      quad(out, 'base', riser, normalFor(...riser), row % 2 ? trim : concrete);
    }
  }
  loft(
    out,
    'base',
    [oval(0.0, 116.45, 69.72, n), oval(5.04, 118.35, 71.23, n), oval(12.48, 118.72, 71.43, n)],
    concrete,
    { cap: false },
  );
  if (detail > 0) {
    const rim = oval(13.2, 118.56, 71.28, n);
    beamPath(out, 'metal', rim, 0.17, 0.16, steel, true);
    for (const [x, , z] of rim) beam(out, 'metal', [x, 12.38, z], [x, 13.28, z], 0.11, 0.1, steel);
  }
}

function stand(out, detail) {
  B(out, 'base', -43.75, 43.75, 66.87, 77.42, 0.08, 16.23, concrete);
  B(out, 'base', -49.27, 49.27, 61.46, 77.62, 13.3, 16.87, trim);
  B(out, 'glass', -35.5, 35.5, 61.31, 61.54, 14.0, 16.06, pane);
  B(out, 'base', -33.9, 33.9, 68.0, 77.44, 16.8, 20.25, concrete);
  B(out, 'glass', -29.51, 29.51, 67.85, 68.06, 17.35, 19.41, pane);
  const n = [4, 6, 8, 12][detail];
  for (let i = 0; i < n; i++) {
    const x = -50.28 + (i * 100.56) / n,
      b = -50.28 + ((i + 1) * 100.56) / n;
    const across = [
      [x, 23.74, 59.25],
      [x, 21.24, 78.3],
      [b, 21.24, 78.3],
      [b, 23.74, 59.25],
    ];
    quad(out, 'canopy', across, normalFor(...across), roof);
    const under = [...across].reverse().map(([x, y, z]) => [x, y - 0.35, z]);
    quad(out, 'canopy', under, normalFor(...under), roof);
  }
  for (const x of [-46, -31, -16, 0, 16, 31, 46]) {
    beam(out, 'metal', [x, 16.47, 75.28], [x, 21.59, 75.28], 0.31, 0.32, steel);
    if (detail > 0) beam(out, 'metal', [x, 20.52, 74.62], [x, 23.39, 61.27], 0.31, 0.28, steel);
  }
  if (detail > 0)
    for (let x = -33; x < 34; x += 5.1)
      B(out, 'metal', x - 0.075, x + 0.075, 61.24, 61.56, 14.0, 16.06, dark);
}

function lights(out, detail) {
  for (const x of [-83, 83])
    for (const z of [-63, 66]) {
      B(out, 'base', x - 1.6, x + 1.6, z - 1.45, z + 1.45, -0.36, 0.79, concrete);
      if (detail === 0) {
        beam(out, 'metal', [x, 0.58, z], [x, 35.65, z], 0.51, 0.5, dark);
      } else {
        for (const o of [-0.52, 0.52]) {
          beam(out, 'metal', [x + o, 0.78, z], [x + o * 0.55, 35.81, z], 0.145, 0.153, dark);
        }
        const levels = [0, 5, 8, 12][detail];
        for (let i = 0; i < levels; i++) {
          const a = 0.8 + (i * 34.9) / levels,
            b = 0.8 + ((i + 1) * 34.9) / levels,
            s = i % 2 === 0 ? 1 : -1;
          beam(out, 'metal', [x + s * 0.52, a, z], [x - s * 0.52, b, z], 0.075, 0.081, steel);
        }
      }
      B(out, 'metal', x - 1.72, x + 1.72, z - 0.23, z + 0.23, 35.25, 36.2, steel);
      if (detail > 0)
        for (const s of [-1.16, -0.39, 0.39, 1.16])
          B(out, 'metal', x + s - 0.22, x + s + 0.22, z - 0.35, z - 0.21, 35.53, 36.0, pale);
    }
}
function build(out, detail) {
  turf(out, detail);
  bowl(out, detail);
  stand(out, detail);
  lights(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
