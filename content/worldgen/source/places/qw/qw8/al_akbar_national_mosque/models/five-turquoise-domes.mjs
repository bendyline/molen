/** Main egg-shaped enamel dome, four limasan roofs and the north minaret. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  profile,
  quad,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  dome: { graph: 'metal_painted', slot: 'roof', metallic: 0.33, roughness: 0.58 },
  base: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.88 },
  wall: { graph: 'concrete_plain', slot: 'wall', metallic: 0, roughness: 0.84 },
  trim: { graph: 'metal_painted', slot: 'trim', metallic: 0.27, roughness: 0.6 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'mosque shaded window and gate glass',
    slot: 'window',
    metallic: 0.17,
    roughness: 0.28,
  },
};
const teal = [0.19, 0.51, 0.53],
  navy = [0.18, 0.39, 0.45],
  green = [0.25, 0.49, 0.4];
const cream = [0.79, 0.77, 0.67],
  silver = [0.61, 0.63, 0.56],
  stone = [0.57, 0.6, 0.54];
const glazing = [0.2, 0.31, 0.31],
  brass = [0.71, 0.6, 0.34];
const tau = 2 * Math.PI;
const tint = (v, k) => v.map((x) => x * k);
function surface(out, key, pts, dir, color) {
  const n = normalFor(...pts.slice(0, 3));
  const p = n.reduce((sum, x, i) => sum + x * dir[i], 0) >= 0 ? pts : [...pts].reverse();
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
function central(out, tier) {
  const n = [14, 31, 66][tier],
    rows = [4, 8, 17][tier];
  const baseY = 29.1,
    radius = 25.0,
    peak = [0, baseY + 27, 0];
  const p = (a, t) => {
    const r = radius * Math.pow(Math.cos((t * Math.PI) / 2), 0.91);
    return [r * Math.cos(a), baseY + 27 * Math.sin((t * Math.PI) / 2), r * Math.sin(a)];
  };
  for (let i = 0; i < n; i++) {
    const a = (i * tau) / n,
      b = ((i + 1) * tau) / n,
      c = (a + b) / 2;
    const d = [Math.cos(c), 0.7, Math.sin(c)];
    for (let j = 0; j < rows - 1; j++) {
      const r = j / rows,
        s = (j + 1) / rows;
      const q = [p(a, r), p(b, r), p(b, s), p(a, s)];
      const color = (i + j) % 8 === 0 ? green : teal;
      surface(out, 'dome', q, d, tint(color, 0.9 + 0.029 * ((i + j * 3) % 6)));
    }
    surface(out, 'dome', [p(a, 1 - 1 / rows), p(b, 1 - 1 / rows), peak], [0, 1, 0], teal);
  }
  const corners = [
    [27, -27],
    [27, 27],
    [-27, 27],
    [-27, -27],
  ];
  for (let i = 0; i < corners.length; i++) {
    const [x, z] = corners[i],
      [u, v] = corners[(i + 1) % corners.length];
    const d = [Math.sign(x + u), 0, Math.sign(z + v)];
    surface(
      out,
      'wall',
      [
        [x, 18.1, z],
        [u, 18.1, v],
        [u * 0.916, 29.1, v * 0.916],
        [x * 0.916, 29.1, z * 0.916],
      ],
      d,
      cream,
    );
  }
  box(out, 'wall', [-24.72, 28.74, -24.72], [24.72, 29.14, 24.72], silver);
  box(out, 'trim', [-0.15, 55.91, -0.15], [0.15, 57.23, 0.15], brass);
}
function limasan(out, x, z, tier) {
  const plan = [
    [1, 0.77],
    [0.77, 1],
    [-0.77, 1],
    [-1, 0.77],
    [-1, -0.77],
    [-0.77, -1],
    [0.77, -1],
    [1, -0.77],
  ];
  const fullLayers = [
    [17.6, 11.15, 10.85],
    [20.2, 10.12, 10.0],
    [27.35, 5.42, 5.52],
    [31.2, 2.12, 2.25],
    [33.1, 0.25, 0.26],
  ];
  const layers = tier === 0 ? [fullLayers[0], fullLayers[2], fullLayers[4]] : fullLayers;
  const points = (k) => plan.map(([a, b]) => [x + a * k[1], k[0], z + b * k[2]]);
  for (let j = 0; j < layers.length - 1; j++) {
    const a = points(layers[j]),
      b = points(layers[j + 1]);
    for (let i = 0; i < a.length; i++) {
      const k = (i + 1) % a.length,
        p = [a[i], a[k], b[k], b[i]];
      const d = [plan[i][0] + plan[k][0], 1, plan[i][1] + plan[k][1]];
      surface(out, 'dome', p, d, tint(i % 2 === 0 ? teal : navy, 0.95 + 0.032 * (j % 4)));
    }
  }
  if (tier > 0) box(out, 'trim', [x - 0.11, 32.9, z - 0.11], [x + 0.11, 34.0, z + 0.11], brass);
}
const sides = [
  [0, 1],
  [1, 0],
  [0, -1],
  [-1, 0],
];
const local = (d, x, y, z) => [d[1] * x + d[0] * z, y, d[1] * z - d[0] * x];
function hall(out, tier) {
  box(out, 'base', [-48.25, 0, -44.0], [49, 1.31, 48.6], stone);
  box(out, 'wall', [-46, 1.3, -42.2], [46, 17.63, 42.2], cream);
  box(out, 'wall', [-47.35, 16.9, -43.35], [47.35, 18.11, 43.35], silver);
  for (const d of sides) {
    const n = [8, 13, 18][tier],
      steps = [3, 6, 9][tier];
    const dir = [d[0], 0, d[1]],
      length = d[1] === 0 ? 42.2 : 46,
      z = d[1] === 0 ? 46.01 : 42.21;
    for (let i = 0; i < n; i++) {
      const center = -length + ((2 * i + 1) * length) / n,
        w = (0.71 * length) / n;
      const p = (x, y, dz) => local(d, center + x, y, z + dz);
      surface(
        out,
        'glass',
        [p(-w, 2.95, 0.06), p(w, 2.95, 0.06), p(w, 10.15, 0.06), p(-w, 10.15, 0.06)],
        dir,
        tint(glazing, 0.89 + 0.06 * (i % 4)),
      );
      for (let k = 0; k < steps; k++) {
        const a = (k * Math.PI) / steps,
          b = ((k + 1) * Math.PI) / steps;
        const g = (r, f, o) => p(r * Math.cos(o), 10.15 + f * Math.sin(o), 0.09);
        const [u, v] = [g(w, 2.68, a), g(w, 2.68, b)];
        const lowA = p(w * Math.cos(a), 10.15, 0.09),
          lowB = p(w * Math.cos(b), 10.15, 0.09);
        const cap =
          k === 0 ? [lowA, lowB, v] : k === steps - 1 ? [lowA, lowB, u] : [lowA, lowB, v, u];
        surface(out, 'glass', cap, dir, glazing);
        surface(out, 'wall', [u, v, g(w + 0.19, 2.96, b), g(w + 0.19, 2.96, a)], dir, silver);
      }
    }
  }
  box(out, 'base', [-32.5, 0, 43.7], [32.5, 0.66, 49.8], silver);
  box(out, 'base', [-31, 0.66, 43.3], [31, 1.3, 47.1], cream);
}
function tower(out, tier) {
  const x = 56,
    z = -37;
  box(out, 'base', [x - 5.3, 0, z - 5.6], [x + 5.3, 1.13, z + 5.6], stone);
  const layers = [
    [1.13, 3.88, 3.88, 'wall', cream],
    [7.5, 3.74, 3.74, 'wall', cream],
    [64.4, 2.85, 2.85, 'wall', cream],
    [65.25, 3.36, 3.36, 'wall', silver],
    [77.6, 2.75, 2.75, 'wall', cream],
    [78.15, 3.67, 3.67, 'trim', gray()],
    [80.08, 3.63, 3.63, 'glass', glazing],
    [81.02, 3.21, 3.21, 'trim', silver],
    [87.65, 2.38, 2.38, 'wall', cream],
    [89.7, 1.95, 1.95, 'dome', teal],
    [94.9, 1.27, 1.27, 'dome', teal],
    [98.1, 0.31, 0.31, 'dome', navy],
    [99, 0.02, 0.02, 'trim', brass],
  ];
  profile(out, layers, [8, 14, 28][tier], [x, z]);
}
const gray = () => tint(silver, 0.87);
function build(out, tier) {
  hall(out, tier);
  central(out, tier);
  for (const x of [-34, 34]) for (const z of [-31, 31]) limasan(out, x, z, tier);
  tower(out, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
