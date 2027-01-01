// Bangor Abbey: Grey stone parish church with slate roofs and a tall square west tower carrying blue clock faces and an octagonal stone spire.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'bangor_abbey',
  title: 'Bangor Abbey',
  anchor: [-5.67483695,54.65569008],
  heading: 90,
  description: 'Grey stone parish church with slate roofs and a tall square west tower carrying blue clock faces and an octagonal stone spire.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  ground: false,
  tone: { wall: '9d9688', trim: 'b7b0a2', base: '827c71', roof: '565c66', glass: '333b46', door: '3a2a20' },
  mat: { wall: 'stone_drywall', trim: 'stone_limestone', roof: 'slate' },
  masses: [
    {
      of: { ring: [[6.2,-12.4],[-4.6,-12.4],[-4.6,9.2],[6.2,9.2]] },
      h: 6.6,
      floors: 1,
      face: { style: 'lancet', bay: 3.6, w: 1.2, h: 0.55 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 44, dir: 90, over: 0.35, verge: 'coped' }
    },
    {
      of: { ring: [[12,-12.2],[-12.4,-12.2],[-12.4,-1.4],[12,-1.4]] },
      h: 5.6,
      floors: 1,
      face: { style: 'lancet', bay: 3.6, w: 1.2, h: 0.56 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 42, dir: 0, over: 0.35, verge: 'coped' }
    },
    {
      of: { ring: [[4.3,-16.8],[-5,-16.8],[-5,-12.4],[4.3,-12.4]] },
      h: 5.4,
      floors: 1,
      face: { style: 'lancet', bay: 3, w: 1.1, h: 0.6 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 42, dir: 90, over: 0.3, verge: 'coped' },
      y: 0.02
    },
    {
      of: { ring: [[-4.6,-1.4],[-8.8,-1.4],[-8.8,10],[-4.6,10]] },
      h: 3.6,
      floors: 1,
      face: { style: 'lancet', bay: 2.8, w: 1, h: 0.56 },
      faces: { "0": 'blank' },
      cornice: 'eaves',
      roof: { type: 'shed', down: 180, pitch: 28, over: 0.3 },
      y: 0.02
    },
    {
      of: { ring: [[4.8,8.8],[-2.4,8.8],[-2.4,16.2],[4.8,16.2]] },
      h: 18,
      face: 'blank',
      base: { h: 1.2, out: 0.25 },
      courses: false,
      cornice: 'simple',
      quoins: 'b7b0a2',
      roof: { type: 'flat', parapet: 1 },
      y: 0.02
    },
    {
      of: { circle: [1.2,12.5,3.1,8,22.5] },
      y: 18,
      h: 0.8,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'spire', rise: 14, finial: 'vane', color: 'b3a58a' }
    }
  ],
  parts: [
    { t: 'door', mass: 4, edge: 2, w: 1.9, h: 3.4, head: 'pointed', surround: 'arch' },
    { t: 'window', mass: 4, edge: 2, y: 6, w: 1.6, h: 2.8, head: 'pointed' },
    { t: 'window', mass: 4, edge: 1, y: 12, w: 1.2, h: 1.8, head: 'pointed' },
    { t: 'clock', mass: 4, edge: 1, y: 15.8, r: 1, face: '2a5aa8', rim: 'd9d4c0', hands: 'e8d070' },
    { t: 'window', mass: 4, edge: 2, y: 12, w: 1.2, h: 1.8, head: 'pointed' },
    { t: 'clock', mass: 4, edge: 2, y: 15.8, r: 1, face: '2a5aa8', rim: 'd9d4c0', hands: 'e8d070' },
    { t: 'window', mass: 4, edge: 3, y: 12, w: 1.2, h: 1.8, head: 'pointed' },
    { t: 'clock', mass: 4, edge: 3, y: 15.8, r: 1, face: '2a5aa8', rim: 'd9d4c0', hands: 'e8d070' },
    { t: 'turned', at: [-2,9.2], n: 4, slot: 'trim', layers: [[18.6,0.45],[19.8,0.45],[21.6,0.04]] },
    { t: 'turned', at: [4.4,9.2], n: 4, slot: 'trim', layers: [[18.6,0.45],[19.8,0.45],[21.6,0.04]] },
    { t: 'turned', at: [-2,15.8], n: 4, slot: 'trim', layers: [[18.6,0.45],[19.8,0.45],[21.6,0.04]] },
    { t: 'turned', at: [4.4,15.8], n: 4, slot: 'trim', layers: [[18.6,0.45],[19.8,0.45],[21.6,0.04]] },
    { t: 'window', mass: 1, edge: 1, y: 1.8, w: 3, h: 4, head: 'pointed' },
    { t: 'window', mass: 1, edge: 3, y: 1.8, w: 3, h: 4, head: 'pointed' },
    { t: 'window', mass: 2, edge: 0, y: 1.6, w: 3, h: 3.6, head: 'pointed' },
    { t: 'buttresses', mass: 0, edges: [3], bay: 3.6, w: 0.6, d: 0.7, h: 5 }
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
