// Drachenfels (Siebengebirge): The castle ruin on the summit of the Drachenfels above the Rhine: the tall broken face of the square keep in dark squared stone, highest at one corner and stepping down to the other, with two small square windows, on a trachyte crag with a railed terrace and low walls.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'drachenfels_siebengebirge',
  title: 'Drachenfels (Siebengebirge)',
  anchor: [7.2101757,50.6653227],
  heading: 0,
  description: 'The castle ruin on the summit of the Drachenfels above the Rhine: the tall broken face of the square keep in dark squared stone, highest at one corner and stepping down to the other, with two small square windows, on a trachyte crag with a railed terrace and low walls.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -17,
    z: -19.9,
    step: 6,
    nx: 7,
    h: [-1.9,-1.2,-0.6,-0.6,-0.8,-1.5,-2.3,-1.7,-0.9,-0.2,-0.3,-0.5,-1.2,-2,-1.7,-0.8,-0.1,-0.1,-0.4,-1.1,-1.9,-1.6,-0.7,0,0,-0.2,-0.9,-1.8,-1.7,-0.8,-0.1,-0.1,-0.2,-1,-1.9,-1.9,-0.9,-0.2,-0.1,-0.3,-1,-1.9,-2.2,-1.2,-0.4,-0.4,-0.5,-1.2,-2.1,-2.5,-1.5,-0.7,-0.6,-0.8,-1.5,-2.3,-3,-1.9,-1,-1,-1.1,-1.9,-2.7]
  }
};

