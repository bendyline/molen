// Skyline geometry sha256:b31a045eaecc3318465fd2a50a4ba6984458e036e75c1dfff70ee20e9939c04e
import { northModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-north-models.mjs';

const model = northModels.find(({ id }) => id === 'las_vegas_convention_center_west_hall');

export function buildSkyline(out) {
  model.build(out, false);
}
