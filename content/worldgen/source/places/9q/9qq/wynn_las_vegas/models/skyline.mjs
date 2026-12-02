// Skyline geometry sha256:fb8e21fc5cfc315aa75c240d9b02f0c8e8cbdbb27825c6b52c079fb366218c2d
import { venueModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-venues-models.mjs';

const model = venueModels.find(({ id }) => id === 'wynn_las_vegas');

export function buildSkyline(out) {
  model.build(out, false);
}
