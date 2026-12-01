// Skyline geometry sha256:1981b0cd6eddac9beb986549cc8ab0287dc1dfe39b9896627d29bee9b0f0de14
import { southModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-south-models.mjs';

const model = southModels.find(({ id }) => id === 'mandalay_bay');

export function buildSkyline(out) {
  model.build(out, false);
}
