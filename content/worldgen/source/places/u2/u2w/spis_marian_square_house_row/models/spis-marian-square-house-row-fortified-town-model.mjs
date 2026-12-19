import {
  buildSpisFortifiedTown,
  surfaces,
} from '../../../../../structure-catalog/spis-fortified-town-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export { surfaces };

// Some houses have set-back walls that meet their roof above the eaves: carry every wall up to the roof.
const row = {
  ...site,
  ranges: site.ranges.map((house) => ({
    ...house,
    panels: house.panels.map((panel) => ({ ...panel, fillEdges: true })),
  })),
};
export const buildSkyline = outward((out) => buildSpisFortifiedTown(out, row, 0), { grade: -3 });
export const buildDistrict = outward((out) => buildSpisFortifiedTown(out, row, 1), { grade: -3, maxTriangles: 4000 });
export const buildStreet = outward((out) => buildSpisFortifiedTown(out, row, 2), { grade: -3, maxTriangles: 16000 });
export const buildCloseup = outward((out) => buildSpisFortifiedTown(out, row, 3), { grade: -3 });
export const buildMaster = buildCloseup;
