import { rilaMonasteryGeometry } from '../../../../../structure-catalog/rila-monastery-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outwardLevels } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const { surfaces, buildSkyline, buildDistrict, buildStreet, buildCloseup, buildMaster } =
  outwardLevels(rilaMonasteryGeometry(site), { grade: -16 });
