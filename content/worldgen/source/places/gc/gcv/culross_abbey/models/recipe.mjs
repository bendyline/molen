// Culross Abbey: Culross Abbey in Fife: the surviving monks’ choir, still the parish church, with its square battlemented tower, gabled transepts with a round window and grey slate roofs, and the low ruined walls of the abbey in front.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'culross_abbey',
  title: 'Culross Abbey',
  anchor: [-3.6253138,56.05834674],
  heading: 45,
  description: 'Culross Abbey in Fife: the surviving monks’ choir, still the parish church, with its square battlemented tower, gabled transepts with a round window and grey slate roofs, and the low ruined walls of the abbey in front.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -19.2,
    z: -22.8,
    step: 6,
    nx: 8,
    h: [2.7,2.2,1.6,1.1,0.7,0.2,-0.2,-0.6,2.5,2,1.4,0.8,0.3,-0.1,-0.5,-0.9,2.4,1.8,1.2,0.6,0,-0.4,-0.8,-1.2,2.2,1.6,0.9,0.3,-0.2,-0.7,-1.1,-1.5,2,1.4,0.7,0.1,-0.5,-1,-1.4,-1.9,1.8,1.1,0.5,-0.2,-0.8,-1.3,-1.8,-2.3,1.5,0.8,0.2,-0.4,-1,-1.6,-2.2,-2.7,1,0.4,-0.2,-0.8,-1.4,-2,-2.5,-3.1,0.6,0,-0.6,-1.2,-1.9,-2.4,-3,-3.5,0.1,-0.5,-1.1,-1.7,-2.3,-2.9,-3.4,-4,-0.4,-1,-1.6,-2.2,-2.8,-3.4,-3.9,-4.5,-0.9,-1.6,-2.1,-2.7,-3.3,-3.9,-4.5,-5.1,-1.4,-2.1,-2.7,-3.2,-3.8,-4.4,-5,-5.6]
  }
};

const design = {
  tone: { wall: 'a09684', trim: 'bcb29c', roof: '5a5e62', base: '7e7564', glass: '2a2e32', door: '5a3420' },
  mat: { wall: 'stone_sandstone', roof: 'slate', trim: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [4.6,-3.89,27,11,-45] },
      h: 8.4,
      floors: 1,
      face: { style: 'lancet', bay: 4, w: 1.3, h: 0.55, sillAt: 0.25, surround: 'hood', frame: 'c4baa4' },
      base: { h: 0.6 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 44, dir: -45, over: 0.25, gableColor: 'a09684', verge: 'coped' },
      y: 0
    },
    {
      of: { rect: [6.01,3.89,11.5,15,-45] },
      h: 8.4,
      floors: 1,
      face: { style: 'lancet', bay: 4, w: 1.3, h: 0.55, sillAt: 0.25, surround: 'hood', frame: 'c4baa4' },
      base: { h: 0.6 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 44, dir: 45, over: 0.25, gableColor: 'a09684', verge: 'coped' },
      y: 0.02
    },
    {
      of: { rect: [-2.4,-10.32,8.6,15,-45] },
      h: 7,
      floors: 1,
      face: { style: 'lancet', bay: 4, w: 1.3, h: 0.55, sillAt: 0.25, surround: 'hood', frame: 'c4baa4' },
      base: { h: 0.6 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 44, dir: 45, over: 0.25, gableColor: 'a09684', verge: 'coped' },
      y: 0.02
    },
    {
      of: { rect: [-5.3,9.55,9.4,9.4,-45] },
      h: 21,
      floors: [8,7,6],
      face: { style: 'arched', bay: 2.6, w: 1.1, h: 0.45, rows: { "0": 'blank', "1": { n: 1, w: 0.7 } } },
      base: { h: 0.6 },
      courses: [2],
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1, crenel: { w: 0.8, gap: 0.8, h: 0.8 } },
      y: 0.02
    },
    {
      of: { rect: [-9.76,14,3.6,8,-45] },
      h: 7,
      floors: 1,
      face: 'blank',
      base: { h: 0.6 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 44, dir: -45, over: 0.25, gableColor: 'a09684', verge: 'coped' },
      y: 0.02
    }
  ],
  parts: [
    { t: 'turned', at: [-11.67,9.55], n: 4, slot: 'trim', layers: [[21,0.55],[23,0.55],[24.2,0.05]] },
    { t: 'turned', at: [-5.3,3.18], n: 4, slot: 'trim', layers: [[21,0.55],[23,0.55],[24.2,0.05]] },
    { t: 'turned', at: [-5.3,15.91], n: 4, slot: 'trim', layers: [[21,0.55],[23,0.55],[24.2,0.05]] },
    { t: 'turned', at: [1.06,9.55], n: 4, slot: 'trim', layers: [[21,0.55],[23,0.55],[24.2,0.05]] },
    { t: 'rose', mass: 1, edge: 0, y: 9.2, r: 1.4, petals: 8 },
    { t: 'door', mass: 4, edge: 3, w: 1.8, h: 3.4, head: 'round', surround: 'arch' },
    { t: 'turned', at: [-7.07,18.38], n: 10, slot: 'wall', layers: [[0,1.5],[10,1.4],[11,0.1]] },
    {
      t: 'wall',
      path: [[-14.85,33.23],[2.83,15.56]],
      thick: 1.1,
      h: [4.4,5,3.6,5],
      ragged: 0.45,
      step: 1.6,
      color: '877d6c',
      holes: [{"edge":0,"at":4,"n":5,"bay":3.8,"w":2.2,"h":2.2,"sill":1,"head":"round"}]
    },
    { t: 'wall', path: [[-14.85,33.23],[-4.24,43.84]], thick: 1.1, h: 4, ragged: 0.45, step: 1.6, color: '877d6c' },
    { t: 'wall', path: [[-1.41,32.53],[11.31,19.8]], thick: 1.1, h: 1.2, ragged: 0.45, step: 1.6, color: '877d6c' },
    { t: 'wall', path: [[4.24,26.87],[10.61,33.23]], thick: 1.1, h: 0.9, ragged: 0.45, step: 1.6, color: '877d6c' },
    { t: 'wall', path: [[-4.24,43.84],[5.66,33.94]], thick: 1.1, h: 1.4, ragged: 0.45, step: 1.6, color: '877d6c' }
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
