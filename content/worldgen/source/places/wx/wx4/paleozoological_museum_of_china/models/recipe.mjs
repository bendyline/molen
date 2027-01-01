// Paleozoological Museum of China: Paleozoological Museum: a pink rendered block with square white-framed windows, a curved glass front over the entrance, stepped grey stone blocks beside it and a dinosaur figure in front.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'paleozoological_museum_of_china',
  title: 'Paleozoological Museum of China',
  anchor: [116.32787785,39.93598233],
  heading: -3.521,
  description: 'Paleozoological Museum: a pink rendered block with square white-framed windows, a curved glass front over the entrance, stepped grey stone blocks beside it and a dinosaur figure in front.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-33.01,31.99],[32.37,31.89],[32.69,15.63],[29.23,15.87],[28.23,-16.31],[31.69,-16.56],[29.91,-32.48],[12.55,-26.22],[9.21,-31.46],[1.45,-28.5],[0.23,-30.87],[-4.05,-32.28],[-6.59,-31.98],[-9.87,-30.8],[-13.21,-28.72],[-14.52,-26.05],[-14.52,-22.37],[-19.9,-20.64],[-17.69,-15.47],[-32.48,-10.17]]
    }
  ],
  parts: []
};

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'd3a48c', trim: 'e6e2da', roof: '96938c', glass: '48606a', base: '7b7c7e' },
  mat: { wall: 'stucco', roof: 'membrane', base: 'stone_granite' },
  masses: [
    {
      of: 'plan',
      h: 20,
      floors: 5,
      face: { style: 'modern', bay: 4.6, w: 2.3, h: 0.55, lights: [2,2], surround: 'flat' },
      faces: { "0": { style: 'modern', bay: 5, w: 2.4, h: 0.55, lights: [3,2], surround: 'flat' } },
      cornice: 'band',
      base: { h: 0.5 },
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [17.2,35.2,8.4,6] },
      h: 7.6,
      slot: 'base',
      face: 'blank',
      base: false,
      roof: { type: 'flat', parapet: 0.3 },
      y: 0.02
    },
    {
      of: { rect: [21.4,34.6,8,4.8] },
      h: 12.4,
      slot: 'base',
      face: 'blank',
      base: false,
      roof: { type: 'flat', parapet: 0.3 },
      y: 0.02
    },
    {
      of: { rect: [25.8,33.8,7.4,3.4] },
      h: 18,
      slot: 'base',
      face: 'blank',
      base: false,
      roof: { type: 'flat', parapet: 0.3 },
      y: 0.02
    },
    { of: { rect: [-3,-8,30,17] }, y: 20, h: 1.2, face: 'blank', roof: { type: 'gable', pitch: 18 }, color: '6f8790' }
  ],
  parts: [
    {
      t: 'sheet',
      one: false,
      slot: 'glass',
      faces: [
        [[-13,0.1,32.35],[-10.4,0.1,32.35],[-10.4,2.67,32.35],[-13,0.2,32.35]],
        [[-10.4,0.1,32.35],[-7.8,0.1,32.35],[-7.8,5.08,32.35],[-10.4,2.67,32.35]],
        [[-7.8,0.1,32.35],[-5.2,0.1,32.35],[-5.2,7.37,32.35],[-7.8,5.08,32.35]],
        [[-5.2,0.1,32.35],[-2.6,0.1,32.35],[-2.6,9.49,32.35],[-5.2,7.37,32.35]],
        [[-2.6,0.1,32.35],[0,0.1,32.35],[0,11.37,32.35],[-2.6,9.49,32.35]],
        [[0,0.1,32.35],[2.6,0.1,32.35],[2.6,12.98,32.35],[0,11.37,32.35]],
        [[2.6,0.1,32.35],[5.2,0.1,32.35],[5.2,14.28,32.35],[2.6,12.98,32.35]],
        [[5.2,0.1,32.35],[7.8,0.1,32.35],[7.8,15.23,32.35],[5.2,14.28,32.35]],
        [[7.8,0.1,32.35],[10.4,0.1,32.35],[10.4,15.81,32.35],[7.8,15.23,32.35]],
        [[10.4,0.1,32.35],[13,0.1,32.35],[13,16,32.35],[10.4,15.81,32.35]]
      ]
    },
    {
      t: 'rods',
      color: 'd9ddde',
      lines: [
        [[-10.4,2.4,32.47],[13,2.4,32.47],0.07],
        [[-7.8,4.8,32.47],[13,4.8,32.47],0.07],
        [[-5.2,7.199999999999999,32.47],[13,7.199999999999999,32.47],0.07],
        [[0,9.6,32.47],[13,9.6,32.47],0.07],
        [[2.6,12,32.47],[13,12,32.47],0.07],
        [[7.8,14.4,32.47],[13,14.4,32.47],0.07],
        [[-10.4,0.1,32.47],[-10.4,2.67,32.47],0.07],
        [[-7.800000000000001,0.1,32.47],[-7.800000000000001,5.08,32.47],0.07],
        [[-5.200000000000001,0.1,32.47],[-5.200000000000001,7.37,32.47],0.07],
        [[-2.600000000000001,0.1,32.47],[-2.600000000000001,9.49,32.47],0.07],
        [[-8.881784197001252e-16,0.1,32.47],[-8.881784197001252e-16,11.37,32.47],0.07],
        [[2.599999999999999,0.1,32.47],[2.599999999999999,12.98,32.47],0.07],
        [[5.199999999999999,0.1,32.47],[5.199999999999999,14.28,32.47],0.07],
        [[7.799999999999999,0.1,32.47],[7.799999999999999,15.23,32.47],0.07],
        [[10.399999999999999,0.1,32.47],[10.399999999999999,15.81,32.47],0.07],
        [[12.999999999999998,0.1,32.47],[12.999999999999998,16,32.47],0.07]
      ],
      near: 1
    },
    {
      t: 'rods',
      color: 'e6e2da',
      lines: [
        [[-13,0.2,32.5],[-10.4,2.67,32.5],0.45],
        [[-10.4,2.67,32.5],[-7.8,5.08,32.5],0.45],
        [[-7.8,5.08,32.5],[-5.2,7.37,32.5],0.45],
        [[-5.2,7.37,32.5],[-2.6,9.49,32.5],0.45],
        [[-2.6,9.49,32.5],[0,11.37,32.5],0.45],
        [[0,11.37,32.5],[2.6,12.98,32.5],0.45],
        [[2.6,12.98,32.5],[5.2,14.28,32.5],0.45],
        [[5.2,14.28,32.5],[7.8,15.23,32.5],0.45],
        [[7.8,15.23,32.5],[10.4,15.81,32.5],0.45],
        [[10.4,15.81,32.5],[13,16,32.5],0.45]
      ]
    },
    {
      t: 'boxes',
      color: '2d3033',
      at: [[16,5.6,38.25,4.2,0.6,0.12],[20.5,10.4,37.05,4.2,0.6,0.12],[25.8,15.6,35.55,3.6,0.6,0.12]]
    },
    { t: 'box', color: 'b9bcbf', at: [0.5,3.6,34.2], size: [9.5,1.6,3] },
    { t: 'box', color: 'a8362c', at: [0.5,2.7,35.3], size: [8,0.7,0.15] },
    { t: 'boxes', color: 'b9bcbf', at: [[-3.6,0,35.4,0.3,3.6,0.3],[4.6,0,35.4,0.3,3.6,0.3]] },
    { t: 'boxes', slot: 'glass', at: [[-1.5,0,32.55,2.6,2.7,0.2],[2.5,0,32.55,2.6,2.7,0.2]] },
    {
      t: 'sculpt',
      at: [-19,37],
      deg: 20,
      h: 6,
      tall: 6,
      color: 'b9ad86',
      slot: 'paint',
      detail: 1.4,
      shapes: [
        { limb: [[0,2.6,-0.8,0.75],[0,3,0.6,0.85],[0,4.4,1.7,0.45],[0,5.2,2.1,0.4]] },
        { limb: [[0,2.7,-1.2,0.55],[0,2.5,-2.8,0.28],[0,2.3,-4.4,0.08]] },
        { limb: [[0,5.3,2.1,0.5],[0,5.3,3.1,0.38],[0,5.15,3.8,0.2]], k: 0.1 },
        { limb: [[0,4.8,2.3,0.22],[0,4.4,3.5,0.13]], k: 0.05 },
        { limb: [[0.6,2.6,-0.4,0.45],[0.75,1.4,0.2,0.28],[0.75,0.15,-0.2,0.18],[0.75,0.1,0.6,0.14]], mirror: true },
        { limb: [[0.55,3.2,1.2,0.14],[0.7,2.7,1.9,0.1]], mirror: true }
      ]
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
