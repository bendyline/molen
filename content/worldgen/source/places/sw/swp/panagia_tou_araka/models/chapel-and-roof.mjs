// Panagia tou Araka
import { churchRecipe } from '../../../../../structure-catalog/troodos-church-geometry.mjs';
import { churchTerrace } from '../../../../../structure-catalog/troodos-church-terrace.mjs';
import plan from '../church-plan.json' with { type: 'json' };
import { outwardLevels } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

// The raised ridge's window belongs in the ridge's own wall, in the strip of it that shows between
// the two roofs; it stood loose on the tiles in front.
const church = churchRecipe({
  ...plan,
  openings: plan.openings.map((row) =>
    row[3] > 5 ? [row[0], -0.21, row[2], 5.93, row[4], 0.22, row[6]] : row,
  ),
});

export const { surfaces, buildSkyline, buildDistrict, buildStreet, buildCloseup, buildMaster } =
  outwardLevels(churchTerrace(church, plan.terrace), { ground: ['court', 'cut', 'masonry'], grade: -4 });
