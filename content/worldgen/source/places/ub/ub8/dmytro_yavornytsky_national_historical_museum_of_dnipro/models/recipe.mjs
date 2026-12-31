// Dmytro Yavornytsky National Historical Museum of Dnipro: The Yavornytsky Historical Museum in Dnipro: a plain pale low museum building with a taller middle hall, and beside it the lawn with its standing stone figures from the steppe (kurgan stelae).
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'dmytro_yavornytsky_national_historical_museum_of_dnipro',
  title: 'Dmytro Yavornytsky National Historical Museum of Dnipro',
  anchor: [35.06384951,48.45583891],
  heading: 37.569,
  description: 'The Yavornytsky Historical Museum in Dnipro: a plain pale low museum building with a taller middle hall, and beside it the lawn with its standing stone figures from the steppe (kurgan stelae).',
  estimates: ["Outline and wall positions follow the mapped building and 1 of its mapped parts to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-7.85,14.35],[-7.95,16.17],[8.89,15.96],[8.82,14.26],[16.15,14.37],[16.21,3.08],[17.2,3.07],[17.18,-8.65],[16.35,-8.76],[16.38,-15.54],[-16.14,-15.25],[-15.96,-6.9],[-17.22,-6.92],[-17.13,6.49],[-15.71,6.41],[-15.62,14.32]]
    }
  ],
  parts: [{"ring":[[-8.66,6.47],[9.28,6.41],[9.29,-15.32],[-8.64,-15.27]]}]
};

const design = {
  ground: false,
  front: 1,
  tone: { wall: 'd6cdb6', trim: 'ebe6d8', roof: '77746c', base: '8f877a', glass: '34454e', door: '4a3a2c' },
  mat: { wall: 'stucco', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 6,
      floors: 1,
      face: { style: 'modern', bay: 3.6, w: 1.3, h: 0.55, sillAt: 0.24 },
      base: { h: 0.8, out: 0.12 },
      cornice: 'band',
      pilasters: { bay: 3.6, w: 0.5, d: 0.16, color: 'ebe6d8' },
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: 'part:0',
      y: 0.02,
      h: 9,
      floors: 1,
      face: { style: 'ribbon', h: 0.14, sillAt: 0.76 },
      base: false,
      cornice: 'modern',
      roof: { type: 'flat', parapet: 0.4 }
    }
  ],
  parts: [
    { t: 'canopy', mass: 0, edge: 1, w: 9, depth: 3, y: 4, thick: 0.5, color: 'ebe6d8' },
    {
      t: 'rods',
      color: 'ebe6d8',
      lines: [
        [[-3.3,0,18.6],[-3.3,4.05,18.6],0.2],
        [[-0.8,0,18.6],[-0.8,4.05,18.6],0.2],
        [[1.8,0,18.6],[1.8,4.05,18.6],0.2],
        [[4.3,0,18.6],[4.3,4.05,18.6],0.2]
      ]
    },
    { t: 'door', mass: 0, edge: 1, x: 6.4, w: 1.5, h: 3 },
    { t: 'door', mass: 0, edge: 1, x: 8.4, w: 1.5, h: 3 },
    { t: 'door', mass: 0, edge: 1, x: 10.4, w: 1.5, h: 3 },
    {
      t: 'statue',
      at: [23,-6],
      h: 2.6,
      pedestal: [0,0],
      deg: -14,
      color: '8a857a',
      pose: 'stand',
      arms: 'pray',
      wear: 'robe',
      hat: 'cap',
      hair: 'none'
    },
    {
      t: 'statue',
      at: [26.5,-3],
      h: 1.7,
      pedestal: [0,0],
      deg: 0,
      color: '8a857a',
      pose: 'stand',
      arms: 'pray',
      wear: 'robe',
      hat: 'helmet',
      hair: 'none'
    },
    {
      t: 'statue',
      at: [22,1],
      h: 2.1,
      pedestal: [0,0],
      deg: 14,
      color: '8a857a',
      pose: 'stand',
      arms: 'pray',
      wear: 'robe',
      hat: 'cap',
      hair: 'none'
    },
    {
      t: 'statue',
      at: [28,2],
      h: 2.3,
      pedestal: [0,0],
      deg: -14,
      color: '8a857a',
      pose: 'stand',
      arms: 'pray',
      wear: 'robe',
      hat: 'helmet',
      hair: 'none'
    },
    {
      t: 'statue',
      at: [24.5,5],
      h: 1.5,
      pedestal: [0,0],
      deg: 0,
      color: '8a857a',
      pose: 'stand',
      arms: 'pray',
      wear: 'robe',
      hat: 'cap',
      hair: 'none'
    },
    {
      t: 'statue',
      at: [30,-5],
      h: 1.9,
      pedestal: [0,0],
      deg: 14,
      color: '8a857a',
      pose: 'stand',
      arms: 'pray',
      wear: 'robe',
      hat: 'helmet',
      hair: 'none'
    },
    {
      t: 'statue',
      at: [27,8],
      h: 2,
      pedestal: [0,0],
      deg: -14,
      color: '8a857a',
      pose: 'stand',
      arms: 'pray',
      wear: 'robe',
      hat: 'cap',
      hair: 'none'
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
