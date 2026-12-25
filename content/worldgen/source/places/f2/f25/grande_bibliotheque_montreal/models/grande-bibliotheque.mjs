/** Grande Bibliothèque: a long wedge of mint glass slats with violet window bands and a corner porch. */
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  abox,
  extrude,
  fbox,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  base: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.83, metallic: 0 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.86, metallic: 0 },
  frame: { graph: 'metal_painted', slot: 'trim', roughness: 0.54, metallic: 0.2 },
  slats: {
    localRef: 'palette:#ffffff',
    name: 'mint glass slats',
    slot: 'wall',
    roughness: 0.42,
    metallic: 0.04,
  },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'clear window bands',
    slot: 'window',
    roughness: 0.23,
    metallic: 0.08,
  },
};
const mint = rgb('96c9b9');
const mintDark = rgb('78ad9e');
const mullion = rgb('3c5f58');
const violet = rgb('474b63');
const shop = rgb('38474c');
const porch = rgb('3b4a48');
const white = rgb('e3e7e4');
const sign = rgb('b9dcda');
const concrete = rgb('a5a7a1');
const membrane = rgb('8d938f');

// OpenStreetMap way 23028929 in the site frame: +Z faces rue Berri, -X boulevard De Maisonneuve.
const plan = {
  porch: [-56.3, 20.5],
  bend: [7, 24.5],
  bulge: [43.3, 24.5],
  north: [79, 20.1],
  northRear: [79, -11.5],
  rearNorth: [74.5, -24.6],
  rearSouth: [-78.8, -24.6],
  wing: [-79.1, -15],
  recess: [-56.2, -11.2],
};
const outline = Object.values(plan);
const top = 20;
const foundation = -3;
const soffit = 10.2;
const porchFront = 7;
const porchSide = 9;

const at = (F, u) => {
  const [x, , z] = F.P(u, 0);
  return [x, z];
};
const berri = wallFace(plan.porch, plan.bend);
const recessWall = wallFace(plan.recess, plan.porch);
const porchBack = [
  at(recessWall, recessWall.length - porchSide),
  [
    at(recessWall, recessWall.length - porchSide)[0] + porchFront,
    at(recessWall, recessWall.length - porchSide)[1],
  ],
  at(berri, porchFront),
];

/**
 * One side: slat lines, mullions and its window bands [u0, u1, y0, y1, color]. The cladding stops at
 * the soffit over `open`, the stretch [u0, u1] where the porch is.
 */
function side(out, F, windows, { lines, bay }, open = [0, 0]) {
  const strip = (slot, u0, u1, y0, y1, d, color) => {
    if (u1 - u0 < 0.05) return;
    quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);
  };
  for (const [u0, u1, y0, y1, color] of windows) strip('glass', u0, u1, y0, y1, 0.09, color);
  for (let i = 1; i <= lines; i++) {
    const y = (top * i) / (lines + 1);
    const spans =
      y > soffit
        ? [[0, F.length]]
        : [
            [0, open[0]],
            [open[1], F.length],
          ];
    for (const [u0, u1] of spans) strip('slats', u0, u1, y - 0.16, y + 0.16, 0.04, mintDark);
  }
  if (!bay) return;
  const count = Math.max(2, Math.round(F.length / bay));
  for (let k = 0; k <= count; k++) {
    const u = (F.length * k) / count;
    const overPorch = open[1] > open[0] && u > open[0] - 0.05 && u < open[1] - 0.05;
    fbox(out, 'frame', F, u - 0.09, u + 0.09, overPorch ? soffit : 0, top, -0.05, 0.22, mullion);
  }
}

