// Rhuddlan Castle: Rhuddlan Castle: Edward I’s concentric castle above the River Clwyd, a diamond shaped inner ward with a pair of round gatehouse towers at two opposite corners and a single tower at each of the others, all roofless buff-brown stone.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'rhuddlan_castle',
  title: 'Rhuddlan Castle',
  anchor: [-3.4646107,53.2891731],
  heading: 133,
  description: 'Rhuddlan Castle: Edward I’s concentric castle above the River Clwyd, a diamond shaped inner ward with a pair of round gatehouse towers at two opposite corners and a single tower at each of the others, all roofless buff-brown stone.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -35.5,
    z: -38,
    step: 6,
    nx: 13,
    h: [2.2,2,1.8,1.5,1.2,1,0.6,0.3,-0.1,-0.5,-1,-1.5,-2,2.1,1.9,1.7,1.4,1.1,0.8,0.5,0.1,-0.3,-0.7,-1.1,-1.6,-2.1,2,1.8,1.6,1.3,1.1,0.8,0.4,0,-0.4,-0.8,-1.2,-1.7,-2.2,1.9,1.8,1.5,1.3,1,0.7,0.3,-0.1,-0.5,-0.9,-1.4,-1.9,-2.4,1.9,1.7,1.5,1.2,0.9,0.5,0.1,-0.3,-0.6,-1.1,-1.6,-2.1,-2.5,1.8,1.6,1.3,1.1,0.8,0.4,0.1,-0.3,-0.7,-1.2,-1.7,-2.2,-2.7,1.7,1.5,1.2,0.9,0.6,0.3,0,-0.4,-0.9,-1.4,-1.9,-2.4,-2.8,1.7,1.4,1.1,0.8,0.6,0.3,-0.1,-0.5,-1,-1.5,-2,-2.5,-2.9,1.6,1.4,1.1,0.8,0.5,0.2,-0.2,-0.7,-1.1,-1.7,-2.2,-2.7,-3.1,1.6,1.4,1.1,0.8,0.4,0.1,-0.4,-0.8,-1.3,-1.8,-2.3,-2.8,-3.3,1.6,1.4,1.1,0.7,0.4,0,-0.5,-1,-1.5,-2,-2.5,-3,-3.6,1.5,1.3,1,0.6,0.3,-0.2,-0.7,-1.2,-1.7,-2.2,-2.7,-3.3,-3.8,1.5,1.2,0.9,0.5,0.1,-0.3,-0.8,-1.4,-1.9,-2.4,-3,-3.5,-4,1.4,1.1,0.8,0.4,0,-0.4,-1,-1.6,-2.1,-2.7,-3.2,-3.7,-4.2]
  }
};

