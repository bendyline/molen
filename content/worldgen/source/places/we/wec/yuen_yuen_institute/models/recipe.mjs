// Yuen Yuen Institute: The Great Hall of the Yuen Yuen Institute in Tsuen Wan: an eight-sided two-storey pavilion modelled on the Temple of Heaven, with red columns, two rings of golden-orange glazed roofs and a golden ball on top.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'yuen_yuen_institute',
  title: 'Yuen Yuen Institute',
  anchor: [114.12302938,22.38355405],
  heading: -51.34019175,
  description: 'The Great Hall of the Yuen Yuen Institute in Tsuen Wan: an eight-sided two-storey pavilion modelled on the Temple of Heaven, with red columns, two rings of golden-orange glazed roofs and a golden ball on top.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: 'e8e4da', trim: 'e8e4da', roof: 'd98a2a', base: 'c4bfb2', glass: '30221c', door: '8a1c14', gold: 'e0aa34' },
  mat: { wall: 'stucco', roof: 'tile_glazed', trim: 'stone_marble', base: 'stone_granite' },
  masses: [
    {
      of: { circle: [0,0,8.6,8,22.5] },
      h: 1.2,
      floors: 1,
      face: 'blank',
      color: 'c9c4b6',
      cornice: 'simple',
      roof: { type: 'flat' },
      y: 0.02
    },
    {
      of: { circle: [0,0,6.6,8,22.5] },
      y: 1.2,
      h: 5,
      floors: 1,
      face: { style: 'classical', bay: 2.4, w: 1.6, h: 0.62, lights: [3,4], frame: 'b03426', trim: 'b03426', surround: 'flat' },
      cornice: 'band',
      corniceColor: '2e6a5a',
      roof: { type: 'flared', pitch: 24, over: 2, lift: 0.7, color: 'd98a2a' }
    },
    {
      of: { circle: [0,0,4.8,8,22.5] },
      y: 6.2,
      h: 5,
      floors: 1,
      face: {
        style: 'classical',
        bay: 2.2,
        w: 1.2,
        h: 0.34,
        sillAt: 0.45,
        lights: [2,2],
        frame: 'b03426',
        trim: 'b03426',
        surround: 'flat'
      },
      cornice: 'band',
      corniceColor: '2e6a5a',
      roof: { type: 'flared', pitch: 34, over: 1.8, lift: 0.8, color: 'd98a2a' }
    }
  ],
  parts: [
    { t: 'column', at: [2.8701257427381734,6.929096493834651], y: 1.2, h: 4.8, r: 0.24, color: 'b03426', order: 'doric' },
    { t: 'column', at: [6.929096493834651,2.870125742738174], y: 1.2, h: 4.8, r: 0.24, color: 'b03426', order: 'doric' },
    { t: 'column', at: [6.929096493834651,-2.870125742738173], y: 1.2, h: 4.8, r: 0.24, color: 'b03426', order: 'doric' },
    {
      t: 'column',
      at: [2.8701257427381743,-6.929096493834651],
      y: 1.2,
      h: 4.8,
      r: 0.24,
      color: 'b03426',
      order: 'doric'
    },
    {
      t: 'column',
      at: [-2.8701257427381726,-6.929096493834652],
      y: 1.2,
      h: 4.8,
      r: 0.24,
      color: 'b03426',
      order: 'doric'
    },
    {
      t: 'column',
      at: [-6.929096493834649,-2.8701257427381774],
      y: 1.2,
      h: 4.8,
      r: 0.24,
      color: 'b03426',
      order: 'doric'
    },
    { t: 'column', at: [-6.92909649383465,2.8701257427381752], y: 1.2, h: 4.8, r: 0.24, color: 'b03426', order: 'doric' },
    { t: 'column', at: [-2.870125742738178,6.929096493834649], y: 1.2, h: 4.8, r: 0.24, color: 'b03426', order: 'doric' },
    { t: 'box', at: [0,8.7,4.6], size: [1.5,2,0.3], color: 'b03426', slot: 'trim', deg: 0 },
    { t: 'box', at: [0,9,4.78], size: [0.7,1.4,0.08], color: 'e0aa34', slot: 'trim', deg: 0 },
    {
      t: 'turned',
      at: [0,0],
      n: 10,
      slot: 'trim',
      color: 'e0aa34',
      layers: [[13.6,0.7],[14.4,0.45],[14.7,0.7],[15.3,0.95],[15.9,0.75],[16.3,0.2],[16.9,0.04]]
    },
    { t: 'steps', mass: 0, edge: 0, w: 4, n: 6, h: 1.2, out: 2 }
  ],
  eastern: 'cn',
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
