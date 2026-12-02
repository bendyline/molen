import {
  beamPath,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  stone: { slot: 'foundation', graph: 'stone_sandstone', roughness: 0.89 },
  brick: { slot: 'wall', graph: 'brick', roughness: 0.86 },
  terra: { slot: 'trim', graph: 'tile_ceramic', roughness: 0.8 },
  copper: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.76 },
  clock: { slot: 'trim', graph: 'metal_painted', roughness: 0.78 },
  glass: {
    slot: 'window',
    localRef: 'palette:#686c63',
    name: 'Historic window bays',
    roughness: 0.7,
  },
};
const limestone = rgb('b7aa8c'),
  brick = rgb('b09974'),
  terracotta = rgb('cfbf9b'),
  oxidizedCopper = rgb('73796b'),
  clockWhite = rgb('d4d2b4'),
  iron = rgb('4c5049'),
  panes = rgb('6d7268');
const turns = [
  ([x, y, z]) => [x, y, z],
  ([x, y, z]) => [z, y, -x],
  ([x, y, z]) => [-x, y, -z],
  ([x, y, z]) => [-z, y, x],
];
function mass(out, slot, y, w, h, tint) {
  box(out, slot, [-w / 2, y, -w / 2], [w / 2, y + h, w / 2], tint);
}
function facade(out, turn, slot, x, y, z, w, h, d, tint) {
  const a = turn([x - w / 2, y, z - d / 2]);
  const b = turn([x + w / 2, y + h, z + d / 2]);
  box(
    out,
    slot,
    a.map((v, i) => Math.min(v, b[i])),
    a.map((v, i) => Math.max(v, b[i])),
    tint,
  );
}
function shell(out) {
  mass(out, 'stone', -0.38, 28.3464, 1.12, limestone);
  mass(out, 'brick', 0.7, 28.12, 13.8, brick);
  mass(out, 'terra', 4.96, 28.37, 0.22, terracotta);
  mass(out, 'terra', 12.93, 28.62, 0.34, terracotta);
  mass(out, 'terra', 14.16, 28.9, 0.63, terracotta);
  mass(out, 'brick', 14.77, 14.9352, 21.73, brick);
  mass(out, 'terra', 15.5, 15.18, 0.25, terracotta);
  mass(out, 'terra', 31.29, 15.3, 0.29, terracotta);
  mass(out, 'terra', 36.25, 15.74, 0.71, terracotta);
  mass(out, 'brick', 36.92, 9.144, 7.35, brick);
  mass(out, 'terra', 43.98, 9.75, 0.53, terracotta);
}
function clock(out, turn, detail) {
  const y = 42.2,
    z = 4.65,
    radius = 1.56;
  const ring = Array.from({ length: detail ? 24 : 12 }, (_, i) => {
    const a = (i / (detail ? 24 : 12)) * 2 * Math.PI;
    return turn([radius * Math.cos(a), y + radius * Math.sin(a), z]);
  });
  const center = turn([0, y, z]);
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i],
      b = ring[(i + 1) % ring.length];
    out.addTriangle(
      'clock',
      'molen_surface',
      [center, a, b],
      normalFor(center, a, b),
      [
        [0.5, 0.5],
        [0, 0],
        [1, 0],
      ],
      clockWhite,
    );
  }
  beamPath(
    out,
    'clock',
    [turn([-0.72, y + 0.35, z + 0.04]), turn([0, y, z + 0.04]), turn([0.56, y + 0.78, z + 0.04])],
    0.096,
    0.085,
    iron,
  );
  if (detail > 1) {
    beamPath(out, 'clock', ring, 0.11, 0.09, iron, true);
    for (const [x, dy] of [
      [1.28, 0],
      [-1.28, 0],
      [0, 1.25],
      [0, -1.25],
    ]) {
      facade(out, turn, 'clock', x, y + dy - 0.08, z + 0.055, 0.12, 0.16, 0.055, iron);
    }
  }
}
function openings(out, detail) {
  for (const [side, turn] of turns.entries()) {
    const baseBays = detail ? [-9.9, -4.95, 0, 4.95, 9.9] : [-8.2, 0, 8.2];
    for (const x of baseBays) {
      for (const y of detail ? [1.42, 5.67, 9.53] : [2.25, 8.85]) {
        const entrance = x === 0 && side === 0 && y < 3;
        facade(
          out,
          turn,
          'glass',
          x,
          y,
          14.09,
          entrance ? 3.14 : 2.43,
          entrance ? 4.1 : 2.57,
          0.15,
          panes,
        );
        if (detail > 1) facade(out, turn, 'terra', x, y - 0.11, 14.2, 2.64, 0.21, 0.31, terracotta);
      }
      if (detail && x !== 0)
        facade(out, turn, 'terra', x + 2.25, 5.37, 14.16, 0.49, 7.45, 0.43, terracotta);
    }
    if (detail && side < 2) {
      const arch = Array.from({ length: detail > 1 ? 11 : 7 }, (_, i) => {
        const a = (Math.PI * i) / (detail > 1 ? 10 : 6);
        return turn([2.07 * Math.cos(a), 4.44 + 2.07 * Math.sin(a), 14.35]);
      });
      beamPath(
        out,
        'terra',
        [turn([2.07, 0.85, 14.35]), ...arch, turn([-2.07, 0.85, 14.35])],
        0.47,
        0.49,
        terracotta,
      );
    }
    for (const x of detail ? [-4.42, 0, 4.42] : [-3.48, 3.48]) {
      for (const y of detail ? [16.3, 19.78, 23.24, 26.71, 30.17, 33.31] : [18.1, 27.2]) {
        facade(out, turn, 'glass', x, y, 7.51, 2.28, detail ? 2.12 : 4.2, 0.14, panes);
        if (detail > 2) facade(out, turn, 'terra', x, y - 0.17, 7.64, 2.51, 0.23, 0.24, terracotta);
      }
    }
    facade(out, turn, 'glass', 0, 37.45, 4.606, 2.9, 2.77, 0.13, panes);
    clock(out, turn, detail);
  }
}
function roof(out, detail) {
  const segments = detail > 1 ? 20 : 12;
  loft(
    out,
    'copper',
    [
      radialRing(44.46, 4.04, 4.04, segments),
      radialRing(45.61, 3.97, 3.97, segments),
      radialRing(46.73, 2.95, 2.95, segments),
      radialRing(47.72, 1.57, 1.57, segments),
      radialRing(48.1584, 0.33, 0.33, segments),
    ],
    oxidizedCopper,
  );
  loft(
    out,
    'clock',
    [radialRing(48.12, 0.115, 0.115, 8), radialRing(56.388, 0.069, 0.069, 8)],
    iron,
  );
}
function build(out, detail) {
  shell(out);
  openings(out, detail);
  roof(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
