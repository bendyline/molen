// Kendal Castle: Kendal Castle: dark limestone ruins on a grassy hilltop, a ring of low broken curtain wall round an open court, the tall roofless hall block with window openings on the north side and the stumps of round and square towers.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'kendal_castle',
  title: 'Kendal Castle',
  anchor: [-2.7364708,54.3248641],
  heading: 9,
  description: 'Kendal Castle: dark limestone ruins on a grassy hilltop, a ring of low broken curtain wall round an open court, the tall roofless hall block with window openings on the north side and the stumps of round and square towers.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -40.9,
    z: -46.1,
    step: 6,
    nx: 15,
    h: [-4,-2.7,-1.6,-0.7,0.1,0.4,0.7,0.6,0.4,-0.1,-0.9,-1.7,-2.9,-4.2,-5.7,-3.8,-2.5,-1.4,-0.6,0.2,0.6,0.9,0.8,0.6,0,-0.7,-1.7,-2.9,-4.2,-5.8,-3.7,-2.4,-1.3,-0.4,0.4,0.8,1.1,1,0.8,0.2,-0.6,-1.7,-2.8,-4.2,-5.8,-3.6,-2.3,-1.2,-0.3,0.5,0.9,1.2,1.1,0.9,0.2,-0.5,-1.6,-2.8,-4.2,-5.8,-3.6,-2.3,-1.2,-0.3,0.4,0.9,1.1,1.1,0.9,0.3,-0.5,-1.6,-2.8,-4.3,-5.9,-3.7,-2.4,-1.3,-0.3,0.3,0.8,1,1,0.7,0.1,-0.7,-1.7,-2.9,-4.4,-6,-3.9,-2.6,-1.6,-0.6,0,0.5,0.7,0.8,0.4,-0.1,-0.9,-1.9,-3.1,-4.6,-6.2,-4.3,-3,-2,-1,-0.4,0.2,0.3,0.4,0,-0.5,-1.3,-2.2,-3.4,-4.8,-6.5,-4.7,-3.5,-2.5,-1.6,-0.9,-0.4,-0.3,-0.2,-0.5,-0.9,-1.7,-2.7,-3.9,-5.3,-6.9,-5.3,-4.1,-3.1,-2.2,-1.5,-1.1,-0.9,-0.9,-1.2,-1.6,-2.4,-3.3,-4.5,-5.7,-7.3,-5.9,-4.8,-3.8,-3,-2.3,-1.8,-1.6,-1.6,-1.9,-2.4,-3.1,-4,-5.2,-6.4,-7.9,-6.6,-5.5,-4.5,-3.7,-3.1,-2.7,-2.4,-2.5,-2.8,-3.2,-3.9,-4.8,-5.9,-7.1,-8.6,-7.3,-6.3,-5.3,-4.6,-3.9,-3.6,-3.3,-3.4,-3.6,-4.1,-4.8,-5.7,-6.7,-7.9,-9.3,-8.1,-7.1,-6.1,-5.4,-4.7,-4.4,-4.2,-4.3,-4.5,-5.1,-5.7,-6.6,-7.6,-8.7,-10,-8.7,-7.8,-6.9,-6.2,-5.6,-5.2,-5,-5.2,-5.4,-6,-6.6,-7.4,-8.4,-9.5,-10.7,-9.4,-8.4,-7.6,-6.9,-6.3,-6,-5.8,-5.9,-6.2,-6.7,-7.3,-8.2,-9.1,-10.2,-11.4]
  }
};

const design = {
  tone: { wall: '6e6b64', trim: '7a766d', base: '5d5a54' },
  mat: { wall: 'stone_drywall', trim: 'stone_drywall', base: 'stone_drywall' },
  masses: [{"of":{"rect":[0,0,1,1,0]},"h":0.5,"hidden":true}],
  parts: [
    {
      t: 'wall',
      path: [[7.3,-32.2],[13.3,-41.3],[27.8,-31.8],[30.9,-35.8],[36.7,-29],[31.4,-23.5],[29.5,-24.6],[23.7,-16.7],[15.6,-27.6],[7.3,-32.2]],
      h: [10.5,11.5,7,9.5,8.5,6.5,6,9,11,10.5],
      color: '6e6b64',
      thick: 1.5,
      ragged: 0.22,
      step: 1.5,
      holes: [
        { edge: 1, at: 5.200480747007914, sill: 6.4, w: 1.4, h: 1.8, head: 'flat', n: 1 },
        { edge: 0, at: 5.4499999999999975, sill: 6, w: 1.3, h: 1.8, head: 'flat', n: 1 },
        { edge: 7, at: 8.82708615569147, sill: 5.6, w: 1.4, h: 1.8, head: 'flat', n: 1 },
        { edge: 8, at: 4.7447339229929435, sill: 5, w: 1.2, h: 1.7, head: 'flat', n: 1 },
        { edge: 1, at: 13.001201867519786, sill: 1.4, w: 1.1, h: 1.6, head: 'flat', n: 1 },
        { edge: 7, at: 4.074039764165294, sill: 1, w: 1.4, h: 2.2, head: 'round', n: 1 }
      ]
    },
    {
      t: 'box',
      at: [16.93,2,-38.92],
      size: [1.1,1.7,1.6400000000000001],
      color: '26231e',
      deg: 33.23,
      slot: 'trim',
      near: 1
    },
    {
      t: 'wall',
      path: [[31.4,-23.5],[36,-10],[36,6],[31,19],[21,29],[5,34]],
      h: [3.6,2.6,3.2,1.8,3,3.4],
      color: '7a766d',
      thick: 1.6,
      ragged: 0.45,
      step: 1.5
    },
    {
      t: 'wall',
      path: [[-8,31],[-22,25],[-32,12],[-36,-3],[-33,-18]],
      h: [3,4,2.2,2.8,3.6],
      color: '7a766d',
      thick: 1.6,
      ragged: 0.45,
      step: 1.5
    },
    {
      t: 'wall',
      path: [[-27,-28],[-14,-36],[2,-37],[8,-33]],
      h: [3.4,2,3,4.5],
      color: '7a766d',
      thick: 1.6,
      ragged: 0.4,
      step: 1.5
    },
    { t: 'turned', at: [-30,-23], slot: 'wall', color: '6e6b64', layers: [[-1,5.9],[2.25,5.5],[6,5.4]] },
    {
      t: 'wall',
      path: [[-25.3,-23],[-25.66,-21.2],[-26.68,-19.68],[-28.2,-18.66],[-30,-18.3],[-31.8,-18.66],[-33.32,-19.68],[-34.34,-21.2],[-34.7,-23],[-34.34,-24.8],[-33.32,-26.32],[-31.8,-27.34],[-30,-27.7],[-28.2,-27.34],[-26.68,-26.32],[-25.66,-24.8]],
      h: 8.4,
      color: '6e6b64',
      thick: 1.4,
      ragged: 0.2666666666666667,
      step: 1.2,
      closed: true
    },
    { t: 'box', at: [-33.13,5.2,-18.54], size: [0.8,1.1,0.3], color: '1f1d1a', deg: 35, slot: 'trim' },
    { t: 'box', at: [-27.7,3,-18.06], size: [0.4,1.2,0.3], color: '1f1d1a', deg: -25, slot: 'trim' },
    {
      t: 'wall',
      path: [[-8,25.4],[4.8,31.5],[4.8,33.6],[-7.6,33.9],[-8,25.4]],
      h: [6.5,5,3.5,4.5,6.5],
      color: '6e6b64',
      thick: 1.2,
      ragged: 0.3,
      step: 1.5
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
