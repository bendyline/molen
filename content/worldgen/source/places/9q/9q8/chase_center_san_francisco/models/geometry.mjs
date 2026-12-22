/** Mission Bay's curved silver arena, deeply glazed west and southeast entries. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import {
  chamferedRectangle,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.87, metallic: 0 },
  panel: { slot: 'wall', graph: 'metal_stainless_beadblasted', roughness: 0.6, metallic: 0.16 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.61, metallic: 0.2 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.69, metallic: 0.18 },
  glass: {
    slot: 'window',
    localRef: 'palette:#586e78',
    name: 'Arena atrium glazing',
    roughness: 0.27,
    metallic: 0.17,
  },
  entry: {
    slot: 'door',
    localRef: 'palette:#3f4d51',
    name: 'Arena doors',
    roughness: 0.58,
    metallic: 0.15,
  },
};
const concrete = [0.57, 0.56, 0.51];
const silver = [
  [0.71, 0.72, 0.69],
  [0.65, 0.68, 0.68],
  [0.73, 0.75, 0.74],
  [0.79, 0.79, 0.75],
];
const glass = [
  [0.25, 0.36, 0.4],
  [0.27, 0.4, 0.44],
  [0.34, 0.44, 0.47],
  [0.29, 0.39, 0.43],
  [0.38, 0.48, 0.5],
];
const shadow = [0.31, 0.34, 0.34];
const bands = [
  [2.3, 5.75, 75.3, 67.0],
  [6.15, 11.95, 76.85, 68.42],
  [12.28, 18.7, 78.2, 69.9],
  [19.18, 25.28, 78.8, 70.31],
  [25.74, 31.3, 77.85, 70.1],
  [31.64, 36.1, 76.03, 69.3],
  [36.5, 40.85, 73.35, 67.75],
];
function face(out, s, p, c) {
  quad(out, s, p, normalFor(...p.slice(0, 3)), c);
}
function ringAt(a, rx, rz, y) {
  return [rx * Math.cos(a), y, rz * Math.sin(a)];
}
function atEntry(a, center, width) {
  return Math.cos(a - center) > Math.cos(width);
}
function arena(out, tier) {
  const n = tier === 2 ? 96 : tier === 1 ? 48 : 24;
  loft(out, 'base', [radialRing(0, 76, 69, n), radialRing(2.4, 76, 69, n)], concrete);
  loft(out, 'glass', [radialRing(2.4, 72.4, 64.45, n), radialRing(35.9, 73.4, 65.45, n)], glass[0]);
  for (let band = 0; band < bands.length; band++) {
    const [y, top, rx, rz] = bands[band];
    for (let i = 0; i < n; i++) {
      const a = (-2 * Math.PI * i) / n,
        b = (-2 * Math.PI * (i + 1)) / n,
        m = (a + b) / 2;
      const width = band < 3 ? 0.65 : band < 5 ? 0.49 : 0.39;
      const open = band < 6 && (atEntry(m, Math.PI / 2, width) || atEntry(m, -0.73, width * 0.62));
      const p = (t, level, dr = 0) => ringAt(t, rx + dr, rz + dr, level);
      if (open) {
        const inner = (t, h) => ringAt(t, 73.7, 65.61, h);
        face(
          out,
          'glass',
          [inner(a, y), inner(b, y), inner(b, top + 0.3), inner(a, top + 0.3)],
          glass[(band + i * 7) % glass.length],
        );
        if (tier !== 0) {
          const k = (w) => ringAt(a + w, 73.9, 65.85, y);
          const f = [k(-0.0017), k(0.0017), k(0.0017), k(-0.0017)];
          f[2][1] = top + 0.32;
          f[3][1] = top + 0.32;
          face(out, 'trim', f.reverse(), shadow);
        }
        continue;
      }
      const rise = (t) => 0.45 * Math.cos(t * 2 + band * 0.65);
      const x = p(a, y + rise(a), -0.55),
        z = p(b, y + rise(b), -0.55);
      const u = p(a, top + rise(a)),
        v = p(b, top + rise(b));
      face(
        out,
        'panel',
        [x, z, v, u],
        silver[(band + (tier === 2 ? Math.floor(i / 7) % 2 : 0)) % silver.length],
      );
      if (tier !== 0) {
        face(
          out,
          'trim',
          [u, v, p(b, top + rise(b), -0.58), p(a, top + rise(a), -0.58)],
          silver[3],
        );
      }
    }
  }
  loft(
    out,
    'roof',
    [radialRing(39.9, 73.2, 67.7, n), radialRing(41.148, 72.45, 67.0, n)],
    [0.4, 0.44, 0.45],
  );
  loft(
    out,
    'roof',
    [radialRing(41.14, 66.2, 60.4, n), radialRing(41.48, 65.9, 60.1, n)],
    [0.47, 0.5, 0.5],
  );
  const count = tier === 2 ? 14 : tier === 1 ? 5 : 2;
  for (let i = 0; i < count; i++) {
    const x = -52 + ((i + 0.5) * 104) / count;
    box(out, 'roof', [x - 0.12, 41.469, -33], [x + 0.12, 41.51, 33], [0.42, 0.45, 0.45]);
  }
  loft(
    out,
    'base',
    [chamferedRectangle(0, 0, 73, 91, 38, 7), chamferedRectangle(0, 0.24, 73, 91, 38, 7)],
    concrete,
  );
  box(out, 'entry', [-29, 2.2, 60.3], [29, 6.5, 65.95], shadow);
  for (let j = 0; j < (tier === 0 ? 4 : 10); j++) {
    const rise = tier === 0 ? 0.55 : 0.22,
      run = tier === 0 ? 2.5 : 1.0;
    const z = 65.8 + j * run;
    box(
      out,
      'base',
      [-33 - j * 0.26, 0, z],
      [33 + j * 0.26, 2.62 - j * rise, z + run + 0.12],
      concrete,
    );
  }
  if (tier !== 0) {
    box(out, 'trim', [-33, 6.11, 65.97], [33, 7.03, 66.75], silver[1]);
    for (let k = 0; k < (tier === 2 ? 13 : 6); k++) {
      const x = -28 + ((k + 0.5) * 56) / (tier === 2 ? 13 : 6);
      box(out, 'trim', [x - 0.11, 2.6, 65.79], [x + 0.11, 6.15, 66.03], silver[0]);
    }
    loft(
      out,
      'base',
      [chamferedRectangle(52, 0, -50, 39, 24, 4), chamferedRectangle(52, 1.1, -50, 39, 24, 4)],
      concrete,
    );
  }
}
export const buildModel = outward((out) => arena(out, 2));
export const buildDistrict = outward((out) => arena(out, 1));
export const buildSkyline = outward((out) => arena(out, 0), { maxTriangles: 1000 });
