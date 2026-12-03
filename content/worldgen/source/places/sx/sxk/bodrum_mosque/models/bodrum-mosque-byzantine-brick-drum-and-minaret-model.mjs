import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  gableRoof,
  lathe,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick_longformat', roughness: 0.97 },
  trim: { slot: 'trim', graph: 'brick_flemish', roughness: 0.93 },
  stone: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.95 },
  roof: { slot: 'roof', graph: 'metal_painted', roughness: 0.88 },
  glass: { slot: 'window', graph: 'window_punched', roughness: 0.79 },
};
const C = {
  brick: rgb('9b624f'),
  warm: rgb('ad7157'),
  frame: rgb('af7d63'),
  stone: rgb('bbb09b'),
  roof: rgb('626464'),
  glass: rgb('626963'),
};
const g = site.grade;
const F = (u, v) => site.origin.map((p, i) => p + u * site.axis[i] + v * site.cross[i]);

function arch(out, W, u, base, w, h, detail) {
  const r = w * 0.5,
    spring = base + h - r;
  const profile = (a, extra, d) =>
    W.P(u + (r + extra) * Math.cos(a), spring + (r + extra) * Math.sin(a), d);
  quad4(
    out,
    'glass',
    W.P(u - r, base, 0.043),
    W.P(u + r, base, 0.043),
    W.P(u + r, spring, 0.043),
    W.P(u - r, spring, 0.043),
    C.glass,
  );
  const segments = detail > 1 ? 12 : 7;
  for (let k = 0; k < segments; k++) {
    const a = (k * Math.PI) / segments,
      b = ((k + 1) * Math.PI) / segments;
    tri(out, 'glass', W.P(u, spring, 0.045), profile(a, 0, 0.044), profile(b, 0, 0.044), C.glass);
    const lip = detail > 1 ? 0.22 : 0.15;
    quad4(
      out,
      'trim',
      profile(a, 0, 0.092),
      profile(a, lip, 0.092),
      profile(b, lip, 0.092),
      profile(b, 0, 0.092),
      C.frame,
    );
  }
}

function facade(out, level) {
  const ring = outwardRing(site.outline);
  for (const [i, p] of ring.entries()) {
    const W = wallFace(p, ring[(i + 1) % ring.length]);
    if (W.length < 2.5) continue;
    const count = Math.max(1, Math.round(W.length / 4.35));
    for (let j = 0; j < count; j++) {
      const u = (W.length * (j + 0.5)) / count;
      if (level) arch(out, W, u, g + 0.88, Math.min(1.35, (W.length / count) * 0.5), 2.69, level);
      if (level > 1)
        arch(out, W, u, g + 4.29, Math.min(0.89, (W.length / count) * 0.39), 1.31, level);
      if (j > 0 || count === 1) {
        const [x, , z] = W.P(count === 1 ? 0.21 : (W.length * j) / count, 0, 0.08);
        lathe(
          out,
          'brick',
          [x, z],
          [
            [g - 0.21, 0.32, 0.32],
            [g + 5.75, 0.3, 0.3],
          ],
          level ? 10 : 5,
          C.warm,
        );
      }
    }
    if (level) fbox(out, 'trim', W, 0.03, W.length - 0.03, g + 3.82, g + 3.96, 0, 0.08, C.frame);
  }
}

function build(output, detail) {
  const out = withFootprintCaps(output);
  extrude(out, 'brick', site.outline, site.foundation, g + 6.23, C.brick, {
    topSlot: 'roof',
    topColor: C.roof,
  });
  extrude(out, 'brick', site.annex, g + 5.9, g + 7.11, C.warm, {
    topSlot: 'roof',
    topColor: C.roof,
  });
  gableRoof(out, 'roof', F(2.42, 5.42), F(13.39, 5.42), 7.08, g + 6.96, g + 7.95, C.roof, {
    overhang: 0.095,
    endSlot: 'brick',
    endColor: C.warm,
  });
  facade(out, detail);
  const sides = detail === 0 ? 8 : detail === 1 ? 12 : 24;
  const drum = [
    [7.56, 2.71],
    [7.93, 2.61],
    [10.93, 2.58],
    [11.24, 2.75],
  ].map(([y, r]) => [g + y, r, r]);
  lathe(out, 'brick', site.drum, drum, sides, C.warm);
  const dome = [
    [11.2, 2.72],
    [11.69, 2.53],
    [12.27, 1.67],
    [12.62, 0.18],
    [12.66, 0.025],
  ];
  lathe(
    out,
    'roof',
    site.drum,
    dome.map(([y, r]) => [g + y, r, r]),
    sides,
    C.roof,
    { capBottom: true },
  );
  if (detail) {
    const rim = Array.from({ length: 8 }, (_, i) => {
      const a = (-i * Math.PI) / 4;
      return [site.drum[0] + 2.6 * Math.cos(a), site.drum[1] + 2.6 * Math.sin(a)];
    });
    for (let i = 0; i < 8; i++) {
      const radial = rim[i],
        next = rim[(i + 1) % 8];
      const W = wallFace(radial, next);
      // Project the narrow arched panels from the actual drum face.
      const face = wallFace(
        [radial[0] + W.normal[0] * 0.207, radial[1] + W.normal[1] * 0.207],
        [next[0] + W.normal[0] * 0.207, next[1] + W.normal[1] * 0.207],
      );
      arch(out, face, face.length * 0.5, g + 8.33, 0.53, 1.88, detail);
    }
  }
  const shaft = [
    [-0.62, 1.03],
    [2.69, 1.03],
    [3.25, 0.59],
    [13.53, 0.565],
    [14.15, 0.86],
    [14.63, 0.83],
    [14.7, 0.515],
    [16.32, 0.495],
    [16.53, 0.55],
  ].map(([y, r]) => [g + y, r, r]);
  lathe(out, 'stone', site.shaft, shaft, detail ? 14 : 8, C.stone);
  const spire = [
    [16.46, 0.53],
    [17.92, 0.27],
    [19.57, 0.045],
    [19.83, 0.023],
  ].map(([y, r]) => [g + y, r, r]);
  lathe(out, 'roof', site.shaft, spire, detail ? 14 : 8, C.roof, { capBottom: true });
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
