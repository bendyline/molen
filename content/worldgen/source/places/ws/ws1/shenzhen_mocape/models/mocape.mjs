/** MOCAPE's pale, faceted hall and rolled glass wing meet over the raised civic entry. */
import {
  beam,
  normalFor,
  sphere,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_granite', roughness: 0.82, metallic: 0 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.75, metallic: 0.17 },
  deck: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.92, metallic: 0 },
  mullion: { slot: 'trim', graph: 'metal_painted', roughness: 0.54, metallic: 0.14 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.22, metallic: 0.22 },
  atrium: {
    slot: 'window',
    localRef: 'palette:#edf6fb',
    roughness: 0.24,
    metallic: 0.12,
    alphaMode: 'BLEND',
    baseColorFactor: [1, 1, 1, 0.4],
    doubleSided: true,
  },
  cloud: { slot: 'trim', localRef: 'palette:#ecf4f5', roughness: 0.16, metallic: 0.82 },
};

const granite = ['a0a5a5', 'aeb1ad', 'babeae', 'b4b3ac'].map(rgb);
const silver = ['939da1', '9ea9ad', 'a7b1b1', 'adb6b6'].map(rgb);
const blued = ['466c7d', '567d8b', '5a7d88', '62838d'].map(rgb);
const edge = rgb('a5b2b3');
const charcoal = rgb('4f5a61');
const plinth = rgb('a7a7a0');

