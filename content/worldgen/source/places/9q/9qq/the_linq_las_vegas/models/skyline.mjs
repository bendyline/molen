// Skyline geometry sha256:23a0689e9bb57ae0bb2a1eeb703b6f179527219d8eec93d2c0bdef686d4dac22
import { centerModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-center-models.mjs';

const model = centerModels.find(({ id }) => id === 'the_linq_las_vegas');

export function buildSkyline(out) {
  model.build(out, false);
}
