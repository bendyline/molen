/** Eight arched Gumti bays, red-and-pale Tuscan column pairs, dome and center basin. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  profile,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  base: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.87 },
  wall: { graph: 'stone_limestone', slot: 'wall', metallic: 0, roughness: 0.84 },
  roof: { graph: 'concrete_plain', slot: 'roof', metallic: 0, roughness: 0.75 },
  rails: { graph: 'metal_painted', slot: 'trim', metallic: 0.44, roughness: 0.58 },
  water: {
    localRef: 'palette:#ffffff',
    name: 'muted fountain basin surface',
    slot: 'foundation',
    metallic: 0.17,
    roughness: 0.26,
  },
};
const tau = 2 * Math.PI;
const cream = [0.86, 0.82, 0.76],
  white = [0.85, 0.84, 0.78],
  red = [0.58, 0.33, 0.29];
const salmon = [0.7, 0.48, 0.44],
  dark = [0.43, 0.34, 0.32],
  gray = [0.65, 0.65, 0.6],
  blue = [0.35, 0.47, 0.46];
const tint = (c, f) => c.map((v) => v * f);
function face(out, key, pts, dir, color) {
  const n = normalFor(...pts.slice(0, 3));
  const p = n.reduce((sum, x, i) => sum + x * dir[i], 0) >= 0 ? pts : [...pts].reverse();
  quad(out, key, p, normalFor(...p.slice(0, 3)), color);
}
function rotBox(out, id, a, x0, x1, y0, y1, z0, z1, color) {
  const p = (x, y, z) => [x * Math.cos(a) + z * Math.sin(a), y, -x * Math.sin(a) + z * Math.cos(a)];
  box(
    {
      addQuad: (slot, ref, pts, n, uv, c) =>
        out.addQuad(
          slot,
          ref,
          pts.map((pt) => p(...pt)),
          p(...n),
          uv,
          c,
        ),
    },
    id,
    [x0, y0, z0],
    [x1, y1, z1],
    color,
  );
}
function colonnade(out, tier) {
  const rise = 1.38,
    spring = 3.36,
    half = 1.25,
    front = 4.22,
    back = 3.93;
  const div = [5, 9, 17][tier];
  for (let bay = 0; bay < 8; bay++) {
    const a = (bay * tau) / 8;
    const p = (x, y, z) => [
      x * Math.cos(a) + z * Math.sin(a),
      y,
      -x * Math.sin(a) + z * Math.cos(a),
    ];
    const dir = [Math.sin(a), 0, Math.cos(a)];
    const arch = (t, depth) => p(half * Math.cos(t), spring + rise * Math.sin(t), depth);
    for (let k = 0; k < div; k++) {
      const t = (k * Math.PI) / div,
        u = ((k + 1) * Math.PI) / div;
      const [v, w] = [arch(t, front), arch(u, front)];
      const [x, y] = [v, w].map(([x, h, z]) => [x, h + 0.29, z]);
      face(out, 'wall', [v, w, y, x], dir, k % 2 === 0 ? cream : salmon);
      face(out, 'wall', [x, y, [y[0], 5.13, y[2]], [x[0], 5.13, x[2]]], dir, red);
      face(out, 'wall', [v, w, arch(u, back), arch(t, back)], [0, -1, 0], cream);
      if (tier > 0) {
        const [q, r] = [arch(t, back), arch(u, back)];
        face(
          out,
          'wall',
          [q, r, [r[0], 5.13, r[2]], [q[0], 5.13, q[2]]],
          dir.map((c) => -c),
          red,
        );
      }
    }
    for (const side of [-1, 1]) {
      const x = side * 1.46;
      const [u, , w] = p(x, 0, 4.17);
      if (tier === 0) {
        rotBox(out, 'wall', a, x - 0.18, x + 0.18, 0.91, 4.96, 4.0, 4.34, cream);
      } else {
        const layers = [
          [0.88, 0.274, 0.274, 'wall', red],
          [1.16, 0.266, 0.266, 'wall', cream],
          [1.26, 0.174, 0.174, 'wall', cream],
          [4.45, 0.153, 0.153, 'wall', cream],
          [4.7, 0.235, 0.235, 'wall', cream],
          [4.96, 0.24, 0.24, 'wall', salmon],
        ];
        profile(out, layers, tier === 1 ? 6 : 11, [u, w]);
      }
    }
    rotBox(out, 'wall', a, -1.75, 1.75, 4.96, 5.15, 3.86, 4.29, red);
    if (tier > 0) {
      for (const x of [-1.09, -0.55, 0, 0.55, 1.09]) {
        rotBox(out, 'wall', a, x - 0.05, x + 0.05, 4.89, 5.11, 4.28, 4.38, cream);
      }
      if (bay % 2 === 1)
        for (let i = -4; i <= 4; i++) {
          const x = i * 0.235;
          rotBox(out, 'rails', a, x - 0.022, x + 0.022, 0.99, 2.24, 4.115, 4.16, white);
        }
    }
  }
}
function plinth(out, tier) {
  const floor = [
    [0, 6.72, 6.72, 'base', gray],
    [0.18, 6.72, 6.72, 'base', gray],
    [0.22, 5.43, 5.43, 'base', gray],
    [0.46, 5.21, 5.21, 'base', salmon],
    [0.69, 4.98, 4.98, 'base', gray],
    [0.92, 4.7, 4.7, 'base', cream],
  ];
  profile(out, tier === 0 ? [floor[0], floor[2], floor[5]] : floor, [12, 21, 40][tier]);
  if (tier > 0) {
    const posts = [0, 16, 33][tier],
      r = 6.22;
    for (let i = 0; i < posts; i++) {
      const a = (i * tau) / posts,
        b = ((i + 1) * tau) / posts;
      const p = (t, y) => [r * Math.cos(t), y, r * Math.sin(t)];
      const [x, , z] = p(a, 0);
      box(out, 'rails', [x - 0.032, 0.18, z - 0.032], [x + 0.032, 1.07, z + 0.032], white);
      tube(out, 'rails', p(a, 1.06), p(b, 1.06), 0.042, white, 4);
    }
  }
}
function dome(out, tier) {
  const roof = [
    [5.12, 4.72, 4.72, 'wall', cream],
    [5.24, 4.72, 4.72, 'wall', cream],
    [5.39, 4.93, 4.93, 'wall', cream],
    [5.65, 4.87, 4.87, 'wall', red],
    [5.77, 4.62, 4.62, 'wall', cream],
    [5.94, 4.04, 4.04, 'roof', cream],
    [6.17, 3.93, 3.93, 'roof', cream],
    [6.79, 3.73, 3.73, 'roof', white],
    [7.48, 3.35, 3.35, 'roof', cream],
    [8.05, 2.78, 2.78, 'roof', white],
    [8.56, 1.96, 1.96, 'roof', cream],
    [8.92, 1.03, 1.03, 'roof', white],
    [9.04, 0.29, 0.29, 'roof', cream],
    [9.34, 0.085, 0.085, 'rails', dark],
  ];
  const layers = tier === 0 ? [0, 3, 5, 7, 9, 11, 13].map((i) => roof[i]) : roof;
  profile(out, layers, [8, 18, 38][tier]);
}
function fountain(out, tier) {
  const basin = [
    [0.89, 1.52, 1.52, 'base', salmon],
    [1.21, 1.56, 1.56, 'base', cream],
    [1.25, 1.43, 1.43, 'water', blue],
  ];
  profile(out, basin, [8, 13, 22][tier]);
  const center = [
    [1.25, 0.32, 0.32, 'wall', cream],
    [1.59, 0.2, 0.2, 'wall', cream],
    [1.84, 0.29, 0.29, 'wall', salmon],
    [1.98, 0.34, 0.34, 'wall', cream],
    [2.19, 0.055, 0.055, 'rails', dark],
  ];
  profile(out, tier === 0 ? [center[0], center[2], center[4]] : center, [5, 9, 14][tier]);
}
function build(out, tier) {
  plinth(out, tier);
  colonnade(out, tier);
  dome(out, tier);
  fountain(out, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
