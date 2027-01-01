// Cilgerran Castle: Cilgerran Castle: two massive round towers of dark slate rubble with slit and arched openings, joined by low broken curtain walls round a ward above the Teifi gorge.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'cilgerran_castle',
  title: 'Cilgerran Castle',
  anchor: [-4.63419281,52.05708299],
  heading: -54.24611275,
  description: 'Cilgerran Castle: two massive round towers of dark slate rubble with slit and arched openings, joined by low broken curtain walls round a ward above the Teifi gorge.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -31.3,
    z: -28.4,
    step: 6,
    nx: 12,
    h: [3.2,2.5,1.7,0.9,0.3,-0.3,-1,-1.6,-2.2,-2.7,-3.1,-3.5,3.4,2.7,1.9,1.2,0.5,-0.2,-0.9,-1.5,-2.1,-2.7,-3.1,-3.6,3.6,2.9,2.1,1.4,0.6,-0.1,-0.8,-1.5,-2.1,-2.7,-3.2,-3.6,3.8,3,2.3,1.5,0.8,0,-0.7,-1.4,-2,-2.7,-3.3,-3.7,4,3.2,2.4,1.7,0.9,0.1,-0.7,-1.3,-2,-2.7,-3.2,-3.8,4.2,3.4,2.6,1.8,1,0.2,-0.6,-1.3,-2,-2.7,-3.2,-3.8,4.4,3.6,2.8,2,1.2,0.3,-0.4,-1.2,-1.9,-2.6,-3.2,-3.8,4.6,3.8,3,2.2,1.4,0.5,-0.3,-1,-1.8,-2.5,-3.2,-3.8,4.7,4,3.2,2.3,1.6,0.7,-0.1,-1,-1.7,-2.5,-3.1,-3.9,4.9,4.1,3.3,2.5,1.7,0.9,0,-0.8,-1.6,-2.3,-3.1,-3.7,5,4.3,3.4,2.6,1.8,1,0.2,-0.6,-1.4,-2.2,-2.9,-3.6]
  }
};

