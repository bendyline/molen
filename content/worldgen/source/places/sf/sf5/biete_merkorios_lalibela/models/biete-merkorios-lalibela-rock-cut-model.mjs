import {
  buildLalibela,
  surfaces,
} from '../../../../../structure-catalog/lalibela-rock-hewn-churches.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export { surfaces };
export const buildSkyline = outward((out) => buildLalibela(out, site, 0), { ground: ['earth', 'rock'], grade: -8 });
export const buildDistrict = outward((out) => buildLalibela(out, site, 1), { ground: ['earth', 'rock'], grade: -8 });
export const buildStreet = outward((out) => buildLalibela(out, site, 2), { ground: ['earth', 'rock'], grade: -8 });
export const buildCloseup = outward((out) => buildLalibela(out, site, 3), { ground: ['earth', 'rock'], grade: -8 });
export const buildMaster = buildCloseup;
