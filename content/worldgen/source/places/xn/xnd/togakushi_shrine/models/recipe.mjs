// Togakushi Shrine: The worship hall of Togakushi Shrine Chu-sha: a timber hall with a tall dark hip-and-gable roof whose triangular gable faces the approach, a humped porch roof on wooden posts, white curtains, a wide stair and the sanctuary behind.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'togakushi_shrine',
  title: 'Togakushi Shrine',
  anchor: [138.0850352,36.7425209],
  heading: 0,
  description: 'The worship hall of Togakushi Shrine Chu-sha: a timber hall with a tall dark hip-and-gable roof whose triangular gable faces the approach, a humped porch roof on wooden posts, white curtains, a wide stair and the sanctuary behind.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  eastern: 'jp',
  ground: false,
  tone: { wall: '6e5440', trim: '3a2a20', roof: '54504c', base: '98948a', glass: '2e2018', door: '4a3020' },
  mat: { wall: 'wood_vertical', roof: 'metal_painted', trim: 'wood_painted_lap', base: 'stone_drywall' },
  masses: [
    {
      of: { ring: [[-9.2,-8.4],[-4.4,-8.4],[-4.4,-14.1],[4.7,-14.1],[4.9,-8.8],[9.2,-8.8],[9.2,11],[-9.2,11.3]] },
      h: 1.7,
      floors: 1,
      color: '98948a',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', color: '6a5a4a' }
    },
    {
      of: { rect: [-0.5,0.2,15.2,14.4,0] },
      y: 1.7,
      h: 4.6,
      floors: 1,
      face: { style: 'shoji', bay: 2.5, w: 1.9, h: 0.66, sillAt: 0.05, frame: '3a2a20', glass: '2e2018' },
      base: false,
      cornice: 'none',
      roof: { type: 'irimoya', rise: 6.3, over: 2.1, lift: 0.8, dir: 90, gableColor: '5c4434', gablet: 0.55 }
    },
    {
      of: { rect: [0.25,-10.9,7.6,6.2,0] },
      y: 1.7,
      h: 3.6,
      floors: 1,
      face: { style: 'shoji', bay: 3, w: 1.9, h: 0.66, sillAt: 0.05, frame: '3a2a20', glass: '2e2018' },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', rise: 2.6, dir: 90, over: 0.7, gableColor: '6e5440' }
    }
  ],
  parts: [
    {
      t: 'karahafu',
      mass: 1,
      edge: 0,
      w: 13,
      depth: 4.6,
      y: 3.9,
      rise: 1.6,
      post: 0.27,
      color: '54504c',
      trim: '3a2a20',
      wood: '6e5440'
    },
    { t: 'box', at: [-7.1,1.7,9], size: [0.32,4.4,0.32], color: '6e5440', deg: 0 },
    { t: 'box', at: [-3.1,1.7,9], size: [0.32,4.4,0.32], color: '6e5440', deg: 0 },
    { t: 'box', at: [1.1,1.7,9], size: [0.32,4.4,0.32], color: '6e5440', deg: 0 },
    { t: 'box', at: [5.1,1.7,9], size: [0.32,4.4,0.32], color: '6e5440', deg: 0 },
    { t: 'box', at: [-0.5,5.75,9], size: [13.8,0.36,0.36], color: '3a2a20', deg: 0 },
    { t: 'box', at: [-4.6,4.1,9.2], size: [3.8,1.35,0.05], color: 'f8f6ee', deg: 0, slot: 'trim' },
    { t: 'box', at: [-0.5,4.1,9.2], size: [3.8,1.35,0.05], color: 'f8f6ee', deg: 0, slot: 'trim' },
    { t: 'box', at: [3.5999999999999996,4.1,9.2], size: [3.8,1.35,0.05], color: 'f8f6ee', deg: 0, slot: 'trim' },
    { t: 'box', at: [-5.1,4.55,9.26], size: [0.5,0.5,0.03], color: '2a2a2a', deg: 0, near: 2 },
    { t: 'box', at: [-0.5,4.55,9.26], size: [0.5,0.5,0.03], color: '2a2a2a', deg: 0, near: 2 },
    { t: 'box', at: [4.1,4.55,9.26], size: [0.5,0.5,0.03], color: '2a2a2a', deg: 0, near: 2 },
    { t: 'box', at: [-0.5,0,11.35], size: [11,1.68,0.4], color: 'a8a396', deg: 0 },
    { t: 'box', at: [-0.5,0,11.75], size: [11,1.44,0.4], color: 'a8a396', deg: 0 },
    { t: 'box', at: [-0.5,0,12.15], size: [11,1.2,0.4], color: 'a8a396', deg: 0 },
    { t: 'box', at: [-0.5,0,12.55], size: [11,0.96,0.4], color: 'a8a396', deg: 0 },
    { t: 'box', at: [-0.5,0,12.95], size: [11,0.72,0.4], color: 'a8a396', deg: 0 },
    { t: 'box', at: [-0.5,0,13.35], size: [11,0.48,0.4], color: 'a8a396', deg: 0 },
    { t: 'box', at: [-0.5,0,13.75], size: [11,0.24,0.4], color: 'a8a396', deg: 0 },
    {
      t: 'rods',
      color: '3a2a20',
      near: 1,
      lines: [
        [[-6.2,2.6,11.2],[-6.2,1,14.2],0.09],
        [[-6.2,0,11.3],[-6.2,2.55,11.3],0.08],
        [[-6.2,0,12.25],[-6.2,2.05,12.25],0.08],
        [[-6.2,0,13.200000000000001],[-6.2,1.55,13.200000000000001],0.08],
        [[-6.2,0,14.15],[-6.2,1.05,14.15],0.08],
        [[5.2,2.6,11.2],[5.2,1,14.2],0.09],
        [[5.2,0,11.3],[5.2,2.55,11.3],0.08],
        [[5.2,0,12.25],[5.2,2.05,12.25],0.08],
        [[5.2,0,13.200000000000001],[5.2,1.55,13.200000000000001],0.08],
        [[5.2,0,14.15],[5.2,1.05,14.15],0.08]
      ]
    },
    { t: 'balustrade', mass: 1, edges: [1,3], y: 0, h: 0.9, color: '3a2a20' }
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
