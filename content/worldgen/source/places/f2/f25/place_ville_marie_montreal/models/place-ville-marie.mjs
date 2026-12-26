/** 1 Place Ville Marie: pale cruciform office tower over four stone pavilions, from its mapped plan. */
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  abox,
  extrude,
  fbox,
  outwardRing,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  skin: { graph: 'metal_painted', slot: 'wall', roughness: 0.55, metallic: 0.12 },
  frame: { graph: 'metal_painted', slot: 'trim', roughness: 0.51, metallic: 0.15 },
  plinth: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.87, metallic: 0 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.81, metallic: 0 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'dark ribbon glazing',
    slot: 'window',
    roughness: 0.26,
    metallic: 0.09,
  },
};
const aluminium = rgb('cfd1ce');
const fin = rgb('e2e3df');
const crown = rgb('b9bab4');
const pane = rgb('2c363c');
const lobby = rgb('4a5c62');
const stone = rgb('ad9a84');
const coping = rgb('bfae99');
const deck = rgb('6d6d69');
const steel = rgb('8b8f8e');

// OpenStreetMap, metres from the center of the cross: tower way 19898461, building way 108457145.
const span = 43.3;
const arm = 12.55;
const pavilionOuter = 45.1;
const pavilionInner = 10.2;
// OpenStreetMap heights: the cross ends at 174 m, the building at 188.1 m.
const roofline = 174;
const summit = 188.1;
const foundation = -7;
const soffit = 11.6;
const firstRow = 17.2;
const crownStart = 161.2;
const rows = 40;
const cornerPier = 2.2;

const cross = outwardRing([
  [-arm, -span],
  [arm, -span],
  [arm, -arm],
  [span, -arm],
  [span, arm],
  [arm, arm],
  [arm, span],
  [-arm, span],
  [-arm, arm],
  [-span, arm],
  [-span, -arm],
  [-arm, -arm],
]);
const sides = cross.map((a, i) => wallFace(a, cross[(i + 1) % cross.length]));
// A side that starts or ends in an inner corner keeps a blank pier there.
const isInner = ([x, z]) => Math.abs(x) === arm && Math.abs(z) === arm;

function shaft(out, { bands, bays }) {
  extrude(out, 'skin', cross, soffit, roofline, aluminium, { bottom: true, topSlot: 'roof', topColor: deck });
  const step = (crownStart - firstRow) / bands;
  for (const [i, F] of sides.entries()) {
    const start = isInner(cross[i]) ? cornerPier : 0.35;
    const end = F.length - (isInner(cross[(i + 1) % cross.length]) ? cornerPier : 0.35);
    const face = (y0, y1, d, slot, color) =>
      quad4(out, slot, F.P(start, y0, d), F.P(end, y0, d), F.P(end, y1, d), F.P(start, y1, d), color);
    for (let row = 0; row < bands; row++) {
      const y = firstRow + step * row;
      face(y + step * 0.42, y + step * 0.98, 0.05, 'glass', pane);
    }
    // The blank ribbed crown over the top windows.
    face(crownStart + 0.6, roofline - 0.5, 0.05, 'skin', crown);
    if (!bays) continue;
    const count = Math.round((end - start) / bays);
    for (let k = 0; k <= count; k++) {
      const u = start + ((end - start) * k) / count;
      fbox(out, 'frame', F, u - 0.09, u + 0.09, soffit + 0.1, roofline + 0.25, -0.05, 0.32, fin);
    }
  }
}

function base(out, detail) {
  // The glazed ground floor stands back under the arms, between the pavilions.
  extrude(
    out,
    'glass',
    cross.map(([x, z]) => [x * (Math.abs(x) === span ? 0.955 : 0.9), z * (Math.abs(z) === span ? 0.955 : 0.9)]),
    foundation,
    soffit + 0.1,
    lobby,
    { top: false },
  );
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const [x0, x1] = [sx * pavilionInner, sx * pavilionOuter].sort((a, b) => a - b);
      const [z0, z1] = [sz * pavilionInner, sz * pavilionOuter].sort((a, b) => a - b);
      const ring = [
        [x0, z0],
        [x0, z1],
        [x1, z1],
        [x1, z0],
      ];
      extrude(out, 'plinth', ring, foundation, 10.6, stone, { topSlot: 'roof', topColor: deck });
      if (!detail) continue;
      const walls = outwardRing(ring);
      for (const [i, a] of walls.entries()) {
        const F = wallFace(a, walls[(i + 1) % 4]);
        fbox(out, 'plinth', F, 0, F.length, 10.1, 11.2, -0.5, 0.18, coping);
        // Only the walls on the outside have the deep joints between the stone panels.
        if (Math.abs(F.P(F.length / 2, 0)[0]) < 40 && Math.abs(F.P(F.length / 2, 0)[2]) < 40) continue;
        fbox(out, 'glass', F, 2.2, F.length - 2.2, 0.3, 2.9, -0.2, 0.05, lobby);
        for (let k = 1; k < 5; k++) {
          const u = (F.length * k) / 5;
          fbox(out, 'plinth', F, u - 0.16, u + 0.16, 2.9, 10.1, -0.2, 0.09, coping);
        }
      }
    }
  }
}

// Stone drum with two bands of glass, the roof terrace screens and the aerial.
function penthouse(out, detail) {
  const half = 14.6;
  abox(out, 'plinth', [-half, roofline, -half], [half, 179.4, half], stone, { bottom: false });
  abox(out, 'glass', [-half, 179.4, -half], [half, 182, half], pane, { bottom: false });
  abox(out, 'skin', [-half - 0.25, 182, -half - 0.25], [half + 0.25, 182.8, half + 0.25], aluminium);
  abox(out, 'glass', [-half, 182.8, -half], [half, 187, half], lobby, { bottom: false });
  abox(out, 'skin', [-half - 0.4, 187, -half - 0.4], [half + 0.4, summit, half + 0.4], aluminium);
  if (!detail) return;
  for (const s of [-1, 1]) {
    for (const [a, b] of [
      [[s * 39, -10.5], [s * 39, 10.5]],
      [[-10.5, s * 39], [10.5, s * 39]],
    ]) {
      const F = wallFace(a, b);
      fbox(out, 'glass', F, 0, F.length, roofline, 176.6, -0.06, 0.06, lobby);
    }
  }
  abox(out, 'frame', [-0.45, summit, -0.45], [0.45, 206, 0.45], steel, { bottom: false });
  for (const y of [192, 197, 202]) {
    abox(out, 'frame', [-2.4, y, -0.2], [2.4, y + 0.35, 0.2], steel);
    abox(out, 'frame', [-0.2, y + 0.4, -2.4], [0.2, y + 0.75, 2.4], steel);
  }
}

function build(target, options) {
  const out = withFootprintCaps(target);
  shaft(out, options);
  base(out, options.detail);
  penthouse(out, options.detail);
}
export const buildMaster = (out) => build(out, { bands: rows, bays: 1.92, detail: true });
export const buildDistrict = (out) => build(out, { bands: rows, bays: 7.7, detail: true });
export const buildSkyline = (out) => build(out, { bands: 32, bays: 0, detail: false });
