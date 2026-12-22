import {
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  concrete: { graph: 'concrete_plain', slot: 'wall', roughness: 0.9, metallic: 0 },
  green: { graph: 'concrete_plain', slot: 'trim', roughness: 0.89, metallic: 0 },
  roof: { graph: 'metal_painted', slot: 'roof', roughness: 0.73, metallic: 0.11 },
  steel: { graph: 'metal_painted', slot: 'trim', roughness: 0.66, metallic: 0.13 },
  turf: {
    localRef: 'palette:#ffffff',
    name: 'grass pitch and field markings',
    slot: 'foundation',
    roughness: 0.91,
    metallic: 0,
  },
};
const concrete = [0.67, 0.65, 0.58],
  grey = [0.56, 0.55, 0.5],
  green = [0.38, 0.48, 0.34],
  darkgreen = [0.31, 0.42, 0.29],
  shade = [0.44, 0.45, 0.39];
const grass = [0.35, 0.48, 0.285],
  line = [0.84, 0.85, 0.75],
  metal = [0.61, 0.64, 0.62],
  bright = [0.76, 0.78, 0.73];
const full = Math.PI * 2;
function pt(theta, rx, rz, y) {
  return [Math.sin(theta) * rx, y, Math.cos(theta) * rz];
}
function ring(n, rx, rz, y) {
  return Array.from({ length: n }, (_, i) => pt((full * i) / n, rx, rz, y));
}
function q(out, slot, p, c) {
  quad(out, slot, p, normalFor(...p.slice(0, 3)), c);
}
function cap(out, slot, a, b, c) {
  for (let i = 0; i < a.length; i++) {
    const j = (i + 1) % a.length;
    q(out, slot, [a[i], a[j], b[j], b[i]], c);
  }
}
function stands(out, n, detail) {
  const tiers = [3, 5, 9][detail];
  for (let i = 0; i < tiers; i++) {
    const t0 = i / tiers,
      t1 = (i + 1) / tiers;
    const y = 0.74 + 9.72 * t0,
      y1 = 0.74 + 9.72 * t1;
    const inn = ring(n, 44.8 + 31.5 * t0, 77.2 + 31.1 * t0, y),
      outer = ring(n, 44.8 + 31.5 * t1, 77.2 + 31.1 * t1, y);
    const upper = ring(n, 44.8 + 31.5 * t1, 77.2 + 31.1 * t1, y1);
    cap(out, 'green', outer, inn, i % 3 === 1 ? darkgreen : green);
    loft(out, 'green', [upper, outer], shade, { cap: false });
  }
  const terraces = [4, 7, 11][detail];
  const divisions = [12, 24, 42][detail];
  for (let row = 0; row < terraces; row++) {
    const t0 = row / terraces,
      t1 = (row + 1) / terraces;
    const lo = 10.48 + 13.02 * t0,
      hi = 10.48 + 13.02 * t1;
    for (let col = 0; col < divisions; col++) {
      const a = -1.14 + (2.28 * col) / divisions,
        b = -1.14 + (2.28 * (col + 1)) / divisions;
      const x0 = 60.7 + 28.5 * t0,
        z0 = 95.2 + 22.2 * t0;
      const x1 = 60.7 + 28.5 * t1,
        z1 = 95.2 + 22.2 * t1;
      const isAisle = detail === 2 && (col === 8 || col === 20 || col === 33);
      q(
        out,
        'green',
        [pt(a, x1, z1, lo), pt(b, x1, z1, lo), pt(b, x0, z0, lo), pt(a, x0, z0, lo)],
        isAisle ? concrete : darkgreen,
      );
      q(
        out,
        'concrete',
        [pt(b, x1, z1, hi), pt(a, x1, z1, hi), pt(a, x1, z1, lo), pt(b, x1, z1, lo)],
        grey,
      );
    }
  }
  for (let i = 0; i < 11; i++) {
    const a = -1.095 + (2.19 * i) / 10;
    const [x, , z] = pt(a, 87.4, 115.43, 0);
    box(out, 'concrete', [x - 1.42, 0, z - 1.32], [x + 1.42, 22.9, z + 1.32], concrete);
  }
}
function stadium(out, detail) {
  const n = [24, 44, 72][detail];
  loft(
    out,
    'concrete',
    [ring(n, 80.25, 111.2, 0), ring(n, 79.6, 110.4, 5.6), ring(n, 76.3, 108.35, 10.54)],
    concrete,
    { cap: false },
  );
  cap(out, 'green', ring(n, 76.3, 108.35, 10.54), ring(n, 75.25, 106.5, 10.58), green);
  stands(out, n, detail);
  cap(out, 'turf', ring(n, 44.8, 77.2, 0.76), ring(n, 0.085, 0.092, 0.76), grass);
  box(out, 'turf', [-34, 0.74, -52.5], [34, 0.794, 52.5], grass);
  if (detail) {
    for (let i = 0; i < 8; i++) {
      const z = -52.5 + (i * 105) / 8;
      box(
        out,
        'turf',
        [-33.88, 0.794, z],
        [33.88, 0.806, z + 105 / 8 - 0.05],
        i % 2 === 0 ? grass : [0.39, 0.51, 0.3],
      );
    }
    for (const z of [-52.5, 0, 52.5])
      box(out, 'turf', [-34, 0.804, z - 0.093], [34, 0.837, z + 0.093], line);
    for (const x of [-34, 34])
      box(out, 'turf', [x - 0.093, 0.804, -52.5], [x + 0.093, 0.837, 52.5], line);
    if (detail === 2)
      cap(out, 'turf', ring(24, 9.15, 9.15, 0.84), ring(24, 8.93, 8.93, 0.84), line);
  }
  box(out, 'roof', [-72.4, 16.3, -55.5], [-47.6, 17.04, 51.9], metal);
  box(out, 'concrete', [-72.02, 8.74, -55.1], [-70.0, 16.62, 51.68], concrete);
  if (detail)
    for (const z of [-53.0, -31.44, -9.48, 12.45, 31.8, 50.4])
      tube(out, 'steel', [-66.1, 9.7, z], [-66.1, 16.33, z], 0.2, metal, 6);
  for (const x of [-76.38, 76.38])
    for (const z of [-69.1, 69.1]) {
      box(out, 'concrete', [x - 0.77, 0, z - 0.77], [x + 0.77, 1.4, z + 0.77], grey);
      tube(out, 'steel', [x, 1.34, z], [x, 38.7, z], 0.18, metal, detail === 2 ? 8 : 4);
      box(out, 'steel', [x - 2.17, 36.84, z - 0.38], [x + 2.17, 38.9, z + 0.38], metal);
      if (detail === 2)
        for (let i = 0; i < 5; i++) {
          const lx = x + (0.8 * i - 1.6);
          box(out, 'steel', [lx - 0.23, 37.51, z + 0.39], [lx + 0.23, 38.4, z + 0.54], bright);
        }
    }
}
export const buildMaster = outward(function buildMaster(out) {
  stadium(out, 2);
});
export const buildDistrict = outward(function buildDistrict(out) {
  stadium(out, 1);
});
export const buildSkyline = outward(function buildSkyline(out) {
  stadium(out, 0);
}, { maxTriangles: 1000 });
