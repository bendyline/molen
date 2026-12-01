/** Disseny Hub Barcelona's zinc-fold exhibition gallery and split-level site. */
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  wall: { graph: 'concrete_plain', slot: 'wall', roughness: 0.88, metallic: 0 },
  ground: { graph: 'stone_ashlar', slot: 'foundation', roughness: 0.9, metallic: 0 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.79, metallic: 0.035 },
  zinc: { graph: 'metal_painted', slot: 'trim', roughness: 0.59, metallic: 0.2 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.25, metallic: 0.12 },
  water: { localRef: 'palette:#a6dfd6', slot: 'window', roughness: 0.26, metallic: 0.02 },
  terrace: { graph: 'concrete_panel', slot: 'wall', roughness: 0.92, metallic: 0 },
};
const iron = [0.294, 0.323, 0.313],
  mineral = [0.583, 0.579, 0.54],
  glass = [0.135, 0.274, 0.288];
const tint = (rgb, k) => rgb.map((v) => v * k);
const face = (out, slot, p, color) => quad(out, slot, p, normalFor(...p.slice(0, 3)), color);

function gallery(out, tier) {
  const slices = [
    { z: -33, x: -8, w: 13, low: 8.2, high: 21.23 },
    { z: -16, x: -5.4, w: 15.1, low: 8.1, high: 22.3 },
    { z: 6.8, x: -2.05, w: 17.5, low: 8.3, high: 22.3 },
    { z: 18, x: -1, w: 18.8, low: 8.35, high: 22.3 },
    { z: 26.4, x: 1.1, w: 16.6, low: 10.15, high: 22.3 },
    { z: 38, x: 2.7, w: 12.55, low: 14.2, high: 21.7 },
  ];
  const p = (s, axis, y) => [s.x + s.w * axis, y, s.z];
  for (let j = 0; j < slices.length - 1; j++) {
    const a = slices[j],
      b = slices[j + 1];
    face(
      out,
      'roof',
      [p(a, -1, a.high), p(b, -1, b.high), p(b, 1, b.high), p(a, 1, a.high)],
      tint(iron, 1.12),
    );
    face(
      out,
      'zinc',
      [p(a, -1, a.low), p(a, 1, a.low), p(b, 1, b.low), p(b, -1, b.low)],
      tint(iron, 0.73),
    );
    for (const sign of [-1, 1]) {
      const interp = (u, v, d = 0) => {
        const x = a.x + (b.x - a.x) * u + sign * (a.w + (b.w - a.w) * u + d);
        const low = a.low + (b.low - a.low) * u,
          high = a.high + (b.high - a.high) * u;
        return [x, low + (high - low) * v, a.z + (b.z - a.z) * u];
      };
      const count = tier === 'master' ? 12 : tier === 'district' ? 6 : 2;
      const emit = (slot, points, col) =>
        face(out, slot, sign > 0 ? points.reverse() : points, col);
      for (let i = 0; i < count; i++) {
        const u = i / count,
          v = (i + 1) / count;
        emit(
          'zinc',
          [interp(u, 0), interp(v, 0), interp(v, 1), interp(u, 1)],
          tint(iron, 0.88 + ((i * 9 + j * 7) % 13) * 0.014),
        );
      }
      if (j === 4) continue;
      const windows = tier === 'master' ? 3 : 2;
      for (let i = 0; i < windows; i++) {
        const u = (i + 0.16) / windows,
          v = (i + 0.82) / windows;
        const y = 0.29 + ((j + i) % 3) * 0.16;
        emit(
          'glass',
          [
            interp(u, y, 0.094),
            interp(v, y + 0.09, 0.094),
            interp(v, y + 0.168, 0.094),
            interp(u, y + 0.065, 0.094),
          ],
          tint(glass, 0.82 + 0.07 * ((i + 2 * j) % 5)),
        );
      }
    }
  }
  const a = slices[0],
    b = slices.at(-1);
  face(
    out,
    'zinc',
    [p(a, 1, a.low), p(a, -1, a.low), p(a, -1, a.high), p(a, 1, a.high)],
    tint(iron, 0.89),
  );
  const front = (x, y) => [x + b.x, y, b.z + 0.025];
  face(
    out,
    'zinc',
    [p(b, -1, b.low), p(b, 1, b.low), p(b, 1, b.high), p(b, -1, b.high)],
    tint(iron, 1.03),
  );
  const n = tier === 'master' ? 14 : tier === 'district' ? 8 : 4;
  for (let i = 0; i < n; i++) {
    const x = -11.42 + (22.84 * i) / n,
      end = -11.42 + (22.84 * (i + 1)) / n - 0.12;
    face(
      out,
      'glass',
      [front(x, 16.2), front(end, 16.2), front(end, 20.6), front(x, 20.6)],
      tint(glass, 0.83 + ((i * 5) % 11) * 0.032),
    );
  }
  box(out, 'zinc', [-3, 22.27, -13], [8, 22.58, -2], tint(iron, 0.9));
}
function site(out, tier) {
  box(out, 'ground', [-34, 0, -45], [35, 0.35, 46], tint(mineral, 0.91));
  box(out, 'glass', [-24, 0.35, -40], [25.4, 6.22, 14], tint(glass, 0.9));
  box(out, 'wall', [-24.2, 0.35, -39.7], [-22.31, 6.22, 13.18], tint(mineral, 0.92));
  box(out, 'wall', [-25.5, 6.22, -41], [28.2, 7.26, 17.4], tint(mineral, 1.02));
  box(out, 'terrace', [-24.9, 7.27, -40.5], [27.5, 7.58, 16.72], [0.552, 0.602, 0.465]);
  box(out, 'glass', [-17.5, 7.55, -26], [16.5, 9.55, 16.22], tint(glass, 0.76));
  box(out, 'wall', [-14.7, 0.35, -27], [7.4, 8.58, -4.3], tint(mineral, 0.96));
  box(out, 'ground', [-29, 0.37, 19.3], [32, 6.76, 46], tint(mineral, 0.99));
  box(out, 'ground', [-28.5, 6.76, 19.55], [31.7, 7.12, 45.9], tint(mineral, 1.03));
  box(out, 'glass', [-15.8, 7.13, 15.9], [12.3, 10.45, 19.63], tint(glass, 0.91));
  box(out, 'water', [30.45, 0.36, -39.7], [34.15, 0.42, 14.08], [0.104, 0.332, 0.321]);
  box(out, 'ground', [34.25, 0.38, -40], [34.65, 0.54, 14.35], tint(mineral, 0.86));
  const steps = tier === 'master' ? 23 : tier === 'district' ? 14 : 5;
  for (let i = 0; i < steps; i++) {
    const y = (i * 6.52) / steps,
      z = -14.6 + i * 0.92 * (23 / steps);
    box(
      out,
      'ground',
      [26.15, 0.37, z],
      [29.65, 0.37 + y + 6.52 / steps, z + 0.92 * (23 / steps)],
      tint(mineral, 0.89 + 0.035 * (i % 3)),
    );
  }
  if (tier === 'skyline') return;
  beam(out, 'zinc', [29.71, 1, -14.2], [29.71, 7.81, 7.1], 0.11, 0.12, iron);
  const n = tier === 'master' ? 35 : 16;
  for (let i = 0; i < n; i++) {
    const z = -39.7 + (53.2 * i) / n;
    box(out, 'zinc', [25.42, 0.35, z], [25.59, 6.22, z + 0.09], tint(iron, 0.85));
  }
  const columns = tier === 'master' ? 21 : 10;
  for (let i = 0; i < columns; i++) {
    const x = -12.8 + (25.1 * i) / columns;
    box(out, 'zinc', [x, 7.14, 19.64], [x + 0.083, 10.33, 19.76], tint(iron, 0.96));
  }
}

function asset(out, tier) {
  site(out, tier);
  gallery(out, tier);
}
export const buildMaster = (out) => asset(out, 'master');
export const buildDistrict = (out) => asset(out, 'district');
export const buildSkyline = (out) => asset(out, 'skyline');
