// Etruria Industrial Museum: Jesse Shirley’s bone and flint mill at Etruria: low dark-brick ranges beside the canal with slate roofs, a curved gable with a large round-headed window, a square tapering brick chimney and a tall iron stack.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'etruria_industrial_museum',
  title: 'Etruria Industrial Museum',
  anchor: [-2.19201786,53.01862612],
  heading: -79.216,
  description: 'Jesse Shirley’s bone and flint mill at Etruria: low dark-brick ranges beside the canal with slate roofs, a curved gable with a large round-headed window, a square tapering brick chimney and a tall iron stack.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 6,
  tone: { wall: '644338', trim: 'bdb4a2', roof: '55565c', base: '4a3a34', glass: '39434a', door: '33533f' },
  mat: { wall: 'brick', roof: 'slate' },
  masses: [
    {
      of: { rect: [5.2,-0.6,33.4,9.4,-2] },
      h: 4.6,
      floors: 1,
      face: { style: 'arched', bay: 4, w: 1.2, h: 0.55, frame: 'd8d2c4' },
      base: { h: 0.3, out: 0.06 },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 33, over: 0.3 }
    },
    {
      of: { rect: [-17,-0.1,11,11.2,0] },
      h: 3.6,
      floors: 1,
      face: { style: 'arched', bay: 3.6, w: 1.1, frame: 'd8d2c4' },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 30, over: 0.3 }
    },
    {
      of: { rect: [-6.5,-1.2,9,11,0] },
      y: 0.02,
      h: 5.6,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'gable', pitch: 33, dir: 90, over: 0.2, gableColor: '644338' }
    }
  ],
  parts: [
    {
      t: 'front',
      mass: 2,
      edge: 2,
      w: 9.4,
      shape: [[0,1],[0.28,0.97],[0.4,0.72],[0.66,0.55],[0.9,0.12],[1,0.08]],
      h: 4.1,
      thick: 0.5,
      out: 0.1
    },
    {
      t: 'window',
      mass: 2,
      edge: 2,
      y: 1.6,
      w: 3.6,
      h: 5.2,
      head: 'round',
      surround: 'arch',
      frame: 'd8d2c4',
      lights: [5,7]
    },
    { t: 'relief', mass: 2, edge: 2, w: 2.8, y: 7.4, h: 0.9, d: 0.7, color: 'bdb4a2' },
    { t: 'prism', of: { rect: [18,-3.6,3.2,3.2,0] }, h: 17, inset: 0.75, color: '6b4538' },
    { t: 'box', at: [18,17.15,-3.6], size: [2.1,0.4,2.1], color: '4a3a34' },
    { t: 'turned', at: [-19.5,-3.2], layers: [[0,0.5],[13.6,0.45],[13.7,0.58],[14.1,0.58]], color: '3c3c40' },
    { t: 'door', mass: 0, edge: 2, u: 0.3, w: 1.4, h: 2.4, color: '33533f' }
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
