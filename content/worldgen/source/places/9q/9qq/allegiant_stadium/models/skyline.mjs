// Skyline geometry sha256:f628530481a7fb36a0b1fdc085a308c56232d6547e64afec0adff5b9723fa00e
import { southModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-south-models.mjs';

const model = southModels.find(({ id }) => id === 'allegiant_stadium');

export function buildSkyline(out) {
  model.build(out, false);
}
