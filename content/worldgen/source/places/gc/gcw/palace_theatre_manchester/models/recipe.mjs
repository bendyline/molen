// Palace Theatre, Manchester: The Palace Theatre on Oxford Street, Manchester: a plain block faced in cream terracotta tiles, a taller tiled middle bay lettered Palace Theatre with tall narrow windows and a projecting wedge-shaped sign, and a long canopy over the doors.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'palace_theatre_manchester',
  title: 'Palace Theatre, Manchester',
  anchor: [-2.2409019,53.4750664],
  heading: 61.821,
  description: 'The Palace Theatre on Oxford Street, Manchester: a plain block faced in cream terracotta tiles, a taller tiled middle bay lettered Palace Theatre with tall narrow windows and a projecting wedge-shaped sign, and a long canopy over the doors.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[19.91,25.83],[23.42,22.67],[23.15,-18.6],[8.38,-19.26],[8.09,-25.86],[-23.32,-25.96],[-22.66,15.72],[-23.03,23.19]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 7,
  tone: { wall: 'c9b58e', trim: 'd8c8a4', base: '3a3630', roof: '5e5a56', glass: '2a3238', door: '4a2c22' },
  mat: { wall: 'stucco', roof: 'membrane', trim: 'stucco' },
  masses: [
    {
      of: 'plan',
      h: 14.5,
      floors: [5,4.8,4.7],
      face: { style: 'modern', bay: 5, w: 1.2, h: 0.55, frame: '4a4038', trim: 'd8c8a4', rows: { "0": 'blank' } },
      faces: {
        "3": 'blank',
        "4": 'blank',
        "5": 'blank',
        "7": {
          style: 'modern',
          bay: 3.6,
          w: 1.2,
          h: 0.55,
          frame: '4a4038',
          trim: 'd8c8a4',
          rows: { "0": 'blank', "2": { h: 0.4 } }
        }
      },
      courses: [1],
      cornice: 'band',
      base: { h: 0.8, out: 0.08 },
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { ring: [[-11,16.93],[-11,24.38],[7,25.46],[7,18.01]] },
      y: 0.02,
      h: 17.6,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'band',
      corniceScale: 1.3,
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { rect: [19,17.3,9,10.600000000000001,0] },
      y: 0.03,
      h: 17,
      floors: [5,4,4,4],
      face: { style: 'modern', bay: 3, w: 1.2, h: 0.55, frame: '4a4038', trim: 'd8c8a4' },
      cornice: 'band',
      base: false,
      roof: { type: 'mansard', lower: 1.4, lowerRise: 2.4, deck: true, color: '45474c' }
    }
  ],
  parts: [
    { t: 'box', at: [-9.586226468734136,5.6,24.560000000000002], size: [0.3,9.6,0.2], color: 'd8c8a4', deg: 3.45 },
    { t: 'box', at: [-6.591663388970661,5.6,24.740000000000002], size: [0.3,9.6,0.2], color: 'd8c8a4', deg: 3.45 },
    { t: 'box', at: [-3.497281539881737,5.6,24.93], size: [0.3,9.6,0.2], color: 'd8c8a4', deg: 3.45 },
    { t: 'box', at: [-0.5027184601182628,5.6,25.11], size: [0.3,9.6,0.2], color: 'd8c8a4', deg: 3.45 },
    { t: 'box', at: [2.5916633889706606,5.6,25.3], size: [0.3,9.6,0.2], color: 'd8c8a4', deg: 3.45 },
    { t: 'box', at: [5.586226468734135,5.6,25.48], size: [0.3,9.6,0.2], color: 'd8c8a4', deg: 3.45 },
    { t: 'box', at: [-8.1,6,24.62], size: [1.5,7.6,0.08], color: '2a3238', slot: 'glass', deg: 3.45 },
    { t: 'box', at: [-5,6,24.81], size: [1.5,7.6,0.08], color: '2a3238', slot: 'glass', deg: 3.45 },
    { t: 'box', at: [1,6,25.169999999999998], size: [1.5,7.6,0.08], color: '2a3238', slot: 'glass', deg: 3.45 },
    { t: 'box', at: [4.1,6,25.36], size: [1.5,7.6,0.08], color: '2a3238', slot: 'glass', deg: 3.45 },
    { t: 'sign', at: [-2,25.02], deg: 3.45, y: 15.8, h: 1.25, text: 'PALACE THEATRE', color: '24262c', w: 16 },
    { t: 'box', at: [-2.75,6,26.369999999999997], size: [0.18,9,3], color: '1f4a42', deg: -22.55 },
    { t: 'sign', at: [-3,26.37], deg: 67.45, y: 8.4, h: 0.8, text: 'ON\nSTAGE\nNOW', color: 'e8eee6', w: 2.6 },
    { t: 'box', at: [-1.25,6,26.369999999999997], size: [0.18,9,3], color: '1f4a42', deg: 29.45 },
    { t: 'sign', at: [-1,26.37], deg: -60.55, y: 8.4, h: 0.8, text: 'ON\nSTAGE\nNOW', color: 'e8eee6', w: 2.6 },
    { t: 'box', at: [-4,4.1,25.55], size: [37,0.9,2.4], color: '2a2c30', deg: 3.45 },
    { t: 'box', at: [-4,4.05,25.6], size: [36.8,0.1,2.45], color: 'f2ead0', deg: 3.45 },
    { t: 'sign', at: [-2,26.92], deg: 3.45, y: 4.3, h: 0.5, text: 'PALACE THEATRE MANCHESTER', color: 'f4f0e4', w: 16 },
    { t: 'door', at: [-8,24.66], deg: 3.45, w: 2, h: 3.3, lights: [2,2], color: '4a2c22' },
    { t: 'door', at: [-5,24.84], deg: 3.45, w: 2, h: 3.3, lights: [2,2], color: '4a2c22' },
    { t: 'door', at: [-2,25.02], deg: 3.45, w: 2, h: 3.3, lights: [2,2], color: '4a2c22' },
    { t: 'door', at: [1,25.2], deg: 3.45, w: 2, h: 3.3, lights: [2,2], color: '4a2c22' },
    { t: 'door', at: [4,25.38], deg: 3.45, w: 2, h: 3.3, lights: [2,2], color: '4a2c22' },
    { t: 'box', at: [-19,1,23.52], size: [1.3,2.3,0.14], color: '9ab4c8', deg: 3.45 },
    { t: 'box', at: [-16,1,23.7], size: [1.3,2.3,0.14], color: '9ab4c8', deg: 3.45 },
    { t: 'box', at: [-13,1,23.88], size: [1.3,2.3,0.14], color: '9ab4c8', deg: 3.45 },
    { t: 'box', at: [10,1,25.279999999999998], size: [1.3,2.3,0.14], color: '9ab4c8', deg: 3.45 },
    { t: 'box', at: [13,1,25.459999999999997], size: [1.3,2.3,0.14], color: '9ab4c8', deg: 3.45 },
    { t: 'box', at: [16,1,25.639999999999997], size: [1.3,2.3,0.14], color: '9ab4c8', deg: 3.45 },
    { t: 'box', at: [23.62,12.6,17.3], size: [0.16,2.8,5.4], color: '1c1c1e' },
    { t: 'sign', at: [23.74,17.3], deg: -90, y: 13.2, h: 0.75, text: 'PALACE\nTHEATRE', color: 'e8dcc0', w: 4.8 },
    { t: 'box', at: [23.62,6.6,17.3], size: [0.16,5,4.2], color: '9a3a30' }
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
