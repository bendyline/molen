// Temple of Yan Hui: The Fusheng Hall of the Temple of Yan Hui in Qufu: a broad red hall on a stone terrace under a double-eaved hip-and-gable roof of grey-green tile, with stone columns across the front and red lattice doors.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'temple_of_yan_hui',
  title: 'Temple of Yan Hui',
  anchor: [116.9886465,35.6008629],
  heading: 7,
  description: 'The Fusheng Hall of the Temple of Yan Hui in Qufu: a broad red hall on a stone terrace under a double-eaved hip-and-gable roof of grey-green tile, with stone columns across the front and red lattice doors.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-15.68,9.14],[16.29,8.64],[15.95,-10.16],[-16.04,-9.65]]}], parts: [] };

const design = {
  front: 0,
  eastern: 'cn',
  ground: false,
  tone: { wall: '9a3428', trim: '33605a', roof: '5f7266', base: 'b0ab9e', glass: '3a2018', door: '8c2c20' },
  mat: { wall: 'stucco', roof: 'tile_glazed', trim: 'wood_painted_lap', base: 'stone_granite' },
  masses: [
    {
      of: 'plan',
      h: 1.2,
      floors: 1,
      color: 'b0ab9e',
      face: 'blank',
      base: false,
      cornice: 'none',
      slot: 'base',
      roof: { type: 'flat', color: 'b0ab9e', slot: 'base' }
    },
    {
      of: { rect: [0,-1.2,26,12.6,0] },
      y: 1.2,
      h: 5.4,
      floors: 1,
      face: 'blank',
      faces: { "0": { style: 'shoji', bay: 3.5, w: 2.7, h: 0.8, sillAt: 0.02, frame: '8c2c20', trim: '8c2c20', glass: '521a12' } },
      base: false,
      cornice: 'none',
      roof: { type: 'flared', rise: 2.2, over: 2.6, lift: 1, top: 1.8 }
    },
    {
      of: { rect: [0,-1.2,21.4,9,0] },
      y: 8.2,
      h: 1.8,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'irimoya', rise: 4.6, over: 2.3, lift: 1.3, gableColor: '9a3428' }
    }
  ],
  parts: [
    { t: 'box', at: [-14,1.2,7.2], size: [0.52,5.3,0.52], color: 'c2beb2' },
    { t: 'box', at: [-10,1.2,7.2], size: [0.52,5.3,0.52], color: 'c2beb2' },
    { t: 'box', at: [-6,1.2,7.2], size: [0.52,5.3,0.52], color: 'c2beb2' },
    { t: 'box', at: [-2,1.2,7.2], size: [0.52,5.3,0.52], color: 'c2beb2' },
    { t: 'box', at: [2,1.2,7.2], size: [0.52,5.3,0.52], color: 'c2beb2' },
    { t: 'box', at: [6,1.2,7.2], size: [0.52,5.3,0.52], color: 'c2beb2' },
    { t: 'box', at: [10,1.2,7.2], size: [0.52,5.3,0.52], color: 'c2beb2' },
    { t: 'box', at: [14,1.2,7.2], size: [0.52,5.3,0.52], color: 'c2beb2' },
    { t: 'box', at: [-14,1.2,-7.6], size: [0.5,5.3,0.5], color: '9a3428' },
    { t: 'box', at: [-14,1.2,-2.6], size: [0.5,5.3,0.5], color: '9a3428' },
    { t: 'box', at: [-14,1.2,2.4], size: [0.5,5.3,0.5], color: '9a3428' },
    { t: 'box', at: [14,1.2,-7.6], size: [0.5,5.3,0.5], color: '9a3428' },
    { t: 'box', at: [14,1.2,-2.6], size: [0.5,5.3,0.5], color: '9a3428' },
    { t: 'box', at: [14,1.2,2.4], size: [0.5,5.3,0.5], color: '9a3428' },
    { t: 'box', at: [0,5.8,7.2], size: [28.6,0.75,0.3], color: '33605a' },
    { near: 2, t: 'box', at: [-13.5,6,7.42], size: [0.5,0.4,0.14], color: 'c9a94a' },
    { near: 2, t: 'box', at: [-12.272727272727273,6,7.42], size: [0.5,0.4,0.14], color: 'c9a94a' },
    { near: 2, t: 'box', at: [-11.045454545454545,6,7.42], size: [0.5,0.4,0.14], color: 'c9a94a' },
    { near: 2, t: 'box', at: [-9.818181818181818,6,7.42], size: [0.5,0.4,0.14], color: 'c9a94a' },
    { near: 2, t: 'box', at: [-8.59090909090909,6,7.42], size: [0.5,0.4,0.14], color: 'c9a94a' },
    { near: 2, t: 'box', at: [-7.363636363636363,6,7.42], size: [0.5,0.4,0.14], color: 'c9a94a' },
    { near: 2, t: 'box', at: [-6.136363636363637,6,7.42], size: [0.5,0.4,0.14], color: 'c9a94a' },
    { near: 2, t: 'box', at: [-4.909090909090908,6,7.42], size: [0.5,0.4,0.14], color: 'c9a94a' },
    { near: 2, t: 'box', at: [-3.6818181818181817,6,7.42], size: [0.5,0.4,0.14], color: 'c9a94a' },
    { near: 2, t: 'box', at: [-2.454545454545455,6,7.42], size: [0.5,0.4,0.14], color: 'c9a94a' },
    { near: 2, t: 'box', at: [-1.2272727272727266,6,7.42], size: [0.5,0.4,0.14], color: 'c9a94a' },
    { near: 2, t: 'box', at: [0,6,7.42], size: [0.5,0.4,0.14], color: 'c9a94a' },
    { near: 2, t: 'box', at: [1.2272727272727266,6,7.42], size: [0.5,0.4,0.14], color: 'c9a94a' },
    { near: 2, t: 'box', at: [2.454545454545455,6,7.42], size: [0.5,0.4,0.14], color: 'c9a94a' },
    { near: 2, t: 'box', at: [3.6818181818181834,6,7.42], size: [0.5,0.4,0.14], color: 'c9a94a' },
    { near: 2, t: 'box', at: [4.90909090909091,6,7.42], size: [0.5,0.4,0.14], color: 'c9a94a' },
    { near: 2, t: 'box', at: [6.136363636363637,6,7.42], size: [0.5,0.4,0.14], color: 'c9a94a' },
    { near: 2, t: 'box', at: [7.363636363636363,6,7.42], size: [0.5,0.4,0.14], color: 'c9a94a' },
    { near: 2, t: 'box', at: [8.59090909090909,6,7.42], size: [0.5,0.4,0.14], color: 'c9a94a' },
    { near: 2, t: 'box', at: [9.818181818181817,6,7.42], size: [0.5,0.4,0.14], color: 'c9a94a' },
    { near: 2, t: 'box', at: [11.045454545454547,6,7.42], size: [0.5,0.4,0.14], color: 'c9a94a' },
    { near: 2, t: 'box', at: [12.272727272727273,6,7.42], size: [0.5,0.4,0.14], color: 'c9a94a' },
    { near: 2, t: 'box', at: [13.5,6,7.42], size: [0.5,0.4,0.14], color: 'c9a94a' },
    { t: 'box', at: [0,9.5,3.55], size: [21.6,0.6,0.25], color: '33605a', near: 1 },
    { t: 'box', at: [0,8.5,3.55], size: [2.2,1.5,0.16], color: '1f3f6c', near: 1 },
    { t: 'box', at: [0,8.75,3.66], size: [1.5,1,0.06], color: 'c9a33c', near: 1 },
    { t: 'box', at: [0,14.45,-1.2], size: [13,0.6,0.5], color: '46584c' },
    { t: 'box', at: [-6.4,14.6,-1.2], size: [0.6,1.4,0.6], color: '46584c' },
    { t: 'box', at: [6.4,14.6,-1.2], size: [0.6,1.4,0.6], color: '46584c' },
    { t: 'steps', mass: 0, edge: 0, w: 7, h: 1.2, n: 6, out: 0.35, slot: 'base', color: 'b0ab9e' }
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
