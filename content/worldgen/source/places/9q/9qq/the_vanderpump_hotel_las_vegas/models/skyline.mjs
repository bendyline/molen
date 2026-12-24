// Skyline geometry sha256:1bfd6b93323ff4251af67693db0f1247ecfe041ad6b3f9e04f1bc3e149a06355
import { centerModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-center-models.mjs';

const model = centerModels.find(({ id }) => id === 'the_vanderpump_hotel_las_vegas');

export function buildSkyline(out) {
  model.build(out, false);
}
