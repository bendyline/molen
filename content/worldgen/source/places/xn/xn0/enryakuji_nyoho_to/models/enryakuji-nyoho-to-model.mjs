import {
  buildHiei,
  surfaces,
} from '../../../../../structure-catalog/enryakuji-timber-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export { surfaces };
// The hall kit gives each hall entrance steps; the upper storey stands on the lower roof and has none.
const upper = site.halls[1];
const isUpperStep = (slot, ring) =>
  slot === 'stone' &&
  ring.every(([, y]) => y > upper.foundation) &&
  ring.some(
    ([x, , z]) =>
      (x - upper.center[0]) * upper.cross[0] + (z - upper.center[1]) * upper.cross[1] >
      upper.ext[1][1] + 0.1,
  );
const pagoda = (out, level) =>
  buildHiei(
    {
      ...out,
      addQuad: (slot, ref, ring, ...rest) =>
        isUpperStep(slot, ring) ? undefined : out.addQuad(slot, ref, ring, ...rest),
    },
    site,
    level,
  );
export const buildSkyline = outward((out) => pagoda(out, 0), { grade: -2 });
export const buildDistrict = outward((out) => pagoda(out, 1), { grade: -2 });
export const buildStreet = outward((out) => pagoda(out, 2), { grade: -2 });
export const buildCloseup = outward((out) => pagoda(out, 3), { grade: -2 });
export const buildMaster = buildCloseup;
