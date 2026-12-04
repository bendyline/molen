/** Two Hajj Terminal canopy banks with 210 tensile forms and open shaded halls. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  ground: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.91 },
  wall: { graph: 'concrete_plain', slot: 'wall', metallic: 0, roughness: 0.86 },
  masts: { graph: 'metal_painted', slot: 'trim', metallic: 0.41, roughness: 0.57 },
  fabric: {
    localRef: 'palette:#ffffff',
    name: 'warm-white exterior canopy membrane',
    slot: 'roof',
    metallic: 0,
    roughness: 0.71,
    doubleSided: true,
  },
};
const tau = 2 * Math.PI;
const units = 45.75;
const ivory = [0.85, 0.83, 0.78],
  white = [0.88, 0.86, 0.81],
  tan = [0.77, 0.74, 0.67];
const shore = [0.66, 0.64, 0.59],
  muted = [0.67, 0.68, 0.64],
  steel = [0.68, 0.69, 0.67],
  wall = [0.75, 0.72, 0.65];
const tint = (c, f) => c.map((v) => v * f);
function face(out, key, pts, dir, col) {
  const n = normalFor(...pts.slice(0, 3));
  const p = n.reduce((sum, v, i) => sum + v * dir[i], 0) >= 0 ? pts : [...pts].reverse();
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
      col,
    );
  else quad(out, key, p, normalFor(...p.slice(0, 3)), col);
}
function tent(out, x, z, tier, offset) {
  const n = tier < 2 ? 4 : 8;
  const edge = (a) => {
    const dx = Math.cos(a),
      dz = Math.sin(a);
    const f = 22.82 / Math.max(Math.abs(dx), Math.abs(dz));
    return [
      x + f * dx,
      15.0 + (2.53 * Math.min(Math.abs(dx), Math.abs(dz))) / Math.sqrt(0.5),
      z + f * dz,
    ];
  };
  const circle = (a, r, y) => [x + r * Math.cos(a), y, z + r * Math.sin(a)];
  for (let i = 0; i < n; i++) {
    const a = Math.PI / 4 + (i * tau) / n,
      b = Math.PI / 4 + ((i + 1) * tau) / n;
    const color = tint(ivory, 0.94 + 0.017 * ((offset + i) % 6));
    const middle = (p) => circle(p, 10.78, 24.1);
    const throat = (p) => circle(p, 2.65, 37.6);
    const lip = (p) => circle(p, 2.58, 38.05);
    if (tier === 0) {
      face(out, 'fabric', [edge(a), edge(b), [x, 37.6, z]], [0, 1, 0], color);
    } else if (tier === 1) {
      face(out, 'fabric', [edge(a), edge(b), middle(b), middle(a)], [0, 1, 0], color);
      face(out, 'fabric', [middle(a), middle(b), [x, 37.6, z]], [0, 1, 0], white);
    } else {
      face(out, 'fabric', [edge(a), edge(b), middle(b), middle(a)], [0, 1, 0], color);
      face(out, 'fabric', [middle(a), middle(b), throat(b), throat(a)], [0, 1, 0], white);
      face(out, 'fabric', [throat(a), throat(b), lip(b), lip(a)], [0, 1, 0], tan);
      const underside = (p) => p.map((v, k) => (k === 1 ? v - 0.035 : v));
      face(
        out,
        'fabric',
        [underside(edge(a)), underside(edge(b)), underside(middle(b)), underside(middle(a))],
        [0, -1, 0],
        tan,
      );
    }
  }
}
function module(out, x, z, tier, number) {
  const x0 = x - 3.5 * units,
    z0 = z - 1.5 * units;
  face(
    out,
    'ground',
    [
      [x0, 0, z0],
      [x0 + 7 * units, 0, z0],
      [x0 + 7 * units, 0, z0 + 3 * units],
      [x0, 0, z0 + 3 * units],
    ],
    [0, 1, 0],
    number % 2 === 0 ? shore : muted,
  );
  for (let c = 0; c < 7; c++)
    for (let r = 0; r < 3; r++)
      tent(out, x0 + (c + 0.5) * units, z0 + (r + 0.5) * units, tier, number * 7 + c * 3 + r);
  if (tier === 0) {
    for (const [c, r] of [
      [0, 0],
      [0, 3],
      [7, 0],
      [7, 3],
    ]) {
      const u = x0 + c * units,
        w = z0 + r * units;
      face(
        out,
        'masts',
        [
          [u - 0.61, 0, w],
          [u + 0.61, 0, w],
          [u + 0.61, 45.7, w],
          [u - 0.61, 45.7, w],
        ],
        [0, 0, 1],
        steel,
      );
    }
    return;
  }
  const steps = tier === 1 ? [0, 3, 7] : [0, 1, 2, 3, 4, 5, 6, 7];
  for (const c of steps)
    for (const r of [0, 1, 2, 3]) {
      if (c !== 0 && c !== 7 && r !== 0 && r !== 3) continue;
      const u = x0 + c * units,
        w = z0 + r * units;
      tube(out, 'masts', [u, 0.02, w], [u, 45.7, w], tier === 2 ? 0.66 : 0.8, steel, 3);
    }
  const coveredSide = number < 5 ? 1 : -1;
  const near = x + coveredSide * 144.4;
  const left = Math.min(near - 3.3, near + 1.9),
    right = Math.max(near - 3.3, near + 1.9);
  for (const step of [-34.9, 34.9]) {
    box(out, 'wall', [left, 0.06, z + step - 12.51], [right, 4.72, z + step + 12.51], wall);
  }
}
function build(out, tier) {
  const spread = 257.14,
    repeating = 140.6;
  for (const [side, x] of [
    [0, -spread],
    [1, spread],
  ]) {
    for (let i = 0; i < 5; i++) module(out, x, (i - 2) * repeating, tier, side * 5 + i);
  }
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
