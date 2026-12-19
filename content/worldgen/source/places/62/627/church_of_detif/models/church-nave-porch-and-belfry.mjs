import { chileanTimberChurch } from '../../../../../structure-catalog/chiloe-church-geometry.mjs';
import plan from '../church-plan.json' with { type: 'json' };
import { outwardLevels } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const { surfaces, buildSkyline, buildDistrict, buildStreet, buildCloseup, buildMaster } =
  outwardLevels(chileanTimberChurch(plan), { grade: -2 });
