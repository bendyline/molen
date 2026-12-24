// Skyline geometry sha256:03d76a109aef751d7ac168a984e3b41ea2f9846db8c665d6069ccdf51e3ee5f5
import { cityCenterModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-citycenter-models.mjs';

const model = cityCenterModels.find(({ id }) => id === 'vdara_hotel_spa');

export function buildSkyline(out) {
  model.build(out, false);
}
