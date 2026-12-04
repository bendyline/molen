// Skyline geometry sha256:c608d702dcf1a26822d7314afb8844312df28e2d026ce1cec0db84d38bdf0eb6
import { venueModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-venues-models.mjs';

const model = venueModels.find(({ id }) => id === 'sphere_las_vegas');

export function buildSkyline(out) {
  model.build(out, false);
}
