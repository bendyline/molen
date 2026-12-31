// Fort Belle Fontaine: Stone ruins of the 1930s park works at Fort Belle Fontaine: a long roofless wall with piers, a parallel row of square stone pillars and end walls with an arched door and windows.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fort_belle_fontaine',
  title: 'Fort Belle Fontaine',
  anchor: [-90.217345,38.8296458],
  heading: 0,
  description: 'Stone ruins of the 1930s park works at Fort Belle Fontaine: a long roofless wall with piers, a parallel row of square stone pillars and end walls with an arched door and windows.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -17.9,
    z: -8.4,
    step: 6,
    nx: 7,
    h: [0.1,-0.6,-1,-1.5,-1.8,-2,-2.3,1.3,0.6,0,-0.6,-1.1,-1.4,-1.7,3.4,2.5,1.7,0.9,0.3,-0.3,-0.9,5.5,4.4,3.4,2.4,1.6,0.8,0]
  }
};

const design = {
  tone: { wall: 'a39f92', trim: 'b9b4a6' },
  mat: { wall: 'stone_drywall', trim: 'stone_limestone' },
  masses: [],
  parts: [
    {
      t: 'wall',
      path: [[-13,-4],[13,-4]],
      h: 3.6,
      thick: 0.8,
      color: 'a39f92',
      ragged: 0.08,
      step: 1.2,
      holes: [{"edge":0,"at":0.5,"n":7,"bay":3.4,"w":1.1,"h":1.5,"sill":1,"head":"round"}]
    },
    { t: 'box', at: [-12,0,-3.3], size: [0.8,3.3,0.7], color: 'ada99c', slot: 'wall', deg: 0 },
    { t: 'box', at: [-9,0,-3.3], size: [0.8,3.5,0.7], color: 'ada99c', slot: 'wall', deg: 0 },
    { t: 'box', at: [-6,0,-3.3], size: [0.8,3.6999999999999997,0.7], color: 'ada99c', slot: 'wall', deg: 0 },
    { t: 'box', at: [-3,0,-3.3], size: [0.8,3.3,0.7], color: 'ada99c', slot: 'wall', deg: 0 },
    { t: 'box', at: [0,0,-3.3], size: [0.8,3.5,0.7], color: 'ada99c', slot: 'wall', deg: 0 },
    { t: 'box', at: [3,0,-3.3], size: [0.8,3.6999999999999997,0.7], color: 'ada99c', slot: 'wall', deg: 0 },
    { t: 'box', at: [6,0,-3.3], size: [0.8,3.3,0.7], color: 'ada99c', slot: 'wall', deg: 0 },
    { t: 'box', at: [9,0,-3.3], size: [0.8,3.5,0.7], color: 'ada99c', slot: 'wall', deg: 0 },
    { t: 'box', at: [12,0,-3.3], size: [0.8,3.6999999999999997,0.7], color: 'ada99c', slot: 'wall', deg: 0 },
    { t: 'box', at: [-12,0,2.6], size: [0.95,3.1,0.95], color: 'a7a397', slot: 'wall', deg: 0 },
    { t: 'box', at: [-9,0,2.6], size: [0.95,2.6,0.95], color: 'a7a397', slot: 'wall', deg: 0 },
    { t: 'box', at: [-6,0,2.6], size: [0.95,2.9,0.95], color: 'a7a397', slot: 'wall', deg: 0 },
    { t: 'box', at: [-3,0,2.6], size: [0.95,3.2,0.95], color: 'a7a397', slot: 'wall', deg: 0 },
    { t: 'box', at: [0,0,2.6], size: [0.95,2.7,0.95], color: 'a7a397', slot: 'wall', deg: 0 },
    { t: 'box', at: [3,0,2.6], size: [0.95,3,0.95], color: 'a7a397', slot: 'wall', deg: 0 },
    { t: 'box', at: [6,0,2.6], size: [0.95,2.6,0.95], color: 'a7a397', slot: 'wall', deg: 0 },
    { t: 'box', at: [9,0,2.6], size: [0.95,3.1,0.95], color: 'a7a397', slot: 'wall', deg: 0 },
    { t: 'box', at: [12,0,2.6], size: [0.95,2.8000000000000003,0.95], color: 'a7a397', slot: 'wall', deg: 0 },
    { t: 'box', at: [-12,3.1,2.6], size: [1.2,0.18,1.2], color: 'b9b4a6', slot: 'trim', deg: 0 },
    { t: 'box', at: [-9,2.6,2.6], size: [1.2,0.18,1.2], color: 'b9b4a6', slot: 'trim', deg: 0 },
    { t: 'box', at: [-6,2.9,2.6], size: [1.2,0.18,1.2], color: 'b9b4a6', slot: 'trim', deg: 0 },
    { t: 'box', at: [-3,3.2,2.6], size: [1.2,0.18,1.2], color: 'b9b4a6', slot: 'trim', deg: 0 },
    { t: 'box', at: [0,2.7,2.6], size: [1.2,0.18,1.2], color: 'b9b4a6', slot: 'trim', deg: 0 },
    { t: 'box', at: [3,3,2.6], size: [1.2,0.18,1.2], color: 'b9b4a6', slot: 'trim', deg: 0 },
    { t: 'box', at: [6,2.6,2.6], size: [1.2,0.18,1.2], color: 'b9b4a6', slot: 'trim', deg: 0 },
    { t: 'box', at: [9,3.1,2.6], size: [1.2,0.18,1.2], color: 'b9b4a6', slot: 'trim', deg: 0 },
    { t: 'box', at: [12,2.8000000000000003,2.6], size: [1.2,0.18,1.2], color: 'b9b4a6', slot: 'trim', deg: 0 },
    {
      t: 'wall',
      path: [[-13.5,3.2],[-13.5,-3.55]],
      h: 4,
      thick: 0.8,
      color: 'a39f92',
      ragged: 0.05,
      step: 1.2,
      holes: [{"edge":0,"at":0.5,"w":1.5,"h":2.7,"sill":0,"head":"round"}]
    },
    {
      t: 'wall',
      path: [[13.5,-3.55],[13.5,3.2]],
      h: 3.2,
      thick: 0.8,
      color: '9c988b',
      ragged: 0.12,
      step: 1.2,
      holes: [{"edge":0,"at":0.5,"w":1.6,"h":1.1,"sill":1.3,"head":"flat"}]
    },
    { t: 'box', at: [-13.06,2.95,-2.5], size: [0.08,0.3,0.3], color: '3a382f', slot: 'wall', deg: 0 },
    { t: 'box', at: [-13.06,2.95,-1.7], size: [0.08,0.3,0.3], color: '3a382f', slot: 'wall', deg: 0 },
    { t: 'box', at: [-13.06,2.95,-0.8999999999999999], size: [0.08,0.3,0.3], color: '3a382f', slot: 'wall', deg: 0 },
    { t: 'box', at: [-13.06,2.95,-0.09999999999999998], size: [0.08,0.3,0.3], color: '3a382f', slot: 'wall', deg: 0 },
    { t: 'box', at: [-13.06,2.95,0.7], size: [0.08,0.3,0.3], color: '3a382f', slot: 'wall', deg: 0 },
    { t: 'box', at: [-13.06,2.95,1.5], size: [0.08,0.3,0.3], color: '3a382f', slot: 'wall', deg: 0 }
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
