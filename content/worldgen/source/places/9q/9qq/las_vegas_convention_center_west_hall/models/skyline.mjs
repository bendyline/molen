// Skyline geometry sha256:6a6f018daff0b70736d9fe74b022f7166d484d7fe2927e78e9855b98a6ca1e2c
import { northModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-north-models.mjs';

const model = northModels.find(({ id }) => id === 'las_vegas_convention_center_west_hall');

export function buildSkyline(out) {
  model.build(out, false);
}
