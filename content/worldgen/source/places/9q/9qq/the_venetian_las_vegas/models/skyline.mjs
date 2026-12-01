// Skyline geometry sha256:13af67962b3965ad758c2f9ee1e92e3e7d6e202e0eeae7ffc098e50569161d58
import { venueModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-venues-models.mjs';

const model = venueModels.find(({ id }) => id === 'the_venetian_las_vegas');

export function buildSkyline(out) {
  model.build(out, false);
}
