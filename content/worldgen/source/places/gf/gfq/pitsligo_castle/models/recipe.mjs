// Pitsligo Castle: Pitsligo Castle: grey rubble ruins behind a walled forecourt, entered through an archway crowned by a tall triangular gable, with a long roofless front range pierced by an arched passage and a massive keep with a grassed top at one corner.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'pitsligo_castle',
  title: 'Pitsligo Castle',
  anchor: [-2.1068443,57.6923158],
  heading: 4,
  description: 'Pitsligo Castle: grey rubble ruins behind a walled forecourt, entered through an archway crowned by a tall triangular gable, with a long roofless front range pierced by an arched passage and a massive keep with a grassed top at one corner.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -26.7,
    z: -25.4,
    step: 6,
    nx: 12,
    h: [-0.5,-0.5,-0.7,-0.9,-1.1,-1.3,-1.5,-1.6,-1.8,-1.9,-2.1,-2.2,-0.2,-0.3,-0.4,-0.6,-0.7,-0.9,-1.2,-1.4,-1.5,-1.7,-1.8,-2,0.1,0,-0.1,-0.3,-0.4,-0.6,-0.9,-1.1,-1.2,-1.4,-1.6,-1.7,0.4,0.3,0.2,0,-0.2,-0.4,-0.6,-0.8,-1,-1.1,-1.3,-1.5,0.6,0.6,0.4,0.3,0.1,-0.2,-0.4,-0.5,-0.7,-0.8,-1,-1.2,0.9,0.8,0.7,0.6,0.3,0.1,-0.1,-0.2,-0.4,-0.6,-0.7,-1,1.3,1.2,1,0.8,0.6,0.4,0.2,0,-0.1,-0.3,-0.4,-0.7,1.6,1.4,1.3,1.1,0.9,0.7,0.5,0.3,0.2,0,-0.2,-0.3,1.9,1.7,1.6,1.4,1.2,0.9,0.8,0.6,0.4,0.3,0.2,0]
  }
};

