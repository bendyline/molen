/** Restored ochre museum range and former Prefect's House by Padua's historic garden. */
import { readFileSync } from 'node:fs';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  lathe,
  opening,
  outwardRing,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

const site = JSON.parse(readFileSync(new URL('../site-controls.json', import.meta.url)));
const O = site.outline;
const warm = rgb('dea748');
const yellow = rgb('e9b750');
const house = rgb('dec269');
const cream = rgb('dbcfb3');
const limestone = rgb('b5ad99');
const clay = ['a75d46', 'b56d4f', 'ac654d', '9e5845'].map(rgb);
const iron = rgb('4e554d');
const brown = rgb('6d4c37');
const shutter = rgb('7d9a72');
const glass = rgb('57707a');
const shadow = rgb('454c48');
const brick = rgb('986b56');
const darkRoof = rgb('696b5d');

export const surfaces = {
  wall: { slot: 'wall', graph: 'stucco', roughness: 0.91 },
  stone: { slot: 'foundation', graph: 'stone_limestone_raw', roughness: 0.92 },
  brick: { slot: 'foundation', graph: 'brick', roughness: 0.93 },
  tile: { slot: 'roof', graph: 'tile_flat', roughness: 0.94 },
  darkRoof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.76, metallic: 0.16 },
  gutter: { slot: 'trim', graph: 'metal_painted', roughness: 0.72, metallic: 0.14 },
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.83 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'historic-blue-gray-window-glass',
    roughness: 0.31,
    metallic: 0.09,
  },
};

const onBack = (point) => [point[0], O[4][1]];
const behind = (p) => [p[0], -8.9];
const blend = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const xz = (a, y) => [a[0], y, a[1]];
const west = [O[0], O[1], O[2], O[3], O[4], onBack(O[16]), O[16]];
const linkWest = [O[16], onBack(O[16]), onBack(O[15]), O[15]];
const linkMid = [O[12], onBack(O[12]), onBack(O[11]), O[11]];
const linkEast = [O[8], onBack(O[8]), O[5], O[6], O[7]];
const frontWest = wallFace(O[2], O[0]);
const pavilion = (i) => [O[i], O[i - 1], O[i - 2], O[i - 3], behind(O[i - 3]), behind(O[i])];
const westPavilion = pavilion(15);
const eastPavilion = pavilion(11);

function grade(x, z) {
  const [ox, oz] = site.gradeOrigin;
  const i = Math.floor(x - ox),
    j = Math.floor(z - oz),
    a = x - ox - i,
    b = z - oz - j,
    g = site.gradeGrid;
  return (
    (g[j][i] * (1 - a) + g[j][i + 1] * a) * (1 - b) +
    (g[j + 1][i] * (1 - a) + g[j + 1][i + 1] * a) * b
  );
}

function flankRoof(out, ring, y, ridgeZ, apices, rise, slot, tier) {
  const faceRing = outwardRing(ring);
  const ridge = (p) => [Math.min(apices[1], Math.max(apices[0], p[0])), y + rise, ridgeZ];
  for (let i = 0; i < faceRing.length; i++) {
    const [a, b] = [faceRing[i], faceRing[(i + 1) % faceRing.length]];
    const [ra, rb] = [ridge(a), ridge(b)],
      A = xz(a, y),
      B = xz(b, y);
    const tone = slot === 'darkRoof' ? darkRoof : clay[i % clay.length];
    tri(out, slot, A, B, ra, tone);
    if (Math.abs(rb[0] - ra[0]) > 0.00001) tri(out, slot, B, rb, ra, tone);
    const face = wallFace(a, b);
    if (tier === 0) {
      quad4(
        out,
        'gutter',
        face.P(0, y - 0.11, 0.06),
        face.P(face.length, y - 0.11, 0.06),
        face.P(face.length, y + 0.015, 0.06),
        face.P(0, y + 0.015, 0.06),
        iron,
      );
    } else
      fbox(out, 'gutter', face, 0, face.length, y - 0.105, y + 0.016, 0, 0.124, iron, {
        bottom: false,
      });
    if (tier >= 2 && face.length > 3.5)
      fbox(out, 'stone', face, 0.03, face.length - 0.03, y - 0.27, y - 0.119, 0, 0.112, cream, {
        bottom: false,
      });
  }
  if (tier >= 1 && apices[1] > apices[0])
    beam(
      out,
      slot,
      [apices[0], y + rise, ridgeZ],
      [apices[1], y + rise, ridgeZ],
      0.16,
      0.16,
      slot === 'darkRoof' ? darkRoof : clay[1],
    );
}

