// Peter the Great's Naval Fortress: A battery of Peter the Great’s Naval Fortress: stained concrete walls with curved flanks and arched entrances, an earth bank behind and a concrete observation post on top.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'peter_the_great_s_naval_fortress',
  title: 'Peter the Great\'s Naval Fortress',
  anchor: [24.394678,59.459617],
  heading: 8,
  description: 'A battery of Peter the Great’s Naval Fortress: stained concrete walls with curved flanks and arched entrances, an earth bank behind and a concrete observation post on top.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: '9c998e', trim: 'aaa79a', roof2: '6a7446', door: '3a3128' },
  mat: { wall: 'concrete_plain', trim: 'concrete_plain', roof2: 'gravel' },
  masses: [],
  parts: [
    { t: 'wall', path: [[-22,-3],[-18,1],[-10,2]], h: 3.6, thick: 1.4, color: '95928a', ragged: 0.04, step: 1.2 },
    { t: 'wall', path: [[10,2],[18,1],[22,-3]], h: 3.6, thick: 1.4, color: '95928a', ragged: 0.04, step: 1.2 },
    { t: 'box', at: [0,0,2.4], size: [20,4.2,4], color: '9c998e', slot: 'wall', deg: 0 },
    { t: 'box', at: [0,4.2,2.5], size: [20.8,0.45,4.6], color: 'aaa79a', slot: 'trim', deg: 0 },
    {
      t: 'sheet',
      slot: 'wall',
      color: '232220',
      faces: [
        [[-7.8,0,4.52],[-5.2,0,4.52],[-5.2,1.8,4.52],[-5.5,2.5,4.52],[-6.5,2.9,4.52],[-7.5,2.5,4.52],[-7.8,1.8,4.52]],
        [[-7.8,1.8,4.45],[-7.5,2.5,4.45],[-6.5,2.9,4.45],[-5.5,2.5,4.45],[-5.2,1.8,4.45],[-5.2,0,4.45],[-7.8,0,4.45]],
        [[-7.8,0,4.45],[-5.2,0,4.45],[-5.2,0,4.52],[-7.8,0,4.52]],
        [[-5.2,0,4.45],[-5.2,1.8,4.45],[-5.2,1.8,4.52],[-5.2,0,4.52]],
        [[-5.2,1.8,4.45],[-5.5,2.5,4.45],[-5.5,2.5,4.52],[-5.2,1.8,4.52]],
        [[-5.5,2.5,4.45],[-6.5,2.9,4.45],[-6.5,2.9,4.52],[-5.5,2.5,4.52]],
        [[-6.5,2.9,4.45],[-7.5,2.5,4.45],[-7.5,2.5,4.52],[-6.5,2.9,4.52]],
        [[-7.5,2.5,4.45],[-7.8,1.8,4.45],[-7.8,1.8,4.52],[-7.5,2.5,4.52]],
        [[-7.8,1.8,4.45],[-7.8,0,4.45],[-7.8,0,4.52],[-7.8,1.8,4.52]]
      ]
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'bdb9aa',
      faces: [
        [[-8.2,0,4.42],[-4.8,0,4.42],[-4.8,2,4.42],[-5.3,2.9,4.42],[-6.5,3.3,4.42],[-7.7,2.9,4.42],[-8.2,2,4.42]],
        [[-8.2,2,4.38],[-7.7,2.9,4.38],[-6.5,3.3,4.38],[-5.3,2.9,4.38],[-4.8,2,4.38],[-4.8,0,4.38],[-8.2,0,4.38]],
        [[-8.2,0,4.38],[-4.8,0,4.38],[-4.8,0,4.42],[-8.2,0,4.42]],
        [[-4.8,0,4.38],[-4.8,2,4.38],[-4.8,2,4.42],[-4.8,0,4.42]],
        [[-4.8,2,4.38],[-5.3,2.9,4.38],[-5.3,2.9,4.42],[-4.8,2,4.42]],
        [[-5.3,2.9,4.38],[-6.5,3.3,4.38],[-6.5,3.3,4.42],[-5.3,2.9,4.42]],
        [[-6.5,3.3,4.38],[-7.7,2.9,4.38],[-7.7,2.9,4.42],[-6.5,3.3,4.42]],
        [[-7.7,2.9,4.38],[-8.2,2,4.38],[-8.2,2,4.42],[-7.7,2.9,4.42]],
        [[-8.2,2,4.38],[-8.2,0,4.38],[-8.2,0,4.42],[-8.2,2,4.42]]
      ]
    },
    {
      t: 'sheet',
      slot: 'wall',
      color: '232220',
      faces: [
        [[5.2,0,4.52],[7.8,0,4.52],[7.8,1.8,4.52],[7.5,2.5,4.52],[6.5,2.9,4.52],[5.5,2.5,4.52],[5.2,1.8,4.52]],
        [[5.2,1.8,4.45],[5.5,2.5,4.45],[6.5,2.9,4.45],[7.5,2.5,4.45],[7.8,1.8,4.45],[7.8,0,4.45],[5.2,0,4.45]],
        [[5.2,0,4.45],[7.8,0,4.45],[7.8,0,4.52],[5.2,0,4.52]],
        [[7.8,0,4.45],[7.8,1.8,4.45],[7.8,1.8,4.52],[7.8,0,4.52]],
        [[7.8,1.8,4.45],[7.5,2.5,4.45],[7.5,2.5,4.52],[7.8,1.8,4.52]],
        [[7.5,2.5,4.45],[6.5,2.9,4.45],[6.5,2.9,4.52],[7.5,2.5,4.52]],
        [[6.5,2.9,4.45],[5.5,2.5,4.45],[5.5,2.5,4.52],[6.5,2.9,4.52]],
        [[5.5,2.5,4.45],[5.2,1.8,4.45],[5.2,1.8,4.52],[5.5,2.5,4.52]],
        [[5.2,1.8,4.45],[5.2,0,4.45],[5.2,0,4.52],[5.2,1.8,4.52]]
      ]
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'bdb9aa',
      faces: [
        [[4.8,0,4.42],[8.2,0,4.42],[8.2,2,4.42],[7.7,2.9,4.42],[6.5,3.3,4.42],[5.3,2.9,4.42],[4.8,2,4.42]],
        [[4.8,2,4.38],[5.3,2.9,4.38],[6.5,3.3,4.38],[7.7,2.9,4.38],[8.2,2,4.38],[8.2,0,4.38],[4.8,0,4.38]],
        [[4.8,0,4.38],[8.2,0,4.38],[8.2,0,4.42],[4.8,0,4.42]],
        [[8.2,0,4.38],[8.2,2,4.38],[8.2,2,4.42],[8.2,0,4.42]],
        [[8.2,2,4.38],[7.7,2.9,4.38],[7.7,2.9,4.42],[8.2,2,4.42]],
        [[7.7,2.9,4.38],[6.5,3.3,4.38],[6.5,3.3,4.42],[7.7,2.9,4.42]],
        [[6.5,3.3,4.38],[5.3,2.9,4.38],[5.3,2.9,4.42],[6.5,3.3,4.42]],
        [[5.3,2.9,4.38],[4.8,2,4.38],[4.8,2,4.42],[5.3,2.9,4.42]],
        [[4.8,2,4.38],[4.8,0,4.38],[4.8,0,4.42],[4.8,2,4.42]]
      ]
    },
    { t: 'box', at: [-3.2,0,4.5], size: [0.5,4.1,0.3], color: '86837a', slot: 'wall', deg: 0 },
    { t: 'box', at: [0,0,4.5], size: [0.5,4.1,0.3], color: '86837a', slot: 'wall', deg: 0 },
    { t: 'box', at: [3.2,0,4.5], size: [0.5,4.1,0.3], color: '86837a', slot: 'wall', deg: 0 },
    {
      t: 'rampart',
      path: [[-21,-2],[21,-2]],
      closed: false,
      h: 4,
      batter: 0.3,
      walk: 3,
      slope: 5,
      parapet: { t: 1, h: 0.4 },
      color: '85826f',
      top: '6a7446'
    },
    { t: 'box', at: [1,4,-4], size: [7,3.2,4.4], color: '949186', slot: 'wall', deg: 0 },
    { t: 'box', at: [1,7.2,-4], size: [7.8,0.45,5.2], color: 'a6a396', slot: 'trim', deg: 0 },
    { t: 'box', at: [1,5.6,-1.76], size: [4.4,0.55,0.1], color: '1e1d1b', slot: 'wall', deg: 0 },
    { t: 'box', at: [-16,3.6,-4], size: [3.4,1.8,3], color: '949186', slot: 'wall', deg: 0 },
    { t: 'box', at: [-16,5.4,-4], size: [4,0.35,3.6], color: 'a6a396', slot: 'trim', deg: 0 }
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
