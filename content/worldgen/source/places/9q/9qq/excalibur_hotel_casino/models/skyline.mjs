// Skyline geometry sha256:9a6e10c49c19e3aab45a17a4246737a84c0d4901fe4bf42c6fb31c20199ba54b
import { southModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-south-models.mjs';

const model = southModels.find(({ id }) => id === 'excalibur_hotel_casino');

export function buildSkyline(out) {
  model.build(out, false);
}
