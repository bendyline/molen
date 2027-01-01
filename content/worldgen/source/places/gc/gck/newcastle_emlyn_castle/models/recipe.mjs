// Newcastle Emlyn Castle: Newcastle Emlyn Castle: the ruined gatehouse of grey slate rubble, two ragged polygonal towers with window openings joined by a round arch, and a tall separate wall fragment beside it on a grassed mound.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'newcastle_emlyn_castle',
  title: 'Newcastle Emlyn Castle',
  anchor: [-4.46320396,52.0391],
  heading: 14,
  description: 'Newcastle Emlyn Castle: the ruined gatehouse of grey slate rubble, two ragged polygonal towers with window openings joined by a round arch, and a tall separate wall fragment beside it on a grassed mound.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -10.7,
    z: -16.7,
    step: 6,
    nx: 8,
    h: [0.7,0.6,0.5,0.4,0.2,0,-0.2,-0.4,0.6,0.5,0.3,0.2,0,-0.2,-0.4,-0.6,0.4,0.3,0.1,0,-0.2,-0.4,-0.6,-0.8,0.2,0.1,-0.1,-0.2,-0.3,-0.5,-0.8,-1,-0.1,-0.2,-0.3,-0.4,-0.5,-0.7,-0.9,-1.2,-0.4,-0.4,-0.5,-0.6,-0.8,-1,-1.2,-1.4,-0.7,-0.7,-0.8,-0.9,-1.1,-1.3,-1.5,-1.7,-1,-1,-1.1,-1.2,-1.4,-1.7,-1.8,-2,-1.3,-1.4,-1.5,-1.6,-1.8,-1.9,-2.1,-2.4,-1.7,-1.8,-1.9,-2,-2.1,-2.3,-2.5,-2.7]
  }
};

const design = {
  tone: { wall: '908d84', base: '706d66' },
  mat: { wall: 'stone_drywall' },
  masses: [{"of":{"rect":[0,0,1,1,0]},"h":0.5,"hidden":true}],
  parts: [
    {
      t: 'wall',
      path: [[-4,-9.2],[-6,-6.6],[-5.2,-3.6],[-2.4,-2.4],[3.6,-2.8],[3.6,-9.2]],
      h: [9.5,10.5,10,9,7,9],
      thick: 1.3,
      ragged: 0.14,
      step: 1.8,
      closed: true,
      color: '908d84',
      holes: [
        { edge: 0, w: 1.1, h: 1.8, sill: 5.4 },
        { edge: 1, w: 0.7, h: 1.8, sill: 1.6 },
        { edge: 2, w: 1, h: 1.4, sill: 5.8 }
      ]
    },
    {
      t: 'wall',
      path: [[-4,9.2],[-6,6.6],[-5.2,3.6],[-2.4,2.4],[3.6,2.8],[3.6,9.2]],
      h: [8.6,10,9.4,6,4.5,7],
      thick: 1.3,
      ragged: 0.2,
      step: 1.8,
      closed: true,
      color: '908d84',
      holes: [{"edge":0,"w":0.8,"h":2,"sill":1.6},{"edge":1,"w":1,"h":1.6,"sill":5}]
    },
    {
      t: 'wall',
      path: [[-3.6,-3.4],[-3.6,3.4]],
      h: 7,
      thick: 1.4,
      ragged: 0.14,
      step: 1.8,
      color: '84817a',
      holes: [{"edge":0,"w":4.4,"h":4.8,"head":"round"}]
    },
    { t: 'wall', path: [[2,9],[3,14],[6,16]], h: [3.6,2.2,3], thick: 1.2, ragged: 0.4, step: 1.8, color: '84817a' },
    {
      t: 'wall',
      path: [[0.5,19.5],[3.5,19],[4,22]],
      h: [11.5,9,4],
      thick: 1.4,
      ragged: 0.2,
      step: 1.8,
      color: '908d84',
      holes: [{"edge":0,"w":0.8,"h":1.4,"sill":4}]
    },
    { t: 'wall', path: [[8,27],[8.6,30]], h: [8,5], thick: 1.3, ragged: 0.3, step: 1.8, color: '84817a' },
    {
      t: 'wall',
      path: [[3.6,-9.4],[14,-12],[24,-6]],
      h: [3,1.6,2],
      thick: 1.2,
      ragged: 0.45,
      step: 1.8,
      color: '84817a'
    }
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
