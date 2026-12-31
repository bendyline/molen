// Childe's Tomb: Childe’s Tomb on Dartmoor: a weathered granite cross on an octagonal socket block above stepped courses of rough granite slabs, inside a low ring of kerb stones.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'childe_s_tomb',
  title: 'Childe\'s Tomb',
  anchor: [-3.93980454,50.51622881],
  heading: 0,
  description: 'Childe’s Tomb on Dartmoor: a weathered granite cross on an octagonal socket block above stepped courses of rough granite slabs, inside a low ring of kerb stones.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: '8d8b7f', roof: '7f7e72' },
  mat: { wall: 'stone_granite', roof: 'stone_granite' },
  masses: [],
  parts: [
    {
      t: 'boxes',
      color: '8d8b7f',
      at: [[2.98,-0.1,0.31,1.1,0.6,0.4,96],[0.85,-0.1,2.88,1.1,0.6,0.4,163.5],[1.43,-0.1,-2.64,0.84,0.38,0.4,387.86],[2.33,-0.1,-1.89,0.72,0.42,0.4,396.35],[-0.66,0,0.98,1.32,0.46,0.75,0]]
    },
    {
      t: 'boxes',
      color: '7f7e72',
      at: [[2.64,-0.1,1.43,1.1,0.6,0.4,118.5],[1.89,-0.1,2.33,1.1,0.6,0.4,141],[-1.43,-0.1,2.64,1.1,0.6,0.4,208.5],[-2.88,-0.1,0.85,1.1,0.6,0.4,253.5],[0.98,0,0.3,0.54,0.45,0.75,90],[-0.4,0.5,0.63,1.04,0.41,0.65,0],[-0.62,0.5,-0.15,0.24,0.41,0.65,90],[0,0,0,1.2,0.92,1.2,0]]
    },
    {
      t: 'boxes',
      color: '99968a',
      at: [[-2.33,-0.1,1.89,1.1,0.6,0.4,231],[-2.98,-0.1,-0.31,0.79,0.34,0.4,267.56],[-0.85,-0.1,-2.88,0.75,0.31,0.4,335.03],[0.98,0,-0.3,0.54,0.5,0.75,90],[-0.59,0,-0.98,1.46,0.5,0.75,0],[-0.98,0,0.28,0.58,0.45,0.75,90],[0.55,0.5,0.63,0.74,0.44,0.65,0],[0.4,0.5,-0.62,1.04,0.42,0.65,0]]
    },
    {
      t: 'boxes',
      color: '75756a',
      at: [[-0.31,-0.1,2.98,1.1,0.6,0.4,186],[-1.89,-0.1,-2.33,0.66,0.36,0.4,323.64],[0.69,0,0.98,1.26,0.48,0.75,0],[0.76,0,-0.98,1.12,0.46,0.75,0],[-0.98,0,-0.32,0.5,0.49,0.75,90],[0.63,0.5,-0.17,0.19,0.4,0.65,90],[0.63,0.5,0.13,0.29,0.43,0.65,90],[-0.55,0.5,-0.62,0.74,0.42,0.65,0],[-0.62,0.5,0.15,0.24,0.4,0.65,90]]
    },
    { t: 'boxes', color: '84826f', at: [[0,0.93,0,1.25,0.34,1.2,4]] },
    { t: 'turned', at: [0,0], color: '8a8a6e', layers: [[1.27,0.52],[1.55,0.46],[1.68,0.32]] },
    { t: 'boxes', color: '807f6c', at: [[0,1.66,0,0.27,1.05,0.2,0],[0,2.22,0,0.72,0.24,0.18,0]] }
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
