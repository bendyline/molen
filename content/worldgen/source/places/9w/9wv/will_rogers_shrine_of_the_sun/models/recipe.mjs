// Will Rogers Shrine of the Sun: Tall square tower of rough pinkish-tan granite on a shoulder of Cheyenne Mountain: slit windows, a crenellated top with a small corner turret and flagpole, lower stair buttresses and an arched door.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'will_rogers_shrine_of_the_sun',
  title: 'Will Rogers Shrine of the Sun',
  anchor: [-104.86263702,38.77238392],
  heading: 54,
  description: 'Tall square tower of rough pinkish-tan granite on a shoulder of Cheyenne Mountain: slit windows, a crenellated top with a small corner turret and flagpole, lower stair buttresses and an arched door.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 3,
  tone: { wall: 'b7a48e', trim: 'c9bba4', roof: '8a8078', base: 'a5927e', glass: '2a2a2e', door: '4a3626' },
  mat: { wall: 'stone_drywall', roof: 'membrane', trim: 'stone_granite', base: 'stone_drywall' },
  masses: [
    {
      of: { rect: [0,-0.4,7.6,6.4,0] },
      h: 24,
      floors: [5,4.5,4.5,4.5,5.5],
      face: { style: 'slits', bay: 3.6, w: 0.5, rows: { "0": 'blank', "4": { style: 'arched', bay: 1.6, w: 0.8, h: 0.5 } } },
      base: { h: 2.6, out: 0.5 },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.7, crenel: { w: 0.9, gap: 0.8, h: 0.9 } }
    },
    {
      of: { rect: [4.4,-2.2,2.6,3,0] },
      y: 0.02,
      h: 11,
      floors: 2,
      face: { style: 'slits', bay: 3 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.5, crenel: { w: 0.6, gap: 0.5, h: 0.6 } }
    },
    {
      of: { rect: [-4.4,-1.2,2.2,4.4,0] },
      y: 0.04,
      h: 6,
      floors: 1,
      face: { style: 'slits', bay: 2 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { rect: [-2,-1.9,2.8,2.8,0] },
      y: 24,
      h: 4,
      floors: 1,
      face: { style: 'arched', n: 1, w: 0.7, h: 0.5 },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.4, crenel: { w: 0.5, gap: 0.45, h: 0.6 } }
    }
  ],
  parts: [
    { t: 'buttresses', mass: 0, edges: [0], n: 2, w: 1.1, d: 0.8, h: 8 },
    { t: 'door', mass: 0, edge: 0, w: 1.7, h: 3.2, head: 'round', surround: 'arch', steps: 4 },
    { t: 'window', mass: 0, edge: 0, y: 9, w: 0.9, h: 2.6, head: 'round' },
    { t: 'flag', at: [-2,28.4,-1.9], h: 6, color: 'b03a34' },
    {
      t: 'wall',
      path: [[-9,9],[-9,-7],[9,-7],[9,9]],
      thick: 0.6,
      h: 1.1,
      slot: 'base',
      crenel: { w: 0.8, gap: 0.6, h: 0.4 }
    },
    { t: 'statue', at: [-3,7], h: 1.1, pedestal: [0.8,1.3], color: 'e0dcd0' },
    { t: 'statue', at: [3,7], h: 1.1, pedestal: [0.8,1.3], color: 'e0dcd0' }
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
