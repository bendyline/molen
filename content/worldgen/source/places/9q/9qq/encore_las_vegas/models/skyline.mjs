// Skyline geometry sha256:eed4a23b6b84d86782d410813a21f124c59d8929ace496ba7b972684fb621c8d
import { venueModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-venues-models.mjs';

const model = venueModels.find(({ id }) => id === 'encore_las_vegas');

export function buildSkyline(out) {
  model.build(out, false);
}
