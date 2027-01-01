// Piel Castle: Piel Castle: a tall roofless square keep with corner turrets and round-headed openings in reddish-brown rubble and red sandstone, inside a low curtain wall with an arched gate and broken square towers, on a flat island.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'piel_castle',
  title: 'Piel Castle',
  anchor: [-3.1733853,54.062217],
  heading: -0.314159,
  description: 'Piel Castle: a tall roofless square keep with corner turrets and round-headed openings in reddish-brown rubble and red sandstone, inside a low curtain wall with an arched gate and broken square towers, on a flat island.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -39.6,
    z: -44.4,
    step: 6,
    nx: 12,
    h: [1.2,1.5,1.7,1.8,1.8,1.7,1.2,0.7,-0.1,-1,-1.9,-2.8,1.2,1.5,1.6,1.8,1.8,1.8,1.3,0.7,-0.1,-0.9,-1.9,-2.8,1.2,1.4,1.6,1.8,1.9,1.7,1.3,0.7,-0.1,-1,-1.9,-2.9,1.2,1.4,1.7,1.8,1.9,1.7,1.3,0.7,0,-1,-2,-3,1.1,1.4,1.7,1.8,1.9,1.7,1.3,0.7,-0.1,-1.1,-2.1,-3.1,1,1.3,1.6,1.8,1.8,1.6,1.2,0.6,-0.2,-1.1,-2.2,-3.2,0.9,1.2,1.4,1.6,1.6,1.5,1,0.4,-0.5,-1.4,-2.3,-3.3,0.7,1,1.2,1.4,1.2,1,0.5,0,-0.8,-1.7,-2.6,-3.5,0.5,0.6,0.7,0.8,0.7,0.5,0,-0.6,-1.3,-2.1,-2.9,-3.7,-0.1,0,0.2,0.2,0.1,-0.2,-0.6,-1.2,-1.8,-2.6,-3.3,-4.1,-0.8,-0.6,-0.5,-0.6,-0.7,-1,-1.3,-1.8,-2.3,-3.1,-3.7,-4.4,-1.5,-1.3,-1.2,-1.3,-1.5,-1.7,-2.1,-2.5,-3,-3.5,-4.1,-4.7,-2.3,-2.1,-2.1,-2.1,-2.3,-2.5,-2.8,-3.1,-3.5,-4,-4.5,-5,-3,-2.9,-2.9,-2.9,-3,-3.2,-3.5,-3.8,-4.1,-4.5,-4.9,-5.3]
  }
};

