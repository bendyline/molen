// Metamorfosis tou Sotiros, Palaichori
import { churchRecipe } from '../../../../../structure-catalog/troodos-church-geometry.mjs';
import plan from '../church-plan.json' with { type: 'json' };
import { outwardLevels } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const { surfaces, buildSkyline, buildDistrict, buildStreet, buildCloseup, buildMaster } =
  outwardLevels(churchRecipe(plan), { ground: ['cut'] });
