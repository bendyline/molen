// Skyline geometry sha256:ac2d274849b213b684829b56beb73b67efd46facc95677359e889f85dc3b59bf
import { venueModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-venues-models.mjs';

const model = venueModels.find(({ id }) => id === 'the_palazzo_las_vegas');

export function buildSkyline(out) {
  model.build(out, false);
}
