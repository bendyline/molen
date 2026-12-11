// Skyline geometry sha256:598be4f9a5c1917b5848c336dd30dbaf03a9085f6c1fcb6384613eee349d6df5
import { venueModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-venues-models.mjs';

const model = venueModels.find(({ id }) => id === 'caesars_palace_las_vegas');

export function buildSkyline(out) {
  model.build(out, false);
}

export function buildDistrict(out) {
  model.build(out, 1);
}

export function buildStreet(out) {
  model.build(out, 2);
}
