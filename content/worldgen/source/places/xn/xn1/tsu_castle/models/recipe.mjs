// Tsu Castle: The reconstructed north-east corner turret of Tsu Castle: three small white storeys under flared grey tile roofs on a tall battered base of rough stone.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'tsu_castle',
  title: 'Tsu Castle',
  anchor: [136.5085012,34.7176973],
  heading: -0.423036,
  description: 'The reconstructed north-east corner turret of Tsu Castle: three small white storeys under flared grey tile roofs on a tall battered base of rough stone.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -22,
    z: -10.5,
    step: 6,
    nx: 7,
    h: [0.4,0.1,0.1,0.3,0.6,0.9,1.3,0.1,-0.2,-0.2,0,0.4,0.8,1.1,-0.4,-0.6,-0.7,-0.4,0.1,0.6,1,-0.8,-1,-1.2,-0.9,-0.3,0.2,0.6,-1.2,-1.4,-1.5,-1.5,-1,-0.4,0.1]
  }
};

const design = {
  front: 2,
  tone: { wall: 'e9e7df', trim: 'e4e2d8', roof: '545a60', base: '8d877a', glass: '2a2c2e', door: '4a3a30' },
  mat: { wall: 'plaster_lime', roof: 'tile_ceramic', base: 'stone_drywall' },
  masses: [
    {
      of: { rect: [0,0,8.8,8.8,0] },
      y: 5.2,
      h: 3.2,
      floors: 1,
      face: { style: 'slits', bay: 1.7, w: 0.6, h: 0.42, frame: '4a3a30', trim: 'd8d4c8' },
      base: false,
      cornice: 'none',
      roof: { type: 'flared', pitch: 26, over: 1.15, lift: 0.45, top: 1.35 }
    },
    {
      of: { rect: [0,0,6.5,6.5,0] },
      y: 9,
      h: 2.9,
      floors: 1,
      face: { style: 'slits', bay: 1.7, w: 0.6, h: 0.42, frame: '4a3a30', trim: 'd8d4c8' },
      base: false,
      cornice: 'none',
      roof: { type: 'flared', pitch: 26, over: 1.15, lift: 0.45, top: 1.15 }
    },
    {
      of: { rect: [0,0,4.6,4.6,0] },
      y: 12.4,
      h: 2.3,
      floors: 1,
      face: { style: 'slits', bay: 1.7, w: 0.6, h: 0.42, frame: '4a3a30', trim: 'd8d4c8' },
      base: false,
      cornice: 'none',
      roof: { type: 'irimoya', pitch: 32, over: 1.1, lift: 0.5, gablet: 0.5, color: '545a60' }
    }
  ],
  parts: [
    { t: 'prism', of: { rect: [0,0,12.4,12.4,0] }, h: 5.2, inset: 1.5, slot: 'base' },
    {
      t: 'sheet',
      slot: 'roof',
      color: '545a60',
      faces: [
        [[-1.7,8.2,5.800000000000001],[0,9.7,5.800000000000001],[0,9.7,3.7],[-1.7,8.2,3.7]],
        [[0,9.7,5.800000000000001],[1.7,8.2,5.800000000000001],[1.7,8.2,3.7],[0,9.7,3.7]]
      ]
    },
    {
      t: 'sheet',
      slot: 'roof',
      color: '545a60',
      faces: [
        [[4.7,11.7,1.3],[4.7,13.1,0],[2.5999999999999996,13.1,0],[2.5999999999999996,11.7,1.3]],
        [[4.7,13.1,0],[4.7,11.7,-1.3],[2.5999999999999996,11.7,-1.3],[2.5999999999999996,13.1,0]]
      ]
    },
    {
      t: 'sheet',
      slot: 'wall',
      faces: [[[-1.7,8.2,5.75],[1.7,8.2,5.75],[0,9.7,5.75]],[[4.65,11.7,1.3],[4.65,11.7,-1.3],[4.65,13.1,0]]]
    },
    { t: 'ridge', at: [0,0], w: 2.6, y: 16.55, h: 0.3, tail: 0.5, color: '3c4248' },
    { t: 'wall', path: [[-18,3],[-6.4,3]], h: 3.6, thick: 2.2, color: '8d877a' }
  ],
  eastern: 'jp',
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
