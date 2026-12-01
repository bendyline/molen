// Skyline geometry sha256:a2d7edad6c677dec616893396bba1553d4057793573d34b7aa1bbd1decf70c0c
import { southModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-south-models.mjs';

const model = southModels.find(({ id }) => id === 'excalibur_hotel_casino');

export function buildSkyline(out) {
  model.build(out, false);
}
