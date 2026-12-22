import {
  drawArmenianMonastery,
  surfaces,
} from '../../../../../../../../content/worldgen/source/structure-catalog/armenian-monastery-geometry.mjs';
import controls from '../site-controls.json' with { type: 'json' };
import { gableRoof, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export { surfaces };
// The kit roofs a hall's annex over corners 2 to 5 of its outline. The mapped outline of the long hall
// starts one corner early for that, which laid the annex's roof across its walls at a slant, so it is
// given from its second corner on.
const site = {
  ...controls,
  parts: controls.parts.map((part) =>
    part.mainIndices
      ? {
          ...part,
          ring: [...part.ring.slice(1), part.ring[0]],
          mainIndices: part.mainIndices.map((i) => (i + part.ring.length - 1) % part.ring.length),
        }
      : part,
  ),
};
const hall = site.parts.find((part) => part.mainIndices);
/** Runs the annex's roof on into the slope of the hall's roof, so its inner end does not stand clear of it. */
function annexValley(out) {
  const [p, , , q] = hall.ring.slice(2, 6);
  const [x, z] = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  const y = hall.grade + hall.eave - 0.04;
  const width = Math.hypot(p[0] - q[0], p[1] - q[1]);
  gableRoof(out, 'roof', [x - 6, z - 0.115], [x, z], width, y, y + 0.04 + hall.rise * 0.58, rgb('817e6c'), {
    overhang: 0.19,
  });
}
function build(out, level) {
  drawArmenianMonastery(out, site, level);
  annexValley(out);
}
export const buildSkyline = outward((out) => build(out, 0), { grade: -13 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -13 });
export const buildStreet = outward((out) => build(out, 2), { grade: -13 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -13 });
export const buildMaster = buildCloseup;
