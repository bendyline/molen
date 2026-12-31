// Wanshou Temple: Wanshou Temple in Beijing: the entrance front with a red wall, an open central archway between two stone lattice windows in white arched frames, a blue name board in a painted blue-green frieze, a grey tiled hip-and-gable roof and low screen walls with carved medallions.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'wanshou_temple',
  title: 'Wanshou Temple',
  anchor: [116.3052377,39.9453179],
  heading: 29,
  description: 'Wanshou Temple in Beijing: the entrance front with a red wall, an open central archway between two stone lattice windows in white arched frames, a blue name board in a painted blue-green frieze, a grey tiled hip-and-gable roof and low screen walls with carved medallions.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'b63a2a', trim: 'b8b2a4', roof: '63676a', base: '8e8c86', glass: '2e2826', door: '5a2a20', gold: 'c9a33c' },
  mat: { wall: 'stucco', roof: 'tile_ceramic', trim: 'plaster_lime', base: 'stone_ashlar' },
  masses: [
    {
      of: { rect: [-7.15,-0.7,11.3,18.4,0] },
      h: 5.6,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      base: { h: 0.9, out: 0.15, color: '8e8c86' },
      roof: { type: 'flat' }
    },
    {
      of: { rect: [7.75,-0.7,11.3,18.4,0] },
      h: 5.6,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      base: { h: 0.9, out: 0.15, color: '8e8c86' },
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0.3,-0.7,3.6,18.4,0] },
      y: 4.5,
      h: 1.1,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      base: false,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0.3,-0.7,26.2,18.4,0] },
      y: 5.6,
      h: 1.5,
      floors: 1,
      color: '2f5868',
      face: 'blank',
      cornice: 'none',
      base: false,
      roof: { type: 'irimoya', rise: 5, over: 1.8, lift: 1, gableColor: 'b63a2a' }
    }
  ],
  parts: [
    { t: 'box', at: [-1.85,0,8.55], size: [0.75,3.1,0.35], color: 'dcd8cc', deg: 0 },
    { t: 'box', at: [2.45,0,8.55], size: [0.75,3.1,0.35], color: 'dcd8cc', deg: 0 },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'dcd8cc',
      faces: [
        [[2,3.1,8.75],[2.8,3.1,8.75],[2.61,4.056708580912725,8.75],[1.871,3.750561835020653,8.75]],
        [[1.871,3.750561835020653,8.75],[2.61,4.056708580912725,8.75],[2.068,4.8677669529663685,8.75],[1.502,4.302081528017131,8.75]],
        [[1.502,4.302081528017131,8.75],[2.068,4.8677669529663685,8.75],[1.257,5.409698831278217,8.75],[0.951,4.670595205269187,8.75]],
        [[0.951,4.670595205269187,8.75],[1.257,5.409698831278217,8.75],[0.3,5.6,8.75],[0.3,4.8,8.75]],
        [[0.3,4.8,8.75],[0.3,5.6,8.75],[-0.657,5.409698831278217,8.75],[-0.351,4.670595205269187,8.75]],
        [[-0.351,4.670595205269187,8.75],[-0.657,5.409698831278217,8.75],[-1.468,4.8677669529663685,8.75],[-0.902,4.302081528017131,8.75]],
        [[-0.902,4.302081528017131,8.75],[-1.468,4.8677669529663685,8.75],[-2.01,4.056708580912725,8.75],[-1.271,3.750561835020653,8.75]],
        [[-1.271,3.750561835020653,8.75],[-2.01,4.056708580912725,8.75],[-2.2,3.1000000000000005,8.75],[-1.4,3.1,8.75]]
      ],
      near: 1
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'dcd8cc',
      faces: [
        [[-9.35,1.3,8.56],[-5.25,1.3,8.56],[-5.25,2.7,8.56],[-5.406,3.4845010363484343,8.56],[-5.85,4.149568901432422,8.56],[-6.515,4.593953041648138,8.56],[-7.3,4.75,8.56],[-8.085,4.593953041648138,8.56],[-8.75,4.149568901432422,8.56],[-9.194,3.4845010363484343,8.56],[-9.35,2.7000000000000006,8.56]]
      ],
      near: 1
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'aaa596',
      faces: [
        [[-8.8,1.3,8.62],[-5.8,1.3,8.62],[-5.8,2.7,8.62],[-5.914,3.2740251485476346,8.62],[-6.239,3.760660171779821,8.62],[-6.726,4.08581929876693,8.62],[-7.3,4.2,8.62],[-7.874,4.08581929876693,8.62],[-8.361,3.7606601717798216,8.62],[-8.686,3.274025148547635,8.62],[-8.8,2.7,8.62]]
      ],
      near: 1
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'dcd8cc',
      faces: [
        [[5.85,1.3,8.56],[9.95,1.3,8.56],[9.95,2.7,8.56],[9.794,3.4845010363484343,8.56],[9.35,4.149568901432422,8.56],[8.685,4.593953041648138,8.56],[7.9,4.75,8.56],[7.115,4.593953041648138,8.56],[6.45,4.149568901432422,8.56],[6.006,3.4845010363484343,8.56],[5.85,2.7000000000000006,8.56]]
      ],
      near: 1
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'aaa596',
      faces: [
        [[6.4,1.3,8.62],[9.4,1.3,8.62],[9.4,2.7,8.62],[9.286,3.2740251485476346,8.62],[8.961,3.760660171779821,8.62],[8.474,4.08581929876693,8.62],[7.9,4.2,8.62],[7.326,4.08581929876693,8.62],[6.839,3.7606601717798216,8.62],[6.514,3.274025148547635,8.62],[6.4,2.7,8.62]]
      ],
      near: 1
    },
    { t: 'box', at: [-8.1,1.45,8.72], size: [0.08,1.9,0.05], color: '7a766a', deg: 0, near: 2 },
    { t: 'box', at: [-7.7,1.45,8.72], size: [0.08,1.9,0.05], color: '7a766a', deg: 0, near: 2 },
    { t: 'box', at: [-7.3,1.45,8.72], size: [0.08,1.9,0.05], color: '7a766a', deg: 0, near: 2 },
    { t: 'box', at: [-6.9,1.45,8.72], size: [0.08,1.9,0.05], color: '7a766a', deg: 0, near: 2 },
    { t: 'box', at: [-6.5,1.45,8.72], size: [0.08,1.9,0.05], color: '7a766a', deg: 0, near: 2 },
    { t: 'box', at: [7.1,1.45,8.72], size: [0.08,1.9,0.05], color: '7a766a', deg: 0, near: 2 },
    { t: 'box', at: [7.5,1.45,8.72], size: [0.08,1.9,0.05], color: '7a766a', deg: 0, near: 2 },
    { t: 'box', at: [7.9,1.45,8.72], size: [0.08,1.9,0.05], color: '7a766a', deg: 0, near: 2 },
    { t: 'box', at: [8.3,1.45,8.72], size: [0.08,1.9,0.05], color: '7a766a', deg: 0, near: 2 },
    { t: 'box', at: [8.7,1.45,8.72], size: [0.08,1.9,0.05], color: '7a766a', deg: 0, near: 2 },
    { t: 'box', at: [0.3,5.75,8.92], size: [4.6,1.2,0.14], color: 'c9a33c', deg: 0 },
    { t: 'box', at: [0.3,5.9,9], size: [4.1,0.9,0.08], color: '1f3f8c', deg: 0 },
    { t: 'box', at: [-1.2,6.1,9.06], size: [0.45,0.5,0.04], color: 'e0bd55', deg: 0, near: 2 },
    { t: 'box', at: [-0.45,6.1,9.06], size: [0.45,0.5,0.04], color: 'e0bd55', deg: 0, near: 2 },
    { t: 'box', at: [0.3,6.1,9.06], size: [0.45,0.5,0.04], color: 'e0bd55', deg: 0, near: 2 },
    { t: 'box', at: [1.05,6.1,9.06], size: [0.45,0.5,0.04], color: 'e0bd55', deg: 0, near: 2 },
    { t: 'box', at: [1.8,6.1,9.06], size: [0.45,0.5,0.04], color: 'e0bd55', deg: 0, near: 2 },
    { t: 'box', at: [-7.7,5.95,8.58], size: [6,0.8,0.12], color: '2a4a86', deg: 0 },
    { t: 'box', at: [-7.7,6.1,8.66], size: [4.6,0.5,0.06], color: '4f8a7a', deg: 0, near: 1 },
    { t: 'box', at: [8.3,5.95,8.58], size: [6,0.8,0.12], color: '2a4a86', deg: 0 },
    { t: 'box', at: [8.3,6.1,8.66], size: [4.6,0.5,0.06], color: '4f8a7a', deg: 0, near: 1 },
    { t: 'box', at: [0.3,6.4799999999999995,8.57], size: [26.2,0.62,0.22], color: '2f5868', deg: 0 },
    { t: 'box', at: [0.3,6.3,8.59], size: [26.2,0.18,0.24], color: '8c9a74', deg: 0 },
    { t: 'box', at: [-12.5,6.6,8.79], size: [0.34,0.42,0.3], color: '8c9a74', deg: 0, near: 2 },
    { t: 'box', at: [-11.387,6.6,8.79], size: [0.34,0.42,0.3], color: '8c9a74', deg: 0, near: 2 },
    { t: 'box', at: [-10.274,6.6,8.79], size: [0.34,0.42,0.3], color: '8c9a74', deg: 0, near: 2 },
    { t: 'box', at: [-9.161,6.6,8.79], size: [0.34,0.42,0.3], color: '8c9a74', deg: 0, near: 2 },
    { t: 'box', at: [-8.048,6.6,8.79], size: [0.34,0.42,0.3], color: '8c9a74', deg: 0, near: 2 },
    { t: 'box', at: [-6.935,6.6,8.79], size: [0.34,0.42,0.3], color: '8c9a74', deg: 0, near: 2 },
    { t: 'box', at: [-5.822,6.6,8.79], size: [0.34,0.42,0.3], color: '8c9a74', deg: 0, near: 2 },
    { t: 'box', at: [-4.709,6.6,8.79], size: [0.34,0.42,0.3], color: '8c9a74', deg: 0, near: 2 },
    { t: 'box', at: [-3.596,6.6,8.79], size: [0.34,0.42,0.3], color: '8c9a74', deg: 0, near: 2 },
    { t: 'box', at: [-2.483,6.6,8.79], size: [0.34,0.42,0.3], color: '8c9a74', deg: 0, near: 2 },
    { t: 'box', at: [-1.37,6.6,8.79], size: [0.34,0.42,0.3], color: '8c9a74', deg: 0, near: 2 },
    { t: 'box', at: [-0.257,6.6,8.79], size: [0.34,0.42,0.3], color: '8c9a74', deg: 0, near: 2 },
    { t: 'box', at: [0.857,6.6,8.79], size: [0.34,0.42,0.3], color: '8c9a74', deg: 0, near: 2 },
    { t: 'box', at: [1.97,6.6,8.79], size: [0.34,0.42,0.3], color: '8c9a74', deg: 0, near: 2 },
    { t: 'box', at: [3.083,6.6,8.79], size: [0.34,0.42,0.3], color: '8c9a74', deg: 0, near: 2 },
    { t: 'box', at: [4.196,6.6,8.79], size: [0.34,0.42,0.3], color: '8c9a74', deg: 0, near: 2 },
    { t: 'box', at: [5.309,6.6,8.79], size: [0.34,0.42,0.3], color: '8c9a74', deg: 0, near: 2 },
    { t: 'box', at: [6.422,6.6,8.79], size: [0.34,0.42,0.3], color: '8c9a74', deg: 0, near: 2 },
    { t: 'box', at: [7.535,6.6,8.79], size: [0.34,0.42,0.3], color: '8c9a74', deg: 0, near: 2 },
    { t: 'box', at: [8.648,6.6,8.79], size: [0.34,0.42,0.3], color: '8c9a74', deg: 0, near: 2 },
    { t: 'box', at: [9.761,6.6,8.79], size: [0.34,0.42,0.3], color: '8c9a74', deg: 0, near: 2 },
    { t: 'box', at: [10.874,6.6,8.79], size: [0.34,0.42,0.3], color: '8c9a74', deg: 0, near: 2 },
    { t: 'box', at: [11.987,6.6,8.79], size: [0.34,0.42,0.3], color: '8c9a74', deg: 0, near: 2 },
    { t: 'box', at: [13.1,6.6,8.79], size: [0.34,0.42,0.3], color: '8c9a74', deg: 0, near: 2 },
    { t: 'box', at: [3.5,1.8,8.66], size: [0.6,2.6,0.1], color: 'c9a33c', deg: 0, near: 1 },
    { t: 'box', at: [0.3,11.7,-0.7], size: [17,0.66,0.45], color: '4c5054', deg: 0 },
    { t: 'box', at: [-8.2,11.75,-0.7], size: [0.66,1.26,0.55], color: '4c5054', deg: 0, near: 1 },
    { t: 'box', at: [-7.792,12.93,-0.7], size: [0.40800000000000003,0.54,0.4], color: '4c5054', deg: 0, near: 1 },
    { t: 'box', at: [8.8,11.75,-0.7], size: [0.66,1.26,0.55], color: '4c5054', deg: 0, near: 1 },
    { t: 'box', at: [8.392,12.93,-0.7], size: [0.40800000000000003,0.54,0.4], color: '4c5054', deg: 0, near: 1 },
    { t: 'box', at: [-17.7,0,7.8], size: [9,4.4,0.9], color: 'b63a2a', deg: 0 },
    { t: 'box', at: [-17.7,4.4,7.8], size: [9.4,0.45,1.3], color: '55595c', deg: 0 },
    { t: 'box', at: [-17.7,0,7.8], size: [9.2,0.8,1.05], color: '8e8c86', deg: 0 },
    {
      t: 'sheet',
      slot: 'trim',
      color: '7c7c74',
      faces: [
        [[-16.083,3.1696960066389073,8.3],[-17.03,4.1167891818947515,8.3],[-18.37,4.1167891818947515,8.3],[-19.317,3.1696960066389073,8.3],[-19.317,1.8303039933610932,8.3],[-18.37,0.8832108181052485,8.3],[-17.03,0.8832108181052485,8.3],[-16.083,1.8303039933610918,8.3]]
      ],
      near: 1
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: '5c5e58',
      faces: [
        [[-16.961,2.8061467458920717,8.35],[-17.394,3.2391036260090296,8.35],[-18.006,3.2391036260090296,8.35],[-18.439,2.8061467458920717,8.35],[-18.439,2.1938532541079283,8.35],[-18.006,1.7608963739909709,8.35],[-17.394,1.7608963739909707,8.35],[-16.961,2.1938532541079274,8.35]]
      ],
      near: 1
    },
    { t: 'box', at: [18.3,0,7.8], size: [9,4.4,0.9], color: 'b63a2a', deg: 0 },
    { t: 'box', at: [18.3,4.4,7.8], size: [9.4,0.45,1.3], color: '55595c', deg: 0 },
    { t: 'box', at: [18.3,0,7.8], size: [9.2,0.8,1.05], color: '8e8c86', deg: 0 },
    {
      t: 'sheet',
      slot: 'trim',
      color: '7c7c74',
      faces: [
        [[19.917,3.1696960066389073,8.3],[18.97,4.1167891818947515,8.3],[17.63,4.1167891818947515,8.3],[16.683,3.1696960066389073,8.3],[16.683,1.8303039933610932,8.3],[17.63,0.8832108181052485,8.3],[18.97,0.8832108181052485,8.3],[19.917,1.8303039933610918,8.3]]
      ],
      near: 1
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: '5c5e58',
      faces: [
        [[19.039,2.8061467458920717,8.35],[18.606,3.2391036260090296,8.35],[17.994,3.2391036260090296,8.35],[17.561,2.8061467458920717,8.35],[17.561,2.1938532541079283,8.35],[17.994,1.7608963739909709,8.35],[18.606,1.7608963739909707,8.35],[19.039,2.1938532541079274,8.35]]
      ],
      near: 1
    },
    { t: 'steps', mass: 0, edge: 0, u: 0.95, w: 3.2, h: 0.3, n: 2, out: 0.4, color: '8e8c86' }
  ],
  eastern: 'cn',
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