function simpleWindow(out, F, u, y, w, h, tier, kind = 'open') {
  const detailed = tier >= 2;
  if (kind === 'shutter') {
    const left = u - w * 0.91,
      right = u + w * 0.91;
    if (detailed)
      fbox(out, 'wood', F, left, right, y - 0.04, y + h + 0.035, 0.013, 0.057, shutter, {
        bottom: false,
      });
    else
      quad4(
        out,
        'wood',
        F.P(left, y - 0.04, 0.057),
        F.P(right, y - 0.04, 0.057),
        F.P(right, y + h + 0.035, 0.057),
        F.P(left, y + h + 0.035, 0.057),
        shutter,
      );
  } else if (tier === 1) {
    quad4(
      out,
      'stone',
      F.P(u - w / 2 - 0.085, y - 0.085, 0.01),
      F.P(u + w / 2 + 0.085, y - 0.085, 0.01),
      F.P(u + w / 2 + 0.085, y + h + 0.085, 0.01),
      F.P(u - w / 2 - 0.085, y + h + 0.085, 0.01),
      cream,
    );
  }
  opening(out, F, u, y, w, h, {
    glassSlot: 'glass',
    frameSlot: kind === 'shutter' ? 'wood' : 'stone',
    glass: kind === 'shutter' ? shadow : glass,
    frame: kind === 'shutter' ? shutter : cream,
    frameWidth: detailed ? 0.105 : 0,
    frameDepth: 0.092,
    d: kind === 'shutter' ? 0.062 : 0.02,
    sill: detailed,
    mullions: tier >= 2 ? 1 : 0,
    transoms: tier >= 3 ? 1 : 0,
    mullionColor: kind === 'shutter' ? shutter : brown,
  });
}

function archedBay(out, F, u, base, width, height, tier, paint, glassDepth = 0.019) {
  opening(out, F, u, base, width, height, {
    head: 'round',
    glassSlot: 'glass',
    frameSlot: 'wood',
    glass,
    frame: paint,
    frameWidth: tier >= 1 ? 0.093 : 0.052,
    frameDepth: 0.088,
    sill: false,
    d: glassDepth,
  });
  const spring = base + height - width / 2;
  if (tier === 0) return;
  const mid = F.P(u, spring, 0.087);
  for (const t of roundArch(width / 2, tier >= 2 ? 8 : 4).slice(1, -1)) {
    beam(out, 'wood', mid, F.P(u + t[0], spring + t[1], 0.087), 0.045, 0.045, paint);
  }
  const cols = tier >= 2 ? 3 : 2;
  for (let i = 1; i < cols; i++) {
    const x = u + width * (i / cols - 0.5);
    fbox(out, 'wood', F, x - 0.027, x + 0.027, base, spring, 0.042, 0.101, paint, {
      bottom: false,
    });
  }
  for (const ratio of tier >= 2 ? [0.27, 0.52, 0.76, 1] : [0.52, 1]) {
    const y = base + (spring - base) * ratio;
    fbox(out, 'wood', F, u - width / 2, u + width / 2, y - 0.027, y + 0.027, 0.042, 0.097, paint, {
      bottom: false,
    });
  }
}

function thresholds(out, F, u, width, top, tier, landing) {
  const count = tier === 0 ? 1 : 4;
  const surface = (depth) => {
    if (landing) {
      const [near, far] = landing;
      const t = (depth - near.depth) / (far.depth - near.depth);
      return near.elevation + (far.elevation - near.elevation) * t - site.terrainDatum;
    }
    const [x, , z] = F.P(u, 0, depth);
    return grade(x, z);
  };
  const rise = top - surface(0.36 + (count - 1) * 0.235);
  for (let i = 0; i < count; i++) {
    const floor = surface(0.36 + i * 0.235) - 0.035;
    const y = top - (i / count) * rise;
    if (y > floor + 0.005)
      fbox(
        out,
        'stone',
        F,
        u - width / 2 - i * 0.07,
        u + width / 2 + i * 0.07,
        floor,
        y,
        0.064 + i * 0.235,
        0.42 + i * 0.235,
        limestone,
        { bottom: false },
      );
  }
}

