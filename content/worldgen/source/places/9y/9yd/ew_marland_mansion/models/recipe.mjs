// E. W. Marland Mansion: The E. W. Marland Mansion in Ponca City, the oilman’s Italian Renaissance palace: three storeys of tawny rough limestone under red tile hip roofs, end pavilions with triple arched windows over stone balconies, an arched west porch and a south terrace.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'ew_marland_mansion',
  title: 'E. W. Marland Mansion',
  anchor: [-97.0607129,36.7170069],
  heading: -4,
  description: 'The E. W. Marland Mansion in Ponca City, the oilman’s Italian Renaissance palace: three storeys of tawny rough limestone under red tile hip roofs, end pavilions with triple arched windows over stone balconies, an arched west porch and a south terrace.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 6,
  tone: { wall: 'a88d62', trim: 'd8ccb0', roof: 'a4503a', base: '988260', glass: '26303a', door: '3c2c20' },
  mat: { wall: 'stone_drywall', roof: 'tile_ceramic', base: 'stone_drywall', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [-10.4,0.04999999999999982,14.8,27.9,0] },
      h: 10.4,
      floors: [4,3.6,2.8],
      face: { style: 'georgian', bay: 3.3, w: 1.15, h: 0.52, lights: [2,4], frame: '3c352c', surround: 'lintel' },
      base: { h: 0.9, out: 0.15 },
      courses: [1],
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 24, over: 0.9 },
      faces: { "0": 'blank' }
    },
    {
      of: { rect: [4,3.5,14.2,16.2,0] },
      h: 10,
      floors: [4,3.6,2.8],
      face: { style: 'georgian', bay: 3.3, w: 1.15, h: 0.52, lights: [2,4], frame: '3c352c', surround: 'lintel' },
      base: { h: 0.9, out: 0.15 },
      courses: [1],
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 24, over: 0.9 },
      y: 0.02,
      faces: {
        "0": 'blank',
        "2": { style: 'georgian', bay: 3.3, w: 1.15, h: 0.52, lights: [2,4], frame: '3c352c', surround: 'lintel' }
      }
    },
    {
      of: { rect: [17.35,2.5999999999999996,12.500000000000002,22.8,0] },
      h: 10.4,
      floors: [4,3.6,2.8],
      face: { style: 'georgian', bay: 3.3, w: 1.15, h: 0.52, lights: [2,4], frame: '3c352c', surround: 'lintel' },
      base: { h: 0.9, out: 0.15 },
      courses: [1],
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 24, over: 0.9 },
      y: 0.04,
      faces: { "0": 'blank' }
    },
    {
      of: { rect: [-21.55,1.6500000000000001,7.5,7.5,0] },
      y: 0.06,
      h: 4.3,
      floors: 1,
      face: 'blank',
      base: { h: 0.5, out: 0.1 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 25, dir: 0, over: 0.5, gableColor: 'a88d62' }
    },
    {
      of: { rect: [4,12.8,14.2,2.4000000000000004,0] },
      y: 0.08,
      h: 2.2,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.15 }
    }
  ],
  parts: [
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 5.8500000000000005,
      y: 7.4,
      w: 1.15,
      h: 2.3,
      head: 'round',
      surround: 'arch',
      frame: '3c352c',
      lights: [2,4]
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 7.4,
      y: 7.4,
      w: 1.15,
      h: 2.3,
      head: 'round',
      surround: 'arch',
      frame: '3c352c',
      lights: [2,4]
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 8.950000000000001,
      y: 7.4,
      w: 1.15,
      h: 2.3,
      head: 'round',
      surround: 'arch',
      frame: '3c352c',
      lights: [2,4]
    },
    { t: 'balcony', mass: 0, edge: 0, x: 7.4, w: 5.6, depth: 0.9, y: 7.2, color: 'd8ccb0' },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 5.8500000000000005,
      y: 1.2,
      w: 1.2,
      h: 2.2,
      head: 'flat',
      frame: '3c352c',
      lights: [3,4]
    },
    { t: 'window', mass: 0, edge: 0, x: 7.4, y: 1.2, w: 1.2, h: 2.2, head: 'flat', frame: '3c352c', lights: [3,4] },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 8.950000000000001,
      y: 1.2,
      w: 1.2,
      h: 2.2,
      head: 'flat',
      frame: '3c352c',
      lights: [3,4]
    },
    { t: 'window', mass: 0, edge: 0, x: 5.2, y: 4.7, w: 1.1, h: 1.7, head: 'flat', frame: '3c352c', lights: [2,3] },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 9.600000000000001,
      y: 4.7,
      w: 1.1,
      h: 1.7,
      head: 'flat',
      frame: '3c352c',
      lights: [2,3]
    },
    { t: 'window', mass: 0, edge: 0, x: 7.4, y: 4.7, w: 1.1, h: 1.7, head: 'flat', frame: '3c352c', lights: [2,3] },
    {
      t: 'window',
      mass: 2,
      edge: 0,
      x: 4.7,
      y: 7.4,
      w: 1.15,
      h: 2.3,
      head: 'round',
      surround: 'arch',
      frame: '3c352c',
      lights: [2,4]
    },
    {
      t: 'window',
      mass: 2,
      edge: 0,
      x: 6.25,
      y: 7.4,
      w: 1.15,
      h: 2.3,
      head: 'round',
      surround: 'arch',
      frame: '3c352c',
      lights: [2,4]
    },
    {
      t: 'window',
      mass: 2,
      edge: 0,
      x: 7.8,
      y: 7.4,
      w: 1.15,
      h: 2.3,
      head: 'round',
      surround: 'arch',
      frame: '3c352c',
      lights: [2,4]
    },
    { t: 'balcony', mass: 2, edge: 0, x: 6.25, w: 5.6, depth: 0.9, y: 7.2, color: 'd8ccb0' },
    { t: 'window', mass: 2, edge: 0, x: 4.7, y: 1.2, w: 1.2, h: 2.2, head: 'flat', frame: '3c352c', lights: [3,4] },
    { t: 'window', mass: 2, edge: 0, x: 6.25, y: 1.2, w: 1.2, h: 2.2, head: 'flat', frame: '3c352c', lights: [3,4] },
    { t: 'window', mass: 2, edge: 0, x: 7.8, y: 1.2, w: 1.2, h: 2.2, head: 'flat', frame: '3c352c', lights: [3,4] },
    { t: 'window', mass: 2, edge: 0, x: 4.05, y: 4.7, w: 1.1, h: 1.7, head: 'flat', frame: '3c352c', lights: [2,3] },
    { t: 'window', mass: 2, edge: 0, x: 8.45, y: 4.7, w: 1.1, h: 1.7, head: 'flat', frame: '3c352c', lights: [2,3] },
    { t: 'window', mass: 2, edge: 0, x: 6.25, y: 4.7, w: 1.1, h: 1.7, head: 'flat', frame: '3c352c', lights: [2,3] },
    {
      t: 'window',
      mass: 1,
      edge: 0,
      x: 8.8,
      y: 2.2,
      w: 3,
      h: 3.6,
      head: 'round',
      surround: 'arch',
      frame: '3c2c20',
      lights: [4,4]
    },
    {
      t: 'window',
      mass: 1,
      edge: 0,
      x: 1.8,
      y: 2.6,
      w: 1.1,
      h: 2,
      head: 'flat',
      surround: 'flat',
      lights: [2,3],
      frame: '3c352c'
    },
    {
      t: 'window',
      mass: 1,
      edge: 0,
      x: 4.6,
      y: 2.6,
      w: 1.1,
      h: 2,
      head: 'flat',
      surround: 'flat',
      lights: [2,3],
      frame: '3c352c'
    },
    {
      t: 'window',
      mass: 1,
      edge: 0,
      x: 1.8,
      y: 6.9,
      w: 1.05,
      h: 2,
      head: 'flat',
      surround: 'flat',
      lights: [2,3],
      frame: '3c352c'
    },
    {
      t: 'window',
      mass: 1,
      edge: 0,
      x: 4.8,
      y: 6.9,
      w: 1.05,
      h: 2,
      head: 'flat',
      surround: 'flat',
      lights: [2,3],
      frame: '3c352c'
    },
    {
      t: 'window',
      mass: 1,
      edge: 0,
      x: 7.8,
      y: 6.9,
      w: 1.05,
      h: 2,
      head: 'flat',
      surround: 'flat',
      lights: [2,3],
      frame: '3c352c'
    },
    {
      t: 'window',
      mass: 1,
      edge: 0,
      x: 10.8,
      y: 6.9,
      w: 1.05,
      h: 2,
      head: 'flat',
      surround: 'flat',
      lights: [2,3],
      frame: '3c352c'
    },
    {
      t: 'window',
      mass: 1,
      edge: 0,
      x: 12.8,
      y: 6.9,
      w: 1.05,
      h: 2,
      head: 'flat',
      surround: 'flat',
      lights: [2,3],
      frame: '3c352c'
    },
    { t: 'balustrade', mass: 4, edges: [0], kind: 'stone', y: 2.35, h: 0.9 },
    {
      t: 'window',
      mass: 3,
      edge: 3,
      u: 0.5,
      y: 0,
      w: 3,
      h: 3.6,
      head: 'round',
      surround: 'arch',
      frame: 'd8ccb0',
      glass: '17130f',
      lights: [1,1]
    },
    { t: 'window', mass: 0, edge: 3, x: 7.3, y: 1.1, w: 1.2, h: 2.2, frame: '3c352c' },
    { t: 'window', mass: 0, edge: 3, x: 20.5, y: 1.1, w: 1.2, h: 2.2, frame: '3c352c' },
    {
      t: 'chimneys',
      at: [[-10.5,-5,16.4,1.6,1.2],[-10.5,7,15.6,1.4,1.1],[13,2,16,1.5,1.2],[4,0,14.8,1.3,1]],
      color: 'a88d62'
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
