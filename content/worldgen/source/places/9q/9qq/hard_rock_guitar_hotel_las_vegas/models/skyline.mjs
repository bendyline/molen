// Skyline geometry sha256:f6c5d080320f3f72494b5a33e5d3a681a2dcc4120bc33c0385cdba827aa3b1fa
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
