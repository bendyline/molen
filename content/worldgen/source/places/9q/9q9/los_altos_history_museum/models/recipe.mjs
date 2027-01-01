// Los Altos History Museum: Los Altos History Museum: a barn-like gallery clad in sage-grey board and batten, with a raised clerestory, a tall glazed slot over the red entrance doors and a rusty steel frame before the gable.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'los_altos_history_museum',
  title: 'Los Altos History Museum',
  anchor: [-122.11200122,37.38081442],
  heading: -90,
  description: 'Los Altos History Museum: a barn-like gallery clad in sage-grey board and batten, with a raised clerestory, a tall glazed slot over the red entrance doors and a rusty steel frame before the gable.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-14.22,-6.69],[-14.45,6.83],[14.49,6.36],[14.49,-6.93]]}], parts: [] };

const design = {
  front: 0,
  tone: { wall: 'aab0aa', trim: '8a8f88', roof: '77726a', base: '807a70', glass: '2e3a46', door: '8a3430' },
  mat: { wall: 'wood_vertical', roof: 'shingle_asphalt', trim: 'wood_vertical' },
  masses: [
    {
      of: 'plan',
      h: 4.4,
      floors: 1,
      face: { style: 'modern', bay: 3.2, w: 1.5, h: 0.42, sillAt: 0.36, frame: '5a5e5c', surround: 'none' },
      base: { h: 0.4 },
      roof: { type: 'gable', dir: 0, pitch: 27, over: 0.6, verge: 'board', gableColor: 'aab0aa' }
    },
    {
      of: { rect: [1,-1.6,24,6.6,0] },
      y: 4.4,
      h: 3.8,
      floors: 1,
      face: { style: 'modern', bay: 2.6, w: 1.3, h: 0.34, sillAt: 0.5, frame: '5a5e5c', surround: 'none' },
      roof: { type: 'gable', dir: 0, pitch: 24, over: 0.6, verge: 'board', gableColor: 'aab0aa' }
    },
    {
      of: { rect: [-12.4,-1,4.6,7.4,0] },
      y: 0.02,
      h: 8,
      floors: 1,
      face: 'blank',
      roof: { type: 'gable', dir: 0, pitch: 34, over: 0.8, verge: 'board', gableColor: 'aab0aa' }
    }
  ],
  parts: [
    { t: 'box', at: [-14.75,0.1,-1], size: [0.14,3,2.6], color: '8a3430', deg: 0 },
    { t: 'box', at: [-14.8,0.2,-1], size: [0.14,2.6,1.9], deg: 0, slot: 'glass' },
    { t: 'box', at: [-14.76,3.4,-1], size: [0.14,4.4,2.2], color: '2e3a46', deg: 0, slot: 'glass' },
    { t: 'box', at: [-14.9,2.2,-3.4], size: [0.25,0.8,0.45], color: '2a2a28', deg: 0 },
    { t: 'box', at: [-14.9,2.2,1.4], size: [0.25,0.8,0.45], color: '2a2a28', deg: 0 },
    { t: 'box', at: [-17.2,0,-5.6], size: [0.3,5.6,0.3], color: '8a5436', deg: 0 },
    { t: 'box', at: [-17.2,0,4], size: [0.3,5.6,0.3], color: '8a5436', deg: 0 },
    { t: 'box', at: [-17.2,5.6,-0.8], size: [0.34,0.34,11], color: '8a5436', deg: 0 },
    { t: 'chimneys', at: [[-4,3.6,8.4,1.2,1]], color: '8a8078' }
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
