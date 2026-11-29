import { openArcade } from '../../../../../../../../packages/worldgen/scripts/courtyard-landmark-geometry.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  gableRoof,
  lathe,
  opening,
  outwardRing,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  masonry: { slot: 'wall', graph: 'stone_sandstone', roughness: 0.96 },
  shaft: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.95 },
  dress: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.94 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.94 },
  copper: { slot: 'roof', graph: 'metal_copper', roughness: 0.81 },
  bronze: { slot: 'door', graph: 'metal_bronze_cast', roughness: 0.88 },
  glass: { slot: 'door', localRef: 'deep-gothic-glazing', roughness: 0.62 },
};
const C = {
  wall: rgb('c4bcaa'),
  pale: rgb('d1c9b7'),
  tower: rgb('8d8371'),
  tile: rgb('885749'),
  teal: rgb('7c9d8d'),
  dark: rgb('484743'),
  bronze: rgb('725d49'),
};
const Y = site.grade;
const xz = ([x, , z]) => [x, z];
const F = facade(site.origin, site.axis);

function nave(out, detail) {
  const eave = Y + 19.27,
    ridge = Y + 33.62;
  for (const [outer, ...holes] of site.naveRings) {
    extrude(out, 'masonry', outer, site.foundation, eave, C.wall, { holes });
    const ring = outwardRing(outer);
    for (const [i, a] of ring.entries()) {
      const W = wallFace(a, ring[(i + 1) % ring.length]);
      if (W.length < 0.46) continue;
      if (detail) fbox(out, 'dress', W, 0, W.length, eave - 0.83, eave - 0.43, -0.15, 0.09, C.pale);
      if (W.length >= 3.05 && detail) {
        opening(out, W, W.length * 0.5, Y + 4.87, Math.min(2.77, W.length * 0.54), 10.52, {
          head: 'pointed',
          rise: 2.41,
          d: 0.029,
          glass: C.dark,
          glassSlot: 'glass',
          frameSlot: 'dress',
          frameWidth: detail > 1 ? 0.148 : 0,
          frameDepth: 0.23,
          frame: C.pale,
          mullions: detail > 1 ? 2 : 0,
          transoms: detail > 1 ? 2 : 0,
          sill: detail > 1,
        });
      }
    }
  }
  const width = 17.46,
    centerLine = -1.26;
  const gableA = xz(F.P(-24.11, 0, centerLine)),
    gableB = xz(F.P(26.21, 0, centerLine));
  gableRoof(out, 'tile', gableA, gableB, width, eave, ridge, C.tile, {
    overhang: 0.37,
    endSlot: 'masonry',
    endColor: C.wall,
    ends: [true, false],
  });
  const end = F.P(26.29, ridge, centerLine);
  const points = [
    [26.21, 7.47],
    [30.13, 5.77],
    [33.14, 3.36],
    [33.34, -2.66],
    [30.17, -6.61],
    [28.11, -9.93],
    [26.21, -9.99],
  ];
  for (let i = 1; i < points.length; i++) {
    const [a, b] = points[i - 1],
      [u, v] = points[i];
    tri(out, 'tile', F.P(a, eave + 0.018, b), F.P(u, eave + 0.018, v), end, C.tile);
  }
  const rider = xz(F.P(10.4, 0, centerLine));
  lathe(
    out,
    'copper',
    rider,
    [
      [ridge - 0.38, 0.71, 0.71],
      [ridge + 2.31, 0.67, 0.67],
      [ridge + 2.59, 0.77, 0.77],
      [ridge + 9.48, 0.031, 0.031],
    ],
    detail > 1 ? 10 : 6,
    C.teal,
  );
  const door = facade(site.portal, site.portalAxis);
  if (detail) {
    opening(out, door, 0, Y + 0.15, 2.84, 5.66, {
      head: 'pointed',
      rise: 1.67,
      d: 0.045,
      glassSlot: 'bronze',
      glass: C.bronze,
      frameSlot: 'dress',
      frame: C.pale,
      frameWidth: 0.31,
      frameDepth: 0.27,
      sill: false,
      mullions: 1,
    });
    for (let i = 0; i < (detail > 1 ? 10 : 4); i++) {
      const y = Y + 0.85 + 0.36 * i;
      fbox(out, 'bronze', door, -1.2, 1.2, y, y + 0.047, 0.049, 0.077, C.dark);
    }
    for (let i = 0; i < 3; i++) {
      fbox(
        out,
        'dress',
        door,
        -1.69,
        1.69,
        Y - 0.27,
        Y + 0.042 * i,
        -0.17,
        0.73 - 0.19 * i,
        C.pale,
      );
    }
  }
}

