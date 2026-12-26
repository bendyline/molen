// Skyline geometry sha256:4e509b46e607e6f4de9723feb02524986ab2df9419760ffab5227cdf555b3fde
import { northModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-north-models.mjs';

const model = northModels.find(({ id }) => id === 'hilton_grand_vacations_las_vegas_strip');

export function buildSkyline(out) {
  model.build(out, false);
}

export function buildDistrict(out) {
  model.build(out, 2);
}
