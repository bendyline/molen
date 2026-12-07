import { readFileSync } from 'node:fs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  face,
  palette,
  floorSampler,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
const site = JSON.parse(readFileSync(new URL('../site-controls.json', import.meta.url), 'utf8'));
const ground = floorSampler(site.groundGrid);
export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_sandstone_raw', roughness: 0.98 },
  earth: { slot: 'roof', graph: 'gravel', roughness: 1 },
  floor: { slot: 'foundation', graph: 'stone_sandstone_raw', roughness: 0.99 },
  gate: { slot: 'trim', graph: 'metal_painted', roughness: 0.9 },
};
const C = palette({
  stone: 'b6aa93',
  pale: 'c8beaa',
  earth: 'b8ae92',
  floor: 'b7ad99',
  iron: '614c3a',
});
function tri(o, slot, a, b, c, color) {
  const u = b.map((n, i) => n - a[i]),
    v = c.map((n, i) => n - a[i]),
    n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  if (Math.hypot(...n) < 0.00001) return;
  face(o, slot, [a, b, c], [0, 1, 0], color);
}
function stone(o, center, size, y0, y1, key, tier) {
  const n = tier ? 8 : 4,
    rings = [0, 0.12, 0.84, 1].map((t, j) =>
      Array.from({ length: n }, (_, i) => {
        const a = ((i + 0.5) * Math.PI * 2) / n,
          shape = j === 0 || j === 3 ? 0.9 : 1,
          w = 0.035 * Math.sin(key * 2.1 + i * 3.4 + j);
        return [
          center[0] + (size[0] * 0.5 * Math.cos(a) * (shape + w)) / Math.cos(Math.PI / n),
          y0 + (y1 - y0) * t + (j === 3 ? 0.05 * Math.sin(key + i * 2) : 0),
          center[1] + (size[1] * 0.5 * Math.sin(a) * (shape - w)) / Math.cos(Math.PI / n),
        ];
      }),
    );
  for (let j = 1; j < rings.length; j++)
    for (let i = 0; i < n; i++) {
      const k = (i + 1) % n,
        normal = [
          (rings[j][i][0] + rings[j][k][0]) * 0.5 - center[0],
          0,
          (rings[j][i][2] + rings[j][k][2]) * 0.5 - center[1],
        ];
      face(
        o,
        'stone',
        [rings[j - 1][i], rings[j - 1][k], rings[j][k], rings[j][i]],
        normal,
        key % 3 ? C.stone : C.pale,
      );
    }
  face(o, 'stone', [...rings[0]].reverse(), [0, -1, 0], C.stone);
  face(o, 'stone', rings.at(-1), [0, 1, 0], C.stone);
}
function mound(o, tier) {
  const count = [6, 16, 24, 32][tier],
    rows = [
      -38.5,
      ...Array.from({ length: count }, (_, i) => -38.3 + (32.3 * i) / (count - 1)),
      -3,
      -0.6,
      0,
      2.5,
      5,
      7.5,
      10,
      11.5,
    ];
  const width = (z) => Math.sqrt(Math.max(0, 625 - (z + 13.5) * (z + 13.5)));
  const height = (x, z) => {
    const r = Math.hypot(x, z + 13.5) / 25,
      base = ground([x, z]) - 0.1,
      bulge = Math.min(
        5.55 * Math.pow(Math.max(0, 1 - r * r), 0.6),
        3.75 + Math.max(0, -z - 0.6) * 0.12,
      );
    const lip =
      z > -6
        ? 1 - Math.min(1, (z + 6) / 5.4) * (1 - Math.min(1, Math.max(0, (Math.abs(x) - 3.25) / 6)))
        : 1;
    return base + Math.max(0, bulge - base) * Math.min(1, (1 - r) * 5) * lip;
  };
  for (let j = 1; j < rows.length; j++) {
    const za = rows[j - 1],
      zb = rows[j];
    if (zb === za) continue;
    const branches =
      za >= -6
        ? [
            [-1, -1],
            [1, 1],
          ]
        : [[0, 0]];
    for (const [side] of branches) {
      const wa = width(za),
        wb = width(zb),
        inside = 3.25;
      const ends = (w) =>
        side < 0 ? [-w, -Math.min(inside, w)] : side > 0 ? [Math.min(inside, w), w] : [-w, w];
      const [la, ra] = ends(wa),
        [lb, rb] = ends(wb),
        div = [6, 16, 24, 32][tier];
      for (let i = 0; i < div; i++) {
        const u = i / div,
          v = (i + 1) / div,
          pa = [la + (ra - la) * u, za],
          pb = [la + (ra - la) * v, za],
          pc = [lb + (rb - lb) * v, zb],
          pd = [lb + (rb - lb) * u, zb],
          point = (p) => [p[0], height(...p), p[1]],
          a = point(pa),
          b = point(pb),
          c = point(pc),
          d = point(pd);
        tri(o, 'earth', a, b, c, C.earth);
        tri(o, 'earth', a, c, d, C.earth);
      }
    }
  }
}
function build(o, tier) {
  mound(o, tier);
  // The five lintel slabs and twelve orthostats on each side are separate solid stones.
  const count = tier ? 12 : 6;
  for (const side of [-1, 1])
    for (let i = 0; i < count; i++) {
      const z = -0.6 - (i * 24) / count,
        w = 1.65 + 1.13 * Math.sin(Math.min(1, -z / 23) * Math.PI * 0.5),
        height = 2.7 + 0.8 * Math.min(1, -z / 23);
      stone(
        o,
        [side * (w + 0.6), z],
        [1.3, (24 / count) * 0.96],
        -0.25,
        height + 0.1,
        i + (side + 1) * 17,
        tier,
      );
    }
  stone(o, [0, -25.6], [6.2, 1.2], -0.25, 3.6, 53, tier);
  for (let i = 0; i < 5; i++) {
    const z = -1.25 - i * 5.1,
      w = 5.6 + (1.4 * i) / 4,
      h = 2.7 + (0.8 * i) / 4;
    stone(o, [0, z], [w, 5.85], h, h + (i === 0 ? 1.0 : 0.9), 60 + i, tier);
  }
  for (let i = 0; i < 3; i++)
    stone(o, [0, -7.0 - i * 6.3], [0.8, 1.0], -0.18, 2.93 + i * 0.23, 75 + i, tier);
  // Unroofed low atrium uprights and the conspicuous left fallen fragment.
  stone(o, [-2.3, 1.6], [1.35, 2.5], -0.22, 1.15, 80, tier);
  stone(o, [2.58, 1.3], [1.45, 3.7], -0.23, 2.14, 81, tier);
  stone(o, [3.05, 3.0], [1.65, 1.25], -0.28, 1.4, 82, tier);
  stone(
    o,
    [-4.52, 2.7],
    [1.0, 3.3],
    ground([-4.52, 2.7]) - 0.13,
    ground([-4.52, 2.7]) + 0.45,
    83,
    tier,
  );
  // Shallow entrance floor joins the terminal stock path; no extended plaza is authored.
  for (const [za, zb] of [
    [-26, -20],
    [-20, -10],
    [-10, 0],
    [0, 2],
    [2, 4.4],
  ]) {
    const fy = (x, z) => (z <= 0 ? 0 : Math.min(0, ground([x, z]) + 0.2)),
      w = za < 0 ? 3.0 : 2.05;
    face(
      o,
      'floor',
      [
        [-w, fy(-w, za), za],
        [w, fy(w, za), za],
        [w, fy(w, zb), zb],
        [-w, fy(-w, zb), zb],
      ],
      [0, 1, 0],
      C.floor,
    );
  }
  if (tier) {
    // The open iron gate leaves stay against the sides; the central passage remains open.
    for (const side of [-1, 1]) {
      const x = side * 1.5;
      for (let i = 0; i < 6; i++)
        box(
          o,
          'gate',
          [x - 0.018, 0.06, -2.3 + i * 0.32],
          [x + 0.018, 2.57, -2.27 + i * 0.32],
          C.iron,
        );
      for (const y of [0.16, 1.02, 2.47])
        beam(o, 'gate', [x, y, -2.3], [x, y, -0.65], 0.035, 0.035, C.iron);
    }
  }
}
export const buildSkyline = (o) => build(o, 0);
export const buildDistrict = (o) => build(o, 1);
export const buildStreet = (o) => build(o, 2);
export const buildCloseup = (o) => build(o, 3);
export const buildMaster = buildCloseup;
