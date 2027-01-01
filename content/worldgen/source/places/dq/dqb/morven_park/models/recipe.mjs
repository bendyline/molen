// Morven Park: The white mansion of Morven Park near Leesburg: a long symmetrical two-storey house with a giant four-column portico and pediment, smaller pedimented wings, green shutters, a low grey roof and many white chimneys.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'morven_park',
  title: 'Morven Park',
  anchor: [-77.57349892,39.14066584],
  heading: -63.435,
  description: 'The white mansion of Morven Park near Leesburg: a long symmetrical two-storey house with a giant four-column portico and pediment, smaller pedimented wings, green shutters, a low grey roof and many white chimneys.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-23.79,3.51],[-17.79,3.62],[-17.89,8.59],[-6.08,8.9],[-6.3,13.14],[7.38,13.55],[7.38,9.93],[19.08,10.04],[19.28,5.79],[23.64,5.69],[23.85,-10.47],[18.05,-10.68],[18.04,-13.27],[12.35,-13.26],[12.35,-10.17],[11,-10.26],[10.89,-4.78],[13.8,-4.67],[13.8,1.03],[8.51,0.82],[8.62,-3.64],[5.93,-3.85],[5.93,-10.58],[-17.17,-11.19],[-17.27,-6.74],[-23.59,-6.95]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 4,
  tone: { wall: 'ebe8de', trim: 'f2efe6', roof: '8f9294', base: 'c9c5ba', glass: '2c363c', door: '2c3c32' },
  mat: { wall: 'stucco', roof: 'metal_standing_seam' },
  masses: [
    {
      of: 'plan',
      h: 8,
      floors: 2,
      face: {
        style: 'georgian',
        bay: 3,
        w: 1.1,
        h: 0.62,
        lights: [3,3],
        surround: 'lintel',
        trim: 'f2efe6',
        frame: 'f2efe6',
        shutters: { color: '2f5240', kind: 'louvre' }
      },
      faces: { "0": 'blank', "2": 'blank', "4": 'blank', "6": 'blank', "8": 'blank' },
      base: { h: 0.7, out: 0.08 },
      cornice: 'classical',
      corniceColor: 'ebe8de',
      dentils: true,
      roof: { type: 'hip', pitch: 17, over: 0.4 }
    },
    {
      of: { rect: [-12,8,8,2.4,0] },
      y: 7.8,
      h: 0.25,
      slot: 'trim',
      face: 'blank',
      base: false,
      cornice: 'classical',
      corniceColor: 'ebe8de',
      roof: { type: 'gable', pitch: 22, dir: 90, over: 0.2, gableColor: 'ebe8de', color: '8f9294' }
    },
    {
      of: { rect: [13.2,9.2,8,2.4,0] },
      y: 7.8,
      h: 0.25,
      slot: 'trim',
      face: 'blank',
      base: false,
      cornice: 'classical',
      corniceColor: 'ebe8de',
      roof: { type: 'gable', pitch: 22, dir: 90, over: 0.2, gableColor: 'ebe8de', color: '8f9294' }
    }
  ],
  parts: [
    {
      t: 'window',
      at: [-22.3,3.66],
      deg: 0,
      y: 1,
      w: 1.05,
      h: 2.3,
      head: 'flat',
      surround: 'lintel',
      trim: 'f4f2ea',
      frame: 'f4f2ea',
      lights: [3,3]
    },
    {
      t: 'window',
      at: [-22.3,3.66],
      deg: 0,
      y: 4.9,
      w: 1.05,
      h: 1.9,
      head: 'flat',
      surround: 'lintel',
      trim: 'f4f2ea',
      frame: 'f4f2ea',
      lights: [3,3]
    },
    {
      t: 'window',
      at: [-19.3,3.66],
      deg: 0,
      y: 1,
      w: 1.05,
      h: 2.3,
      head: 'flat',
      surround: 'lintel',
      trim: 'f4f2ea',
      frame: 'f4f2ea',
      lights: [3,3]
    },
    {
      t: 'window',
      at: [-19.3,3.66],
      deg: 0,
      y: 4.9,
      w: 1.05,
      h: 1.9,
      head: 'flat',
      surround: 'lintel',
      trim: 'f4f2ea',
      frame: 'f4f2ea',
      lights: [3,3]
    },
    {
      t: 'window',
      at: [-16.42,8.81],
      deg: 0,
      y: 1,
      w: 1.05,
      h: 2.3,
      head: 'flat',
      surround: 'lintel',
      trim: 'f4f2ea',
      frame: 'f4f2ea',
      lights: [3,3]
    },
    {
      t: 'window',
      at: [-16.42,8.81],
      deg: 0,
      y: 4.9,
      w: 1.05,
      h: 1.9,
      head: 'flat',
      surround: 'lintel',
      trim: 'f4f2ea',
      frame: 'f4f2ea',
      lights: [3,3]
    },
    {
      t: 'window',
      at: [-13.47,8.81],
      deg: 0,
      y: 1,
      w: 1.05,
      h: 2.3,
      head: 'flat',
      surround: 'lintel',
      trim: 'f4f2ea',
      frame: 'f4f2ea',
      lights: [3,3]
    },
    {
      t: 'window',
      at: [-13.47,8.81],
      deg: 0,
      y: 4.9,
      w: 1.05,
      h: 1.9,
      head: 'flat',
      surround: 'lintel',
      trim: 'f4f2ea',
      frame: 'f4f2ea',
      lights: [3,3]
    },
    {
      t: 'window',
      at: [-10.52,8.81],
      deg: 0,
      y: 1,
      w: 1.05,
      h: 2.3,
      head: 'flat',
      surround: 'lintel',
      trim: 'f4f2ea',
      frame: 'f4f2ea',
      lights: [3,3]
    },
    {
      t: 'window',
      at: [-10.52,8.81],
      deg: 0,
      y: 4.9,
      w: 1.05,
      h: 1.9,
      head: 'flat',
      surround: 'lintel',
      trim: 'f4f2ea',
      frame: 'f4f2ea',
      lights: [3,3]
    },
    {
      t: 'window',
      at: [-7.57,8.81],
      deg: 0,
      y: 1,
      w: 1.05,
      h: 2.3,
      head: 'flat',
      surround: 'lintel',
      trim: 'f4f2ea',
      frame: 'f4f2ea',
      lights: [3,3]
    },
    {
      t: 'window',
      at: [-7.57,8.81],
      deg: 0,
      y: 4.9,
      w: 1.05,
      h: 1.9,
      head: 'flat',
      surround: 'lintel',
      trim: 'f4f2ea',
      frame: 'f4f2ea',
      lights: [3,3]
    },
    {
      t: 'window',
      at: [8.86,10.01],
      deg: 0,
      y: 1,
      w: 1.05,
      h: 2.3,
      head: 'flat',
      surround: 'lintel',
      trim: 'f4f2ea',
      frame: 'f4f2ea',
      lights: [3,3]
    },
    {
      t: 'window',
      at: [8.86,10.01],
      deg: 0,
      y: 4.9,
      w: 1.05,
      h: 1.9,
      head: 'flat',
      surround: 'lintel',
      trim: 'f4f2ea',
      frame: 'f4f2ea',
      lights: [3,3]
    },
    {
      t: 'window',
      at: [11.79,10.01],
      deg: 0,
      y: 1,
      w: 1.05,
      h: 2.3,
      head: 'flat',
      surround: 'lintel',
      trim: 'f4f2ea',
      frame: 'f4f2ea',
      lights: [3,3]
    },
    {
      t: 'window',
      at: [11.79,10.01],
      deg: 0,
      y: 4.9,
      w: 1.05,
      h: 1.9,
      head: 'flat',
      surround: 'lintel',
      trim: 'f4f2ea',
      frame: 'f4f2ea',
      lights: [3,3]
    },
    {
      t: 'window',
      at: [14.71,10.01],
      deg: 0,
      y: 1,
      w: 1.05,
      h: 2.3,
      head: 'flat',
      surround: 'lintel',
      trim: 'f4f2ea',
      frame: 'f4f2ea',
      lights: [3,3]
    },
    {
      t: 'window',
      at: [14.71,10.01],
      deg: 0,
      y: 4.9,
      w: 1.05,
      h: 1.9,
      head: 'flat',
      surround: 'lintel',
      trim: 'f4f2ea',
      frame: 'f4f2ea',
      lights: [3,3]
    },
    {
      t: 'window',
      at: [17.64,10.01],
      deg: 0,
      y: 1,
      w: 1.05,
      h: 2.3,
      head: 'flat',
      surround: 'lintel',
      trim: 'f4f2ea',
      frame: 'f4f2ea',
      lights: [3,3]
    },
    {
      t: 'window',
      at: [17.64,10.01],
      deg: 0,
      y: 4.9,
      w: 1.05,
      h: 1.9,
      head: 'flat',
      surround: 'lintel',
      trim: 'f4f2ea',
      frame: 'f4f2ea',
      lights: [3,3]
    },
    {
      t: 'window',
      at: [21.45,5.81],
      deg: 0,
      y: 1,
      w: 1.05,
      h: 2.3,
      head: 'flat',
      surround: 'lintel',
      trim: 'f4f2ea',
      frame: 'f4f2ea',
      lights: [3,3]
    },
    {
      t: 'window',
      at: [21.45,5.81],
      deg: 0,
      y: 4.9,
      w: 1.05,
      h: 1.9,
      head: 'flat',
      surround: 'lintel',
      trim: 'f4f2ea',
      frame: 'f4f2ea',
      lights: [3,3]
    },
    {
      t: 'boxes',
      at: [[-23.150000000000002,1,3.7,0.46,2.3,0.07],[-21.45,1,3.7,0.46,2.3,0.07],[-23.150000000000002,4.9,3.7,0.46,1.9,0.07],[-21.45,4.9,3.7,0.46,1.9,0.07],[-20.150000000000002,1,3.7,0.46,2.3,0.07],[-18.45,1,3.7,0.46,2.3,0.07],[-20.150000000000002,4.9,3.7,0.46,1.9,0.07],[-18.45,4.9,3.7,0.46,1.9,0.07],[-17.270000000000003,1,8.85,0.46,2.3,0.07],[-15.570000000000002,1,8.85,0.46,2.3,0.07],[-17.270000000000003,4.9,8.85,0.46,1.9,0.07],[-15.570000000000002,4.9,8.85,0.46,1.9,0.07],[-14.32,1,8.85,0.46,2.3,0.07],[-12.620000000000001,1,8.85,0.46,2.3,0.07],[-14.32,4.9,8.85,0.46,1.9,0.07],[-12.620000000000001,4.9,8.85,0.46,1.9,0.07],[-11.37,1,8.85,0.46,2.3,0.07],[-9.67,1,8.85,0.46,2.3,0.07],[-11.37,4.9,8.85,0.46,1.9,0.07],[-9.67,4.9,8.85,0.46,1.9,0.07],[-8.42,1,8.85,0.46,2.3,0.07],[-6.720000000000001,1,8.85,0.46,2.3,0.07],[-8.42,4.9,8.85,0.46,1.9,0.07],[-6.720000000000001,4.9,8.85,0.46,1.9,0.07],[8.01,1,10.049999999999999,0.46,2.3,0.07],[9.709999999999999,1,10.049999999999999,0.46,2.3,0.07],[8.01,4.9,10.049999999999999,0.46,1.9,0.07],[9.709999999999999,4.9,10.049999999999999,0.46,1.9,0.07],[10.94,1,10.049999999999999,0.46,2.3,0.07],[12.639999999999999,1,10.049999999999999,0.46,2.3,0.07],[10.94,4.9,10.049999999999999,0.46,1.9,0.07],[12.639999999999999,4.9,10.049999999999999,0.46,1.9,0.07],[13.860000000000001,1,10.049999999999999,0.46,2.3,0.07],[15.56,1,10.049999999999999,0.46,2.3,0.07],[13.860000000000001,4.9,10.049999999999999,0.46,1.9,0.07],[15.56,4.9,10.049999999999999,0.46,1.9,0.07],[16.79,1,10.049999999999999,0.46,2.3,0.07],[18.490000000000002,1,10.049999999999999,0.46,2.3,0.07],[16.79,4.9,10.049999999999999,0.46,1.9,0.07],[18.490000000000002,4.9,10.049999999999999,0.46,1.9,0.07],[20.599999999999998,1,5.85,0.46,2.3,0.07],[22.3,1,5.85,0.46,2.3,0.07],[20.599999999999998,4.9,5.85,0.46,1.9,0.07],[22.3,4.9,5.85,0.46,1.9,0.07]],
      color: '2c3c32',
      near: 1
    },
    { t: 'box', at: [0.6,0,15], size: [13.8,0.5,4], color: 'bdb8ac' },
    { t: 'column', at: [-4.9,16.3], y: 0.5, h: 7.6, r: 0.48, color: 'ebe8de', order: 'doric' },
    { t: 'column', at: [-1.25,16.3], y: 0.5, h: 7.6, r: 0.48, color: 'ebe8de', order: 'doric' },
    { t: 'column', at: [2.45,16.3], y: 0.5, h: 7.6, r: 0.48, color: 'ebe8de', order: 'doric' },
    { t: 'column', at: [6.1,16.3], y: 0.5, h: 7.6, r: 0.48, color: 'ebe8de', order: 'doric' },
    { t: 'box', at: [0.6,8.1,14.9], size: [13.2,0.9,3.8], color: 'ebe8de' },
    { t: 'sheet', color: 'f0ede4', slot: 'trim', faces: [[[-6.1,9,16.75],[7.3,9,16.75],[0.6,11.7,16.75]]] },
    { t: 'sheet', color: 'e8e5da', slot: 'trim', faces: [[[-6.3,9,11],[7.5,9,11],[0.6,11.7,11]]] },
    {
      t: 'sheet',
      color: '8f9294',
      slot: 'roof',
      faces: [
        [[-6.3,9,16.9],[0.6,11.7,16.9],[0.6,11.7,11],[-6.3,9,11]],
        [[7.5,9,16.9],[0.6,11.7,16.9],[0.6,11.7,11],[7.5,9,11]]
      ]
    },
    { t: 'window', at: [-4,13.24], deg: 1.7, y: 1, w: 1.05, h: 2.1, head: 'flat', frame: 'f4f2ea' },
    { t: 'window', at: [-1,13.33], deg: 1.7, y: 4.9, w: 1.05, h: 2.1, head: 'flat', frame: 'f4f2ea' },
    { t: 'window', at: [2.2,13.42], deg: 1.7, y: 4.9, w: 1.05, h: 2.1, head: 'flat', frame: 'f4f2ea' },
    { t: 'window', at: [5.2,13.51], deg: 1.7, y: 1, w: 1.05, h: 2.1, head: 'flat', frame: 'f4f2ea' },
    { t: 'door', at: [0.6,13.38], y: 0.5, w: 2, h: 3.3, head: 'round', surround: 'arch', trim: 'ebe8de', deg: 1.7 },
    {
      t: 'chimneys',
      at: [[-20,-3,13.4,1.1,0.8,0],[-14,-2,14,1.1,0.8,0],[-8,-2,13.6,1,0.8,0],[8,-1,13.6,1,0.8,0],[14,2,14,1.1,0.8,0],[20,-2,13.4,1.1,0.8,0]],
      pots: true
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
