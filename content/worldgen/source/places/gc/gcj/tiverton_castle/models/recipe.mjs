// Tiverton Castle: Tiverton Castle in Devon: dark red sandstone, a square battlemented gatehouse with a pointed arch on the street, a round corner tower with a conical slate cap, low slate-roofed ranges and a cream Georgian house facing the lawn.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'tiverton_castle',
  title: 'Tiverton Castle',
  anchor: [-3.48820169,50.90626407],
  heading: -90,
  description: 'Tiverton Castle in Devon: dark red sandstone, a square battlemented gatehouse with a pointed arch on the street, a round corner tower with a conical slate cap, low slate-roofed ranges and a cream Georgian house facing the lawn.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: '8f5a4a', trim: 'c9ab84', roof: '55565c', base: '74493c', glass: '39434b', door: '4a3326', wall2: 'e8e2cc' },
  mat: { wall: 'stone_sandstone', wall2: 'stucco', roof: 'slate', trim: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [-10.5,2,30,9,0] },
      h: 6.2,
      floors: 2,
      face: { style: 'tudor', bay: 3.6, w: 1.5, h: 0.5 },
      roof: { type: 'gable', pitch: 38, over: 0.3 }
    },
    {
      of: { rect: [13.7,3.2,27,8,0] },
      h: 7,
      floors: 2,
      y: 0.02,
      face: { style: 'tudor', bay: 3.6, w: 1.8, h: 0.55 },
      roof: { type: 'flat', parapet: 1, crenel: { w: 0.8, gap: 0.7, h: 0.7 } }
    },
    {
      of: { rect: [-23.2,-10.5,7,13,0] },
      h: 6,
      floors: 2,
      y: 0.02,
      face: { style: 'tudor', bay: 3.4, w: 1.2 },
      roof: { type: 'gable', pitch: 40, dir: 90 }
    },
    {
      of: { rect: [-21,11,7,13,0] },
      h: 6,
      floors: 2,
      y: 0.02,
      face: { style: 'tudor', bay: 3.4, w: 1.2 },
      roof: { type: 'gable', pitch: 40, dir: 90 }
    },
    {
      of: { rect: [-12.5,12.6,7.6,10,0] },
      h: 11.6,
      floors: [5,3.4,3.2],
      y: 0.02,
      face: 'blank',
      faces: { "0": { style: 'tudor', bay: 3, w: 1.8, h: 0.55, rows: { "0": 'blank', "2": 'blank' } } },
      courses: [2],
      roof: { type: 'flat', parapet: 1, crenel: { w: 0.9, gap: 0.8, h: 0.9 } }
    },
    {
      of: { circle: [-27.2,-1,3.4,16,0] },
      h: 13,
      floors: 3,
      y: 0.02,
      face: { style: 'slits', n: 1 },
      roof: { type: 'cone', rise: 4.2, over: 0.3, finial: 'ball' }
    },
    {
      of: { rect: [13,-10,17,11,0] },
      h: 7.6,
      floors: 2,
      y: 0.02,
      slot: 'wall2',
      face: { style: 'georgian', bay: 3.4 },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 30 }
    },
    {
      of: { rect: [23.5,-9.5,8,10,0] },
      h: 6.5,
      floors: 2,
      y: 0.02,
      slot: 'wall2',
      face: { style: 'georgian', bay: 3 },
      roof: { type: 'hip', pitch: 30 }
    }
  ],
  parts: [
    { t: 'portal', mass: 4, edge: 0, w: 4.2, h: 4.6, d: 0.5, doorW: 2.8, doorH: 3.8, rise: 0.7 },
    { t: 'bay', mass: 6, edge: 2, w: 3.6, depth: 1.2, h: 6.6, shape: 'cant', floors: 2 },
    { t: 'flag', at: [-12.5,12.6], y: 11.6, h: 5, color: 'e8e8e8' },
    { t: 'chimneys', at: [[-20,2,10.5,1.2,0.9],[-4,2,10.5,1.2,0.9],[8,-10,11.5,1.4,0.9],[18,-10,11.5,1.4,0.9]] },
    { t: 'wall', path: [[-8.6,17.4],[8,16]], thick: 0.7, h: 2.8 }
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
