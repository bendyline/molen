import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  outwardRing,
  rgb,
  ribbon,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { glazedLoft } from '../../../../../structure-catalog/curtain-wall-landmark-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  glass: { slot: 'window', graph: 'window_grid', roughness: 0.53 },
  inner: { slot: 'window', graph: 'storefront', roughness: 0.65 },
  steel: { slot: 'trim', graph: 'metal_stainless_beadblasted', roughness: 0.73 },
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.94 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.88 },
};
const y = site.grade,
  light = rgb('b8c6c5'),
  silver = rgb('9faeae'),
  concrete = rgb('96958e'),
  dark = rgb('516769');
const glazing = {
  slot: 'glass',
  frame: 'steel',
  colors: [rgb('63878d'), rgb('6c868c'), rgb('7d9497')],
  bay: 2.22,
  floor: 3.88,
  frameColor: silver,
};

function build(output, detail) {
  const out = withFootprintCaps(output),
    h = y + site.top;
  for (const w of site.wings) {
    extrude(out, 'concrete', w, site.foundation, y + 3.1, concrete);
    glazedLoft(out, w, site.origin, [[y + 3.1], [h - 2.53]], glazing, detail);
    extrude(out, 'steel', w, h - 2.53, h, light, { topSlot: 'roof', topColor: silver });
    if (detail) ribbon(out, 'steel', w, h - 2.72, h - 2.48, silver, { offset: 0.07 });
  }
  glazedLoft(
    out,
    site.core,
    site.origin,
    [[y + 0.1], [h - 7.75]],
    {
      ...glazing,
      slot: 'inner',
      bay: 2.5,
      floor: 3.65,
      colors: [dark],
    },
    0,
  );
  extrude(out, 'roof', site.core, h - 7.76, h - 7.7, concrete);
  for (const bridge of site.bridges) {
    const top = y + bridge.y;
    extrude(out, 'steel', bridge.ring, top - 0.31, top + 0.15, light);
    if (detail)
      glazedLoft(
        out,
        bridge.ring,
        site.origin,
        [[top + 0.15], [top + 2.65]],
        {
          ...glazing,
          slot: 'inner',
          bay: 1.75,
          floor: 2.5,
          colors: [dark],
        },
        0,
      );
  }
  for (const p of site.podiums) {
    const top = y + p.height;
    extrude(out, 'concrete', p.ring, site.foundation, y + 1.45, concrete);
    glazedLoft(
      out,
      p.ring,
      site.origin,
      [[y + 1.45], [top - 0.62]],
      { ...glazing, bay: 2.47, floor: 3.35 },
      0,
    );
    extrude(out, 'roof', p.ring, top - 0.62, top, silver);
    if (detail >= 2) {
      const ring = outwardRing(p.ring);
      for (const [i, a] of ring.entries()) {
        const face = wallFace(a, ring[(i + 1) % ring.length]);
        if (face.length < 10) continue;
        fbox(out, 'steel', face, 0.15, face.length - 0.15, y + 4.98, y + 5.14, 0, 0.083, light);
        fbox(out, 'steel', face, 0.15, face.length - 0.15, y + 8.25, y + 8.47, 0, 0.083, silver);
      }
    }
  }
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
