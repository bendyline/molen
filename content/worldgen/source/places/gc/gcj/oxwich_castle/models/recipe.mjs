// Oxwich Castle: Ruined Tudor manor on the Gower coast: a tall roofless stone block with gaping windows beside a roofed white house and a round dovecote ruin.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'oxwich_castle',
  title: 'Oxwich Castle',
  anchor: [-4.16830524,51.55538448],
  heading: -45,
  description: 'Ruined Tudor manor on the Gower coast: a tall roofless stone block with gaping windows beside a roofed white house and a round dovecote ruin.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -16.3,
    z: -21.6,
    step: 6,
    nx: 7,
    h: [-1.4,-1.8,-2.2,-2.6,-3.1,-3.4,-3.7,-0.7,-1.1,-1.5,-1.9,-2.3,-2.7,-3,0,-0.3,-0.7,-1.2,-1.6,-2,-2.3,0.7,0.4,-0.1,-0.5,-0.9,-1.3,-1.5,1.4,1,0.6,0.2,-0.2,-0.5,-0.8,2.1,1.7,1.2,0.9,0.5,0.1,-0.1,2.8,2.3,2,1.6,1.2,0.9,0.6,3.4,3,2.7,2.3,2,1.7,1.3]
  }
};

const design = {
  tone: { wall: '8b857a', wall2: 'ddd9cd', trim: 'a49d90', base: '8b857a', roof: '50555c', glass: '2a3036' },
  mat: { wall: 'stone_drywall', wall2: 'plaster_lime', roof: 'slate' },
  masses: [
    {
      of: { ring: [[11.8,-1.4],[-4.8,-1.4],[-4.8,7.8],[11.8,7.8]] },
      h: 6.4,
      floors: 2,
      slot: 'wall2',
      face: { style: 'tudor', bay: 3.9, w: 2, h: 0.45, lights: [4,2], surround: 'hood', trim: '8f897c' },
      faces: { "1": 'blank', "3": 'blank' },
      roof: { type: 'gable', pitch: 36, dir: 0, over: 0.25 },
      cornice: 'eaves'
    },
    { of: { ring: [[13.8,1],[11.8,1],[11.8,5],[13.8,5]] }, h: 8, y: 0.02, hidden: true }
  ],
  parts: [
    {
      t: 'wall',
      path: [[-5,-10],[-11.6,-9.6],[-10.8,10],[-5,10]],
      closed: true,
      thick: 1.3,
      h: [15.5,17,15,13.5],
      ragged: 0.16,
      step: 1.3,
      color: '8b857a',
      holes: [
        { edge: 0, n: 2, w: 0.8, h: 1.1, sill: 6.5 },
        { edge: 0, n: 2, w: 0.8, h: 1.1, sill: 10.5 },
        { edge: 1, n: 4, w: 1, h: 1.4, sill: 4.4, head: 'flat' },
        { edge: 1, n: 4, w: 1.1, h: 1.7, sill: 8.2 },
        { edge: 1, n: 3, w: 0.8, h: 1, sill: 12 },
        { edge: 2, n: 1, w: 1.2, h: 1.8, sill: 8 },
        { edge: 2, n: 1, w: 1, h: 2.2, sill: 0, head: 'round' },
        { edge: 3, n: 4, w: 1, h: 1.6, sill: 5 },
        { edge: 3, n: 4, w: 1, h: 1.4, sill: 9.5 }
      ]
    },
    {
      t: 'wall',
      path: [[13,7.6],[13.2,-1.5],[12,-7]],
      thick: 1.1,
      h: [8.4,9.6,5],
      ragged: 0.4,
      step: 1.1,
      color: '8b857a',
      holes: [{"edge":0,"n":2,"w":1,"h":1.4,"sill":2.5},{"edge":0,"n":2,"w":1,"h":1.2,"sill":5.4}]
    },
    { t: 'wall', path: [[-5,12.6],[13.4,12]], thick: 0.6, h: 1.9, color: '7d786e' },
    {
      t: 'wall',
      path: [[0,-13.6],[1.5,-16.2],[4.5,-17],[7.5,-16],[8.8,-13.4]],
      thick: 1,
      h: [3.5,5.4,4.6,5.2,3.2],
      ragged: 0.2,
      step: 0.9,
      color: '8b857a'
    },
    {
      t: 'wall',
      path: [[1,-13.7],[2.3,-15.3],[4.5,-15.9],[6.7,-15.2],[7.8,-13.5]],
      thick: 0.15,
      h: [2.8,4.2,4.3,4,2.6],
      color: 'd9d5c8',
      holes: [
        { edge: 0, n: 2, w: 0.3, h: 0.3, sill: 1.2 },
        { edge: 1, n: 3, w: 0.3, h: 0.3, sill: 1 },
        { edge: 1, n: 3, w: 0.3, h: 0.3, sill: 2.4 },
        { edge: 2, n: 3, w: 0.3, h: 0.3, sill: 1 },
        { edge: 2, n: 3, w: 0.3, h: 0.3, sill: 2.4 },
        { edge: 3, n: 2, w: 0.3, h: 0.3, sill: 1.2 }
      ]
    },
    { t: 'chimneys', at: [[-0.5,3.2,10.8,1.2,0.8],[8,3.2,10.8,1.2,0.8]] }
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