// North and south rims are separate. The low, curved west wing climbs toward the central canopy.
// The east hall breaks into straight chamfered faces under an angular roof edge.
const sections = [
  { x: -70, south: 35, north: -64, eaves: 16, rear: 21, start: 4 },
  { x: -62, south: 56, north: -70, eaves: 22, rear: 25, start: 3 },
  { x: -45, south: 65, north: -75, eaves: 29, rear: 32, start: 3 },
  { x: -25, south: 64, north: -76, eaves: 30, rear: 35, start: 5 },
  { x: -9, south: 55, north: -76, eaves: 38, rear: 37, start: 15 },
  { x: 7, south: 50, north: -76, eaves: 40, rear: 37, start: 23 },
  { x: 24, south: 57, north: -76, eaves: 39, rear: 36, start: 12 },
  { x: 47, south: 55, north: -72, eaves: 38, rear: 36, start: 7 },
  { x: 65, south: 48, north: -65, eaves: 35, rear: 32, start: 6 },
  { x: 70, south: 26, north: -59, eaves: 28, rear: 27, start: 5 },
];
const mix = (a, b, t) => a.map((value, i) => value + (b[i] - value) * t);
const tint = (colors, a, b) => colors[(a + b * 3) % colors.length];
function face(out, slot, a, b, c, d, color) {
  tri(out, slot, a, b, c, color);
  tri(out, slot, a, c, d, color);
}
function edgeLip(out, first, last, underFirst, underLast, color, trim = false) {
  face(out, 'roof', underFirst, underLast, last, first, color);
  if (trim) beam(out, 'mullion', first, last, 0.33, 0.22, edge);
}
function wall(out, corners, rows, columns, glazing, louvers) {
  const [a, b, c, d] = corners;
  const point = (u, v) => mix(mix(a, b, u), mix(d, c, u), v);
  const offset = normalFor(a, b, c);
  const raised = (p, n) => [
    p[0] + offset[0] * n,
    Math.max(p[1] + offset[1] * n, 0.12),
    p[2] + offset[2] * n,
  ];
  for (let i = 0; i < columns; i++) {
    for (let j = 0; j < rows; j++) {
      const u0 = i / columns;
      const u1 = (i + 1) / columns;
      const v0 = j / rows;
      const v1 = (j + 1) / rows;
      const cell = [point(u0, v0), point(u1, v0), point(u1, v1), point(u0, v1)];
      face(out, glazing ?? 'stone', ...cell, tint(glazing ? blued : granite, i, j));
      if (columns === 1) continue;
      if (glazing === 'glass') {
        beam(out, 'mullion', raised(cell[0], 0.13), raised(cell[1], 0.13), 0.12, 0.17, edge);
        if (j === 0)
          beam(out, 'mullion', raised(cell[0], 0.13), raised(point(u0, 1), 0.13), 0.11, 0.15, edge);
      } else if (louvers) {
        const slat = [
          point(u0, v0 + 0.18 / rows),
          point(u1, v0 + 0.18 / rows),
          point(u1, v0 + 0.36 / rows),
          point(u0, v0 + 0.36 / rows),
        ].map((p) => raised(p, 0.2));
        face(out, 'stone', ...slat, granite[0]);
      }
    }
  }
}
function raisedApproach(out, detail) {
  // Stepped main approach to the ten-metre public level. Its side wings leave the street readable.
  abox(out, 'deck', [-67, 0, -52], [67, 7.6, 22], plinth);
  abox(out, 'deck', [-66, 0, 22], [-20, 7.6, 53], plinth);
  abox(out, 'deck', [23, 0, 22], [64, 7.6, 47], plinth);
  // The basement and stair stringers reach the retained local depression. Keep the
  // upper civic deck at +10 m and bring the lower riser to the south approach grade.
  const toe = -2.8;
  const footing = -15.5;
  abox(out, 'deck', [-24, footing, 5], [24, 10, 44], plinth);
  abox(out, 'deck', [-17, footing, 44], [18, toe, 84], plinth);
  const count = detail === 'closeup' || detail === 'street' ? 48 : 8;
  for (let i = 0; i < count; i++) {
    const height = toe + ((i + 1) / count) * (10 - toe);
    const front = 84 - (i / count) * 40;
    abox(out, 'deck', [-17, toe, front - 40 / count], [18, height, front], plinth);
  }
  if (detail === 'closeup' || detail === 'street') {
    for (const x of [-16.5, 17.5]) {
      beam(out, 'mullion', [x, toe + 1.1, 83], [x, 11.1, 44], 0.15, 0.17, edge);
      for (let i = 0; i <= 10; i++) {
        const z = 83 - (i / 10) * 39;
        const y = toe + (i / 10) * (10 - toe) + 0.48;
        beam(out, 'mullion', [x, y, z], [x, y + 0.8, z], 0.12, 0.12, edge);
      }
    }
  }
}
function westFoyer(out) {
  // The mapped west public entrance lies in the recess off the pedestrian plaza.
  // Use an exterior threshold and framed glazing to mark the separate entry.
  abox(out, 'deck', [-74.42, -3.6, -21.4], [-70, -2.1, -11.5], plinth);
  abox(out, 'atrium', [-73.42, -2.1, -20.3], [-73.29, 2.5, -12.6], rgb('8c9e9d'));
  for (const z of [-21.4, -12.05]) {
    abox(out, 'mullion', [-74.42, -2.1, z], [-69.94, 3.25, z + 0.55], charcoal);
  }
  abox(out, 'roof', [-74.42, 2.75, -21.4], [-69.94, 3.25, -11.5], silver[0]);
  for (const z of [-20.3, -18.4, -16.45, -14.55, -12.6]) {
    abox(out, 'mullion', [-73.59, -2.1, z - 0.08], [-73.26, 2.75, z + 0.08], edge);
  }
}
function canopy(out, detail) {
  const fine = detail === 'closeup' || detail === 'street';
  const coarse = detail === 'skyline';
  for (let i = 0; i < sections.length - 1; i++) {
    const a = sections[i];
    const b = sections[i + 1];
    const material = i < 4 ? 'glass' : i < 6 ? 'atrium' : undefined;
    const frontA = [a.x, a.eaves, a.south];
    const frontB = [b.x, b.eaves, b.south];
    const lowA = [a.x, a.start, a.south - 4];
    const lowB = [b.x, b.start, b.south - 4];
    const backA = [a.x, a.rear, a.north];
    const backB = [b.x, b.rear, b.north];
    const midA = [a.x, Math.min(40, a.eaves + 1), (a.south + a.north) * 0.44];
    const midB = [b.x, Math.min(40, b.eaves + 1), (b.south + b.north) * 0.44];
    face(out, 'roof', frontA, frontB, midB, midA, tint(silver, i, 0));
    face(out, 'roof', midA, midB, backB, backA, tint(silver, i, 1));
    wall(out, [lowA, lowB, frontB, frontA], fine ? 6 : 1, fine ? 5 : 1, material, fine);
    if (material !== 'atrium') {
      face(out, 'deck', [lowA[0], 0, lowA[2]], [lowB[0], 0, lowB[2]], lowB, lowA, plinth);
    }
    wall(
      out,
      [[b.x, 0, b.north], [a.x, 0, a.north], backA, backB],
      fine ? 6 : 1,
      fine ? 4 : 1,
      i < 3 ? 'glass' : undefined,
      fine,
    );
    edgeLip(
      out,
      frontA,
      frontB,
      frontA.map((n, k) => (k === 1 ? n - 1.4 : n)),
      frontB.map((n, k) => (k === 1 ? n - 1.4 : n)),
      silver[0],
      fine,
    );
    // Visible roof structure wraps the elevated arch with a dark recessed underside.
    if (material === 'atrium') {
      const innerA = [a.x, a.start + 1.8, a.south - 20];
      const innerB = [b.x, b.start + 1.8, b.south - 20];
      face(out, 'roof', lowA, innerA, innerB, lowB, charcoal);
    }
    if (fine && i > 1 && i < 7) {
      const next = mix(midA, midB, 0.23);
      beam(out, 'mullion', next, mix(backA, backB, 0.23), 0.19, 0.13, edge);
    }
  }
  for (const [index, swap, slot] of [
    [0, false, 'glass'],
    [sections.length - 1, true, undefined],
  ]) {
    const { x, south, north, eaves, rear } = sections[index];
    const corners = [
      [x, 0, north],
      [x, 0, south - 4],
      [x, eaves, south],
      [x, rear, north],
    ];
    if (swap) corners.reverse();
    wall(out, corners, fine ? 6 : 1, fine ? 9 : 1, slot, fine);
  }
  if (!coarse) {
    // Interior volume is restricted to the mirrored cloud and bridges visible from the approach.
    abox(out, 'stone', [-54, 8, -39], [-17, 29, 18], granite[0]);
    abox(out, 'stone', [24, 8, -46], [59, 31, 23], granite[2]);
    abox(out, 'deck', [-23, 14, 0], [31, 14.8, 9], plinth);
    for (const [center, radii] of [
      [
        [4, 20, 10],
        [12, 9.5, 8],
      ],
      [
        [-5, 23, 9],
        [9, 6, 7],
      ],
      [
        [11, 18, 11],
        [8, 6, 7],
      ],
    ])
      sphere(out, 'cloud', center, radii, rgb('c6d0d1'), fine ? 16 : 9, fine ? 9 : 6);
  }
}

function build(out, detail) {
  raisedApproach(out, detail);
  westFoyer(out);
  canopy(out, detail);
}
export const buildSkyline = (out) => build(out, 'skyline');
export const buildDistrict = (out) => build(out, 'district');
export const buildStreet = (out) => build(out, 'street');
export const buildCloseup = (out) => build(out, 'closeup');
