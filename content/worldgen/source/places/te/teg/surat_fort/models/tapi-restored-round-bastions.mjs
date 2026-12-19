/** Surat Castle's restored round bastions, gabled galleries and east gate across a dry moat. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  gable,
  profile,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  base: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.9 },
  walls: { graph: 'stone_limestone', slot: 'wall', metallic: 0, roughness: 0.92 },
  plaster: { graph: 'concrete_plain', slot: 'wall', metallic: 0, roughness: 0.83 },
  trim: { graph: 'metal_painted', slot: 'trim', metallic: 0.3, roughness: 0.64 },
  roof: { graph: 'metal_painted', slot: 'roof', metallic: 0.05, roughness: 0.9 },
  openings: {
    localRef: 'palette:#ffffff',
    name: 'deep arch and shutter recesses',
    slot: 'window',
    metallic: 0.04,
    roughness: 0.72,
  },
};
const rock = [0.51, 0.47, 0.4];
const sandstone = [0.62, 0.52, 0.41];
const cream = [0.82, 0.78, 0.69];
const tile = [0.54, 0.26, 0.19];
const redWalls = [0.6, 0.42, 0.34];
const dark = [0.25, 0.25, 0.22];
const bridge = [0.43, 0.28, 0.24];
const court = [0.65, 0.62, 0.55];
const tau = 2 * Math.PI;
const tint = (v, f) => v.map((x) => x * f);
const corners = [
  [-30.5, -28.8],
  [31.7, -31.2],
  [29.2, 29.4],
  [-28.4, 32.2],
];

function surface(out, slot, points, dir, color) {
  const n = normalFor(...points.slice(0, 3));
  const q = n.reduce((sum, v, i) => sum + v * dir[i], 0) >= 0 ? points : [...points].reverse();
  quad(out, slot, q, normalFor(...q.slice(0, 3)), color);
}
function bastion(out, x, z, idx, tier) {
  const sides = [12, 24, 42][tier];
  const wall = idx === 2 ? redWalls : rock;
  const rings = [
    [0.18, 8.0, 8.0, 'walls', wall],
    [2.3, 7.72, 7.72, 'walls', wall],
    [9.14, 7.02, 7.02, 'walls', wall],
    [9.56, 7.18, 7.18, 'walls', sandstone],
    [10.26, 7.04, 7.04, 'plaster', cream],
    [11.13, 6.99, 6.99, 'plaster', cream],
  ];
  const selection = tier === 0 ? [rings[0], rings[2], rings[4], rings[5]] : rings;
  profile(out, selection, sides, [x, z]);
  const p = (a, r, y) => [x + r * Math.cos(a), y, z + r * Math.sin(a)];
  const count = [5, 11, 16][tier];
  for (let i = 0; i < count; i++) {
    const a = ((i + 0.18) * tau) / count;
    const b = ((i + 0.78) * tau) / count;
    const dir = [Math.cos((a + b) / 2), 0, Math.sin((a + b) / 2)];
    surface(
      out,
      'plaster',
      [p(a, 7, 10.95), p(b, 7, 10.95), p(b, 6.96, 12.2), p(a, 6.96, 12.2)],
      dir,
      cream,
    );
    if (tier > 0) {
      surface(
        out,
        'plaster',
        [p(a, 6.96, 12.2), p(b, 6.96, 12.2), p(b, 6.4, 12.2), p(a, 6.4, 12.2)],
        [0, 1, 0],
        cream,
      );
      surface(
        out,
        'plaster',
        [p(a, 6.4, 10.93), p(b, 6.4, 10.93), p(b, 6.4, 12.2), p(a, 6.4, 12.2)],
        dir.map((v) => -v),
        sandstone,
      );
    }
  }
  if (tier > 0)
    for (let i = 0; i < 8; i++) {
      const a = ((i + 0.43) * tau) / 8;
      const b = ((i + 0.56) * tau) / 8;
      surface(
        out,
        'openings',
        [p(a, 7.28, 5.62), p(b, 7.28, 5.62), p(b, 7.18, 7.74), p(a, 7.18, 7.74)],
        [Math.cos(a), 0, Math.sin(a)],
        dark,
      );
    }
}
function curtain(out, a, b, tier) {
  const [x, z] = a;
  const [u, v] = b;
  const len = Math.hypot(u - x, v - z);
  const outward = [(v - z) / len, 0, (x - u) / len];
  const p = (f, normal, y) => [
    x + (u - x) * f + outward[0] * normal,
    y,
    z + (v - z) * f + outward[2] * normal,
  ];
  surface(
    out,
    'walls',
    [p(0, 2.05, 0.26), p(1, 2.05, 0.26), p(1, 2.05, 8.1), p(0, 2.05, 8.1)],
    outward,
    rock,
  );
  surface(
    out,
    'walls',
    [p(0, -2.05, 0.26), p(1, -2.05, 0.26), p(1, -2.05, 8.1), p(0, -2.05, 8.1)],
    outward.map((v) => -v),
    sandstone,
  );
  surface(
    out,
    'base',
    [p(0, 2.05, 8.1), p(1, 2.05, 8.1), p(1, -2.05, 8.1), p(0, -2.05, 8.1)],
    [0, 1, 0],
    court,
  );
  surface(
    out,
    'plaster',
    [p(0, 2.03, 8.1), p(1, 2.03, 8.1), p(1, 2.02, 8.9), p(0, 2.02, 8.9)],
    outward,
    cream,
  );
  if (tier === 0) return;
  const count = Math.floor(len / (tier === 1 ? 4.2 : 2.3));
  for (let i = 0; i < count; i++) {
    const f = (i + 0.12) / count;
    const g = (i + 0.56) / count;
    surface(
      out,
      'plaster',
      [p(f, 2.03, 8.9), p(g, 2.03, 8.9), p(g, 2.03, 10), p(f, 2.03, 10)],
      outward,
      cream,
    );
    surface(
      out,
      'plaster',
      [p(f, 2.03, 10), p(g, 2.03, 10), p(g, 1.2, 10), p(f, 1.2, 10)],
      [0, 1, 0],
      cream,
    );
  }
}
function gatehouse(out, tier) {
  const baseY = 0.4;
  const gateZ = 34.0;
  for (const x of [-7.1, 7.1]) {
    box(out, 'walls', [x - 2.92, baseY, 21.1], [x + 2.92, 11.0, gateZ], sandstone);
    box(out, 'plaster', [x - 2.94, 7.22, 24.35], [x + 2.94, 12.52, 34.4], cream);
  }
  box(out, 'plaster', [-10.2, 11.99, 24.12], [10.2, 14.5, 34.58], cream);
  box(out, 'trim', [-10.35, 14.49, 23.93], [10.35, 14.75, 34.83], sandstone);
  gable(out, -10.5, 10.5, 23.68, 35.02, 14.74, 2.23, tile);
  const arch = (theta, r, z) => [-r * Math.cos(theta), 5.47 + r * Math.sin(theta), z];
  const divisions = [7, 13, 24][tier];
  for (let i = 0; i < divisions; i++) {
    const a = (i * Math.PI) / divisions;
    const b = ((i + 1) * Math.PI) / divisions;
    const lo = [arch(a, 4.15, gateZ), arch(b, 4.15, gateZ)];
    const hi = [arch(a, 4.81, gateZ), arch(b, 4.81, gateZ)];
    surface(
      out,
      'plaster',
      [lo[0], lo[1], hi[1], hi[0]],
      [0, 0, 1],
      tint(cream, 0.93 + 0.027 * (i % 3)),
    );
    surface(
      out,
      'plaster',
      [hi[0], hi[1], [hi[1][0], 12.8, gateZ], [hi[0][0], 12.8, gateZ]],
      [0, 0, 1],
      cream,
    );
    surface(
      out,
      'walls',
      [lo[0], lo[1], arch(b, 4.15, 25.1), arch(a, 4.15, 25.1)],
      [0, -1, 0],
      sandstone,
    );
  }
  box(out, 'openings', [-4.08, 0.42, 24.89], [4.08, 8.8, 25.12], dark);
  box(out, 'base', [-3.9, 0.07, 33.54], [3.9, 0.58, 52.3], bridge);
  if (tier > 0)
    for (const x of [-3.82, 3.82]) {
      tube(out, 'trim', [x, 1.61, 34.2], [x, 1.61, 51.6], 0.14, bridge, 4);
      for (const z of [35.0, 38.7, 42.4, 46.1, 49.8, 51.6]) {
        box(out, 'trim', [x - 0.09, 0.55, z - 0.09], [x + 0.09, 1.63, z + 0.09], bridge);
        if (z < 51.0) tube(out, 'trim', [x, 0.63, z], [x, 1.56, z + 1.75], 0.06, bridge, 4);
      }
    }
}
function courtyard(out, tier) {
  box(out, 'base', [-30.6, 0, -29.7], [30.6, 0.28, 30.9], court);
  for (const [x0, x1, z0, z1, y, color] of [
    [-24, 24, -26, -16.3, 7.8, redWalls],
    [-26.25, -16.5, -16.5, 19.2, 7.3, cream],
    [17.6, 26.4, -14.2, 17.6, 6.8, redWalls],
  ]) {
    box(out, 'plaster', [x0, 0.25, z0], [x1, y, z1], color);
    if (x1 - x0 > z1 - z0) {
      gable(out, x0 - 0.26, x1 + 0.26, z0 - 0.41, z1 + 0.41, y, 2.6, tile);
    } else {
      const transformed = {
        addQuad: (slot, ref, pts, normal, uv, c) =>
          out.addQuad(
            slot,
            ref,
            pts.map(([x, y, z]) => [-z, y, x]),
            [-normal[2], normal[1], normal[0]],
            uv,
            c,
          ),
        addConvexPolygon: (slot, ref, pts, normal, uv, c) =>
          out.addConvexPolygon(
            slot,
            ref,
            pts.map(([x, y, z]) => [-z, y, x]),
            [-normal[2], normal[1], normal[0]],
            uv,
            c,
          ),
      };
      gable(transformed, z0 - 0.29, z1 + 0.29, -x1 - 0.39, -x0 + 0.39, y, 2.5, tile);
    }
    if (tier === 0) continue;
    if (z1 - z0 > x1 - x0) {
      const x = x0 > 0 ? x0 - 0.02 : x1 + 0.02;
      const count = tier === 1 ? 7 : 12;
      for (let i = 0; i < count; i++) {
        const z = z0 + ((z1 - z0) * (i + 0.5)) / count;
        box(out, 'openings', [x - 0.09, 2.2, z - 0.61], [x + 0.09, 5.7, z + 0.61], dark);
      }
    } else {
      const count = tier === 1 ? 9 : 16;
      for (let i = 0; i < count; i++) {
        const x = x0 + ((x1 - x0) * (i + 0.5)) / count;
        box(out, 'openings', [x - 0.61, 2.31, z1 - 0.03], [x + 0.61, 5.9, z1 + 0.1], dark);
      }
    }
  }
}
function build(out, tier) {
  courtyard(out, tier);
  for (let i = 0; i < corners.length; i++) {
    bastion(out, ...corners[i], i, tier);
    if (i !== 2) curtain(out, corners[i], corners[(i + 1) % corners.length], tier);
  }
  curtain(out, corners[2], [9.75, 30.55], tier);
  curtain(out, [-9.75, 31.47], corners[3], tier);
  gatehouse(out, tier);
}
export const buildSkyline = outward((out) => build(out, 0));
export const buildDistrict = outward((out) => build(out, 1));
export const buildMaster = outward((out) => build(out, 2));
