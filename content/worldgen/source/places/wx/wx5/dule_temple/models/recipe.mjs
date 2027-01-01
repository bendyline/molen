// Dule Temple: Dule Temple at Jizhou: the timber Guanyin Pavilion of 984 with a lower eave, a railed gallery and a great swept hip-and-gable roof over heavy brown brackets, and the Liao Mountain Gate with its hip roof and open middle bay in front of it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'dule_temple',
  title: 'Dule Temple',
  anchor: [117.3968309,40.0442026],
  heading: 4,
  description: 'Dule Temple at Jizhou: the timber Guanyin Pavilion of 984 with a lower eave, a railed gallery and a great swept hip-and-gable roof over heavy brown brackets, and the Liao Mountain Gate with its hip roof and open middle bay in front of it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 3,
  eastern: 'cn',
  ground: false,
  tone: { wall: '8a3b2c', roof: '8d877b', trim: '6b4030', base: 'a39b8c', glass: '2e1c16', door: '6c2a1e' },
  mat: { wall: 'wood_painted_lap', roof: 'tile_ceramic', base: 'stone_ashlar' },
  masses: [
    {
      of: { rect: [-0.3,0.6,24.5,19.5,0] },
      h: 1,
      floors: 1,
      face: 'blank',
      slot: 'base',
      base: false,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-0.3,0.6,20.4,14.6,0] },
      y: 1,
      h: 4.8,
      floors: 1,
      face: 'blank',
      faces: {
        "0": { style: 'shoji', bay: 4, w: 3.3, h: 0.78, sillAt: 0.05, frame: '5a271c', trim: '5a271c', glass: '2e1c16', n: 5 }
      },
      base: false,
      cornice: 'none',
      roof: { type: 'flared', rise: 3, top: 2.1, over: 3.2, lift: 0.9, brackets: true, rafters: '5c3a28' }
    },
    {
      of: { rect: [-0.3,0.6,17.6,12,0] },
      y: 7.6,
      h: 2.6,
      floors: 1,
      face: 'blank',
      color: '6b4030',
      base: false,
      cornice: 'band',
      corniceColor: '4f3022',
      corniceScale: 2,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-0.3,0.6,18,12.4,0] },
      y: 10.2,
      h: 4.4,
      floors: 1,
      face: { style: 'shoji', bay: 3.5, w: 2.7, h: 0.75, sillAt: 0.05, frame: '5a271c', trim: '5a271c', glass: '2e1c16' },
      base: false,
      cornice: 'none',
      roof: {
        type: 'irimoya',
        rise: 7,
        over: 3.9,
        lift: 1.5,
        gablet: 0.5,
        gableColor: '8a3b2c',
        brackets: true,
        rafters: '5c3a28'
      }
    },
    {
      of: { rect: [-6.1,39.6,5.8,8.6,-2.5] },
      h: 4.8,
      floors: 1,
      face: 'blank',
      faces: {
        "0": { style: 'shoji', bay: 2.7, w: 2.2, h: 0.6, sillAt: 0.3, frame: '5a271c', trim: '5a271c', glass: '2e1c16', n: 2 }
      },
      base: { h: 0.7, out: 0.6, color: 'a39b8c' },
      roof: { type: 'flat' }
    },
    {
      of: { rect: [4.5,40.05,5.8,8.6,-2.5] },
      h: 4.8,
      floors: 1,
      face: 'blank',
      faces: {
        "0": { style: 'shoji', bay: 2.7, w: 2.2, h: 0.6, sillAt: 0.3, frame: '5a271c', trim: '5a271c', glass: '2e1c16', n: 2 }
      },
      base: { h: 0.7, out: 0.6, color: 'a39b8c' },
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-0.8,39.85,16.4,8.6,-2.5] },
      y: 4.8,
      h: 0.9,
      floors: 1,
      face: 'blank',
      color: '6b4030',
      base: false,
      cornice: 'none',
      roof: { type: 'flared', rise: 3.6, over: 2.6, lift: 1.1, brackets: true, rafters: '5c3a28' }
    }
  ],
  parts: [
    { t: 'balustrade', mass: 2, edges: 'all', y: 2.6, h: 1.1, out: 1.6, color: '8a3b2c' },
    { t: 'bands', mass: 2, ys: [2.3], h: 0.3, out: 1.7, color: '6b4030' },
    {
      t: 'colonnade',
      mass: 1,
      edges: 'all',
      y: 0,
      h: 4.1,
      depth: 1.5,
      bay: 4,
      r: 0.27,
      beam: 0.4,
      color: '8a3b2c',
      roof: 0
    },
    {
      t: 'colonnade',
      mass: 3,
      edges: 'all',
      y: 0,
      h: 3.8,
      depth: 0.5,
      bay: 3.6,
      r: 0.22,
      beam: 0.3,
      color: '8a3b2c',
      roof: 0
    },
    { t: 'box', at: [-0.3,11.95,7.95], size: [2,2.4,0.25], color: '23303a' },
    { t: 'box', at: [-0.3,12.2,8.12], size: [1.6,1.9,0.08], color: '8c7a3c' },
    { t: 'box', at: [-0.3,12.4,8.19], size: [1.2,1.5,0.06], color: '23303a' },
    { t: 'steps', mass: 0, edge: 0, n: 5, w: 5, h: 1, out: 0.6 },
    {
      t: 'sculpt',
      at: [-6.1,0.6],
      y: 21.3,
      h: 1.9,
      color: '6d6a5e',
      shapes: [{"limb":[[0,0,0,0.35],[0,0.55,0,0.3],[0.3,1,0,0.14]]},{"ball":[0,0.15,0],"r":[0.45,0.25,0.3]}]
    },
    {
      t: 'sculpt',
      at: [5.5,0.6],
      y: 21.3,
      h: 1.9,
      color: '6d6a5e',
      shapes: [{"limb":[[0,0,0,0.35],[0,0.55,0,0.3],[-0.3,1,0,0.14]]},{"ball":[0,0.15,0],"r":[0.45,0.25,0.3]}]
    },
    { t: 'box', at: [-0.95,4.2,45.12], size: [3,1.2,0.2], deg: -2.5, color: 'd8d4c4' },
    {
      t: 'boxes',
      color: '2f5a44',
      at: [[-1.75,4.45,45.2148,0.55,0.7,0.05,-2.5],[-0.95,4.45,45.25,0.55,0.7,0.05,-2.5],[-0.1499999999999999,4.45,45.2852,0.55,0.7,0.05,-2.5]]
    },
    {
      t: 'colonnade',
      mass: 6,
      edges: 'all',
      y: -4.8,
      h: 5.4,
      depth: 0.9,
      bay: 4.2,
      r: 0.24,
      beam: 0.3,
      color: '8a3b2c',
      roof: 0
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
