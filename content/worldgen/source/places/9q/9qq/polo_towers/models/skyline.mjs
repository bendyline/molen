// Skyline geometry sha256:449e4a64487c9c337b834b88c1ba14db5829ac915bc908ebf50959e238a7cefc
import { cityCenterModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-citycenter-models.mjs';

const model = cityCenterModels.find(({ id }) => id === 'polo_towers');

export function buildSkyline(out) {
  model.build(out, false);
}

export function buildDistrict(out) {
  model.build(out, 2);
}
