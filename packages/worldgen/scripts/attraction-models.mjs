/**
 * The reusable attraction models the driver (generate-attraction-structures.mjs) builds into source
 * bundles: one line per model module, in the order they are generated. A model is registered here
 * only once its preview passed review (preview-attraction-structure.mjs builds an unregistered
 * module into .artifacts/ instead), so a half-made model never reaches the shared tools.
 *
 * Keep model ids out of this file: a file quoting a model's id counts toward that model's recipe.
 */

export { agilityCourse } from './attraction-agility-course-model.mjs';
export { amphitheater } from './attraction-amphitheater-model.mjs';
export { backstop } from './attraction-backstop-model.mjs';
export { balloonBase } from './attraction-balloon-base-model.mjs';
export { bandstand } from './attraction-bandstand-model.mjs';
export { conservatory } from './attraction-conservatory-model.mjs';
export { farmBarn } from './attraction-farm-barn-model.mjs';
export { fountain } from './attraction-fountain-model.mjs';
export { gardenShed } from './attraction-garden-shed-model.mjs';
export { grandstand } from './attraction-grandstand-model.mjs';
export { miniGolf } from './attraction-mini-golf-model.mjs';
export { miniatureRailway } from './attraction-miniature-railway-model.mjs';
export { museum } from './attraction-museum-model.mjs';
export { pavilion } from './attraction-pavilion-model.mjs';
export { sculptureArch } from './attraction-sculpture-arch-model.mjs';
export { sculptureCairn } from './attraction-sculpture-cairn-model.mjs';
export { sculptureFigure } from './attraction-sculpture-figure-model.mjs';
export { sculptureRibbon } from './attraction-sculpture-ribbon-model.mjs';
export { sculptureSails } from './attraction-sculpture-sails-model.mjs';
export { sculptureSpheres } from './attraction-sculpture-spheres-model.mjs';
export { skatePark } from './attraction-skate-park-model.mjs';
export { splashPad } from './attraction-splash-pad-model.mjs';
export { swimmingPool } from './attraction-swimming-pool-model.mjs';
export { waterPark } from './attraction-water-park-model.mjs';
