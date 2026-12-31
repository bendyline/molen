// Museum of Oriental Ceramics, Osaka: City museum of ceramics on Nakanoshima: windowless blocks of brown tile at different heights with deep dark recesses and pyramid roof lights, and a glass entrance hall at the west end.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'museum_of_oriental_ceramics_osaka',
  title: 'Museum of Oriental Ceramics, Osaka',
  anchor: [135.50551024,34.69343502],
  heading: 22.62,
  description: 'City museum of ceramics on Nakanoshima: windowless blocks of brown tile at different heights with deep dark recesses and pyramid roof lights, and a glass entrance hall at the west end.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: 'a2754e', wall2: 'd4d4cc', trim: '5a4a3c', roof: '75777a', base: '8c7a66', glass: '4d7474', door: '2a2a2a' },
  mat: { wall: 'brick', roof: 'membrane', base: 'stone_granite', trim: 'metal_painted' },
  ground: false,
  masses: [
    {
      of: { ring: [[-8.6,-7.3],[-8.6,9.7],[20.4,9.7],[20.4,-7.3]] },
      h: 9.4,
      floors: 1,
      face: 'blank',
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { ring: [[20.4,-5.9],[20.4,11.6],[41,11.6],[41,-5.9]] },
      h: 11.8,
      floors: 1,
      face: 'blank',
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { ring: [[-14,-11.8],[-14,-2],[8.3,-2],[8.3,-11.8]] },
      h: 12.4,
      floors: 1,
      face: 'blank',
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.5 },
      y: 0.02
    },
    {
      of: { ring: [[-41,-7.2],[-41,3.7],[-22,3.7],[-22,-7.2]] },
      h: 9,
      floors: 1,
      face: 'blank',
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { ring: [[-34.1,1],[-34.1,12],[-8.6,12],[-8.6,1]] },
      h: 7.6,
      floors: 2,
      face: { style: 'curtain', bay: 1.8 },
      base: false,
      cornice: 'modern',
      roof: { type: 'flat' },
      y: 0.02
    },
    {
      of: { ring: [[-22,-9.3],[-22,1],[-14,1],[-14,-9.3]] },
      h: 9,
      floors: 1,
      face: 'blank',
      roof: { type: 'flat', parapet: 0.5 },
      y: 0.02
    }
  ],
  parts: [
    {
      t: 'boxes',
      slot: 'door',
      at: [[25.5,4.2,11.62,4.6,5,0.14,0],[0,3.6,9.72,3.2,3.8,0.14,0],[33,2.5,11.62,0.6,6,0.14,0],[36,2.5,11.62,0.6,6,0.14,0],[6.5,1,9.72,0.6,6.4,0.14,0],[14,0.2,9.72,2.2,3,0.14,0]]
    },
    { t: 'boxes', slot: 'trim', near: 1, at: [[25.5,6.7,11.72,4.7,0.18,0.12,0],[25.5,4.2,11.72,0.18,5,0.12,0]] },
    { t: 'boxes', slot: 'trim', color: 'e8e6e0', at: [[18.4,2.6,9.78,1.8,6,0.14,0]] },
    { t: 'boxes', slot: 'trim', color: 'd8d8d2', at: [[14,3.3,10.8,4.6,0.3,2.2,0]] },
    {
      t: 'sheet',
      slot: 'glass',
      color: '7fa49a',
      faces: [
        [[-0.5,9.950000000000001,2.5],[6.5,9.950000000000001,2.5],[3,12,-1]],
        [[6.5,9.950000000000001,2.5],[6.5,9.950000000000001,-4.5],[3,12,-1]],
        [[6.5,9.950000000000001,-4.5],[-0.5,9.950000000000001,-4.5],[3,12,-1]],
        [[-0.5,9.950000000000001,-4.5],[-0.5,9.950000000000001,2.5],[3,12,-1]]
      ]
    },
    {
      t: 'sheet',
      slot: 'glass',
      color: '7fa49a',
      faces: [
        [[26.5,12.350000000000001,5.5],[33.5,12.350000000000001,5.5],[30,14.4,2]],
        [[33.5,12.350000000000001,5.5],[33.5,12.350000000000001,-1.5],[30,14.4,2]],
        [[33.5,12.350000000000001,-1.5],[26.5,12.350000000000001,-1.5],[30,14.4,2]],
        [[26.5,12.350000000000001,-1.5],[26.5,12.350000000000001,5.5],[30,14.4,2]]
      ]
    },
    { t: 'steps', mass: 0, edge: 1, u: 0.75, n: 4, w: 14, h: 0.6, out: 2 }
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
