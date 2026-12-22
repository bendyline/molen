import {
  buildSpisFortifiedTown,
  surfaces,
} from '../../../../../structure-catalog/spis-fortified-town-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export { surfaces };
// The roof stands well above the eaves over the recessed side, so its walls go on up to it there.
const tower = {
  ...site,
  ranges: site.ranges.map((range) => ({
    ...range,
    panels: range.panels.map(({ ring, plane }, i) => ({
      // The fourth panel shares the first one's corner, so no sky shows along their seam.
      ring: i === 3 ? ring.toSpliced(3, 0, range.panels[0].ring[0]) : ring,
      plane,
      fillEdges: true,
    })),
  })),
};
export const buildSkyline = outward((out) => buildSpisFortifiedTown(out, tower, 0));
export const buildDistrict = outward((out) => buildSpisFortifiedTown(out, tower, 1));
export const buildStreet = outward((out) => buildSpisFortifiedTown(out, tower, 2));
export const buildCloseup = outward((out) => buildSpisFortifiedTown(out, tower, 3));
export const buildMaster = buildCloseup;
