import { cornishHeritageGeometry } from '../../../../../structure-catalog/cornish-heritage-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outwardLevels } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const { surfaces, buildSkyline, buildDistrict, buildStreet, buildCloseup, buildMaster } =
  outwardLevels(cornishHeritageGeometry(site), { ground: ['grass', 'rubble'] });
