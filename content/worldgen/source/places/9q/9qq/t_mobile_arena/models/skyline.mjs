// Skyline geometry sha256:cb1347cd103347b84264414e780d9aa4a042a801cc929d20e89f14f8da2a41f2
import { southModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-south-models.mjs';

const model = southModels.find(({ id }) => id === 't_mobile_arena');

export function buildSkyline(out) {
  model.build(out, false);
}
