// Skyline geometry sha256:93b12fb9762835bf240768ecc8b7d1d0e95a29a933742536dd59751064fb543e
import { centerModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-center-models.mjs';

const model = centerModels.find(({ id }) => id === 'flamingo_las_vegas');

export function buildSkyline(out) {
  model.build(out, false);
}
