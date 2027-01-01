// Caddebostan Synagogue: Caddebostan Synagogue in Goztepe on the Asian side of Istanbul, a concrete building of the 1950s by Albert Arditi. Plain pale walls with tall round-headed windows on the mapped outline; no open photograph of the outside was found, so storeys, openings and colors are assumed.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'caddebostan_synagogue',
  title: 'Caddebostan Synagogue',
  anchor: [29.0675671,40.9724257],
  heading: -0.614155,
  description: 'Caddebostan Synagogue in Goztepe on the Asian side of Istanbul, a concrete building of the 1950s by Albert Arditi. Plain pale walls with tall round-headed windows on the mapped outline; no open photograph of the outside was found, so storeys, openings and colors are assumed.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-13.32,-5.78],[-13.39,5.84],[13.32,5.77],[13.39,-5.86]]}], parts: [] };

const design = {
  front: 2,
  tone: { wall: 'e2dccd', trim: 'efeade', roof: 'a4583f', base: 'bdb5a5', glass: '3a4750', door: '5a4230' },
  mat: { wall: 'stucco', trim: 'stucco', roof: 'tile_flat', base: 'stone_limestone' },
  masses: [
    {
      of: 'plan',
      h: 8.4,
      floors: [2.8,5.6],
      face: { style: 'arched', bay: 3.6, w: 1.3, h: 0.66, head: 'round', lights: [2,4], surround: 'flat' },
      base: { h: 0.6 },
      courses: [1],
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 22, over: 0.45 }
    }
  ],
  parts: [{"t":"door","w":2.2,"h":2.6,"steps":2,"lights":[2,2]},{"t":"canopy","w":3.8,"depth":1.5,"y":2.75}],
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
