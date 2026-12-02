/** The comb-shaped Torre de Cali and its three-level street podium. */
import {
  extrude,
  outwardRing,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { box, tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { cap, rim } from './site-outline.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_panel', roughness: 0.82 },
  stone: { slot: 'foundation', graph: 'stone_granite', roughness: 0.88 },
  cap: { slot: 'roof', graph: 'concrete_plain', roughness: 0.86 },
  rim: { slot: 'trim', graph: 'stone_sandstone', roughness: 0.76 },
  metal: { slot: 'trim', graph: 'metal_painted', metallic: 0.46, roughness: 0.63 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.18, roughness: 0.37 },
};
export const apron = [-7.85, 16.95, 8.81, 20.91];
export const footing = -17.06;
const warm = rgb('c2c1ba');
const pearl = rgb('d9d6ca');
const grey = rgb('afb4ae');
const plinth = rgb('a29e92');
const shadow = rgb('6b6b62');
const glass = [rgb('4b6265'), rgb('50656a'), rgb('556f75'), rgb('52656a')];
const dark = rgb('363e3d');
const mast = rgb('93958f');
const front = 17.155;

function roofCap(out, y, r, tint) {
  const points = rim.map(([x, z]) => [x * r, y, z * r]);
  for (let i = 0; i < cap.length; i += 3)
    tri(out, 'cap', points[cap[i]], points[cap[i + 2]], points[cap[i + 1]], tint);
}
function wall(out, slot, footprint, low, high, tint) {
  extrude(out, slot, footprint, low, high, tint, { top: false });
}
function faces() {
  const edges = outwardRing(rim);
  return edges.map(([x, z], i) => {
    const [X, Z] = edges[(i + 1) % edges.length];
    const length = Math.hypot(X - x, Z - z);
    const u = (X - x) / length,
      v = (Z - z) / length;
    const point = (s, y, w = 0) => [x + s * u - w * v, y, z + s * v + w * u];
    const south = Math.min(z, Z) > 17.15;
    return { i, length, point, south };
  });
}
function glazing(out, p, l, r, low, high, depth, tint) {
  quad4(
    out,
    'glass',
    p(l, low, depth),
    p(r, low, depth),
    p(r, high, depth),
    p(l, high, depth),
    tint,
  );
}

function shaft(out, tier) {
  wall(out, 'stone', rim, footing, 0.24, plinth);
  wall(out, 'concrete', rim, 0.2, 180.4, warm);
  wall(
    out,
    'concrete',
    rim.map(([x, z]) => [x * 0.968, z * 0.968]),
    180.38,
    183,
    grey,
  );
  roofCap(out, 183, 0.968, pearl);

  for (const { i, length, point: p, south } of faces()) {
    const inset = length < 3.43 ? 0.46 : 0.54;
    const width = length - 2 * inset;
    const large = width > 3;
    if (large) {
      const grid = [5, 41, 41, 41][tier];
      const panes = tier >= 2 && width > 6 ? 3 : tier && width > 7 ? 2 : 1;
      for (let level = 0; level < grid; level++) {
        const l = 12.37 + (166.12 * level) / grid;
        const h = 12.37 + (166.12 * (level + 1)) / grid;
        for (let j = 0; j < panes; j++) {
          const left = inset + (width * j) / panes + 0.066;
          const right = inset + (width * (j + 1)) / panes - 0.066;
          glazing(
            out,
            p,
            left,
            right,
            l + 0.49,
            h - 0.61,
            0.036,
            glass[(i + (tier ? level : 0) + 2 * j) % glass.length],
          );
        }
      }
      if (tier >= 2) {
        beam(out, 'concrete', p(inset, 12.12, 0.062), p(inset, 178.77, 0.062), 0.2, 0.21, pearl);
        beam(
          out,
          'concrete',
          p(length - inset, 12.12, 0.062),
          p(length - inset, 178.77, 0.062),
          0.2,
          0.21,
          pearl,
        );
      }
    } else if (length > 2.6) {
      const center = length / 2;
      const top = tier ? 174.6 : 176.0;
      glazing(
        out,
        p,
        center - 0.31,
        center + 0.31,
        14.4,
        top,
        0.026,
        glass[(i + 1) % glass.length],
      );
      if (tier >= 2)
        beam(out, 'metal', p(center, 14.3, 0.065), p(center, 174.7, 0.065), 0.082, 0.081, mast);
    }
    if (length > 3.5) {
      const bands = tier >= 2 ? 3 : 1;
      for (let y = 0; y < bands; y++) {
        const low = 0.82 + 3.47 * y;
        const high = tier >= 2 ? low + 2.62 : 10.7;
        if (south && y === 0) continue;
        glazing(out, p, 0.55, length - 0.55, low, high, 0.037, glass[2]);
      }
    }
    for (const y of [11.36, 179.72]) {
      beam(out, 'concrete', p(0.015, y, 0), p(length - 0.015, y, 0), 0.19, 0.52, pearl);
    }
    if (tier && length > 3.1)
      beam(out, 'rim', p(0.015, 0.33, 0), p(length - 0.015, 0.33, 0), 0.19, 0.21, grey);
    if (tier === 3 && length > 5 && i % 2 === 0)
      glazing(out, p, 0.56, length - 0.56, 181.22, 182.07, 0.025, glass[0]);
    if (tier >= 2 && length > 6 && !south)
      for (let i = 1; i <= 2; i++) {
        const u = (length * i) / 3;
        glazing(out, p, u - 0.64, u + 0.64, -4.1, -2.88, 0.025, dark);
      }
  }
}

