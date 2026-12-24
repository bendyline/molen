// Skyline geometry sha256:0b2f4f0fe544a7635ca1fc94125884a64d7ec51e37fe45c24015ab95e6ee4dd1
import { venueModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-venues-models.mjs';

const model = venueModels.find(({ id }) => id === 'sphere_las_vegas');

export function buildSkyline(out) {
  model.build(out, false);
}
