// Devipuram: Temple built as a walk-in Sri Yantra: a square base about 33 m wide with a gate on each side, and star-shaped storeys of fourteen, ten and eight points that step up to a small gilded top about 16 m above the ground.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'devipuram',
  title: 'Devipuram',
  anchor: [83.08295556,17.76536667],
  heading: 0,
  description: 'Temple built as a walk-in Sri Yantra: a square base about 33 m wide with a gate on each side, and star-shaped storeys of fourteen, ten and eight points that step up to a small gilded top about 16 m above the ground.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: {
    wall: 'ecdcc2',
    wall2: 'd99a86',
    roof: 'c9b79c',
    trim: 'b9553c',
    base: 'a9998a',
    glass: '4a3a36',
    door: '6b3328',
    gold: 'd1a03c'
  },
  mat: { wall: 'stucco', wall2: 'stucco', roof: 'concrete_plain', trim: 'plaster_lime', base: 'stone_granite' },
  masses: [
    {
      of: {
        ring: [[-16.2,16.2],[-4,16.2],[-4,18],[4,18],[4,16.2],[16.2,16.2],[16.2,4],[18,4],[18,-4],[16.2,-4],[16.2,-16.2],[4,-16.2],[4,-18],[-4,-18],[-4,-16.2],[-16.2,-16.2],[-16.2,-4],[-18,-4],[-18,4],[-16.2,4]]
      },
      h: 4.4,
      floors: 1,
      face: { style: 'arched', bay: 3.4, w: 1.4, h: 0.54, lights: [2,3] },
      base: { h: 0.7 },
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'flat', parapet: 0.7 }
    },
    {
      of: {
        ring: [[0,14.6],[-2.536,12.75],[-5.587,13.489],[-7.222,10.809],[-10.324,10.324],[-10.809,7.222],[-13.489,5.587],[-12.75,2.536],[-14.6,0],[-12.75,-2.536],[-13.489,-5.587],[-10.809,-7.222],[-10.324,-10.324],[-7.222,-10.809],[-5.587,-13.489],[-2.536,-12.75],[0,-14.6],[2.536,-12.75],[5.587,-13.489],[7.222,-10.809],[10.324,-10.324],[10.809,-7.222],[13.489,-5.587],[12.75,-2.536],[14.6,0],[12.75,2.536],[13.489,5.587],[10.809,7.222],[10.324,10.324],[7.222,10.809],[5.587,13.489],[2.536,12.75]]
      },
      y: 4.4,
      h: 1,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'flat' }
    },
    {
      of: {
        ring: [[0,12.6],[-2.181,9.554],[-5.467,11.352],[-6.11,7.662],[-9.851,7.856],[-8.829,4.252],[-12.284,2.804],[-9.8,0],[-12.284,-2.804],[-8.829,-4.252],[-9.851,-7.856],[-6.11,-7.662],[-5.467,-11.352],[-2.181,-9.554],[0,-12.6],[2.181,-9.554],[5.467,-11.352],[6.11,-7.662],[9.851,-7.856],[8.829,-4.252],[12.284,-2.804],[9.8,0],[12.284,2.804],[8.829,4.252],[9.851,7.856],[6.11,7.662],[5.467,11.352],[2.181,9.554]]
      },
      y: 5.4,
      h: 3.9,
      floors: 1,
      face: { bay: 99, n: 1, w: 0.9, h: 0.5, head: 'round', lights: [1,2], surround: 'none' },
      cornice: 'simple',
      corniceColor: 'b9553c',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: {
        ring: [[0,8.8],[-1.978,6.087],[-5.173,7.119],[-5.178,3.762],[-8.369,2.719],[-6.4,0],[-8.369,-2.719],[-5.178,-3.762],[-5.173,-7.119],[-1.978,-6.087],[0,-8.8],[1.978,-6.087],[5.173,-7.119],[5.178,-3.762],[8.369,-2.719],[6.4,0],[8.369,2.719],[5.178,3.762],[5.173,7.119],[1.978,6.087]]
      },
      y: 9.3,
      h: 3.2,
      floors: 1,
      slot: 'wall2',
      face: { bay: 99, n: 1, w: 0.8, h: 0.5, head: 'round', lights: [1,2], surround: 'none' },
      cornice: 'simple',
      corniceColor: 'b9553c',
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: {
        ring: [[0,5.4],[-1.454,3.511],[-3.818,3.818],[-3.511,1.454],[-5.4,0],[-3.511,-1.454],[-3.818,-3.818],[-1.454,-3.511],[0,-5.4],[1.454,-3.511],[3.818,-3.818],[3.511,-1.454],[5.4,0],[3.511,1.454],[3.818,3.818],[1.454,3.511]]
      },
      y: 12.5,
      h: 1.9,
      floors: 1,
      face: 'blank',
      cornice: 'simple',
      corniceColor: 'b9553c',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    {
      t: 'dome',
      at: [0,0],
      y: 14.4,
      r: 1.9,
      n: 8,
      drum: 0.5,
      wins: 0,
      rise: 1.5,
      shape: 'bell',
      dome: 'd1a03c',
      finial: 'spire',
      finialH: 0.9
    },
    { t: 'door', mass: 0, edge: 2, w: 2.4, h: 3, y: 0.5, steps: 3, head: 'round', surround: 'arch' },
    { t: 'door', mass: 0, edge: 7, w: 2.4, h: 3, y: 0.5, steps: 3, head: 'round', surround: 'arch' },
    { t: 'door', mass: 0, edge: 12, w: 2.4, h: 3, y: 0.5, steps: 3, head: 'round', surround: 'arch' },
    { t: 'door', mass: 0, edge: 17, w: 2.4, h: 3, y: 0.5, steps: 3, head: 'round', surround: 'arch' },
    {
      t: 'front',
      mass: 0,
      edge: 2,
      w: 7.6,
      h: 2.2,
      shape: 'ogee',
      thick: 0.5,
      finial: 'ball',
      finialH: 0.6,
      trim: 'b9553c'
    },
    {
      t: 'front',
      mass: 0,
      edge: 7,
      w: 7.6,
      h: 2.2,
      shape: 'ogee',
      thick: 0.5,
      finial: 'ball',
      finialH: 0.6,
      trim: 'b9553c'
    },
    {
      t: 'front',
      mass: 0,
      edge: 12,
      w: 7.6,
      h: 2.2,
      shape: 'ogee',
      thick: 0.5,
      finial: 'ball',
      finialH: 0.6,
      trim: 'b9553c'
    },
    {
      t: 'front',
      mass: 0,
      edge: 17,
      w: 7.6,
      h: 2.2,
      shape: 'ogee',
      thick: 0.5,
      finial: 'ball',
      finialH: 0.6,
      trim: 'b9553c'
    },
    { t: 'statue', near: 2, at: [0,13.5], y: 5.4, h: 1.7, pedestal: [0.7,0.5], color: 'd98f7c' },
    { t: 'statue', near: 2, at: [-5.857,12.163], y: 5.4, h: 1.7, pedestal: [0.7,0.5], color: 'd98f7c' },
    { t: 'statue', near: 2, at: [-10.555,8.417], y: 5.4, h: 1.7, pedestal: [0.7,0.5], color: 'd98f7c' },
    { t: 'statue', near: 2, at: [-13.162,3.004], y: 5.4, h: 1.7, pedestal: [0.7,0.5], color: 'd98f7c' },
    { t: 'statue', near: 2, at: [-13.162,-3.004], y: 5.4, h: 1.7, pedestal: [0.7,0.5], color: 'd98f7c' },
    { t: 'statue', near: 2, at: [-10.555,-8.417], y: 5.4, h: 1.7, pedestal: [0.7,0.5], color: 'd98f7c' },
    { t: 'statue', near: 2, at: [-5.857,-12.163], y: 5.4, h: 1.7, pedestal: [0.7,0.5], color: 'd98f7c' },
    { t: 'statue', near: 2, at: [0,-13.5], y: 5.4, h: 1.7, pedestal: [0.7,0.5], color: 'd98f7c' },
    { t: 'statue', near: 2, at: [5.857,-12.163], y: 5.4, h: 1.7, pedestal: [0.7,0.5], color: 'd98f7c' },
    { t: 'statue', near: 2, at: [10.555,-8.417], y: 5.4, h: 1.7, pedestal: [0.7,0.5], color: 'd98f7c' },
    { t: 'statue', near: 2, at: [13.162,-3.004], y: 5.4, h: 1.7, pedestal: [0.7,0.5], color: 'd98f7c' },
    { t: 'statue', near: 2, at: [13.162,3.004], y: 5.4, h: 1.7, pedestal: [0.7,0.5], color: 'd98f7c' },
    { t: 'statue', near: 2, at: [10.555,8.417], y: 5.4, h: 1.7, pedestal: [0.7,0.5], color: 'd98f7c' },
    { t: 'statue', near: 2, at: [5.857,12.163], y: 5.4, h: 1.7, pedestal: [0.7,0.5], color: 'd98f7c' },
    { t: 'statue', near: 2, at: [0,9.6], y: 9.3, h: 1.5, pedestal: [0.6,0.4], color: 'c97f6c' },
    { t: 'statue', near: 2, at: [-5.643,7.767], y: 9.3, h: 1.5, pedestal: [0.6,0.4], color: 'c97f6c' },
    { t: 'statue', near: 2, at: [-9.13,2.967], y: 9.3, h: 1.5, pedestal: [0.6,0.4], color: 'c97f6c' },
    { t: 'statue', near: 2, at: [-9.13,-2.967], y: 9.3, h: 1.5, pedestal: [0.6,0.4], color: 'c97f6c' },
    { t: 'statue', near: 2, at: [-5.643,-7.767], y: 9.3, h: 1.5, pedestal: [0.6,0.4], color: 'c97f6c' },
    { t: 'statue', near: 2, at: [0,-9.6], y: 9.3, h: 1.5, pedestal: [0.6,0.4], color: 'c97f6c' },
    { t: 'statue', near: 2, at: [5.643,-7.767], y: 9.3, h: 1.5, pedestal: [0.6,0.4], color: 'c97f6c' },
    { t: 'statue', near: 2, at: [9.13,-2.967], y: 9.3, h: 1.5, pedestal: [0.6,0.4], color: 'c97f6c' },
    { t: 'statue', near: 2, at: [9.13,2.967], y: 9.3, h: 1.5, pedestal: [0.6,0.4], color: 'c97f6c' },
    { t: 'statue', near: 2, at: [5.643,7.767], y: 9.3, h: 1.5, pedestal: [0.6,0.4], color: 'c97f6c' }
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
