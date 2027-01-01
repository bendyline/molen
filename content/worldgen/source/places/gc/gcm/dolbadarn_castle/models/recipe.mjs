// Dolbadarn Castle: Dolbadarn Castle: a roofless round keep of dark slate rubble with a broken top, small openings, a low battered wall curving against its foot and the footings of the other castle walls around it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'dolbadarn_castle',
  title: 'Dolbadarn Castle',
  anchor: [-4.1141518,53.1165151],
  heading: 0,
  description: 'Dolbadarn Castle: a roofless round keep of dark slate rubble with a broken top, small openings, a low battered wall curving against its foot and the footings of the other castle walls around it.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -22.5,
    z: -11.3,
    step: 6,
    nx: 9,
    h: [1,0.4,-0.2,-0.8,-1.5,-2.1,-2.7,-3.4,-4.1,1.7,1.2,0.6,-0.1,-0.7,-1.4,-2,-2.6,-3.3,2.4,1.8,1.2,0.6,-0.1,-0.7,-1.4,-2,-2.7,2.9,2.4,1.8,1.1,0.5,-0.1,-0.8,-1.4,-2.1,3.5,2.8,2.3,1.7,1.1,0.4,-0.2,-0.9,-1.5,3.9,3.3,2.7,2.1,1.5,0.9,0.2,-0.4,-1.1,4.2,3.6,3,2.4,1.8,1.3,0.6,0,-0.7]
  }
};

const design = {
  tone: { wall: '6d6a62', trim: '7d796f', base: '5d5a52' },
  mat: { wall: 'stone_drywall', trim: 'stone_drywall', base: 'stone_drywall' },
  masses: [{"of":{"rect":[0,0,1,1,0]},"h":0.5,"hidden":true}],
  parts: [
    { t: 'turned', at: [0,0], slot: 'wall', color: '6d6a62', layers: [[-1,7.1],[1.2,6.8],[6,6.25],[12.6,5.85]] },
    {
      t: 'wall',
      path: [[5.2,0],[4.95,1.61],[4.21,3.06],[3.06,4.21],[1.61,4.95],[0,5.2],[-1.61,4.95],[-3.06,4.21],[-4.21,3.06],[-4.95,1.61],[-5.2,0],[-4.95,-1.61],[-4.21,-3.06],[-3.06,-4.21],[-1.61,-4.95],[0,-5.2],[1.61,-4.95],[3.06,-4.21],[4.21,-3.06],[4.95,-1.61]],
      h: [14.7,14.5,14.1,14.600000000000001,14.8,14.9,14.3,13.9,14.200000000000001,14.600000000000001,14.8,14.600000000000001,14.9,15,14.5,14,14.4,14.7,14.8,14.600000000000001],
      thick: 1.3,
      closed: true,
      ragged: 0.035,
      step: 1.5,
      color: '6d6a62'
    },
    { t: 'prism', of: { rect: [0,-6,3.2,2.6,0] }, y: 0, h: 9.5, inset: 0.2, color: '67645c', slot: 'wall' },
    {
      t: 'box',
      at: [0.8322551437411914,9.6,5.921803051074591],
      size: [1.5,1.6,0.5],
      deg: -8,
      color: '1c1b19',
      slot: 'trim'
    },
    {
      t: 'box',
      at: [0.8280799507123894,11.2,5.892095009012344],
      size: [1.1,0.45,0.5],
      deg: -8,
      color: '1c1b19',
      slot: 'trim'
    },
    {
      t: 'box',
      at: [0.8239047576835874,11.65,5.862386966950097],
      size: [0.6,0.25,0.5],
      deg: -8,
      color: '1c1b19',
      slot: 'trim'
    },
    {
      t: 'box',
      at: [-3.4222605692409713,7.2,5.073709944036855],
      size: [0.35,1.3,0.5],
      deg: 34,
      color: '1c1b19',
      slot: 'trim'
    },
    {
      t: 'box',
      at: [4.235596738251573,5.2,4.704106745271906],
      size: [0.35,1.2,0.5],
      deg: -42,
      color: '1c1b19',
      slot: 'trim'
    },
    {
      t: 'box',
      at: [5.161511406555254,10.2,2.9800000000000004],
      size: [0.6,0.9,0.5],
      deg: -60,
      color: '1c1b19',
      slot: 'trim'
    },
    {
      t: 'box',
      at: [-6.0610174040691085,4.2,2.206029924450564],
      size: [0.35,1.2,0.5],
      deg: 70,
      color: '1c1b19',
      slot: 'trim'
    },
    {
      t: 'box',
      at: [3.0199999999999996,9,-5.23079343885801],
      size: [0.9,1.4,0.5],
      deg: -150,
      color: '1c1b19',
      slot: 'trim'
    },
    {
      t: 'box',
      at: [-3.5848527271940362,6,-5.1197002768062],
      size: [0.5,1.2,0.5],
      deg: -215,
      color: '1c1b19',
      slot: 'trim'
    },
    {
      t: 'wall',
      path: [[-10.4,7.2],[-7.6,8.8],[-3.6,9.6],[0.6,9],[4.2,7.2],[6,4.2]],
      h: [2.8,5,5.2,4.2,2.6,1.6],
      thick: 1.8,
      ragged: 0.06,
      step: 1.6,
      color: '66635b'
    },
    { t: 'wall', path: [[-10.4,7.2],[-6.6,1.6]], h: [2.8,3.4], thick: 1.4, ragged: 0.15, color: '66635b' },
    {
      t: 'wall',
      path: [[9,-4],[15,2],[13,14],[2,19]],
      h: [1.1,1.6,0.9,1.3],
      thick: 1,
      ragged: 0.45,
      step: 1.4,
      color: '77736a'
    },
    {
      t: 'wall',
      path: [[-8,-6],[-16,-3],[-18,9],[-12,16]],
      h: [1.4,0.9,1.5,0.8],
      thick: 1,
      ragged: 0.45,
      step: 1.4,
      color: '77736a'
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
