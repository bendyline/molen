// Skyline geometry sha256:b64c314d5dcb3d2d92fd2afa62524688f84c61344b2e3e0bf934313e6d2ea549
import { venueModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-venues-models.mjs';

const model = venueModels.find(({ id }) => id === 'treasure_island_las_vegas');

export function buildSkyline(out) {
  model.build(out, false);
}
