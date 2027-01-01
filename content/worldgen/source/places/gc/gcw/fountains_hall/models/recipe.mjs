// Fountains Hall: Elizabethan mansion of tan stone with a symmetrical front: battlemented end towers, two tall gables, a balustraded middle with a round bow window and large mullioned and transomed windows.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fountains_hall',
  title: 'Fountains Hall',
  anchor: [-1.58645299,54.10978203],
  heading: 0,
  description: 'Elizabethan mansion of tan stone with a symmetrical front: battlemented end towers, two tall gables, a balustraded middle with a round bow window and large mullioned and transomed windows.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 5,
  ground: false,
  tone: { wall: 'c0aa85', trim: 'd6c4a0', roof: '6c675f', base: '9c8a6c', glass: '33404a', door: '3a2a1e' },
  mat: { wall: 'stone_sandstone', roof: 'slate' },
  masses: [
    {
      of: { rect: [-0.15,0,10.1,9.2,0] },
      h: 10.4,
      floors: 3,
      face: { style: 'tudor', bay: 2.9, w: 1.9, h: 0.64, lights: [4,3], head: 'flat' },
      cornice: 'band',
      courses: [1,2],
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 0.7, gap: 0.5, h: 0.5 } }
    },
    {
      of: { rect: [-8.95,0.1,7.9,17,0] },
      h: 11,
      floors: 3,
      face: { style: 'tudor', bay: 2.9, w: 1.9, h: 0.64, lights: [4,3], head: 'flat' },
      y: 0.02,
      cornice: 'band',
      courses: [1,2],
      roof: { type: 'gable', pitch: 42, dir: 90, verge: 'coped' }
    },
    {
      of: { rect: [8.55,0.1,7.7,17,0] },
      h: 11,
      floors: 3,
      face: { style: 'tudor', bay: 2.9, w: 1.9, h: 0.64, lights: [4,3], head: 'flat' },
      y: 0.02,
      cornice: 'band',
      courses: [1,2],
      roof: { type: 'gable', pitch: 42, dir: 90, verge: 'coped' }
    },
    {
      of: { rect: [-14.7,3.65,4.6,15.3,0] },
      h: 13.6,
      floors: 4,
      face: { style: 'tudor', bay: 3.6, w: 1.7, h: 0.64, lights: [4,3], head: 'flat' },
      y: 0.02,
      cornice: 'band',
      courses: [1,2,3],
      roof: { type: 'flat', parapet: 1, crenel: { w: 0.75, gap: 0.55, h: 0.55 } }
    },
    {
      of: { rect: [14.8,3.55,5.2,15.1,0] },
      h: 13.6,
      floors: 4,
      face: { style: 'tudor', bay: 3.6, w: 1.7, h: 0.64, lights: [4,3], head: 'flat' },
      y: 0.02,
      cornice: 'band',
      courses: [1,2,3],
      roof: { type: 'flat', parapet: 1, crenel: { w: 0.75, gap: 0.55, h: 0.55 } }
    },
    {
      of: { rect: [5.6,-7.85,6.2,6.7,0] },
      h: 12,
      floors: 3,
      face: { style: 'tudor', bay: 3 },
      y: 0.02,
      cornice: 'band',
      roof: { type: 'flat', parapet: 1, crenel: true }
    },
    {
      of: { circle: [0,4.6,2.1,12,15] },
      h: 11.4,
      floors: 3,
      face: { style: 'tudor', n: 1, w: 0.7, h: 0.66, head: 'flat', edge: 0.05 },
      y: 0.02,
      cornice: 'band',
      courses: [1,2],
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.5, gap: 0.4, h: 0.4 } }
    }
  ],
  parts: [
    { t: 'box', at: [0,3.6,7.3], size: [9.8,0.4,1.6], slot: 'trim' },
    {
      t: 'rods',
      color: 'd6c4a0',
      lines: [
        [[-4.75,4,7.95],[-4.75,4.85,7.95],0.09],
        [[-4.25,4,7.95],[-4.25,4.85,7.95],0.09],
        [[-3.75,4,7.95],[-3.75,4.85,7.95],0.09],
        [[-3.25,4,7.95],[-3.25,4.85,7.95],0.09],
        [[-2.75,4,7.95],[-2.75,4.85,7.95],0.09],
        [[-2.25,4,7.95],[-2.25,4.85,7.95],0.09],
        [[-1.75,4,7.95],[-1.75,4.85,7.95],0.09],
        [[-1.25,4,7.95],[-1.25,4.85,7.95],0.09],
        [[-0.75,4,7.95],[-0.75,4.85,7.95],0.09],
        [[-0.25,4,7.95],[-0.25,4.85,7.95],0.09],
        [[0.25,4,7.95],[0.25,4.85,7.95],0.09],
        [[0.75,4,7.95],[0.75,4.85,7.95],0.09],
        [[1.25,4,7.95],[1.25,4.85,7.95],0.09],
        [[1.75,4,7.95],[1.75,4.85,7.95],0.09],
        [[2.25,4,7.95],[2.25,4.85,7.95],0.09],
        [[2.75,4,7.95],[2.75,4.85,7.95],0.09],
        [[3.25,4,7.95],[3.25,4.85,7.95],0.09],
        [[3.75,4,7.95],[3.75,4.85,7.95],0.09],
        [[4.25,4,7.95],[4.25,4.85,7.95],0.09],
        [[4.75,4,7.95],[4.75,4.85,7.95],0.09],
        [[-4.9,4.95,7.95],[4.9,4.95,7.95],0.14]
      ]
    },
    { t: 'boxes', slot: 'wall', at: [[-3.4,0,7.4,0.7,3.6,0.9,0],[3.4,0,7.4,0.7,3.6,0.9,0]] },
    { t: 'portal', mass: 0, edge: 2, w: 3, h: 3.4, d: 0.7, doorW: 1.5, doorH: 2.6, rise: 0.8 },
    { t: 'finial', at: [-8.95,14.6,8.5], h: 1.1, kind: 'ball', color: 'd6c4a0' },
    { t: 'finial', at: [8.55,14.6,8.5], h: 1.1, kind: 'ball', color: 'd6c4a0' },
    { t: 'chimneys', at: [[-9,-3,17,1,1.6,0],[8.5,-3,17,1,1.6,0],[0,-3,15,2.2,0.9,0]], color: 'c0aa85', pots: 0 }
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