const design = {
  tone: { wall: '7d7970', trim: '8a7268', base: '6c6960', roof2: '66743c' },
  mat: { wall: 'stone_drywall', trim: 'stone_granite', base: 'stone_drywall', roof2: 'gravel' },
  masses: [{"of":{"rect":[0,0,1,1,0]},"h":0.5,"hidden":true}],
  parts: [
    {
      t: 'wall',
      path: [[6,14],[6,2.2]],
      h: [6.5,7],
      color: '7d7970',
      thick: 1.4,
      ragged: 0.2,
      step: 1.5,
      holes: [
        { edge: 0, at: 3.54, sill: 3.8, w: 0.8, h: 1.1, head: 'flat', n: 1 },
        { edge: 0, at: 8.26, sill: 1.4, w: 0.6, h: 0.9, head: 'flat', n: 1 }
      ]
    },
    { t: 'gate', at: [6,0], deg: 90, w: 4.6, h: 6.4, thick: 1.4, arches: [{"w":2.4,"h":3.2,"head":"round"}] },
    {
      t: 'wall',
      path: [[6,-2.2],[6,-10]],
      h: [7,7.6],
      color: '7d7970',
      thick: 1.4,
      ragged: 0.14,
      step: 1.5,
      holes: [
        { edge: 0, at: 3.9, sill: 3.8, w: 0.9, h: 1.2, head: 'flat', n: 1 },
        { edge: 0, at: 2.73, sill: 0, w: 1.1, h: 2, head: 'flat', n: 1 }
      ]
    },
    { t: 'wall', path: [[6,14],[-4,14]], h: [8,6], color: '6c6960', thick: 1.2, ragged: 0.35, step: 1.5 },
    {
      t: 'wall',
      path: [[1,14],[1,5]],
      h: [9.5,6.5],
      color: '7d7970',
      thick: 1,
      ragged: 0.3,
      step: 1.5,
      holes: [{"edge":0,"at":4.5,"sill":4.5,"w":0.9,"h":1.2,"head":"flat","n":1}]
    },
    { t: 'wall', path: [[-4,14],[-22,14]], h: [4.5,3], color: '6c6960', thick: 1.2, ragged: 0.45, step: 1.5 },
    {
      t: 'wall',
      path: [[-22,14],[-22,-12]],
      h: [6.5,7.5],
      color: '7d7970',
      thick: 1.4,
      ragged: 0.3,
      step: 1.5,
      holes: [
        { edge: 0, at: 4.75, sill: 2.4, w: 1, h: 1.5, head: 'flat', n: 1 },
        { edge: 0, at: 10.25, sill: 2.4, w: 1, h: 1.5, head: 'flat', n: 1 },
        { edge: 0, at: 15.75, sill: 2.4, w: 1, h: 1.5, head: 'flat', n: 1 },
        { edge: 0, at: 21.25, sill: 2.4, w: 1, h: 1.5, head: 'flat', n: 1 }
      ]
    },
    {
      t: 'wall',
      path: [[-4,4],[-4,-8]],
      h: [5,4],
      color: '6c6960',
      thick: 1,
      ragged: 0.45,
      step: 1.5,
      holes: [
        { edge: 0, at: 3.5, sill: 0, w: 1.2, h: 2, head: 'round', n: 1 },
        { edge: 0, at: 8.5, sill: 0, w: 1.2, h: 2, head: 'round', n: 1 }
      ]
    },
    {
      t: 'prism',
      of: { ring: [[5.6,-11],[5.6,-19.6],[3.8,-21.4],[-6.6,-21.4],[-8.4,-19.6],[-8.4,-11],[-6.6,-9.4],[3.8,-9.4]] },
      y: 0,
      h: 13,
      inset: 0.3,
      slot: 'wall',
      color: '7d7970'
    },
    { t: 'turned', at: [-1.4,-15.4], slot: 'roof2', color: '66743c', layers: [[13.02,5.4],[13.9,3.5],[14.2,0.4]] },
    {
      t: 'wall',
      path: [[-8,-9.9],[-8,-20.9],[5.1,-20.9],[5.1,-9.9],[-8,-9.9]],
      h: 13.7,
      color: '7d7970',
      thick: 0.7,
      ragged: 0.03,
      step: 1.5
    },
    { t: 'box', at: [5.35,8.6,-15.4], size: [0.9,1.2,0.3], color: '1f1d1a', deg: -90, slot: 'trim' },
    { t: 'box', at: [5.45,4.2,-15.4], size: [0.4,1,0.3], color: '1f1d1a', deg: -90, slot: 'trim' },
    { t: 'box', at: [-1.4,7,-9.4], size: [0.9,1.2,0.3], color: '1f1d1a', deg: 0, slot: 'trim' },
    { t: 'wall', path: [[6.5,14.4],[33,14]], h: 2.2, color: '6c6960', thick: 0.8, ragged: 0.12, step: 1.5 },
    { t: 'wall', path: [[6.5,-18],[33,-14]], h: 2.4, color: '6c6960', thick: 0.8, ragged: 0.12, step: 1.5 },
    { t: 'wall', path: [[33,14],[33,3]], h: 2.3, color: '7d7970', thick: 0.8, ragged: 0.08, step: 1.5 },
    { t: 'wall', path: [[33,-3],[33,-14]], h: 2.3, color: '7d7970', thick: 0.8, ragged: 0.08, step: 1.5 },
    {
      t: 'gate',
      at: [33,0],
      deg: 90,
      w: 6,
      h: 4.2,
      thick: 1.1,
      color: '89847a',
      arches: [{"w":3.2,"h":3.5,"head":"round"}]
    },
    {
      t: 'sheet',
      slot: 'wall',
      color: '89847a',
      faces: [
        [[33.55,4.2,2.3],[33.55,4.2,-2.3],[33.55,7.7,0]],
        [[32.45,7.7,0],[32.45,4.2,-2.3],[32.45,4.2,2.3]],
        [[33.55,4.2,2.3],[32.45,4.2,2.3],[32.45,4.2,-2.3],[33.55,4.2,-2.3]],
        [[33.55,4.2,-2.3],[32.45,4.2,-2.3],[32.45,7.7,0],[33.55,7.7,0]],
        [[33.55,7.7,0],[32.45,7.7,0],[32.45,4.2,2.3],[33.55,4.2,2.3]]
      ]
    },
    { t: 'box', at: [33.6,5,0], size: [0.14,0.9,0.8], color: '8a7268', deg: 0 }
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
