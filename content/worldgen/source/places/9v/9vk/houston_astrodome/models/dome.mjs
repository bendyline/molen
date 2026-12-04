/** Exterior envelope and visible steel/concrete rhythm of the Houston Astrodome. */
import {
  beam,
  loft,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', metallic: 0, roughness: 0.89 },
  foundation: { slot: 'foundation', graph: 'concrete_plain', metallic: 0, roughness: 0.88 },
  roof: { slot: 'roof', graph: 'metal_painted', metallic: 0.28, roughness: 0.66 },
  trim: { slot: 'trim', graph: 'metal_painted', metallic: 0.19, roughness: 0.8 },
  screen: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.12, roughness: 0.75 },
};

const concrete = rgb('adaeaa');
const silver = rgb('b5b8b8');
const silverLine = rgb('949b9d');
const shadow = rgb('555b5b');
const grille = rgb('9a9d97');
const edge = rgb('bfc0b6');
const fullRadius = 108.204;

const point = (a, r, y) => [Math.sin(a) * r, y, Math.cos(a) * r];
const rim = (out, slot, sides, stations, color) =>
  loft(
    out,
    slot,
    stations.map(([y, r]) => radialRing(y, r, r, sides)),
    color,
    { cap: false },
  );

function domeY(r) {
  const rise = 26.48;
  const ridge = 99;
  const sphere = (ridge * ridge + rise * rise) / (2 * rise);
  const verticalBase = 55.74 - sphere;
  return verticalBase + Math.sqrt(sphere * sphere - r * r);
}

function skin(out, detail) {
  const n = detail.sides;
  loft(
    out,
    'foundation',
    [radialRing(0, 104.1, 104.1, n), radialRing(1.3, 104.1, 104.1, n)],
    concrete,
  );
  rim(
    out,
    'screen',
    n,
    [
      [0.9, 103.2],
      [27.5, 103.2],
    ],
    shadow,
  );
  const ledges = [
    [4.5, 5.7, 105.3],
    [10.5, 11.4, 106.4],
    [17.1, 17.95, 107.2],
    [23.5, 24.4, 107.55],
    [26.15, 29.3, fullRadius],
  ];
  for (const [low, high, outer] of n < 30 ? ledges.filter((_, i) => i % 2 === 0) : ledges) {
    rim(
      out,
      'concrete',
      n,
      [
        [low, 103.2],
        [low, outer],
        [high, outer],
        [high, 102.9],
      ],
      edge,
    );
  }
  rim(
    out,
    'roof',
    n,
    [
      [28.71, 106.8],
      [29.41, 104.6],
      [domeY(99), 99],
    ],
    silverLine,
  );
  const rings = Array.from({ length: detail.courses }, (_, i) => {
    const r = 99 - (97.1 * i) / (detail.courses - 1);
    return [domeY(r), r];
  });
  rim(out, 'roof', n, rings, silver);
  loft(
    out,
    'roof',
    [radialRing(domeY(1.93) - 0.06, 1.94, 1.94, 12), radialRing(55.78, 1.93, 1.93, 12)],
    silver,
  );
}

function frame(out, detail) {
  const n = detail.posts;
  for (let i = 0; i < n; i++) {
    const a = ((i + 0.5) * 2 * Math.PI) / n;
    const facingDoor = Math.cos(a * 4) > 0.95;
    beam(
      out,
      'concrete',
      point(a, 103.9, facingDoor ? 4.5 : 0.42),
      point(a, 107.9, 26.5),
      detail.posts < 25 ? 1.83 : 0.95,
      0.64,
      edge,
    );
    if (detail.grille && !facingDoor)
      for (const y of [6.2, 12.1, 18.75]) {
        const w = (Math.PI / n) * 0.84;
        const low = point(a, 106.1, y);
        const top = point(a, 106.8, y + 4.15);
        const left = point(a - w, 106.4, y + 2.05);
        const right = point(a + w, 106.4, y + 2.05);
        for (const [a, b] of [
          [low, left],
          [left, top],
          [top, right],
          [right, low],
        ])
          beam(out, 'concrete', a, b, 0.25, 0.3, grille);
      }
  }
  for (let i = 0; i < detail.seams; i++) {
    const a = (i * Math.PI * 2) / detail.seams;
    let prior = point(a, 98.6, domeY(98.6) + 0.17);
    for (const r of [79, 58, 36, 16, 3.0]) {
      const next = point(a, r, domeY(r) + 0.17);
      beam(out, 'trim', prior, next, 0.16, 0.16, silverLine);
      prior = next;
    }
  }
}

function access(out, detail) {
  for (const z of [-103.0, 103.0]) {
    box(out, 'foundation', [-12.5, 0.05, z - 3.8], [12.5, 0.6, z + 3.8], concrete);
    box(out, 'concrete', [-12.1, 4.7, z - 4.0], [12.1, 5.5, z + 4.0], edge);
    for (const x of [-12.2, 12.2])
      box(out, 'concrete', [x - 0.44, 0.25, z - 3.6], [x + 0.44, 4.9, z + 3.6], concrete);
    if (detail.grille)
      for (let i = -4; i <= 4; i++)
        box(out, 'trim', [i * 2.36, 0.5, z - 2.01], [i * 2.36 + 0.22, 4.7, z + 2.01], grille);
  }
  if (detail.posts >= 32)
    for (const x of [-102.5, 102.5]) {
      box(out, 'concrete', [x - 3.5, 4.9, -9.7], [x + 3.5, 5.7, 9.7], edge);
      for (const z of [-9.2, 9.2])
        box(out, 'concrete', [x - 2.7, 0, z - 0.6], [x + 2.7, 5.1, z + 0.6], concrete);
    }
}

function build(out, detail) {
  skin(out, detail);
  frame(out, detail);
  access(out, detail);
}

export const buildSkyline = (out) =>
  build(out, { sides: 22, courses: 3, posts: 12, seams: 0, grille: false });
export const buildDistrict = (out) =>
  build(out, { sides: 44, courses: 5, posts: 36, seams: 12, grille: false });
export const buildStreet = (out) =>
  build(out, { sides: 72, courses: 8, posts: 72, seams: 36, grille: false });
export const buildCloseup = (out) =>
  build(out, { sides: 108, courses: 11, posts: 72, seams: 72, grille: true });
