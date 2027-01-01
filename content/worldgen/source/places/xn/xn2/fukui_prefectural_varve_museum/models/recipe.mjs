// Fukui Prefectural Varve Museum: The Fukui Varve Museum in Wakasa: a very long, low gabled roof of silver metal with rooflights on its ridge, over a glazed hall lifted on concrete piers above the lawn, and pale concrete blocks at its entrance end.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fukui_prefectural_varve_museum',
  title: 'Fukui Prefectural Varve Museum',
  anchor: [135.89722844,35.55908916],
  heading: 52.306,
  description: 'The Fukui Varve Museum in Wakasa: a very long, low gabled roof of silver metal with rooflights on its ridge, over a glazed hall lifted on concrete piers above the lawn, and pale concrete blocks at its entrance end.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 0,
  tone: { wall: 'b3b0a8', trim: '6a6d70', roof: '969ba0', base: '8f8b83', glass: '232f36', door: '33383c' },
  mat: { wall: 'concrete_plain', roof: 'metal_standing_seam' },
  masses: [
    {
      of: { rect: [-9.6,1.1,61,11.8,0] },
      y: 4.2,
      h: 3.2,
      floors: 1,
      face: { style: 'curtain', bay: 2.4, h: 0.9, frame: '4a4f52' },
      base: false,
      cornice: 'band',
      corniceColor: '6a6d70',
      roof: { type: 'gable', pitch: 25, dir: 0, over: 1.8 }
    },
    {
      of: { ring: [[21,7],[33,-5],[38.2,-8.5],[38.4,9.4],[27,9.4],[23.7,7]] },
      y: 0.02,
      h: 5,
      floors: 1,
      face: { style: 'modern', bay: 4, w: 2.4, h: 0.5 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { rect: [21.6,-21.8,36.5,14,0] },
      y: 0.02,
      h: 4.4,
      floors: 1,
      face: { style: 'modern', bay: 4.6, w: 2, h: 0.5 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 20, dir: 0, over: 1 }
    },
    {
      of: { rect: [26.2,22.2,27.6,13.6,0] },
      y: 0.02,
      h: 4.4,
      floors: 1,
      face: { style: 'modern', bay: 4.6, w: 2, h: 0.5 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 20, dir: 0, over: 1 }
    }
  ],
  parts: [
    {
      t: 'rods',
      color: 'aaa69c',
      lines: [
        [[-36,0,-2.6],[-36,4.3,-2.6],0.55],
        [[-36,0,4.8],[-36,4.3,4.8],0.55],
        [[-24,0,-2.6],[-24,4.3,-2.6],0.55],
        [[-24,0,4.8],[-24,4.3,4.8],0.55],
        [[-12,0,-2.6],[-12,4.3,-2.6],0.55],
        [[-12,0,4.8],[-12,4.3,4.8],0.55],
        [[0,0,-2.6],[0,4.3,-2.6],0.55],
        [[0,0,4.8],[0,4.3,4.8],0.55],
        [[12,0,-2.6],[12,4.3,-2.6],0.55],
        [[12,0,4.8],[12,4.3,4.8],0.55]
      ]
    },
    { t: 'box', at: [-9.6,3.8,1.1], size: [62,0.45,12.4], color: '8f8b83' },
    { t: 'box', at: [-24,9.55,1.1], size: [10,0.9,1.6], slot: 'glass', bars: false },
    { t: 'box', at: [8,9.55,1.1], size: [10,0.9,1.6], slot: 'glass', bars: false },
    { t: 'box', at: [-16,0,19], size: [12,1.5,0.5], color: '8e3b30' },
    { t: 'box', at: [2,2.9,14], size: [3,0.25,14], color: '54585a' },
    {
      t: 'rods',
      color: '54585a',
      lines: [
        [[0.8,0,9],[0.8,2.9,9],0.09],
        [[3.2,0,9],[3.2,2.9,9],0.09],
        [[0.8,0,13],[0.8,2.9,13],0.09],
        [[3.2,0,13],[3.2,2.9,13],0.09],
        [[0.8,0,17],[0.8,2.9,17],0.09],
        [[3.2,0,17],[3.2,2.9,17],0.09],
        [[0.8,0,20.5],[0.8,2.9,20.5],0.09],
        [[3.2,0,20.5],[3.2,2.9,20.5],0.09]
      ]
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
