// Skyline geometry sha256:9e7b0b0312bc2210b301e020340cfa41d71dce8abd4e47cc623b65ac2748fcf4
import { centerModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-center-models.mjs';

const model = centerModels.find(({ id }) => id === 'the_linq_las_vegas');

export function buildSkyline(out) {
  model.build(out, false);
}
