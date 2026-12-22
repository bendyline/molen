/** Low open cricket terraces, the Pavilion End and perimeter light towers. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  paving: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.9 },
  wall: { graph: 'concrete_plain', slot: 'wall', metallic: 0, roughness: 0.83 },
  roof: { graph: 'metal_painted', slot: 'roof', metallic: 0.45, roughness: 0.59 },
  metal: { graph: 'metal_painted', slot: 'trim', metallic: 0.51, roughness: 0.56 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'dark shaded pavilion glass',
    slot: 'window',
    metallic: 0.21,
    roughness: 0.31,
  },
  ground: {
    localRef: 'palette:#ffffff',
    name: 'field, wicket and seat colours',
    slot: 'foundation',
    metallic: 0,
    roughness: 0.96,
  },
};
const tau = 2 * Math.PI;
const blue = [0.26, 0.44, 0.62],
  concrete = [0.74, 0.74, 0.67],
  stone = [0.64, 0.64, 0.58],
  white = [0.82, 0.81, 0.75];
const grass = [0.34, 0.5, 0.3],
  cut = [0.39, 0.53, 0.3],
  dirt = [0.64, 0.55, 0.37],
  paint = [0.86, 0.84, 0.73];
const glass = [0.27, 0.36, 0.39],
  rail = [0.45, 0.48, 0.48],
  brick = [0.62, 0.44, 0.36];
const tint = (c, f) => c.map((v) => v * f);
const mix = (a, b, f) => a + (b - a) * f;
const p = (a, x, z, y) => [x * Math.cos(a), y, z * Math.sin(a)];
function face(out, key, pts, dir, color) {
  const n = normalFor(...pts.slice(0, 3));
  const q = n.reduce((sum, v, i) => sum + v * dir[i], 0) >= 0 ? pts : [...pts].reverse();
  if (q.length === 3)
    out.addTriangle(
      key,
      'palette:#ffffff',
      q,
      normalFor(...q),
      [
        [0, 0],
        [1, 0],
        [1, 1],
      ],
      color,
    );
  else quad(out, key, q, normalFor(...q.slice(0, 3)), color);
}
function ring(out, key, a, b, first, second, dir, color) {
  face(out, key, [first(a), first(b), second(b), second(a)], dir, color);
}
function bowl(out, tier) {
  const segments = [24, 47, 86][tier],
    rows = [1, 4, 10][tier];
  const radius = (a, f, y) => p(a, mix(69, 89, f), mix(73, 94, f), y);
  for (let i = 0; i < segments; i++) {
    const a = (i * tau) / segments,
      b = ((i + 1) * tau) / segments,
      c = (a + b) / 2,
      dir = [Math.cos(c), 0, Math.sin(c)];
    ring(
      out,
      'paving',
      a,
      b,
      (d) => p(d, 92, 96, 0),
      (d) => p(d, 92, 96, 0.66),
      dir,
      stone,
    );
    ring(
      out,
      'paving',
      a,
      b,
      (d) => p(d, 92, 96, 0.66),
      (d) => p(d, 89, 94, 0.66),
      [0, 1, 0],
      concrete,
    );
    ring(
      out,
      'wall',
      a,
      b,
      (d) => radius(d, 1, 0.66),
      (d) => radius(d, 1, 7.25),
      dir,
      i % 6 === 0 ? brick : concrete,
    );
    ring(
      out,
      'wall',
      a,
      b,
      (d) => radius(d, 0.982, 7.25),
      (d) => radius(d, 1, 7.49),
      [0, 1, 0],
      white,
    );
    for (let r = 0; r < rows; r++) {
      const f = r / rows,
        g = (r + 1) / rows;
      const gap = (i % 7 === 1 || i % 7 === 2) && tier > 0;
      const color = gap ? concrete : tint(r % 5 === 1 ? white : blue, 0.93 + 0.025 * ((i + r) % 4));
      const high = 1.02 + g * 6.17,
        low = tier === 0 ? 1.04 : high - 0.107;
      ring(
        out,
        'ground',
        a,
        b,
        (d) => radius(d, f, low),
        (d) => radius(d, g, high),
        [0, 1, 0],
        color,
      );
      if (tier > 0)
        ring(
          out,
          'wall',
          a,
          b,
          (d) => radius(d, f, 1.02 + f * 6.17),
          (d) => radius(d, f, low),
          dir.map((v) => -v),
          stone,
        );
    }
  }
}
function wicket(out, tier) {
  const n = [13, 31, 58][tier],
    y = 0.41;
  const center = [0, y, 0];
  for (let i = 0; i < n; i++) {
    const a = (i * tau) / n,
      b = ((i + 1) * tau) / n;
    const inner = 1.0;
    face(
      out,
      'ground',
      [center, p(a, 69 * inner, 73 * inner, y), p(b, 69 * inner, 73 * inner, y)],
      [0, 1, 0],
      tint(grass, 0.965 + 0.022 * (i % 3)),
    );
    ring(
      out,
      'ground',
      a,
      b,
      (d) => p(d, 64.9, 69.9, y + 0.018),
      (d) => p(d, 65.04, 70.04, y + 0.018),
      [0, 1, 0],
      paint,
    );
  }
  box(out, 'ground', [-6.8, y - 0.12, -13.7], [6.8, y + 0.025, 13.7], tint(dirt, 0.93));
  box(out, 'ground', [-1.55, y + 0.024, -10.06], [1.55, y + 0.047, 10.06], dirt);
  if (tier > 0)
    for (const x of [-4.6, 4.6]) {
      box(
        out,
        'ground',
        [x - 1.26, y + 0.025, -10.16],
        [x + 1.26, y + 0.038, 10.16],
        tint(cut, 0.98),
      );
    }
  if (tier > 0)
    for (const z of [-8.92, 8.92]) {
      box(out, 'ground', [-1.54, y + 0.046, z - 0.036], [1.54, y + 0.049, z + 0.036], paint);
    }
}
function pavilion(out, tier) {
  box(out, 'wall', [-32, 0.04, 72.0], [32, 8.02, 96.25], concrete);
  box(out, 'wall', [-30.8, 7.99, 75.0], [30.8, 15.79, 94.75], concrete);
  box(out, 'glass', [-29.8, 8.48, 74.79], [29.8, 14.9, 75.04], glass);
  for (const y of [7.9, 12.38, 15.35]) {
    box(out, 'wall', [-31.7, y, 74.19], [31.7, y + 0.29, 94.85], white);
  }
  const eave = 64.1,
    back = 97.1;
  face(
    out,
    'roof',
    [
      [-37.2, 16.38, eave],
      [37.2, 16.38, eave],
      [37.2, 17.43, back],
      [-37.2, 17.43, back],
    ],
    [0, 1, 0],
    white,
  );
  face(
    out,
    'metal',
    [
      [-37.2, 15.77, eave],
      [37.2, 15.77, eave],
      [37.2, 16.38, eave],
      [-37.2, 16.38, eave],
    ],
    [0, 0, -1],
    rail,
  );
  const columns = [5, 8, 15][tier];
  for (let i = 0; i < columns; i++) {
    const x = mix(-34, 34, (i + 0.5) / columns);
    box(out, 'wall', [x - 0.25, 6.89, 68.77], [x + 0.25, 16.48, 69.29], concrete);
    if (tier > 0) {
      box(out, 'metal', [x - 0.05, 8.5, 74.75], [x + 0.05, 15.02, 74.81], rail);
    }
  }
  box(out, 'wall', [-15.6, 0.56, 94.7], [15.6, 7.7, 99.82], brick);
  box(out, 'glass', [-11, 1.08, 99.81], [11, 5.69, 100.02], glass);
  box(out, 'roof', [-18.2, 7.57, 95.5], [18.2, 8.09, 101.8], white);
}
function floodlight(out, x, z, tier) {
  box(out, 'paving', [x - 2.65, 0, z - 2.65], [x + 2.65, 0.58, z + 2.65], stone);
  if (tier === 0) {
    box(out, 'metal', [x - 0.55, 0.55, z - 0.55], [x + 0.55, 32.49, z + 0.55], rail);
  } else {
    const stakes = [
      [-1.23, -0.94],
      [1.23, -0.94],
      [1.23, 0.94],
      [-1.23, 0.94],
    ];
    const spot = ([dx, dz], y) => [x + dx * (1 - y / 48), y, z + dz * (1 - y / 48)];
    for (let i = 0; i < stakes.length; i++) {
      const p = stakes[i],
        q = stakes[(i + 1) % stakes.length];
      tube(out, 'metal', spot(p, 0.59), spot(p, 34.65), 0.17, rail, 4);
      const nodes = tier === 1 ? 2 : 6;
      for (let j = 0; j < nodes; j++) {
        tube(
          out,
          'metal',
          spot(p, 1.08 + (j * 32) / nodes),
          spot(q, 1.07 + ((j + 1) * 32) / nodes),
          0.073,
          rail,
          4,
        );
      }
    }
  }
  box(out, 'metal', [x - 3.64, 33.08, z - 0.83], [x + 3.64, 36.72, z + 0.83], rail);
  if (tier === 2)
    for (let i = -3; i <= 3; i++)
      for (let j = 0; j < 2; j++) {
        const xx = x + i * 0.95,
          y = 33.66 + j * 1.28,
          zz = z - Math.sign(z) * 0.86;
        box(out, 'roof', [xx - 0.33, y, zz - 0.08], [xx + 0.33, y + 0.71, zz + 0.08], white);
      }
}
function build(out, tier) {
  wicket(out, tier);
  bowl(out, tier);
  pavilion(out, tier);
  for (const x of [-69, 69]) for (const z of [-73, 73]) floodlight(out, x, z, tier);
}
export const buildSkyline = outward((out) => build(out, 0), { ground: ['ground'] });
export const buildDistrict = outward((out) => build(out, 1), { ground: ['ground'] });
export const buildMaster = outward((out) => build(out, 2), { ground: ['ground'] });
