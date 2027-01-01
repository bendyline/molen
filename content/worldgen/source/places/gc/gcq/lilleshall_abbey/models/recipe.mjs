// Lilleshall Abbey: Lilleshall Abbey: the long roofless red sandstone church, entered through a deep round-arched west doorway between broken turret stumps, with tall nave walls pierced by openings and a great pointed arch standing toward the east end.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'lilleshall_abbey',
  title: 'Lilleshall Abbey',
  anchor: [-2.3899999,52.7249542],
  heading: -1.570796,
  description: 'Lilleshall Abbey: the long roofless red sandstone church, entered through a deep round-arched west doorway between broken turret stumps, with tall nave walls pierced by openings and a great pointed arch standing toward the east end.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -17.6,
    z: -40.6,
    step: 6,
    nx: 9,
    h: [3.1,3.3,3.5,3.8,3.9,4.1,4.4,4.6,4.9,2.6,2.8,2.9,3.1,3.4,3.6,3.8,4.1,4.3,2,2.2,2.3,2.5,2.7,3,3.2,3.5,3.7,1.4,1.5,1.7,1.9,2.1,2.3,2.6,2.8,3.1,0.8,1,1.1,1.3,1.5,1.8,2,2.3,2.6,0.2,0.4,0.6,0.8,1,1.2,1.5,1.8,2.1,-0.3,-0.1,0.1,0.4,0.6,0.8,1.1,1.3,1.6,-0.7,-0.6,-0.3,-0.1,0.1,0.4,0.6,0.9,1.1,-1.1,-0.9,-0.7,-0.4,-0.2,0,0.2,0.5,0.7,-1.4,-1.2,-1,-0.8,-0.6,-0.4,-0.1,0.2,0.4,-1.7,-1.5,-1.3,-1.1,-0.9,-0.7,-0.4,-0.1,0.1,-2,-1.7,-1.6,-1.4,-1.2,-0.9,-0.7,-0.4,-0.2,-2.2,-2,-1.8,-1.6,-1.4,-1.2,-0.9,-0.7,-0.5,-2.4,-2.2,-2,-1.9,-1.6,-1.4,-1.2,-0.9,-0.7,-2.6,-2.4,-2.3,-2.1,-1.9,-1.6,-1.4,-1.2,-0.9]
  }
};

