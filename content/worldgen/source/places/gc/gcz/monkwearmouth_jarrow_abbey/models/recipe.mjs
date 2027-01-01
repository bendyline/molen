// Monkwearmouth-Jarrow Abbey: Saxon church of warm brown rubble: a tall narrow square tower with a flat top and a paired belfry window stands before the gable of the nave; four tall traceried windows light the south side, and a second gabled aisle runs along the north.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'monkwearmouth_jarrow_abbey',
  title: 'Monkwearmouth-Jarrow Abbey',
  anchor: [-1.3749,54.91316737],
  heading: 88.31531568,
  description: 'Saxon church of warm brown rubble: a tall narrow square tower with a flat top and a paired belfry window stands before the gable of the nave; four tall traceried windows light the south side, and a second gabled aisle runs along the north.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 5,
  tone: { wall: 'a58a62', trim: 'bda47c', roof: '66665f', base: '8d7552', door: '3a2a1e', glass: '39404a' },
  mat: { wall: 'stone_sandstone_raw', roof: 'slate', trim: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [3.6,-0.2,7.8,26.4,0] },
      h: 7.8,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      base: { h: 0.6, out: 0.12 },
      roof: { type: 'gable', pitch: 47, dir: 90, over: 0.25, verge: 'coped' }
    },
    {
      of: { rect: [-4.1,-0.25,7.5,34.6,0] },
      y: 0.02,
      h: 5.8,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      base: { h: 0.6, out: 0.12 },
      roof: { type: 'gable', pitch: 46, dir: 90, over: 0.25, verge: 'coped' }
    },
    {
      of: { rect: [3.4,-15.6,6.4,5,0] },
      y: 0.02,
      h: 5,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'gable', pitch: 42, dir: 90, over: 0.2, verge: 'coped' }
    },
    {
      of: { rect: [5.6,-13.4,4.6,3.4,0] },
      y: 0.04,
      h: 5.2,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'gable', pitch: 46, dir: 0, over: 0.2, verge: 'coped' }
    },
    {
      of: { rect: [3.6,14.6,4.62,4.62,0] },
      y: 0.06,
      h: 18.2,
      face: 'blank',
      cornice: 'none',
      base: { h: 0.5, out: 0.1 },
      roof: { type: 'flat', parapet: 0.35, color: '77705f' }
    }
  ],
  parts: [
    { t: 'bands', mass: 4, ys: [6.9,12.3], h: 0.22, d: 0.09, color: 'bda47c', near: 1 },
    {
      t: 'window',
      at: [3.6,16.919999999999998],
      deg: 0,
      y: 13.9,
      w: 1.7,
      h: 2.5,
      head: 'round',
      lights: [2,1],
      surround: 'arch',
      glass: '2a2622',
      frame: 'bda47c',
      trim: 'bda47c'
    },
    {
      t: 'window',
      at: [3.6,16.939999999999998],
      deg: 0,
      y: 9.8,
      w: 0.42,
      h: 0.95,
      head: 'round',
      lights: [1,1],
      surround: 'none',
      glass: '2a2622',
      near: 1
    },
    {
      t: 'window',
      at: [5.92,14.6],
      deg: 270,
      y: 13.9,
      w: 1.7,
      h: 2.5,
      head: 'round',
      lights: [2,1],
      surround: 'arch',
      glass: '2a2622',
      frame: 'bda47c',
      trim: 'bda47c'
    },
    {
      t: 'window',
      at: [5.9399999999999995,14.6],
      deg: 270,
      y: 9.8,
      w: 0.42,
      h: 0.95,
      head: 'round',
      lights: [1,1],
      surround: 'none',
      glass: '2a2622',
      near: 1
    },
    {
      t: 'window',
      at: [1.2800000000000002,14.6],
      deg: 90,
      y: 13.9,
      w: 1.7,
      h: 2.5,
      head: 'round',
      lights: [2,1],
      surround: 'arch',
      glass: '2a2622',
      frame: 'bda47c',
      trim: 'bda47c'
    },
    {
      t: 'window',
      at: [1.2600000000000002,14.6],
      deg: 90,
      y: 9.8,
      w: 0.42,
      h: 0.95,
      head: 'round',
      lights: [1,1],
      surround: 'none',
      glass: '2a2622',
      near: 1
    },
    {
      t: 'window',
      at: [3.6,16.98],
      deg: 0,
      y: 5.2,
      w: 0.75,
      h: 1.25,
      head: 'round',
      lights: [1,1],
      surround: 'arch',
      glass: '2a2622',
      trim: 'bda47c'
    },
    { t: 'door', at: [3.6,17], deg: 0, w: 1.45, h: 2.7, head: 'round', surround: 'arch', color: '2b2019' },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      x: 4.4,
      y: 1.7,
      w: 2.3,
      h: 5,
      head: 'pointed',
      lights: [3,4],
      surround: 'arch',
      trim: 'bda47c'
    },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      x: 10.2,
      y: 1.7,
      w: 2.3,
      h: 5,
      head: 'pointed',
      lights: [3,4],
      surround: 'arch',
      trim: 'bda47c'
    },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      x: 16.2,
      y: 1.7,
      w: 2.3,
      h: 5,
      head: 'pointed',
      lights: [3,4],
      surround: 'arch',
      trim: 'bda47c'
    },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      x: 21.4,
      y: 1.7,
      w: 2.3,
      h: 5,
      head: 'pointed',
      lights: [3,4],
      surround: 'arch',
      trim: 'bda47c'
    },
    {
      t: 'window',
      mass: 1,
      edge: 0,
      y: 1.7,
      w: 2.4,
      h: 5.2,
      head: 'pointed',
      lights: [3,4],
      surround: 'arch',
      trim: 'bda47c'
    },
    {
      t: 'window',
      mass: 0,
      edge: 2,
      y: 6.2,
      w: 2.2,
      h: 3.6,
      head: 'pointed',
      lights: [3,3],
      surround: 'arch',
      trim: 'bda47c'
    },
    {
      t: 'window',
      mass: 3,
      edge: 1,
      y: 1.4,
      w: 1.2,
      h: 2.9,
      head: 'pointed',
      lights: [2,3],
      surround: 'arch',
      trim: 'bda47c'
    },
    {
      t: 'window',
      mass: 2,
      edge: 2,
      y: 1.3,
      w: 2.4,
      h: 3.8,
      head: 'pointed',
      lights: [3,3],
      surround: 'arch',
      trim: 'bda47c'
    },
    {
      t: 'window',
      mass: 1,
      edge: 2,
      y: 1.6,
      w: 2.2,
      h: 4.4,
      head: 'pointed',
      lights: [3,3],
      surround: 'arch',
      trim: 'bda47c'
    },
    {
      t: 'window',
      mass: 1,
      edge: 3,
      x: 5,
      y: 1.5,
      w: 1.5,
      h: 3.3,
      head: 'pointed',
      lights: [2,3],
      surround: 'arch',
      trim: 'bda47c'
    },
    {
      t: 'window',
      mass: 1,
      edge: 3,
      x: 11.5,
      y: 1.5,
      w: 1.5,
      h: 3.3,
      head: 'pointed',
      lights: [2,3],
      surround: 'arch',
      trim: 'bda47c'
    },
    {
      t: 'window',
      mass: 1,
      edge: 3,
      x: 18,
      y: 1.5,
      w: 1.5,
      h: 3.3,
      head: 'pointed',
      lights: [2,3],
      surround: 'arch',
      trim: 'bda47c'
    },
    {
      t: 'window',
      mass: 1,
      edge: 3,
      x: 24.5,
      y: 1.5,
      w: 1.5,
      h: 3.3,
      head: 'pointed',
      lights: [2,3],
      surround: 'arch',
      trim: 'bda47c'
    },
    {
      t: 'window',
      mass: 1,
      edge: 3,
      x: 31,
      y: 1.5,
      w: 1.5,
      h: 3.3,
      head: 'pointed',
      lights: [2,3],
      surround: 'arch',
      trim: 'bda47c'
    },
    { t: 'buttresses', mass: 1, edges: [3], bay: 6.4, w: 0.6, d: 0.6, h: 4.2 },
    {
      t: 'rods',
      color: 'bda47c',
      near: 2,
      lines: [[[3.6,11.6,-13.4],[3.6,13.1,-13.4],0.06],[[3.6,12.6,-13.75],[3.6,12.6,-13.05],0.05]]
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
