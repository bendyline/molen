import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  opening,
  outwardRing,
  quad4,
  rgb,
  ribbon,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  granite: { slot: 'wall', graph: 'stone_granite', roughness: 0.95 },
  marble: { slot: 'wall', graph: 'stone_marble', roughness: 0.9 },
  pale: { slot: 'trim', graph: 'stone_limestone', roughness: 0.86 },
  glass: { slot: 'window', graph: 'window_punched', roughness: 0.62 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.88 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.78 },
};
const C = {
  base: rgb('978e84'),
  wall: rgb('a4a298'),
  pilaster: rgb('c1b8ad'),
  trim: rgb('c4bfb4'),
  glass: rgb('5b605c'),
  roof: rgb('73807a'),
  clock: rgb('3e443e'),
  face: rgb('ccc1aa'),
};
const y = site.grade;
const upper = y + 22.9;
function facade(out, ring, detail, away) {
  for (const [i, p] of ring.entries()) {
    const W = wallFace(p, ring[(i + 1) % ring.length]);
    if (W.length < 2) continue;
    const n = Math.max(1, Math.round(W.length / (away ? 3.6 : 4.05)));
    const spacing = W.length / n;
    if (detail >= 1) {
      for (let j = 1; j < n; j++) {
        const u = j * spacing;
        const width = away ? 0.33 : 0.56;
        fbox(
          out,
          'marble',
          W,
          u - width / 2,
          u + width / 2,
          y + 6.77,
          upper - 0.6,
          -0.02,
          0.25,
          C.pilaster,
        );
        if (detail >= 2) {
          fbox(
            out,
            'pale',
            W,
            u - width * 0.76,
            u + width * 0.76,
            upper - 1.37,
            upper - 0.6,
            -0.025,
            0.38,
            C.trim,
          );
          fbox(
            out,
            'pale',
            W,
            u - width * 0.73,
            u + width * 0.73,
            y + 6.77,
            y + 7.31,
            -0.025,
            0.34,
            C.trim,
          );
        }
      }
    }
    if (!detail) continue;
    for (let j = 0; j < n; j++) {
      const u = (j + 0.5) * spacing;
      for (const [bottom, width, height] of [
        [y + 1.77, 1.25, 2.55],
        [y + 9.64, 1.62, 3.35],
        [y + 16.07, 1.4, 2.69],
      ]) {
        const w = Math.min(width, spacing * 0.61);
        if (detail === 1) {
          quad4(
            out,
            'glass',
            W.P(u - w / 2, bottom, 0.029),
            W.P(u + w / 2, bottom, 0.029),
            W.P(u + w / 2, bottom + height, 0.029),
            W.P(u - w / 2, bottom + height, 0.029),
            C.glass,
          );
          continue;
        }
        opening(out, W, u, bottom, w, height, {
          d: 0.031,
          glassSlot: 'glass',
          glass: C.glass,
          frameSlot: 'pale',
          frame: C.trim,
          frameWidth: 0.124,
          frameDepth: 0.084,
          mullions: detail === 3 ? 1 : 0,
          transoms: detail === 3 ? 1 : 0,
          sill: detail === 3,
        });
      }
    }
    if (detail >= 2 && !away && W.length > 9)
      fbox(out, 'pale', W, 0, W.length, y + 6.48, y + 6.74, -0.02, 0.3, C.trim);
  }
}

function clockAttic(out, detail) {
  extrude(out, 'pale', site.clock, upper + 0.55, upper + 5.54, C.trim, {
    topSlot: 'roof',
    topColor: C.roof,
  });
  if (!detail) return;
  const ring = outwardRing(site.clock);
  for (const [i, p] of ring.entries()) {
    const W = wallFace(p, ring[(i + 1) % ring.length]);
    if (W.length < 5) continue;
    const u = W.length / 2,
      cy = upper + 3.13,
      r = 1.1;
    for (let j = 0; j < 18; j++) {
      const a = (2 * Math.PI * j) / 18,
        b = (2 * Math.PI * (j + 1)) / 18;
      const pa = W.P(u + r * Math.cos(a), cy + r * Math.sin(a), 0.1);
      const pb = W.P(u + r * Math.cos(b), cy + r * Math.sin(b), 0.1);
      out.addTriangle(
        'pale',
        'metric:uv',
        [W.P(u, cy, 0.1), pa, pb],
        [W.normal[0], 0, W.normal[1]],
        [
          [0.5, 0.5],
          [0.5 + 0.5 * Math.cos(a), 0.5 + 0.5 * Math.sin(a)],
          [0.5 + 0.5 * Math.cos(b), 0.5 + 0.5 * Math.sin(b)],
        ],
        C.face,
      );
    }
    fbox(out, 'metal', W, u - 0.055, u + 0.055, cy - 0.06, cy + 0.66, 0.1, 0.14, C.clock);
    fbox(out, 'metal', W, u - 0.46, u + 0.05, cy - 0.046, cy + 0.047, 0.1, 0.14, C.clock);
  }
}

function build(output, detail) {
  const out = withFootprintCaps(output),
    ring = outwardRing(site.outline),
    holes = site.courts;
  extrude(out, 'granite', ring, site.foundation, y + 6.64, C.base, { holes, top: false });
  extrude(out, 'marble', ring, y + 6.64, upper, C.wall, {
    holes,
    topSlot: 'roof',
    topColor: C.roof,
  });
  ribbon(out, 'pale', ring, upper - 0.62, upper + 0.25, C.trim, { offset: 0.42 });
  ribbon(out, 'pale', ring, upper + 0.26, upper + 0.55, C.trim, { offset: 0.15 });
  facade(out, ring, detail, false);
  if (detail >= 2)
    for (const hole of holes) facade(out, outwardRing(hole).reverse(), detail - 1, true);
  clockAttic(out, detail);
}
export const buildSkyline = outward((out) => build(out, 0));
export const buildDistrict = outward((out) => build(out, 1));
export const buildStreet = outward((out) => build(out, 2));
export const buildCloseup = outward((out) => build(out, 3));
export const buildMaster = buildCloseup;
