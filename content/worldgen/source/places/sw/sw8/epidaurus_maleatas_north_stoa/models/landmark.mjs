/** Exposed north stoa, retaining wall and traces of its south-facing colonnade. */
import {
  fitRuinMasonry,
  ruinSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/epidaurus-ruin-courses.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = ruinSurfaces;
const { block, course } = fitRuinMasonry(site);
const end = site.length / 2 - 0.42;
const north = -site.width / 2 + 1.13;
const front = site.width / 2 - 1.26;
const points = [-17.8, -13.1, -8.6, -4.4, 0.3, 4.8, 9.4, 14.0, 18.4];
const height = [1.32, 1.62, 1.87, 1.59, 1.45, 1.39, 1.59, 1.93, 1.81];

function retainingWall(out, tier) {
  // A recessed continuous rubble core remains between dressed stones and square projections.
  const coreSegments = 10;
  const span = (2 * end) / coreSegments;
  for (let i = 0; i < coreSegments; i++) {
    block(
      out,
      0,
      'exposed',
      { x: -end + (i + 0.5) * span, z: north, w: span, d: 0.69, low: -0.46, high: 1.16 },
      3 + i,
    );
  }
  course(out, tier, {
    from: -end,
    to: end,
    at: north,
    width: 1.31,
    low: -0.36,
    high: 0.5,
    seed: 19,
  });
  course(out, tier, {
    from: -end + 0.06,
    to: end - 0.12,
    at: north + 0.04,
    width: 1.22,
    low: 0.42,
    high: 1.03,
    seed: 85,
  });
  course(out, tier, {
    from: -end + 0.23,
    to: end - 0.18,
    at: north + 0.1,
    width: 1.1,
    low: 0.93,
    high: 1.49,
    seed: 134,
  });
  course(out, tier, {
    from: -end + 0.49,
    to: end - 0.88,
    at: north + 0.12,
    width: 0.89,
    low: 1.46,
    high: 1.72,
    seed: 216,
    gaps: [
      [-19.6, -16.5],
      [-3.8, 1.7],
      [12.7, 15.5],
    ],
  });
  for (const [i, x] of points.entries()) {
    block(
      out,
      tier,
      'exposed',
      { x, z: north - 0.32, w: 0.79, d: 1.22, low: -0.27, high: height[i], tilt: 0.09 },
      220 + i,
    );
    if (tier > 1)
      block(
        out,
        tier,
        'exposed',
        { x: x + 0.14, z: north - 0.25, w: 1.13, d: 1.28, low: -0.13, high: 0.27, tilt: 0.04 },
        440 + i,
      );
  }
}

function openStoa(out, tier) {
  for (const [i, edge] of [-end + 0.45, end - 0.45].entries()) {
    course(out, tier, {
      from: north + 0.49,
      to: i === 0 ? front - 0.48 : front - 0.93,
      at: edge,
      direction: 'south',
      width: 0.67,
      high: i === 0 ? 0.6 : 0.4,
      seed: 475 + i,
    });
  }
  const runs = [
    [-end + 0.13, -4.4],
    [-2.1, 8.7],
    [11.7, end - 0.14],
  ];
  for (const [i, [from, to]] of runs.entries()) {
    course(out, tier, {
      from,
      to,
      at: front,
      width: 1.06,
      high: 0.21,
      seed: 556 + i,
      role: 'dressed',
    });
  }

  const blocks = [
    [-19.3, 0.37],
    [-15, 0.51],
    [-10.6, 0.44],
    [-6.1, 0.23],
    [0.3, 0.33],
    [4.3, 0.4],
    [8.5, 0.29],
    [12.2, 0.26],
    [16.6, 0.45],
    [20.3, 0.29],
  ];
  for (const [i, [x, high]] of blocks.entries()) {
    block(
      out,
      tier,
      'dressed',
      {
        x,
        z: front - 0.04,
        w: 0.94,
        d: 0.91,
        low: 0.12,
        high,
        angle: i % 3 === 0 ? 0.1 : -0.03,
        tilt: 0.04,
      },
      660 + i,
    );
  }
  if (tier < 2) return;
  const fragments = [
    [-20.4, 1.46, 1.16, 0.86, 0.2, -0.14],
    [-15.6, -1.33, 1.06, 0.87, 0.23, 0.4],
    [-10.5, 2.28, 1.36, 0.72, 0.13, -0.24],
    [-6.4, -0.29, 0.77, 0.79, 0.24, 0.2],
    [-2.2, 2.4, 0.95, 0.69, 0.19, -0.43],
    [2.5, -1.98, 0.93, 0.69, 0.23, 0.5],
    [6.82, 0.92, 0.9, 1.1, 0.22, -0.37],
    [10.2, -0.38, 1.23, 0.81, 0.18, 0.21],
    [15.4, 0.7, 1.24, 0.63, 0.25, 0.54],
    [19.8, -1.9, 0.88, 0.7, 0.21, -0.18],
  ];
  for (const [i, [x, z, w, d, high, angle]] of fragments.entries()) {
    block(
      out,
      tier,
      i % 3 ? 'exposed' : 'dressed',
      { x, z, w, d, high, angle, tilt: 0.04 },
      777 + i,
    );
  }
}

function build(out, tier) {
  retainingWall(out, tier);
  openStoa(out, tier);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