function tower(out, detail) {
  const { ring, center, grade, height } = site.tower;
  const radius = Math.min(...ring.map((p) => Math.hypot(p[0] - center[0], p[1] - center[1])));
  const sides = [10, 16, 26, 40][detail];
  extrude(out, 'masonry', ring, grade - 1.02, grade + 16.81, C.wall);
  extrude(out, 'shaft', ring, grade + 16.79, grade + 63.55, C.tower);
  const solid = (slot, levels, count, color) =>
    lathe(
      out,
      slot,
      center,
      levels.map(([h, r]) => [grade + h, r, r]),
      count,
      color,
    );
  solid(
    'dress',
    [
      [57.5, radius],
      [58.23, radius * 1.06],
      [59.29, radius],
      [59.54, radius],
    ],
    sides,
    C.pale,
  );
  solid(
    'dress',
    [
      [63.45, radius * 1.08],
      [64.08, radius * 1.14],
      [65.26, radius * 1.12],
    ],
    sides,
    C.tower,
  );
  if (detail) {
    const count = 8;
    const crown = outwardRing(
      Array.from({ length: count }, (_, i) => {
        const a = (i * Math.PI * 2) / count;
        return [center[0] + radius * Math.cos(a), center[1] + radius * Math.sin(a)];
      }),
    );
    crown.forEach((a, i) => {
      const W = wallFace(a, crown[(i + 1) % count]);
      openArcade(out, W, {
        count: 1,
        depth: 0.55,
        openRatio: 0.32,
        bottom: grade + 65.23,
        top: grade + 72.54,
        spring: grade + 70.1,
        slot: 'dress',
        color: C.pale,
        steps: detail > 1 ? 9 : 4,
      });
      if (detail > 1) {
        const x = W.P(W.length * 0.09, 0, 0.13);
        lathe(
          out,
          'copper',
          xz(x),
          [
            [grade + 71.18, 0.35, 0.35],
            [grade + 76.5, 0.09, 0.09],
          ],
          6,
          C.teal,
        );
      }
    });
    solid(
      'shaft',
      [
        [65.19, radius * 0.7],
        [72.33, radius * 0.7],
      ],
      sides,
      C.dark,
    );
  } else
    solid(
      'shaft',
      [
        [65.17, radius],
        [72.54, radius * 0.92],
      ],
      sides,
      C.tower,
    );
  solid(
    'copper',
    [
      [71.84, radius * 1.04],
      [73.67, radius * 1.08],
      [76.24, radius * 0.966],
      [78.27, radius * 0.79],
      [79.94, radius * 0.59],
      [81.28, radius * 0.29],
      [83.59, radius * 0.085],
      [height, 0.067],
    ],
    sides,
    C.teal,
  );
  if (detail > 1) {
    for (const sign of [-1, 1]) {
      const W = facade(
        center,
        site.axis.map((x) => x * sign),
      );
      fbox(out, 'bronze', W, -0.86, 0.86, grade + 84.91, grade + 85.06, -0.083, 0.083, C.bronze);
    }
  }
}

function build(output, detail) {
  const out = withFootprintCaps(output);
  nave(out, detail);
  tower(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
