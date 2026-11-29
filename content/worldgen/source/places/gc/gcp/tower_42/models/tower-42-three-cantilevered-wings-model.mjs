import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  lathe,
  outwardRing,
  rgb,
  ribbon,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { glassWall } from '../../../../../structure-catalog/curtain-wall-landmark-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  glass: { slot: 'window', graph: 'storefront', roughness: 0.58 },
  frame: { slot: 'trim', graph: 'metal_painted', roughness: 0.86 },
  stone: { slot: 'wall', graph: 'stone_granite', roughness: 0.93 },
  metal: { slot: 'trim', graph: 'metal_stainless_beadblasted', roughness: 0.77 },
  roof: { slot: 'roof', graph: 'concrete_panel', roughness: 0.94 },
};
const y = site.grade;
const C = {
  stone: rgb('79776d'),
  dark: rgb('4b4c43'),
  metal: rgb('9b9c91'),
  pane: rgb('546168'),
  deck: rgb('827f72'),
};
function block(out, ring, bottom, head, detail, tower) {
  extrude(out, 'frame', ring, bottom, head, C.dark, { topSlot: 'roof', topColor: C.deck });
  const edges = outwardRing(ring),
    top = head - (tower ? 2.23 : 1.42),
    base = bottom + (tower ? 1.83 : 0.82);
  for (const [i, p] of edges.entries()) {
    const W = wallFace(p, edges[(i + 1) % edges.length]);
    if (W.length < 0.37) continue;
    const d = Math.min(0.07, W.length * 0.05);
    glassWall(
      out,
      'glass',
      [
        W.P(d, base, 0.023),
        W.P(W.length - d, base, 0.023),
        W.P(W.length - d, top, 0.023),
        W.P(d, top, 0.023),
      ],
      tower ? 2.15 : 2.68,
      tower ? 3.85 : 3.5,
      C.pane,
    );
    if (detail) {
      fbox(out, 'metal', W, 0, W.length, base - 0.27, base + 0.02, 0.003, 0.11, C.metal);
      fbox(out, 'metal', W, 0, W.length, top - 0.1, top + 0.22, 0.003, 0.12, C.metal);
    }
    if (detail >= 2 && tower && W.length > 3) {
      for (let u = 3.2; u < W.length - 0.42; u += 3.42)
        fbox(out, 'frame', W, u - 0.093, u + 0.093, base, top, 0.018, 0.1, C.dark);
    }
  }
}
function build(output, detail) {
  const out = withFootprintCaps(output);
  extrude(out, 'stone', site.inscribed, site.foundation, y + 28.6, C.stone);
  block(out, site.podium, site.foundation, y + 12, detail, false);
  const h = y + site.top;
  block(out, site.core, y + 12.02, h, detail, true);
  for (const wing of site.wings) {
    block(out, wing.ring, y + wing.start, y + wing.height, detail, true);
    if (detail > 1)
      ribbon(out, 'frame', wing.ring, y + wing.height - 1.41, y + wing.height - 0.18, C.dark, {
        offset: 0.13,
      });
  }
  if (detail) {
    const edges = outwardRing(site.core);
    ribbon(out, 'metal', edges, h - 0.36, h + 0.13, C.metal, { offset: 0.114 });
    const plant =
      detail === 1
        ? [[-3.3, -1.6]]
        : [
            [-3.3, -1.6],
            [2.05, -1.8],
            [-2, 3.38],
            [1.56, 3.47],
          ];
    for (const [a, b] of plant) {
      const p = site.origin.map((c, i) => c + site.axis[i] * a + site.cross[i] * b);
      lathe(
        out,
        'frame',
        p,
        [
          [h + 0.03, 1.16, 1.16],
          [h + 0.61, 1.16, 1.16],
        ],
        detail >= 2 ? 12 : 8,
        C.dark,
      );
      lathe(
        out,
        'metal',
        p,
        [
          [h + 0.63, 0.97, 0.97],
          [h + 0.7, 0.84, 0.84],
        ],
        detail >= 2 ? 12 : 8,
        C.metal,
      );
    }
  }
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
