// Piel Castle: Piel Castle: a tall roofless square keep with corner turrets and round-headed openings in reddish-brown rubble and red sandstone, inside a low curtain wall with an arched gate and broken square towers, on a flat island.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'piel_castle',
  title: 'Piel Castle',
  anchor: [-3.1736761,54.06263023],
  heading: 18,
  description: 'Piel Castle: a tall roofless square keep with corner turrets and round-headed openings in reddish-brown rubble and red sandstone, inside a low curtain wall with an arched gate and broken square towers, on a flat island.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -35.8,
    z: -25.8,
    step: 6,
    nx: 13,
    h: [-1.4,-1.2,-0.9,-0.6,-0.3,-0.1,0.1,0.3,0.3,0.2,-0.1,-0.5,-1.2,-1.3,-1.2,-0.9,-0.6,-0.4,-0.1,0.1,0.3,0.3,0.3,0,-0.4,-1.1,-1.3,-1.1,-0.9,-0.7,-0.4,-0.1,0.1,0.3,0.3,0.3,0,-0.4,-1.1,-1.3,-1.2,-1,-0.7,-0.5,-0.2,0.1,0.2,0.3,0.3,0.1,-0.4,-1,-1.4,-1.2,-1.1,-0.8,-0.5,-0.2,0,0.2,0.3,0.3,0.2,-0.4,-1,-1.4,-1.2,-1,-0.8,-0.5,-0.3,0,0.2,0.4,0.3,0.2,-0.3,-0.9,-1.5,-1.3,-1.1,-0.8,-0.5,-0.3,0,0.2,0.4,0.4,0.1,-0.3,-1,-1.5,-1.4,-1.1,-0.9,-0.6,-0.3,0,0.2,0.4,0.4,0.1,-0.3,-1,-1.6,-1.4,-1.2,-1,-0.7,-0.4,-0.1,0.2,0.4,0.4,0,-0.4,-1.1,-1.8,-1.6,-1.3,-1.1,-0.8,-0.5,-0.2,0,0.2,0.1,-0.1,-0.5,-1.2]
  }
};

