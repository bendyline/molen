// Skyline geometry sha256:bb5d217d4af2af6915d8bbdaf1e8b253d0b647082175d260342df46d9cfb7538
import { northModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-north-models.mjs';

const model = northModels.find(({ id }) => id === 'circus_circus_las_vegas');

export function buildSkyline(out) {
  model.build(out, false);
}
