// Iloilo Customs House: The old Iloilo Customs House on Muelle Loney: a long white two-storey building with round-arched ground-floor openings, green hip roofs, a pedimented centre with a great arched window and a tall white clock tower with a balcony.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'iloilo_customs_house',
  title: 'Iloilo Customs House',
  anchor: [122.57216039,10.6941807],
  heading: 28.811,
  description: 'The old Iloilo Customs House on Muelle Loney: a long white two-storey building with round-arched ground-floor openings, green hip roofs, a pedimented centre with a great arched window and a tall white clock tower with a balcony.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 2,
  tone: { wall: 'e8e5dc', trim: 'f4f2ec', roof: '4f7a66', base: 'bdb8ad', glass: '2f373d', door: '3b332c' },
  mat: { wall: 'stucco', roof: 'metal_painted', trim: 'stucco' },
  masses: [
    {
      of: { rect: [-17.55,-0.04999999999999982,25.1,22.700000000000003,0] },
      h: 10,
      floors: [5.4,4.6],
      face: {
        style: 'georgian',
        bay: 3.6,
        w: 1.4,
        h: 0.5,
        lights: [2,3],
        rows: { "0": { style: 'arched', bay: 3.6, w: 2.1, h: 0.74, sillAt: 0.06 } }
      },
      base: { h: 0.5, out: 0.08 },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 22, over: 0.5 }
    },
    {
      of: { rect: [18.45,-0.04999999999999982,21.5,22.700000000000003,0] },
      y: 0.02,
      h: 10,
      floors: [5.4,4.6],
      face: {
        style: 'georgian',
        bay: 3.6,
        w: 1.4,
        h: 0.5,
        lights: [2,3],
        rows: { "0": { style: 'arched', bay: 3.6, w: 2.1, h: 0.74, sillAt: 0.06 } }
      },
      base: { h: 0.5, out: 0.08 },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 22, over: 0.5 }
    },
    {
      of: { rect: [1.35,-0.04999999999999982,12.899999999999999,26.700000000000003,0] },
      y: 0.04,
      h: 11.2,
      floors: [5.4,5.8],
      face: {
        style: 'georgian',
        bay: 3.2,
        w: 1.3,
        h: 0.45,
        lights: [2,3],
        rows: { "0": { style: 'arched', bay: 3.6, w: 2.1, h: 0.74, sillAt: 0.06 } }
      },
      faces: { "0": 'blank', "2": 'blank' },
      base: { h: 0.5, out: 0.08 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.4,
      dentils: true,
      roof: { type: 'gable', pitch: 20, dir: 90, over: 0.4, verge: 'coped', gableColor: 'e8e5dc' }
    }
  ],
  parts: [
    {
      t: 'window',
      mass: 2,
      edge: 0,
      u: 0.5,
      y: 5.9,
      w: 4.6,
      h: 4.4,
      head: 'round',
      surround: 'arch',
      frame: 'f4f2ec',
      lights: [6,5]
    },
    {
      t: 'window',
      mass: 2,
      edge: 0,
      x: 1.7,
      y: 6.4,
      w: 1.2,
      h: 2.6,
      head: 'flat',
      surround: 'flat',
      lights: [2,3],
      frame: 'eeeae0'
    },
    {
      t: 'window',
      mass: 2,
      edge: 0,
      x: 11.2,
      y: 6.4,
      w: 1.2,
      h: 2.6,
      head: 'flat',
      surround: 'flat',
      lights: [2,3],
      frame: 'eeeae0'
    },
    { t: 'door', mass: 2, edge: 0, u: 0.5, w: 2.8, h: 4, head: 'round' },
    { t: 'window', mass: 2, edge: 0, x: 2.2, y: 0.6, w: 2, h: 3.7, head: 'round', surround: 'arch', frame: '3b332c' },
    { t: 'window', mass: 2, edge: 0, x: 10.7, y: 0.6, w: 2, h: 3.7, head: 'round', surround: 'arch', frame: '3b332c' },
    { t: 'bands', mass: 2, edges: [0], ys: [5.2], h: 0.4, out: 0.3 },
    {
      t: 'window',
      mass: 2,
      edge: 2,
      u: 0.5,
      y: 5.9,
      w: 4.6,
      h: 4.4,
      head: 'round',
      surround: 'arch',
      frame: 'f4f2ec',
      lights: [6,5]
    },
    {
      t: 'window',
      mass: 2,
      edge: 2,
      x: 1.7,
      y: 6.4,
      w: 1.2,
      h: 2.6,
      head: 'flat',
      surround: 'flat',
      lights: [2,3],
      frame: 'eeeae0'
    },
    {
      t: 'window',
      mass: 2,
      edge: 2,
      x: 11.2,
      y: 6.4,
      w: 1.2,
      h: 2.6,
      head: 'flat',
      surround: 'flat',
      lights: [2,3],
      frame: 'eeeae0'
    },
    { t: 'door', mass: 2, edge: 2, u: 0.5, w: 2.8, h: 4, head: 'round' },
    { t: 'window', mass: 2, edge: 2, x: 2.2, y: 0.6, w: 2, h: 3.7, head: 'round', surround: 'arch', frame: '3b332c' },
    { t: 'window', mass: 2, edge: 2, x: 10.7, y: 0.6, w: 2, h: 3.7, head: 'round', surround: 'arch', frame: '3b332c' },
    { t: 'bands', mass: 2, edges: [2], ys: [5.2], h: 0.4, out: 0.3 },
    {
      t: 'tower',
      at: [1.3,0],
      w: 6.6,
      d: 6.6,
      y: 0.05,
      h: 24.5,
      stages: [2.4,0.9,1.5],
      shrink: 0.97,
      belfry: { n: 3, w: 0.95, h: 0.62, head: 'round' },
      cornice: 'classical',
      top: 'none'
    },
    { t: 'box', at: [1.3,24.5,0], size: [8,0.5,8], color: 'f4f2ec' },
    {
      t: 'rods',
      color: 'f4f2ec',
      lines: [
        [[-2.6,25.9,3.9],[5.2,25.9,3.9],0.06],
        [[-2.6,25.12,3.9],[5.2,25.12,3.9],0.045],
        [[-2.6,25,3.9],[-2.6,25.9,3.9],0.035],
        [[-1.7333333333333334,25,3.9],[-1.7333333333333334,25.9,3.9],0.035],
        [[-0.8666666666666667,25,3.9],[-0.8666666666666667,25.9,3.9],0.035],
        [[0,25,3.9],[0,25.9,3.9],0.035],
        [[0.8666666666666667,25,3.9],[0.8666666666666667,25.9,3.9],0.035],
        [[1.733333333333333,25,3.9],[1.733333333333333,25.9,3.9],0.035],
        [[2.6,25,3.9],[2.6,25.9,3.9],0.035],
        [[3.4666666666666672,25,3.9],[3.4666666666666672,25.9,3.9],0.035],
        [[4.333333333333334,25,3.9],[4.333333333333334,25.9,3.9],0.035],
        [[5.200000000000001,25,3.9],[5.200000000000001,25.9,3.9],0.035],
        [[5.2,25.9,3.9],[5.2,25.9,-3.9],0.06],
        [[5.2,25.12,3.9],[5.2,25.12,-3.9],0.045],
        [[5.2,25,3.9],[5.2,25.9,3.9],0.035],
        [[5.2,25,3.033333333333333],[5.2,25.9,3.033333333333333],0.035],
        [[5.2,25,2.1666666666666665],[5.2,25.9,2.1666666666666665],0.035],
        [[5.2,25,1.3000000000000003],[5.2,25.9,1.3000000000000003],0.035],
        [[5.2,25,0.4333333333333331],[5.2,25.9,0.4333333333333331],0.035],
        [[5.2,25,-0.4333333333333331],[5.2,25.9,-0.4333333333333331],0.035],
        [[5.2,25,-1.2999999999999994],[5.2,25.9,-1.2999999999999994],0.035],
        [[5.2,25,-2.1666666666666665],[5.2,25.9,-2.1666666666666665],0.035],
        [[5.2,25,-3.0333333333333337],[5.2,25.9,-3.0333333333333337],0.035],
        [[5.2,25,-3.900000000000001],[5.2,25.9,-3.900000000000001],0.035],
        [[5.2,25.9,-3.9],[-2.6,25.9,-3.9],0.06],
        [[5.2,25.12,-3.9],[-2.6,25.12,-3.9],0.045],
        [[5.2,25,-3.9],[5.2,25.9,-3.9],0.035],
        [[4.333333333333334,25,-3.9],[4.333333333333334,25.9,-3.9],0.035],
        [[3.466666666666667,25,-3.9],[3.466666666666667,25.9,-3.9],0.035],
        [[2.6,25,-3.9],[2.6,25.9,-3.9],0.035],
        [[1.7333333333333334,25,-3.9],[1.7333333333333334,25.9,-3.9],0.035],
        [[0.8666666666666671,25,-3.9],[0.8666666666666671,25.9,-3.9],0.035],
        [[0,25,-3.9],[0,25.9,-3.9],0.035],
        [[-0.8666666666666671,25,-3.9],[-0.8666666666666671,25.9,-3.9],0.035],
        [[-1.7333333333333334,25,-3.9],[-1.7333333333333334,25.9,-3.9],0.035],
        [[-2.6000000000000005,25,-3.9],[-2.6000000000000005,25.9,-3.9],0.035],
        [[-2.6,25.9,-3.9],[-2.6,25.9,3.9],0.06],
        [[-2.6,25.12,-3.9],[-2.6,25.12,3.9],0.045],
        [[-2.6,25,-3.9],[-2.6,25.9,-3.9],0.035],
        [[-2.6,25,-3.033333333333333],[-2.6,25.9,-3.033333333333333],0.035],
        [[-2.6,25,-2.1666666666666665],[-2.6,25.9,-2.1666666666666665],0.035],
        [[-2.6,25,-1.3000000000000003],[-2.6,25.9,-1.3000000000000003],0.035],
        [[-2.6,25,-0.4333333333333331],[-2.6,25.9,-0.4333333333333331],0.035],
        [[-2.6,25,0.4333333333333331],[-2.6,25.9,0.4333333333333331],0.035],
        [[-2.6,25,1.2999999999999994],[-2.6,25.9,1.2999999999999994],0.035],
        [[-2.6,25,2.1666666666666665],[-2.6,25.9,2.1666666666666665],0.035],
        [[-2.6,25,3.0333333333333337],[-2.6,25.9,3.0333333333333337],0.035],
        [[-2.6,25,3.900000000000001],[-2.6,25.9,3.900000000000001],0.035]
      ],
      near: 1
    },
    {
      t: 'tower',
      at: [1.3,0],
      w: 3.6,
      d: 3.6,
      y: 25,
      h: 4.6,
      stages: [1],
      belfry: { n: 1, w: 1.1, h: 0.7, head: 'round' },
      cornice: 'classical',
      top: 'dome',
      topH: 1.6,
      topColor: 'e8e5dc',
      finial: 'cross'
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
