// Skyline geometry sha256:28a905ea74868754bce4b2eb57e35c8178f8c644cab90bd8679dcda893211359
import { cityCenterModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-citycenter-models.mjs';

const model = cityCenterModels.find(({ id }) => id === 'marriott_grand_chateau');

export function buildSkyline(out) {
  model.build(out, false);
}
