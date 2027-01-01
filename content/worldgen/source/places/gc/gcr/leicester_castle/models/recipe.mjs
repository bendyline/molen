// Leicester Castle: Great Hall of Leicester Castle, a medieval aisled hall that served as a courthouse until the twentieth century. Its front of the 1690s is one tall storey of red brick with three white cross windows on each side of a pedimented middle bay, under a broad slate roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'leicester_castle',
  title: 'Leicester Castle',
  anchor: [-1.14119,52.6323],
  heading: 5,
  description: 'Great Hall of Leicester Castle, a medieval aisled hall that served as a courthouse until the twentieth century. Its front of the 1690s is one tall storey of red brick with three white cross windows on each side of a pedimented middle bay, under a broad slate roof.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-9.6,-23.29],[-8.16,3.5],[-14.68,3.89],[-14.33,9.87],[-2.75,9.22],[3.23,25.62],[14.69,21.34],[8.25,3.9],[8.12,2.45],[9.75,2.31],[8.14,-24.29]]
    }
  ],
  parts: [],
  ground: {
    x: -19,
    z: -28.5,
    step: 6,
    nx: 8,
    h: [-1.5,-0.8,-0.2,0.3,0.6,0.8,0.9,1,-1.5,-0.7,-0.2,0.3,0.6,0.8,0.9,1,-1.5,-0.8,-0.2,0.3,0.6,0.8,0.9,1,-1.7,-0.9,-0.4,0.2,0.5,0.7,0.9,0.9,-1.8,-1.1,-0.5,0.1,0.4,0.7,0.8,1,-2,-1.3,-0.7,-0.1,0.3,0.7,0.9,1,-2.3,-1.6,-0.9,-0.3,0.2,0.6,0.9,1.2,-2.5,-1.8,-1.1,-0.5,0.1,0.7,1,1.4,-2.7,-2,-1.3,-0.6,0,0.7,1.2,1.6,-2.9,-2.2,-1.5,-0.7,0,0.8,1.3,1.9,-3.1,-2.4,-1.7,-0.8,0,0.8,1.5,2]
  }
};