const design = {
  tone: { wall: '8f7a68', base: '6f665a' },
  mat: { wall: 'stone_drywall' },
  masses: [{"of":{"rect":[0,0,1,1,0]},"h":0.5,"hidden":true}],
  parts: [
    {
      t: 'wall',
      path: [[-10,-9],[10,-9],[10,9],[-10,9]],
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
    { t: 'box', at: [-6.466666666666666,4.75,-9], size: [1.5,0.36,2.18], color: 'a0705c', deg: 0, near: 2 },
    { t: 'box', at: [-6.466666666666666,2.82,-9], size: [1.3,0.23,2.16], color: 'a0705c', deg: 0, near: 2 },
    { t: 'box', at: [0,4.75,-9], size: [1.5,0.36,2.18], color: 'a0705c', deg: 0, near: 2 },
    { t: 'box', at: [0,2.82,-9], size: [1.3,0.23,2.16], color: 'a0705c', deg: 0, near: 2 },
    { t: 'box', at: [6.466666666666665,4.75,-9], size: [1.5,0.36,2.18], color: 'a0705c', deg: 0, near: 2 },
    { t: 'box', at: [6.466666666666665,2.82,-9], size: [1.3,0.23,2.16], color: 'a0705c', deg: 0, near: 2 },
    { t: 'box', at: [-6.466666666666666,9.649999999999999,-9], size: [1.8,0.36,2.18], color: 'a0705c', deg: 0, near: 1 },
    { t: 'box', at: [-6.466666666666666,7.32,-9], size: [1.6,0.23,2.16], color: 'a0705c', deg: 0, near: 2 },
    { t: 'box', at: [0,9.649999999999999,-9], size: [1.8,0.36,2.18], color: 'a0705c', deg: 0, near: 1 },
    { t: 'box', at: [0,7.32,-9], size: [1.6,0.23,2.16], color: 'a0705c', deg: 0, near: 2 },
    { t: 'box', at: [6.466666666666665,9.649999999999999,-9], size: [1.8,0.36,2.18], color: 'a0705c', deg: 0, near: 1 },
    { t: 'box', at: [6.466666666666665,7.32,-9], size: [1.6,0.23,2.16], color: 'a0705c', deg: 0, near: 2 },
    { t: 'box', at: [-6.466666666666666,13.35,-9], size: [1.4,0.36,2.18], color: 'a0705c', deg: 0, near: 2 },
    { t: 'box', at: [-6.466666666666666,11.82,-9], size: [1.2,0.23,2.16], color: 'a0705c', deg: 0, near: 2 },
    { t: 'box', at: [0,13.35,-9], size: [1.4,0.36,2.18], color: 'a0705c', deg: 0, near: 2 },
    { t: 'box', at: [0,11.82,-9], size: [1.2,0.23,2.16], color: 'a0705c', deg: 0, near: 2 },
    { t: 'box', at: [6.466666666666665,13.35,-9], size: [1.4,0.36,2.18], color: 'a0705c', deg: 0, near: 2 },
    { t: 'box', at: [6.466666666666665,11.82,-9], size: [1.2,0.23,2.16], color: 'a0705c', deg: 0, near: 2 },
    { t: 'box', at: [6.466666666666666,4.75,9], size: [1.5,0.36,2.18], color: 'a0705c', deg: 180, near: 2 },
    { t: 'box', at: [6.466666666666666,2.82,9], size: [1.3,0.23,2.16], color: 'a0705c', deg: 180, near: 2 },
    { t: 'box', at: [0,4.75,9], size: [1.5,0.36,2.18], color: 'a0705c', deg: 180, near: 2 },
    { t: 'box', at: [0,2.82,9], size: [1.3,0.23,2.16], color: 'a0705c', deg: 180, near: 2 },
    { t: 'box', at: [-6.466666666666665,4.75,9], size: [1.5,0.36,2.18], color: 'a0705c', deg: 180, near: 2 },
    { t: 'box', at: [-6.466666666666665,2.82,9], size: [1.3,0.23,2.16], color: 'a0705c', deg: 180, near: 2 },
    { t: 'box', at: [6.466666666666666,9.649999999999999,9], size: [1.8,0.36,2.18], color: 'a0705c', deg: 180, near: 1 },
    { t: 'box', at: [6.466666666666666,7.32,9], size: [1.6,0.23,2.16], color: 'a0705c', deg: 180, near: 2 },
    { t: 'box', at: [0,9.649999999999999,9], size: [1.8,0.36,2.18], color: 'a0705c', deg: 180, near: 1 },
    { t: 'box', at: [0,7.32,9], size: [1.6,0.23,2.16], color: 'a0705c', deg: 180, near: 2 },
    { t: 'box', at: [-6.466666666666665,9.649999999999999,9], size: [1.8,0.36,2.18], color: 'a0705c', deg: 180, near: 1 },
    { t: 'box', at: [-6.466666666666665,7.32,9], size: [1.6,0.23,2.16], color: 'a0705c', deg: 180, near: 2 },
    { t: 'box', at: [6.466666666666666,13.35,9], size: [1.4,0.36,2.18], color: 'a0705c', deg: 180, near: 2 },
    { t: 'box', at: [6.466666666666666,11.82,9], size: [1.2,0.23,2.16], color: 'a0705c', deg: 180, near: 2 },
    { t: 'box', at: [0,13.35,9], size: [1.4,0.36,2.18], color: 'a0705c', deg: 180, near: 2 },
    { t: 'box', at: [0,11.82,9], size: [1.2,0.23,2.16], color: 'a0705c', deg: 180, near: 2 },
    { t: 'box', at: [-6.466666666666665,13.35,9], size: [1.4,0.36,2.18], color: 'a0705c', deg: 180, near: 2 },
    { t: 'box', at: [-6.466666666666665,11.82,9], size: [1.2,0.23,2.16], color: 'a0705c', deg: 180, near: 2 },
    { t: 'box', at: [10,5.55,-5.8], size: [1.5,0.36,2.18], color: 'a0705c', deg: 90, near: 2 },
    { t: 'box', at: [10,3.82,-5.8], size: [1.3,0.23,2.16], color: 'a0705c', deg: 90, near: 2 },
    { t: 'box', at: [10,5.55,0], size: [1.5,0.36,2.18], color: 'a0705c', deg: 90, near: 2 },
    { t: 'box', at: [10,3.82,0], size: [1.3,0.23,2.16], color: 'a0705c', deg: 90, near: 2 },
    { t: 'box', at: [10,5.55,5.800000000000001], size: [1.5,0.36,2.18], color: 'a0705c', deg: 90, near: 2 },
    { t: 'box', at: [10,3.82,5.800000000000001], size: [1.3,0.23,2.16], color: 'a0705c', deg: 90, near: 2 },
    { t: 'box', at: [10,11.45,-5.8], size: [1.7,0.36,2.18], color: 'a0705c', deg: 90, near: 1 },
    { t: 'box', at: [10,9.32,-5.8], size: [1.5,0.23,2.16], color: 'a0705c', deg: 90, near: 2 },
    { t: 'box', at: [10,11.45,0], size: [1.7,0.36,2.18], color: 'a0705c', deg: 90, near: 1 },
    { t: 'box', at: [10,9.32,0], size: [1.5,0.23,2.16], color: 'a0705c', deg: 90, near: 2 },
    { t: 'box', at: [10,11.45,5.800000000000001], size: [1.7,0.36,2.18], color: 'a0705c', deg: 90, near: 1 },
    { t: 'box', at: [10,9.32,5.800000000000001], size: [1.5,0.23,2.16], color: 'a0705c', deg: 90, near: 2 },
    { t: 'box', at: [-10,5.55,5.8], size: [1.5,0.36,2.18], color: 'a0705c', deg: -90, near: 2 },
    { t: 'box', at: [-10,3.82,5.8], size: [1.3,0.23,2.16], color: 'a0705c', deg: -90, near: 2 },
    { t: 'box', at: [-10,5.55,0], size: [1.5,0.36,2.18], color: 'a0705c', deg: -90, near: 2 },
    { t: 'box', at: [-10,3.82,0], size: [1.3,0.23,2.16], color: 'a0705c', deg: -90, near: 2 },
    { t: 'box', at: [-10,5.55,-5.800000000000001], size: [1.5,0.36,2.18], color: 'a0705c', deg: -90, near: 2 },
    { t: 'box', at: [-10,3.82,-5.800000000000001], size: [1.3,0.23,2.16], color: 'a0705c', deg: -90, near: 2 },
    { t: 'box', at: [-10,11.45,5.8], size: [1.7,0.36,2.18], color: 'a0705c', deg: -90, near: 1 },
    { t: 'box', at: [-10,9.32,5.8], size: [1.5,0.23,2.16], color: 'a0705c', deg: -90, near: 2 },
    { t: 'box', at: [-10,11.45,0], size: [1.7,0.36,2.18], color: 'a0705c', deg: -90, near: 1 },
    { t: 'box', at: [-10,9.32,0], size: [1.5,0.23,2.16], color: 'a0705c', deg: -90, near: 2 },
    { t: 'box', at: [-10,11.45,-5.800000000000001], size: [1.7,0.36,2.18], color: 'a0705c', deg: -90, near: 1 },
    { t: 'box', at: [-10,9.32,-5.800000000000001], size: [1.5,0.23,2.16], color: 'a0705c', deg: -90, near: 2 },
    {
      t: 'wall',
      path: [[-7.95,11.05],[-12.05,11.05],[-12.05,6.95],[-7.95,6.95]],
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
      path: [[12.05,11.05],[7.95,11.05],[7.95,6.95],[12.05,6.95]],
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
      path: [[12.05,-6.95],[7.95,-6.95],[7.95,-11.05],[12.05,-11.05]],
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
      path: [[-7.95,-6.95],[-12.05,-6.95],[-12.05,-11.05],[-7.95,-11.05]],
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
      path: [[0,-9],[0,9]],
      h: [13,9],
      thick: 1.4,
      ragged: 0.3,
      step: 1.8,
      color: '98806c',
      holes: [{"edge":0,"at":9,"w":2.4,"h":4,"head":"round"}]
    },
    {
      t: 'wall',
      path: [[-4.5,9],[-4.5,14],[4.5,14],[4.5,9]],
      h: 11,
      thick: 1.2,
      ragged: 0.08,
      step: 1.8,
      color: '98806c',
      holes: [{"edge":1,"w":2.8,"h":4.2,"head":"round"},{"edge":1,"w":1,"h":1.6,"sill":7,"head":"round"}]
    },
    { t: 'box', at: [0,null,14], size: [3.3,0.36,1.38], color: 'a0705c', deg: 0, near: 1 },
    { t: 'box', at: [0,null,14], size: [3.0999999999999996,0.23,1.3599999999999999], color: 'a0705c', deg: 0, near: 2 },
    { t: 'box', at: [0,8.549999999999999,14], size: [1.5,0.36,1.38], color: 'a0705c', deg: 0, near: 2 },
    { t: 'box', at: [0,6.82,14], size: [1.3,0.23,1.3599999999999999], color: 'a0705c', deg: 0, near: 2 },
    {
      t: 'wall',
      path: [[-5.5,17],[-28,17],[-28,-18],[28,-18],[28,17],[5.5,17]],
      h: [5,4.5,5,4,4.5,5],
      thick: 1.6,
      ragged: 0.25,
      step: 1.8,
      color: '8b867c'
    },
    {
      t: 'wall',
      path: [[-24.75,20.25],[-31.25,20.25],[-31.25,13.75],[-24.75,13.75]],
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
      path: [[31.25,20.25],[24.75,20.25],[24.75,13.75],[31.25,13.75]],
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
      path: [[31.25,-14.75],[24.75,-14.75],[24.75,-21.25],[31.25,-21.25]],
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
