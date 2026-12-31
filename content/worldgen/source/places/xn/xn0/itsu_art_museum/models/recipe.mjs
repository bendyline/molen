// Itsuō Art Museum: The Itsuo Art Museum in Ikeda: a sharp flat-topped block of very dark brick with rows of small square openings on one face, and on the other a wide picture window and a deeply cut entrance with a pale ramp up to it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'itsu_art_museum',
  title: 'Itsuō Art Museum',
  anchor: [135.4287364,34.8255255],
  heading: -0.322675,
  description: 'The Itsuo Art Museum in Ikeda: a sharp flat-topped block of very dark brick with rows of small square openings on one face, and on the other a wide picture window and a deeply cut entrance with a pale ramp up to it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-8.89,23.26],[-8.67,16.99],[11.48,16.96],[11.46,-3.19],[18.68,-3.27],[18.74,-14.67],[11.77,-14.66],[11.76,-16.99],[-10.79,-17.2],[-10.94,-14.56],[-16.14,-14.64],[-16.19,16.92],[-15.88,17.07],[-15.87,23.27]],
      holes: [[[-4.26,0.78],[0.15,0.86],[0.22,-6.66],[-4.19,-6.74]]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 2,
  tone: { wall: '46413f', trim: '5a5450', roof: '6b6966', base: '3f3a38', glass: '69767b', door: '1d1c1c' },
  mat: { wall: 'brick', roof: 'membrane' },
  masses: [
    {
      of: {
        ring: [[-8.9,23.3],[-8.7,17],[11.5,17],[11.5,8.6],[8.3,8.6],[8.3,1.2],[11.5,1.2],[11.5,-3.2],[18.7,-3.3],[18.7,-14.7],[11.8,-14.7],[11.8,-17],[-10.8,-17.2],[-10.9,-14.6],[-16.1,-14.6],[-16.2,16.9],[-15.9,17.1],[-15.9,23.3]]
      },
      h: 4.5,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'none' }
    },
    {
      of: 'plan',
      y: 4.5,
      h: 6.4,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      grow: -0.03,
      roof: { type: 'flat', parapet: 0.35, coping: true }
    }
  ],
  parts: [
    { t: 'box', at: [9.85,4.38,4.9], size: [3.3,0.14,7.5], color: '302c2b', deg: 0 },
    { t: 'box', at: [9.9,0,4.9], size: [3.2,0.9,7.4], color: 'a9a296', deg: 0 },
    { t: 'window', at: [8.36,4.9], deg: -90, y: 0.9, w: 6.2, h: 3.1, head: 'flat', lights: [4,1], frame: '2b2826' },
    { t: 'box', at: [11.3,0.9,2.7], size: [0.3,3.5,0.3], color: '8a8580', deg: 0 },
    {
      t: 'window',
      at: [11.55,12.6],
      deg: -90,
      y: 1.4,
      w: 7.4,
      h: 3.1,
      head: 'flat',
      lights: [4,1],
      glass: '7f8a8c',
      frame: '8b7f66'
    },
    { t: 'window', mass: 1, edge: 2, u: 0.5, y: 1.4, w: 0.45, h: 2.8, head: 'flat', lights: [1,3], frame: '2b2826' },
    {
      t: 'boxes',
      slot: 'glass',
      color: '1a1716',
      bars: false,
      at: [[-7.4,4.6,17.02,0.55,0.28,0.06],[-5.2,4.6,17.02,0.55,0.28,0.06],[-3,4.6,17.02,0.55,0.28,0.06],[-0.8,4.6,17.02,0.55,0.28,0.06],[1.4,4.6,17.02,0.55,0.28,0.06],[3.6,4.6,17.02,0.55,0.28,0.06],[-6.3,5.7,17.02,0.55,0.28,0.06],[-4.1,5.7,17.02,0.55,0.28,0.06],[-1.9,5.7,17.02,0.55,0.28,0.06],[0.3,5.7,17.02,0.55,0.28,0.06],[2.5,5.7,17.02,0.55,0.28,0.06],[-7.4,6.8,17.02,0.55,0.28,0.06],[-5.2,6.8,17.02,0.55,0.28,0.06],[-3,6.8,17.02,0.55,0.28,0.06],[-0.8,6.8,17.02,0.55,0.28,0.06],[1.4,6.8,17.02,0.55,0.28,0.06],[3.6,6.8,17.02,0.55,0.28,0.06],[-6.3,7.9,17.02,0.55,0.28,0.06],[-4.1,7.9,17.02,0.55,0.28,0.06],[-1.9,7.9,17.02,0.55,0.28,0.06],[0.3,7.9,17.02,0.55,0.28,0.06],[2.5,7.9,17.02,0.55,0.28,0.06],[-7.4,9,17.02,0.55,0.28,0.06],[-5.2,9,17.02,0.55,0.28,0.06],[-3,9,17.02,0.55,0.28,0.06],[-0.8,9,17.02,0.55,0.28,0.06],[1.4,9,17.02,0.55,0.28,0.06],[3.6,9,17.02,0.55,0.28,0.06]]
    },
    { t: 'box', at: [13.2,0,4.9], size: [3.4,0.9,7.4], color: 'b3a68a', deg: 0 },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'bdae8c',
      faces: [
        [[11.5,0.9,8.6],[11.5,0.05,16],[14.9,0.05,16],[14.9,0.9,8.6]],
        [[14.9,0.9,8.6],[14.9,0.05,16],[14.9,0,16],[14.9,0,8.6]]
      ]
    },
    { t: 'box', at: [15.2,0,4.9], size: [0.35,0.68,7.4], color: 'aaa290', deg: 0 },
    { t: 'box', at: [15.549999999999999,0,4.9], size: [0.35,0.4600000000000001,7.4], color: 'aaa290', deg: 0 },
    { t: 'box', at: [15.899999999999999,0,4.9], size: [0.35,0.24000000000000005,7.4], color: 'aaa290', deg: 0 },
    {
      t: 'rods',
      color: '8d8d8a',
      near: 2,
      lines: [
        [[15,0,8.8],[15,1.9,8.8],0.04],
        [[15,0,10.6],[15,1.594,10.6],0.04],
        [[15,0,12.4],[15,1.2879999999999998,12.4],0.04],
        [[15,0,14.2],[15,0.9820000000000001,14.2],0.04],
        [[15,1.9,8.8],[15,0.98,14.2],0.03]
      ]
    },
    { t: 'rods', color: 'd8d8d6', lines: [[[18,0,0.2],[18,9.5,0.2],0.09],[[18,0,-1.6],[18,8.6,-1.6],0.09]] },
    { t: 'box', at: [16.8,0,-3.8], size: [0.5,2.6,1.3], color: '2a2a2a', deg: 0 },
    { t: 'box', at: [17.07,0.9,-3.8], size: [0.05,1.4,1.05], color: 'd8dcd8', deg: 0 }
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