function entry(out, tier) {
  const [x, z, X, Z] = apron;
  box(out, 'stone', [x, -1.75, z], [X, -1.3, Z], plinth);
  const steps = tier === 0 ? 3 : 6;
  for (let i = 0; i < steps; i++) {
    const low = -1.33 + (1.48 * i) / steps;
    box(out, 'rim', [x, low, z], [X, low + 1.52 / steps, Z - ((Z - 17.85) * i) / steps], pearl);
  }
  const frame = (s, y, w) => [s, y, front + w];
  glazing(out, frame, x + 0.52, X - 0.44, 0.19, 3.72, 0.042, glass[0]);
  box(out, 'concrete', [x - 0.14, 3.74, front - 0.19], [X + 0.14, 4.21, front + 0.89], pearl);
  if (tier) {
    for (const xx of [-6.86, -4.2, -1.53, 1.4, 4.22, 7.07])
      box(out, 'metal', [xx - 0.074, 0.24, front + 0.07], [xx + 0.074, 3.82, front + 0.205], mast);
    box(out, 'rim', [-3.34, 4.22, front + 0.84], [4.19, 4.68, front + 0.94], grey);
  }
  if (tier === 3)
    for (const xx of [-1.35, -0.31, 1.2, 2.27])
      box(out, 'metal', [xx - 0.05, 1.2, front + 0.107], [xx + 0.05, 1.38, front + 0.208], pearl);
}
function rooftop(out, tier) {
  box(out, 'concrete', [-4.6, 182.85, -5.9], [4.35, 185.32, 2.8], pearl);
  box(out, 'cap', [-4.69, 185.31, -5.94], [4.4, 185.48, 2.87], grey);
  const n = [4, 5, 7, 10][tier];
  const [x, z] = [0.32, -1.12];
  tube(out, 'metal', [x, 185.48, z], [x, 197.3, z], 0.238, mast, n);
  tube(out, 'metal', [x, 197.28, z], [x, 205.62, z], 0.149, grey, n);
  tube(out, 'metal', [x, 205.6, z], [x, 211, z], 0.074, mast, n);
  if (tier >= 1) {
    for (const y of [190.43, 194.9, 199.4, 203.2])
      tube(out, 'metal', [x - 1.55, y, z], [x + 1.55, y, z], 0.064, mast, n);
    for (const [a, b] of [
      [-3.05, 1.58],
      [2.25, -4.38],
      [2.36, 0.51],
    ]) {
      box(out, 'concrete', [a - 0.42, 183, b - 0.41], [a + 0.42, 184.5, b + 0.41], grey);
    }
  }
  if (tier >= 2)
    for (const q of [-1, 1]) {
      beam(out, 'metal', [q * 0.74, 185.37, -1.08], [x, 189.75, z], 0.087, 0.097, mast);
      box(
        out,
        'metal',
        [q * 0.61 - 0.11, 199.07, z - 0.2],
        [q * 0.61 + 0.11, 199.27, z + 0.2],
        grey,
      );
    }
}

function build(out, tier) {
  shaft(out, tier);
  entry(out, tier);
  rooftop(out, tier);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildMaster = (out) => build(out, 3);
