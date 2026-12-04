/** Twin gilded bird prows and tiered fixed royal-barge hall. */
import {
  beam,
  loft,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  stucco: { slot: 'wall', graph: 'concrete_plain', roughness: 0.79 },
  glazed: {
    slot: 'window',
    localRef: 'palette:#565c4d',
    name: 'Shadowed emerald hall panels',
    roughness: 0.7,
  },
  gold: {
    slot: 'trim',
    localRef: 'palette:#c4a252',
    name: 'Gilded stucco and roof ornament',
    roughness: 0.56,
    metallic: 0.32,
  },
  red: { slot: 'trim', graph: 'metal_painted', roughness: 0.72 },
  roof: { slot: 'roof', graph: 'metal_painted', roughness: 0.67 },
};
const gold = rgb('c8a14b'),
  bright = rgb('d5b35c'),
  shadowGold = rgb('977834');
const green = rgb('5d725c'),
  darkGreen = rgb('4d5b4d'),
  wood = rgb('8a5343');
const red = rgb('9a4d3d'),
  ivory = rgb('d6bd75'),
  dark = rgb('5d4734');

function ellipse(x, y, z, rx, ry, n, dy = 0, dz = 1) {
  const scale = Math.hypot(dy, dz);
  return Array.from({ length: n }, (_, i) => {
    const a = (2 * Math.PI * i) / n;
    const u = Math.cos(a) * rx,
      v = Math.sin(a) * ry;
    return [x + u, y + (v * dz) / scale, z - (v * dy) / scale];
  });
}
function hull(out, x, detail) {
  const sections = [
    [-40.7, 1.72, 0.33, 0.2],
    [-35.1, 1.33, 2.49, 1.02],
    [-24.1, 1.28, 5.3, 1.61],
    [-8.23, 1.46, 5.62, 1.83],
    [14.38, 1.46, 5.34, 1.84],
    [27.7, 1.79, 4.06, 1.58],
    [33.9, 2.52, 2.85, 1.47],
    [39.2, 3.32, 1.2, 0.88],
    [41.0, 3.95, 0.24, 0.27],
  ];
  const n = [4, 8, 12, 16][detail];
  const selected = detail ? sections : sections.filter((_, i) => [0, 2, 3, 4, 6, 8].includes(i));
  const body = selected.map(([z, y, rx, ry]) => ellipse(x, y - 0.05, z, rx, ry, n));
  loft(out, 'red', body, wood);
  loft(
    out,
    'gold',
    selected.map(([z, y, rx, ry]) => ellipse(x, y + ry - 0.24, z, rx * 1.03, 0.31, n)),
    gold,
  );
  if (detail) {
    const pairs = [0, 5, 8, 13][detail];
    for (const sign of [-1, 1]) {
      for (let i = 0; i < pairs; i++) {
        const z = -22.5 + i * (46 / (pairs - 1));
        const taper = z > 13 ? 0.9 - (z - 13) * 0.019 : 1;
        const hx = x + sign * 5.56 * taper;
        const y = 1.32 + (i % 2) * 0.14;
        beam(
          out,
          'gold',
          [hx, y - 0.15, z - 1.08],
          [hx + sign * 0.04, y + 0.42, z],
          0.27,
          0.12,
          bright,
        );
        beam(
          out,
          'gold',
          [hx + sign * 0.04, y + 0.42, z],
          [hx, y - 0.15, z + 1.08],
          0.27,
          0.12,
          bright,
        );
      }
    }
  }
}
function bird(out, x, detail) {
  const n = [6, 10, 13, 17][detail];
  const path = [
    [3.11, 29, 3.17, 2.73],
    [4.51, 30.6, 3.06, 2.61],
    [6.03, 31.38, 2.35, 2.23],
    [8.12, 32.88, 1.71, 1.65],
    [10.42, 33.4, 1.24, 1.15],
    [12.54, 33.32, 1.29, 1.18],
    [14.31, 33.05, 1.65, 1.44],
    [15.06, 34.49, 1.46, 1.16],
    [14.71, 36.35, 1.17, 0.8],
    [14.2, 37.77, 0.82, 0.48],
    [13.81, 39.24, 0.18, 0.16],
  ];
  const shaped = detail ? path : path.filter((_, i) => i % 2 === 0);
  const rings = shaped.map(([y, z, rx, ry], i) => {
    const prev = shaped[Math.max(0, i - 1)],
      next = shaped[Math.min(shaped.length - 1, i + 1)];
    return ellipse(x, y, z, rx, ry, n, next[0] - prev[0], next[1] - prev[1]);
  });
  loft(out, 'gold', rings, gold);
  const chestFeather = [
    [3, 29.54],
    [4.15, 27.22],
    [5.35, 25.93],
    [6.64, 26.31],
    [7.07, 27.84],
    [6.66, 28.62],
  ];
  if (detail)
    for (const sign of [-1, 1]) {
      for (let i = 1; i < chestFeather.length; i++) {
        const [a, za] = chestFeather[i - 1],
          [b, zb] = chestFeather[i];
        beam(out, 'gold', [x + sign * 2.38, a, za], [x + sign * 2.34, b, zb], 0.58, 0.39, bright);
      }
    }
  const bill = [
    [13.77, 34.2, 1.15, 0.32],
    [13.22, 36.57, 0.98, 0.34],
    [13.34, 38.45, 0.7, 0.23],
    [13.58, 39.46, 0.1, 0.1],
  ];
  loft(
    out,
    'gold',
    bill.map(([y, z, rx, ry]) => ellipse(x, y, z, rx, ry, [5, 7, 10, 13][detail])),
    bright,
  );
  if (detail) {
    for (const side of [-1, 1]) {
      box(
        out,
        'glazed',
        [x + side * 1.26 - 0.12, 14.53, 34.45],
        [x + side * 1.26 + 0.12, 15.08, 35.34],
        dark,
      );
      beam(
        out,
        'gold',
        [x + side * 1.34, 14.98, 34.23],
        [x + side * 1.25, 15.21, 35.47],
        0.16,
        0.13,
        bright,
      );
    }
  }
  if (detail > 1) {
    const tail = new Array(7).fill(0).map((_, i) => {
      const a = (Math.PI * 1.65 * i) / 6;
      return [x, 15.21 + 1.33 * Math.sin(a), 32.73 - 1.75 * Math.cos(a)];
    });
    for (let i = 1; i < tail.length; i++)
      beam(out, 'gold', tail[i - 1], tail[i], 0.47 - i * 0.043, 0.46 - i * 0.041, bright);
  }
  const crest = [
    [1.3, -35.6],
    [3.11, -37.4],
    [5.37, -39.6],
    [7.07, -39.7],
    [8.4, -38.5],
    [9.68, -36.69],
  ];
  loft(
    out,
    'gold',
    (detail ? crest : crest.filter((_, i) => [0, 2, 4, 5].includes(i))).map(([y, z], i) =>
      radialRing(y, Math.max(0.1, 2.46 - 0.48 * i), Math.max(0.12, 1.87 - 0.37 * i), n, [x, z]),
    ),
    shadowGold,
  );
}

