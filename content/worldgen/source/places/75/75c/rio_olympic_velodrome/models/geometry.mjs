/** Barra's low silver Olympic cycling hall and concourse entry. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import {
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.93, metallic: 0 },
  wall: { slot: 'wall', graph: 'concrete_panel', roughness: 0.82, metallic: 0 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.54, metallic: 0.25 },
  trim: { slot: 'trim', graph: 'metal_stainless_beadblasted', roughness: 0.48, metallic: 0.18 },
  glaze: {
    slot: 'window',
    localRef: 'palette:#7c9e9e',
    name: 'glazed concourse transition',
    roughness: 0.28,
    metallic: 0.15,
  },
  vent: {
    slot: 'roof',
    localRef: 'palette:#a5b6b6',
    name: 'pale roof lights',
    roughness: 0.43,
    metallic: 0.09,
  },
};
const paving = [0.57, 0.56, 0.5];
const dark = [0.39, 0.42, 0.4];
const silver = [0.74, 0.76, 0.73];
const steel = [0.57, 0.62, 0.6];
const glass = [
  [0.29, 0.43, 0.44],
  [0.33, 0.46, 0.46],
  [0.29, 0.38, 0.39],
];

function planter(a, y, rx, rz) {
  const c = Math.cos(a),
    s = Math.sin(a);
  return [
    rx * Math.sign(c) * Math.pow(Math.abs(c), 0.57),
    y,
    rz * Math.sign(s) * Math.pow(Math.abs(s), 0.65),
  ];
}
function ring(n, y, x, z) {
  return Array.from({ length: n }, (_, i) => planter((-2 * Math.PI * i) / n, y, x, z));
}
function face(out, slot, points, color) {
  quad(out, slot, points, normalFor(...points.slice(0, 3)), color);
}

function body(out, detail) {
  const n = { master: 84, district: 48, skyline: 24 }[detail];
  loft(out, 'base', [ring(n, 0, 89.2, 57.4), ring(n, 0.45, 89.2, 57.4)], paving);
  loft(out, 'trim', [ring(n, 0.44, 86.0, 55.1), ring(n, 3.51, 86.0, 55.1)], silver, { cap: false });
  loft(out, 'wall', [ring(n, 3.47, 85.9, 55.0), ring(n, 17.58, 86.35, 55.19)], dark, {
    cap: false,
  });
  loft(out, 'trim', [ring(n, 17.33, 86.67, 55.47), ring(n, 18.25, 87.04, 55.67)], steel, {
    cap: false,
  });
  if (detail === 'skyline') return;
  for (let i = 0; i < n; i++) {
    const a = (-2 * Math.PI * i) / n;
    const da = (2 * Math.PI) / n;
    const pts = [
      planter(a, 4.1, 86.17, 55.32),
      planter(a - da * 0.03, 4.1, 86.17, 55.32),
      planter(a - da * 0.03, 17.34, 86.59, 55.43),
      planter(a, 17.34, 86.59, 55.43),
    ];
    face(out, 'trim', pts, steel);
  }
  for (const a of [0, Math.PI]) {
    const s = Math.cos(a);
    box(out, 'wall', [s * 83.1 - 3.75, 0.42, -10], [s * 83.1 + 3.75, 8.6, 10.3], dark);
    box(out, 'roof', [s * 83.1 - 4.0, 8.5, -10.38], [s * 83.1 + 4.0, 9.12, 10.53], steel);
  }
}

function cover(out, detail) {
  const n = { master: 84, district: 48, skyline: 24 }[detail];
  const rows = { master: 11, district: 6, skyline: 3 }[detail];
  const outline = (t, a) => {
    const [x, y, z] = planter(
      a,
      18.2 + 7.2 * Math.sin((t * Math.PI) / 2) + 0.6 * (1 - t) * Math.cos(a),
      87.48 * (1 - 0.94 * t),
      55.97 * (1 - 0.93 * t),
    );
    return [x, y, z - 3.2 * t];
  };
  const grid = Array.from({ length: rows + 1 }, (_, i) =>
    Array.from({ length: n }, (_, j) => outline(i / rows, (-2 * Math.PI * j) / n)),
  );
  loft(out, 'roof', grid, silver, { cap: false });
  const top = grid.at(-1),
    middle = [0, 25.42, -3.2],
    uv = [
      [0, 0],
      [1, 0],
      [0.5, 1],
    ];
  for (let i = 0; i < n; i++) {
    const p = [top[i], top[(i + 1) % n], middle];
    out.addTriangle('roof', '', p, normalFor(...p), uv, silver);
  }
  if (detail === 'skyline') return;
  const xStep = detail === 'master' ? 13.6 : 20.4;
  for (const z of [-24.8, -8.2, 9.0, 24.8]) {
    for (let x = -40.8; x <= 41; x += xStep) {
      const topY = 25.46 - 0.072 * Math.abs(z) - 0.015 * Math.abs(x);
      const center = [x, z];
      const d = detail === 'master' ? 12 : 7;
      loft(
        out,
        'vent',
        [radialRing(topY - 0.53, 2.34, 1.1, d, center), radialRing(topY, 2.09, 0.98, d, center)],
        steel,
      );
    }
  }
}

function foyer(out, detail) {
  box(out, 'base', [-45.5, 0, -2.6], [45.5, 0.48, 62.7], paving);
  box(out, 'wall', [-41.8, 0.46, 48.4], [39.5, 9.1, 57.38], dark);
  box(out, 'trim', [-42.8, 9.02, 47.3], [40.3, 9.71, 59.87], silver);
  const panels = detail === 'master' ? 26 : detail === 'district' ? 11 : 6;
  for (let i = 0; i < panels; i++) {
    const x = -41.6 + (i * 81) / panels;
    const q = x + 81 / panels - 0.22;
    const y = detail === 'skyline' ? 1.1 : 0.58;
    face(
      out,
      'glaze',
      [
        [x, y, 57.43],
        [q, y, 57.43],
        [q, 8.83, 57.43],
        [x, 8.83, 57.43],
      ],
      glass[i % glass.length],
    );
    if (detail === 'skyline') continue;
    face(
      out,
      'trim',
      [
        [x, 3.42, 57.48],
        [q, 3.42, 57.48],
        [q, 3.53, 57.48],
        [x, 3.53, 57.48],
      ],
      steel,
    );
    box(out, 'trim', [x - 0.082, 0.45, 57.37], [x + 0.07, 8.97, 57.53], steel);
  }
  if (detail === 'skyline') return;
  for (let notch = 0; notch < 4; notch++)
    box(
      out,
      'base',
      [-17.5, 0.09, 59.19 + notch * 0.77],
      [17.5, 0.49 - 0.1 * notch, 59.97 + notch * 0.77],
      paving,
    );
}

function arena(out, detail) {
  body(out, detail);
  cover(out, detail);
  foyer(out, detail);
}
export const buildModel = (out) => arena(out, 'master');
export const buildDistrict = (out) => arena(out, 'district');
export const buildSkyline = (out) => arena(out, 'skyline');
