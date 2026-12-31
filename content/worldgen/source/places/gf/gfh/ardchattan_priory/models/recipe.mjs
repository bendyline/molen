// Ardchattan Priory: The roofless remains of the church of Ardchattan Priory: rough grey and brown stone walls with a high east end, round-arched openings, lower broken side walls and grave slabs on the grass floor.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'ardchattan_priory',
  title: 'Ardchattan Priory',
  anchor: [-5.29537574,56.46275627],
  heading: 94,
  description: 'The roofless remains of the church of Ardchattan Priory: rough grey and brown stone walls with a high east end, round-arched openings, lower broken side walls and grave slabs on the grass floor.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -17,
    z: -26.6,
    step: 6,
    nx: 7,
    h: [1.2,1.1,1.1,1,0.9,0.7,0.6,1.1,1,1,0.9,0.8,0.6,0.4,0.9,0.8,0.7,0.6,0.5,0.3,0.2,0.7,0.6,0.5,0.4,0.3,0.1,-0.1,0.4,0.3,0.2,0.1,-0.1,-0.2,-0.3,0.2,0.1,0,-0.2,-0.4,-0.5,-0.6,-0.1,-0.2,-0.3,-0.5,-0.6,-0.8,-1,-0.3,-0.4,-0.6,-0.8,-0.9,-1.1,-1.2]
  }
};

const design = {
  front: 0,
  tone: { wall: '807a6c', base: '6d675b' },
  mat: { wall: 'stone_drywall' },
  masses: [],
  parts: [
    {
      t: 'wall',
      path: [[0.5,-22],[10.5,-22]],
      y: 0,
      h: [8,7.5],
      thick: 1.3,
      ragged: 0.12,
      step: 1.1,
      color: '807a6c',
      holes: [{"n":1,"bay":4,"w":1,"h":1.6,"sill":1.6,"head":"round"}]
    },
    { t: 'wall', path: [[10.5,-22],[10.5,-13]], y: 0, h: [8,4], thick: 1.1, ragged: 0.3, step: 1.1, color: '807a6c' },
    {
      t: 'wall',
      path: [[10.5,-13],[10.5,8]],
      y: 0,
      h: [3.4,2.4],
      thick: 1.1,
      ragged: 0.4,
      step: 1.1,
      color: '807a6c',
      holes: [{"n":2,"bay":7,"w":2,"h":2.6,"sill":0.6,"head":"round"}]
    },
    { t: 'wall', path: [[0.5,-22],[0.5,-17]], y: 0, h: [7,3], thick: 1.1, ragged: 0.3, step: 1.1, color: '807a6c' },
    {
      t: 'wall',
      path: [[0.5,-8],[0.5,1]],
      y: 0,
      h: [5.2,4.6],
      thick: 1.1,
      ragged: 0.14,
      step: 1.1,
      color: '807a6c',
      holes: [{"n":1,"bay":4,"w":2.4,"h":3.6,"sill":0,"head":"round"}]
    },
    { t: 'wall', path: [[0.5,1],[0.5,8]], y: 0, h: [3,2], thick: 1.1, ragged: 0.45, step: 1.1, color: '807a6c' },
    {
      t: 'window',
      at: [9.9,-6.8],
      y: 0.4,
      w: 1,
      h: 1.5,
      head: 'pointed',
      lights: [1,1],
      glass: '2f2b26',
      frame: 'a8a292',
      deg: 90,
      bars: false
    },
    {
      t: 'window',
      at: [9.9,-5.5],
      y: 0.4,
      w: 1.2,
      h: 1.9,
      head: 'pointed',
      lights: [1,1],
      glass: '2f2b26',
      frame: 'a8a292',
      deg: 90,
      bars: false
    },
    {
      t: 'window',
      at: [9.9,-4.2],
      y: 0.4,
      w: 1,
      h: 1.5,
      head: 'pointed',
      lights: [1,1],
      glass: '2f2b26',
      frame: 'a8a292',
      deg: 90,
      bars: false
    },
    { t: 'wall', path: [[10.5,8],[7,8]], y: 0, h: [2.6,1.8], thick: 1.1, ragged: 0.3, step: 1.1, color: '807a6c' },
    { t: 'wall', path: [[4,8],[0.5,8]], y: 0, h: [2.4,3], thick: 1.1, ragged: 0.3, step: 1.1, color: '807a6c' },
    {
      t: 'wall',
      path: [[-11.9,-9.6],[-11.4,-11.8],[-12.4,-12.2],[-10.8,-18.1],[-4,-16.3]],
      y: 0,
      h: [3.8,4.5,4.8,6.2,5.5],
      thick: 1.1,
      ragged: 0.2,
      step: 1.1,
      color: '807a6c'
    },
    { t: 'wall', path: [[-4,-16.3],[0.5,-15.2]], y: 0, h: [5,3], thick: 1.1, ragged: 0.3, step: 1.1, color: '807a6c' },
    {
      t: 'wall',
      path: [[-11.9,-9.6],[-4.3,-7.7],[-3.5,-10.5],[0.5,-9.4]],
      y: 0,
      h: [3.4,3,2.6,4],
      thick: 1.1,
      ragged: 0.3,
      step: 1.1,
      color: '807a6c',
      holes: [{"edge":0,"n":1,"bay":4,"w":2.2,"h":2.7,"sill":0,"head":"round"}]
    },
    { t: 'box', at: [3,0,-18], size: [0.9,0.18,2], color: '6d675b', near: 1 },
    { t: 'box', at: [5.4,0,-18.4], size: [0.9,0.18,2], color: '6d675b', near: 1 },
    { t: 'box', at: [8,0,-17.6], size: [0.9,0.18,2], color: '6d675b', near: 1 },
    { t: 'box', at: [3.6,0,-12], size: [0.9,0.18,2], color: '6d675b', near: 1 },
    { t: 'box', at: [6.8,0,-11.4], size: [0.9,0.18,2], color: '6d675b', near: 1 },
    { t: 'box', at: [8.4,0,-5], size: [0.9,0.18,2], color: '6d675b', near: 1 },
    { t: 'box', at: [3.2,0,-3], size: [0.9,0.18,2], color: '6d675b', near: 1 },
    { t: 'box', at: [4.6,0,-15], size: [0.7,1,0.18], color: '6d675b', near: 1 },
    { t: 'box', at: [7.4,0,-14.4], size: [0.7,1,0.18], color: '6d675b', near: 1 },
    { t: 'box', at: [4,0,2], size: [0.7,1,0.18], color: '6d675b', near: 1 }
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
