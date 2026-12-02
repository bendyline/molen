import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  base: { graph: 'stone_limestone', slot: 'foundation', roughness: 0.9, metallic: 0 },
  facade: { graph: 'metal_stainless_beadblasted', slot: 'wall', roughness: 0.59, metallic: 0.32 },
  filigree: { graph: 'metal_stainless', slot: 'trim', roughness: 0.53, metallic: 0.37 },
  roof: { graph: 'metal_standing_seam', slot: 'roof', roughness: 0.62, metallic: 0.31 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'dark blue-gray convention glazing',
    roughness: 0.32,
    metallic: 0.15,
    slot: 'window',
  },
};

const cream = [0.73, 0.7, 0.63];
const glazing = [0.22, 0.32, 0.35];
const slate = [0.44, 0.5, 0.51];
const silver = [0.78, 0.81, 0.79];
const roof = [0.69, 0.71, 0.69];
const fascia = [0.71, 0.73, 0.71];

function shape(a, scale = 1) {
  const face = (n) => Math.sign(n) * Math.sqrt(Math.abs(n));
  return [117.7 * scale * face(Math.cos(a)), 72.8 * scale * face(Math.sin(a))];
}

function wave(x, z) {
  return 23.18 + 2.58 * Math.cos(x / 32.2 + 0.7) + 2.11 * Math.sin(x / 47.3 + z / 122);
}

function ring(a, scale, y, factor = 0) {
  const [x, z] = shape(a, scale);
  return [x, y + (wave(x, z) - 23.18) * factor, z];
}

function panel(out, slot, p, outside, tint) {
  const normal = normalFor(...p.slice(0, 3));
  const order = normal.reduce((sum, v, i) => sum + v * outside[i], 0) > 0 ? p : p.toReversed();
  quad(out, slot, order, normalFor(...order.slice(0, 3)), tint);
}

function triangle(out, slot, p, direction, tint) {
  const check = normalFor(...p);
  const order = check[1] * direction > 0 ? p : p.toReversed();
  out.addTriangle(
    slot,
    'palette:#ffffff',
    order,
    normalFor(...order),
    [
      [0, 1],
      [1, 1],
      [0.5, 0],
    ],
    tint,
  );
}

function building(out, detail) {
  const sides = [24, 40, 64][detail];
  const angle = (i) => (i * Math.PI * 2) / sides;
  const tiers = [
    [1.003, 0, 0, 'base', cream],
    [1.003, 0.87, 0, 'base', cream],
    [0.982, 1.13, 0, 'facade', fascia],
    [0.982, 9.78, 0.1, 'glass', glazing],
    [0.994, 10.43, 0.31, 'facade', fascia],
    [0.981, 18.15, 0.64, 'glass', slate],
    [1.0, 21.72, 0.92, 'facade', fascia],
    [1.026, 23.18, 1, 'filigree', silver],
    [1.023, 24.46, 1, 'roof', roof],
    [0.973, 25.3, 0.75, 'roof', roof],
  ];
  for (let i = 0; i < sides; i++) {
    const a = angle(i),
      b = angle(i + 1),
      mid = (a + b) * 0.5;
    const outside = [Math.cos(mid), 0, Math.sin(mid)];
    for (let k = 1; k < tiers.length; k++) {
      const [sc0, y0, f0] = tiers[k - 1],
        [sc1, y1, f1, slot, tint] = tiers[k];
      panel(
        out,
        slot,
        [ring(a, sc0, y0, f0), ring(b, sc0, y0, f0), ring(b, sc1, y1, f1), ring(a, sc1, y1, f1)],
        outside,
        tint,
      );
    }
    triangle(out, 'base', [ring(a, 1.003, 0), ring(b, 1.003, 0), [0, 0, 0]], -1, cream);
    triangle(
      out,
      'roof',
      [ring(a, 0.973, 25.3, 0.75), ring(b, 0.973, 25.3, 0.75), [0, 28.6, 0]],
      1,
      roof,
    );
    if (!detail) continue;
    const lowA = ring(a, 1.005, 9.24, 0.3),
      lowB = ring(b, 1.005, 9.24, 0.3);
    const midA = ring(a, 1.016, 16.62, 0.63),
      midB = ring(b, 1.016, 16.62, 0.63);
    const highA = ring(a, 1.026, 23.42, 1),
      highB = ring(b, 1.026, 23.42, 1);
    const interpolate = (u, v, t) => u.map((n, j) => n + (v[j] - n) * t);
    const center = interpolate(midA, midB, 0.5);
    const offset = [lowA, lowB, highA, highB];
    for (const end of offset)
      tube(out, 'filigree', center, end, detail > 1 ? 0.22 : 0.37, silver, 4);
    if (detail > 1) {
      for (const end of offset) {
        const split = interpolate(end, center, 0.48);
        const anchor = interpolate(midA, midB, end === lowA || end === highA ? 0.18 : 0.82);
        tube(out, 'filigree', anchor, split, 0.14, silver, 4);
      }
    }
  }
}

function entry(out, detail) {
  for (let step = 0; step < 3; step++) {
    box(
      out,
      'base',
      [-46 + step * 0.92, 0.24 * step, 63.8],
      [61 - step * 0.92, 0.24 * (step + 1), 77.0 - step * 0.71],
      cream,
    );
  }
  box(out, 'glass', [-31.3, 0.83, 67.0], [44.1, 7.83, 71.66], glazing);
  box(out, 'facade', [-31.77, 7.82, 66.65], [44.56, 8.57, 76.53], fascia);
  if (!detail) return;
  for (let i = 0; i <= 12; i++) {
    const x = -30.65 + (74.1 * i) / 12;
    box(out, 'filigree', [x - 0.11, 0.84, 71.48], [x + 0.11, 7.91, 71.82], silver);
  }
}

function architecture(out, detail) {
  building(out, detail);
  entry(out, detail);
}

export const buildSkyline = (out) => architecture(out, 0);
export const buildDistrict = (out) => architecture(out, 1);
export const buildMaster = (out) => architecture(out, 2);
