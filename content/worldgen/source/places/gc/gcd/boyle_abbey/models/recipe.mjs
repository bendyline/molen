// Boyle Abbey: Boyle Abbey, a roofless Cistercian church of grey stone: two long arcades down the nave, a square crossing whose gable walls stand over tall arches, a gabled west wall with a lancet, the chancel with three east lancets, and the restored slate-roofed gatehouse beside the cloister court.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'boyle_abbey',
  title: 'Boyle Abbey',
  anchor: [-8.29693716,53.97378919],
  heading: 84.28940686,
  description: 'Boyle Abbey, a roofless Cistercian church of grey stone: two long arcades down the nave, a square crossing whose gable walls stand over tall arches, a gabled west wall with a lancet, the chancel with three east lancets, and the restored slate-roofed gatehouse beside the cloister court.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -16,
    z: -33.3,
    step: 6,
    nx: 10,
    h: [-1.8,-1.7,-1.5,-1.4,-1.2,-1,-0.9,-0.7,-0.6,-0.4,-1.7,-1.6,-1.4,-1.3,-1.1,-1,-0.8,-0.6,-0.5,-0.3,-1.5,-1.4,-1.2,-1.1,-1,-0.8,-0.7,-0.5,-0.4,-0.2,-1.2,-1.1,-1,-0.9,-0.8,-0.7,-0.5,-0.4,-0.2,-0.1,-0.9,-0.8,-0.7,-0.6,-0.5,-0.4,-0.3,-0.1,0,0.1,-0.6,-0.4,-0.3,-0.2,-0.1,0,0.1,0.2,0.3,0.5,-0.1,0.1,0.1,0.2,0.3,0.5,0.5,0.6,0.7,0.8,0.4,0.6,0.6,0.7,0.8,0.9,0.9,1,1.1,1.2,0.9,1,1.1,1.1,1.2,1.3,1.3,1.4,1.5,1.6,1.4,1.4,1.5,1.6,1.7,1.7,1.8,1.8,1.9,1.9,1.9,1.9,2,2,2.1,2.1,2.2,2.2,2.2,2.3,2.4,2.4,2.4,2.5,2.5,2.5,2.6,2.6,2.6,2.6,2.9,2.9,2.9,2.9,2.9,2.9,2.9,2.9,2.9,3]
  }
};

const design = {
  front: 11,
  tone: { wall: '8b877d', trim: '9b978c', roof: '4f4a48', base: '6f6b63', glass: '2c3134', door: '3a2c20' },
  mat: { wall: 'stone_limestone', roof: 'slate', base: 'stone_drywall' },
  masses: [
    {
      of: { rect: [12,24.4,8.2,9,0] },
      h: 6,
      floors: 2,
      face: { style: 'slits', bay: 2.8, w: 0.8, h: 0.34 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 46, dir: 0, verge: 'coped' }
    }
  ],
  parts: [
    {
      t: 'wall',
      path: [[-7.6,-10.6],[-7.6,27.4]],
      h: 8.6,
      thick: 1.2,
      ragged: 0.12,
      step: 2,
      holes: [{"edge":0,"n":8,"bay":4.5,"w":3.2,"h":5.4,"sill":0,"head":"round"}]
    },
    {
      t: 'wall',
      path: [[0.4,-10.6],[0.4,27.6]],
      h: 8.4,
      thick: 1.2,
      ragged: 0.14,
      step: 2,
      holes: [{"edge":0,"n":8,"bay":4.5,"w":3.2,"h":5.6,"sill":0,"head":"pointed"}]
    },
    { t: 'wall', path: [[-10.4,-10.8],[-10.4,27.8]], h: 2.6, thick: 0.9, ragged: 0.5 },
    { t: 'wall', path: [[2.9,-8],[2.9,27.8]], h: 2.2, thick: 0.9, ragged: 0.5 },
    {
      t: 'wall',
      path: [[-10.6,28.1],[-7.6,28.1],[-3.6,28.1],[0.4,28.1],[2.9,28.1]],
      h: [3.4,9.6,14.6,9.6,3.4],
      thick: 1.3,
      ragged: 0.03,
      holes: [
        { edge: 1, at: 3.5, w: 0.7, h: 4.6, sill: 5, head: 'pointed' },
        { edge: 2, at: 0.6, w: 0.9, h: 2.8, sill: 0, head: 'round' }
      ]
    },
    {
      t: 'wall',
      path: [[-9,-11.4],[-3.6,-11.4],[1.8,-11.4]],
      h: [13.4,17.6,13.4],
      thick: 1.4,
      ragged: 0.02,
      holes: [{"edge":0,"at":4.6,"w":1.2,"h":1.6,"sill":14,"head":"round"}]
    },
    { t: 'wall', path: [[-9,-21],[-3.6,-21],[1.8,-21]], h: [13,16,13], thick: 1.4, ragged: 0.04 },
    {
      t: 'wall',
      path: [[-9,-20.3],[-9,-12.1]],
      h: 13,
      thick: 1.3,
      ragged: 0.05,
      holes: [{"edge":0,"w":4.4,"h":8.6,"sill":0,"head":"pointed"}]
    },
    {
      t: 'wall',
      path: [[1.8,-20.3],[1.8,-12.1]],
      h: 13,
      thick: 1.3,
      ragged: 0.05,
      holes: [{"edge":0,"w":4.4,"h":8.6,"sill":0,"head":"round"}]
    },
    {
      t: 'wall',
      path: [[-9.6,-11.6],[-11.5,-11.6],[-11.5,-21.4],[-9.6,-21.4]],
      h: 8,
      thick: 1,
      ragged: 0.25,
      holes: [{"edge":1,"n":2,"bay":3.6,"w":0.8,"h":3,"sill":2.4,"head":"round"}]
    },
    {
      t: 'wall',
      path: [[2.5,-11],[11,-11],[11,-20.2],[2.5,-20.2]],
      h: 8,
      thick: 1,
      ragged: 0.3,
      holes: [{"edge":1,"n":2,"bay":3.6,"w":0.8,"h":3,"sill":2.4,"head":"round"}]
    },
    {
      t: 'wall',
      path: [[-7.4,-21.8],[-7.4,-28.2]],
      h: 8.6,
      thick: 1,
      ragged: 0.15,
      holes: [{"edge":0,"w":0.7,"h":3,"sill":2.6,"head":"round"}]
    },
    {
      t: 'wall',
      path: [[0.2,-21.8],[0.2,-28.2]],
      h: 8.6,
      thick: 1,
      ragged: 0.15,
      holes: [{"edge":0,"w":0.7,"h":3,"sill":2.6,"head":"round"}]
    },
    {
      t: 'wall',
      path: [[-7.9,-28.6],[-3.6,-28.6],[0.7,-28.6]],
      h: [8.6,12,8.6],
      thick: 1.3,
      ragged: 0.04,
      holes: [
        { edge: 0, at: 2.3, w: 0.9, h: 5.4, sill: 2, head: 'pointed' },
        { edge: 0, at: 3.6, w: 0.9, h: 6, sill: 2, head: 'pointed' },
        { edge: 1, at: 1.2, w: 0.9, h: 5.4, sill: 2, head: 'pointed' }
      ]
    },
    { t: 'wall', path: [[17.5,20],[30,20],[30,-14],[12,-14],[12,-20]], h: 4, thick: 0.9, ragged: 0.12 },
    { t: 'chimneys', from: 3, at: [[30,-13.6,8.2,1.6,1.6,0]] }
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
