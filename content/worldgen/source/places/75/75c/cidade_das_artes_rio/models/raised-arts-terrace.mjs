import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  B,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_boardformed', roughness: 0.95, metallic: 0 },
  frame: { slot: 'trim', graph: 'concrete_plain', roughness: 0.92, metallic: 0 },
  slab: { slot: 'foundation', graph: 'concrete_panel', roughness: 0.95, metallic: 0 },
  grayRoof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.93, metallic: 0 },
  water: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.32, metallic: 0.08 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.36, metallic: 0.1 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.82, metallic: 0.21 },
};
const tint = {
  stone: rgb('bbb8ab'),
  white: rgb('d0ccc2'),
  curves: rgb('aca99e'),
  deck: rgb('b4ad9e'),
  roof: rgb('b4b7b1'),
  glass: rgb('586967'),
  metal: rgb('686f69'),
  pool: rgb('527477'),
};
function face(out, s, p, color, hint) {
  let n = normalFor(...p);
  if (hint && n.reduce((a, b, i) => a + b * hint[i], 0) < 0) {
    p = [...p].reverse();
    n = normalFor(...p);
  }
  const uv = p.map(([x, y, z]) => [x + z, y]);
  if (p.length === 3) out.addTriangle(s, 'palette:#ffffff', p, n, uv, color);
  else out.addQuad(s, 'palette:#ffffff', p, n, uv, color);
}
function loft(out, s, sections, color) {
  for (let j = 1; j < sections.length; j++)
    for (let i = 0; i < sections[j].length; i++) {
      const next = (i + 1) % sections[j].length;
      face(
        out,
        s,
        [sections[j - 1][i], sections[j][i], sections[j][next], sections[j - 1][next]],
        color,
      );
    }
  for (const [ring, up] of [
    [sections[0], -1],
    [sections.at(-1), 1],
  ])
    for (let i = 2; i < ring.length; i++)
      face(out, s, [ring[0], ring[i - 1], ring[i]], color, [0, up, 0]);
}
function slab(out, s, ring, low, high, color) {
  loft(out, s, [ring.map(([x, z]) => [x, low, z]), ring.map(([x, z]) => [x, high, z])], color);
}
const deck = [
  [-77, -36],
  [63, -38],
  [78, -24],
  [76, 39],
  [-65, 39],
  [-76, 23],
];
const roof = [
  [-77, -35],
  [63, -36],
  [74, -22],
  [74, 11],
  [70, 36],
  [-65, 36],
  [-77, 15],
];
function hall(out, x, z, w, d, y0, y1, shift, detail) {
  const v = detail === 2 ? 22 : detail === 1 ? 12 : 8;
  const shape = [
    [y0, 0.87, 0],
    [y0 + (y1 - y0) * 0.57, 1.03, shift * 0.45],
    [y1, 1.0, shift],
  ];
  loft(
    out,
    'concrete',
    shape.map(([y, q, move]) =>
      Array.from({ length: v }, (_, i) => {
        const theta = (i * Math.PI * 2) / v;
        return [
          x + move + Math.cos(theta) * w * q,
          y,
          z + Math.sin(theta) * d * (0.92 + 0.08 * Math.cos(theta)),
        ];
      }),
    ),
    tint.curves,
  );
}
function stairs(out, cx, z0, roofHeight, detail) {
  const n = [8, 17, 38][detail],
    step = roofHeight / n,
    depth = 32 / n;
  for (let i = 0; i < n; i++) {
    const fraction = i / n;
    B(
      out,
      'slab',
      cx - fraction * 8,
      0,
      z0 - i * depth,
      9.6 + fraction * 7,
      step * (i + 1),
      depth + 0.02,
      tint.deck,
    );
  }
}
function build(out, detail) {
  slab(out, 'slab', deck, 8.55, 10, tint.deck);
  slab(out, 'grayRoof', roof, 37.2, 40, tint.roof);
  slab(out, 'frame', roof, 36.55, 37.2, tint.white);
  hall(out, 18, -7, 28, 23, 10.03, 35.2, 4.4, detail);
  hall(out, -36, 4, 20, 20, 10.03, 32.8, -6.4, detail);
  hall(out, 57, 9, 10, 23, 10.1, 30.7, 2.0, detail);
  B(out, 'glass', -55, 10, -24, 20, 15.7, 13, tint.glass);
  B(out, 'glass', 50, 10, -23, 32, 19, 11, tint.glass);
  B(out, 'glass', -53, 0, -13, 21, 7.9, 17, tint.glass);
  const supports = [
    [-67, 20, -58, 10],
    [-57, -23, -61, -15],
    [-29, 27, -37, 22],
    [-8, -26, -15, -20],
    [19, 29, 20, 19],
    [63, 23, 58, 12],
    [65, -21, 52, -18],
  ];
  for (const [x, z, x1, z1] of supports)
    beam(out, 'frame', [x, 0, z], [x1, 8.81, z1], 3.1, 4.1, tint.stone);
  const upper = [
    [-70, 30, -60, 25],
    [-54, -28, -64, -25],
    [-35, 23, -42, 21],
    [-3, -23, -9, -21],
    [36, 25, 43, 23],
    [67, 22, 58, 13],
    [60, -31, 55, -20],
  ];
  for (const [x, z, x1, z1] of upper)
    beam(out, 'frame', [x1, 10.01, z1], [x, 36.86, z], 3.8, 4.4, tint.white);
  stairs(out, -10, 64, 10, detail);
  if (detail) {
    B(out, 'slab', -38, 0, 47, 29, 0.28, 12, tint.deck);
    B(out, 'water', -38, 0.28, 47, 27.8, 0.061, 10.8, tint.pool);
    B(out, 'slab', 41, 0, 45, 42, 0.28, 12.1, tint.deck);
    B(out, 'water', 41, 0.29, 45, 41.0, 0.061, 11, tint.pool);
    for (let i = 0; i < (detail === 2 ? 13 : 7); i++) {
      const x = -68 + i * (detail === 2 ? 2.16 : 4.32);
      B(out, 'metal', x, 10.1, -19, 0.13, 15, 0.13, tint.metal);
    }
    for (const z of [-33, -21, 29]) B(out, 'frame', -7, 40, z, 95, 0.18, 0.73, tint.white);
  }
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
