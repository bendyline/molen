/** Savar's procession of seven folded, tapered pairs of exposed concrete walls. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { prism, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.87, metallic: 0 },
  brick: { slot: 'foundation', graph: 'brick', roughness: 0.91, metallic: 0 },
};

export const heightMeters = 45.72;
export const foundationDepthMeters = 2.8;
const terraceY = 1.02;
const faces = [0.67, 0.655, 0.608];
const edges = [0.603, 0.59, 0.55];
const terrace = [0.35, 0.135, 0.091];
const pavers = [0.4, 0.165, 0.111];
const ref = 'palette:#ffffff';
const concreteVariation = [0.96, 1.04, 0.96, 1.04, 0.97, 1.03, 1];

// Relative heights, widths and folds are estimated from frontal, lateral and aerial photographs.
// The 150 ft architectural height controls the model scale.
const wallPairs = [
  { top: 14.4, width: 39.4, ridge: 13, wings: 7, apex: 10.6, thickness: 0.75 },
  { top: 19.3, width: 34.2, ridge: 9.6, wings: 4.6, apex: 6.8, thickness: 0.82 },
  { top: 24.4, width: 28.5, ridge: 6.2, wings: 1.6, apex: 3, thickness: 0.91 },
  { top: 29.8, width: 23.4, ridge: 2.8, wings: -1, apex: -0.8, thickness: 1.0 },
  { top: 35.2, width: 18.4, ridge: -0.6, wings: -3.9, apex: -4.7, thickness: 1.08 },
  { top: 40.6, width: 13.5, ridge: -4, wings: -6.8, apex: -8.5, thickness: 1.17 },
  { top: heightMeters, width: 9.9, ridge: -7.4, wings: -9.7, apex: -12.3, thickness: 1.26 },
];

function triangle(out, points, color) {
  out.addTriangle(
    'concrete',
    ref,
    points,
    normalFor(...points),
    [
      [0, 0],
      [1, 0],
      [0, 1],
    ],
    color,
  );
}

function wallPair(out, wall, index) {
  const profile = (side) => {
    const half = (side * wall.thickness) / 2;
    return [
      [-wall.width / 2, terraceY, wall.wings + half],
      [0, terraceY, wall.ridge + half],
      [wall.width / 2, terraceY, wall.wings + half],
      [0, wall.top, wall.apex + half * 0.35],
    ];
  };
  const front = profile(1);
  const rear = profile(-1);
  const color = faces.map((channel) => channel * concreteVariation[index]);
  for (const [a, b] of [
    [0, 1],
    [1, 2],
  ]) {
    triangle(out, [front[a], front[b], front[3]], color);
    triangle(out, [rear[b], rear[a], rear[3]], color);
  }
  // Connect the lower V and the two exposed rakes. The central ridge remains an origami fold.
  for (let i = 0; i < front.length; i++) {
    const j = (i + 1) % front.length;
    const points = [front[j], front[i], rear[i], rear[j]];
    quad(out, 'concrete', points, normalFor(...points.slice(0, 3)), edges);
  }
}

function plinth(out, step) {
  const margin = step * 0.76;
  const halfWidth = 27.3 - margin;
  const front = 20.6 - margin;
  const rear = -18.2 + margin;
  const diagonal = 7.9 - step * 0.56;
  // Splayed brick treads around the base echo the diagonals of the immediate ceremonial terrace.
  const outline = [
    [-halfWidth + diagonal, front],
    [halfWidth - diagonal, front],
    [halfWidth, front - diagonal],
    [halfWidth, rear + diagonal],
    [halfWidth - diagonal, rear],
    [-halfWidth + diagonal, rear],
    [-halfWidth, rear + diagonal],
    [-halfWidth, front - diagonal],
  ];
  const tiers = 6;
  prism(
    out,
    'brick',
    outline.reverse(),
    step === 0 ? -foundationDepthMeters : (terraceY * step) / tiers,
    (terraceY * (step + 1)) / tiers,
    step % 2 === 0 ? terrace : pavers,
  );
}

export function buildMemorial(out) {
  for (let step = 0; step < 6; step++) plinth(out, step);
  for (const [index, wall] of wallPairs.entries()) wallPair(out, wall, index);
}

// The complete geometry is already below the skyline ceiling. Keep all seven folded pairs.
export function buildSkyline(out) {
  buildMemorial(out);
}
