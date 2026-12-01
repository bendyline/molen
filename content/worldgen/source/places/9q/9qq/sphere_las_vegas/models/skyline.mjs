// Skyline geometry sha256:52811556b54cbd076e7cf7900e797dfc481636a95dee5950fcf05d658eff18aa
import { venueModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-venues-models.mjs';

const model = venueModels.find(({ id }) => id === 'sphere_las_vegas');

export function buildSkyline(out) {
  model.build(out, false);
}
