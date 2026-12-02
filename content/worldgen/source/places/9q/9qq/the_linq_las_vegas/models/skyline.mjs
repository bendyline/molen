// Skyline geometry sha256:103f3349e51fc967872b3eeba308393072671d38dc01a345740cab6661ebd540
import { centerModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-center-models.mjs';

const model = centerModels.find(({ id }) => id === 'the_linq_las_vegas');

export function buildSkyline(out) {
  model.build(out, false);
}
