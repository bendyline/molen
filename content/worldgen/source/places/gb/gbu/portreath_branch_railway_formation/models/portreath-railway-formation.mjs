import { portreathRailwayFormation } from '../../../../../structure-catalog/portreath-railway-formation.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outwardLevels } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const { surfaces, buildSkyline, buildDistrict, buildStreet, buildCloseup, buildMaster } =
  outwardLevels(portreathRailwayFormation(site.formation.sections), { ground: ['trackbed'], grade: -6 });
