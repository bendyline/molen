// Pasadena Playhouse: The Pasadena Playhouse of 1925, a Spanish Colonial Revival theatre: a paved forecourt between white stucco wings, an arcaded two-storey front under red tile roofs, and a tall white fly tower bearing the name.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'pasadena_playhouse',
  title: 'Pasadena Playhouse',
  anchor: [-118.1373891,34.1451135],
  heading: 269.236,
  description: 'The Pasadena Playhouse of 1925, a Spanish Colonial Revival theatre: a paved forecourt between white stucco wings, an arcaded two-storey front under red tile roofs, and a tall white fly tower bearing the name.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  ground: false,
  tone: { wall: 'eee4d0', trim: 'd8cbb0', roof: 'a8553a', base: 'c8bba4', glass: '303840', door: '4a2e1e' },
  mat: { wall: 'stucco', roof: 'tile_ceramic', base: 'stucco', trim: 'stucco' },
  masses: [
    {
      of: { rect: [0,-9,33,56,0] },
      h: 9,
      floors: [4.6,4.4],
      face: { style: 'arched', bay: 3.2, w: 1.2, h: 0.55, frame: '4a3a30', surround: 'none' },
      faces: { "0": { style: 'arched', bay: 2.8, w: 1.1, h: 0.55, rows: { "0": 'blank' } } },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 17, over: 0.6, top: 2 }
    },
    {
      of: { rect: [-13.3,28.2,7,18,0] },
      h: 5.4,
      floors: 1,
      face: { style: 'arched', bay: 4.4, w: 2.4, h: 0.72 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 22, dir: 90, over: 0.5, gableColor: 'eee4d0' }
    },
    {
      of: { rect: [11.6,28.2,10,18,0] },
      h: 7.6,
      floors: [4,3.6],
      face: { style: 'arched', bay: 3.2, w: 1.2, h: 0.55, frame: '4a3a30', surround: 'none' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 22, dir: 90, over: 0.5, gableColor: 'eee4d0' }
    },
    {
      of: { rect: [6,-22,14,14,0] },
      y: 0.02,
      h: 22,
      floors: 1,
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [-6,-22,11,14,0] },
      y: 0.04,
      h: 16,
      floors: 1,
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.6 }
    }
  ],
  parts: [
    {
      t: 'arcade',
      mass: 0,
      edge: 0,
      u0: 7.2,
      u1: 22.4,
      depth: 2.2,
      h: 4.3,
      bay: 4.6,
      n: 3,
      open: 3.6,
      w: 3.2,
      thick: 0.5,
      roofColor: 'a8553a',
      rise: 0.6
    },
    { t: 'steps', mass: 0, edge: 0, u: 0.4, w: 11, n: 5, h: 0.9, out: 5 },
    {
      t: 'turned',
      at: [-1.6,31],
      slot: 'trim',
      layers: [[0,1.8],[0.6,1.8],[0.7,0.4],[1.5,0.35],[1.7,1],[1.9,0.3],[2.8,0.25],[3,0.55],[3.5,0.08]]
    },
    { t: 'rods', color: '7a6a54', lines: [[[-7.2,0,34],[-6.9,16,34],0.28]] },
    {
      t: 'rods',
      color: '4a6a34',
      near: 1,
      lines: [
        [[-6.9,16,34],[-4.300000000000001,15.2,34],0.16],
        [[-6.9,16,34],[-4.91141031306033,15.799999999999999,35.674965986817995],0.16],
        [[-6.9,16,34],[-6.458085428459373,16.4,36.562169297969994],0.16],
        [[-6.9,16,34],[-8.212599871959629,15.2,36.244344353287076],0.16],
        [[-6.9,16,34],[-9.349778085738512,15.799999999999999,34.870969190405354],0.16],
        [[-6.9,16,34],[-9.334787386956071,16.4,33.08796360800699],0.16],
        [[-6.9,16,34],[-8.17467813548582,15.2,31.733902991724673],0.16],
        [[-6.9,16,34],[-6.415067839501305,15.799999999999999,31.445623207176734],0.16],
        [[-6.9,16,34],[-4.883528715873352,16.4,32.35870674153196],0.16]
      ]
    },
    { t: 'rods', color: '7a6a54', lines: [[[-6.4,0,35.5],[-6.1000000000000005,16,35.5],0.28]] },
    {
      t: 'rods',
      color: '4a6a34',
      near: 1,
      lines: [
        [[-6.1000000000000005,16,35.5],[-3.5000000000000004,15.2,35.5],0.16],
        [[-6.1000000000000005,16,35.5],[-4.111410313060331,15.799999999999999,37.174965986817995],0.16],
        [[-6.1000000000000005,16,35.5],[-5.658085428459374,16.4,38.062169297969994],0.16],
        [[-6.1000000000000005,16,35.5],[-7.412599871959629,15.2,37.744344353287076],0.16],
        [[-6.1000000000000005,16,35.5],[-8.549778085738511,15.799999999999999,36.370969190405354],0.16],
        [[-6.1000000000000005,16,35.5],[-8.534787386956072,16.4,34.58796360800699],0.16],
        [[-6.1000000000000005,16,35.5],[-7.374678135485821,15.2,33.23390299172467],0.16],
        [[-6.1000000000000005,16,35.5],[-5.615067839501306,15.799999999999999,32.94562320717674],0.16],
        [[-6.1000000000000005,16,35.5],[-4.083528715873351,16.4,33.85870674153196],0.16]
      ]
    },
    { t: 'boxes', slot: 'trim', color: '6a5438', at: [[-5,0.9,33,1.6,4.4,0.3,0]] },
    { t: 'sign', at: [6,-14.93], deg: 0, y: 15.6, h: 1.12, text: 'THE\nPASADENA\nPLAYHOUSE', color: '4a86c0', w: 8.6 },
    {
      t: 'sign',
      at: [-5,33.22],
      deg: 0,
      y: 2.6,
      h: 0.22,
      text: 'PASADENA\nPLAYHOUSE\nSTATE\nTHEATRE\nOF\nCALIFORNIA',
      color: 'ecdfc0',
      w: 1.42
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