const design = {
  front: 0,
  tone: { wall: '948671', base: '877a68' },
  mat: { wall: 'stone_drywall' },
  masses: [{"of":{"rect":[0,0,1,1,0]},"h":0.5,"hidden":true}],
  parts: [
    {
      t: 'wall',
      path: [[28.14,-26.23],[26.17,-23.53],[23,-22.5],[19.83,-23.53],[17.86,-26.23],[17.86,-29.57],[19.83,-32.27],[23,-33.3],[26.17,-32.27],[28.14,-29.57]],
      h: 17,
      thick: 1.3,
      ragged: 0.05,
      step: 1.8,
      closed: true,
      color: '948671',
      holes: [
        { edge: 0, n: 1, bay: 2, sill: 3, w: 0.6, h: 1.2, head: 'flat' },
        { edge: 0, n: 1, bay: 2, sill: 8.5, w: 0.6, h: 1.2, head: 'round' },
        { edge: 2, n: 1, bay: 2, sill: 3, w: 0.6, h: 1.2, head: 'flat' },
        { edge: 2, n: 1, bay: 2, sill: 8.5, w: 0.6, h: 1.2, head: 'round' },
        { edge: 5, n: 1, bay: 2, sill: 3, w: 0.6, h: 1.2, head: 'flat' },
        { edge: 5, n: 1, bay: 2, sill: 8.5, w: 0.6, h: 1.2, head: 'round' },
        { edge: 7, n: 1, bay: 2, sill: 3, w: 0.6, h: 1.2, head: 'flat' },
        { edge: 7, n: 1, bay: 2, sill: 8.5, w: 0.6, h: 1.2, head: 'round' }
      ]
    },
    { t: 'turned', at: [23,-27.9], color: '34302a', layers: [[0,4],[13,4]], near: 1 },
    {
      t: 'wall',
      path: [[-19.68,27.99],[-21.79,30.89],[-25.2,32],[-28.61,30.89],[-30.72,27.99],[-30.72,24.41],[-28.61,21.51],[-25.2,20.4],[-21.79,21.51],[-19.68,24.41]],
      h: 13,
      thick: 1.3,
      ragged: 0.05,
      step: 1.8,
      closed: true,
      color: '948671',
      holes: [
        { edge: 0, n: 1, bay: 2, sill: 3, w: 0.6, h: 1.2, head: 'flat' },
        { edge: 0, n: 1, bay: 2, sill: 8.5, w: 0.6, h: 1.2, head: 'round' },
        { edge: 2, n: 1, bay: 2, sill: 3, w: 0.6, h: 1.2, head: 'flat' },
        { edge: 2, n: 1, bay: 2, sill: 8.5, w: 0.6, h: 1.2, head: 'round' },
        { edge: 5, n: 1, bay: 2, sill: 3, w: 0.6, h: 1.2, head: 'flat' },
        { edge: 5, n: 1, bay: 2, sill: 8.5, w: 0.6, h: 1.2, head: 'round' },
        { edge: 7, n: 1, bay: 2, sill: 3, w: 0.6, h: 1.2, head: 'flat' },
        { edge: 7, n: 1, bay: 2, sill: 8.5, w: 0.6, h: 1.2, head: 'round' }
      ]
    },
    { t: 'turned', at: [-25.2,26.2], color: '34302a', layers: [[0,4],[9,4]], near: 1 },
    {
      t: 'wall',
      path: [[30.55,20.41],[28.66,23.01],[25.6,24],[22.54,23.01],[20.65,20.41],[20.65,17.19],[22.54,14.59],[25.6,13.6],[28.66,14.59],[30.55,17.19]],
      h: 18.5,
      thick: 1.3,
      ragged: 0.05,
      step: 1.8,
      closed: true,
      color: '948671',
      holes: [
        { edge: 0, n: 1, bay: 2, sill: 3, w: 0.6, h: 1.2, head: 'flat' },
        { edge: 0, n: 1, bay: 2, sill: 8.5, w: 0.6, h: 1.2, head: 'round' },
        { edge: 2, n: 1, bay: 2, sill: 3, w: 0.6, h: 1.2, head: 'flat' },
        { edge: 2, n: 1, bay: 2, sill: 8.5, w: 0.6, h: 1.2, head: 'round' },
        { edge: 5, n: 1, bay: 2, sill: 3, w: 0.6, h: 1.2, head: 'flat' },
        { edge: 5, n: 1, bay: 2, sill: 8.5, w: 0.6, h: 1.2, head: 'round' },
        { edge: 7, n: 1, bay: 2, sill: 3, w: 0.6, h: 1.2, head: 'flat' },
        { edge: 7, n: 1, bay: 2, sill: 8.5, w: 0.6, h: 1.2, head: 'round' }
      ]
    },
    { t: 'turned', at: [25.6,18.8], color: '34302a', layers: [[0,4],[14.5,4]], near: 1 },
    {
      t: 'wall',
      path: [[20.95,29.21],[19.06,31.81],[16,32.8],[12.94,31.81],[11.05,29.21],[11.05,25.99],[12.94,23.39],[16,22.4],[19.06,23.39],[20.95,25.99]],
      h: 18.5,
      thick: 1.3,
      ragged: 0.05,
      step: 1.8,
      closed: true,
      color: '948671',
      holes: [
        { edge: 0, n: 1, bay: 2, sill: 3, w: 0.6, h: 1.2, head: 'flat' },
        { edge: 0, n: 1, bay: 2, sill: 8.5, w: 0.6, h: 1.2, head: 'round' },
        { edge: 2, n: 1, bay: 2, sill: 3, w: 0.6, h: 1.2, head: 'flat' },
        { edge: 2, n: 1, bay: 2, sill: 8.5, w: 0.6, h: 1.2, head: 'round' },
        { edge: 5, n: 1, bay: 2, sill: 3, w: 0.6, h: 1.2, head: 'flat' },
        { edge: 5, n: 1, bay: 2, sill: 8.5, w: 0.6, h: 1.2, head: 'round' },
        { edge: 7, n: 1, bay: 2, sill: 3, w: 0.6, h: 1.2, head: 'flat' },
        { edge: 7, n: 1, bay: 2, sill: 8.5, w: 0.6, h: 1.2, head: 'round' }
      ]
    },
    { t: 'turned', at: [16,27.6], color: '34302a', layers: [[0,4],[14.5,4]], near: 1 },
    {
      t: 'wall',
      path: [[-12.35,-20.99],[-14.24,-18.39],[-17.3,-17.4],[-20.36,-18.39],[-22.25,-20.99],[-22.25,-24.21],[-20.36,-26.81],[-17.3,-27.8],[-14.24,-26.81],[-12.35,-24.21]],
      h: [13,11,8,9,12,14,10,13,15,12,13],
      thick: 1.3,
      ragged: 0.05,
      step: 1.8,
      closed: true,
      color: '948671',
      holes: [
        { edge: 0, n: 1, bay: 2, sill: 3, w: 0.6, h: 1.2, head: 'flat' },
        { edge: 0, n: 1, bay: 2, sill: 8.5, w: 0.6, h: 1.2, head: 'round' },
        { edge: 2, n: 1, bay: 2, sill: 3, w: 0.6, h: 1.2, head: 'flat' },
        { edge: 2, n: 1, bay: 2, sill: 8.5, w: 0.6, h: 1.2, head: 'round' },
        { edge: 5, n: 1, bay: 2, sill: 3, w: 0.6, h: 1.2, head: 'flat' },
        { edge: 5, n: 1, bay: 2, sill: 8.5, w: 0.6, h: 1.2, head: 'round' },
        { edge: 7, n: 1, bay: 2, sill: 3, w: 0.6, h: 1.2, head: 'flat' },
        { edge: 7, n: 1, bay: 2, sill: 8.5, w: 0.6, h: 1.2, head: 'round' }
      ]
    },
    { t: 'turned', at: [-17.3,-22.6], color: '34302a', layers: [[0,4],[6,4]], near: 1 },
    {
      t: 'wall',
      path: [[-20.85,-11.59],[-22.74,-8.99],[-25.8,-8],[-28.86,-8.99],[-30.75,-11.59],[-30.75,-14.81],[-28.86,-17.41],[-25.8,-18.4],[-22.74,-17.41],[-20.85,-14.81]],
      h: [9,12,7,6,9,11,8,10,12,9,9],
      thick: 1.3,
      ragged: 0.05,
      step: 1.8,
      closed: true,
      color: '948671',
      holes: [
        { edge: 0, n: 1, bay: 2, sill: 3, w: 0.6, h: 1.2, head: 'flat' },
        { edge: 0, n: 1, bay: 2, sill: 8.5, w: 0.6, h: 1.2, head: 'round' },
        { edge: 2, n: 1, bay: 2, sill: 3, w: 0.6, h: 1.2, head: 'flat' },
        { edge: 2, n: 1, bay: 2, sill: 8.5, w: 0.6, h: 1.2, head: 'round' },
        { edge: 5, n: 1, bay: 2, sill: 3, w: 0.6, h: 1.2, head: 'flat' },
        { edge: 5, n: 1, bay: 2, sill: 8.5, w: 0.6, h: 1.2, head: 'round' },
        { edge: 7, n: 1, bay: 2, sill: 3, w: 0.6, h: 1.2, head: 'flat' },
        { edge: 7, n: 1, bay: 2, sill: 8.5, w: 0.6, h: 1.2, head: 'round' }
      ]
    },
    { t: 'turned', at: [-25.8,-13.2], color: '34302a', layers: [[0,4],[6,4]], near: 1 },
    {
      t: 'wall',
      path: [[-14,-23.6],[18.6,-28]],
      h: 9.5,
      thick: 2.6,
      ragged: 0.12,
      step: 2.4,
      color: '877a68',
      holes: [{"edge":0,"n":4,"bay":7.5,"w":1.4,"h":2.2,"sill":0.8,"head":"round"}]
    },
    {
      t: 'wall',
      path: [[23.4,-23],[23.6,15]],
      h: 10,
      thick: 2.6,
      ragged: 0.12,
      step: 2.4,
      color: '877a68',
      holes: [{"edge":0,"n":4,"bay":7.5,"w":1.4,"h":2.2,"sill":0.8,"head":"round"}]
    },
    {
      t: 'wall',
      path: [[12,26.8],[-20,27.6]],
      h: 9,
      thick: 2.6,
      ragged: 0.12,
      step: 2.4,
      color: '877a68',
      holes: [{"edge":0,"n":4,"bay":7.5,"w":1.4,"h":2.2,"sill":0.8,"head":"round"}]
    },
    {
      t: 'wall',
      path: [[-26,21],[-26.4,-9]],
      h: 9.5,
      thick: 2.6,
      ragged: 0.12,
      step: 2.4,
      color: '877a68',
      holes: [{"edge":0,"n":4,"bay":7.5,"w":1.4,"h":2.2,"sill":0.8,"head":"round"}]
    },
    {
      t: 'wall',
      path: [[23.4,22.8],[19.8,26.2]],
      h: 13,
      thick: 2,
      ragged: 0.06,
      step: 1.6,
      color: '877a68',
      holes: [{"edge":0,"w":2.6,"h":4,"sill":0,"head":"pointed"}]
    },
    {
      t: 'wall',
      path: [[-20.4,-20.6],[-23.4,-16]],
      h: [10,7],
      thick: 2,
      ragged: 0.25,
      step: 1.6,
      color: '877a68',
      holes: [{"edge":0,"w":2.6,"h":4,"sill":0,"head":"pointed"}]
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
