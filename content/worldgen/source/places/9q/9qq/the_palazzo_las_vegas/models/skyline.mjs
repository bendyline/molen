// Skyline geometry sha256:516e236541a10d7f9d7523f272afa237ee8d8c76f0c4ea0f4a9fd56d609f8558
import { venueModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-venues-models.mjs';

const model = venueModels.find(({ id }) => id === 'the_palazzo_las_vegas');

export function buildSkyline(out) {
  model.build(out, false);
}
