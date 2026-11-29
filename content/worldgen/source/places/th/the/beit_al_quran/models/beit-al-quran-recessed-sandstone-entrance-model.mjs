import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  lathe,
  outwardRing,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { glassWall } from '../../../../../structure-catalog/curtain-wall-landmark-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  wall: { slot: 'wall', graph: 'stone_sandstone', roughness: 0.96 },
  plinth: { slot: 'foundation', graph: 'stone_travertine', roughness: 0.92 },
  trim: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.9 },
  window: { slot: 'window', graph: 'window_grid', roughness: 0.61 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.93 },
};
const C = {
  wall: rgb('c2ae8f'),
  plinth: rgb('af9f89'),
  trim: rgb('cabc9e'),
  shade: rgb('a99475'),
  glass: rgb('52615d'),
  roof: rgb('aaa496'),
};
const F = facade(site.origin, site.axis);
const y = site.grade;

function build(output, detail) {
  const out = withFootprintCaps(output);
  for (const [ring, ...holes] of site.base)
    extrude(out, 'wall', ring, site.foundation, y + 5.43, C.wall, { holes });
  extrude(out, 'wall', site.outline, y + 5.38, y + 10, C.wall, {
    topSlot: 'roof',
    topColor: C.roof,
  });
  extrude(out, 'plinth', site.portico, y - 0.33, y + 0.11, C.plinth);
  for (const u of [-4.72, 5.21]) {
    const [x, , z] = F.P(u, 0, 1.17);
    const r = 0.222;
    lathe(
      out,
      'trim',
      [x, z],
      [
        [y + 0.11, r, r],
        [y + 5.5, r, r],
      ],
      detail ? 12 : 7,
      C.trim,
    );
  }
  glassWall(
    out,
    'window',
    [
      F.P(11.1, y + 0.32, 4.707),
      F.P(-9.3, y + 0.32, 4.707),
      F.P(-9.3, y + 5.27, 4.707),
      F.P(11.1, y + 5.27, 4.707),
    ],
    3.2,
    2.68,
    C.glass,
  );
  for (const [i, p] of outwardRing(site.outline).entries()) {
    const ring = outwardRing(site.outline),
      W = wallFace(p, ring[(i + 1) % ring.length]);
    if (W.length < 3.1) continue;
    if (detail) fbox(out, 'trim', W, 0, W.length, y + 9.68, y + 9.89, -0.012, 0.087, C.shade);
  }
  if (detail) {
    fbox(out, 'trim', F, -9.41, 11.67, y + 5.67, y + 5.87, -0.16, 0, C.trim);
    fbox(out, 'trim', F, -9.41, 11.67, y + 8.51, y + 8.74, -0.14, 0, C.trim);
    const count = detail > 1 ? 21 : 10;
    for (let i = 0; i < count; i++) {
      const u = -8.83 + (i * 20.3) / count;
      fbox(out, 'trim', F, u, u + 0.53, y + 6.61, y + 6.83, -0.089, -0.037, C.shade);
      fbox(out, 'trim', F, u + 0.23, u + 0.31, y + 6.78, y + 7.17, -0.092, -0.04, C.shade);
    }
  }
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
