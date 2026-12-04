// Skyline geometry sha256:72118fb4ae622c9eeae1ba7cdad29eac8736b63611b4c5eb649db0e07584bd20
import { southModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-south-models.mjs';

const model = southModels.find(({ id }) => id === 't_mobile_arena');

export function buildSkyline(out) {
  model.build(out, false);
}