function build(target, options) {
  const out = withFootprintCaps(target);
  const { detail } = options;
  // Below the porch soffit the corner is open; above it the glass runs to the corner.
  const lower = [
    ...porchBack,
    plan.bend,
    plan.bulge,
    plan.north,
    plan.northRear,
    plan.rearNorth,
    plan.rearSouth,
    plan.wing,
    plan.recess,
  ];
  extrude(out, 'base', lower, foundation, 0.35, concrete, { top: false });
  extrude(out, 'slats', lower, 0.35, soffit, mint, { top: false });
  extrude(out, 'slats', outline, soffit, top, mint, { bottom: true, topSlot: 'roof', topColor: membrane });

  side(
    out,
    berri,
    [
      [1.2, berri.length - 1, 12.2, 14, violet],
      [porchFront + 0.4, 31, 0.5, 8.2, violet],
      [31.6, berri.length, 0.5, 3.8, shop],
    ],
    options,
    [0, porchFront],
  );
  const middle = wallFace(plan.bend, plan.bulge);
  side(out, middle, [
    [0, middle.length, 0.5, 3.8, shop],
    [1, middle.length, 17, 18.7, violet],
  ], options);
  const far = wallFace(plan.bulge, plan.north);
  side(out, far, [
    [0, 19, 0.5, 3.8, shop],
    [0, 21, 17, 18.7, violet],
    [24, 31, 0.5, 9.5, shop],
  ], options);
  const end = wallFace(plan.north, plan.northRear);
  side(out, end, [
    [2, end.length - 2, 0.5, 4.2, shop],
    [6, 24, 9.4, 11.2, violet],
  ], options);
  const corner = wallFace(plan.northRear, plan.rearNorth);
  side(out, corner, [], options);

  const rear = wallFace(plan.rearNorth, plan.rearSouth);
  side(out, rear, [
    [2, rear.length - 3, 0.4, 3.7, shop],
    [6, rear.length - 14, 5.3, 6.5, violet],
    [46, 118, 17.4, 18.6, violet],
  ], options);
  // The booksellers' canopy along avenue Savoie and the white parapet over the top windows.
  fbox(out, 'frame', rear, 6, rear.length - 10, 4.05, 4.4, -0.1, 2.1, white, { bottom: true });
  fbox(out, 'frame', rear, 45, 119, 18.75, 20.9, -0.6, 0.35, white, { bottom: true });

  side(out, wallFace(plan.rearSouth, plan.wing), [], options);
  const wing = wallFace(plan.wing, plan.recess);
  side(out, wing, [
    [6.5, wing.length - 0.4, 15.5, 16.8, violet],
    [0.6, wing.length - 0.4, 7.7, 9, violet],
    [0.6, 11.5, 0.4, 3.3, shop],
  ], options);
  side(out, recessWall, [[11.5, 19, 9.2, 11, shop]], options, [
    recessWall.length - porchSide,
    recessWall.length,
  ]);

  // Dark walls inside the porch, its round column and the sign band.
  const inner = wallFace(porchBack[0], porchBack[1]);
  const back = wallFace(porchBack[1], porchBack[2]);
  for (const F of [inner, back])
    quad4(out, 'glass', F.P(0, 0.35, 0.06), F.P(F.length, 0.35, 0.06), F.P(F.length, soffit, 0.06), F.P(0, soffit, 0.06), porch);
  const [cx, cz] = [plan.porch[0] + 0.9, plan.porch[1] - 0.9];
  abox(out, 'base', [cx - 0.45, foundation, cz - 0.45], [cx + 0.45, soffit, cz + 0.45], white, { bottom: false });
  fbox(out, 'frame', recessWall, recessWall.length - porchSide, recessWall.length + 0.1, soffit, 12.1, -0.1, 0.28, sign, { bottom: true });
  // Paving under the porch joins the pavement.
  abox(out, 'base', [porchBack[0][0], foundation, porchBack[0][1]], [porchBack[1][0], 0.2, plan.porch[1]], concrete, { bottom: false });

  abox(out, 'roof', [-41, top, -14], [-17, 22.4, 3], membrane, { bottom: false });
  abox(out, 'frame', [4, top, -10], [38, 22, 6], white, { bottom: false });
  if (detail) abox(out, 'roof', [48, top, -8], [60, 21.7, 4], membrane, { bottom: false });
}
export const buildMaster = (out) => build(out, { lines: 17, bay: 4.4, detail: true });
export const buildDistrict = (out) => build(out, { lines: 17, bay: 8.8, detail: true });
export const buildSkyline = (out) => build(out, { lines: 5, bay: 0, detail: false });
