// Monemvasia Mosque: The old mosque of Monemvasia, now a museum: a square rubble-stone room under a shallow tiled dome on a low white drum, with a gabled western wing and lower tile-roofed rooms.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'monemvasia_mosque',
  title: 'Monemvasia Mosque',
  anchor: [23.0554224,36.6872359],
  heading: 128,
  description: 'The old mosque of Monemvasia, now a museum: a square rubble-stone room under a shallow tiled dome on a low white drum, with a gabled western wing and lower tile-roofed rooms.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: 'b4a187', trim: 'b98f6a', roof: '9b5f4a', base: '93846f', glass: '34302c', door: '4f3426' },
  mat: { wall: 'stone_drywall', roof: 'tile_ceramic', trim: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [-0.1,-1.7,8,7.4,3.5] },
      h: 6.6,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'corbel',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-1.7,3.9,4.9,4.6,3.5] },
      h: 6,
      floors: [3.1,2.9],
      face: 'blank',
      base: false,
      cornice: 'simple',
      roof: { type: 'gable', pitch: 24, dir: 90, over: 0.3 },
      y: 0.02
    },
    {
      of: { rect: [2.3,3.7,3.1,4.6,3.5] },
      h: 4.6,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'simple',
      roof: { type: 'shed', down: 0, pitch: 22, over: 0.3 },
      y: 0.04
    }
  ],
  parts: [
    { t: 'turned', at: [-0.1,-1.7], slot: 'wall', color: 'dcd8cc', layers: [[6.5,3.2],[7.5,3.15]] },
    {
      t: 'dome',
      at: [-0.1,-1.7],
      y: 7.4,
      r: 3.15,
      n: 'round',
      drum: 0,
      rise: 2.1,
      ribs: 20,
      ribColor: '7d4636',
      dome: '9b5f4a',
      roofSlot: 'roof',
      wins: 0,
      finial: 'ball',
      finialH: 0.5
    },
    { t: 'window', mass: 1, edge: 0, y: 1.2, w: 0.9, h: 1.3, head: 'flat', lights: [2,2], surround: 'flat' },
    { t: 'window', mass: 1, edge: 0, y: 3.9, w: 0.9, h: 1.3, head: 'flat', lights: [2,2], surround: 'flat' },
    { t: 'window', mass: 2, edge: 0, y: 1.7, w: 0.9, h: 1.7, head: 'round', lights: [2,2], surround: 'arch' },
    { t: 'window', mass: 0, edge: 1, y: 3.2, w: 0.7, h: 1, head: 'flat', surround: 'flat' },
    { t: 'door', mass: 0, edge: 3, w: 1.2, h: 2.5, surround: 'flat' },
    { t: 'window', mass: 0, edge: 3, x: 1.6, y: 1.2, w: 0.9, h: 1.3, head: 'flat', surround: 'flat' },
    { t: 'relief', mass: 0, edge: 3, x: 3.7, w: 4.6, y: 4.1, h: 0.3, d: 0.1, color: 'b98f6a' }
  ],
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