const design = {
  tone: { wall: '716b60', base: '5f594f' },
  mat: { wall: 'stone_drywall' },
  masses: [{"of":{"rect":[0,0,1,1,0]},"h":0.5,"hidden":true}],
  parts: [
    {
      t: 'wall',
      path: [[-5.32,0.89],[-6.7,4.17],[-9.37,6.53],[-12.8,7.49],[-16.31,6.87],[-19.2,4.79],[-20.9,1.67],[-21.08,-1.89],[-19.7,-5.17],[-17.03,-7.53],[-13.6,-8.49],[-10.09,-7.87],[-7.2,-5.79],[-5.5,-2.67]],
      h: [17,18,18.5,18.5,18,17.5,17.5,17,16,15,14,14,15,16],
      thick: 2,
      ragged: 0.09,
      step: 1.4,
      color: '7b7468',
      holes: [
        { edge: 4, w: 0.7, h: 1.8, sill: 4, head: 'flat' },
        { edge: 7, w: 0.7, h: 1.8, sill: 4, head: 'flat' },
        { edge: 5, w: 1.2, h: 1.6, sill: 9.5, head: 'round' },
        { edge: 8, w: 1.2, h: 1.6, sill: 9.5, head: 'round' },
        { edge: 6, w: 1, h: 1.4, sill: 13.6, head: 'flat' },
        { edge: 0, w: 1.4, h: 2.2, sill: 11.5, head: 'round' },
        { edge: 11, w: 1.4, h: 2.2, sill: 11.5, head: 'round' },
        { edge: 1, w: 1.4, h: 2.6, sill: 1, head: 'round' }
      ],
      closed: true
    },
    { t: 'box', at: [-17.755,5.75,5.83], size: [1.2,0.36,2.18], color: 'a8a090', deg: -144.26, near: 2 },
    { t: 'box', at: [-17.755,3.82,5.83], size: [1,0.23,2.16], color: 'a8a090', deg: -144.26, near: 2 },
    { t: 'box', at: [-20.39,5.75,-3.5300000000000002], size: [1.2,0.36,2.18], color: 'a8a090', deg: -67.18, near: 2 },
    { t: 'box', at: [-20.39,3.82,-3.5300000000000002], size: [1,0.23,2.16], color: 'a8a090', deg: -67.18, near: 2 },
    {
      t: 'box',
      at: [-20.049999999999997,11.049999999999999,3.23],
      size: [1.7,0.36,2.18],
      color: 'a8a090',
      deg: -118.58,
      near: 2
    },
    { t: 'box', at: [-20.049999999999997,9.32,3.23], size: [1.5,0.23,2.16], color: 'a8a090', deg: -118.58, near: 2 },
    {
      t: 'box',
      at: [-18.365000000000002,11.049999999999999,-6.35],
      size: [1.7,0.36,2.18],
      color: 'a8a090',
      deg: -41.47,
      near: 2
    },
    { t: 'box', at: [-18.365000000000002,9.32,-6.35], size: [1.5,0.23,2.16], color: 'a8a090', deg: -41.47, near: 2 },
    { t: 'box', at: [-20.99,14.95,-0.10999999999999988], size: [1.5,0.36,2.18], color: 'a8a090', deg: -92.89, near: 2 },
    { t: 'box', at: [-20.99,13.42,-0.10999999999999988], size: [1.3,0.23,2.16], color: 'a8a090', deg: -92.89, near: 2 },
    { t: 'box', at: [-6.01,13.649999999999999,2.53], size: [1.9,0.36,2.18], color: 'a8a090', deg: 112.82, near: 1 },
    { t: 'box', at: [-6.01,11.32,2.53], size: [1.7,0.23,2.16], color: 'a8a090', deg: 112.82, near: 2 },
    { t: 'box', at: [-8.035,3.5500000000000003,5.35], size: [1.9,0.36,2.18], color: 'a8a090', deg: 138.53, near: 1 },
    { t: 'box', at: [-8.035,0.8200000000000001,5.35], size: [1.7,0.23,2.16], color: 'a8a090', deg: 138.53, near: 2 },
    {
      t: 'wall',
      path: [[6.69,18.55],[5.88,21.42],[3.9,23.65],[1.15,24.8],[-1.83,24.65],[-4.45,23.21],[-6.18,20.79],[-6.69,17.85],[-5.88,14.98],[-3.9,12.75],[-1.15,11.6],[1.83,11.75],[4.45,13.19],[6.18,15.61]],
      h: [16,16.5,17,17,17,16.5,16,15.5,14,13,13,14,15,15.5],
      thick: 1.8,
      ragged: 0.09,
      step: 1.4,
      color: '7b7468',
      holes: [
        { edge: 1, w: 0.7, h: 1.8, sill: 3.5, head: 'flat' },
        { edge: 4, w: 0.7, h: 1.8, sill: 3.5, head: 'flat' },
        { edge: 3, w: 1.1, h: 1.6, sill: 8.5, head: 'round' },
        { edge: 2, w: 0.9, h: 1.2, sill: 12.5, head: 'flat' },
        { edge: 5, w: 0.9, h: 1.2, sill: 12.5, head: 'flat' },
        { edge: 9, w: 1.4, h: 2.2, sill: 10, head: 'round' },
        { edge: 12, w: 1.4, h: 2.2, sill: 10, head: 'round' },
        { edge: 10, w: 1.4, h: 2.6, sill: 1, head: 'round' }
      ],
      closed: true
    },
    { t: 'box', at: [4.89,5.25,22.535], size: [1.2,0.36,1.98], color: 'a8a090', deg: 131.6, near: 2 },
    { t: 'box', at: [4.89,3.32,22.535], size: [1,0.23,1.96], color: 'a8a090', deg: 131.6, near: 2 },
    { t: 'box', at: [-3.14,5.25,23.93], size: [1.2,0.36,1.98], color: 'a8a090', deg: -151.21, near: 2 },
    { t: 'box', at: [-3.14,3.32,23.93], size: [1,0.23,1.96], color: 'a8a090', deg: -151.21, near: 2 },
    {
      t: 'box',
      at: [-0.3400000000000001,10.049999999999999,24.725],
      size: [1.6,0.36,1.98],
      color: 'a8a090',
      deg: -177.12,
      near: 2
    },
    {
      t: 'box',
      at: [-0.3400000000000001,8.32,24.725],
      size: [1.4000000000000001,0.23,1.96],
      color: 'a8a090',
      deg: -177.12,
      near: 2
    },
    { t: 'box', at: [2.525,13.649999999999999,24.225], size: [1.4,0.36,1.98], color: 'a8a090', deg: 157.31, near: 2 },
    { t: 'box', at: [2.525,12.32,24.225], size: [1.2,0.23,1.96], color: 'a8a090', deg: 157.31, near: 2 },
    {
      t: 'box',
      at: [-5.3149999999999995,13.649999999999999,22],
      size: [1.4,0.36,1.98],
      color: 'a8a090',
      deg: -125.56,
      near: 2
    },
    { t: 'box', at: [-5.3149999999999995,12.32,22], size: [1.2,0.23,1.96], color: 'a8a090', deg: -125.56, near: 2 },
    { t: 'box', at: [-2.525,12.149999999999999,12.175], size: [1.9,0.36,1.98], color: 'a8a090', deg: -22.69, near: 1 },
    { t: 'box', at: [-2.525,9.82,12.175], size: [1.7,0.23,1.96], color: 'a8a090', deg: -22.69, near: 2 },
    {
      t: 'box',
      at: [5.3149999999999995,12.149999999999999,14.399999999999999],
      size: [1.9,0.36,1.98],
      color: 'a8a090',
      deg: 54.44,
      near: 1
    },
    {
      t: 'box',
      at: [5.3149999999999995,9.82,14.399999999999999],
      size: [1.7,0.23,1.96],
      color: 'a8a090',
      deg: 54.44,
      near: 2
    },
    {
      t: 'box',
      at: [0.3400000000000001,3.5500000000000003,11.675],
      size: [1.9,0.36,1.98],
      color: 'a8a090',
      deg: 2.88,
      near: 1
    },
    {
      t: 'box',
      at: [0.3400000000000001,0.8200000000000001,11.675],
      size: [1.7,0.23,1.96],
      color: 'a8a090',
      deg: 2.88,
      near: 2
    },
    {
      t: 'wall',
      path: [[6.4,17],[17.4,17.4],[23.8,2],[20.8,-0.6],[21.6,-8.4],[25.4,-23.4],[-11,-23.4]],
      h: [8,9,6,5,7,6,4.5],
      thick: 1.8,
      ragged: 0.3,
      step: 1.8,
      color: '716b60',
      holes: [
        { edge: 1, at: 7, w: 2.2, h: 3, head: 'round' },
        { edge: 5, n: 5, bay: 7.159999999999999, sill: 2.5, w: 0.8, h: 1.6, head: 'flat' },
        { edge: 4, at: 8, w: 1.4, h: 2, sill: 3, head: 'round' }
      ]
    },
    {
      t: 'box',
      at: [20.086345720397517,null,10.935980610293472],
      size: [2.7,0.36,1.98],
      color: 'a8a090',
      deg: -67.43,
      near: 1
    },
    {
      t: 'box',
      at: [20.086345720397517,null,10.935980610293472],
      size: [2.5,0.23,1.96],
      color: 'a8a090',
      deg: -67.43,
      near: 2
    },
    {
      t: 'box',
      at: [23.564604939759757,4.95,-16.15501949905167],
      size: [1.9,0.36,1.98],
      color: 'a8a090',
      deg: -75.78,
      near: 1
    },
    {
      t: 'box',
      at: [23.564604939759757,2.82,-16.15501949905167],
      size: [1.7,0.23,1.96],
      color: 'a8a090',
      deg: -75.78,
      near: 2
    },
    {
      t: 'wall',
      path: [[-11,-23.4],[-12.2,-16],[-12.2,-8.2]],
      h: [4.5,6,7],
      thick: 1.8,
      ragged: 0.3,
      step: 1.8,
      color: '716b60'
    },
    { t: 'wall', path: [[-13,-17],[-27.2,-19.6]], h: [4,2], thick: 1.6, ragged: 0.4, step: 1.8, color: '716b60' },
    { t: 'wall', path: [[-6.6,9],[-6.2,12.5]], h: [8,9], thick: 2.2, ragged: 0.2, step: 1.8, color: '716b60' },
    { t: 'wall', path: [[2,-23],[2,-15],[14,-15]], h: [1.8,1.2,1], thick: 0.8, ragged: 0.4, step: 1.8, color: '716b60' },
    { t: 'ivy', path: [[17,-24.4],[24,-24.4]], w: 5, h: 4, y: 2, color: '4a5e30', seed: 2 }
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