function rectangle(x, y, z, rx, rz) {
  return [
    [x - rx, y, z - rz],
    [x - rx, y, z + rz],
    [x + rx, y, z + rz],
    [x + rx, y, z - rz],
  ];
}
function roof(out, x, z, y, rx, rz, tier, rise, detail) {
  for (let i = 0; i < tier; i++) {
    const f = Math.pow(0.73, i);
    const h = y + rise * i;
    const wrap = (offset, w, d) => rectangle(x, h + offset, z, rx * w * f, rz * d * f);
    loft(
      out,
      'roof',
      [wrap(0.05, 1, 1), wrap(rise * 0.42, 0.79, 0.78), wrap(rise * 1.03, 0.63, 0.61)],
      i % 2 ? green : darkGreen,
    );
    if (detail || tier === 4)
      loft(
        out,
        'gold',
        [wrap(0.05, 1.007, 1.009), wrap(0.21, 1.011, 1.013), wrap(0.42, 0.956, 0.963)],
        bright,
      );
    if (detail) {
      for (const a of [-1, 1])
        for (const b of [-1, 1]) {
          const cx = x + a * rx * f,
            cz = z + b * rz * f;
          const flare = Math.max(0.32, f * 0.79);
          beam(
            out,
            'gold',
            [cx - a * 0.63 * f, h + 0.08, cz - b * 0.6 * f],
            [cx + a * 0.19 * f, h + flare, cz + b * 0.16 * f],
            0.16 + 0.36 * f,
            0.18 + 0.24 * f,
            gold,
          );
        }
    }
  }
  const peak = y + tier * rise;
  loft(
    out,
    'gold',
    [
      radialRing(peak - 0.44, 0.91, 0.91, 6, [x, z]),
      radialRing(peak + 0.46, 0.43, 0.43, 6, [x, z]),
      radialRing(peak + 2.3, 0.028, 0.028, 6, [x, z]),
    ],
    bright,
  );
}
function shell(out, detail) {
  box(out, 'stucco', [-19.1, 2.56, -33.05], [19.1, 3.29, 20.1], wood);
  box(out, 'gold', [-19.25, 3.23, -33.15], [19.25, 3.74, 20.3], shadowGold);
  box(out, 'stucco', [-15.65, 3.7, -28.65], [15.65, 8.7, 16.85], green);
  box(out, 'gold', [-16.1, 4.15, -29.08], [16.1, 4.45, 17.25], gold);
  box(out, 'gold', [-16.35, 8.19, -29.36], [16.35, 8.71, 17.32], gold);
  box(out, 'gold', [-9.49, 3.72, 16.78], [9.49, 10.28, 21.45], shadowGold);
  box(out, 'glazed', [-7.68, 4.28, 21.449], [7.68, 9.64, 21.517], darkGreen);
  box(out, 'gold', [-8.3, 9.62, 21.34], [8.3, 9.94, 21.61], gold);
  box(out, 'stucco', [-8.28, 8.62, -13.2], [8.28, 10.69, 5.54], green);
  if (detail) {
    const windows = [0, 8, 11, 13][detail];
    for (const s of [-1, 1]) {
      const x = 15.66 * s;
      for (let i = 0; i < windows; i++) {
        const z = -26.9 + (42.7 * i) / windows;
        const span = 42.7 / windows;
        box(
          out,
          'glazed',
          [x - 0.052, 4.58, z + 0.27],
          [x + 0.052, 7.82, z + span - 0.29],
          darkGreen,
        );
        box(out, 'gold', [x - 0.29, 4.22, z - 0.12], [x + 0.29, 8.17, z + 0.22], gold);
        if (detail > 1) {
          const half = z + 0.5 * span;
          beam(out, 'gold', [x, 6.17, half - 1.18], [x + s * 0.04, 7.63, half], 0.13, 0.18, bright);
          beam(out, 'gold', [x + s * 0.04, 7.63, half], [x, 6.17, half + 1.18], 0.13, 0.18, bright);
        }
      }
    }
    for (const x of [-6.4, -4.23, -0.06, 4.11, 6.32])
      box(out, 'gold', [x - 0.16, 4.26, 21.51], [x + 0.15, 9.68, 21.75], bright);
  }
  roof(out, 0, -4, 10.6, 9.64, 10.72, detail ? 7 : 4, detail ? 1.8 : 3.15, detail);
  roof(out, 0, 12.65, 8.72, 16.2, 7.4, 3, 1.63, detail);
  roof(out, 0, -21.92, 8.72, 16.37, 8.95, 3, 1.56, detail);
}
function palace(out, detail) {
  for (const x of [-10.8, 10.8]) {
    hull(out, x, detail);
    bird(out, x, detail);
  }
  shell(out, detail);
}
export const buildSkyline = (out) => palace(out, 0);
export const buildDistrict = (out) => palace(out, 1);
export const buildStreet = (out) => palace(out, 2);
export const buildCloseup = (out) => palace(out, 3);
