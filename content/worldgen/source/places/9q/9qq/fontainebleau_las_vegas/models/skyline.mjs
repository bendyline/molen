// Skyline geometry sha256:53fb80d4ad066c5c25fa6731d6200ada9f0c42868c37bbf45a8d7dede935fb13
import { northModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-north-models.mjs';

const model = northModels.find(({ id }) => id === 'fontainebleau_las_vegas');

export function buildSkyline(out) {
  model.build(out, false);
}

export function buildDistrict(out) {
  model.build(out, 'district');
}
