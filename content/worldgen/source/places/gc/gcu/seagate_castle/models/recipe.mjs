// Seagate Castle: Roofless red-brown sandstone castle on the street in Irvine: a tall gable with a chimney, a round stair tower and the street wall with its moulded arched doorway.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'seagate_castle',
  title: 'Seagate Castle',
  anchor: [-4.67048,55.6168],
  heading: 22,
  description: 'Roofless red-brown sandstone castle on the street in Irvine: a tall gable with a chimney, a round stair tower and the street wall with its moulded arched doorway.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: '96694a', trim: 'b08468', base: '7d5a42', glass: '262626', roof: '6f7266' },
  mat: { wall: 'stone_sandstone', trim: 'stone_sandstone' },
  masses: [
    {
      of: { circle: [6.6,-5.6,2.9,16,0] },
      h: 12.4,
      floors: 4,
      face: { style: 'slits', bay: 3.2, w: 0.7, h: 0.3, sillAt: 0.4 },
      courses: [3],
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1, crenel: { w: 1.3, gap: 0.7, h: 0.6 } }
    }
  ],
  parts: [
    {
      t: 'wall',
      path: [[7.2,6],[7.4,1.2],[7.2,-3.6]],
      h: [9,13.6,9.6],
      thick: 1.2,
      ragged: 0.06,
      step: 1.4,
      holes: [
        { edge: 0, at: 2.4, n: 1, bay: 2, sill: 5.2, h: 1.4, w: 0.9, head: 'flat' },
        { edge: 1, at: 2.4, n: 1, bay: 2, sill: 5.2, h: 1.4, w: 0.9, head: 'flat' },
        { edge: 1, at: 1.6, n: 1, bay: 2, sill: 2, h: 1.1, w: 0.8, head: 'flat' }
      ]
    },
    { t: 'box', at: [7.35,9.4,1.2], size: [1.3,6,1.9], color: '96694a', deg: 0 },
    { t: 'box', at: [7.35,15.4,1.2], size: [1.55,0.4,2.15], color: 'b08468', deg: 0 },
    {
      t: 'wall',
      path: [[-10,6.2],[7.2,6]],
      h: 7.6,
      thick: 1.2,
      ragged: 0.2,
      step: 1.4,
      holes: [
        { edge: 0, at: 12.6, n: 1, bay: 2, sill: 0, h: 3.8, w: 2.8, head: 'round' },
        { edge: 0, at: 5, n: 3, bay: 3.4, sill: 4.6, h: 1.5, w: 1.1, head: 'flat' },
        { edge: 0, at: 4, n: 2, bay: 3, sill: 1.6, h: 1, w: 0.8, head: 'flat' }
      ]
    },
    { t: 'box', at: [0.95,0,6.82], size: [0.4,2.6,0.3], color: 'b08468', deg: 0 },
    { t: 'box', at: [4.25,0,6.82], size: [0.4,2.6,0.3], color: 'b08468', deg: 0 },
    {
      t: 'wall',
      path: [[-10,-6],[4.2,-6]],
      h: 6,
      thick: 1.2,
      ragged: 0.35,
      step: 1.4,
      holes: [{"edge":0,"at":7,"n":3,"bay":3.6,"sill":2.6,"h":1.4,"w":0.9,"head":"flat"}]
    },
    {
      t: 'wall',
      path: [[-10,-6],[-10.1,0],[-10,6.2]],
      h: [6,10.5,7],
      thick: 1.2,
      ragged: 0.22,
      step: 1.4,
      holes: [{"edge":0,"at":3,"n":1,"bay":2,"sill":4.4,"h":1.4,"w":0.9,"head":"flat"}]
    }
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
