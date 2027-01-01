// Old Mission Dam: Old Mission Dam: a low, rough fieldstone wall with a lighter capped top, broken by a narrow outlet between two piers.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'old_mission_dam',
  title: 'Old Mission Dam',
  anchor: [-117.043,32.8397],
  heading: 7,
  description: 'Old Mission Dam: a low, rough fieldstone wall with a lighter capped top, broken by a narrow outlet between two piers.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -38.2,
    z: -32.1,
    step: 6,
    nx: 7,
    h: [1.1,0.8,0.5,0.4,0.4,0.5,0.5,-0.1,-0.1,-0.1,0.1,0.2,0.3,0.4,-1.1,-0.8,-0.5,-0.2,0,0.1,0.3,-1.4,-1.1,-0.8,-0.4,-0.2,0,0.1,-1.7,-1.5,-1,-0.6,-0.4,-0.2,0.1,-1.7,-1.5,-1.1,-0.8,-0.5,-0.3,0,-1.4,-1.3,-1,-0.8,-0.6,-0.4,-0.1,-1,-1,-0.9,-0.8,-0.6,-0.3,0.1,-0.8,-0.8,-0.7,-0.6,-0.4,0.1,0.5,-0.6,-0.6,-0.4,-0.3,-0.1,0.4,1,-0.3,-0.2,-0.1,0.2,0.4,1,1.6,0.3,0.4,0.6,0.9,1.2,1.8,2.4,0.9,1,1.2,1.6,1.9,2.5,3.2,1.8,2.1,2.4,2.8,3.1,3.6,4.2]
  }
};

const design = {
  mat: { wall: 'stone_drywall' },
  tone: { wall: '98897a', trim: 'b4a999' },
  masses: [],
  parts: [
    {
      t: 'wall',
      path: [[-33.1,-27.7],[-29.5,-18.5],[-23.9,-6.1],[-18.7,3.3],[-14.4,9.8],[-12,13.6]],
      thick: 2.4,
      y: -0.5,
      h: 3.4,
      color: '98897a',
      ragged: 0.2,
      step: 1.8
    },
    {
      t: 'wall',
      path: [[-13.9,19.3],[-15.2,24],[-15.8,27.1]],
      thick: 3,
      y: -0.5,
      h: 3.5,
      color: '98897a',
      ragged: 0.2,
      step: 1.8
    },
    {
      t: 'wall',
      path: [[-15.8,27.1],[-17.8,31.4],[-16.9,34.3],[-18.2,40.5]],
      thick: 1.8,
      y: -0.5,
      h: 2.9,
      color: '98897a',
      ragged: 0.2,
      step: 1.8
    },
    { t: 'wall', path: [[-12,13.6],[-13.9,19.3]], thick: 1.6, y: -0.5, h: 1.3, color: '7d7266' },
    { t: 'box', at: [-12,0,13.4], size: [3,3.8,3], color: '98897a', slot: 'wall' },
    { t: 'box', at: [-14.1,0,19.9], size: [3,3.8,3], color: '98897a', slot: 'wall' }
  ],
  bury: 2.5
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
