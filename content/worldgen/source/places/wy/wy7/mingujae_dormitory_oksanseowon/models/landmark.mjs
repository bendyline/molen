import site from '../site-controls.json' with { type: 'json' };
import { dormitoryLevels } from './court-dormitory.mjs';

export { surfaces } from './court-dormitory.mjs';

export const { buildSkyline, buildDistrict, buildStreet, buildCloseup, buildMaster } =
  dormitoryLevels(site);