const design = {
  front: 0,
  tone: { wall: '8c7365', trim: 'ad8a72', base: '6f5446' },
  mat: { wall: 'stone_sandstone' },
  masses: [{"of":{"rect":[0,0,1,1,0]},"h":0.5,"hidden":true}],
  parts: [
    {
      t: 'wall',
      path: [[-6.6,35.84],[6.6,35.84]],
      h: [7.6,8.4],
      thick: 2.4,
      color: '8c7365',
      ragged: 0.06,
      step: 1.2,
      holes: [{"edge":0,"at":6.6,"n":1,"sill":0,"w":4.2,"h":6,"head":"round"}]
    },
    { t: 'box', at: [-2.3,0,37.44], size: [0.28,3.9,0.3], color: 'ad8a72', deg: 0 },
    { t: 'box', at: [2.3,0,37.44], size: [0.28,3.9,0.3], color: 'ad8a72', deg: 0 },
    { t: 'rods', color: 'ad8a72', lines: [[[2.3,3.9,37.44],[2.07,4.9,37.44],0.14]] },
    { t: 'rods', color: 'ad8a72', lines: [[[2.07,4.9,37.44],[1.43,5.7,37.44],0.14]] },
    { t: 'rods', color: 'ad8a72', lines: [[[1.43,5.7,37.44],[0.51,6.14,37.44],0.14]] },
    { t: 'rods', color: 'ad8a72', lines: [[[0.51,6.14,37.44],[-0.51,6.14,37.44],0.14]] },
    { t: 'rods', color: 'ad8a72', lines: [[[-0.51,6.14,37.44],[-1.43,5.7,37.44],0.14]] },
    { t: 'rods', color: 'ad8a72', lines: [[[-1.43,5.7,37.44],[-2.07,4.9,37.44],0.14]] },
    { t: 'rods', color: 'ad8a72', lines: [[[-2.07,4.9,37.44],[-2.3,3.9,37.44],0.14]] },
    { t: 'box', at: [-2.6,0,37.59], size: [0.28,3.9,0.3], color: 'ad8a72', deg: 0 },
    { t: 'box', at: [2.6,0,37.59], size: [0.28,3.9,0.3], color: 'ad8a72', deg: 0 },
    { t: 'rods', color: '75604f', lines: [[[2.6,3.9,37.59],[2.34,5.03,37.59],0.14]] },
    { t: 'rods', color: '75604f', lines: [[[2.34,5.03,37.59],[1.62,5.93,37.59],0.14]] },
    { t: 'rods', color: '75604f', lines: [[[1.62,5.93,37.59],[0.58,6.43,37.59],0.14]] },
    { t: 'rods', color: '75604f', lines: [[[0.58,6.43,37.59],[-0.58,6.43,37.59],0.14]] },
    { t: 'rods', color: '75604f', lines: [[[-0.58,6.43,37.59],[-1.62,5.93,37.59],0.14]] },
    { t: 'rods', color: '75604f', lines: [[[-1.62,5.93,37.59],[-2.34,5.03,37.59],0.14]] },
    { t: 'rods', color: '75604f', lines: [[[-2.34,5.03,37.59],[-2.6,3.9,37.59],0.14]] },
    { t: 'box', at: [-2.9,0,37.75], size: [0.28,3.9,0.3], color: 'ad8a72', deg: 0 },
    { t: 'box', at: [2.9,0,37.75], size: [0.28,3.9,0.3], color: 'ad8a72', deg: 0 },
    { t: 'rods', color: 'ad8a72', lines: [[[2.9,3.9,37.75],[2.61,5.16,37.75],0.14]] },
    { t: 'rods', color: 'ad8a72', lines: [[[2.61,5.16,37.75],[1.81,6.17,37.75],0.14]] },
    { t: 'rods', color: 'ad8a72', lines: [[[1.81,6.17,37.75],[0.65,6.73,37.75],0.14]] },
    { t: 'rods', color: 'ad8a72', lines: [[[0.65,6.73,37.75],[-0.65,6.73,37.75],0.14]] },
    { t: 'rods', color: 'ad8a72', lines: [[[-0.65,6.73,37.75],[-1.81,6.17,37.75],0.14]] },
    { t: 'rods', color: 'ad8a72', lines: [[[-1.81,6.17,37.75],[-2.61,5.16,37.75],0.14]] },
    { t: 'rods', color: 'ad8a72', lines: [[[-2.61,5.16,37.75],[-2.9,3.9,37.75],0.14]] },
    {
      t: 'tower',
      at: [-7.6,36.1],
      w: 3.6,
      n: 8,
      h: 11.4,
      stages: [1.5,1],
      shrink: 0.94,
      belfry: { n: 1, w: 0.5, h: 0.6, head: 'pointed' },
      top: 'none',
      color: '8c7365'
    },
    { t: 'wall', path: [[7.8,37.38],[7.8,31.49]], h: [8.6,6], thick: 2.4, color: '8c7365', ragged: 0.25, step: 1.2 },
    {
      t: 'wall',
      path: [[-6.2,34.56],[-6.2,0]],
      h: [6,7.4],
      thick: 1.6,
      color: '8c7365',
      ragged: 0.08,
      step: 1.2,
      holes: [{"edge":0,"at":7,"n":2,"bay":7,"sill":2.6,"w":1.3,"h":2.6,"head":"round"}]
    },
    {
      t: 'wall',
      path: [[6.2,33.28],[6.2,0]],
      h: [5.2,6.4],
      thick: 1.6,
      color: '8c7365',
      ragged: 0.18,
      step: 1.2,
      holes: [{"edge":0,"at":19,"n":1,"sill":0,"w":2.4,"h":4,"head":"round"}]
    },
    {
      t: 'wall',
      path: [[-6.4,0],[-6.4,-35.84]],
      h: [8.4,8],
      thick: 1.6,
      color: '8c7365',
      ragged: 0.08,
      step: 1.2,
      holes: [{"edge":0,"n":4,"bay":6,"sill":2.2,"w":2,"h":4.2,"head":"round"}]
    },
    {
      t: 'wall',
      path: [[6.4,0],[6.4,-35.84]],
      h: [7.6,9],
      thick: 1.6,
      color: '8c7365',
      ragged: 0.14,
      step: 1.2,
      holes: [{"edge":0,"n":4,"bay":6,"sill":2.2,"w":2,"h":4,"head":"round"}]
    },
    {
      t: 'wall',
      path: [[-6.4,-10.24],[6.4,-10.24]],
      h: [11.6,11],
      thick: 1.4,
      color: '8c7365',
      ragged: 0.08,
      step: 1.2,
      holes: [{"edge":0,"at":6.4,"n":1,"sill":0,"w":6.6,"h":9.4,"head":"pointed"}]
    },
    {
      t: 'wall',
      path: [[-6.4,-35.84],[6.4,-35.84]],
      h: [6.4,7.4],
      thick: 1.6,
      color: '8c7365',
      ragged: 0.08,
      step: 1.2,
      holes: [{"edge":0,"at":6.4,"n":1,"sill":2,"w":4,"h":4.4,"head":"pointed"}]
    },
    {
      t: 'wall',
      path: [[-6.4,-5],[-13,-5],[-13,-15.24],[-6.4,-15.24]],
      h: [4,3,3.4,5],
      thick: 1.2,
      color: '8c7365',
      ragged: 0.3,
      step: 1.2
    },
    {
      t: 'wall',
      path: [[6.4,-5],[13.4,-5],[13.4,-16.52]],
      h: [5,5.4,4],
      thick: 1.2,
      color: '8c7365',
      ragged: 0.2,
      step: 1.2
    },
    {
      t: 'wall',
      path: [[13.4,-5],[13.4,33.28],[22,33.28]],
      h: [2.4,3.6,2],
      thick: 1,
      color: '796357',
      ragged: 0.35,
      step: 1.2
    },
    { t: 'wall', path: [[-6,5.5],[-6,7.3]], h: 8.4, thick: 1.9, color: '8c7365', ragged: 0.1, step: 1.2 },
    { t: 'wall', path: [[-6,17.02],[-6,18.82]], h: 8.4, thick: 1.9, color: '8c7365', ragged: 0.1, step: 1.2 },
    { t: 'wall', path: [[6,5.5],[6,7.3]], h: 8.4, thick: 1.9, color: '8c7365', ragged: 0.1, step: 1.2 },
    { t: 'wall', path: [[6,17.02],[6,18.82]], h: 8.4, thick: 1.9, color: '8c7365', ragged: 0.1, step: 1.2 }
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
