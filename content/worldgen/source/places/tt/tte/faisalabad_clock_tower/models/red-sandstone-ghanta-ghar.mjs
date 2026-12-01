/** Five-stage sandstone clock tower and the circular Eight Bazaars island. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  profile,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  stone: { graph: 'stone_limestone', slot: 'wall', metallic: 0, roughness: 0.86 },
  base: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.92 },
  roof: { graph: 'concrete_plain', slot: 'roof', metallic: 0, roughness: 0.81 },
  metal: { graph: 'metal_painted', slot: 'trim', metallic: 0.39, roughness: 0.56 },
  dark: {
    localRef: 'palette:#ffffff',
    name: 'recess and clock hands',
    slot: 'window',
    metallic: 0.07,
    roughness: 0.53,
  },
};
const red = [0.56, 0.32, 0.25],
  rust = [0.48, 0.28, 0.22],
  ochre = [0.7, 0.55, 0.42];
const pale = [0.82, 0.79, 0.7],
  cream = [0.86, 0.83, 0.74],
  black = [0.24, 0.25, 0.23];
const ground = [0.65, 0.64, 0.57],
  greenery = [0.4, 0.48, 0.32];
const tau = 2 * Math.PI;
const tint = (v, f) => v.map((x) => x * f);
const dirs = [
  [0, 1],
  [1, 0],
  [0, -1],
  [-1, 0],
];
const project = (d, x, y, z) => [d[1] * x + d[0] * z, y, d[1] * z - d[0] * x];

function arch(out, d, width, spring, rise, z, tier) {
  const n = [d[0], 0, d[1]];
  const p = (x, y) => project(d, x, y, z);
  quad(
    out,
    'dark',
    [p(-width, spring - 1.19), p(width, spring - 1.19), p(width, spring), p(-width, spring)],
    n,
    black,
  );
  const divisions = [6, 9, 14][tier];
  for (let k = 0; k < divisions; k++) {
    const a = (k * Math.PI) / divisions,
      b = ((k + 1) * Math.PI) / divisions;
    const f = (t) => p(width * Math.cos(t), spring + rise * Math.sin(t));
    const p0 = f(b),
      p1 = f(a),
      p2 = p(0, spring);
    const n = normalFor(p2, p0, p1);
    out.addTriangle(
      'dark',
      'palette:#ffffff',
      [p2, p0, p1],
      n,
      [
        [0, 0],
        [1, 0],
        [0, 1],
      ],
      black,
    );
    const rim = (t) => p((width + 0.11) * Math.cos(t), spring + (rise + 0.13) * Math.sin(t));
    quad(
      out,
      'stone',
      [p0, p1, rim(a), rim(b)],
      [d[0], 0, d[1]],
      tint(ochre, 0.93 + 0.034 * (k % 3)),
    );
  }
}
function dial(out, d, tier) {
  const z = 1.64,
    y = 13.05,
    outer = 1.12;
  const p = (a, r, depth) => project(d, r * Math.cos(a), y + r * Math.sin(a), depth);
  const count = [12, 22, 38][tier],
    n = [d[0], 0, d[1]];
  for (let i = 0; i < count; i++) {
    const a = (i * tau) / count,
      b = ((i + 1) * tau) / count;
    out.addTriangle(
      'roof',
      'palette:#ffffff',
      [project(d, 0, y, z + 0.03), p(a, 0.99, z + 0.03), p(b, 0.99, z + 0.03)],
      n,
      [
        [0, 0],
        [1, 0],
        [0, 1],
      ],
      cream,
    );
    quad(out, 'stone', [p(a, 0.99, z), p(a, outer, z), p(b, outer, z), p(b, 0.99, z)], n, ochre);
  }
  const arrow = (a, r, w) => {
    const scale = (angle, len) =>
      project(d, Math.cos(angle) * len, y + Math.sin(angle) * len, z + 0.057);
    const pts = [
      scale(a + Math.PI / 2, w),
      scale(a - Math.PI / 2, w),
      scale(a - 0.022, r),
      scale(a + 0.022, r),
    ];
    quad(out, 'dark', pts, n, black);
  };
  arrow(1.09, 0.65, 0.038);
  arrow(4.36, 0.48, 0.047);
  if (tier > 0)
    for (let k = 0; k < 12; k++) {
      const a = (k * tau) / 12;
      quad(
        out,
        'dark',
        [
          p(a - 0.021, 0.75, z + 0.052),
          p(a - 0.021, 0.89, z + 0.052),
          p(a + 0.021, 0.89, z + 0.052),
          p(a + 0.021, 0.75, z + 0.052),
        ],
        n,
        black,
      );
    }
}
function tower(out, tier) {
  const tiers = [
    [0.36, 0.65, 3.18, ground],
    [0.65, 0.98, 2.89, ochre],
    [0.98, 4.55, 2.49, rust],
    [4.49, 4.84, 2.72, ochre],
    [4.82, 5.13, 2.35, pale],
    [5.1, 8.32, 2.07, red],
    [8.31, 8.65, 2.27, ochre],
    [8.62, 8.92, 2.12, pale],
    [8.9, 11.05, 1.8, red],
    [11.01, 11.52, 2.03, ochre],
    [11.5, 11.66, 1.91, pale],
    [11.64, 14.54, 1.56, red],
    [14.53, 14.84, 1.84, ochre],
    [14.8, 15.06, 1.78, pale],
    [15.03, 16.3, 1.14, red],
    [16.3, 16.57, 1.26, pale],
  ];
  for (const [lo, hi, r, c] of tiers) box(out, 'stone', [-r, lo, -r], [r, hi, r], c);
  for (const d of dirs) {
    arch(out, d, 0.74, 2.23, 0.84, 2.5, tier);
    if (tier > 0) {
      arch(out, d, 0.36, 7.0, 0.39, 2.08, tier);
      arch(out, d, 0.27, 10.03, 0.31, 1.81, tier);
    }
    for (const x of [-1.69, 1.69]) {
      const [u, , w] = project(d, x, 0, 2.43);
      const layers = [
        [0.97, 0.33, 0.33, 'stone', ochre],
        [1.2, 0.28, 0.28, 'stone', ochre],
        [4.18, 0.21, 0.21, 'stone', red],
        [4.29, 0.33, 0.33, 'stone', ochre],
        [4.49, 0.33, 0.33, 'stone', pale],
      ];
      profile(out, tier === 0 ? [layers[0], layers[2], layers[4]] : layers, [5, 8, 12][tier], [
        u,
        w,
      ]);
    }
    dial(out, d, tier);
  }
  const dome = [
    [16.56, 1.27, 1.27, 'roof', pale],
    [16.83, 1.29, 1.29, 'roof', cream],
    [17.61, 1.16, 1.16, 'roof', cream],
    [18.38, 0.73, 0.73, 'roof', cream],
    [18.62, 0.25, 0.25, 'roof', pale],
    [18.85, 0.1, 0.1, 'metal', ochre],
    [19.51, 0.035, 0.035, 'metal', ochre],
  ];
  profile(out, tier === 0 ? [dome[0], dome[2], dome[4], dome[6]] : dome, [8, 15, 28][tier]);
  for (const x of [-1.49, 1.49])
    for (const z of [-1.49, 1.49]) {
      const stages = [
        [14.86, 0.42, 0.42, 'stone', ochre],
        [15.18, 0.41, 0.41, 'stone', pale],
        [15.87, 0.25, 0.25, 'roof', cream],
        [16.14, 0.05, 0.05, 'roof', cream],
      ];
      profile(out, tier === 0 ? [stages[0], stages[3]] : stages, [5, 9, 16][tier], [x, z]);
    }
}
function island(out, tier) {
  const radii = [
    [0, 9.43, 9.43, 'base', ground],
    [0.23, 9.43, 9.43, 'base', ground],
    [0.28, 9.17, 9.17, 'base', ground],
    [0.35, 9.11, 9.11, 'base', greenery],
  ];
  profile(out, tier === 0 ? [radii[0], radii[3]] : radii, [16, 34, 56][tier]);
  if (tier > 0) {
    const count = [0, 28, 52][tier],
      r = 8.99;
    for (let i = 0; i < count; i++) {
      const a = (i * tau) / count,
        b = ((i + 1) * tau) / count;
      const p = (f, y) => [r * Math.cos(f), y, r * Math.sin(f)];
      const [x, , z] = p(a, 0);
      box(out, 'metal', [x - 0.035, 0.31, z - 0.035], [x + 0.035, 1.1, z + 0.035], black);
      tube(out, 'metal', p(a, 1.05), p(b, 1.05), 0.038, black, 4);
    }
  }
}
function build(out, tier) {
  island(out, tier);
  tower(out, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
