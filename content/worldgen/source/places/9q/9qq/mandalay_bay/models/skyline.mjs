// Skyline geometry sha256:41d2eebed31d083918b0708683e9e1d5a9ffa62df69044ea3c767280b02a93ef
import { southModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-south-models.mjs';

const model = southModels.find(({ id }) => id === 'mandalay_bay');

export function buildSkyline(out) {
  model.build(out, false);
}
