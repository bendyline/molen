/** Four theater volumes under a sea-facing silver cloud canopy. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import {
  chamferedRectangle,
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
export const surfaces = {
  base: { slot: 'foundation', graph: 'stone_granite', roughness: 0.9, metallic: 0 },
  stone: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.86, metallic: 0 },
  roof: { slot: 'roof', graph: 'metal_stainless_beadblasted', roughness: 0.53, metallic: 0.22 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.65, metallic: 0.16 },
  glass: {
    slot: 'window',
    localRef: 'palette:#5b747a',
    name: 'Sea-view foyer glass',
    roughness: 0.3,
    metallic: 0.2,
  },
  door: {
    slot: 'door',
    localRef: 'palette:#46504f',
    name: 'Foyer doors',
    roughness: 0.58,
    metallic: 0.14,
  },
};
const granite = [0.55, 0.54, 0.49],
  stone = [0.62, 0.59, 0.52],
  shade = [0.37, 0.42, 0.42];
const silver = [
  [0.77, 0.79, 0.76],
  [0.7, 0.74, 0.72],
  [0.74, 0.76, 0.74],
];
const glass = [
  [0.29, 0.4, 0.45],
  [0.32, 0.44, 0.47],
  [0.37, 0.48, 0.5],
  [0.34, 0.45, 0.48],
];
function face(out, s, p, c) {
  quad(out, s, p, normalFor(...p.slice(0, 3)), c);
}
const hallData = [
  [-46, 21, 63, 62, 29.05, 3.2],
  [40, 20, 57, 65, 28.55, 5.3],
  [-45, -43, 59, 45, 28.1, 1.5],
  [39, -43, 64, 45, 28.05, 2.9],
];
function hall(out, [cx, cz, w, d, h, chamfer], tier) {
  const bottom = chamferedRectangle(cx, 4.5, cz, w, d, chamfer),
    top = chamferedRectangle(cx, h, cz, w, d, chamfer);
  loft(out, 'stone', [bottom, top], stone);
  const n = tier === 2 ? 24 : tier === 1 ? 13 : 5;
  for (const sign of [-1, 1]) {
    const z = cz + sign * (d / 2 + 0.1);
    for (let i = 0; i < n; i++) {
      const x = cx - w / 2 + chamfer + (i * (w - 2 * chamfer)) / n;
      const span = (w - 2 * chamfer) / n - 0.17,
        y = sign === 1 ? 5.0 : 9.8,
        upper = h - 1.8;
      const p = [
        [x, y, z],
        [x + span, y, z],
        [x + span, upper, z],
        [x, upper, z],
      ];
      face(
        out,
        'glass',
        sign > 0 ? p : p.reverse(),
        glass[(Math.floor(i / 2) + sign + 7) % glass.length],
      );
      if (tier === 2) box(out, 'trim', [x - 0.12, y, z - 0.06], [x + 0.12, upper, z + 0.07], shade);
    }
    for (const y of [12.1, 20.1])
      box(
        out,
        'trim',
        [cx - w / 2 + chamfer, y, z - 0.17],
        [cx + w / 2 - chamfer, y + 0.34, z + 0.18],
        shade,
      );
  }
  if (tier !== 0)
    box(
      out,
      'door',
      [cx - w * 0.2, 4.61, cz + d / 2 + 0.09],
      [cx + w * 0.2, 8.65, cz + d / 2 + 0.27],
      shade,
    );
}
function canopyHeight(s, t) {
  return 35.4 + 2.55 * Math.cos(3.8 * s - 0.3) + 1.55 * Math.sin(2.9 * t + 2.3 * s) - 0.63 * t * t;
}
function canopyWidth(s) {
  return 67.5 + 12.3 * Math.cos(s * Math.PI * 0.54) + 3.6 * Math.cos(2.8 * s + 0.6);
}
function cloud(out, tier) {
  const nx = tier === 2 ? 64 : tier === 1 ? 32 : 14;
  const rows = tier === 2 ? 18 : tier === 1 ? 9 : 4;
  const at = (i, j, under = 0) => {
    const s = -1 + (2 * i) / nx,
      t = -1 + (2 * j) / rows;
    const x = 91.8 * s;
    const width = canopyWidth(s);
    const z = t * width + 2.6 * Math.sin(3.3 * s);
    const y =
      35.4 + 2.55 * Math.cos(3.8 * s - 0.3) + 1.55 * Math.sin(2.9 * t + 2.3 * s) - 0.63 * t * t;
    return [x, y - under, z];
  };
  for (let i = 0; i < nx; i++) {
    for (let j = 0; j < rows; j++) {
      const p = [at(i, j), at(i, j + 1), at(i + 1, j + 1), at(i + 1, j)];
      face(out, 'roof', p, silver[i % silver.length]);
      if (tier === 2 && (i % 2 === 0 || j === 0 || j === rows - 1)) {
        const seam = p.map(([x, y, z], k) => [x + (k >= 2 ? 0 : 0.13), y + 0.045, z]);
        seam[2] = [p[0][0] + 0.37, p[1][1] + 0.048, p[1][2]];
        seam[3] = [p[0][0] + 0.37, p[0][1] + 0.045, p[0][2]];
        face(out, 'trim', seam, [0.6, 0.66, 0.65]);
      }
    }
    for (const j of [0, rows]) {
      const p = [at(i, j, 1.34), at(i + 1, j, 1.34), at(i + 1, j), at(i, j)];
      face(out, 'roof', j === 0 ? p.reverse() : p, silver[2]);
    }
  }
  for (const i of [0, nx])
    for (let j = 0; j < rows; j++) {
      const p = [at(i, j, 1.34), at(i, j + 1, 1.34), at(i, j + 1), at(i, j)];
      face(out, 'roof', i === nx ? p.reverse() : p, silver[2]);
    }
  for (let i = 0; i < nx; i++)
    for (let j = 0; j < rows; j++) {
      const p = [at(i, j, 1.29), at(i + 1, j, 1.29), at(i + 1, j + 1, 1.29), at(i, j + 1, 1.29)];

      face(out, 'roof', p, [0.58, 0.63, 0.62]);
    }
}
function theater(out, tier) {
  loft(
    out,
    'base',
    [chamferedRectangle(0, 0, 1, 178, 153, 8), chamferedRectangle(0, 4.53, 1, 178, 153, 8)],
    granite,
  );
  for (const data of hallData) hall(out, data, tier);
  cloud(out, tier);
  // The south arrival photograph shows a continuous glazed foyer and projecting roof ribs.
  box(out, 'glass', [-52, 4.52, 52.9], [52, 28, 54.4], glass[0]);
  if (tier !== 0) {
    for (let y = 6; y < 28; y += 2.5)
      box(out, 'trim', [-52.1, y, 54.39], [52.1, y + 0.19, 54.65], shade);
    for (let x = -48; x <= 48; x += 8)
      box(out, 'trim', [x - 0.12, 4.6, 54.42], [x + 0.12, 28, 54.78], shade);
    for (let x = -90; x <= 90; x += tier === 2 ? 3 : 6) {
      const s = x / 91.8,
        z = canopyWidth(s) + 2.6 * Math.sin(3.3 * s),
        y = canopyHeight(s, 1);
      box(out, 'trim', [x - 0.35, y - 1.5, z - 1.7], [x + 0.35, y + 0.4, z + 2], silver[1]);
    }
  }
  const steps = tier === 2 ? 14 : tier === 1 ? 7 : 4;
  for (let k = 0; k < steps; k++) {
    const z = 67 + (20.4 * k) / steps,
      half = 50.8 + k * 0.3;
    box(
      out,
      'base',
      [-half, 0, z],
      [half, 4.48 * (1 - k / steps), z + 20.4 / steps + 0.1],
      granite,
    );
  }
  for (const x of [-75, 75]) {
    box(out, 'base', [x - 13.2, 0, 66], [x + 13.2, 3.24, 82], granite);
    box(out, 'base', [x - 15.9, 0, 76], [x + 15.9, 1.74, 88], granite);
  }
  if (tier !== 0) {
    for (const x of [-77, -17, 17, 76]) {
      const s = x / 91.8,
        t = (55.42 - 2.6 * Math.sin(3.3 * s)) / canopyWidth(s);
      box(out, 'trim', [x - 0.6, 4.53, 54.8], [x + 0.6, canopyHeight(s, t) - 1.24, 56.03], shade);
    }
    box(out, 'stone', [-19, 4.53, -62], [19, 8.91, 43], stone);
  }
}
export const buildModel = outward((out) => theater(out, 2));
export const buildDistrict = outward((out) => theater(out, 1));
export const buildSkyline = outward((out) => theater(out, 0));
