// Fort San Carlos: The site of Fort San Carlos on the bluff above the Amelia River: the green state marker and an old iron gun on a stepped wooden carriage; the wood and earth fort itself is gone.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fort_san_carlos',
  title: 'Fort San Carlos',
  anchor: [-81.4566297,30.68868],
  heading: 76,
  description: 'The site of Fort San Carlos on the bluff above the Amelia River: the green state marker and an old iron gun on a stepped wooden carriage; the wood and earth fort itself is gone.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: '9c7b52', trim: '3f8c7c', base: '8d8a80' },
  mat: { wall: 'wood_vertical' },
  masses: [{"of":{"rect":[0,0,1,1,0]},"h":0.5,"hidden":true}],
  parts: [
    { t: 'rods', color: 'cfcdc6', lines: [[[2.2,0,1.2],[2.2,1.7,1.2],0.07]] },
    { t: 'box', at: [2.2,1.6,1.2], size: [1.25,1.15,0.08], color: '3f8c7c', deg: 0 },
    { t: 'sign', at: [2.2,1.3], deg: 0, y: 2.15, h: 0.13, text: 'FORT\nSAN CARLOS', color: 'e9e4d0' },
    { t: 'box', at: [-1.45,0.3,0], size: [0.36,0.3,1.1], color: '9c7b52', deg: 0 },
    { t: 'box', at: [-1.8,0.3,0], size: [0.36,0.5,1.1], color: '9c7b52', deg: 0 },
    { t: 'box', at: [-2.15,0.3,0], size: [0.36,0.7,1.1], color: '9c7b52', deg: 0 },
    { t: 'box', at: [-2.5,0.3,0], size: [0.36,0.9,1.1], color: '9c7b52', deg: 0 },
    { t: 'box', at: [-2,0.25,0], size: [2,0.16,1.2], color: '8a6b46', deg: 0 },
    { t: 'rods', color: '4a3c2c', lines: [[[-2.75,0.3,0.54],[-2.75,0.3,0.7],0.3]] },
    { t: 'rods', color: '4a3c2c', lines: [[[-2.75,0.3,-0.7],[-2.75,0.3,-0.54],0.3]] },
    { t: 'rods', color: '4a3c2c', lines: [[[-1.3,0.3,0.54],[-1.3,0.3,0.7],0.3]] },
    { t: 'rods', color: '4a3c2c', lines: [[[-1.3,0.3,-0.7],[-1.3,0.3,-0.54],0.3]] },
    { t: 'rods', color: '1f1f1c', lines: [[[-1.1,1.2,0],[-3.7,1.55,0],0.17],[[-1.1,1.2,0],[-2.01,1.32,0],0.23]] }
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
