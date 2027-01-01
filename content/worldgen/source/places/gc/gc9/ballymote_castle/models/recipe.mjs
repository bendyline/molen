// Ballymote Castle: Ballymote Castle: a roofless square curtain of dark limestone rubble with round towers at the corners, half towers at the middle of the sides and a tall broken gatehouse with two towers on the north side.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'ballymote_castle',
  title: 'Ballymote Castle',
  anchor: [-8.51966077,54.08746342],
  heading: 14.03624347,
  description: 'Ballymote Castle: a roofless square curtain of dark limestone rubble with round towers at the corners, half towers at the middle of the sides and a tall broken gatehouse with two towers on the north side.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -33.6,
    z: -32.8,
    step: 6,
    nx: 13,
    h: [1.3,1.1,1,0.9,0.8,0.6,0.5,0.4,0.3,0.2,0,-0.1,-0.2,1.3,1.1,0.9,0.8,0.6,0.5,0.4,0.3,0.1,0,-0.1,-0.2,-0.3,1.2,1.1,0.9,0.7,0.5,0.4,0.2,0.1,0,-0.1,-0.2,-0.3,-0.5,1.2,1,0.8,0.6,0.5,0.3,0.1,0,-0.1,-0.2,-0.3,-0.4,-0.6,1.2,0.9,0.7,0.5,0.4,0.2,0.1,-0.1,-0.2,-0.2,-0.4,-0.5,-0.7,1.1,0.9,0.7,0.4,0.3,0.1,0,-0.1,-0.2,-0.3,-0.5,-0.6,-0.8,1.1,0.9,0.6,0.4,0.2,0,-0.1,-0.2,-0.3,-0.4,-0.5,-0.7,-0.8,1.1,0.9,0.6,0.4,0.2,0,-0.1,-0.2,-0.3,-0.4,-0.6,-0.7,-0.8,1.1,0.9,0.6,0.4,0.2,0,-0.1,-0.3,-0.4,-0.5,-0.6,-0.7,-0.8,1.1,0.8,0.6,0.4,0.2,0.1,-0.1,-0.3,-0.4,-0.5,-0.6,-0.7,-0.8,1.1,0.8,0.6,0.4,0.2,0,-0.2,-0.3,-0.4,-0.5,-0.7,-0.8,-0.8,1.1,0.9,0.7,0.4,0.2,0,-0.2,-0.3,-0.4,-0.5,-0.7,-0.7,-0.8,1.2,0.9,0.7,0.4,0.2,0,-0.1,-0.3,-0.4,-0.6,-0.6,-0.7,-0.9]
  }
};

