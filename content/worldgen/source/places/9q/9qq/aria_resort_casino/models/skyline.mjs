// Skyline geometry sha256:77a902f1c1546445650ed5bd68ca9d7eed7e82c9344b43bb015f26fefa53618d
import { cityCenterModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-citycenter-models.mjs';

const model = cityCenterModels.find(({ id }) => id === 'aria_resort_casino');

export function buildSkyline(out) {
  model.build(out, false);
}
