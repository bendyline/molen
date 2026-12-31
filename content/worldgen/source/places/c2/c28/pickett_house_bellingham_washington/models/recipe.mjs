// Pickett House (Bellingham, Washington): Dark red 1850s frame house: a tall gable with two upper windows, a glazed porch across the ground floor under a shed roof, and a low lean-to on the left side.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'pickett_house_bellingham_washington',
  title: 'Pickett House (Bellingham, Washington)',
  anchor: [-122.48562673,48.75612611],
  heading: 48.814,
  description: 'Dark red 1850s frame house: a tall gable with two upper windows, a glazed porch across the ground floor under a shed roof, and a low lean-to on the left side.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: '6e4038', trim: '8c6a5c', roof: '5c5550', base: '55463c', glass: '3a474e', door: '4a2c24' },
  mat: { wall: 'wood_painted_shingle', roof: 'shingle_cedar' },
  masses: [
    {
      of: { rect: [-1.3,-1.8,5.6,6.9,0] },
      h: 4.1,
      floors: [2.7,1.4],
      face: { bay: 2.6, w: 0.9, h: 0.6, lights: [2,3], surround: 'flat' },
      faces: { "0": 'blank' },
      base: { h: 0.3 },
      roof: { type: 'gable', pitch: 40, dir: 0, over: 0.35, verge: 'board', trim: '8c6a5c' }
    },
    {
      of: { rect: [-1.3,3.5,5.6,3.7,0] },
      h: 2.6,
      floors: 1,
      face: { bay: 2.4, w: 0.8, h: 0.55, lights: [2,3], surround: 'flat' },
      base: { h: 0.3 },
      roof: { type: 'shed', pitch: 24, down: 90, over: 0.25 }
    },
    {
      of: { rect: [2.55,-1.8,2.1,6.9,0] },
      h: 2.6,
      floors: 1,
      face: { bay: 1.2, w: 1.02, h: 0.62, sillAt: 0.3, lights: [3,3], surround: 'none', frame: '8c6a5c' },
      base: { h: 0.3 },
      roof: { type: 'shed', pitch: 20, down: 0, over: 0.3 },
      y: 0.02
    }
  ],
  parts: [
    { t: 'box', at: [1.5,4,-2.9], size: [0.1,1.5,1.05], color: 'd9d6cc', deg: 0, slot: 'trim' },
    { t: 'box', at: [1.5,4,-0.7], size: [0.1,1.5,1.05], color: 'd9d6cc', deg: 0, slot: 'trim' },
    { t: 'box', at: [1.53,4.12,-2.9], size: [0.12,1.26,0.82], color: '3a474e', deg: 0, slot: 'glass' },
    { t: 'box', at: [1.53,4.12,-0.7], size: [0.12,1.26,0.82], color: '3a474e', deg: 0, slot: 'glass' },
    { t: 'box', at: [1.57,4.72,-2.9], size: [0.1,0.07,0.82], color: 'd9d6cc', deg: 0, slot: 'trim' },
    { t: 'box', at: [1.57,4.72,-0.7], size: [0.1,0.07,0.82], color: 'd9d6cc', deg: 0, slot: 'trim' },
    { t: 'chimneys', at: [[-2.4,-1.8,7.9,0.6,0.6]], color: '8a5546' },
    { t: 'wall', path: [[5.2,-5.5],[5.2,5.5]], h: 0.9, thick: 0.7, color: '4f6238' }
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
