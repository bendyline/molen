// The Sun House: Craftsman bungalow of 1911 in Ukiah, California, home of the painter Grace Hudson: dark redwood boards under one broad low gable roof with deep eaves, a corner porch on brick footings and a wide shed dormer.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'grace_hudson_museum',
  title: 'The Sun House',
  anchor: [-123.2055947,39.1475479],
  heading: 0.163109,
  description: 'Craftsman bungalow of 1911 in Ukiah, California, home of the painter Grace Hudson: dark redwood boards under one broad low gable roof with deep eaves, a corner porch on brick footings and a wide shed dormer.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-9.27,9.28],[9.27,9.28],[9.27,-9.27],[-9.27,-9.27]]}], parts: [] };

const design = {
  front: 0,
  tone: { wall: '5e4436', roof: '8a7160', trim: '4a352b', base: '9a5f4a', glass: '3d4a44', door: '4a3127', wall2: '9a5f4a' },
  mat: { wall: 'wood_vertical', roof: 'shingle_cedar', trim: 'wood_vertical', base: 'brick', wall2: 'brick' },
  masses: [
    {
      of: { ring: [[-9.3,4.6],[-3.4,4.6],[-3.4,9.3],[9.3,9.3],[9.3,-9.3],[-9.3,-9.3]] },
      h: 2.9,
      floors: 1,
      face: { style: 'cottage', bay: 3.1, w: 1.9, h: 0.5, sillAt: 0.28, lights: [4,3], surround: 'flat', frame: '7f8f7a' },
      base: { h: 0.45, out: 0.05 },
      cornice: 'none',
      roof: { type: 'none' }
    },
    {
      of: 'plan',
      y: 2.75,
      h: 0.45,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'gable', dir: 0, pitch: 27, maxGable: 24, over: 1.1, verge: 'board' }
    }
  ],
  parts: [
    { t: 'box', at: [-8.9,0,8.9], size: [0.75,2.8,0.75], color: '5e4436', slot: 'wall' },
    { t: 'box', at: [-6.35,0,6.95], size: [5.9,0.45,4.7], color: '9a5f4a', slot: 'wall2' },
    { t: 'boxes', slot: 'wall', color: '6b4d3d', at: [[-9.1,0.45,6.6,0.22,0.75,3.8],[-7.6,0.45,9.1,1.9,0.75,0.22]] },
    {
      t: 'boxes',
      slot: 'wall2',
      color: '9a5f4a',
      at: [[-4.8,0.01,9.9,2.6,0.3,1.2],[-6.4,0,9.55,0.5,0.8,0.5],[-3.2,0,9.75,0.5,0.8,0.5]]
    },
    { t: 'door', mass: 0, edge: 0, x: 3.6, y: 0.45, w: 1.5, h: 2.1, surround: 'flat', lights: [2,2], color: '4a3127' },
    { t: 'window', head: 'flat', mass: 0, edge: 0, x: 1.4, y: 1, w: 1.2, h: 1.4, lights: [3,3], trim: '4a352b' },
    { t: 'window', head: 'flat', mass: 1, edge: 3, x: 7.5, y: 1.05, w: 1.15, h: 1.75, lights: [2,4], trim: '7f8f7a' },
    { t: 'window', head: 'flat', mass: 1, edge: 3, x: 9.25, y: 1.05, w: 1.15, h: 1.75, lights: [2,4], trim: '7f8f7a' },
    { t: 'window', head: 'flat', mass: 1, edge: 3, x: 11, y: 1.05, w: 1.15, h: 1.75, lights: [2,4], trim: '7f8f7a' },
    { t: 'window', head: 'flat', mass: 1, edge: 1, x: 7.5, y: 1.05, w: 1.15, h: 1.75, lights: [2,4], trim: '7f8f7a' },
    { t: 'window', head: 'flat', mass: 1, edge: 1, x: 9.25, y: 1.05, w: 1.15, h: 1.75, lights: [2,4], trim: '7f8f7a' },
    { t: 'window', head: 'flat', mass: 1, edge: 1, x: 11, y: 1.05, w: 1.15, h: 1.75, lights: [2,4], trim: '7f8f7a' },
    { t: 'dormers', mass: 1, edge: 0, u: [0.42], n: 1, w: 4.4, h: 1.25, in: 3.4, roof: 'shed' },
    { t: 'chimneys', at: [[1.6,-1.2,9.3,1.3,0.7]], color: '9a5f4a' },
    {
      t: 'boxes',
      slot: 'trim',
      color: '4a352b',
      at: [[-9,2.62,9.65,0.12,0.16,0.8],[-7.5,2.62,9.65,0.12,0.16,0.8],[-6,2.62,9.65,0.12,0.16,0.8],[-4.5,2.62,9.65,0.12,0.16,0.8],[-3,2.62,9.65,0.12,0.16,0.8],[-1.5,2.62,9.65,0.12,0.16,0.8],[0,2.62,9.65,0.12,0.16,0.8],[1.5,2.62,9.65,0.12,0.16,0.8],[3,2.62,9.65,0.12,0.16,0.8],[4.5,2.62,9.65,0.12,0.16,0.8],[6,2.62,9.65,0.12,0.16,0.8],[7.5,2.62,9.65,0.12,0.16,0.8],[9,2.62,9.65,0.12,0.16,0.8]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: '4a352b',
      at: [[-9.8,6.4,-3.1,0.9,0.2,0.2],[-9.8,6.4,3.1,0.9,0.2,0.2],[-9.8,3.9,7.9,0.9,0.2,0.2],[-9.8,3.9,-7.9,0.9,0.2,0.2]]
    },
    { t: 'box', at: [-13.2,0,14.5], size: [0.75,1.5,0.75], color: '9a5f4a', slot: 'wall2' }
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
