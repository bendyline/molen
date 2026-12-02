// Skyline geometry sha256:237ffe48e26f34d03776d2bd53f9ab37e33cfbebf51ef8c071e68fb3d71c4612
import { northModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-north-models.mjs';

const model = northModels.find(({ id }) => id === 'fontainebleau_las_vegas');

export function buildSkyline(out) {
  model.build(out, false);
}
