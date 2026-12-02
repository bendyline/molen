// Skyline geometry sha256:c4656af0bbda0d1a8e623640134137a2ba072fc2520f18f62a0fa59c6415be1e
import { venueModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-venues-models.mjs';

const model = venueModels.find(({ id }) => id === 'the_venetian_las_vegas');

export function buildSkyline(out) {
  model.build(out, false);
}
