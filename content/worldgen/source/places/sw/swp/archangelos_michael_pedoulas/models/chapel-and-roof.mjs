// Archangelos Michael, Pedoulas
import { churchRecipe } from '../../../../../structure-catalog/troodos-church-geometry.mjs';
import { churchTerrace } from '../../../../../structure-catalog/troodos-church-terrace.mjs';
import plan from '../church-plan.json' with { type: 'json' };
import { outwardLevels } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const { surfaces, buildSkyline, buildDistrict, buildStreet, buildCloseup, buildMaster } =
  outwardLevels(churchTerrace(churchRecipe(plan), plan.terrace), { ground: ['court', 'cut', 'masonry'], grade: -5 });
