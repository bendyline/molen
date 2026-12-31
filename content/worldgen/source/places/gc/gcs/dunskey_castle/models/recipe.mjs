// Dunskey Castle: Roofless dark rubble shell on the sea cliff: a tall block with pointed gables and chimney stacks, and a long low range of two storeys beside it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'dunskey_castle',
  title: 'Dunskey Castle',
  anchor: [-5.10989401,54.83547909],
  heading: 21.80140949,
  description: 'Roofless dark rubble shell on the sea cliff: a tall block with pointed gables and chimney stacks, and a long low range of two storeys beside it.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -19.7,
    z: -12.7,
    step: 6,
    nx: 8,
    h: [3.4,3.5,3,2.1,1.1,0.2,-1.2,-2.6,2.5,2.6,2.1,1.2,0.3,-0.6,-1.8,-2.9,1.3,1.4,1.3,0.4,-0.6,-1.4,-2.3,-3.3,0,0.1,0.3,-0.4,-1.4,-2.3,-3.1,-4,-1.2,-1.1,-0.9,-1.2,-2.2,-3.1,-3.9,-4.8,-2.4,-2.3,-2.2,-2,-2.9,-3.9,-4.8,-5.6]
  }
};

const design = {
  tone: { wall: '77736a', trim: '87827a', base: '6a665e' },
  mat: { wall: 'stone_drywall', trim: 'stone_drywall' },
  masses: [{"of":{"rect":[0,0,1,1,0]},"h":0.5,"hidden":true}],
  parts: [
    {
      t: 'wall',
      path: [[0.2,-7.9],[15,-8.1]],
      h: 10.5,
      thick: 1.3,
      ragged: 0.14,
      step: 1.6,
      holes: [
        { edge: 0, at: 7.5, n: 4, bay: 3.3, sill: 1.4, h: 1.3, w: 0.9, head: 'flat' },
        { edge: 0, at: 7.5, n: 4, bay: 3.3, sill: 4.6, h: 1.8, w: 0.9, head: 'flat' },
        { edge: 0, at: 7.5, n: 3, bay: 4, sill: 8, h: 1.2, w: 0.9, head: 'flat' }
      ]
    },
    {
      t: 'wall',
      path: [[15,-8.1],[15.2,-0.2],[15.4,7.6]],
      h: [10.5,15.5,10.5],
      thick: 1.3,
      ragged: 0.14,
      step: 1.6,
      holes: [
        { edge: 0, at: 4, n: 2, bay: 3, sill: 2, h: 1.4, w: 0.9, head: 'flat' },
        { edge: 0, at: 4, n: 2, bay: 3, sill: 5.6, h: 1.7, w: 0.9, head: 'flat' },
        { edge: 1, at: 4, n: 2, bay: 3, sill: 2, h: 1.4, w: 0.9, head: 'flat' },
        { edge: 1, at: 3.6, n: 1, bay: 3, sill: 8.5, h: 1.5, w: 0.9, head: 'flat' }
      ]
    },
    {
      t: 'wall',
      path: [[15.4,7.6],[8,7.6],[8,3.9],[4.9,4],[4.8,1.1],[0.4,1.2],[0.2,-2]],
      h: 10,
      thick: 1.3,
      ragged: 0.14,
      step: 1.6,
      holes: [
        { edge: 0, at: 3.7, n: 2, bay: 3, sill: 1.4, h: 1.3, w: 0.9, head: 'flat' },
        { edge: 0, at: 3.7, n: 2, bay: 3, sill: 5, h: 1.8, w: 0.9, head: 'flat' },
        { edge: 4, at: 2.2, n: 1, bay: 3, sill: 0, h: 2.6, w: 1.4, head: 'round' },
        { edge: 4, at: 2.2, n: 1, bay: 3, sill: 5.4, h: 1.6, w: 0.9, head: 'flat' }
      ]
    },
    {
      t: 'wall',
      path: [[0.2,-2],[0.1,-5],[0,-7.9]],
      h: [10,14,10],
      thick: 1.3,
      ragged: 0.14,
      step: 1.6,
      holes: [{"edge":0,"at":1.5,"n":1,"bay":2,"sill":6,"h":1.4,"w":0.8,"head":"flat"}]
    },
    {
      t: 'wall',
      path: [[0,-7.9],[-15,-7.6],[-14.9,-1.9],[0.2,-2]],
      h: 5.8,
      thick: 1.3,
      ragged: 0.12,
      step: 1.6,
      holes: [
        { edge: 0, at: 7.5, n: 5, bay: 2.8, sill: 2.8, h: 1.5, w: 1.2, head: 'round' },
        { edge: 0, at: 7.5, n: 4, bay: 3.4, sill: 0.6, h: 1, w: 0.7, head: 'flat' },
        { edge: 2, at: 7.5, n: 5, bay: 2.8, sill: 2.6, h: 1.6, w: 1.3, head: 'round' },
        { edge: 2, at: 7.5, n: 3, bay: 4, sill: 0.4, h: 1.2, w: 0.8, head: 'flat' }
      ]
    },
    { t: 'box', at: [15.15,11,-0.2], size: [1.1,6.4,2.2], color: '77736a', deg: 0 },
    { t: 'box', at: [15.15,17.4,-0.7], size: [1.25,0.5,0.6], color: '87827a', deg: 0 },
    { t: 'box', at: [15.15,17.4,0.4], size: [1.25,0.35,0.6], color: '87827a', deg: 0 },
    { t: 'box', at: [0.1,10,-5], size: [1.1,6,1.9], color: '77736a', deg: 0 },
    { t: 'box', at: [0.1,16,-5], size: [1.3,0.4,2.1], color: '87827a', deg: 0 },
    { t: 'box', at: [14.8,8,7], size: [1.4,5,1.4], color: '6f6b63', deg: 0 },
    { t: 'box', at: [14.9,8,-7.6], size: [1.3,4.2,1.3], color: '6f6b63', deg: 0 }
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
