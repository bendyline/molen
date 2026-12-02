// Skyline geometry sha256:ecabf05b30ff31e0303731210e171eefa897c99352618dea4082d6d90a24cdc2
import { southModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-south-models.mjs';

const model = southModels.find(({ id }) => id === 'excalibur_hotel_casino');

export function buildSkyline(out) {
  model.build(out, false);
}