function terrace(out, F, y, tier) {
  const l = F.length;
  fbox(out, 'brick', F, 0.18, l - 0.18, y - 0.52, y + 0.04, 0.03, 0.63, brick, { bottom: false });
  fbox(out, 'stone', F, 0.14, l - 0.14, y, y + 0.13, 0.03, 0.69, limestone, { bottom: false });
  if (tier === 0) return;
  fbox(out, 'stone', F, 0.19, l - 0.19, y + 0.79, y + 0.92, 0.49, 0.68, cream, { bottom: false });
  const count = Math.max(3, Math.floor(l / (tier === 1 ? 1.05 : 0.65)));
  for (let i = 0; i < count; i++) {
    const u = 0.22 + ((l - 0.44) * (i + 0.5)) / count;
    if (tier <= 2) {
      fbox(out, 'stone', F, u - 0.071, u + 0.071, y + 0.08, y + 0.81, 0.55, 0.61, cream, {
        bottom: false,
      });
    } else {
      const [x, , z] = F.P(u, 0, 0.58);
      lathe(
        out,
        'stone',
        [x, z],
        [
          [y + 0.1, 0.105, 0.105],
          [y + 0.19, 0.093, 0.093],
          [y + 0.35, 0.058, 0.058],
          [y + 0.48, 0.088, 0.088],
          [y + 0.69, 0.052, 0.052],
          [y + 0.81, 0.095, 0.095],
        ],
        5,
        cream,
      );
    }
  }
}

function prefectsHouse(out, tier) {
  const eave = 8.78;
  extrude(out, 'wall', west, -0.65, eave, house, { top: false });
  flankRoof(out, west, eave, -2.17, [-36.1, -29.0], 2.22, 'tile', tier);
  const F = frontWest;
  const u =
    (site.entrance[0] - F.origin[0]) * F.along[0] + (site.entrance[1] - F.origin[1]) * F.along[1];
  const a = F.P(u, 0, 0.14);
  const threshold = grade(a[0], a[2]) + 0.54;
  archedBay(out, F, u, threshold, 1.89, 3.8, tier, shutter, 0.066);
  thresholds(out, F, u, 2.5, threshold, tier, site.westLanding);
  for (const shift of [-0.37, -0.18, 0.18, 0.37]) {
    const x = u + F.length * shift;
    simpleWindow(out, F, x, 2.35, 1.13, 1.99, tier, 'shutter');
    simpleWindow(out, F, x, 6.16, 1.13, 1.49, tier, 'shutter');
  }
  simpleWindow(out, F, u, 6.16, 1.17, 1.47, tier, 'shutter');
  if (tier >= 1) {
    fbox(out, 'stone', F, 0.13, F.length - 0.13, 5.89, 6.04, 0, 0.092, cream, { bottom: false });
    fbox(out, 'stone', F, 0.13, F.length - 0.13, 1.09, 1.22, 0, 0.096, cream, { bottom: false });
    for (const [a, b] of [
      [0.28, u - 1.56],
      [u + 1.56, F.length - 0.28],
    ])
      terrace(
        out,
        wallFace(
          F.P(a, 0, 0.01).filter((_, i) => i !== 1),
          F.P(b, 0, 0.01).filter((_, i) => i !== 1),
        ),
        1.08,
        tier,
      );
  }
  sideWindows(out, wallFace(O[4], O[2]), [2.45, 6.35], tier, 3, true);
}

function sideWindows(out, F, levels, tier, cap = 7, shutters = false) {
  const count = Math.min(cap, Math.max(1, Math.round(F.length / 3.25)));
  for (let i = 0; i < count; i++)
    for (const y of levels) {
      const u = (F.length * (i + 0.5)) / count;
      simpleWindow(
        out,
        F,
        u,
        y,
        Math.min(1.18, F.length * 0.42),
        1.43,
        tier,
        shutters ? 'shutter' : 'open',
      );
    }
}

