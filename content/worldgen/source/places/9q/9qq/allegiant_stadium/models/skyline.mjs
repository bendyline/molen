// Skyline geometry sha256:a3df9daa56fcdecbf626f21e64594102ae9584294ff269b9940e653b99237ed8
import { southModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-south-models.mjs';

const model = southModels.find(({ id }) => id === 'allegiant_stadium');

export function buildSkyline(out) {
  model.build(out, false);
}
