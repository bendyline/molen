import { outwardLevels } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { facade, quad4, rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { aqueductBuilders, surfaces } from '../../../../../structure-catalog/padre-tembleque-aqueduct.mjs';
import site from '../site-controls.json' with { type: 'json' };

export { surfaces };
export const { buildDistrict, buildStreet, buildCloseup, buildMaster } = outwardLevels(aqueductBuilders(site), {
  grade: Math.min(...site.pierBases),
});

const masonry = rgb('a59177');
const shade = rgb('8f8476');
const dressed = rgb('b8a591');

/**
 * From afar, inside 1,000 triangles for 55 bays: straight-sided arches of three pieces, the sides of
 * the piers and the crown of each arch. The shared skyline level leaves the last two out, and one saw
 * through the piers. The skyline uses two-sided stone at the haunches and the thin cap (spec.json).
 */
export function buildSkyline(out) {
  const { P } = facade(site.north, site.axis);
  const d = site.deckWidth / 2;
  const top = (u) => site.deckStart + site.deckSlope * u;
  /** A face on both sides of the arcade, from [distance, height] corners. */
  const both = (corners, color, spread = 0) => {
    for (const v of [d, -d]) {
      const at = corners.map(([u, y, low]) => P(u, y, v + (low ? Math.sign(v) * spread : 0)));
      if (v < 0) at.reverse();
      if (at.length === 3) tri(out, 'rubble', ...at, color);
      else quad4(out, 'rubble', ...at, color);
    }
  };
  site.pierBases.forEach((base, i) => {
    const [before, after] = [site.bays[i - 1], site.bays[i]];
    const left = before ? before.center + before.clearWidth / 2 : 0;
    const right = after ? after.center - after.clearWidth / 2 : site.span;
    const [a, b] = [left - (before ? 0.26 : 0), right + (after ? 0.26 : 0)];
    both([[a, base, true], [b, base, true], [right, top(right) - 0.23], [left, top(left) - 0.23]], masonry, 0.2);
    const head = (u, bay) => (bay ? bay.spring : top(u) - 0.23);
    const [h, k] = [head(left, before), head(right, after)];
    quad4(out, 'rubble', P(a, base, -d - 0.2), P(a, base, d + 0.2), P(left, h, d), P(left, h, -d), shade);
    quad4(out, 'rubble', P(b, base, d + 0.2), P(b, base, -d - 0.2), P(right, k, -d), P(right, k, d), shade);
  });
  for (const { index, center, clearWidth, rise, spring } of site.bays) {
    const half = clearWidth / 2;
    const crown = spring + rise * 0.866;
    const [a, b, c, e] = [-half, -half / 2, half / 2, half].map((x) => center + x);
    const [ta, te] = [
      [a, top(a) - 0.23],
      [e, top(e) - 0.23],
    ];
    both([[a, spring], [b, crown], ta], masonry);
    both([[b, crown], [c, crown], te, ta], masonry);
    both([[c, crown], [e, spring], te], masonry);
    // The two low end arches do without an underside, to stay inside the budget.
    if (index > 0 && index < site.bays.length - 1)
      quad4(out, 'rubble', P(c, crown, d), P(b, crown, d), P(b, crown, -d), P(c, crown, -d), shade);
  }
  const v = d + 0.036;
  const [t0, t1] = [top(0), top(site.span)];
  quad4(out, 'ashlar', P(0, t0 - 0.32, v), P(site.span, t1 - 0.32, v), P(site.span, t1, v), P(0, t0, v), dressed);
  quad4(out, 'ashlar', P(site.span, t1 - 0.32, -v), P(0, t0 - 0.32, -v), P(0, t0, -v), P(site.span, t1, -v), dressed);
  quad4(out, 'ashlar', P(0, t0, v), P(site.span, t1, v), P(site.span, t1, -v), P(0, t0, -v), dressed);
}
