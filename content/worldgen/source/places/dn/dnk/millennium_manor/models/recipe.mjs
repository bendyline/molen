// Millennium Manor: Millennium Manor in Alcoa, Tennessee, built by hand by William Nicholson and his wife from pink Tennessee marble and cement between 1937 and 1946 to last a thousand years: thick stone walls with round arches under a pale vaulted concrete roof, and a flat stone terrace along one side.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'millennium_manor',
  title: 'Millennium Manor',
  anchor: [-83.9652321,35.7801985],
  heading: 0,
  description: 'Millennium Manor in Alcoa, Tennessee, built by hand by William Nicholson and his wife from pink Tennessee marble and cement between 1937 and 1946 to last a thousand years: thick stone walls with round arches under a pale vaulted concrete roof, and a flat stone terrace along one side.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'b3a097', trim: 'cdb8b0', roof: 'd9d4cb', base: '93807a', glass: '2e3538', door: '4d3a2e' },
  mat: { wall: 'stone_drywall', roof: 'concrete_plain', trim: 'stone_marble' },
  masses: [
    {
      of: { rect: [2.03,-3.95,20.8,8.6,10] },
      h: 4.6,
      floors: 1,
      face: { style: 'arched', bay: 3.4, w: 1.3, h: 0.58, sillAt: 0.22, surround: 'arch', lights: [2,2], frame: '5b5148' },
      base: { h: 0.5, out: 0.15 },
      cornice: 'band',
      roof: { type: 'barrel', rise: 1.9, over: 0.25, gableColor: 'b3a097', dir: 10 }
    },
    {
      of: { rect: [-0.78,3.89,18,7.8,10] },
      h: 3.5,
      floors: 1,
      face: {
        style: 'arched',
        bay: 3.4,
        w: 2,
        h: 0.76,
        sillAt: 0.02,
        surround: 'arch',
        lights: [1,1],
        frame: '5b5148',
        glass: '262422'
      },
      base: false,
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.8, color: 'b3aa9d' }
    },
    {
      of: { rect: [10.14,4.19,3.6,4.6,10] },
      h: 4,
      floors: 1,
      face: { style: 'arched', bay: 3.4, w: 1.3, h: 0.58, sillAt: 0.22, surround: 'arch', lights: [2,2], frame: '5b5148' },
      base: false,
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.5, color: 'b3aa9d' }
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 2, w: 1.5, h: 2.6, head: 'round', surround: 'arch', steps: 1 },
    { t: 'chimneys', at: [[8.06,-5.93,7.6,1.1,1.1,10]], pots: 0, color: 'b3a097' },
    { t: 'boxes', slot: 'wall', color: 'b0a49a', at: [[-10.9,0,0,0.45,1.1,30,-5]] },
    { t: 'boxes', slot: 'wall', color: 'b3a097', at: [[-9.76,0,6.47,0.7,4.7,0.7,10]] },
    { t: 'boxes', slot: 'wall', color: 'b3a097', at: [[-4.25,0,7.44,0.7,4.7,0.7,10]] },
    { t: 'boxes', slot: 'wall', color: 'b3a097', at: [[1.27,0,8.41,0.7,4.7,0.7,10]] },
    { t: 'boxes', slot: 'wall', color: 'b3a097', at: [[6.78,0,9.38,0.7,4.7,0.7,10]] }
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
