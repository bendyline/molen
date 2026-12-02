// Skyline geometry sha256:99784ef56903e038193950035c55393ff9a356bd122e53d9a902b4f4e1701780
import { northModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-north-models.mjs';

const model = northModels.find(({ id }) => id === 'hilton_grand_vacations_las_vegas_strip');

export function buildSkyline(out) {
  model.build(out, false);
}
