// Finnvær Lighthouse: Finnvær Lighthouse off Frøya: the old station, a white two-storey gabled house with a red lantern on its roof and low white outhouses, and a small modern white concrete beacon with two black bands and a red cap on the bare rock south-west of it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'finnv_r_lighthouse',
  title: 'Finnvær Lighthouse',
  anchor: [9.1105556,64.0688889],
  heading: 0,
  description: 'Finnvær Lighthouse off Frøya: the old station, a white two-storey gabled house with a red lantern on its roof and low white outhouses, and a small modern white concrete beacon with two black bands and a red cap on the bare rock south-west of it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: 'efeee9', trim: 'e8e6de', roof: '77797a', base: 'aaa598', glass: '303c45', door: '8c332c' },
  mat: { wall: 'concrete_plain', trim: 'wood_painted_lap', roof: 'slate', base: 'stone_granite' },
  masses: [
    {
      of: { ring: [[25.03,-45.54],[31.16,-36.4],[23.85,-31.57],[17.72,-40.71]] },
      h: 5.4,
      color: 'e9e7e0',
      floors: 2,
      face: { style: 'cottage', bay: 3, w: 0.95, h: 0.48, lights: [2,2], surround: 'flat', trim: 'd8d4ca' },
      base: { h: 0.4 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 36, dir: 56, over: 0.3, color: '77797a', maxGable: 20 }
    },
    {
      of: { ring: [[8.05,-34.97],[17.19,-32.49],[15.5,-26.22],[6.49,-28.7]] },
      h: 2.8,
      color: 'eceae3',
      floors: 1,
      face: { style: 'cottage', bay: 3, w: 0.95, h: 0.48, lights: [2,2], surround: 'flat', trim: 'd8d4ca' },
      base: { h: 0.4 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 30, over: 0.3, color: '77797a', maxGable: 20 }
    },
    {
      of: { ring: [[10.93,-45.8],[17.72,-50.37],[20.85,-45.67],[14.19,-41.1]] },
      h: 3.4,
      color: 'd9d7d0',
      floors: 1,
      face: { style: 'cottage', bay: 3, w: 0.95, h: 0.48, lights: [2,2], surround: 'flat', trim: 'd8d4ca' },
      base: { h: 0.4 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 34, over: 0.3, color: '77797a', maxGable: 20 }
    }
  ],
  parts: [
    {
      t: 'beacon',
      at: [0,0],
      h: 7.6,
      r: 1.45,
      top: 1.38,
      color: 'efeee9',
      marks: [[2,3.4,"222427"],[4.8,6.2,"222427"]],
      door: { deg: 0, w: 0.7, h: 1.8 },
      windows: false,
      gallery: { out: 0.45, style: 'plain', color: 'e8e7e1', deck: 'efeee9', rail: 'solid' },
      lantern: { r: 0.95, h: 0.8, sill: 0.25, n: 8, color: 'a5352c', roof: 'a5352c', top: 'dome', rise: 0.75, ball: 0.18 }
    },
    {
      t: 'beacon',
      at: [25.46,-37.02],
      y: 7.4,
      h: 2.2,
      r: 1.5,
      top: 1.5,
      n: 4,
      deg: 34,
      color: 'e9e7e0',
      door: false,
      windows: false,
      gallery: { out: 0.4, style: 'plain', color: '8c2f28' },
      iron: '8c2f28',
      lantern: { r: 1.15, h: 1.4, sill: 0.4, n: 8, color: '8c2f28', roof: 'a5352c', top: 'dome', rise: 0.9, vane: true }
    },
    { t: 'rods', slot: 'trim', color: 'e8e7e1', lines: [[[23.73,7.5,-39.6],[23.73,13.5,-39.6],0.22]] },
    { t: 'turned', at: [31.5,-32], n: 14, slot: 'trim', color: 'a5352c', layers: [[0,1],[3,1],[3.02,0]] },
    { t: 'rods', slot: 'trim', color: 'd8d8d4', near: 1, lines: [[[37,0,-35],[37,9,-35],0.07]] },
    {
      t: 'rods',
      slot: 'trim',
      color: '6d6f70',
      near: 1,
      lines: [
        [[2.6,0,-0.6],[2.6,2.2,-1.4],0.08],
        [[3.5,0,-0.6],[3.5,2.2,-1.4],0.08],
        [[4.4,0,-0.6],[4.4,2.2,-1.4],0.08],
        [[5.300000000000001,0,-0.6],[5.300000000000001,2.2,-1.4],0.08],
        [[6.2,0,-0.6],[6.2,2.2,-1.4],0.08],
        [[2.6,0.7,-0.85],[6.2,0.7,-0.85],0.06],
        [[2.6,1.4,-1.1],[6.2,1.4,-1.1],0.06],
        [[2.6,2.1,-1.36],[6.2,2.1,-1.36],0.06]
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
