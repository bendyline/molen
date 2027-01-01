// Our Lady of Peace Shrine: A tall stainless steel statue of the Virgin, veiled, with her hands held out, on a round stepped base inside a low planter with a hedge.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'our_lady_of_peace_shrine',
  title: 'Our Lady of Peace Shrine',
  anchor: [-121.97730131,37.38833982],
  heading: 0,
  description: 'A tall stainless steel statue of the Virgin, veiled, with her hands held out, on a round stepped base inside a low planter with a hedge.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'c9c2b4', trim: 'b4babd', base: 'b0a797', roof: '9a9a9a', metal: 'b4babd', wall2: '3f5a34' },
  mat: { wall: 'stone_ashlar', base: 'concrete_plain', trim: 'concrete_plain', wall2: 'concrete_plain' },
  masses: [
    {
      of: { circle: [0,0,3.6,16] },
      h: 0.35,
      face: 'blank',
      base: false,
      cornice: 'none',
      slot: 'base',
      roof: { type: 'flat', color: 'b0a797' }
    },
    {
      of: { circle: [0,0,2.6,16] },
      y: 0.35,
      h: 0.35,
      face: 'blank',
      base: false,
      cornice: 'none',
      slot: 'base',
      roof: { type: 'flat', color: 'bcb4a4' }
    },
    {
      of: { circle: [0,0,1.7,16] },
      y: 0.7,
      h: 0.45,
      face: 'blank',
      base: false,
      cornice: 'none',
      slot: 'base',
      color: '7d766a',
      roof: { type: 'flat', color: '8a8478' }
    }
  ],
  parts: [
    {
      t: 'turned',
      at: [0,0],
      n: 14,
      color: 'b4babd',
      slot: 'trim',
      layers: [[1.15,1.35],[1.5,1.2],[3.4,0.85],[5.2,0.72],[6.6,0.8],[7.6,0.92],[8.1,0.7],[8.4,0.3],[8.55,0.28]]
    },
    {
      t: 'turned',
      at: [0,0.12],
      n: 10,
      color: 'c3c8ca',
      slot: 'trim',
      layers: [[8.5,0.3],[8.8,0.46],[9.3,0.48],[9.65,0.3],[9.75,0.05]]
    },
    {
      t: 'turned',
      at: [0,-0.22],
      n: 10,
      color: '9ea5a9',
      slot: 'trim',
      layers: [[5.6,0.95],[7.6,0.85],[8.6,0.68],[9.4,0.62],[9.85,0.4],[10,0.05]]
    },
    {
      t: 'rods',
      color: 'b4babd',
      lines: [
        [[-0.7,7.7,0],[-1.25,6.2,0.3],0.34],
        [[-1.25,6.2,0.3],[-2.3,5.7,1],0.22],
        [[0.7,7.7,0],[1.2,6.1,0.3],0.34],
        [[1.2,6.1,0.3],[1.5,5.5,1.3],0.22]
      ]
    },
    {
      t: 'rods',
      color: '8f969a',
      lines: [
        [[-0.35,7.2,0.75],[-0.65,1.4,1.2],0.12],
        [[0.3,6.8,0.75],[0.45,1.4,1.22],0.12],
        [[-0.05,5,0.72],[0,1.3,1.3],0.1]
      ]
    },
    {
      t: 'boxes',
      slot: 'wall2',
      color: '3f5a34',
      at: [[2.556308187620807,0,3.2055090781189217,1.5,0.8,0.6,-38.57142857142858],[3.693972358399918,0,1.7789233303819885,1.5,0.8,0.6,-64.28571428571428],[4.1,0,2.5105259382520737e-16,1.5,0.8,0.6,90],[3.693972358399918,0,-1.778923330381988,1.5,0.8,0.6,-115.71428571428571],[2.5563081876208074,0,-3.2055090781189213,1.5,0.8,0.6,-141.42857142857142],[0.9123358292208894,0,-3.9972044399454765,1.5,0.8,0.6,-167.14285714285714],[-0.9123358292208885,0,-3.9972044399454765,1.5,0.8,0.6,-192.85714285714286],[-2.556308187620805,0,-3.2055090781189235,1.5,0.8,0.6,-218.57142857142853],[-3.6939723583999178,0,-1.778923330381989,1.5,0.8,0.6,-244.28571428571428],[-4.1,0,-7.531577814756221e-16,1.5,0.8,0.6,270],[-3.6939723583999187,0,1.7789233303819874,1.5,0.8,0.6,-295.7142857142857],[-2.556308187620808,0,3.2055090781189213,1.5,0.8,0.6,-321.42857142857144]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'b8324a',
      near: 2,
      at: [[-1,0.7,2,0.4,0.35,0.4],[0,0.7,2.15,0.4,0.45,0.4],[1,0.7,2,0.4,0.35,0.4]]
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
