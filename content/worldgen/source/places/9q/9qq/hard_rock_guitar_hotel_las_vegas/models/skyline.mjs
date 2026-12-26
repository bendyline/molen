// Skyline geometry sha256:52437f932fbc2bc58674f385c3541f6ba64f4497f57e28fa715b7c2e2bcbb8c3
import { venueModels } from '../../../../../../../../packages/worldgen/scripts/las-vegas-venues-models.mjs';

const model = venueModels.find(({ id }) => id === 'hard_rock_guitar_hotel_las_vegas');

export function buildSkyline(out) {
  model.build(out, false);
}

export function buildDistrict(out) {
  model.build(out, 1);
}

export function buildStreet(out) {
  model.build(out, 2);
}
