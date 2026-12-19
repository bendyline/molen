import { dormitoryLevels } from '../../mingujae_dormitory_oksanseowon/models/court-dormitory.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outwardLevels } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export { surfaces } from '../../mingujae_dormitory_oksanseowon/models/court-dormitory.mjs';

export const { buildSkyline, buildDistrict, buildStreet, buildCloseup, buildMaster } =
  outwardLevels(dormitoryLevels(site));
