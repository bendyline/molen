import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  profile,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  concrete: { graph: 'concrete_boardformed', slot: 'wall', roughness: 0.91, metallic: 0 },
  base: { graph: 'stone_ashlar', slot: 'foundation', roughness: 0.94, metallic: 0 },
  shell: { graph: 'metal_stainless_beadblasted', slot: 'roof', roughness: 0.63, metallic: 0.38 },
  steel: { graph: 'metal_painted', slot: 'trim', roughness: 0.67, metallic: 0.26 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'storm-blue accommodation glazing',
    slot: 'window',
    roughness: 0.36,
    metallic: 0.12,
  },
};

const concrete = [0.69, 0.68, 0.63];
const stone = [0.62, 0.58, 0.5];
const silver = [0.76, 0.77, 0.73];
const cream = [0.79, 0.76, 0.62];
const glass = [0.23, 0.39, 0.43];
const steelBlue = [0.43, 0.57, 0.59];
const teal = [0.34, 0.51, 0.54];

const cowl = [
  [40.2, -1.5, 5.1, -1.9],
  [49.3, -1.3, 6.2, -0.35],
  [58.7, -0.82, 6.94, 1.3],
  [65.75, 0.04, 5.86, 2.45],
  [71.0, 0.64, 4.42, 3.21],
  [75.0, 1.44, 0.21, 5.08],
];

function panel(out, slot, p, direction, tint) {
  const norm = normalFor(...p.slice(0, 3));
  const order = norm.reduce((sum, v, i) => sum + v * direction[i], 0) > 0 ? p : p.toReversed();
  quad(out, slot, order, normalFor(...order.slice(0, 3)), tint);
}

function shaft(out, detail) {
  box(out, 'base', [-6.66, 0, -5.04], [6.88, 0.67, 5.81], stone);
  box(out, 'concrete', [-5.43, 0.67, -4.69], [5.61, 4.87, 5.03], concrete);
  profile(
    out,
    [
      [0.67, 3.45, 3.12, 'base', stone],
      [6.83, 3.45, 3.12, 'concrete', concrete],
      [22.3, 3.22, 2.84, 'concrete', concrete],
      [37.48, 2.83, 2.57, 'concrete', concrete],
      [52.45, 2.4, 2.28, 'concrete', concrete],
      [62.68, 2.22, 2.1, 'concrete', concrete],
      [66, 1.85, 1.72, 'shell', silver],
    ],
    [10, 18, 30][detail],
  );
  box(out, 'glass', [-2.36, 0.93, 5.02], [2.54, 3.95, 5.105], glass);
}

function floorDisc(out, y, rx, rz, offset, detail) {
  const sides = [12, 24, 40][detail];
  profile(
    out,
    [
      [y, rx * 0.66, rz * 0.66, 'concrete', concrete],
      [y + 1.35, rx, rz, 'shell', silver],
      [y + 1.82, rx, rz, 'steel', cream],
      [y + 4.69, rx * 0.985, rz * 0.987, 'glass', glass],
      [y + 5.05, rx * 0.99, rz, 'shell', silver],
      [y + 5.71, rx * 0.78, rz * 0.79, 'shell', silver],
    ],
    sides,
    offset,
  );
  if (!detail) return;
  const divisions = detail > 1 ? 26 : 16;
  for (let i = 0; i < divisions; i++) {
    const a = (i * Math.PI * 2) / divisions;
    const u = offset[0] + rx * Math.cos(a) * 0.993;
    const v = offset[1] + rz * Math.sin(a) * 0.993;
    tube(out, 'steel', [u, y + 1.8, v], [u, y + 4.77, v], 0.055, steelBlue, 4);
  }
}

function sail(out, detail) {
  const count = [6, 10, 18][detail];
  const node = (row, i) => {
    const [y, x, r, z] = cowl[row];
    const a = -1.13 + (2.26 * i) / count;
    return [x + Math.sin(a) * r, y, z - Math.cos(a) * r * 0.76];
  };
  for (let row = 0; row < cowl.length - 1; row++) {
    for (let i = 0; i < count; i++) {
      const points = [node(row, i), node(row, i + 1), node(row + 1, i + 1), node(row + 1, i)];
      const facing = [(i / count - 0.5) * 2, 0, -1];
      panel(out, 'shell', points, facing, (i + row) % 3 ? steelBlue : teal);
      panel(
        out,
        'shell',
        points,
        facing.map((n) => -n),
        silver,
      );
    }
    if (detail) {
      for (const i of [0, count]) {
        const [x, y, z] = node(row + 1, i);
        tube(out, 'steel', node(row, i), [x, Math.min(y, 74.93), z], 0.058, silver, 4);
      }
    }
  }
}

function build(out, detail) {
  shaft(out, detail);
  floorDisc(out, 43.0, 5.87, 4.84, [1.06, 0.92], detail);
  floorDisc(out, 49.74, 7.02, 5.86, [1.82, 1.03], detail);
  floorDisc(out, 56.61, 8.16, 6.5, [2.31, 1.5], detail);
  sail(out, detail);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