const design = {
  front: 0,
  bury: 1.6,
  tone: { wall: '746a5d', wall2: '7d7366', trim: '746a5d', base: '7b7165', roof: '7a6f61' },
  mat: { wall: 'stone_ashlar', wall2: 'stone_drywall', trim: 'stone_ashlar', base: 'stone_granite' },
  masses: [],
  parts: [
    {
      t: 'crag',
      at: [0,0],
      w: 19,
      d: 15,
      h: 5.6,
      shape: [1.1,1,0.92,0.82,0.72],
      rough: 0.2,
      beds: 3,
      seed: 4,
      color: '7b7165'
    },
    {
      t: 'crag',
      at: [-8.5,3],
      w: 9,
      d: 10,
      h: 4.6,
      shape: [1,0.95,0.75,0.45],
      rough: 0.25,
      seed: 8,
      color: '736a5f',
      detail: 0.6
    },
    {
      t: 'crag',
      at: [6.5,-9],
      w: 16,
      d: 13,
      h: 3.1,
      shape: [1.05,1,0.96,0.9],
      rough: 0.18,
      seed: 11,
      color: '7f7568',
      detail: 0.6
    },
    { t: 'prism', of: { rect: [0,0.2,11.4,4.6,0] }, y: 3.6, h: 5.4, inset: 0.75, slot: 'wall' },
    {
      t: 'wall',
      path: [[-4.6,0.9],[-1.4,0.9],[1.4,0.9],[3.2,0.9],[4.6,0.9]],
      y: 8.6,
      thick: 2.2,
      ragged: 0.07,
      step: 0.8,
      h: [15.4,14.8,12.4,9.6,3.4],
      holes: [
        { edge: 1, at: 1.5, w: 1.25, h: 1.25, sill: 2.4, head: 'flat' },
        { edge: 1, at: 0.8, w: 1.2, h: 1, sill: 10.2, head: 'flat' }
      ]
    },
    { t: 'box', at: [-4.2,23.4,0.9], size: [0.65,1.05,1.6], color: '746a5d', deg: 0 },
    { t: 'box', at: [-3,23.2,0.9], size: [0.65,1.05,1.6], color: '746a5d', deg: 0 },
    { t: 'box', at: [-1.8,23,0.9], size: [0.65,1.05,1.6], color: '746a5d', deg: 0 },
    { t: 'wall', path: [[-4,0],[-4.1,-4.6]], y: 8.4, thick: 1.6, ragged: 0.12, step: 0.8, h: [14.8,5] },
    {
      t: 'wall',
      path: [[-12.5,2.2],[-6,1.4]],
      y: 3,
      thick: 1.4,
      ragged: 0.18,
      step: 1,
      h: [6.8,10],
      slot: 'wall2',
      holes: [{"edge":0,"at":3.4,"w":1.7,"h":3,"sill":2.6,"head":"round"}]
    },
    { t: 'prism', of: { ring: [[-3,-15],[12,-14],[14,-7],[9,-3],[-2,-5]] }, y: -1, h: 4.6, inset: -0.001, slot: 'wall2' },
    {
      t: 'rods',
      color: '4a4a46',
      near: 2,
      lines: [
        [[-3,3.6,-15],[-3,4.7,-15],0.05],
        [[-1.6363636363636365,3.6,-14.909090909090908],[-1.6363636363636365,4.7,-14.909090909090908],0.05],
        [[-0.27272727272727293,3.6,-14.818181818181818],[-0.27272727272727293,4.7,-14.818181818181818],0.05],
        [[1.0909090909090908,3.6,-14.727272727272727],[1.0909090909090908,4.7,-14.727272727272727],0.05],
        [[2.454545454545454,3.6,-14.636363636363637],[2.454545454545454,4.7,-14.636363636363637],0.05],
        [[3.8181818181818183,3.6,-14.545454545454545],[3.8181818181818183,4.7,-14.545454545454545],0.05],
        [[5.181818181818182,3.6,-14.454545454545455],[5.181818181818182,4.7,-14.454545454545455],0.05],
        [[6.545454545454545,3.6,-14.363636363636363],[6.545454545454545,4.7,-14.363636363636363],0.05],
        [[7.909090909090908,3.6,-14.272727272727273],[7.909090909090908,4.7,-14.272727272727273],0.05],
        [[9.272727272727273,3.6,-14.181818181818182],[9.272727272727273,4.7,-14.181818181818182],0.05],
        [[10.636363636363637,3.6,-14.090909090909092],[10.636363636363637,4.7,-14.090909090909092],0.05],
        [[12,3.6,-14],[12,4.7,-14],0.05],
        [[-3,4.7,-15],[12,4.7,-14],0.06],
        [[-3,4.205,-15],[12,4.205,-14],0.05]
      ]
    },
    {
      t: 'rods',
      color: '4a4a46',
      near: 2,
      lines: [
        [[12,3.6,-14],[12,4.7,-14],0.05],
        [[12.4,3.6,-12.6],[12.4,4.7,-12.6],0.05],
        [[12.8,3.6,-11.2],[12.8,4.7,-11.2],0.05],
        [[13.2,3.6,-9.8],[13.2,4.7,-9.8],0.05],
        [[13.6,3.6,-8.4],[13.6,4.7,-8.4],0.05],
        [[14,3.6,-7],[14,4.7,-7],0.05],
        [[12,4.7,-14],[14,4.7,-7],0.06],
        [[12,4.205,-14],[14,4.205,-7],0.05]
      ]
    },
    {
      t: 'rods',
      color: '4a4a46',
      near: 2,
      lines: [
        [[-2,3.6,-5],[-2,4.7,-5],0.05],
        [[-2.142857142857143,3.6,-6.428571428571429],[-2.142857142857143,4.7,-6.428571428571429],0.05],
        [[-2.2857142857142856,3.6,-7.857142857142858],[-2.2857142857142856,4.7,-7.857142857142858],0.05],
        [[-2.4285714285714284,3.6,-9.285714285714285],[-2.4285714285714284,4.7,-9.285714285714285],0.05],
        [[-2.571428571428571,3.6,-10.714285714285715],[-2.571428571428571,4.7,-10.714285714285715],0.05],
        [[-2.7142857142857144,3.6,-12.142857142857142],[-2.7142857142857144,4.7,-12.142857142857142],0.05],
        [[-2.857142857142857,3.6,-13.571428571428571],[-2.857142857142857,4.7,-13.571428571428571],0.05],
        [[-3,3.6,-15],[-3,4.7,-15],0.05],
        [[-2,4.7,-5],[-3,4.7,-15],0.06],
        [[-2,4.205,-5],[-3,4.205,-15],0.05]
      ]
    },
    {
      t: 'wall',
      path: [[9.5,4],[10.5,14],[4,20.5]],
      thick: 1.3,
      ragged: 0.5,
      step: 1.8,
      h: [2,5.2,2.4],
      slot: 'wall2',
      holes: [{"edge":0,"at":6.4,"w":1.2,"h":1.7,"sill":1.1,"head":"round"}]
    }
  ]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