const design = {
  front: 9,
  tone: { wall: 'a85e46', wall2: 'b8a68c', roof: '596067', trim: 'd8ccb4', base: 'a3937b', glass: '39464e', door: '4a3226' },
  mat: { wall: 'brick', wall2: 'stone_sandstone', roof: 'slate', trim: 'stone_limestone', base: 'stone_sandstone' },
  masses: [
    {
      of: { ring: [[-9.6,-23.3],[-8.1,4.6],[8.2,4.6],[9.8,2.3],[8.1,-24.3]] },
      h: 6,
      floors: 1,
      face: 'blank',
      faces: { "1": { style: 'cottage', bay: 5, w: 1.2 }, "4": 'blank' },
      base: { h: 0.9 },
      cornice: 'simple',
      corniceScale: 0.7,
      roof: { type: 'gable', dir: 90, pitch: 35, over: 0.3, gableColor: 'a85e46', maxGable: 24 }
    },
    {
      of: { ring: [[-2.75,9.3],[3.2,25.6],[14.7,21.3],[8.3,3.5],[-4,3.5]] },
      h: 7,
      floors: 2,
      face: { style: 'georgian', bay: 3.6, w: 1.2, lights: [3,4] },
      base: { h: 0.7 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 36, over: 0.3 }
    },
    {
      of: { rect: [-9.6,6.6,9.6,6,-3.5] },
      h: 4.6,
      floors: 1,
      face: { style: 'georgian', bay: 3.2, w: 1.1 },
      base: { h: 0.6 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 34, over: 0.3 }
    },
    { of: 'plan', h: 1, hidden: true }
  ],
  parts: [
    {
      t: 'window',
      mass: 0,
      edge: 3,
      x: 2.6000000000000014,
      y: 1.5,
      w: 1.5,
      h: 3.7,
      head: 'flat',
      lights: [2,2],
      surround: 'flat',
      frame: 'f1eee6',
      trim: 'f1eee6'
    },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      x: 5.800000000000001,
      y: 1.5,
      w: 1.5,
      h: 3.7,
      head: 'flat',
      lights: [2,2],
      surround: 'flat',
      frame: 'f1eee6',
      trim: 'f1eee6'
    },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      x: 8.9,
      y: 1.5,
      w: 1.5,
      h: 3.7,
      head: 'flat',
      lights: [2,2],
      surround: 'flat',
      frame: 'f1eee6',
      trim: 'f1eee6'
    },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      x: 17.700000000000003,
      y: 1.5,
      w: 1.5,
      h: 3.7,
      head: 'flat',
      lights: [2,2],
      surround: 'flat',
      frame: 'f1eee6',
      trim: 'f1eee6'
    },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      x: 20.8,
      y: 1.5,
      w: 1.5,
      h: 3.7,
      head: 'flat',
      lights: [2,2],
      surround: 'flat',
      frame: 'f1eee6',
      trim: 'f1eee6'
    },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      x: 24,
      y: 1.5,
      w: 1.5,
      h: 3.7,
      head: 'flat',
      lights: [2,2],
      surround: 'flat',
      frame: 'f1eee6',
      trim: 'f1eee6'
    },
    { t: 'front', mass: 0, edge: 3, x: 13.3, w: 6.4, h: 3.9, thick: 1.2, shape: 'triangle', out: 0.15 },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      x: 13.3,
      y: 4.35,
      w: 1.3,
      h: 2.9,
      d: 0.2,
      head: 'round',
      lights: [2,4],
      surround: 'arch',
      frame: 'f1eee6',
      trim: 'f1eee6'
    },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      x: 12.05,
      y: 4.35,
      w: 0.75,
      h: 1.9,
      d: 0.2,
      head: 'flat',
      lights: [1,3],
      surround: 'flat',
      frame: 'f1eee6',
      trim: 'f1eee6'
    },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      x: 14.55,
      y: 4.35,
      w: 0.75,
      h: 1.9,
      d: 0.2,
      head: 'flat',
      lights: [1,3],
      surround: 'flat',
      frame: 'f1eee6',
      trim: 'f1eee6'
    },
    {
      t: 'portal',
      mass: 0,
      edge: 3,
      x: 13.3,
      w: 3.1,
      h: 3.7,
      d: 0.4,
      doorW: 1.7,
      doorH: 3.05,
      rise: 0.01,
      color: '8f8069',
      slot: 'trim',
      roofColor: '8f8069'
    },
    { t: 'dormers', mass: 0, edges: [3], n: 2, w: 1.5, h: 1.3, in: 1.6, roof: 'hip', color: 'f1eee6' },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 1.9928571428571427,
      y: 3.75,
      w: 1.25,
      h: 1.7,
      head: 'segment',
      lights: [2,3],
      surround: 'none',
      frame: 'f1eee6'
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 5.978571428571428,
      y: 3.75,
      w: 1.25,
      h: 1.7,
      head: 'segment',
      lights: [2,3],
      surround: 'none',
      frame: 'f1eee6'
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 9.964285714285714,
      y: 3.75,
      w: 1.25,
      h: 1.7,
      head: 'segment',
      lights: [2,3],
      surround: 'none',
      frame: 'f1eee6'
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 13.95,
      y: 3.75,
      w: 1.25,
      h: 1.7,
      head: 'segment',
      lights: [2,3],
      surround: 'none',
      frame: 'f1eee6'
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 17.935714285714287,
      y: 3.75,
      w: 1.25,
      h: 1.7,
      head: 'segment',
      lights: [2,3],
      surround: 'none',
      frame: 'f1eee6'
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 21.92142857142857,
      y: 3.75,
      w: 1.25,
      h: 1.7,
      head: 'segment',
      lights: [2,3],
      surround: 'none',
      frame: 'f1eee6'
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 25.907142857142855,
      y: 3.75,
      w: 1.25,
      h: 1.7,
      head: 'segment',
      lights: [2,3],
      surround: 'none',
      frame: 'f1eee6'
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 2.79,
      y: 1.15,
      w: 1.25,
      h: 1.6,
      head: 'segment',
      lights: [2,3],
      surround: 'none',
      frame: 'f1eee6'
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 8.37,
      y: 1.15,
      w: 1.25,
      h: 1.6,
      head: 'segment',
      lights: [2,3],
      surround: 'none',
      frame: 'f1eee6'
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 13.95,
      y: 1.15,
      w: 1.25,
      h: 1.6,
      head: 'segment',
      lights: [2,3],
      surround: 'none',
      frame: 'f1eee6'
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 19.529999999999998,
      y: 1.15,
      w: 1.25,
      h: 1.6,
      head: 'segment',
      lights: [2,3],
      surround: 'none',
      frame: 'f1eee6'
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 25.11,
      y: 1.15,
      w: 1.25,
      h: 1.6,
      head: 'segment',
      lights: [2,3],
      surround: 'none',
      frame: 'f1eee6'
    },
    { t: 'rods', slot: 'paint', color: 'eceae4', lines: [[[0,11.8,-10],[0,19,-10],0.08]] },
    { t: 'chimneys', at: [[-6.4,-14,13,1.6,0.9],[-6,-3,13,1.6,0.9],[4.6,14.6,11.8,1.4,0.9]], color: 'a85e46' }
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
