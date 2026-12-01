// Skyline geometry sha256:cb1ed20c46c54852a1a92b1a9671b45c630bdd0fadec0c7d248bfea417e66467
import { northModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-north-models.mjs';

const model = northModels.find(({ id }) => id === 'hilton_grand_vacations_las_vegas_strip');

export function buildSkyline(out) {
  model.build(out, false);
}
