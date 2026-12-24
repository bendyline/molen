import {
  buildMohenjoDaro,
  surfaces,
} from '../../../../../structure-catalog/mohenjo-daro-brick-remains.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  outwardRing,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

const paleBrick = rgb('b6a186');
const weatheredBrick = rgb('a2846e');
const wornBrick = rgb('aa917a');
const brickPaving = rgb('a7967f');
const galleries = { ...site, excavation: false };

function tank(out, detail) {
  const { floor, rim, outline, tank: basin, tankLength, tankWidth, north, south, pondAxis } = site;
  // The raised circulation deck is a supported masonry enclosure around the tank.
  // Lower exposed sides close against the existing cut without changing the open rim.
  extrude(out, 'bed', outline, floor - 0.045, rim, paleBrick, { holes: [basin] });
  extrude(out, 'bed', basin, floor - 0.09, floor, brickPaving);

  const liner = outwardRing(basin).reverse();
  for (const [index, start] of liner.entries()) {
    const side = wallFace(start, liner[(index + 1) % liner.length]);
    fbox(out, 'bed', side, 0, side.length, floor - 0.04, rim - 0.12, -0.23, 0.014, weatheredBrick);
  }

  // The open originals show substantial brick cheeks around both stairs. Preserve the
  // published tank width and depth and approximate the observed tread width at 42% of it.
  const stairs = detail > 1 ? 11 : detail === 1 ? 8 : 5;
  const run = Math.min(3.32, tankLength * 0.31);
  const halfOpening = tankWidth * 0.21;
  const halfBasin = tankWidth / 2 - 0.022;
  const landing = floor + 0.3;
  for (const [head, sign] of [
    [north, 1],
    [south, -1],
  ]) {
    const direction = [pondAxis[0] * sign, pondAxis[1] * sign];
    const section = facade(head, direction);
    for (const [left, right] of [
      [-halfBasin, -halfOpening - 0.011],
      [halfOpening + 0.011, halfBasin],
    ]) {
      fbox(out, 'bed', section, 0.025, run, floor - 0.085, rim - 0.12, left, right, weatheredBrick);
    }
    for (let index = 0; index < stairs; index += 1) {
      const top = rim - ((rim - landing) * (index + 1)) / stairs;
      fbox(
        out,
        'bed',
        section,
        (index * run) / stairs,
        ((index + 1) * run) / stairs,
        floor - 0.16,
        top,
        -halfOpening,
        halfOpening,
        index % 3 ? wornBrick : weatheredBrick,
      );
    }
    // A low brick ledge across the end separates each stair toe from the open pool floor.
    fbox(
      out,
      'bed',
      section,
      run + 0.006,
      run + 0.58,
      floor - 0.071,
      landing,
      -halfBasin,
      halfBasin,
      brickPaving,
    );
  }
}

function model(mesh, detail) {
  tank(withFootprintCaps(mesh), detail);
  buildMohenjoDaro(mesh, galleries, detail);
}

export { surfaces };
export const buildSkyline = (out) => model(out, 0);
export const buildDistrict = (out) => model(out, 1);
export const buildStreet = (out) => model(out, 2);
export const buildCloseup = (out) => model(out, 3);
export const buildMaster = buildCloseup;