function linkingRange(out, ring, tier, withTerrace = true) {
  const front = wallFace(ring[0], ring.at(-1));
  const c = (ring[0][0] + ring.at(-1)[0]) / 2;
  const eave = 5.75;
  const apices = [c - 2.1, c + 2.1];
  extrude(out, 'wall', ring, -0.69, eave, warm, { top: false });
  flankRoof(out, ring, eave, -6.61, apices, 1.56, 'tile', tier);
  sideWindows(out, front, [2.36], tier, 6);
  if (withTerrace && tier >= 1) terrace(out, front, 1.22, tier);
}

function gardenPavilion(out, ring, tier, east) {
  const eave = east ? 8.4 : 7.24;
  const front = wallFace(ring[1], ring[2]);
  const center = (ring[1][0] + ring[2][0]) / 2;
  extrude(out, 'wall', ring, -0.66, eave, east ? yellow : warm, { top: false });
  flankRoof(
    out,
    ring,
    eave,
    -3.77,
    [center, center],
    east ? 1.24 : 1.03,
    east ? 'tile' : 'darkRoof',
    tier,
  );
  const half = front.length / 2,
    at = front.P(half, 0, 0.19);
  const threshold = grade(at[0], at[2]) + 0.43;
  archedBay(out, front, half, threshold, east ? 2.26 : 1.95, east ? 4.91 : 3.83, tier, brown);
  simpleWindow(out, front, half, east ? 6.37 : 5.31, 0.91, 0.94, tier);
  thresholds(out, front, half, 2.63, threshold, tier);
  for (const [a, b] of [
    [ring[0], ring[1]],
    [ring[2], ring[3]],
  ]) {
    const F = wallFace(a, b),
      u = F.length / 2;
    archedBay(out, F, u, 0.88, Math.min(F.length * 0.57, 1.92), east ? 4.3 : 3.42, tier, brown);
    simpleWindow(out, F, u, east ? 6.39 : 5.32, 0.85, 0.91, tier);
  }
  if (east && tier >= 2) {
    for (const dx of [-2.33, 2.33]) {
      const [x, , z] = front.P(half + dx, 0, 0.67);
      const base = grade(x, z);
      fbox(
        out,
        'stone',
        front,
        half + dx - 0.3,
        half + dx + 0.3,
        base - 0.082,
        base + 1.03,
        0.49,
        0.91,
        limestone,
      );
      lathe(
        out,
        'stone',
        [x, z],
        [
          [base + 1.03, 0.24, 0.24],
          [base + 1.31, 0.21, 0.21],
          [base + 1.51, 0.29, 0.29],
          [base + 1.68, 0.38, 0.38],
          [base + 1.76, 0.31, 0.31],
          [base + 2.03, 0.14, 0.14],
        ],
        tier === 2 ? 8 : 12,
        cream,
      );
    }
  }
}

function canalWall(out, frontRing, tier) {
  const [westSide, eastSide] = [frontRing[0], frontRing.at(-1)];
  const [northWest, northEast] = [onBack(westSide), onBack(eastSide)];
  const rear = [westSide, northWest, northEast, eastSide];
  extrude(out, 'wall', rear, -0.64, 5.74, warm, { top: false });
  flankRoof(out, rear, 5.74, -10.13, [westSide[0] + 1.6, eastSide[0] - 1.6], 0.76, 'tile', tier);
  sideWindows(out, wallFace(northEast, northWest), [1.55, 3.74], tier, 4);
}

function build(sink, tier) {
  const out = withFootprintCaps(sink);
  extrude(out, 'brick', O, -0.99, 0.31, brick, { top: false });
  prefectsHouse(out, tier);
  for (const ring of [linkWest, linkMid, linkEast]) linkingRange(out, ring, tier);
  for (const [ring, east] of [
    [westPavilion, false],
    [eastPavilion, true],
  ]) {
    gardenPavilion(out, ring, tier, east);
    canalWall(out, ring.slice(-2).reverse(), tier);
  }
  if (tier >= 1) {
    for (const links of [
      [linkWest[2], linkWest[1]],
      [linkMid[2], linkMid[1]],
      [O[5], onBack(O[8])],
    ]) {
      const rear = wallFace(...links);
      sideWindows(out, rear, [1.55, 3.74], tier, 5);
    }
    const back = wallFace(onBack(O[16]), O[4]);
    sideWindows(out, back, [2.45, 6.12], tier, 5, true);
  }
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
