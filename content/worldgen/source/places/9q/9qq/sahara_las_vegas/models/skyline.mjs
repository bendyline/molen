// Skyline geometry sha256:f07869b9fc5e5841859bfad7641a801a8427c40cb568558185cd507a7e3c40fc
import { northModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-north-models.mjs';

const model = northModels.find(({ id }) => id === 'sahara_las_vegas');

export function buildSkyline(out) {
  model.build(out, false);
}
