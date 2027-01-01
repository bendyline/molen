// Istanbul Military Museum: The Harbiye Military Museum in Istanbul, in the long ranges of the former War Academy: pale cream stone with two tall storeys of round-arched windows over a basement, a central pedimented bay with a two-storey columned porch and a stair with a red carpet, low red tile roofs round several courts, and a fountain and old cannon in the gardens.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'istanbul_military_museum',
  title: 'Istanbul Military Museum',
  anchor: [28.98820965,41.04790915],
  heading: -71.147,
  description: 'The Harbiye Military Museum in Istanbul, in the long ranges of the former War Academy: pale cream stone with two tall storeys of round-arched windows over a basement, a central pedimented bay with a two-storey columned porch and a stair with a red carpet, low red tile roofs round several courts, and a fountain and old cannon in the gardens.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 0,
  tone: { wall: 'd8cfb6', trim: 'eeeadd', roof: '96503c', base: 'b9b09a', glass: '34424c', door: '7a3a2a' },
  mat: { wall: 'stucco', roof: 'tile_ceramic', trim: 'stone_limestone', base: 'stone_limestone' },
  masses: [
    {
      of: { ring: [[-87.8,-31.8],[87.1,-32],[87.1,-42.1],[-87.8,-42.1]] },
      h: 13,
      floors: [3,5,5],
      face: {
        style: 'arched',
        bay: 4,
        w: 1.7,
        h: 0.7,
        head: 'round',
        surround: 'arch',
        trim: 'eeeadd',
        frame: 'e8e4d8',
        lights: [2,3],
        rows: { "0": { style: 'arched', bay: 4, w: 1.3, h: 0.6, head: 'round', surround: 'flat' } }
      },
      base: { h: 0.8, out: 0.15 },
      courses: [1,2],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 17, over: 0.5 }
    },
    {
      of: { ring: [[-89.8,42.8],[89.1,43.4],[89.1,30],[-89.8,30]] },
      h: 13,
      floors: [3,5,5],
      face: {
        style: 'arched',
        bay: 4,
        w: 1.7,
        h: 0.7,
        head: 'round',
        surround: 'arch',
        trim: 'eeeadd',
        frame: 'e8e4d8',
        lights: [2,3],
        rows: { "0": { style: 'arched', bay: 4, w: 1.3, h: 0.6, head: 'round', surround: 'flat' } }
      },
      base: { h: 0.8, out: 0.15 },
      courses: [1,2],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 17, over: 0.5 }
    },
    {
      of: { ring: [[-119.6,22],[-116.4,34.5],[-89.6,34.7],[-89.6,-35.7],[-117,-35.7],[-119.6,-21.7]] },
      h: 13.6,
      floors: [3,5,5],
      face: {
        style: 'arched',
        bay: 4,
        w: 1.7,
        h: 0.7,
        head: 'round',
        surround: 'arch',
        trim: 'eeeadd',
        frame: 'e8e4d8',
        lights: [2,3],
        rows: { "0": { style: 'arched', bay: 4, w: 1.3, h: 0.6, head: 'round', surround: 'flat' } }
      },
      base: { h: 0.8, out: 0.15 },
      courses: [1,2],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 17, over: 0.5 }
    },
    {
      of: { ring: [[89.1,34.8],[116.2,34.8],[119.7,21.3],[119.6,-22.7],[116.5,-36.2],[89,-36.2]] },
      h: 13.6,
      floors: [3,5,5],
      face: {
        style: 'arched',
        bay: 4,
        w: 1.7,
        h: 0.7,
        head: 'round',
        surround: 'arch',
        trim: 'eeeadd',
        frame: 'e8e4d8',
        lights: [2,3],
        rows: { "0": { style: 'arched', bay: 4, w: 1.3, h: 0.6, head: 'round', surround: 'flat' } }
      },
      base: { h: 0.8, out: 0.15 },
      courses: [1,2],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 17, over: 0.5 }
    },
    {
      of: { ring: [[-72,30.2],[-48,30.2],[-48,-32],[-72,-32]] },
      h: 12.4,
      floors: [3,5,5],
      face: {
        style: 'arched',
        bay: 4,
        w: 1.7,
        h: 0.7,
        head: 'round',
        surround: 'arch',
        trim: 'eeeadd',
        frame: 'e8e4d8',
        lights: [2,3],
        rows: { "0": { style: 'arched', bay: 4, w: 1.3, h: 0.6, head: 'round', surround: 'flat' } }
      },
      base: { h: 0.8, out: 0.15 },
      courses: [1,2],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 17, over: 0.5 }
    },
    {
      of: { ring: [[52,30.2],[71,30.2],[71,-32],[52,-32]] },
      h: 12.4,
      floors: [3,5,5],
      face: {
        style: 'arched',
        bay: 4,
        w: 1.7,
        h: 0.7,
        head: 'round',
        surround: 'arch',
        trim: 'eeeadd',
        frame: 'e8e4d8',
        lights: [2,3],
        rows: { "0": { style: 'arched', bay: 4, w: 1.3, h: 0.6, head: 'round', surround: 'flat' } }
      },
      base: { h: 0.8, out: 0.15 },
      courses: [1,2],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 17, over: 0.5 }
    },
    {
      of: { ring: [[-48,-26],[52,-26],[52,-32],[-48,-32]] },
      h: 9.4,
      floors: [3,6],
      face: {
        style: 'arched',
        bay: 4,
        w: 1.7,
        h: 0.7,
        head: 'round',
        surround: 'arch',
        trim: 'eeeadd',
        frame: 'e8e4d8',
        lights: [2,3],
        rows: { "0": { style: 'arched', bay: 4, w: 1.3, h: 0.6, head: 'round', surround: 'flat' } }
      },
      base: { h: 0.8, out: 0.15 },
      courses: [1,2],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 17, over: 0.5 }
    },
    {
      of: { rect: [0,43.6,20,2.2,0] },
      h: 13.6,
      floors: [3,5,5.6],
      face: {
        style: 'arched',
        bay: 4,
        w: 1.7,
        h: 0.7,
        head: 'round',
        surround: 'arch',
        trim: 'eeeadd',
        frame: 'e8e4d8',
        lights: [2,3],
        rows: { "0": { style: 'arched', bay: 4, w: 1.3, h: 0.6, head: 'round', surround: 'flat' } }
      },
      base: { h: 0.8, out: 0.15 },
      courses: [1,2],
      cornice: 'classical',
      roof: { type: 'flat' },
      y: 0.02
    }
  ],
  parts: [
    { t: 'front', mass: 7, edge: 0, shape: 'triangle', w: 19, h: 4, thick: 0.6, out: 0.2, color: 'eeeadd' },
    { t: 'clock', mass: 7, edge: 0, y: 15, r: 0.7 },
    { t: 'box', at: [0,0,46.9], size: [13,3,4.4], color: 'd2c9b0', deg: 0 },
    { t: 'column', at: [-5.7,48.5], y: 3, h: 5, r: 0.42, order: 'square', color: 'eeeadd' },
    { t: 'column', at: [-2.1,48.5], y: 3, h: 5, r: 0.42, order: 'square', color: 'eeeadd' },
    { t: 'column', at: [2.1,48.5], y: 3, h: 5, r: 0.42, order: 'square', color: 'eeeadd' },
    { t: 'column', at: [5.7,48.5], y: 3, h: 5, r: 0.42, order: 'square', color: 'eeeadd' },
    { t: 'box', at: [0,8,46.9], size: [13.2,0.7,4.4], color: 'eeeadd', deg: 0 },
    {
      t: 'rods',
      color: 'eeeadd',
      near: 2,
      lines: [
        [[-6.4,8.7,49],[-6.4,9.799999999999999,49],0.09],
        [[-5.688888888888889,8.7,49],[-5.688888888888889,9.799999999999999,49],0.09],
        [[-4.977777777777778,8.7,49],[-4.977777777777778,9.799999999999999,49],0.09],
        [[-4.266666666666667,8.7,49],[-4.266666666666667,9.799999999999999,49],0.09],
        [[-3.555555555555556,8.7,49],[-3.555555555555556,9.799999999999999,49],0.09],
        [[-2.844444444444445,8.7,49],[-2.844444444444445,9.799999999999999,49],0.09],
        [[-2.133333333333333,8.7,49],[-2.133333333333333,9.799999999999999,49],0.09],
        [[-1.4222222222222225,8.7,49],[-1.4222222222222225,9.799999999999999,49],0.09],
        [[-0.7111111111111112,8.7,49],[-0.7111111111111112,9.799999999999999,49],0.09],
        [[0,8.7,49],[0,9.799999999999999,49],0.09],
        [[0.7111111111111104,8.7,49],[0.7111111111111104,9.799999999999999,49],0.09],
        [[1.4222222222222225,8.7,49],[1.4222222222222225,9.799999999999999,49],0.09],
        [[2.1333333333333346,8.7,49],[2.1333333333333346,9.799999999999999,49],0.09],
        [[2.844444444444445,8.7,49],[2.844444444444445,9.799999999999999,49],0.09],
        [[3.5555555555555554,8.7,49],[3.5555555555555554,9.799999999999999,49],0.09],
        [[4.266666666666666,8.7,49],[4.266666666666666,9.799999999999999,49],0.09],
        [[4.977777777777778,8.7,49],[4.977777777777778,9.799999999999999,49],0.09],
        [[5.68888888888889,8.7,49],[5.68888888888889,9.799999999999999,49],0.09],
        [[6.4,8.7,49],[6.4,9.799999999999999,49],0.09],
        [[-6.4,9.799999999999999,49],[6.4,9.799999999999999,49],0.108],
        [[-6.4,9.305,49],[6.4,9.305,49],0.09]
      ]
    },
    {
      t: 'rods',
      color: 'eeeadd',
      near: 2,
      lines: [
        [[-6.4,8.7,44.8],[-6.4,9.799999999999999,44.8],0.09],
        [[-6.4,8.7,45.5],[-6.4,9.799999999999999,45.5],0.09],
        [[-6.4,8.7,46.199999999999996],[-6.4,9.799999999999999,46.199999999999996],0.09],
        [[-6.4,8.7,46.9],[-6.4,9.799999999999999,46.9],0.09],
        [[-6.4,8.7,47.6],[-6.4,9.799999999999999,47.6],0.09],
        [[-6.4,8.7,48.3],[-6.4,9.799999999999999,48.3],0.09],
        [[-6.4,8.7,49],[-6.4,9.799999999999999,49],0.09],
        [[-6.4,9.799999999999999,44.8],[-6.4,9.799999999999999,49],0.108],
        [[-6.4,9.305,44.8],[-6.4,9.305,49],0.09]
      ]
    },
    {
      t: 'rods',
      color: 'eeeadd',
      near: 2,
      lines: [
        [[6.4,8.7,44.8],[6.4,9.799999999999999,44.8],0.09],
        [[6.4,8.7,45.5],[6.4,9.799999999999999,45.5],0.09],
        [[6.4,8.7,46.199999999999996],[6.4,9.799999999999999,46.199999999999996],0.09],
        [[6.4,8.7,46.9],[6.4,9.799999999999999,46.9],0.09],
        [[6.4,8.7,47.6],[6.4,9.799999999999999,47.6],0.09],
        [[6.4,8.7,48.3],[6.4,9.799999999999999,48.3],0.09],
        [[6.4,8.7,49],[6.4,9.799999999999999,49],0.09],
        [[6.4,9.799999999999999,44.8],[6.4,9.799999999999999,49],0.108],
        [[6.4,9.305,44.8],[6.4,9.305,49],0.09]
      ]
    },
    { t: 'door', mass: 7, edge: 0, w: 2.6, h: 4.4, y: 3, head: 'round', color: '6a2e22' },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'c9c1ab',
      faces: [
        [[-3,3,49.1],[3,3,49.1],[3,0.1,55],[-3,0.1,55]],
        [[-3,0,49.1],[-3,3,49.1],[-3,0.1,55]],
        [[3,0,49.1],[3,3,49.1],[3,0.1,55]]
      ]
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'a8362c',
      faces: [[[-1.4,3.06,49.1],[1.4,3.06,49.1],[1.4,0.16,55],[-1.4,0.16,55]]]
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'eeeadd',
      faces: [[[-3.25,0,49.1],[-3.25,3.9,49.1],[-3.25,1,55.4],[-3.25,0,55.4]]]
    },
    { t: 'sheet', slot: 'trim', color: 'eeeadd', faces: [[[3.25,0,49.1],[3.25,3.9,49.1],[3.25,1,55.4],[3.25,0,55.4]]] },
    { t: 'turned', at: [0,63], n: 8, slot: 'trim', color: 'cfc8b6', layers: [[0,4.6],[0.6,4.6],[0.62,4.2],[0.45,4.1]] },
    { t: 'turned', at: [0,63], n: 8, slot: 'glass', color: '6fa0a8', layers: [[0.3,4.15],[0.48,4.1],[0.49,0.4]] },
    {
      t: 'turned',
      at: [0,63],
      n: 10,
      slot: 'trim',
      color: 'd8d2c2',
      layers: [[0.4,0.5],[1.4,0.35],[1.55,1.2],[1.75,1.25],[1.8,0.2]]
    },
    { t: 'box', at: [100,0,-44], size: [2.6,4.4,0.5], color: 'e8e8e4', deg: 0 },
    { t: 'box', at: [100,3,-44.3], size: [1.2,1.1,0.08], color: 'b02c30', deg: 0, near: 1 },
    { t: 'sign', at: [100,-44.34], deg: 180, text: 'ASKERI\nMUZE', h: 0.45, y: 1.4, w: 2.2, color: 'a82428' },
    { t: 'rods', color: '34383a', lines: [[[106.2,1.2,-47],[111.4,2.6,-47],0.32],[[108,0.7,-48],[108,0.7,-46],0.55]] },
    { t: 'box', at: [108,0,-47], size: [3.2,0.5,2.4], color: '8a8478', deg: 0 },
    {
      t: 'rods',
      color: '34383a',
      lines: [[[90.2,1.2,-47],[95.4,2.8000000000000003,-47],0.32],[[92,0.7,-48],[92,0.7,-46],0.55]]
    },
    { t: 'box', at: [92,0,-47], size: [3.2,0.5,2.4], color: '8a8478', deg: 0 },
    { t: 'rods', color: '34383a', lines: [[[111.2,1.2,-44],[116.4,3,-44],0.32],[[113,0.7,-45],[113,0.7,-43],0.55]] },
    { t: 'box', at: [113,0,-44], size: [3.2,0.5,2.4], color: '8a8478', deg: 0 }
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
