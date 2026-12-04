/** Low Lyallpur Museum wings and the striped brick arch with pale cupolas. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  profile,
  quad,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  paving: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.9 },
  wall: { graph: 'stone_limestone', slot: 'wall', metallic: 0, roughness: 0.89 },
  roof: { graph: 'concrete_plain', slot: 'roof', metallic: 0, roughness: 0.84 },
  trim: { graph: 'metal_painted', slot: 'trim', metallic: 0.32, roughness: 0.58 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'set-back gallery windows and transoms',
    slot: 'window',
    metallic: 0.082,
    roughness: 0.47,
  },
  door: {
    localRef: 'palette:#ffffff',
    name: 'recessed dark timber entrance',
    slot: 'door',
    metallic: 0,
    roughness: 0.76,
  },
};
const brick = [0.58, 0.36, 0.28],
  clay = [0.64, 0.42, 0.32],
  darkBrick = [0.47, 0.29, 0.235];
const pale = [0.82, 0.77, 0.65],
  plaster = [0.74, 0.71, 0.63],
  clayRoof = [0.59, 0.39, 0.31];
const wood = [0.33, 0.24, 0.19],
  dark = [0.3, 0.34, 0.34],
  stone = [0.63, 0.61, 0.56];
const tint = (c, f) => c.map((v) => v * f);
function face(out, key, points, dir, color) {
  const n = normalFor(...points.slice(0, 3));
  const p = n.reduce((sum, x, i) => sum + x * dir[i], 0) >= 0 ? points : [...points].reverse();
  if (p.length === 3)
    out.addTriangle(
      key,
      'palette:#ffffff',
      p,
      normalFor(...p),
      [
        [0, 0],
        [1, 0],
        [1, 1],
      ],
      color,
    );
  else quad(out, key, p, normalFor(...p.slice(0, 3)), color);
}
function opening(out, tier, x, z, w, spring, rise, bottom, top, main = false) {
  const depth = main ? 2.0 : 0.38;
  const rows = (main ? [8, 15, 26] : [4, 8, 13])[tier],
    tintA = main ? pale : clay,
    tintB = main ? darkBrick : brick;
  const arch = (t, r, extra, z0) => [
    x - r * Math.cos(t),
    spring + (rise + extra) * Math.sin(t),
    z0,
  ];
  const d = [0, 0, 1];
  box(
    out,
    main ? 'door' : 'glass',
    [x - w, bottom, z - depth - 0.22],
    [x + w, spring, z - depth],
    main ? wood : dark,
  );
  for (let j = 0; j < rows; j++) {
    const a = (j * Math.PI) / rows,
      b = ((j + 1) * Math.PI) / rows;
    const lowA = arch(a, w, 0, z),
      lowB = arch(b, w, 0, z);
    const highA = arch(a, w + 0.23, 0.24, z),
      highB = arch(b, w + 0.23, 0.24, z);
    face(out, 'wall', [lowA, lowB, highB, highA], d, j % 3 === 0 ? tintA : tintB);
    face(
      out,
      'wall',
      [highA, highB, [highB[0], top, z], [highA[0], top, z]],
      d,
      tint(brick, 0.96 + 0.026 * (j % 5)),
    );
    face(
      out,
      'wall',
      [lowA, lowB, arch(b, w, 0, z - depth), arch(a, w, 0, z - depth)],
      [0, -1, 0],
      tintB,
    );
    face(
      out,
      main ? 'door' : 'glass',
      [[x, spring, z - depth], arch(a, w, 0, z - depth), arch(b, w, 0, z - depth)],
      d,
      main ? wood : dark,
    );
  }
  for (const s of [-1, 1]) {
    const x0 = x + s * (w + 0.1);
    const x1 = x + s * (w + 0.39);
    box(out, 'wall', [Math.min(x0, x1), bottom, z - depth], [Math.max(x0, x1), spring, z], clay);
  }
  if (tier > 0 && main) {
    for (const s of [-1, 1]) {
      const dx = s * 0.075;
      box(
        out,
        'trim',
        [x + dx - 0.025, bottom, z - depth],
        [x + dx + 0.025, spring, z - depth + 0.055],
        darkBrick,
      );
    }
  }
}
function block(out, tier, side) {
  const left = side < 0;
  const x0 = left ? -25.2 : 6.6,
    x1 = left ? -6.6 : 25.2;
  const z = 10.23;
  box(out, 'wall', [x0, 0.58, -16.15], [x1, 9.17, z - 0.49], brick);
  box(out, 'roof', [x0 - 0.24, 9.13, -16.4], [x1 + 0.24, 9.49, z + 0.08], clayRoof);
  box(out, 'wall', [x0, 9.48, z - 0.5], [x1, 9.93, z + 0.12], clay);
  const count = [4, 6, 7][tier];
  for (let i = 0; i < count; i++) {
    const x = x0 + ((x1 - x0) * (i + 0.5)) / count;
    opening(out, tier, x, z, 0.75, 5.95, 0.62, 1.75, 7.4);
    if (tier > 0) {
      box(out, 'wall', [x - 1.07, 0.84, z + 0.05], [x - 0.93, 8.95, z + 0.29], clay);
      box(out, 'glass', [x - 0.52, 7.86, z - 0.22], [x + 0.52, 8.54, z + 0.035], dark);
      box(out, 'wall', [x - 0.72, 1.63, z - 0.03], [x + 0.72, 1.77, z + 0.28], pale);
    }
  }
  for (const y of [1.21, 7.39, 9.05]) {
    box(
      out,
      'wall',
      [x0 - 0.03, y, z - 0.22],
      [x1 + 0.03, y + 0.19, z + 0.24],
      y === 7.39 ? clay : pale,
    );
  }
}
function front(out, tier) {
  box(out, 'paving', [-25.8, 0, -16.9], [25.8, 0.61, 13.2], stone);
  box(out, 'wall', [-6.62, 0.58, -16.4], [6.62, 11.95, 9.8], brick);
  box(out, 'wall', [-7.0, 0.58, 9.75], [-3.24, 11.87, 13.57], brick);
  box(out, 'wall', [3.24, 0.58, 9.75], [7.0, 11.87, 13.57], brick);
  opening(out, tier, 0, 13.61, 3.27, 5.37, 3.14, 0.75, 11.42, true);
  box(out, 'wall', [-7.25, 11.37, 9.72], [7.25, 11.94, 13.81], clay);
  box(out, 'roof', [-7.42, 11.87, 9.55], [7.42, 12.19, 13.99], clayRoof);
  for (const s of [-1, 1]) {
    const x = s * 5.39,
      z = 12.54;
    const layers = [
      [11.98, 0.93, 0.93, 'wall', pale],
      [12.47, 0.87, 0.87, 'wall', pale],
      [12.58, 0.89, 0.89, 'roof', plaster],
      [13.18, 0.64, 0.64, 'roof', pale],
      [13.51, 0.23, 0.23, 'roof', plaster],
      [13.65, 0.032, 0.032, 'trim', darkBrick],
    ];
    profile(
      out,
      tier === 0 ? [layers[0], layers[2], layers[4], layers[5]] : layers,
      [5, 10, 19][tier],
      [x, z],
    );
    box(out, 'wall', [x - 0.26, 0.56, 13.45], [x + 0.26, 11.1, 13.86], clay);
    box(out, 'wall', [x - 0.34, 8.91, 13.43], [x + 0.34, 9.21, 13.91], pale);
  }
  for (let i = 0; i < 4; i++) {
    box(
      out,
      'paving',
      [-5.9 + i * 0.19, i * 0.14, 13.13],
      [5.9 - i * 0.19, (i + 1) * 0.14, 17.96 - i * 0.93],
      stone,
    );
  }
  if (tier > 0) {
    const count = tier === 2 ? 13 : 8;
    for (let i = 0; i < count; i++) {
      const x = -6.55 + (13.1 * (i + 0.5)) / count;
      box(out, 'wall', [x - 0.08, 11.34, 13.76], [x + 0.08, 11.67, 13.895], pale);
    }
  }
}
function build(out, tier) {
  front(out, tier);
  for (const side of [-1, 1]) block(out, tier, side);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
