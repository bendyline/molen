// The Cape May Bunker: Battery 223 at Cape May Point: a long, massive Second World War concrete casemate standing on the beach, with sloped roof edges and, at its ends, a dark recessed bay between two low side walls with slotted concrete boxes.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'cape_may_point_bunker',
  title: 'The Cape May Bunker',
  anchor: [-74.95557076,38.93156662],
  heading: -9.72757855,
  description: 'Battery 223 at Cape May Point: a long, massive Second World War concrete casemate standing on the beach, with sloped roof edges and, at its ends, a dark recessed bay between two low side walls with slotted concrete boxes.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'a39a85', trim: 'aea692', base: '8f8672', roof: '9a927f' },
  mat: { wall: 'concrete_plain', roof: 'gravel', trim: 'concrete_plain' },
  masses: [{"of":{"rect":[0,0,1,1,0]},"h":0.5,"hidden":true}],
  parts: [
    {
      t: 'prism',
      of: {
        ring: [[-16.8,14.6],[-22,12.1],[-22,4.1],[-16.2,3.9],[-16.3,1.8],[-13.9,1.7],[-14.3,-6.9],[-5,-7.4],[-5.5,-14.3],[-0.5,-14.4],[-0.5,-12],[11.8,-12.3],[12.3,1.5],[15.6,1.3],[15.9,4],[21.8,3.8],[22.1,11.6],[17.8,14.4]]
      },
      y: 0,
      h: 4.8,
      inset: 0.35,
      color: 'a39a85',
      top: '958d7a'
    },
    {
      t: 'prism',
      of: { ring: [[-19,12.8],[-19,5],[-12.5,4.2],[-12.5,-5.5],[10.5,-10.6],[11,4],[19,5],[19,12.4]] },
      y: 4.8,
      h: 2.1,
      inset: 1.5,
      color: 'aea692',
      top: '958d7a'
    },
    { t: 'box', at: [24.799999999999997,0,5.3], size: [5.800000000000001,3.1,2.3], color: 'a39a85', deg: 0 },
    { t: 'box', at: [27.75,1.5,5.3], size: [0.14,0.95,1.7], color: '2b2823', deg: 0, near: 1 },
    {
      t: 'sheet',
      color: 'aea692',
      faces: [
        [[21.9,3.1,4.75],[26.099999999999998,3.1,4.75],[21.9,6,4.75]],
        [[21.9,3.1,4.75],[21.9,6,4.75],[26.099999999999998,3.1,4.75]],
        [[21.9,3.1,5.85],[21.9,6,5.85],[26.099999999999998,3.1,5.85]],
        [[21.9,3.1,5.85],[26.099999999999998,3.1,5.85],[21.9,6,5.85]],
        [[21.9,6,4.75],[21.9,6,5.85],[26.099999999999998,3.1,5.85],[26.099999999999998,3.1,4.75]],
        [[21.9,6,4.75],[26.099999999999998,3.1,4.75],[26.099999999999998,3.1,5.85],[21.9,6,5.85]]
      ]
    },
    { t: 'box', at: [24.799999999999997,0,10.9], size: [5.800000000000001,3.1,2.3], color: 'a39a85', deg: 0 },
    { t: 'box', at: [27.75,1.5,10.9], size: [0.14,0.95,1.7], color: '2b2823', deg: 0, near: 1 },
    {
      t: 'sheet',
      color: 'aea692',
      faces: [
        [[21.9,3.1,10.35],[26.099999999999998,3.1,10.35],[21.9,6,10.35]],
        [[21.9,3.1,10.35],[21.9,6,10.35],[26.099999999999998,3.1,10.35]],
        [[21.9,3.1,11.450000000000001],[21.9,6,11.450000000000001],[26.099999999999998,3.1,11.450000000000001]],
        [[21.9,3.1,11.450000000000001],[26.099999999999998,3.1,11.450000000000001],[21.9,6,11.450000000000001]],
        [[21.9,6,10.35],[21.9,6,11.450000000000001],[26.099999999999998,3.1,11.450000000000001],[26.099999999999998,3.1,10.35]],
        [[21.9,6,10.35],[26.099999999999998,3.1,10.35],[26.099999999999998,3.1,11.450000000000001],[21.9,6,11.450000000000001]]
      ]
    },
    { t: 'box', at: [26.5,0,8.1], size: [0.6,2.1,3.4], color: '8d8270', deg: 0 },
    { t: 'box', at: [22,0.2,8.1], size: [0.2,4.8,3.3], color: '2b2823', deg: 0 },
    { t: 'box', at: [22.06,1.1,5.4], size: [0.1,1.7,2.2], color: '6d5a56', deg: 0, near: 2 },
    { t: 'box', at: [22.07,1.5,10.9], size: [0.1,1.2,1.8], color: 'c9c6bc', deg: 0, near: 2 },
    { t: 'box', at: [-24.700000000000003,0,5.3], size: [5.199999999999999,3.1,2.3], color: 'a39a85', deg: 0 },
    { t: 'box', at: [-27.35,1.5,5.3], size: [0.14,0.95,1.7], color: '2b2823', deg: 0, near: 1 },
    {
      t: 'sheet',
      color: 'aea692',
      faces: [
        [[-22.1,3.1,4.75],[-25.7,3.1,4.75],[-22.1,6,4.75]],
        [[-22.1,3.1,4.75],[-22.1,6,4.75],[-25.7,3.1,4.75]],
        [[-22.1,3.1,5.85],[-22.1,6,5.85],[-25.7,3.1,5.85]],
        [[-22.1,3.1,5.85],[-25.7,3.1,5.85],[-22.1,6,5.85]],
        [[-22.1,6,4.75],[-22.1,6,5.85],[-25.7,3.1,5.85],[-25.7,3.1,4.75]],
        [[-22.1,6,4.75],[-25.7,3.1,4.75],[-25.7,3.1,5.85],[-22.1,6,5.85]]
      ]
    },
    { t: 'box', at: [-24.700000000000003,0,10.9], size: [5.199999999999999,3.1,2.3], color: 'a39a85', deg: 0 },
    { t: 'box', at: [-27.35,1.5,10.9], size: [0.14,0.95,1.7], color: '2b2823', deg: 0, near: 1 },
    {
      t: 'sheet',
      color: 'aea692',
      faces: [
        [[-22.1,3.1,10.35],[-25.7,3.1,10.35],[-22.1,6,10.35]],
        [[-22.1,3.1,10.35],[-22.1,6,10.35],[-25.7,3.1,10.35]],
        [[-22.1,3.1,11.450000000000001],[-22.1,6,11.450000000000001],[-25.7,3.1,11.450000000000001]],
        [[-22.1,3.1,11.450000000000001],[-25.7,3.1,11.450000000000001],[-22.1,6,11.450000000000001]],
        [[-22.1,6,10.35],[-22.1,6,11.450000000000001],[-25.7,3.1,11.450000000000001],[-25.7,3.1,10.35]],
        [[-22.1,6,10.35],[-25.7,3.1,10.35],[-25.7,3.1,11.450000000000001],[-22.1,6,11.450000000000001]]
      ]
    },
    { t: 'box', at: [-26.1,0,8.1], size: [0.6,2.1,3.4], color: '8d8270', deg: 0 },
    { t: 'box', at: [-22.200000000000003,0.2,8.1], size: [0.2,4.8,3.3], color: '2b2823', deg: 0 },
    { t: 'box', at: [-22.26,1.1,5.4], size: [0.1,1.7,2.2], color: '6d5a56', deg: 0, near: 2 },
    { t: 'box', at: [-22.270000000000003,1.5,10.9], size: [0.1,1.2,1.8], color: 'c9c6bc', deg: 0, near: 2 }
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
