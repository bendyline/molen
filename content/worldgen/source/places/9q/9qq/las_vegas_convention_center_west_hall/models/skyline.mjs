// Skyline geometry sha256:ddac6c1e59bc1ea1c56f2d2e713e9edc5078e94b47e41bb2d2c831981b5b7f9c
import { northModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-north-models.mjs';

const model = northModels.find(({ id }) => id === 'las_vegas_convention_center_west_hall');

export function buildSkyline(out) {
  model.build(out, false);
}
