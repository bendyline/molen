import {
  buildGrimetonTower,
  surfaces,
} from '../../grimeton_historic_antenna_tower/models/landmark.mjs';

export { surfaces };

export function buildSkyline(out) {
  buildGrimetonTower(out, 0, 'intermediate');
}

export function buildDistrict(out) {
  buildGrimetonTower(out, 1, 'intermediate');
}

export function buildStreet(out) {
  buildGrimetonTower(out, 2, 'intermediate');
}

export function buildCloseup(out) {
  buildGrimetonTower(out, 3, 'intermediate');
}

export function buildMaster(out) {
  buildCloseup(out);
}
