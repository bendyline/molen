// Skyline geometry sha256:43a2bcb00ce57fab2b0e57ec649c3f1411af0de5a47789ff45b887f000fdff38
import { venueModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-venues-models.mjs';

const model = venueModels.find(({ id }) => id === 'the_palazzo_las_vegas');

export function buildSkyline(out) {
  model.build(out, false);
}
