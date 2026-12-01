// Skyline geometry sha256:37730703513e601b649bfdd5a67142e9a45c1cf186fb1d0abdaa26df846542a9
import { cityCenterModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-citycenter-models.mjs';

const model = cityCenterModels.find(({ id }) => id === 'aria_resort_casino');

export function buildSkyline(out) {
  model.build(out, false);
}