const design = {
  tone: { wall: '8f7a68', base: '6f665a' },
  mat: { wall: 'stone_drywall' },
  masses: [{"of":{"rect":[0,0,1,1,0]},"h":0.5,"hidden":true}],
  parts: [
    {
      t: 'wall',
      path: [[-11.2,-13.05],[11.2,-13.05],[11.2,13.05],[-11.2,13.05]],
      h: [15,16,14.5,15],
      thick: 2,
      ragged: 0.12,
      step: 2,
      color: '8f7a68',
      holes: [
        { edge: 0, n: 3, bay: 6.466666666666666, sill: 3, w: 1, h: 1.8, head: 'round' },
        { edge: 0, n: 3, bay: 6.466666666666666, sill: 7.5, w: 1.3, h: 2.2, head: 'round' },
        { edge: 0, n: 3, bay: 6.466666666666666, sill: 12, w: 0.9, h: 1.4, head: 'flat' },
        { edge: 2, n: 3, bay: 6.466666666666666, sill: 3, w: 1, h: 1.8, head: 'round' },
        { edge: 2, n: 3, bay: 6.466666666666666, sill: 7.5, w: 1.3, h: 2.2, head: 'round' },
        { edge: 2, n: 3, bay: 6.466666666666666, sill: 12, w: 0.9, h: 1.4, head: 'flat' },
        { edge: 1, n: 3, bay: 5.8, sill: 4, w: 1, h: 1.6, head: 'round' },
        { edge: 1, n: 3, bay: 5.8, sill: 9.5, w: 1.2, h: 2, head: 'round' },
        { edge: 3, n: 3, bay: 5.8, sill: 4, w: 1, h: 1.6, head: 'round' },
        { edge: 3, n: 3, bay: 5.8, sill: 9.5, w: 1.2, h: 2, head: 'round' }
      ],
      closed: true
    },
    { t: 'box', at: [-7.24,4.75,-13.05], size: [1.5,0.36,2.18], color: 'a0705c', deg: 0, near: 2 },
    { t: 'box', at: [-7.24,2.82,-13.05], size: [1.3,0.23,2.16], color: 'a0705c', deg: 0, near: 2 },
    { t: 'box', at: [0,4.75,-13.05], size: [1.5,0.36,2.18], color: 'a0705c', deg: 0, near: 2 },
    { t: 'box', at: [0,2.82,-13.05], size: [1.3,0.23,2.16], color: 'a0705c', deg: 0, near: 2 },
    { t: 'box', at: [7.24,4.75,-13.05], size: [1.5,0.36,2.18], color: 'a0705c', deg: 0, near: 2 },
    { t: 'box', at: [7.24,2.82,-13.05], size: [1.3,0.23,2.16], color: 'a0705c', deg: 0, near: 2 },
    { t: 'box', at: [-7.24,9.649999999999999,-13.05], size: [1.8,0.36,2.18], color: 'a0705c', deg: 0, near: 1 },
    { t: 'box', at: [-7.24,7.32,-13.05], size: [1.6,0.23,2.16], color: 'a0705c', deg: 0, near: 2 },
    { t: 'box', at: [0,9.649999999999999,-13.05], size: [1.8,0.36,2.18], color: 'a0705c', deg: 0, near: 1 },
    { t: 'box', at: [0,7.32,-13.05], size: [1.6,0.23,2.16], color: 'a0705c', deg: 0, near: 2 },
    { t: 'box', at: [7.24,9.649999999999999,-13.05], size: [1.8,0.36,2.18], color: 'a0705c', deg: 0, near: 1 },
    { t: 'box', at: [7.24,7.32,-13.05], size: [1.6,0.23,2.16], color: 'a0705c', deg: 0, near: 2 },
    { t: 'box', at: [-7.24,13.35,-13.05], size: [1.4,0.36,2.18], color: 'a0705c', deg: 0, near: 2 },
    { t: 'box', at: [-7.24,11.82,-13.05], size: [1.2,0.23,2.16], color: 'a0705c', deg: 0, near: 2 },
    { t: 'box', at: [0,13.35,-13.05], size: [1.4,0.36,2.18], color: 'a0705c', deg: 0, near: 2 },
    { t: 'box', at: [0,11.82,-13.05], size: [1.2,0.23,2.16], color: 'a0705c', deg: 0, near: 2 },
    { t: 'box', at: [7.24,13.35,-13.05], size: [1.4,0.36,2.18], color: 'a0705c', deg: 0, near: 2 },
    { t: 'box', at: [7.24,11.82,-13.05], size: [1.2,0.23,2.16], color: 'a0705c', deg: 0, near: 2 },
    { t: 'box', at: [7.24,4.75,13.05], size: [1.5,0.36,2.18], color: 'a0705c', deg: 180, near: 2 },
    { t: 'box', at: [7.24,2.82,13.05], size: [1.3,0.23,2.16], color: 'a0705c', deg: 180, near: 2 },
    { t: 'box', at: [0,4.75,13.05], size: [1.5,0.36,2.18], color: 'a0705c', deg: 180, near: 2 },
    { t: 'box', at: [0,2.82,13.05], size: [1.3,0.23,2.16], color: 'a0705c', deg: 180, near: 2 },
    { t: 'box', at: [-7.24,4.75,13.05], size: [1.5,0.36,2.18], color: 'a0705c', deg: 180, near: 2 },
    { t: 'box', at: [-7.24,2.82,13.05], size: [1.3,0.23,2.16], color: 'a0705c', deg: 180, near: 2 },
    { t: 'box', at: [7.24,9.649999999999999,13.05], size: [1.8,0.36,2.18], color: 'a0705c', deg: 180, near: 1 },
    { t: 'box', at: [7.24,7.32,13.05], size: [1.6,0.23,2.16], color: 'a0705c', deg: 180, near: 2 },
    { t: 'box', at: [0,9.649999999999999,13.05], size: [1.8,0.36,2.18], color: 'a0705c', deg: 180, near: 1 },
    { t: 'box', at: [0,7.32,13.05], size: [1.6,0.23,2.16], color: 'a0705c', deg: 180, near: 2 },
    { t: 'box', at: [-7.24,9.649999999999999,13.05], size: [1.8,0.36,2.18], color: 'a0705c', deg: 180, near: 1 },
    { t: 'box', at: [-7.24,7.32,13.05], size: [1.6,0.23,2.16], color: 'a0705c', deg: 180, near: 2 },
    { t: 'box', at: [7.24,13.35,13.05], size: [1.4,0.36,2.18], color: 'a0705c', deg: 180, near: 2 },
    { t: 'box', at: [7.24,11.82,13.05], size: [1.2,0.23,2.16], color: 'a0705c', deg: 180, near: 2 },
    { t: 'box', at: [0,13.35,13.05], size: [1.4,0.36,2.18], color: 'a0705c', deg: 180, near: 2 },
    { t: 'box', at: [0,11.82,13.05], size: [1.2,0.23,2.16], color: 'a0705c', deg: 180, near: 2 },
    { t: 'box', at: [-7.24,13.35,13.05], size: [1.4,0.36,2.18], color: 'a0705c', deg: 180, near: 2 },
    { t: 'box', at: [-7.24,11.82,13.05], size: [1.2,0.23,2.16], color: 'a0705c', deg: 180, near: 2 },
    { t: 'box', at: [11.2,5.55,-8.41], size: [1.5,0.36,2.18], color: 'a0705c', deg: 90, near: 2 },
    { t: 'box', at: [11.2,3.82,-8.41], size: [1.3,0.23,2.16], color: 'a0705c', deg: 90, near: 2 },
    { t: 'box', at: [11.2,5.55,0], size: [1.5,0.36,2.18], color: 'a0705c', deg: 90, near: 2 },
    { t: 'box', at: [11.2,3.82,0], size: [1.3,0.23,2.16], color: 'a0705c', deg: 90, near: 2 },
    { t: 'box', at: [11.2,5.55,8.41], size: [1.5,0.36,2.18], color: 'a0705c', deg: 90, near: 2 },
    { t: 'box', at: [11.2,3.82,8.41], size: [1.3,0.23,2.16], color: 'a0705c', deg: 90, near: 2 },
    { t: 'box', at: [11.2,11.45,-8.41], size: [1.7,0.36,2.18], color: 'a0705c', deg: 90, near: 1 },
    { t: 'box', at: [11.2,9.32,-8.41], size: [1.5,0.23,2.16], color: 'a0705c', deg: 90, near: 2 },
    { t: 'box', at: [11.2,11.45,0], size: [1.7,0.36,2.18], color: 'a0705c', deg: 90, near: 1 },
    { t: 'box', at: [11.2,9.32,0], size: [1.5,0.23,2.16], color: 'a0705c', deg: 90, near: 2 },
    { t: 'box', at: [11.2,11.45,8.41], size: [1.7,0.36,2.18], color: 'a0705c', deg: 90, near: 1 },
    { t: 'box', at: [11.2,9.32,8.41], size: [1.5,0.23,2.16], color: 'a0705c', deg: 90, near: 2 },
    { t: 'box', at: [-11.2,5.55,8.41], size: [1.5,0.36,2.18], color: 'a0705c', deg: -90, near: 2 },
    { t: 'box', at: [-11.2,3.82,8.41], size: [1.3,0.23,2.16], color: 'a0705c', deg: -90, near: 2 },
    { t: 'box', at: [-11.2,5.55,0], size: [1.5,0.36,2.18], color: 'a0705c', deg: -90, near: 2 },
    { t: 'box', at: [-11.2,3.82,0], size: [1.3,0.23,2.16], color: 'a0705c', deg: -90, near: 2 },
    { t: 'box', at: [-11.2,5.55,-8.41], size: [1.5,0.36,2.18], color: 'a0705c', deg: -90, near: 2 },
    { t: 'box', at: [-11.2,3.82,-8.41], size: [1.3,0.23,2.16], color: 'a0705c', deg: -90, near: 2 },
    { t: 'box', at: [-11.2,11.45,8.41], size: [1.7,0.36,2.18], color: 'a0705c', deg: -90, near: 1 },
    { t: 'box', at: [-11.2,9.32,8.41], size: [1.5,0.23,2.16], color: 'a0705c', deg: -90, near: 2 },
    { t: 'box', at: [-11.2,11.45,0], size: [1.7,0.36,2.18], color: 'a0705c', deg: -90, near: 1 },
    { t: 'box', at: [-11.2,9.32,0], size: [1.5,0.23,2.16], color: 'a0705c', deg: -90, near: 2 },
    { t: 'box', at: [-11.2,11.45,-8.41], size: [1.7,0.36,2.18], color: 'a0705c', deg: -90, near: 1 },
    { t: 'box', at: [-11.2,9.32,-8.41], size: [1.5,0.23,2.16], color: 'a0705c', deg: -90, near: 2 },
    {
      t: 'wall',
      path: [[-8.9,16.02],[-13.5,16.02],[-13.5,10.08],[-8.9,10.08]],
      h: 19,
      thick: 0.9,
      ragged: 0.12,
      step: 1.8,
      closed: true,
      color: '98806c',
      holes: [{"edge":0,"w":0.8,"h":1.4,"sill":12,"head":"round"},{"edge":2,"w":0.8,"h":1.4,"sill":8,"head":"round"}]
    },
    {
      t: 'wall',
      path: [[13.5,16.02],[8.9,16.02],[8.9,10.08],[13.5,10.08]],
      h: 18,
      thick: 0.9,
      ragged: 0.12,
      step: 1.8,
      closed: true,
      color: '98806c',
      holes: [{"edge":0,"w":0.8,"h":1.4,"sill":11,"head":"round"},{"edge":2,"w":0.8,"h":1.4,"sill":7,"head":"round"}]
    },
    {
      t: 'wall',
      path: [[13.5,-10.08],[8.9,-10.08],[8.9,-16.02],[13.5,-16.02]],
      h: 17,
      thick: 0.9,
      ragged: 0.12,
      step: 1.8,
      closed: true,
      color: '98806c',
      holes: [{"edge":0,"w":0.8,"h":1.4,"sill":10,"head":"round"},{"edge":2,"w":0.8,"h":1.4,"sill":6,"head":"round"}]
    },
    {
      t: 'wall',
      path: [[-8.9,-10.08],[-13.5,-10.08],[-13.5,-16.02],[-8.9,-16.02]],
      h: 15,
      thick: 0.9,
      ragged: 0.12,
      step: 1.8,
      closed: true,
      color: '98806c',
      holes: [{"edge":0,"w":0.8,"h":1.4,"sill":8,"head":"round"},{"edge":2,"w":0.8,"h":1.4,"sill":4,"head":"round"}]
    },
    {
      t: 'wall',
      path: [[-3.8,-13.05],[-3.8,13.05]],
      h: [13,9],
      thick: 1.4,
      ragged: 0.3,
      step: 1.8,
      color: '98806c',
      holes: [{"edge":0,"at":9,"w":2.4,"h":4,"head":"round"}]
    },
    {
      t: 'wall',
      path: [[-5.04,13.05],[-5.04,20.3],[5.04,20.3],[5.04,13.05]],
      h: 11,
      thick: 1.2,
      ragged: 0.08,
      step: 1.8,
      color: '98806c',
      holes: [{"edge":1,"w":2.8,"h":4.2,"head":"round"},{"edge":1,"w":1,"h":1.6,"sill":7,"head":"round"}]
    },
    { t: 'box', at: [0,null,20.3], size: [3.3,0.36,1.38], color: 'a0705c', deg: 0, near: 1 },
    { t: 'box', at: [0,null,20.3], size: [3.0999999999999996,0.23,1.3599999999999999], color: 'a0705c', deg: 0, near: 2 },
    { t: 'box', at: [0,8.549999999999999,20.3], size: [1.5,0.36,1.38], color: 'a0705c', deg: 0, near: 2 },
    { t: 'box', at: [0,6.82,20.3], size: [1.3,0.23,1.3599999999999999], color: 'a0705c', deg: 0, near: 2 },
    {
      t: 'wall',
      path: [[3.8,-13.05],[3.8,13.05]],
      h: [11,12],
      thick: 1.4,
      ragged: 0.3,
      step: 1.8,
      color: '98806c',
      holes: [{"edge":0,"at":9,"w":2.4,"h":4,"head":"round"}]
    },
    {
      t: 'wall',
      path: [[-14.08,21.4],[-31.79,21.9],[-28.96,-17.93],[-28.55,-29.63],[15.46,-36.57],[20.59,-4.59]],
      h: [5,4.5,5,4.5,5,4],
      thick: 1.6,
      ragged: 0.25,
      step: 1.8,
      color: '8b867c'
    },
    {
      t: 'wall',
      path: [[-25.3,-26.38],[-31.8,-26.38],[-31.8,-32.88],[-25.3,-32.88]],
      h: 9,
      thick: 1.1,
      ragged: 0.25,
      step: 1.8,
      closed: true,
      color: '8f7a68',
      holes: [{"edge":0,"w":0.9,"h":1.5,"sill":4,"head":"round"}]
    },
    {
      t: 'wall',
      path: [[18.71,-33.32],[12.21,-33.32],[12.21,-39.82],[18.71,-39.82]],
      h: 9,
      thick: 1.1,
      ragged: 0.25,
      step: 1.8,
      closed: true,
      color: '8f7a68',
      holes: [{"edge":0,"w":0.9,"h":1.5,"sill":4,"head":"round"}]
    },
    {
      t: 'wall',
      path: [[-28.54,25.15],[-35.04,25.15],[-35.04,18.65],[-28.54,18.65]],
      h: 9,
      thick: 1.1,
      ragged: 0.25,
      step: 1.8,
      closed: true,
      color: '8f7a68',
      holes: [{"edge":0,"w":0.9,"h":1.5,"sill":4,"head":"round"}]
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
