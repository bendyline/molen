import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  opening,
  outwardRing,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import {
  glassWall,
  glazedLoft,
} from '../../../../../structure-catalog/curtain-wall-landmark-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  glass: { slot: 'window', graph: 'window_grid', roughness: 0.58 },
  facade: { slot: 'window', graph: 'glass_frit_triangular', roughness: 0.55 },
  capping: { slot: 'trim', graph: 'metal_stainless_beadblasted', roughness: 0.69 },
  terrace: { slot: 'roof', graph: 'concrete_panel', roughness: 0.91 },
  podium: { slot: 'wall', graph: 'stone_travertine', roughness: 0.93 },
  dark: { slot: 'door', localRef: 'recessed-entrance', roughness: 0.63 },
};
const C = {
  glass: [rgb('56726c'), rgb('526c69'), rgb('627974')],
  silver: rgb('aeb3a8'),
  roof: rgb('86908a'),
  stone: rgb('b4a28b'),
  door: rgb('43504c'),
};
const Y = site.grade;
const style = {
  slot: 'glass',
  frame: 'capping',
  colors: C.glass,
  bay: 2.36,
  floor: 3.98,
  frameColor: C.silver,
};

function podium(out, detail) {
  for (const p of site.podiums) {
    const ring = outwardRing(p.ring),
      top = Y + p.height;
    extrude(out, 'podium', ring, site.foundation, top, C.stone, {
      topSlot: 'terrace',
      topColor: C.roof,
    });
    if (!detail) continue;
    for (const [i, a] of ring.entries()) {
      const W = wallFace(a, ring[(i + 1) % ring.length]);
      if (W.length < 3.02) continue;
      glassWall(
        out,
        'facade',
        [
          W.P(0.27, Y + 2.82, 0.024),
          W.P(W.length - 0.27, Y + 2.82, 0.024),
          W.P(W.length - 0.27, top - 1.21, 0.024),
          W.P(0.27, top - 1.21, 0.024),
        ],
        2.99,
        3.16,
        C.glass[0],
      );
      fbox(out, 'capping', W, 0, W.length, top - 0.61, top + 0.124, -0.19, 0.055, C.silver);
      if (detail > 1 && W.length > 7) {
        opening(out, W, W.length * 0.5, Y + 0.18, Math.min(4.12, W.length * 0.63), 3.45, {
          d: 0.058,
          glassSlot: 'dark',
          glass: C.door,
          frameSlot: 'capping',
          frame: C.silver,
          frameWidth: 0.16,
          frameDepth: 0.14,
          sill: false,
          mullions: 1,
          transoms: 1,
        });
      }
    }
  }
}

function highRise(out, detail) {
  const tower = outwardRing(site.tower),
    center = site.origin;
  extrude(out, 'podium', tower, site.foundation, Y + 10.04, C.stone);
  const layers =
    detail === 0
      ? [
          [Y + 10, 1, 1],
          [Y + 251, 0.961, 0.981],
          [Y + 289, 0.799, 0.743],
          [Y + site.tip, 0.545, 0.567],
        ]
      : [
          [Y + 10, 1, 1],
          [Y + 29, 1, 1],
          [Y + 168, 0.993, 0.994],
          [Y + 244, 0.967, 0.976],
          [Y + 253, 0.922, 0.94],
          [Y + 285, 0.811, 0.763],
          [Y + 294, 0.741, 0.686],
          [Y + site.tip, 0.548, 0.565],
        ];
  const roof = glazedLoft(out, tower, center, layers, style, detail);
  extrude(out, 'terrace', roof, Y + site.tip - 0.38, Y + site.tip, C.roof);
  if (detail) {
    const shell = tower;
    for (const [i, anchor] of shell.entries()) {
      const W = wallFace(anchor, shell[(i + 1) % shell.length]);
      if (W.length < 7.19) continue;
      const u = W.length * 0.48;
      const post = (x) => {
        const p = W.P(x, Y + 10.03, 0.083);
        return [
          p,
          [center[0] + 0.967 * (p[0] - center[0]), Y + 244, center[1] + 0.976 * (p[2] - center[1])],
        ];
      };
      const [a, d] = post(u - 0.229),
        [b, c] = post(u + 0.229);
      quad4(out, 'capping', a, b, c, d, C.silver);
    }
  }
}

function build(output, detail) {
  const out = withFootprintCaps(output);
  podium(out, detail);
  highRise(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
