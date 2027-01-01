// Mantoku-ji: The main hall of Mantoku-ji at Obama: a weathered timber hall on a stone base on the hillside, with a veranda, a broad grey hip-and-gable roof and a porch roof on posts over the entrance stair.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'mantoku_ji',
  title: 'Mantoku-ji',
  anchor: [135.78528382,35.46886436],
  heading: -72.64597536,
  description: 'The main hall of Mantoku-ji at Obama: a weathered timber hall on a stone base on the hillside, with a veranda, a broad grey hip-and-gable roof and a porch roof on posts over the entrance stair.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-9.72,-7.42],[-9.58,10.12],[9.8,10.18],[9.83,-7.66],[2.98,-7.56],[2.95,-10.1],[-3.12,-9.98],[-3.09,-7.45]]
    }
  ],
  parts: []
};

const design = {
  front: 5,
  eastern: 'jp',
  ground: false,
  tone: { wall: '7c6a56', trim: '4a3c30', roof: '6c7178', base: '8c897e', glass: '3a3026', door: '5a4634' },
  mat: { wall: 'wood_vertical', roof: 'tile_ceramic', trim: 'wood_painted_lap', base: 'stone_drywall' },
  masses: [
    {
      of: 'plan',
      h: 1.3,
      floors: 1,
      color: '8c897e',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', color: '8c897e' }
    },
    {
      of: { rect: [0,2,15.4,13.4,0] },
      y: 1.3,
      h: 3.9,
      floors: 1,
      face: { style: 'shoji', bay: 2.55, w: 2.05, h: 0.72, sillAt: 0.04, frame: '4a3c30', trim: '4a3c30', glass: 'a89878' },
      base: false,
      cornice: 'none',
      roof: { type: 'irimoya', rise: 5.2, over: 2.5, lift: 0.9, gableColor: '7c6a56' }
    }
  ],
  parts: [
    { t: 'box', at: [0,1.25,1.4], size: [18.6,0.2,16.6], color: '4a3c30' },
    { t: 'box', at: [-9,1.3,-6.6], size: [0.22,3.6,0.22], color: '7c6a56' },
    { t: 'box', at: [-6,1.3,-6.6], size: [0.22,3.6,0.22], color: '7c6a56' },
    { t: 'box', at: [-3,1.3,-6.6], size: [0.22,3.6,0.22], color: '7c6a56' },
    { t: 'box', at: [0,1.3,-6.6], size: [0.22,3.6,0.22], color: '7c6a56' },
    { t: 'box', at: [3,1.3,-6.6], size: [0.22,3.6,0.22], color: '7c6a56' },
    { t: 'box', at: [6,1.3,-6.6], size: [0.22,3.6,0.22], color: '7c6a56' },
    { t: 'box', at: [9,1.3,-6.6], size: [0.22,3.6,0.22], color: '7c6a56' },
    { t: 'box', at: [-9,1.3,-2.4], size: [0.22,3.6,0.22], color: '7c6a56' },
    { t: 'box', at: [-9,1.3,2], size: [0.22,3.6,0.22], color: '7c6a56' },
    { t: 'box', at: [-9,1.3,6], size: [0.22,3.6,0.22], color: '7c6a56' },
    { t: 'box', at: [-9,1.3,9.4], size: [0.22,3.6,0.22], color: '7c6a56' },
    { t: 'box', at: [9,1.3,-2.4], size: [0.22,3.6,0.22], color: '7c6a56' },
    { t: 'box', at: [9,1.3,2], size: [0.22,3.6,0.22], color: '7c6a56' },
    { t: 'box', at: [9,1.3,6], size: [0.22,3.6,0.22], color: '7c6a56' },
    { t: 'box', at: [9,1.3,9.4], size: [0.22,3.6,0.22], color: '7c6a56' },
    { near: 1, t: 'box', at: [-6,2.2,-6.9], size: [6.2,0.14,0.14], color: '4a3c30' },
    { near: 1, t: 'box', at: [-9,1.45,-6.9], size: [0.14,0.9,0.14], color: '4a3c30' },
    { near: 1, t: 'box', at: [-7.8,1.45,-6.9], size: [0.14,0.9,0.14], color: '4a3c30' },
    { near: 1, t: 'box', at: [-6.6,1.45,-6.9], size: [0.14,0.9,0.14], color: '4a3c30' },
    { near: 1, t: 'box', at: [-5.4,1.45,-6.9], size: [0.14,0.9,0.14], color: '4a3c30' },
    { near: 1, t: 'box', at: [-4.2,1.45,-6.9], size: [0.14,0.9,0.14], color: '4a3c30' },
    { near: 1, t: 'box', at: [-3,1.45,-6.9], size: [0.14,0.9,0.14], color: '4a3c30' },
    { near: 1, t: 'box', at: [6,2.2,-6.9], size: [6.2,0.14,0.14], color: '4a3c30' },
    { near: 1, t: 'box', at: [3,1.45,-6.9], size: [0.14,0.9,0.14], color: '4a3c30' },
    { near: 1, t: 'box', at: [4.2,1.45,-6.9], size: [0.14,0.9,0.14], color: '4a3c30' },
    { near: 1, t: 'box', at: [5.4,1.45,-6.9], size: [0.14,0.9,0.14], color: '4a3c30' },
    { near: 1, t: 'box', at: [6.6,1.45,-6.9], size: [0.14,0.9,0.14], color: '4a3c30' },
    { near: 1, t: 'box', at: [7.8,1.45,-6.9], size: [0.14,0.9,0.14], color: '4a3c30' },
    { near: 1, t: 'box', at: [9,1.45,-6.9], size: [0.14,0.9,0.14], color: '4a3c30' },
    { t: 'box', at: [0,4.45,-6.6], size: [18.4,0.45,0.3], color: '4a3c30' },
    { t: 'box', at: [-2.6,0,-9.7], size: [0.36,3.7,0.36], color: '7c6a56' },
    { t: 'box', at: [2.6,0,-9.7], size: [0.36,3.7,0.36], color: '7c6a56' },
    { t: 'box', at: [0,3.45,-9.7], size: [5.8,0.4,0.3], color: '4a3c30' },
    { t: 'sheet', slot: 'roof', faces: [[[-3.9,3.75,-11],[-3.6,4.75,-7.2],[3.6,4.75,-7.2],[3.9,3.75,-11]]] },
    { t: 'sheet', slot: 'trim', color: '4a3c30', faces: [[[-3.9,3.7,-11],[3.9,3.7,-11],[3.6,4.7,-7.2],[-3.6,4.7,-7.2]]] },
    { t: 'box', at: [0,-0.6,-8.4], size: [4.6,1.9,0.55], color: '9a968a' },
    { t: 'box', at: [0,-0.6,-8.950000000000001], size: [4.6,1.5999999999999999,0.55], color: '9a968a' },
    { t: 'box', at: [0,-0.6,-9.5], size: [4.6,1.2999999999999998,0.55], color: '9a968a' },
    { t: 'box', at: [0,-0.6,-10.05], size: [4.6,1,0.55], color: '9a968a' },
    { t: 'box', at: [0,-0.6,-10.600000000000001], size: [4.6,0.7,0.55], color: '9a968a' },
    { t: 'box', at: [0,10.3,2], size: [8.6,0.55,0.55], color: '4c5056' },
    { t: 'box', at: [-4.3,10.4,2], size: [0.6,1,0.7], color: '4c5056' },
    { t: 'box', at: [4.3,10.4,2], size: [0.6,1,0.7], color: '4c5056' }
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
