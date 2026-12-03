import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  lathe,
  opening,
  outwardRing,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.93 },
  column: { slot: 'trim', graph: 'stone_travertine', roughness: 0.88 },
  base: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.95 },
  roof: { slot: 'roof', graph: 'metal_painted', roughness: 0.79 },
  window: { slot: 'window', graph: 'window_punched', roughness: 0.58 },
};
const C = {
  yellow: rgb('d4b27a'),
  white: rgb('e9ddc7'),
  stone: rgb('b4a592'),
  roof: rgb('c0c7c6'),
  window: rgb('51585a'),
};
const grade = site.grade;
const pt = (u, v) => site.origin.map((x, i) => x + site.axis[i] * u + site.cross[i] * v);
const uOf = (p) => p.reduce((s, v, axis) => s + (v - site.origin[axis]) * site.axis[axis], 0);

function profile(out, ring, detail) {
  for (const [i, p] of ring.entries()) {
    const W = wallFace(p, ring[(i + 1) % ring.length]);
    const l = W.length;
    if (l < 0.34) continue;
    fbox(out, 'base', W, 0, l, grade - 0.04, grade + 0.64, 0, 0.17, C.stone);
    fbox(out, 'column', W, 0, l, grade + 11.89, grade + 12.34, 0, 0.27, C.white);
    if (!detail || l < 3.1) continue;
    const bays = Math.max(1, Math.round(l / 5.16));
    for (let j = 0; j < bays; j++) {
      const u = (l * (j + 0.5)) / bays;
      for (const [h, height, width] of [
        [2.06, 3.16, 1.83],
        [7.14, 2.48, 1.64],
      ]) {
        if (detail === 1) {
          quad4(
            out,
            'window',
            W.P(u - width / 2, grade + h, 0.05),
            W.P(u + width / 2, grade + h, 0.05),
            W.P(u + width / 2, grade + h + height, 0.05),
            W.P(u - width / 2, grade + h + height, 0.05),
            C.window,
          );
        } else {
          opening(out, W, u, grade + h, width, height, {
            d: 0.05,
            glassSlot: 'window',
            glass: C.window,
            frameSlot: 'column',
            frame: C.white,
            frameWidth: 0.17,
            frameDepth: 0.14,
            sill: true,
          });
        }
      }
      if (detail > 2) {
        fbox(out, 'column', W, u - 1.1, u + 1.1, grade + 5.49, grade + 5.71, 0.0, 0.16, C.white);
        if (j) {
          const edge = (l * j) / bays;
          fbox(
            out,
            'column',
            W,
            edge - 0.14,
            edge + 0.14,
            grade + 0.65,
            grade + 11.95,
            0.0,
            0.16,
            C.white,
          );
        }
      }
    }
  }
}

function colonnade(out, detail) {
  const n = detail === 0 ? 7 : detail === 1 ? 10 : 16;
  for (const v of [3.7, 10.85]) {
    for (let i = 0; i < 8; i++) {
      const u = -17.1 + 4.92 * i;
      const center = pt(u, v);
      const shaft =
        detail < 2
          ? [
              [0.54, 0.69],
              [0.96, 0.6],
              [10.14, 0.43],
              [11.11, 0.68],
            ]
          : [
              [0.54, 0.78],
              [0.76, 0.78],
              [0.92, 0.65],
              [1.14, 0.58],
              [4.5, 0.55],
              [9.83, 0.46],
              [10.04, 0.52],
              [10.43, 0.65],
              [10.75, 0.65],
              [10.9, 0.76],
              [11.11, 0.77],
            ];
      lathe(
        out,
        'column',
        center,
        shaft.map(([y, r]) => [grade + y, r, r]),
        n,
        C.white,
      );
    }
  }
  extrude(out, 'base', site.portico, grade - 0.35, grade + 0.54, C.stone);
  extrude(out, 'column', site.portico, grade + 11.09, grade + 12.39, C.white);
  const front = wallFace(...outwardRing(site.portico).slice(2));
  if (front.length > 20)
    fbox(out, 'column', front, 0, front.length, grade + 11.79, grade + 12.19, 0, 0.3, C.white);
}

function build(output, detail) {
  const out = withFootprintCaps(output);
  for (const [ring, ...holes] of site.masonry) {
    extrude(out, 'wall', ring, grade - 0.67, grade + 12.31, C.yellow, { holes });
    if (detail || ring.length < 28) profile(out, outwardRing(ring), detail);
  }
  for (const [i, patches] of site.roofPatches.entries()) {
    for (const [ring, ...holes] of patches) {
      const roof = (p) => {
        const delta = Math.abs(uOf(p) - (i === 0 ? -56 : i === 2 ? 60 : 0));
        const rise = i === 1 ? 1.18 : 2.49;
        return grade + 12.42 + rise * Math.max(0, 1 - delta / (i === 1 ? 45 : 17));
      };
      if (!out.addCap('roof', 'metric:uv', ring, holes, roof, [0, 1, 0], (p) => p, C.roof))
        throw new Error('Alexander Palace roof cap is empty');
    }
  }
  colonnade(out, detail);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
