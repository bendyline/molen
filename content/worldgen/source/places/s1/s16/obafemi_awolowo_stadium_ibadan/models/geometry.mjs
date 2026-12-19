/** The historic Liberty Stadium with its open two-color athletics bowl. */
import {
  beam,
  beamPath,
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  concrete: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.88 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.77 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.71 },
  pitch: {
    slot: 'foundation',
    localRef: 'palette:#728560',
    name: 'Natural playing turf',
    roughness: 0.93,
  },
  track: {
    slot: 'foundation',
    localRef: 'palette:#a87260',
    name: 'Weathered reddish track',
    roughness: 0.91,
  },
  glass: { slot: 'window', localRef: 'palette:#515d58', name: 'Press glazing', roughness: 0.44 },
};
const concrete = rgb('aaa69a'),
  trim = rgb('bbb6a8'),
  dark = rgb('807d73');
const red = rgb('9a634f'),
  grass = rgb('6f8358'),
  blue = rgb('577689');
const roof = rgb('777e77'),
  seat = rgb('517482'),
  gray = rgb('5b6762');
const paint = rgb('c5bc9f'),
  line = rgb('ddddc7');

function B(out, slot, x0, x1, z0, z1, y0, y1, color) {
  box(out, slot, [x0, y0, z0], [x1, y1, z1], color);
}

function capsule(y, r, n) {
  const arc = (center, angle) =>
    Array.from({ length: n + 1 }, (_, i) => {
      const a = angle - (Math.PI * i) / n;
      return [center + r * Math.cos(a), y, r * Math.sin(a)];
    });
  return [...arc(43, Math.PI / 2), ...arc(-43, -Math.PI / 2)];
}

function turf(out, detail) {
  const n = [6, 10, 13, 18][detail];
  loft(out, 'pitch', [capsule(-0.14, 49, n), capsule(0.07, 49, n)], grass);
  loft(out, 'track', [capsule(0.093, 36.5, n).reverse(), capsule(0.093, 48.87, n).reverse()], red, {
    cap: false,
  });
  B(out, 'pitch', -52.5, 52.5, -34, 34, 0.067, 0.086, grass);
  if (detail === 0) return;
  for (let i = 0; i < 8; i++) {
    const r = 37.3 + i * 1.4;
    loft(
      out,
      'track',
      [capsule(0.103, r, n).reverse(), capsule(0.103, r + 0.1, n).reverse()],
      paint,
      { cap: false },
    );
  }
  const segments = [
    [-52.5, -34, 52.5, -34],
    [-52.5, 34, 52.5, 34],
    [-52.5, -34, -52.5, 34],
    [52.5, -34, 52.5, 34],
    [0, -34, 0, 34],
    [-52.5, -20.16, -36, -20.16],
    [-36, -20.16, -36, 20.16],
    [-36, 20.16, -52.5, 20.16],
    [52.5, -20.16, 36, -20.16],
    [36, -20.16, 36, 20.16],
    [36, 20.16, 52.5, 20.16],
  ];
  for (const [x, z, b, c] of segments)
    beam(out, 'pitch', [x, 0.117, z], [b, 0.117, c], 0.105, 0.023, line);
}

function stands(out, detail) {
  const n = [6, 10, 15, 19][detail],
    rows = [4, 7, 12, 15][detail];
  const terrace = (a, b, c, d, col, slot) =>
    loft(out, slot, [capsule(a, b, n).reverse(), capsule(c, d, n).reverse()], col, { cap: false });
  for (let i = 0; i < rows; i++) {
    const at = 50.9 + (i * 17.5) / rows;
    const end = 50.9 + ((i + 1) * 17.5) / rows;
    const height = 1.13 + (i * 9.65) / rows;
    terrace(height, at, height, end, detail > 0 && i % 2 ? blue : concrete, 'concrete');
    terrace(height, end, height + 9.65 / rows, end, detail > 0 && i % 3 ? seat : dark, 'concrete');
  }
  loft(
    out,
    'concrete',
    [capsule(0, 66.6, n), capsule(4.11, 67.64, n), capsule(11.04, 68.58, n)],
    concrete,
    { cap: false },
  );
  if (detail > 0) {
    const points = capsule(11.58, 68.25, n);
    beamPath(out, 'metal', points, 0.12, 0.12, gray, true);
    for (const [x, , z] of points) {
      beam(out, 'metal', [x, 10.76, z], [x, 11.62, z], 0.09, 0.09, gray);
    }
  }
}

function pressBox(out, detail) {
  B(out, 'concrete', -43.8, 43.8, 63.3, 74.3, 0.02, 13.0, concrete);
  B(out, 'concrete', -43.5, 43.5, 56.89, 66.56, 10.53, 16.56, trim);
  B(out, 'glass', -41, 41, 56.8, 56.95, 12.09, 15.23, gray);
  B(out, 'concrete', -44.36, 44.36, 56.54, 67.44, 15.95, 16.65, trim);
  B(out, 'glass', -27.53, 27.53, 62.33, 62.49, 16.64, 19.44, gray);
  B(out, 'concrete', -29, 29, 62.43, 72.79, 16.55, 19.6, concrete);
  const roofTop = [
    [-47.4, 22.48, 52.9],
    [-47.4, 20.02, 72.8],
    [47.4, 20.02, 72.8],
    [47.4, 22.48, 52.9],
  ];
  quad(out, 'roof', roofTop, normalFor(...roofTop), roof);
  quad(
    out,
    'roof',
    [...roofTop].reverse().map(([x, y, z]) => [x, y - 0.27, z]),
    normalFor(...[...roofTop].reverse()),
    roof,
  );
  for (const x of [-43, -28.6, -14.3, 0, 14.3, 28.6, 43]) {
    beam(out, 'metal', [x, 15.55, 70.62], [x, 20.17, 70.62], 0.39, 0.39, gray);
    if (detail > 0) beam(out, 'metal', [x, 20.22, 70.62], [x, 22.24, 53.12], 0.33, 0.32, gray);
  }
  if (detail > 0) {
    for (let x = -39; x < 40; x += 3.1)
      B(out, 'metal', x - 0.083, x + 0.083, 56.76, 56.91, 12.11, 15.18, gray);
    for (let x = -26; x < 27; x += 3.46)
      B(out, 'metal', x - 0.091, x + 0.091, 62.28, 62.43, 16.63, 19.48, gray);
  }
}

function lights(out, detail) {
  for (const x of [-79, 79])
    for (const z of [-49, 53]) {
      B(out, 'concrete', x - 1.9, x + 1.9, z - 1.7, z + 1.7, 0, 0.8, dark);
      beam(out, 'metal', [x, 0.6, z], [x, 30.43, z], 0.59, 0.56, gray);
      B(out, 'metal', x - 1.6, x + 1.6, z - 0.24, z + 0.24, 29.13, 30.9, gray);
      if (detail > 0)
        for (const q of [-1.15, -0.4, 0.4, 1.15])
          B(out, 'metal', x + q - 0.19, x + q + 0.19, z - 0.33, z - 0.22, 29.61, 30.26, trim);
    }
}

function build(out, detail) {
  turf(out, detail);
  stands(out, detail);
  pressBox(out, detail);
  lights(out, detail);
}
export const buildSkyline = outward((out) => build(out, 0));
export const buildDistrict = outward((out) => build(out, 1));
export const buildStreet = outward((out) => build(out, 2));
export const buildCloseup = outward((out) => build(out, 3));
