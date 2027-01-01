// Melville Castle: Melville Castle near Dalkeith, James Playfair's castellated house of about 1790: a grey stone centre block between two round turrets, lower embattled wings, hood-moulded windows, pointed windows in the turrets and an arched entrance porch.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'melville_castle',
  title: 'Melville Castle',
  anchor: [-3.10441909,55.89100614],
  heading: -3.814,
  description: 'Melville Castle near Dalkeith, James Playfair\'s castellated house of about 1790: a grey stone centre block between two round turrets, lower embattled wings, hood-moulded windows, pointed windows in the turrets and an arched entrance porch.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 8,
  tone: { wall: '98948a', trim: 'bcb8ac', roof: '5e5e60', base: '7e7a70', door: '4a3424' },
  mat: { wall: 'stone_ashlar', roof: 'membrane', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [9.8,-0.2999999999999998,17.6,15.4,0] },
      h: 14.6,
      floors: [4.6,5.2,4],
      face: {
        style: 'georgian',
        bay: 3.6,
        w: 1.6,
        h: 0.58,
        lights: [3,3],
        surround: 'hood',
        frame: 'e6e4dc',
        trim: 'bcb8ac',
        rows: {
          "2": { style: 'georgian', bay: 3.6, w: 1.6, h: 0.52, lights: [3,2], surround: 'hood', frame: 'e6e4dc', trim: 'bcb8ac' }
        }
      },
      courses: [2],
      cornice: 'corbel',
      corniceColor: 'bcb8ac',
      base: { h: 0.5, color: '7e7a70' },
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.8, gap: 0.6, h: 0.6 }, coping: 'bcb8ac' }
    },
    {
      of: { rect: [-16.224999999999998,-0.8749999999999996,34.35,15.649999999999999,0] },
      h: 9.2,
      floors: [4.6,4.2],
      face: { style: 'georgian', bay: 3.6, w: 1.6, h: 0.58, lights: [3,3], surround: 'hood', frame: 'e6e4dc', trim: 'bcb8ac' },
      courses: [1],
      cornice: 'band',
      corniceColor: 'bcb8ac',
      base: { h: 0.5, color: '7e7a70' },
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.8, gap: 0.6, h: 0.6 }, coping: 'bcb8ac' },
      y: 0.02
    },
    {
      of: { rect: [25.825,0.1499999999999999,14.350000000000001,15.7,0] },
      h: 9.2,
      floors: [4.6,4.2],
      face: { style: 'georgian', bay: 3.6, w: 1.6, h: 0.58, lights: [3,3], surround: 'hood', frame: 'e6e4dc', trim: 'bcb8ac' },
      courses: [1],
      cornice: 'band',
      corniceColor: 'bcb8ac',
      base: { h: 0.5, color: '7e7a70' },
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.8, gap: 0.6, h: 0.6 }, coping: 'bcb8ac' },
      y: 0.02
    },
    {
      of: { circle: [1.2,7.8,2.25,10,0] },
      h: 17.4,
      floors: [4.4,4.2,4.2,4.6],
      face: { style: 'arched', bay: 2.2, n: 1, w: 0.9, h: 0.66, edge: 0.05, head: 'pointed', frame: 'e6e4dc', trim: 'bcb8ac' },
      courses: [3],
      cornice: 'corbel',
      corniceColor: 'bcb8ac',
      base: { h: 0.5, color: '7e7a70' },
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 0.7, gap: 0.5, h: 0.6 }, coping: 'bcb8ac' },
      y: 0.04
    },
    {
      of: { circle: [18.9,7.8,2.25,10,0] },
      h: 17.4,
      floors: [4.4,4.2,4.2,4.6],
      face: { style: 'arched', bay: 2.2, n: 1, w: 0.9, h: 0.66, edge: 0.05, head: 'pointed', frame: 'e6e4dc', trim: 'bcb8ac' },
      courses: [3],
      cornice: 'corbel',
      corniceColor: 'bcb8ac',
      base: { h: 0.5, color: '7e7a70' },
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 0.7, gap: 0.5, h: 0.6 }, coping: 'bcb8ac' },
      y: 0.06
    },
    {
      of: { circle: [1.1,-8.4,2.25,10,0] },
      h: 17.4,
      floors: [4.4,4.2,4.2,4.6],
      face: { style: 'arched', bay: 2.2, n: 1, w: 0.9, h: 0.66, edge: 0.05, head: 'pointed', frame: 'e6e4dc', trim: 'bcb8ac' },
      courses: [3],
      cornice: 'corbel',
      corniceColor: 'bcb8ac',
      base: { h: 0.5, color: '7e7a70' },
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 0.7, gap: 0.5, h: 0.6 }, coping: 'bcb8ac' },
      y: 0.08
    },
    {
      of: { circle: [18.8,-8.1,2.25,10,0] },
      h: 17.4,
      floors: [4.4,4.2,4.2,4.6],
      face: { style: 'arched', bay: 2.2, n: 1, w: 0.9, h: 0.66, edge: 0.05, head: 'pointed', frame: 'e6e4dc', trim: 'bcb8ac' },
      courses: [3],
      cornice: 'corbel',
      corniceColor: 'bcb8ac',
      base: { h: 0.5, color: '7e7a70' },
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 0.7, gap: 0.5, h: 0.6 }, coping: 'bcb8ac' },
      y: 0.1
    },
    {
      of: { rect: [9.9,8.3,5.2,2.5999999999999996,0] },
      h: 5.2,
      floors: 1,
      face: 'blank',
      cornice: 'band',
      corniceColor: 'bcb8ac',
      base: false,
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.8, gap: 0.6, h: 0.6 }, coping: 'bcb8ac' },
      y: 0.12
    }
  ],
  parts: [
    { t: 'door', mass: 7, edge: 0, w: 1.8, h: 3.4, head: 'pointed', surround: 'arch', color: '4a3424', steps: 1 },
    { t: 'chimneys', at: [[-28,-1,12.4,2,0.8],[-16,-1,12.4,2,0.8],[-6,-1,12.4,2,0.8],[26,0,12.4,2,0.8]] }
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
