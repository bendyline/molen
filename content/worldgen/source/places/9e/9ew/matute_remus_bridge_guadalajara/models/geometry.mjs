/** Joined 165 m stay segment and immediate divided approach girders. */
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  foundation: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.91 },
  girders: { slot: 'wall', graph: 'concrete_plain', roughness: 0.85 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.68 },
  deck: { slot: 'roof', graph: 'membrane', roughness: 0.87 },
  stripe: {
    slot: 'trim',
    localRef: 'palette:#c4bf9a',
    name: 'Muted roadway striping',
    roughness: 0.76,
  },
};
const concrete = rgb('bab2a1'),
  pale = rgb('d5d4c5'),
  shaft = rgb('cecdc0');
const roadway = rgb('666b6b'),
  underside = rgb('a0a097'),
  rail = rgb('a8aba4');
const wire = rgb('a9aca4'),
  stripe = rgb('c7c4a8');

function face(out, slot, points, color) {
  quad(out, slot, points, normalFor(points[0], points[1], points[2]), color);
}

function approach(out, side, half, detail) {
  const centerX = half * 8;
  const near = side * 82.5,
    middle = side * 127.5,
    far = side * 172.5;
  const sections = [
    [near, 6.45],
    [middle, 5.65],
    [far, 4.35],
  ];
  for (let j = 1; j < sections.length; j++) {
    const [a, ya] = sections[j - 1],
      [b, yb] = sections[j];
    beam(out, 'girders', [centerX, ya - 0.9, a], [centerX, yb - 0.9, b], 10.65, 1.55, concrete);
    const v = [
      [centerX - 5.24, ya, a],
      [centerX + 5.24, ya, a],
      [centerX + 5.24, yb, b],
      [centerX - 5.24, yb, b],
    ];
    face(out, 'deck', side > 0 ? v.toReversed() : v, roadway);
    for (const x of [centerX - 5.39, centerX + 5.39])
      beam(out, 'steel', [x, ya + 0.44, a], [x, yb + 0.44, b], 0.16, 0.23, rail);
  }
  for (const [z, height] of [
    [middle, 5.65],
    [far, 4.35],
  ]) {
    if (detail === 0 && z === far) continue;
    box(
      out,
      'foundation',
      [centerX - 0.91, -2.12, z - 1.2],
      [centerX + 0.91, 0.2, z + 1.2],
      concrete,
    );
    box(
      out,
      'girders',
      [centerX - 0.7, -0.08, z - 0.66],
      [centerX + 0.7, height - 1.52, z + 0.66],
      underside,
    );
    for (const x of [centerX - 3.08, centerX + 3.08])
      beam(out, 'girders', [centerX, height - 2.1, z], [x, height - 1.28, z], 0.72, 0.86, concrete);
    if (detail >= 2)
      box(
        out,
        'steel',
        [centerX - 3.67, height - 1.78, z - 0.8],
        [centerX + 3.67, height - 1.57, z + 0.8],
        rail,
      );
  }
}

function pylon(out, side, detail) {
  const stations = [
    [side * 13.68, -1.65, side * 1.38],
    [side * 13.53, 8.87, side * 1.03],
    [side * 12.19, 18.95, side * 0.55],
    [side * 9.79, 28.54, 0],
    [side * 6.65, 39.84, -side * 0.82],
  ];
  for (let i = 1; i < stations.length; i++)
    beam(
      out,
      'girders',
      stations[i - 1],
      stations[i],
      i === 1 ? 2.03 : 1.66,
      i === 1 ? 2.05 : 1.65,
      shaft,
    );
  box(
    out,
    'steel',
    [side * 6.65 - 0.82, 39.5, -side * 0.82 - 0.87],
    [side * 6.65 + 0.82, 40, -side * 0.82 + 0.87],
    pale,
  );
  box(
    out,
    'foundation',
    [side * 13.68 - 1.9, -2.6, side * 1.38 - 1.41],
    [side * 13.68 + 1.9, 0.08, side * 1.38 + 1.41],
    concrete,
  );
  const count = [3, 10, 16, 24][detail];
  for (const axis of [-1, 1]) {
    for (let j = 0; j < count; j++) {
      const f = j / (count - 1);
      const x = side * (9.05 - 2.04 * f),
        y = 29.5 + 9.8 * f;
      const to = [side * 11.9, 6.68, axis * (8.05 + 73.14 * f)];
      beam(out, 'steel', [x, y, axis * 0.36 - side * 0.48], to, 0.076, 0.076, wire);
    }
  }
}

function joined(out, detail) {
  box(out, 'girders', [-13.18, 4.91, -82.5], [13.18, 6.43, 82.5], underside);
  box(out, 'deck', [-12.92, 6.41, -82.51], [12.92, 6.51, 82.51], roadway);
  for (const x of [-13.1, 0, 13.1])
    box(out, 'steel', [x - 0.12, 6.48, -82.48], [x + 0.12, 6.85, 82.48], rail);
  if (detail >= 1) {
    for (const x of [-9.2, -5.83, 5.83, 9.2]) {
      for (let z = -79; z < 79; z += detail === 1 ? 13 : 7.65) {
        box(out, 'stripe', [x - 0.041, 6.508, z], [x + 0.041, 6.523, z + 3.0], stripe);
      }
    }
  }
}

function build(out, detail) {
  joined(out, detail);
  for (const s of [-1, 1]) {
    pylon(out, s, detail);
    for (const inside of [-1, 1]) approach(out, s, inside, detail);
  }
  beam(out, 'steel', [-8.0, 34.45, -0.28], [8.0, 34.45, 0.28], 0.86, 1.28, rail);
  if (detail > 0) beam(out, 'steel', [-9.25, 28.41, -0.14], [9.25, 28.41, 0.14], 0.53, 0.74, pale);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
