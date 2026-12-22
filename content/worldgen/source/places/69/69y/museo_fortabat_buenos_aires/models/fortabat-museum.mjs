/** The dockside gallery, glazed steel vault and fixed open state of its twelve shades. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad, tubePath } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  stone: { graph: 'concrete_panel', slot: 'wall', roughness: 0.89, metallic: 0 },
  steel: { graph: 'metal_painted', slot: 'trim', roughness: 0.53, metallic: 0.21 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.85, metallic: 0 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.24, metallic: 0.15 },
  vaultGlass: {
    localRef: 'palette:#e8f2ff', name: 'Clear vaulted glazing', slot: 'window', roughness: 0.28,
    metallic: 0.06, doubleSided: true, alphaMode: 'BLEND', baseColorFactor: [0.91, 0.95, 1, 0.58],
  },
};

const concrete = [0.737, 0.73, 0.681];
const base = [0.552, 0.551, 0.518];
const shade = [0.688, 0.709, 0.724];
const metal = [0.327, 0.382, 0.397];
const glaze = [0.31, 0.453, 0.479];
const side = [0.185, 0.303, 0.304];
const tint = (color, k) => color.map((v) => v * k);
const half = 39.6;
const count = 12;

function panel(out, slot, points, color) {
  quad(out, slot, points, normalFor(points[0], points[1], points[2]), color);
}

function roofPoint(x, angle, offset = 0) {
  return [x, 5.12 + (9.45 + offset) * Math.sin(angle), -0.4 + (10.5 + offset) * Math.cos(angle)];
}

function roofSurface(out, tier) {
  const master = tier === 'master';
  const detail = tier !== 'skyline';
  const rows = master ? 18 : detail ? 11 : 6;
  const length = master ? 24 : detail ? 12 : 6;
  const arc = 2.19;
  const detailFinish = (slot, x0, x1, a, b, offset, color) =>
    panel(
      out,
      slot,
      [
        roofPoint(x0, a, offset),
        roofPoint(x1, a, offset),
        roofPoint(x1, b, offset),
        roofPoint(x0, b, offset),
      ],
      color,
    );
  for (let column = 0; column < length; column++) {
    const left = -half + (2 * half * column) / length;
    const right = -half + (2 * half * (column + 1)) / length;
    for (let row = 0; row < rows; row++) {
      const a = (row * arc) / rows;
      const b = ((row + 1) * arc) / rows;
      detailFinish(
        'vaultGlass',
        left,
        right,
        a,
        b,
        0,
        tint(glaze, 0.92 + ((column * 11 + row * 19) % 9) * 0.018),
      );
    }
  }
  for (let index = 0; index <= count; index++) {
    const x = -half + (2 * half * index) / count;
    if (detail) {
      const rib = Array.from({ length: rows + 1 }, (_, i) => roofPoint(x, (i * arc) / rows, 0.13));
      tubePath(
        out,
        'steel',
        rib,
        index === 0 || index === count ? 0.215 : 0.095,
        metal,
        master ? 6 : 4,
      );
    } else {
      for (let row = 0; row < rows; row++) {
        detailFinish(
          'steel',
          x - 0.12,
          x + 0.12,
          (row * arc) / rows,
          ((row + 1) * arc) / rows,
          0.15,
          metal,
        );
      }
    }
    if (index === count) continue;
    // Daylight position observed from the quay. A narrow seam separates adjacent shades.
    const a = 0.15 + (index % 3) * 0.019;
    const b = 1.56 + (index % 3) * 0.031;
    const sections = master ? 9 : detail ? 7 : 4;
    const offset = 0.36;
    const left = x + 0.11;
    const right = x + (2 * half) / count - 0.11;
    for (let span = 0; span < sections; span++) {
      const p = a + ((b - a) * span) / sections;
      const q = a + ((b - a) * (span + 1)) / sections;
      detailFinish('steel', left, right, p, q, offset, tint(shade, 0.94 + 0.015 * (span % 3)));
      if (span && detail)
        detailFinish('steel', left, right, p - 0.003, p + 0.006, offset + 0.023, tint(metal, 1.1));
    }
  }
  for (const x of [-half, half]) {
    const cap = [roofPoint(x, 0), roofPoint(x, arc)];
    const ref = 'palette:#ffffff';
    const points = Array.from({ length: rows + 1 }, (_, i) => roofPoint(x, (arc * i) / rows));
    out.addConvexPolygon(
      'glass',
      ref,
      points,
      x > 0 ? [1, 0, 0] : [-1, 0, 0],
      ([, y, z]) => [z, y],
      side,
    );
    const wall = [cap[0], cap[1], [x, 4.08, cap[1][2]], [x, 4.08, cap[0][2]]];
    panel(out, 'glass', x > 0 ? wall.reverse() : wall, side);
  }
  if (detail) {
    for (const angle of [1.7, 1.84, 1.98, 2.12]) {
      tubePath(
        out,
        'steel',
        [roofPoint(-half, angle, 0.025), roofPoint(half, angle, 0.025)],
        0.056,
        metal,
        5,
      );
    }
  }
}

const entryLeft = -8.8;
const entryRight = 2.1;
const floorLevel = 0.74;

function streetSpine(out, detail) {
  box(out, 'stone', [-43.2, 0.29, -13.12], [-17.3, 4.92, -6.2], concrete);
  box(out, 'stone', [entryRight, 0.29, -13.12], [42.3, 4.92, -6.2], concrete);
  box(out, 'stone', [entryLeft - 0.66, 0.29, -13.12], [entryLeft, 4.92, -6.2], concrete);
  box(out, 'glass', [-17.3, floorLevel, -12.98], [entryLeft - 0.66, 4.92, -12.74], side);
  box(out, 'stone', [-43.2, 4.92, -13.12], [42.3, 10.26, -6.2], concrete);
  box(out, 'roof', [-43.35, 10.24, -13.23], [42.4, 10.45, -6.05], base);
  box(out, 'stone', [-18.5, 10.43, -7.4], [-14.4, 12.36, -6.1], concrete);
  box(out, 'stone', [entryLeft, 0.29, -12.13], [entryRight, floorLevel, 7.13], base);
  for (let i = 0; i < 3; i++) {
    const front = -13.98 + 0.58 * i;
    const back = i === 2 ? -12.13 : front + 0.58;
    box(out, 'stone', [entryLeft, 0.29, front], [entryRight, 0.44 + i * 0.15, back], base);
  }
  for (let i = 0; i < 2; i++) {
    const towardDock = 7.13 + 0.61 * i;
    box(out, 'stone', [entryLeft, 0.29, towardDock], [entryRight, 0.59 - i * 0.15, towardDock + 0.61], base);
  }
  if (!detail) return;
  box(out, 'stone', [-5.17, floorLevel, -10.44], [-2.45, 1.31, -8.64], tint(base, 1.12));
  for (let x = -15.85; x < entryLeft - 0.66; x += 1.41) {
    box(out, 'steel', [x, floorLevel, -13.05], [x + 0.066, 4.93, -12.73], metal);
  }
  for (const x of [entryLeft + 0.08, entryRight - 0.08]) {
    tubePath(
      out,
      'steel',
      [
        [x, 1.18, -13.88],
        [x, 1.63, -12.01],
      ],
      0.035,
      metal,
      6,
    );
    for (const [z, low, high] of [
      [-13.86, 0.44, 1.19],
      [-12.01, floorLevel, 1.62],
    ]) {
      tubePath(
        out,
        'steel',
        [
          [x, low, z],
          [x, high, z],
        ],
        0.031,
        metal,
        6,
      );
    }
  }
}

function dockside(out, tier) {
  const detail = tier !== 'skyline';
  // Extend the concrete apron into the retained dockside grade.
  box(out, 'stone', [-45.7, -1.45, -13.18], [48.3, 0.29, 13.82], base);
  streetSpine(out, detail);
  for (const [left, right] of [
    [-40, entryLeft],
    [entryRight, 38.7],
  ]) {
    const dockFront = 9.26;
    box(out, 'stone', [left, 0.29, -6.37], [right, 2.75, 6.9], concrete);
    box(out, 'glass', [left, 0.74, 8.74], [right, 4.05, 8.92], side);
    const screenLeft = left + (left < 0 ? 0 : 4.5);
    const screenRight = right - (left < 0 ? 6.0 : 0);
    box(out, 'stone', [screenLeft, 0.29, 8.32], [screenRight, 2.75, dockFront], concrete);
    box(out, 'stone', [left - 0.24, 3.82, -6.32], [right + 0.24, 4.29, 10.81], concrete);
    if (detail) {
      const bays = Math.round((right - left) / 4);
      for (let bay = 1; bay < bays; bay++) {
        const x = left + ((right - left) * bay) / bays;
        box(out, 'steel', [x - 0.041, 0.76, 8.87], [x + 0.041, 4.06, 8.98], metal);
      }
    }
  }
  box(out, 'glass', [-half, 4.27, 9.88], [half, 6.55, 10.1], side);
  const dividers = detail ? 24 : 12;
  for (let i = 0; i <= dividers; i++) {
    const x = -half + (2 * half * i) / dividers;
    box(out, 'steel', [x - 0.073, 4.27, 10.05], [x + 0.073, 6.56, 10.19], tint(shade, 1.04));
  }
  for (const [left, right] of [
    [-42.8, -28.2],
    [28.4, 44.0],
  ]) {
    box(out, 'stone', [left, 3.92, -5.95], [right, 4.18, 10.81], concrete);
    box(out, 'steel', [left, 5.21, 10.58], [right, 5.32, 10.69], metal);
    if (detail) {
      for (let x = left + 0.22; x < right; x += 1.65) {
        box(out, 'steel', [x - 0.041, 4.16, 10.58], [x + 0.041, 5.21, 10.69], metal);
      }
    }
  }
}

function museum(out, tier) {
  const smallPanels = {
    ...out,
    addQuad(slot, ref, points, normal, uvs, color) {
      if (slot !== 'stone') {
        out.addQuad(slot, ref, points, normal, uvs, color);
        return;
      }
      // The photographed street and passage use roughly 1.2 m concrete panels.
      const [nx, ny, nz] = normal;
      const panelUvs = points.map(([x, y, z]) =>
        ny ? [2.5 * x, -2.5 * ny * z] : [2.5 * (nz * x - nx * z), 2.5 * y],
      );
      out.addQuad(slot, 'metric:uv', points, normal, panelUvs, color);
    },
  };
  dockside(smallPanels, tier);
  roofSurface(out, tier);
}

export const buildMaster = outward((out) => museum(out, 'master'), { grade: -2, open: ['vaultGlass'] });
export const buildDistrict = outward((out) => museum(out, 'district'), { grade: -2, open: ['vaultGlass'] });
export const buildSkyline = outward((out) => museum(out, 'skyline'), { grade: -2, open: ['vaultGlass'], maxTriangles: 1000 });
