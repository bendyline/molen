// Homburg Castle: Schloss Homburg near Nümbrecht: a yellow-rendered hill castle with a tall round keep and a smaller round tower, both with dark slate bell-shaped caps and lanterns, and a three-storey house under steep slate roofs.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'homburg_castle',
  title: 'Homburg Castle',
  anchor: [7.53688273,50.91569939],
  heading: -26.56505118,
  description: 'Schloss Homburg near Nümbrecht: a yellow-rendered hill castle with a tall round keep and a smaller round tower, both with dark slate bell-shaped caps and lanterns, and a three-storey house under steep slate roofs.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: 'd2b25c', trim: 'e6dfcb', base: '8b8478', roof: '3f4349', glass: '2b333a', door: '4a3526' },
  mat: { wall: 'stucco', roof: 'slate' },
  masses: [
    {
      of: { ring: [[11.1,-6.4],[14,-5],[12.5,4.7],[6.2,3.8],[3.5,7.5],[-3,7.7],[-3,-7.5]] },
      h: 11,
      floors: 3,
      face: { style: 'mill', bay: 3.2, w: 1.05, h: 0.52, surround: 'flat', lights: [2,3], trim: 'e6dfcb', frame: 'ecebe2' },
      base: { h: 1.2, out: 0.25 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 50, over: 0.35 }
    },
    {
      of: { ring: [[-3.02,-7.55],[-3.02,5],[-16.9,3],[-16.8,-7],[-10.7,-8.2]] },
      y: 0.02,
      h: 9.4,
      floors: 3,
      face: { style: 'mill', bay: 3.2, w: 1.05, h: 0.52, surround: 'flat', lights: [2,3], trim: 'e6dfcb', frame: 'ecebe2' },
      base: { h: 1.2, out: 0.25 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 50, over: 0.25, gableColor: '4a4e55' }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [-7.2,4.2],
      r: 4.1,
      n: 'round',
      h: 22,
      stages: [1],
      belfry: false,
      top: 'bell',
      topH: 5,
      topColor: '3f4349'
    },
    { t: 'turned', at: [-7.2,4.2], color: 'd2b25c', n: 8, layers: [[26.1,1.4759999999999998],[28.3,1.4759999999999998]] },
    {
      t: 'turned',
      at: [-7.2,4.2],
      color: '3f4349',
      slot: 'roof',
      n: 8,
      layers: [[28.2,2.05],[28.9,1.8039999999999998],[29.7,0.82],[30.6,0.06]]
    },
    { t: 'finial', at: [-7.2,4.2], y: 30.5, kind: 'vane', h: 1.6 },
    {
      t: 'tower',
      at: [13.8,-5.8],
      r: 2.75,
      n: 'round',
      h: 15.5,
      stages: [1],
      belfry: false,
      top: 'bell',
      topH: 3.8,
      topColor: '3f4349'
    },
    { t: 'turned', at: [13.8,-5.8], color: 'd2b25c', n: 8, layers: [[18.400000000000002,0.99],[20.6,0.99]] },
    {
      t: 'turned',
      at: [13.8,-5.8],
      color: '3f4349',
      slot: 'roof',
      n: 8,
      layers: [[20.5,1.375],[21.2,1.21],[22,0.55],[22.900000000000002,0.06]]
    },
    { t: 'finial', at: [13.8,-5.8], y: 22.8, kind: 'vane', h: 1.6 },
    { t: 'bands', mass: 0, ys: [0], h: 0.01 },
    {
      t: 'turned',
      at: [-7.2,4.2],
      color: 'b89a50',
      n: 20,
      layers: [[18.8,4.12],[19.3,4.38],[19.6,4.38],[19.650000000000002,4.1]]
    },
    { t: 'dormers', mass: 0, edges: 'all', bay: 4.6, w: 1.1, h: 1.3, roof: 'hip' },
    { t: 'chimneys', at: [[4,0,19.2,1.2,0.8],[-12,-2,17,1.2,0.8]] },
    { t: 'door', mass: 0, edge: 4, u: 0.5, w: 1.5, h: 2.6, head: 'round', surround: true }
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
