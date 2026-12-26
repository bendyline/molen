import {
  beamPath,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  stone: { slot: 'foundation', graph: 'stone_sandstone', roughness: 0.89 },
  brick: { slot: 'wall', graph: 'brick', roughness: 0.86 },
  terra: { slot: 'trim', graph: 'concrete_plain', roughness: 0.86 },
  copper: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.76 },
  clock: { slot: 'trim', graph: 'metal_painted', roughness: 0.78 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Historic window bays',
    roughness: 0.7,
  },
};
const limestone = rgb('b6b2a6'),
  brick = rgb('b9b19e'),
  terracotta = rgb('d8d6ca'),
  oxidizedCopper = rgb('505650'),
  clockWhite = rgb('d9ded8'),
  iron = rgb('343b38'),
  joinery = rgb('2b413e'),
  panes = rgb('687877');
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
function shell(out, detail) {
  mass(out, 'stone', -0.38, 28.3464, 1.12, limestone);
  mass(out, 'brick', 0.7, 28.12, 13.8, brick);
  mass(out, 'terra', 4.96, 28.37, 0.22, terracotta);
  mass(out, 'terra', 12.93, 28.62, 0.34, terracotta);
  mass(out, 'terra', 14.16, 28.9, 0.63, terracotta);
  mass(out, 'brick', 14.77, 14.9352, 21.73, brick);
  mass(out, 'terra', 15.5, 15.18, 0.25, terracotta);
  mass(out, 'terra', 32.82, 15.3, 0.29, terracotta);
  mass(out, 'terra', 36.25, 15.74, 0.71, terracotta);
  mass(out, 'terra', 36.92, 9.144, 2.34, terracotta);
  mass(out, 'terra', 39.18, 4.8768, 5.1, terracotta);
  mass(out, 'terra', 43.98, 5.74, 0.53, terracotta);
  if (detail === 0) return;
  for (const turn of turns) {
    facade(out, turn, 'terra', 0, 14.73, 14.15, 28.33, 0.79, 0.34, terracotta);
    for (const x of [-9.25, 0, 9.25])
      facade(out, turn, 'terra', x, 15.47, 14.14, 1.06, 0.45, 0.5, terracotta);
    facade(out, turn, 'terra', 0, 38.89, 4.64, 9.38, 0.3, 0.29, terracotta);
  }
  for (const x of [-3.55, 3.55]) {
    for (const z of [-3.55, 3.55]) {
      box(out, 'terra', [x - 0.42, 39.16, z - 0.42], [x + 0.42, 39.48, z + 0.42], terracotta);
      tube(out, 'terra', [x, 39.46, z], [x, 40.13, z], 0.3, terracotta, detail > 1 ? 8 : 5);
    }
  }
}
function clock(out, turn, detail) {
  const y = 42.2,
    z = 2.48,
    radius = 1.06;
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
    [turn([-0.56, y + 0.22, z + 0.04]), turn([0, y, z + 0.04]), turn([0.38, y + 0.54, z + 0.04])],
    0.071,
    0.064,
    iron,
  );
  if (detail > 1) {
    beamPath(out, 'clock', ring, 0.11, 0.09, iron, true);
    for (const [x, dy] of [
      [0.85, 0],
      [-0.85, 0],
      [0, 0.85],
      [0, -0.85],
    ]) {
      facade(out, turn, 'clock', x, y + dy - 0.08, z + 0.055, 0.12, 0.16, 0.055, iron);
    }
  }
}
function archWindow(out, turn, x, y, z, width, spring, rise, detail) {
  facade(out, turn, 'glass', x, y, z, width, spring - y, 0.1, panes);
  const segments = detail > 1 ? 9 : 5;
  const top = (i) => {
    const a = (i / segments) * Math.PI;
    return turn([x + (Math.cos(a) * width) / 2, spring + Math.sin(a) * rise, z + 0.052]);
  };
  const center = turn([x, spring, z + 0.052]);
  for (let i = 0; i < segments; i++) {
    const a = top(i),
      b = top(i + 1);
    out.addTriangle(
      'glass',
      'molen_surface',
      [center, a, b],
      normalFor(center, a, b),
      [
        [0.5, 0],
        [0, 1],
        [1, 1],
      ],
      panes,
    );
  }
  if (detail > 1) {
    beamPath(
      out,
      'terra',
      Array.from({ length: segments + 1 }, (_, i) => top(i)),
      0.115,
      0.073,
      terracotta,
    );
  }
}
function mainDoor(out, detail) {
  const turn = turns[0];
  facade(out, turn, 'glass', 0, 0.16, 14.12, 3.1, 3.69, 0.13, joinery);
  facade(out, turn, 'terra', 0, 0, 14.51, 4.51, 0.17, 0.51, limestone);
  if (detail === 0) return;
  for (const x of [-2.21, -1.68, 1.68, 2.21]) {
    tube(out, 'terra', [x, 0.17, 14.42], [x, 4.23, 14.42], 0.21, terracotta, detail > 1 ? 8 : 5);
  }
  facade(out, turn, 'terra', 0, 4.14, 14.46, 5.18, 0.73, 0.72, terracotta);
  facade(out, turn, 'terra', 0, 4.83, 14.52, 5.32, 0.22, 0.8, terracotta);
  facade(out, turn, 'clock', 0, 0.18, 14.21, 0.105, 3.67, 0.08, joinery);
}
function openings(out, detail) {
  for (const [side, turn] of turns.entries()) {
    const baseBays = detail ? [-9.9, -4.95, 0, 4.95, 9.9] : [-8.2, 0, 8.2];
    for (const x of baseBays) {
      for (const y of detail ? [1.42, 5.67, 9.53] : [2.25, 8.85]) {
        if (x === 0 && side === 0 && y < 3) continue;
        facade(out, turn, 'glass', x, y, 14.09, detail ? 2.94 : 2.43, 2.57, 0.15, panes);
        if (detail > 1) facade(out, turn, 'terra', x, y - 0.11, 14.2, 2.64, 0.21, 0.31, terracotta);
        if (detail > 1) {
          for (const offset of [-0.51, 0.51])
            facade(out, turn, 'clock', x + offset, y, 14.2, 0.09, 2.57, 0.05, joinery);
        }
      }
      if (detail && x !== 0)
        facade(out, turn, 'terra', x + 2.25, 5.37, 14.16, 0.49, 7.45, 0.43, terracotta);
    }
    for (const x of detail ? [-4.42, 0, 4.42] : [-3.48, 3.48]) {
      for (const y of detail ? [19.78, 23.24, 26.71, 30.17] : [18.1, 27.2]) {
        facade(out, turn, 'glass', x, y, 7.51, 2.28, detail ? 2.12 : 4.2, 0.14, panes);
        if (detail > 2) facade(out, turn, 'terra', x, y - 0.17, 7.64, 2.51, 0.23, 0.24, terracotta);
        if (detail > 1) {
          for (const offset of [-0.39, 0.39])
            facade(out, turn, 'clock', x + offset, y, 7.6, 0.09, 2.12, 0.05, joinery);
        }
      }
      if (detail) {
        archWindow(out, turn, x, 15.77, 7.52, 2.3, 17.17, 0.95, detail);
        archWindow(out, turn, x, 33.31, 7.52, 2.44, 34.33, 0.98, detail);
      }
    }
    if (detail === 0) facade(out, turn, 'glass', 0, 39.52, 2.49, 1.43, 1.2, 0.07, panes);
    else {
      archWindow(out, turn, 0, 37, 4.61, 2.38, 37.88, 0.83, detail);
      for (const x of [-0.48, 0.48]) {
        facade(out, turn, 'glass', x, 39.52, 2.49, 0.62, 1.2, 0.07, panes);
        for (const y of detail > 1 ? [39.67, 39.91, 40.15, 40.39, 40.62] : [])
          facade(out, turn, 'terra', x, y, 2.532, 0.6, 0.04, 0.026, terracotta);
      }
    }
    clock(out, turn, detail);
  }
}
function roof(out, detail) {
  const segments = detail > 1 ? 20 : 12;
  loft(
    out,
    'copper',
    [
      radialRing(44.46, 2.81, 2.81, segments),
      radialRing(45.61, 2.76, 2.76, segments),
      radialRing(46.73, 2.33, 2.33, segments),
      radialRing(47.72, 1.49, 1.49, segments),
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
  shell(out, detail);
  openings(out, detail);
  mainDoor(out, detail);
  roof(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
