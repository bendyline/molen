/** Haizhisha open bowl, saddle roof and helical pale metal facade. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import {
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.9, metallic: 0 },
  wall: { slot: 'wall', graph: 'concrete_panel', roughness: 0.83, metallic: 0 },
  roof: { slot: 'roof', graph: 'metal_stainless_beadblasted', roughness: 0.57, metallic: 0.17 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.66, metallic: 0.18 },
  glass: {
    slot: 'window',
    localRef: 'palette:#5d7173',
    name: 'Entry glazing',
    roughness: 0.4,
    metallic: 0.14,
  },
  seat: {
    slot: 'trim',
    localRef: 'palette:#ffffff',
    name: 'Blue and yellow stand sectors',
    roughness: 0.86,
    metallic: 0,
  },
  turf: {
    slot: 'foundation',
    localRef: 'palette:#ffffff',
    name: 'Field and track surfaces',
    roughness: 0.92,
    metallic: 0,
  },
};
const pale = [
  [0.75, 0.77, 0.74],
  [0.7, 0.74, 0.72],
  [0.78, 0.78, 0.73],
  [0.73, 0.76, 0.75],
];
const concrete = [0.57, 0.56, 0.51],
  dark = [0.36, 0.42, 0.42],
  track = [0.25, 0.43, 0.57];
const seatBlue = [
  [0.25, 0.39, 0.54],
  [0.3, 0.44, 0.58],
  [0.33, 0.47, 0.61],
];
const seatGold = [
  [0.64, 0.58, 0.27],
  [0.7, 0.63, 0.3],
  [0.66, 0.59, 0.28],
];
function face(out, s, p, c) {
  quad(out, s, p, normalFor(...p.slice(0, 3)), c);
}
const point = (a, rx, rz, y) => [rx * Math.cos(a), y, rz * Math.sin(a)];
// OSM 19986461 gives an outer ellipse of 280 × 298 m and a roof aperture
// about 154 × 221 m. Estimate the high sides at one sixth the outer width
// in the open side view by Sprt98, with the saddle falling to 27 m at the ends.
const ridge = (a) => 37 + 10 * Math.cos(2 * a);
function arcStrip(out, slot, n, a, b, col) {
  for (let i = 0; i < n; i++) {
    const l = (-2 * Math.PI * i) / n,
      r = (-2 * Math.PI * (i + 1)) / n;
    face(out, slot, [a(l), a(r), b(r), b(l)], typeof col === 'function' ? col(i) : col);
  }
}
function shell(out, tier, n) {
  const rows =
    tier === 0
      ? [0, 0.5, 1]
      : tier === 1
        ? [0, 0.23, 0.48, 0.74, 1]
        : [0, 0.14, 0.28, 0.43, 0.58, 0.72, 0.86, 1];
  const skin = (a, t) => {
    const b = a + (Math.PI / 10) * (1 - t);
    const scale = 0.88 + 0.12 * t + 0.04 * Math.sin(t * Math.PI);
    return point(b, 140 * scale, 149 * scale, 6 + (ridge(b) - 6) * t);
  };
  for (let row = 1; row < rows.length; row++) {
    const u = rows[row - 1],
      v = rows[row];
    arcStrip(
      out,
      'roof',
      n,
      (a) => skin(a, u),
      (a) => skin(a, v),
      (i) => pale[(Math.floor(i / (tier === 0 ? 2 : 3)) + row) % pale.length],
    );
  }
  if (tier === 2)
    for (let i = 0; i < n; i++) {
      const a = (-2 * Math.PI * i) / n;
      for (let j = 1; j < rows.length; j++) {
        const at = (b, t) => skin(b, t).map((v, k) => (k === 1 ? v : v * 1.0018));
        face(
          out,
          'trim',
          [
            at(a + 0.009, rows[j - 1]),
            at(a - 0.009, rows[j - 1]),
            at(a - 0.009, rows[j]),
            at(a + 0.009, rows[j]),
          ],
          [0.12, 0.17, 0.2],
        );
      }
    }
  const outer = (a) => point(a, 140, 149, ridge(a));
  const mid = (a) => point(a, 109, 130, ridge(a) + 1);
  const inner = (a) => point(a, 77, 110.5, ridge(a) - 2);
  arcStrip(out, 'roof', n, outer, mid, (i) => pale[i % 3]);
  arcStrip(out, 'roof', n, mid, inner, (i) => pale[(1 + i) % 3]);
  arcStrip(out, 'trim', n, inner, (a) => point(a, 77.2, 110.7, ridge(a) - 3), dark);
}
function interior(out, tier, n) {
  loft(out, 'turf', [radialRing(1.0, 65.1, 106.1, n), radialRing(1.02, 65.1, 106.1, n)], track);
  loft(
    out,
    'turf',
    [radialRing(1.02, 48.8, 88.2, n), radialRing(1.035, 48.8, 88.2, n)],
    [0.31, 0.43, 0.27],
  );
  const rr = tier === 2 ? 14 : tier === 1 ? 7 : 3;
  const section = (a, u) => point(a, 66 + 48 * u, 107 + 21 * u, 1.1 + u * (ridge(a) - 10));
  for (let row = 1; row <= rr; row++) {
    const u = (row - 1) / rr,
      v = row / rr;
    const color = (i) => {
      const group = Math.floor((i + row * 2) / (tier === 0 ? 3 : 5));
      return (group % 5 < 2 ? seatGold : seatBlue)[(group + row) % 3];
    };
    if (tier !== 2) {
      arcStrip(
        out,
        'seat',
        n,
        (a) => section(a, u),
        (a) => section(a, v),
        color,
      );
      continue;
    }
    const tread = (a) => {
      const [x, , z] = section(a, v);
      return [x, section(a, u)[1], z];
    };
    arcStrip(out, 'seat', n, tread, (a) => section(a, u), color);
    arcStrip(out, 'wall', n, (a) => section(a, v), tread, [0.57, 0.58, 0.53]);
  }
  for (let stripe = 0; stripe < (tier === 2 ? 8 : 2); stripe++) {
    const u = (stripe + 0.5) / (tier === 2 ? 8 : 2);
    arcStrip(
      out,
      'turf',
      n,
      (a) => point(a, 49.1 + 15.8 * u, 88.6 + 17.3 * u, 1.049),
      (a) => point(a, 49 + 15.8 * u, 88.5 + 17.3 * u, 1.049),
      [0.72, 0.75, 0.7],
    );
  }
  for (let j = 0; j < 9; j++) {
    const a = -52.5 + (j * 105) / 9,
      b = a + 105 / 9;
    box(
      out,
      'turf',
      [-34, 1.034, a],
      [34, 1.09, b],
      j % 2 ? [0.29, 0.45, 0.26] : [0.34, 0.48, 0.29],
    );
  }
  if (tier !== 2) return;
  for (const x of [-33.76, 33.76])
    box(out, 'turf', [x - 0.11, 1.09, -52.5], [x + 0.11, 1.1, 52.5], [0.78, 0.8, 0.68]);
  for (const z of [-52.39, 0, 52.39])
    box(out, 'turf', [-33.92, 1.09, z - 0.11], [33.92, 1.1, z + 0.11], [0.78, 0.8, 0.68]);
}
function stadium(out, tier) {
  const n = tier === 2 ? 96 : tier === 1 ? 48 : 24;
  loft(out, 'base', [radialRing(0, 145, 154, n), radialRing(0.95, 145, 154, n)], concrete);
  arcStrip(
    out,
    'glass',
    n,
    (a) => point(a, 120, 128, 0.92),
    (a) => point(a, 124, 132, 7),
    dark,
  );
  shell(out, tier, n);
  interior(out, tier, n);
  if (tier !== 0)
    for (const x of [-76, -54, 54, 76]) {
      for (let j = 0; j < 5; j++)
        box(
          out,
          'base',
          [x - 9, 0, 116 + j * 2.6],
          [x + 9, 2.43 - j * 0.32, 118.7 + j * 2.6],
          concrete,
        );
    }
}
export const buildModel = outward((out) => stadium(out, 2));
export const buildDistrict = outward((out) => stadium(out, 1), { maxTriangles: 4000 });
export const buildSkyline = outward((out) => stadium(out, 0), { maxTriangles: 1000 });
