// New Midleton Distillery: The working distillery behind the old one at Midleton: dark halls of the 1970s with a glazed still house in which large copper pot stills stand in view, a tall block with column stills, and rows of steel tanks.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'new_midleton_distillery',
  title: 'New Midleton Distillery',
  anchor: [-8.1648829,51.9144874],
  heading: 0.34878,
  description: 'The working distillery behind the old one at Midleton: dark halls of the 1970s with a glazed still house in which large copper pot stills stand in view, a tall block with column stills, and rows of steel tanks.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 1,
  ground: false,
  tone: {
    wall: '6c747a',
    wall2: 'a7adb0',
    trim: 'c9cccc',
    roof: '8c9092',
    base: '8f8b83',
    glass: '4d626e',
    door: '4a5054',
    metal: 'b5673f'
  },
  mat: { wall: 'metal_painted', wall2: 'metal_painted', trim: 'metal_painted', roof: 'membrane', base: 'concrete_plain' },
  masses: [
    {
      of: { ring: [[-29.7,-37.9],[-30,14],[6.7,14],[6.45,-48.35],[-4.2,-48.4],[-4.2,-46],[-22.9,-45]] },
      h: 11.5,
      floors: 2,
      face: { style: 'ribbon', bay: 6, h: 0.2, sillAt: 0.6 },
      base: { h: 1.2 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.7 }
    },
    {
      of: { ring: [[-30,13.8],[-30.05,28],[6.85,28],[6.8,13.8]] },
      h: 14.5,
      floors: 1,
      face: 'blank',
      color: '575f66',
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { ring: [[6.6,-3.8],[6.6,15.35],[22,14.8],[22,-3.85]] },
      h: 23,
      floors: 5,
      face: { style: 'ribbon', bay: 5, h: 0.22, sillAt: 0.5 },
      color: '525a60',
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.9 }
    },
    {
      of: { ring: [[21.8,-3.85],[21.8,14.8],[38.3,14.3],[38.3,-3.9]] },
      h: 4.6,
      floors: 1,
      slot: 'wall2',
      face: { style: 'ribbon', bay: 5, h: 0.26, sillAt: 0.5 },
      cornice: 'band',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [14.4,5.6,9,9,0] },
      y: 23,
      h: 4.5,
      floors: 1,
      face: 'blank',
      color: '666e74',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { ring: [[-30.1,27.9],[-30.1,39.8],[6.9,34.9],[6.85,27.9]] },
      y: 13,
      h: 1.5,
      floors: 1,
      face: 'blank',
      slot: 'trim',
      color: 'd7dada',
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { ring: [[-30.1,27.9],[-30.1,39.8],[6.9,34.9],[6.85,27.9]] },
      h: 0.9,
      floors: 1,
      face: 'blank',
      slot: 'base',
      base: false,
      roof: { type: 'flat', slot: 'base', color: 'b3aea4' }
    }
  ],
  parts: [
    {
      near: 1,
      t: 'turned',
      at: [-23.5,32.6],
      n: 14,
      slot: 'trim',
      color: 'b8653a',
      layers: [[0.9,2.2],[1.5,2.9],[3.4,3],[4.6,2.4],[5.6,1.35],[6.6,0.95],[9.4,0.62],[10.1,0.6],[10.15,0.05]]
    },
    {
      near: 1,
      t: 'rods',
      slot: 'trim',
      color: 'b8653a',
      lines: [
        [[-23.5,9.9,32.6],[-22.1,11,32.2],0.48],
        [[-22.1,11,32.2],[-19.1,9.2,30.4],0.4],
        [[-19.1,9.2,30.4],[-19.1,1,30.4],0.34]
      ]
    },
    {
      near: 1,
      t: 'turned',
      at: [-14,32.6],
      n: 14,
      slot: 'trim',
      color: 'b8653a',
      layers: [[0.9,2.2],[1.5,2.9],[3.4,3],[4.6,2.4],[5.6,1.35],[6.6,0.95],[9.4,0.62],[10.1,0.6],[10.15,0.05]]
    },
    {
      near: 1,
      t: 'rods',
      slot: 'trim',
      color: 'b8653a',
      lines: [
        [[-14,9.9,32.6],[-12.6,11,32.2],0.48],
        [[-12.6,11,32.2],[-9.6,9.2,30.4],0.4],
        [[-9.6,9.2,30.4],[-9.6,1,30.4],0.34]
      ]
    },
    {
      near: 1,
      t: 'turned',
      at: [-4.5,32.6],
      n: 14,
      slot: 'trim',
      color: 'b8653a',
      layers: [[0.9,2.2],[1.5,2.9],[3.4,3],[4.6,2.4],[5.6,1.35],[6.6,0.95],[9.4,0.62],[10.1,0.6],[10.15,0.05]]
    },
    {
      near: 1,
      t: 'rods',
      slot: 'trim',
      color: 'b8653a',
      lines: [
        [[-4.5,9.9,32.6],[-3.1,11,32.2],0.48],
        [[-3.1,11,32.2],[-0.09999999999999964,9.2,30.4],0.4],
        [[-0.09999999999999964,9.2,30.4],[-0.09999999999999964,1,30.4],0.34]
      ]
    },
    {
      near: 0,
      t: 'boxes',
      slot: 'trim',
      color: '3f474c',
      at: [[-29.9,0.9,39.6,0.34,12.1,0.34,-7.6],[-25.325,0.9,38.987500000000004,0.34,12.1,0.34,-7.6],[-20.75,0.9,38.375,0.34,12.1,0.34,-7.6],[-16.174999999999997,0.9,37.7625,0.34,12.1,0.34,-7.6],[-11.599999999999998,0.9,37.15,0.34,12.1,0.34,-7.6],[-7.024999999999999,0.9,36.5375,0.34,12.1,0.34,-7.6],[-2.4499999999999957,0.9,35.925000000000004,0.34,12.1,0.34,-7.6],[2.125,0.9,35.3125,0.34,12.1,0.34,-7.6],[6.700000000000003,0.9,34.7,0.34,12.1,0.34,-7.6]]
    },
    {
      near: 1,
      t: 'rods',
      slot: 'trim',
      color: '3f474c',
      lines: [[[-29.9,4.2,39.62],[6.7,4.2,34.72],0.1],[[-29.9,8.4,39.62],[6.7,8.4,34.72],0.1]]
    },
    {
      near: 2,
      t: 'rods',
      slot: 'trim',
      color: '3f474c',
      lines: [
        [[-29.9,0.9,39.55],[-29.9,13,39.55],0.05],
        [[-28.3628,0.9,39.344199999999994],[-28.3628,13,39.344199999999994],0.05],
        [[-26.862199999999998,0.9,39.143299999999996],[-26.862199999999998,13,39.143299999999996],0.05],
        [[-25.325,0.9,38.9375],[-25.325,13,38.9375],0.05],
        [[-23.787799999999997,0.9,38.7317],[-23.787799999999997,13,38.7317],0.05],
        [[-22.2872,0.9,38.5308],[-22.2872,13,38.5308],0.05],
        [[-20.75,0.9,38.324999999999996],[-20.75,13,38.324999999999996],0.05],
        [[-19.2128,0.9,38.1192],[-19.2128,13,38.1192],0.05],
        [[-17.712199999999996,0.9,37.918299999999995],[-17.712199999999996,13,37.918299999999995],0.05],
        [[-16.174999999999997,0.9,37.7125],[-16.174999999999997,13,37.7125],0.05],
        [[-14.637799999999999,0.9,37.506699999999995],[-14.637799999999999,13,37.506699999999995],0.05],
        [[-13.137199999999996,0.9,37.3058],[-13.137199999999996,13,37.3058],0.05],
        [[-11.599999999999998,0.9,37.099999999999994],[-11.599999999999998,13,37.099999999999994],0.05],
        [[-10.062799999999996,0.9,36.8942],[-10.062799999999996,13,36.8942],0.05],
        [[-8.5622,0.9,36.693299999999994],[-8.5622,13,36.693299999999994],0.05],
        [[-7.024999999999999,0.9,36.4875],[-7.024999999999999,13,36.4875],0.05],
        [[-5.4877999999999965,0.9,36.281699999999994],[-5.4877999999999965,13,36.281699999999994],0.05],
        [[-3.987199999999998,0.9,36.080799999999996],[-3.987199999999998,13,36.080799999999996],0.05],
        [[-2.4499999999999957,0.9,35.875],[-2.4499999999999957,13,35.875],0.05],
        [[-0.9127999999999972,0.9,35.6692],[-0.9127999999999972,13,35.6692],0.05],
        [[0.5878000000000014,0.9,35.4683],[0.5878000000000014,13,35.4683],0.05],
        [[2.125,0.9,35.262499999999996],[2.125,13,35.262499999999996],0.05],
        [[3.6622000000000057,0.9,35.0567],[3.6622000000000057,13,35.0567],0.05],
        [[5.162800000000004,0.9,34.855799999999995],[5.162800000000004,13,34.855799999999995],0.05],
        [[6.700000000000003,0.9,34.65],[6.700000000000003,13,34.65],0.05]
      ]
    },
    {
      near: 1,
      t: 'turned',
      at: [24.4,11.6],
      n: 10,
      slot: 'trim',
      color: 'b5673f',
      layers: [[4,0.95],[27,0.95],[27.6,0.1]]
    },
    {
      near: 1,
      t: 'turned',
      at: [24.4,8.2],
      n: 10,
      slot: 'trim',
      color: 'c6cbcc',
      layers: [[4,0.95],[24.5,0.95],[25.1,0.1]]
    },
    { near: 1, t: 'turned', at: [24.4,4.8], n: 10, slot: 'trim', color: 'c6cbcc', layers: [[4,0.8],[26,0.8],[26.6,0.1]] },
    { near: 1, t: 'turned', at: [24.4,1.8], n: 10, slot: 'trim', color: 'b5673f', layers: [[4,0.8],[21,0.8],[21.6,0.1]] },
    {
      near: 1,
      t: 'boxes',
      slot: 'trim',
      color: '7d8488',
      at: [[24,9,6.8,4,0.22,13],[24,13,6.8,4,0.22,13],[24,17,6.8,4,0.22,13],[24,21,6.8,4,0.22,13]]
    },
    { t: 'turned', at: [29.6,10.2], n: 10, slot: 'trim', color: 'd3d7d8', layers: [[4.5,2.45],[13.6,2.45],[15,0.3]] },
    { t: 'turned', at: [35,10.2], n: 10, slot: 'trim', color: 'd3d7d8', layers: [[4.5,2.45],[13.6,2.45],[15,0.3]] },
    { t: 'turned', at: [29.6,4.6], n: 10, slot: 'trim', color: 'd3d7d8', layers: [[4.5,2.45],[13.6,2.45],[15,0.3]] },
    { t: 'turned', at: [35,4.6], n: 10, slot: 'trim', color: 'd3d7d8', layers: [[4.5,2.45],[13.6,2.45],[15,0.3]] },
    { t: 'turned', at: [29.6,-0.9], n: 10, slot: 'trim', color: 'd3d7d8', layers: [[4.5,2.45],[13.6,2.45],[15,0.3]] },
    { t: 'turned', at: [35,-0.9], n: 10, slot: 'trim', color: 'd3d7d8', layers: [[4.5,2.45],[13.6,2.45],[15,0.3]] },
    { near: 1, t: 'turned', at: [-34.6,-8], n: 10, slot: 'trim', color: 'd3d7d8', layers: [[0,2.7],[12,2.7],[13.4,0.3]] },
    {
      near: 1,
      t: 'turned',
      at: [-34.6,-15],
      n: 10,
      slot: 'trim',
      color: 'd3d7d8',
      layers: [[0,2.7],[12,2.7],[13.4,0.3]]
    },
    {
      near: 1,
      t: 'turned',
      at: [-34.6,-22],
      n: 10,
      slot: 'trim',
      color: 'd3d7d8',
      layers: [[0,2.7],[12,2.7],[13.4,0.3]]
    },
    { t: 'turned', at: [-6,-30], n: 10, slot: 'trim', color: 'c2c6c7', layers: [[11,0.8],[31,0.7],[31.05,0.05]] },
    {
      near: 1,
      t: 'boxes',
      slot: 'wall2',
      color: 'a7adb0',
      at: [[-20,11.6,-30,9,2.6,7],[-20,11.6,-12,9,2.6,9],[-6,11.6,-14,6,2,8],[-4,11.6,4,7,2.2,7]]
    },
    {
      near: 1,
      t: 'rods',
      slot: 'trim',
      color: 'c6cbcc',
      lines: [
        [[-34.6,11,-8],[-29,12.6,-8],0.3],
        [[-34.6,11,-22],[-29,12.6,-22],0.3],
        [[22,14.2,13],[36,14.2,13],0.28],
        [[22,14.8,1.9],[36,14.8,1.9],0.28]
      ]
    },
    { t: 'door', mass: 0, edge: 0, u: 0.2, w: 4.4, h: 4.6, color: '4a5054' },
    { t: 'door', mass: 0, edge: 0, u: 0.32, w: 4.4, h: 4.6, color: '4a5054' }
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
