// Bald Knob Cross: A very tall white paneled cross with a slightly tapering shaft on a dark stone foot, on the summit of Bald Knob.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'bald_knob_cross',
  title: 'Bald Knob Cross',
  anchor: [-89.34638867,37.55192814],
  heading: 0,
  description: 'A very tall white paneled cross with a slightly tapering shaft on a dark stone foot, on the summit of Bald Knob.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  masses: [],
  tone: { base: '8f8a7e', trim: 'cfccc3', metal: '3a3b36' },
  mat: { wall: 'metal_painted', base: 'stone_granite', trim: 'metal_painted' },
  parts: [
    {
      t: 'turned',
      at: [0,0],
      layers: [[0,4.695189027078676],[1.5,4.632054493044163]],
      color: '4a4c4e',
      slot: 'wall',
      n: 4,
      deg: 45
    },
    {
      t: 'turned',
      at: [0,0],
      layers: [[1.5,4.547201679301777],[3,4.484067145267264]],
      color: '6c6e70',
      slot: 'wall',
      n: 4,
      deg: 45
    },
    {
      t: 'turned',
      at: [0,0],
      layers: [[3,4.399214331524878],[33.6,3.1112698372208096]],
      color: 'e6e9ea',
      slot: 'wall',
      n: 4,
      deg: 45
    },
    { t: 'box', at: [0,20.2,0], size: [19.2,5,4.3], color: 'e6e9ea', slot: 'wall' },
    { t: 'box', at: [0,20.16,2.19], size: [19.3,0.18,0.1], color: 'c2c8cc', slot: 'trim' },
    { t: 'box', at: [0,25.06,2.19], size: [19.3,0.18,0.1], color: 'c2c8cc', slot: 'trim' },
    { t: 'box', at: [-9.55,20.2,2.19], size: [0.18,5,0.1], color: 'c2c8cc', slot: 'trim' },
    { t: 'box', at: [9.55,20.2,2.19], size: [0.18,5,0.1], color: 'c2c8cc', slot: 'trim' },
    { t: 'box', at: [0,22.66,2.175], size: [19.2,0.06,0.04], color: 'b4bbc0', slot: 'trim', near: 1 },
    { t: 'rods', lines: [[[-3,3,3],[-2.22,20.2,2.22],0.09],[[-2.22,25.2,2.22],[-2.22,33.6,2.22],0.09]], color: 'c2c8cc' },
    { t: 'rods', lines: [[[3,3,3],[2.22,20.2,2.22],0.09],[[2.22,25.2,2.22],[2.22,33.6,2.22],0.09]], color: 'c2c8cc' },
    { t: 'rods', lines: [[[0,3,3.13],[0,33.6,2.23],0.035]], color: 'b4bbc0', near: 1 },
    { t: 'box', at: [0,20.16,-2.19], size: [19.3,0.18,0.1], color: 'c2c8cc', slot: 'trim' },
    { t: 'box', at: [0,25.06,-2.19], size: [19.3,0.18,0.1], color: 'c2c8cc', slot: 'trim' },
    { t: 'box', at: [-9.55,20.2,-2.19], size: [0.18,5,0.1], color: 'c2c8cc', slot: 'trim' },
    { t: 'box', at: [9.55,20.2,-2.19], size: [0.18,5,0.1], color: 'c2c8cc', slot: 'trim' },
    { t: 'box', at: [0,22.66,-2.175], size: [19.2,0.06,0.04], color: 'b4bbc0', slot: 'trim', near: 1 },
    {
      t: 'rods',
      lines: [[[-3,3,-3],[-2.22,20.2,-2.22],0.09],[[-2.22,25.2,-2.22],[-2.22,33.6,-2.22],0.09]],
      color: 'c2c8cc'
    },
    { t: 'rods', lines: [[[3,3,-3],[2.22,20.2,-2.22],0.09],[[2.22,25.2,-2.22],[2.22,33.6,-2.22],0.09]], color: 'c2c8cc' },
    { t: 'rods', lines: [[[0,3,-3.13],[0,33.6,-2.23],0.035]], color: 'b4bbc0', near: 1 },
    {
      t: 'turned',
      at: [0,0],
      layers: [[7,4.259139845346971],[7.07,4.256193567092028]],
      color: 'b4bbc0',
      slot: 'wall',
      n: 4,
      deg: 45
    },
    {
      t: 'turned',
      at: [0,0],
      layers: [[11,4.090781087921603],[11.07,4.087834809666659]],
      color: 'b4bbc0',
      slot: 'wall',
      n: 4,
      deg: 45
    },
    {
      t: 'turned',
      at: [0,0],
      layers: [[15,3.9224223304962353],[15.07,3.919476052241291]],
      color: 'b4bbc0',
      slot: 'wall',
      n: 4,
      deg: 45
    },
    {
      t: 'turned',
      at: [0,0],
      layers: [[29.5,3.312121834829274],[29.57,3.30917555657433]],
      color: 'b4bbc0',
      slot: 'wall',
      n: 4,
      deg: 45
    },
    { t: 'box', at: [0,33.6,0], size: [4.7,0.2,4.7], color: 'c2c8cc', slot: 'trim' },
    { t: 'box', at: [0,33.8,0], size: [1.7,0.75,1.7], color: '9aa2a8', slot: 'trim' },
    { t: 'box', at: [0,34.55,0], size: [2,0.16,2], color: 'c2c8cc', slot: 'trim' },
    { t: 'rods', lines: [[[0,34.6,0],[0,38.2,0],0.07]], color: '55585a' },
    { t: 'box', at: [-6.2,0,2.6], size: [6.5,1.15,0.7], color: '8e8f8c', slot: 'base' },
    { t: 'rods', lines: [[[5.6,0,6.2],[5.6,9,6.2],0.045]], color: 'd9dcdd' },
    { t: 'box', at: [6.75,7.636,6.2], size: [2.2,1.364,0.03], color: 'a83a42', slot: 'trim' },
    {
      t: 'box',
      at: [6.75,8.610285714285714,6.2],
      size: [2.2,0.19485714285714287,0.05],
      color: 'ecebe6',
      slot: 'trim',
      near: 1
    },
    {
      t: 'box',
      at: [6.75,8.220571428571429,6.2],
      size: [2.2,0.19485714285714287,0.05],
      color: 'ecebe6',
      slot: 'trim',
      near: 1
    },
    {
      t: 'box',
      at: [6.75,7.830857142857143,6.2],
      size: [2.2,0.19485714285714287,0.05],
      color: 'ecebe6',
      slot: 'trim',
      near: 1
    },
    {
      t: 'box',
      at: [6.1339999999999995,8.220571428571429,6.2],
      size: [0.9680000000000001,0.7794285714285715,0.07],
      color: '2c3a66',
      slot: 'trim',
      near: 1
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
