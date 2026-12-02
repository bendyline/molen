import {
  box,
  profile,
  quad,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  wall: { graph: 'plaster_lime', slot: 'wall', roughness: 0.87, metallic: 0 },
  trim: { graph: 'stone_marble', slot: 'trim', roughness: 0.78, metallic: 0 },
  base: { graph: 'stone_limestone', slot: 'foundation', roughness: 0.91, metallic: 0 },
  dome: { graph: 'metal_stainless_beadblasted', slot: 'roof', roughness: 0.61, metallic: 0.29 },
  paint: { graph: 'metal_painted', slot: 'roof', roughness: 0.76, metallic: 0.1 },
  windows: {
    localRef: 'palette:#ffffff',
    name: 'recessed palace glazing',
    slot: 'window',
    roughness: 0.29,
    metallic: 0.14,
  },
};
const ivory = [0.81, 0.76, 0.65],
  pale = [0.88, 0.84, 0.72],
  limestone = [0.64, 0.58, 0.47],
  body = [0.73, 0.66, 0.54];
const silver = [0.61, 0.64, 0.62],
  dark = [0.2, 0.25, 0.247],
  frieze = [0.64, 0.59, 0.48];

function section(out, side) {
  const rotate = ([x, y, z]) =>
    side === 0 ? [x, y, z] : side === 1 ? [z, y, -x] : side === 2 ? [-x, y, -z] : [-z, y, x];
  return {
    addQuad: (slot, ref, points, n, uv, color) =>
      out.addQuad(slot, ref, points.map(rotate), rotate(n), uv, color),
    addTriangle: (slot, ref, points, n, uv, color) =>
      out.addTriangle(slot, ref, points.map(rotate), rotate(n), uv, color),
    addConvexPolygon: (slot, ref, points, n, uv, color) =>
      out.addConvexPolygon(slot, ref, points.map(rotate), rotate(n), uv, color),
  };
}

function doric(out, x, z, roof, base, detail) {
  const radius = 0.49;
  if (!detail) {
    box(out, 'trim', [x - radius, base, z - radius], [x + radius, roof, z + radius], pale);
    return;
  }
  box(out, 'trim', [x - 0.61, base, z - 0.61], [x + 0.61, base + 0.34, z + 0.61], pale);
  profile(
    out,
    [
      [base + 0.34, radius, radius, 'trim', pale],
      [roof - 0.75, radius * 0.83, radius * 0.83, 'trim', pale],
      [roof - 0.42, radius * 0.95, radius * 0.95, 'trim', pale],
    ],
    detail > 1 ? 12 : 6,
    [x, z],
  );
  box(out, 'trim', [x - 0.63, roof - 0.43, z - 0.63], [x + 0.63, roof, z + 0.63], pale);
}

function portal(out, side, detail) {
  const shaped = section(out, side);
  const z = side % 2 === 0 ? 26.85 : 43.18;
  const half = side % 2 === 0 ? 13.1 : 10.1;
  const front = z + 4.35;
  box(shaped, 'base', [-half - 1, 0, z - 1.3], [half + 1, 1.04, front + 1.72], limestone);
  box(shaped, 'trim', [-half - 0.8, 11.67, z - 0.38], [half + 0.8, 13.89, front + 0.38], pale);
  box(shaped, 'paint', [-half - 0.95, 13.89, z - 0.57], [half + 0.95, 14.35, front + 0.54], silver);
  const peak = [0, 19.08, front + 0.48];
  const left = [-half - 0.84, 14.3, front + 0.48],
    right = [half + 0.84, 14.3, front + 0.48];
  shaped.addTriangle(
    'wall',
    'palette:#ffffff',
    [left, right, peak],
    [0, 0, 1],
    [
      [0, 0],
      [1, 0],
      [0.5, 1],
    ],
    ivory,
  );
  const slopeBack = peak.map((v, i) => (i === 2 ? z - 0.34 : v));
  quad(
    shaped,
    'paint',
    [left, peak, slopeBack, [-half - 0.84, 14.3, z - 0.34]],
    [-0.28, 0.94, 0],
    silver,
  );
  quad(
    shaped,
    'paint',
    [peak, right, [half + 0.84, 14.3, z - 0.34], slopeBack],
    [0.28, 0.94, 0],
    silver,
  );
  const columns = side % 2 === 0 ? 8 : 6;
  for (let i = 0; i < columns; i++)
    doric(
      shaped,
      -half + 0.7 + ((2 * half - 1.4) * i) / (columns - 1),
      front - 0.62,
      11.68,
      1.16,
      detail,
    );
  for (let step = 0; step < 5; step += detail ? 1 : 3)
    box(
      shaped,
      'base',
      [-half + 0.3 + step * 0.07, 0, front - 0.35],
      [half - 0.3 - step * 0.07, 0.19 + step * 0.19, front + 3.1 - step * 0.44],
      limestone,
    );
}

function arts(out, detail) {
  box(out, 'base', [-44.8, 0, -27.9], [44.8, 1.1, 28], limestone);
  box(out, 'wall', [-42.76, 1.1, -26.75], [42.76, 12.9, 26.75], ivory);
  box(out, 'wall', [-17.6, 12.9, -21.05], [17.6, 16.54, 21.05], body);
  box(out, 'trim', [-43.11, 12.69, -27.05], [43.11, 13.38, 27.06], pale);
  box(out, 'paint', [-42.9, 13.37, -27.08], [42.9, 13.72, 27.08], silver);
  profile(
    out,
    [
      [16.38, 11.86, 11.86, 'trim', pale],
      [17.1, 11.86, 11.86, 'trim', pale],
      [21.36, 10.78, 10.78, 'wall', ivory],
      [21.88, 10.82, 10.82, 'trim', pale],
    ],
    detail > 1 ? 40 : detail ? 24 : 12,
  );
  const layers = [
    [21.88, 10.73, 10.73, 'dome', silver],
    [23.68, 10.48, 10.48, 'dome', silver],
    [25.67, 9.32, 9.32, 'dome', silver],
    [27.76, 7.15, 7.15, 'dome', silver],
    [29.5, 4.26, 4.26, 'dome', silver],
    [30.32, 1.28, 1.28, 'dome', silver],
    [30.44, 0.54, 0.54, 'dome', silver],
  ];
  profile(out, layers, detail > 1 ? 36 : detail ? 24 : 12);
  for (let side = 0; side < 4; side++) portal(out, side, detail);
  if (detail) {
    for (const side of [0, 2]) {
      const actor = section(out, side);
      for (let i = 0; i < 20; i++) {
        const x = -41.5 + i * 4.37;
        if (Math.abs(x) < 14.4) continue;
        box(actor, 'windows', [x - 0.62, 3.34, 26.73], [x + 0.62, 8.56, 26.87], dark);
        if (detail > 1) doric(actor, x + 1.86, 27.17, 12.3, 1.28, detail);
      }
    }
    for (let j = 0; j < 12; j++) {
      const a = (j * 2 * Math.PI) / 12,
        b = a + 0.1;
      const p = (t, y) => [11.14 * Math.cos(t), y, 11.14 * Math.sin(t)];
      const q = [p(a, 18), p(b, 18), p(b, 20.84), p(a, 20.84)];
      quad(out, 'windows', q, [Math.cos((a + b) / 2), 0, Math.sin((a + b) / 2)], dark);
    }
  }
  box(out, 'trim', [-1.17, 30.35, -1.17], [1.17, 31.04, 1.17], frieze);
}

export const buildSkyline = (out) => arts(out, 0);
export const buildDistrict = (out) => arts(out, 1);
export const buildMaster = (out) => arts(out, 2);
