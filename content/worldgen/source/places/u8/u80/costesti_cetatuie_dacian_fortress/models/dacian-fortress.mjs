import { dacianFortressGeometry } from '../../../../../structure-catalog/dacian-fortress-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outwardLevels } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const { surfaces, buildSkyline, buildDistrict, buildStreet, buildCloseup, buildMaster } =
  outwardLevels(dacianFortressGeometry(site), { grade: -20 });
