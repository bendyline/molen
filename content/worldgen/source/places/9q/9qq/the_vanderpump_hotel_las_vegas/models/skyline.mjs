// Skyline geometry sha256:3f05d075c79e7b47b0237cf534d582dbad97ec3429e74a21ecd88575b46731d3
import { centerModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-center-models.mjs';

const model = centerModels.find(({ id }) => id === 'the_vanderpump_hotel_las_vegas');

export function buildSkyline(out) {
  model.build(out, false);
}
