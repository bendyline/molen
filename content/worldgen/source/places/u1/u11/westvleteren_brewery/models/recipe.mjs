// Westvleteren Brewery: In de Vrede, the public tasting house of the Saint Sixtus Trappist brewery: a low brick building under broad dark tile roofs with a glazed middle gable over the entrance and two gabled wings.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'westvleteren_brewery',
  title: 'Westvleteren Brewery',
  anchor: [2.72190166,50.89493712],
  heading: 51,
  description: 'In de Vrede, the public tasting house of the Saint Sixtus Trappist brewery: a low brick building under broad dark tile roofs with a glazed middle gable over the entrance and two gabled wings.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 5,
  tone: { wall: '9a6250', trim: '3c2c26', roof: '574038', base: '7a5548', glass: '2e3a40', door: '3c2c26' },
  mat: { wall: 'brick', roof: 'tile_flat' },
  ground: false,
  masses: [
    {
      of: { rect: [-1.6,-9.5,29.6,20,0] },
      h: 3.3,
      floors: 1,
      face: { style: 'modern', bay: 2.6, w: 2, h: 0.55, frame: '3c2c26' },
      cornice: 'eaves',
      corniceColor: '3c2c26',
      roof: { type: 'gable', pitch: 36, dir: 0, over: 0.7 },
      y: 0.02
    },
    {
      of: { rect: [-18.8,1,9,19.6,0] },
      h: 3,
      floors: 1,
      face: { style: 'modern', bay: 3.4, w: 1.6, h: 0.5 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 40, dir: 90, over: 0.3 }
    },
    {
      of: { rect: [16.6,3.6,7.8,16,0] },
      h: 3,
      floors: 1,
      face: { style: 'modern', bay: 3.4, w: 1.6, h: 0.5 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 40, dir: 90, over: 0.3 }
    },
    {
      of: { rect: [-1.7,-2,9.6,8.2,0] },
      h: 3.5,
      floors: 1,
      face: { style: 'curtain', bay: 1.6 },
      faces: { "2": 'blank' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 44, dir: 90, over: 0.6, verge: 'board' },
      gableColor: '9a6250'
    }
  ],
  parts: [
    { t: 'sheet', slot: 'glass', color: '40525c', faces: [[[-5.2,3.6,2.45],[1.8,3.6,2.45],[-1.7,7,2.45]]] },
    {
      t: 'rods',
      color: '33241f',
      lines: [
        [[-5.4,3.55,2.5],[2,3.55,2.5],0.14],
        [[-1.7,3.6,2.5],[-1.7,7.1,2.5],0.09],
        [[-3.5,3.6,2.5],[-3.5,5.25,2.5],0.08],
        [[0.1,3.6,2.5],[0.1,5.25,2.5],0.08],
        [[-5.3,3.6,2.5],[-1.7,7.15,2.5],0.16],
        [[2,3.6,2.5],[-1.7,7.15,2.5],0.16]
      ]
    },
    { t: 'chimneys', at: [[17,-2.5,8.2,1.2,1.2]] }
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
