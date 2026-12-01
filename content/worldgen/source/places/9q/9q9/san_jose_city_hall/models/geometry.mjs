/** The glass civic rotunda and its distinct office and legislative wings. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import {
  beamPath,
  chamferedRectangle,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.91, metallic: 0 },
  limestone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.79, metallic: 0 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.62, metallic: 0.16 },
  roof: { slot: 'roof', graph: 'metal_stainless_beadblasted', roughness: 0.53, metallic: 0.28 },
  glass: {
    slot: 'window',
    localRef: 'palette:#74909b',
    name: 'Curtain wall',
    roughness: 0.31,
    metallic: 0.21,
  },
  dome: {
    slot: 'window',
    localRef: 'palette:#a2bdc7',
    name: 'Rotunda clear glazing',
    roughness: 0.27,
    metallic: 0.16,
    alphaMode: 'BLEND',
    baseColorFactor: [1, 1, 1, 0.73],
  },
  doors: {
    slot: 'door',
    localRef: 'palette:#424f51',
    name: 'Entrance vestibules',
    roughness: 0.58,
    metallic: 0.13,
  },
};
const concrete = [0.58, 0.58, 0.52],
  white = [0.78, 0.77, 0.7],
  edge = [0.66, 0.68, 0.65],
  dark = [0.27, 0.34, 0.35];
const glazing = [
  [0.31, 0.41, 0.45],
  [0.36, 0.47, 0.51],
  [0.43, 0.51, 0.52],
  [0.34, 0.45, 0.48],
  [0.39, 0.51, 0.55],
];
const pale = [
  [0.5, 0.65, 0.68],
  [0.55, 0.67, 0.7],
  [0.46, 0.61, 0.64],
  [0.55, 0.7, 0.73],
];
function face(out, s, p, color) {
  quad(out, s, p, normalFor(...p.slice(0, 3)), color);
}
function office(out, tier) {
  const cx = -65.6,
    cz = -11.2;
  box(out, 'base', [cx - 36, 0, cz - 17], [cx + 36, 1.1, cz + 18], concrete);
  box(out, 'glass', [cx - 31, 1.1, cz - 11.2], [cx + 30, 81.6, cz + 10.8], glazing[1]);
  for (const x of [cx - 31, cx + 28.1])
    box(out, 'limestone', [x - 1, 0, cz - 12], [x + 2.05, 86.868, cz + 11.8], white);
  box(out, 'roof', [cx - 31.8, 80.65, cz - 11.6], [cx + 30.6, 82.9, cz + 11.7], edge);
  box(out, 'limestone', [cx - 26, 82.85, cz - 8.8], [cx + 11, 84.35, cz + 8.2], white);
  const floors = tier === 0 ? 9 : 18;
  for (let f = 0; f < floors; f++) {
    const y = 3.6 + (f * 77.1) / floors;
    for (const t of [-1, 1]) {
      const z = cz + t * 11.3;
      box(
        out,
        'trim',
        [cx - 30, y, z - 0.14],
        [cx + 28.1, y + (tier === 0 ? 0.52 : 0.31), z + 0.15],
        edge,
      );
      if (tier !== 2) continue;
      for (let bay = 0; bay < 18; bay++) {
        const a = cx - 29.2 + 3.17 * bay;
        const q = [
          [a, y + 0.34, z],
          [a + 3.04, y + 0.34, z],
          [a + 3.04, y + 4.05, z],
          [a, y + 4.05, z],
        ];
        face(out, 'glass', t === 1 ? q : q.reverse(), glazing[(bay * 7 + f * 3) % glazing.length]);
      }
    }
  }
  for (const t of [-1, 1]) {
    const z = cz + t * 11.39,
      n = tier === 2 ? 19 : tier === 1 ? 10 : 4;
    for (let i = 0; i < n; i++) {
      const x = cx - 29.25 + (57.05 * i) / (n - 1);
      box(out, 'trim', [x, 3.5, z - 0.24], [x + 0.16, 80.48, z + 0.2], edge);
    }
  }
  box(out, 'limestone', [cx - 33.1, 0, cz + 10], [cx + 33.2, 4.14, cz + 16.7], white);
  box(out, 'doors', [cx - 10, 0.05, cz + 16.7], [cx + 16, 3.6, cz + 17.07], dark);
  for (const z of [-10.4, -3.5, 3.6, 10.8])
    box(out, 'trim', [cx + 31.4, 2.8, cz + z - 0.28], [cx + 31.9, 80.1, cz + z + 0.28], white);
  for (let i = 0; i < (tier === 0 ? 10 : tier === 1 ? 12 : 36); i++) {
    const y = 7 + i * (tier === 0 ? 7.36 : tier === 1 ? 6.2 : 2.04);
    const shade = [
      [cx + 31.0, y, cz - 10.8],
      [cx + 34.9, y, cz - 7.2],
      [cx + 35.8, y, cz],
      [cx + 34.6, y, cz + 8.3],
      [cx + 31, y, cz + 11],
    ];
    beamPath(out, 'trim', shade, tier === 0 ? 0.72 : 0.44, 0.34, white);
  }
}
function rotunda(out, tier) {
  const n = tier === 2 ? 48 : tier === 1 ? 20 : 16,
    r = 13.716,
    spring = 22.45;
  const plan = (y, radius = r) => radialRing(y, radius, radius, n);
  loft(out, 'base', [plan(0, r + 0.72), plan(0.56, r + 0.72)], concrete);
  const rings = [0.54, 5.0, 10.0, 15.7, spring].map((y) => plan(y));
  for (let j = 1; j < rings.length; j++)
    for (let i = 0; i < n; i++) {
      const k = (i + 1) % n;
      face(
        out,
        'dome',
        [rings[j - 1][i], rings[j - 1][k], rings[j][k], rings[j][i]],
        pale[(i * 3 + j) % pale.length],
      );
    }
  const angles =
    tier === 0 ? [0, 0.37, 0.71, 1.04, 1.33] : [0, 0.22, 0.43, 0.65, 0.86, 1.06, 1.23, 1.38];
  const cap = angles.map((t) => plan(spring + 11.078 * Math.sin(t), r * Math.cos(t)));
  cap.push(plan(33.528, 0.44));
  loft(out, 'dome', cap, pale[1], { cap: false });
  loft(out, 'roof', [plan(33.38, 0.6), plan(33.528, 0.48)], edge);
  for (const j of tier === 2 ? [0, 1, 2, 4] : [0, 4])
    beamPath(
      out,
      'trim',
      plan(rings[j][0][1], r + 0.115),
      tier === 0 ? 0.27 : 0.15,
      0.22,
      white,
      true,
    );
  const ribCount = tier === 0 ? 8 : tier === 1 ? 9 : 24;
  for (let i = 0; i < ribCount; i++) {
    const a = (i * 2 * Math.PI) / ribCount;
    const point = (radius, y) => [radius * Math.cos(a), y, radius * Math.sin(a)];
    const points = [
      point(r + 0.16, 0.52),
      ...angles.map((t) => point(r * Math.cos(t) + 0.14, spring + 11.078 * Math.sin(t))),
      point(0.52, 33.47),
    ];
    beamPath(out, 'trim', points, tier === 0 ? 0.34 : 0.19, 0.21, white);
  }
  box(out, 'limestone', [-7, 0, 8], [7, 4.13, 18.2], white);
  box(out, 'doors', [-5.8, 0.06, 18.1], [5.8, 3.56, 18.39], dark);
  if (tier !== 2) return;
  for (const j of [2, 4, 6]) {
    const [x, y] = cap[j][0];
    beamPath(out, 'trim', plan(y, x + 0.12), 0.14, 0.14, white, true);
  }
  for (const x of [-5.8, -3.48, -1.16, 1.16, 3.48, 5.8])
    box(out, 'trim', [x - 0.09, 0.06, 18.35], [x + 0.09, 3.56, 18.55], white);
}
function council(out, tier) {
  const cx = 59.7,
    cz = -11.3;
  box(out, 'base', [cx - 27, 0, cz - 16.5], [cx + 26, 0.9, cz + 19.5], concrete);
  loft(
    out,
    'limestone',
    [chamferedRectangle(cx, 0.8, cz, 48, 31, 3), chamferedRectangle(cx, 16.0, cz, 48, 31, 3)],
    white,
  );
  box(out, 'roof', [cx - 21, 16, cz - 13], [cx + 20, 16.65, cz + 13], edge);
  box(out, 'glass', [cx - 23, 1.0, cz + 15.43], [cx + 22.4, 13.6, cz + 15.83], glazing[2]);
  for (const y of [4.45, 9.38, 13.45])
    box(out, 'trim', [cx - 24, y, cz + 15.6], [cx + 24, y + 0.58, cz + 16.3], white);
  for (let i = 0; i < (tier === 2 ? 13 : 5); i++) {
    const x = cx - 23 + i * (tier === 2 ? 3.73 : 10.65);
    box(out, 'trim', [x, 0.92, cz + 15.68], [x + 0.33, 14.02, cz + 16.0], edge);
  }
  box(out, 'limestone', [cx - 25, 0.78, cz - 13], [cx - 18, 13.72, cz + 15.9], white);
  box(out, 'glass', [cx - 25.06, 3, cz - 6.5], [cx - 24.89, 12.36, cz + 13.9], glazing[0]);
  box(out, 'limestone', [cx - 7, 0.9, cz - 10.7], [cx + 16, 18.13, cz + 3.6], white);
  box(out, 'roof', [cx - 7.15, 18.04, cz - 10.85], [cx + 16.15, 18.5, cz + 3.76], edge);
}
function plaza(out, tier) {
  box(out, 'base', [-43, 0, -30], [51, 0.36, 43], concrete);
  const arc = Array.from({ length: tier === 2 ? 25 : 11 }, (_, i) => {
    const t = (i / (tier === 2 ? 24 : 10)) * 1.76 + 0.55;
    return [49 * Math.cos(t) + 1, 2.52, 32 * Math.sin(t) - 15];
  });
  beamPath(out, 'limestone', arc, 4.9, 0.87, white);
  for (const side of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      const z = 20.2 + i * 2.0;
      const x = side * 25;
      box(out, 'base', [x - 8, 0, z], [x + 8, 1.02 - i * 0.16, z + 2.05], concrete);
    }
  }
}
function assembly(out, tier) {
  office(out, tier);
  plaza(out, tier);
  rotunda(out, tier);
  council(out, tier);
}
export const buildModel = (out) => assembly(out, 2);
export const buildDistrict = (out) => assembly(out, 1);
export function buildSkyline(out) {
  box(out, 'base', [-102, 0, -31], [85, 0.3, 37], concrete);
  box(out, 'glass', [-97, 0.3, -22.2], [-35.7, 81.98, -0.12], glazing[1]);
  for (const x of [-97, -37.5])
    box(out, 'limestone', [x - 1.1, 0, -23], [x + 1.3, 86.868, 0.8], white);
  for (let j = 1; j < 9; j++) {
    const y = j * 9.2;
    box(out, 'trim', [-96, y, -0.1], [-35.7, y + 0.51, 0.36], white);
    box(out, 'trim', [-35.6, y, -21.9], [-30.7, y + 0.61, 0.84], white);
  }
  box(out, 'limestone', [35.7, 0, -26.8], [83.7, 16.0, 4.2], white);
  box(out, 'glass', [36.8, 2.0, 4.2], [82.6, 13.5, 4.44], glazing[2]);
  loft(
    out,
    'dome',
    [
      [0.3, 13.72],
      [22.45, 13.72],
      [27.7, 12.18],
      [31.45, 8.04],
      [33.528, 0.44],
    ].map(([y, r]) => radialRing(y, r, r, 16)),
    pale[1],
  );
  beamPath(out, 'trim', radialRing(22.45, 13.86, 13.86, 16), 0.24, 0.23, white, true);
  for (const i of [0, 1, 2, 3]) {
    const a = i * Math.PI * 0.5;
    const rib = [
      [0.29, 13.88],
      [22.45, 13.88],
      [27.7, 12.37],
      [31.45, 8.24],
      [33.51, 0.52],
    ];
    beamPath(
      out,
      'trim',
      rib.map(([y, r]) => [r * Math.cos(a), y, r * Math.sin(a)]),
      0.22,
      0.22,
      white,
    );
  }
}
