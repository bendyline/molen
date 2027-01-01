// Butler Arms Hotel: A white seaside hotel in Waterville with two square battlemented towers, a grey slate roof with a row of gabled dormers and a glazed front room.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'butler_arms_hotel',
  title: 'Butler Arms Hotel',
  anchor: [-10.17235087,51.82773593],
  heading: -1.736,
  description: 'A white seaside hotel in Waterville with two square battlemented towers, a grey slate roof with a row of gabled dormers and a glazed front room.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-16.93,6.03],[16.29,6.49],[16.49,-6.24],[1.72,-6.32],[1.59,-1.9],[-9.11,-2.04],[-8.97,-6.64],[-16.72,-6.7]]
    }
  ],
  parts: []
};

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'e3e1d8', trim: '4a5058', roof: '434a55', base: '8a867c', glass: '2e3a44', door: '33302e' },
  mat: { wall: 'stucco', roof: 'slate', trim: 'plaster_lime' },
  masses: [
    {
      of: 'plan',
      h: 6.2,
      floors: 2,
      face: { bay: 2.8, w: 1.2, h: 0.56, lights: [2,2], surround: 'flat', trim: '4a5058' },
      base: { h: 0.5 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 42, over: 0.35, maxGable: 14 }
    },
    {
      of: { ring: [[9.4,8],[15.4,8],[15.4,2],[9.4,2]] },
      h: 11.4,
      y: 0.02,
      floors: 3,
      face: { bay: 2.4, w: 1, h: 0.55, surround: 'flat', trim: '4a5058' },
      courses: [],
      cornice: 'corbel',
      corniceColor: '4a5058',
      roof: { type: 'flat', parapet: 0.5, crenel: { w: 0.7, gap: 0.5, h: 0.7 }, coping: '4a5058' }
    },
    {
      of: { ring: [[-15.8,-2],[-10.6,-2],[-10.6,-7.4],[-15.8,-7.4]] },
      h: 10.4,
      y: 0.02,
      floors: 3,
      face: { bay: 2.2, w: 0.9, h: 0.55, surround: 'flat', trim: '4a5058' },
      cornice: 'corbel',
      corniceColor: '4a5058',
      roof: { type: 'flat', parapet: 0.5, crenel: { w: 0.7, gap: 0.5, h: 0.7 }, coping: '4a5058' }
    },
    {
      of: { ring: [[-13,9.4],[6,9.4],[6,6],[-13,6]] },
      h: 3,
      y: 0.02,
      floors: 1,
      face: { bay: 1.6, w: 1.25, h: 0.66 },
      cornice: 'band',
      corniceColor: '4a5058',
      roof: { type: 'flat', parapet: 0.25 }
    }
  ],
  parts: [
    { t: 'dormers', mass: 0, edge: 0, bay: 3.2, w: 1.9, h: 1.9, in: 0.15, roof: 'gable' },
    {
      t: 'gable',
      mass: 0,
      edge: 0,
      x: 12.100000000000001,
      w: 4.2,
      h: 1.4,
      rise: 2.2,
      out: 0.5,
      window: { w: 1.3, h: 1.1 }
    },
    { t: 'gable', mass: 0, edge: 0, x: 19.6, w: 4.2, h: 1.4, rise: 2.2, out: 0.5, window: { w: 1.3, h: 1.1 } },
    { t: 'door', mass: 1, edge: 0, w: 1.6, h: 2.6 },
    { t: 'chimneys', at: [[-6,1,11.4,1.3,0.7],[3,1,11.4,1.3,0.7],[8,-1,11.4,1.3,0.7]], color: 'c9c6bc' }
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