const design = {
  front: 0,
  tone: { wall: '6f6d63', base: '65635a' },
  mat: { wall: 'stone_drywall' },
  masses: [{"of":{"rect":[0,0,1,1,0]},"h":0.5,"hidden":true}],
  parts: [
    {
      t: 'wall',
      path: [[-17.65,-14.99],[-19.54,-12.39],[-22.6,-11.4],[-25.66,-12.39],[-27.55,-14.99],[-27.55,-18.21],[-25.66,-20.81],[-22.6,-21.8],[-19.54,-20.81],[-17.65,-18.21]],
      h: 10,
      thick: 1.4,
      ragged: 0.1,
      step: 1.5,
      closed: true,
      color: '6f6d63',
      holes: [{"edge":2,"n":1,"bay":2,"sill":4.5,"w":0.8,"h":1.1,"head":"flat"}]
    },
    {
      t: 'wall',
      path: [[24.97,-14.38],[23.3,-12.08],[20.6,-11.2],[17.9,-12.08],[16.23,-14.38],[16.23,-17.22],[17.9,-19.52],[20.6,-20.4],[23.3,-19.52],[24.97,-17.22]],
      h: 8,
      thick: 1.4,
      ragged: 0.1,
      step: 1.5,
      closed: true,
      color: '6f6d63',
      holes: []
    },
    {
      t: 'wall',
      path: [[-14.05,24.31],[-15.94,26.91],[-19,27.9],[-22.06,26.91],[-23.95,24.31],[-23.95,21.09],[-22.06,18.49],[-19,17.5],[-15.94,18.49],[-14.05,21.09]],
      h: 9,
      thick: 1.4,
      ragged: 0.1,
      step: 1.5,
      closed: true,
      color: '6f6d63',
      holes: []
    },
    {
      t: 'wall',
      path: [[27.54,25.07],[25.57,27.77],[22.4,28.8],[19.23,27.77],[17.26,25.07],[17.26,21.73],[19.23,19.03],[22.4,18],[25.57,19.03],[27.54,21.73]],
      h: 10.5,
      thick: 1.4,
      ragged: 0.1,
      step: 1.5,
      closed: true,
      color: '6f6d63',
      holes: [{"edge":1,"n":1,"bay":2,"sill":5,"w":0.8,"h":1.1,"head":"flat"}]
    },
    {
      t: 'wall',
      path: [[-22.37,4.25],[-23.6,5.95],[-25.6,6.6],[-27.6,5.95],[-28.83,4.25],[-28.83,2.15],[-27.6,0.45],[-25.6,-0.2],[-23.6,0.45],[-22.37,2.15]],
      h: 7,
      thick: 1.4,
      ragged: 0.1,
      step: 1.5,
      closed: true,
      color: '6f6d63',
      holes: []
    },
    {
      t: 'wall',
      path: [[29.04,3.79],[27.88,5.39],[26,6],[24.12,5.39],[22.96,3.79],[22.96,1.81],[24.12,0.21],[26,-0.4],[27.88,0.21],[29.04,1.81]],
      h: 7,
      thick: 1.4,
      ragged: 0.1,
      step: 1.5,
      closed: true,
      color: '6f6d63',
      holes: []
    },
    { t: 'wall', path: [[-18.6,-15.8],[-13.6,-17]], h: [8,9], thick: 2.2, ragged: 0.2, step: 1.6, color: '65635a' },
    { t: 'wall', path: [[7.4,-16.8],[17,-16.6]], h: [9,7], thick: 2.2, ragged: 0.2, step: 1.6, color: '65635a' },
    { t: 'wall', path: [[-24.4,-12],[-24.2,0.6]], h: [8,7], thick: 2.2, ragged: 0.25, step: 1.6, color: '65635a' },
    { t: 'wall', path: [[-23.6,6],[-21.2,19]], h: [7,8], thick: 2.2, ragged: 0.25, step: 1.6, color: '65635a' },
    { t: 'wall', path: [[21.8,-12],[23.4,0.2]], h: [7,6], thick: 2.2, ragged: 0.3, step: 1.6, color: '65635a' },
    { t: 'wall', path: [[24.6,6],[25,19]], h: [6.5,8.5], thick: 2.2, ragged: 0.25, step: 1.6, color: '65635a' },
    {
      t: 'wall',
      path: [[-14.4,24.8],[-2,24.2],[8,24.6],[18,24]],
      h: [8,8.6,7.4,9],
      thick: 2.2,
      ragged: 0.18,
      step: 1.6,
      color: '65635a'
    },
    {
      t: 'wall',
      path: [[-4.86,-20.13],[-6.83,-17.43],[-10,-16.4],[-13.17,-17.43],[-15.14,-20.13],[-15.14,-23.47],[-13.17,-26.17],[-10,-27.2],[-6.83,-26.17],[-4.86,-23.47]],
      h: [9,8,8.5,10,9,10,12,11,9,9,9],
      thick: 1.4,
      ragged: 0.1,
      step: 1.5,
      closed: true,
      color: '6f6d63',
      holes: [
        { edge: 6, n: 1, bay: 2, sill: 3, w: 0.7, h: 1.3, head: 'flat' },
        { edge: 6, n: 1, bay: 2, sill: 6.5, w: 0.7, h: 1.2, head: 'flat' },
        { edge: 7, n: 1, bay: 2, sill: 3, w: 0.7, h: 1.3, head: 'flat' },
        { edge: 7, n: 1, bay: 2, sill: 6.5, w: 0.7, h: 1.2, head: 'flat' },
        { edge: 8, n: 1, bay: 2, sill: 3, w: 0.7, h: 1.3, head: 'flat' },
        { edge: 8, n: 1, bay: 2, sill: 6.5, w: 0.7, h: 1.2, head: 'flat' }
      ]
    },
    {
      t: 'wall',
      path: [[8.14,-20.93],[6.17,-18.23],[3,-17.2],[-0.17,-18.23],[-2.14,-20.93],[-2.14,-24.27],[-0.17,-26.97],[3,-28],[6.17,-26.97],[8.14,-24.27]],
      h: [11,9,8,10,12,11,13,14,12,11,11],
      thick: 1.4,
      ragged: 0.1,
      step: 1.5,
      closed: true,
      color: '6f6d63',
      holes: [
        { edge: 6, n: 1, bay: 2, sill: 3, w: 0.7, h: 1.3, head: 'flat' },
        { edge: 6, n: 1, bay: 2, sill: 6.5, w: 0.7, h: 1.2, head: 'flat' },
        { edge: 7, n: 1, bay: 2, sill: 3, w: 0.7, h: 1.3, head: 'flat' },
        { edge: 7, n: 1, bay: 2, sill: 6.5, w: 0.7, h: 1.2, head: 'flat' },
        { edge: 8, n: 1, bay: 2, sill: 3, w: 0.7, h: 1.3, head: 'flat' },
        { edge: 8, n: 1, bay: 2, sill: 6.5, w: 0.7, h: 1.2, head: 'flat' }
      ]
    },
    {
      t: 'wall',
      path: [[-5.2,-26],[-1.6,-26.2]],
      h: 9,
      thick: 1.6,
      ragged: 0.08,
      step: 1.6,
      near: 1,
      color: '65635a',
      holes: [{"edge":0,"w":2.4,"h":3.6,"sill":0,"head":"pointed"}]
    },
    {
      t: 'wall',
      path: [[-13.6,-16.8],[-5,-17],[-1.5,-17.2],[7,-17.4]],
      h: [10,13.5,13,14.5],
      thick: 1.3,
      ragged: 0.12,
      step: 3,
      color: '65635a',
      holes: [
        { edge: 0, n: 3, bay: 2.6, w: 0.9, h: 1.4, sill: 6 },
        { edge: 0, w: 2.2, h: 2.8, sill: 0, head: 'round' },
        { edge: 1, w: 2.4, h: 3.6, sill: 0, head: 'pointed' },
        { edge: 1, w: 0.9, h: 1.3, sill: 6 },
        { edge: 1, w: 0.9, h: 1.3, sill: 9.5 },
        { edge: 2, n: 3, bay: 2.6, w: 0.9, h: 1.4, sill: 6 },
        { edge: 2, n: 2, bay: 3.4, w: 0.8, h: 1.2, sill: 10 },
        { edge: 2, w: 2, h: 2.8, sill: 0, head: 'round' }
      ]
    },
    {
      t: 'wall',
      path: [[8.3,-18.4],[7.8,-17.2],[6.6,-16.7],[5.4,-17.2],[4.9,-18.4],[5.4,-19.6],[6.6,-20.1],[7.8,-19.6]],
      h: [17,16,14,15,17,16,17,17,17],
      thick: 0.7,
      ragged: 0.08,
      step: 0.8,
      closed: true,
      color: '6f6d63'
    },
    { t: 'turned', at: [-10,-21.8], color: '2c2b27', layers: [[0,3.4],[6.8,3.4]], near: 1 },
    { t: 'turned', at: [3,-22.6], color: '2c2b27', layers: [[0,3.4],[6.8,3.4]], near: 1 }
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
