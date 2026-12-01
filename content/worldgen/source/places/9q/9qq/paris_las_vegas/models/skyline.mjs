// Skyline geometry sha256:3f5f2f043826ca748e7e637d27d80778c1ade09aaf60e5a4bcbebd31b51e15dd
import { centerModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-center-models.mjs';

const model = centerModels.find(({ id }) => id === 'paris_las_vegas');

export function buildSkyline(out) {
  model.build(out, false);
}
