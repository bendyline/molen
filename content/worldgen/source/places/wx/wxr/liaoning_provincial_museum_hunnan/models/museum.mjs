/** Continuous cantilevered roof lines around the Hunnan museum's court. */
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_granite', metallic: 0, roughness: 0.87 },
  paving: { slot: 'foundation', graph: 'concrete_plain', metallic: 0, roughness: 0.89 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.16, roughness: 0.36 },
  metal: { slot: 'trim', graph: 'metal_painted', metallic: 0.24, roughness: 0.57 },
  roof: { slot: 'roof', graph: 'membrane', metallic: 0, roughness: 0.84 },
};

const stone = rgb('abaea7');
const white = rgb('c5c6bb');
const paving = rgb('aaaba0');
const shadow = rgb('777f7c');
const glass = rgb('4e6569');
const metals = rgb('7c898a');
const roof = rgb('8d9288');

function court(out, slot, y0, y1, x, z, opening, tint) {
  const [dx, dz] = opening;
  box(out, slot, [-x, y0, -z], [x, y1, -dz], tint);
  box(out, slot, [-x, y0, dz], [x, y1, z], tint);
  box(out, slot, [-x, y0, -dz], [-dx, y1, dz], tint);
  box(out, slot, [dx, y0, -dz], [x, y1, dz], tint);
}

function entry(out, detail) {
  box(out, 'paving', [-106.6, -1.6, -73.6], [106.6, 0.46, 76.5], paving);
  box(out, 'paving', [-94.1, -1.6, 68.1], [93.9, 0.52, 84], paving);
  for (let i = 0; i < detail.steps; i++) {
    const depth = 6.2 * (1 - i / detail.steps);
    box(
      out,
      'paving',
      [-26.6, 0.25, 57],
      [27.1, 0.55 + (1.82 * (i + 1)) / detail.steps, 72.5 + depth],
      i % 2 ? paving : stone,
    );
  }
  box(out, 'stone', [-97.5, 0.43, -66.0], [97.8, 2.05, 66.8], stone);
  box(out, 'glass', [-92.7, 2.0, -62.3], [92.8, 8.45, 62.9], glass);
  for (const [a, b] of [
    [-91.25, -34.9],
    [35.5, 91.85],
  ]) {
    box(out, 'stone', [a, 1.96, 61.85], [b, 7.52, 67.15], white);
  }
  for (const x of [-29.7, -17.25, 18.25, 30.7])
    box(out, 'stone', [x - 0.59, 2.0, 62.4], [x + 0.59, 8.8, 64.1], stone);
  if (detail.bays < 13) return;
  for (let x = -31.9; x <= 32.4; x += 4.1)
    box(out, 'metal', [x, 2.18, 62.79], [x + 0.13, 7.79, 63.04], metals);
  box(out, 'metal', [-32.1, 4.2, 62.92], [32.9, 4.35, 63.12], metals);
}

function facade(out, detail, x, z, bottom, top) {
  if (!detail.bays) return;
  for (const side of [-1, 1]) {
    for (let i = 0; i < detail.bays; i++) {
      const offsetX = -x + (2 * x * (i + 0.37)) / detail.bays;
      const offsetZ = -z + (2 * z * (i + 0.37)) / detail.bays;
      const depth = z * side;
      const width = x * side;
      box(
        out,
        'metal',
        [offsetX, bottom, depth - 0.06],
        [offsetX + 0.115, top, depth + 0.06],
        metals,
      );
      box(
        out,
        'metal',
        [width - 0.06, bottom, offsetZ],
        [width + 0.06, top, offsetZ + 0.115],
        metals,
      );
    }
  }
}

function tiers(out, detail) {
  court(out, 'stone', 8.25, 9.81, 104.6, 70.0, [21.2, 19.0], white);
  court(out, 'metal', 9.65, 10.12, 104.75, 70.13, [20.9, 18.8], shadow);
  court(out, 'glass', 9.91, 15.65, 90.1, 60.3, [20.6, 18.1], glass);
  court(out, 'stone', 11.45, 15.67, 86.2, 54.2, [20, 17.4], stone);
  court(out, 'stone', 15.39, 17.4, 100.7, 68.1, [20.6, 18.1], white);
  court(out, 'metal', 17.18, 17.65, 100.91, 68.28, [20.4, 17.9], shadow);
  court(out, 'glass', 17.45, 21.94, 83.05, 52.4, [19.5, 17.5], glass);
  court(out, 'stone', 21.75, 23.65, 94.5, 62.95, [20.0, 17.8], white);
  court(out, 'roof', 23.5, 24.0, 93.7, 62.5, [20.05, 18.2], roof);
  for (const x of [-57.5, 58.9])
    box(out, 'stone', [x - 15.1, 10.0, 57.85], [x + 15.1, 15.5, 65.4], stone);
  if (!detail.bays) return;
  facade(out, detail, 90.1, 60.3, 10.2, 15.55);
  facade(out, detail, 83.05, 52.4, 17.67, 21.9);
  if (detail.bays < 20) return;
  for (const x of [-63.5, -39.5, 38.7, 63.5]) {
    box(out, 'glass', [x - 3.7, 23.88, -23.6], [x + 3.7, 24.0, 21.1], metals);
  }
}

// Use the same site fit for all levels. Normals use the inverse transpose.
function build(target, detail) {
  const scale = [0.985, 1, 1.16],
    offset = [-19, 0, 15];
  function fit(method) {
    return (slot, ref, points, normal, uv, color) => {
      const n = normal.map((v, j) => v / scale[j]),
        length = Math.hypot(...n);
      return target[method](
        slot,
        ref,
        points.map((p) => p.map((v, j) => v * scale[j] + offset[j])),
        n.map((v) => v / length),
        uv,
        color,
      );
    };
  }
  const out = {
    addQuad: fit('addQuad'),
    addTriangle: fit('addTriangle'),
    addConvexPolygon: fit('addConvexPolygon'),
  };

  entry(out, detail);
  tiers(out, detail);
}

export const buildSkyline = layered((out) => build(out, { bays: 0, steps: 2 }));
export const buildDistrict = layered((out) => build(out, { bays: 8, steps: 4 }));
export const buildStreet = layered((out) => build(out, { bays: 15, steps: 8 }));
export const buildCloseup = layered((out) => build(out, { bays: 26, steps: 14 }));
