// MALBA: MALBA in Buenos Aires: stacked blank volumes of pale limestone panels, a big cantilevered block with the museum lettering over a recessed glass entrance up wide steps, and a taller stone tower block beside it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'malba',
  title: 'MALBA',
  anchor: [-58.40342213,-34.57689079],
  heading: -65.854,
  description: 'MALBA in Buenos Aires: stacked blank volumes of pale limestone panels, a big cantilevered block with the museum lettering over a recessed glass entrance up wide steps, and a taller stone tower block beside it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-25.33,-12.91],[-33.86,-11.51],[-34,8.23],[-34.15,8.29],[-34.08,19.85],[24.3,18.47],[24.3,10.65],[29.4,12.41],[33.89,-2.81],[-22.73,-19.73]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  tone: { wall: 'cbc3b4', trim: 'd8d2c6', roof: '9a978f', base: 'a8a192', glass: '304650', door: '2a3438' },
  mat: { wall: 'stone_limestone', roof: 'membrane', base: 'stone_limestone', trim: 'stone_limestone' },
  masses: [
    { of: 'plan', grow: -2.5, h: 6, floors: 1, face: { style: 'curtain', bay: 2.6 }, roof: { type: 'none' } },
    {
      of: { rect: [-19.9,8.3,27.799999999999997,22.6,0] },
      y: 6,
      h: 7.6,
      floors: 1,
      face: 'blank',
      courses: false,
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { rect: [-26.8,-8.25,13.600000000000001,10.5,0] },
      y: 0,
      h: 19,
      floors: 1,
      face: 'blank',
      courses: false,
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { rect: [-12,-10,16,14,0] },
      y: 6,
      h: 9.4,
      floors: 1,
      face: 'blank',
      courses: false,
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { rect: [9,4.699999999999999,30,27.4,0] },
      y: 6,
      h: 5.4,
      floors: 1,
      face: 'blank',
      courses: false,
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { rect: [18,5.5,28,13,0] },
      y: 6.05,
      h: 4,
      floors: 1,
      face: 'blank',
      courses: false,
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { rect: [5,-6.5,18,11,0] },
      y: 11.4,
      h: 3.4,
      floors: 1,
      face: { style: 'curtain', bay: 2 },
      roof: { type: 'flat', parapet: 0.3 }
    }
  ],
  parts: [
    { t: 'box', at: [-33.9,13.2,-5], size: [0.14,0.9,1.6], slot: 'glass' },
    { t: 'box', at: [-33.9,13.2,-2.5999999999999996], size: [0.14,0.9,1.6], slot: 'glass' },
    { t: 'box', at: [-33.9,13.2,-0.20000000000000018], size: [0.14,0.9,1.6], slot: 'glass' },
    { t: 'box', at: [-33.9,13.2,2.2], size: [0.14,0.9,1.6], slot: 'glass' },
    { t: 'box', at: [-33.75,10,-8], size: [0.16,1.4,8], slot: 'glass', color: '2c363c' },
    { t: 'steps', mass: 0, edge: 1, x: 19.7, n: 6, w: 20, h: 1.4, out: 4 },
    {
      t: 'turned',
      at: [-37,-9],
      n: 16,
      slot: 'trim',
      color: 'b8c4cc',
      layers: [[1.4,0.4],[1.9,1.6],[2.8,2.3],[3.7,2.55],[4.6,2.3],[5.5,1.6],[6,0.4]]
    },
    { t: 'box', at: [-37,0,-9], size: [0.6,1.5,0.6], slot: 'trim', color: '888880' }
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
