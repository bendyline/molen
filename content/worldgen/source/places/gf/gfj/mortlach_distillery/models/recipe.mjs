// Mortlach distillery: Mortlach distillery in Dufftown: long warm-grey stone warehouses with slate roofs on both sides of the lane, a kiln with a steep pyramid roof and capped vent, a slim pagoda ventilator, cream-rendered still buildings and a thin white stack.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'mortlach_distillery',
  title: 'Mortlach distillery',
  anchor: [-3.1225781,57.443037],
  heading: -0.551935,
  description: 'Mortlach distillery in Dufftown: long warm-grey stone warehouses with slate roofs on both sides of the lane, a kiln with a steep pyramid roof and capped vent, a slim pagoda ventilator, cream-rendered still buildings and a thin white stack.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [{"ring":[[-60.16,17.05],[-52.51,17.24],[-52.85,28.02],[-41.13,28.35],[-39.43,-38.74],[-58.67,-39.35]]}],
  parts: [],
  ground: {
    x: -64.3,
    z: -54.5,
    step: 6,
    nx: 19,
    h: [7.5,7,6.4,5.8,5.2,4.6,4,3.4,2.9,2.4,2,1.5,1,0.5,0,-0.6,-1.2,-1.6,-1.9,7.3,6.8,6.2,5.6,4.9,4.3,3.7,3.1,2.6,2.1,1.7,1.2,0.7,0.2,-0.3,-0.9,-1.4,-1.9,-2.2,7.1,6.5,6,5.4,4.7,4.1,3.5,2.9,2.3,1.8,1.4,0.9,0.4,0,-0.6,-1.1,-1.6,-2.1,-2.3,6.9,6.3,5.7,5.1,4.6,4,3.3,2.7,2.1,1.6,1.1,0.7,0.2,-0.3,-0.8,-1.3,-1.7,-2.1,-2.4,6.7,6.1,5.5,5,4.4,3.8,3.1,2.4,1.9,1.4,0.9,0.4,0,-0.5,-0.9,-1.3,-1.8,-2.1,-2.4,6.6,6,5.4,4.7,4.1,3.5,2.9,2.3,1.8,1.2,0.7,0.3,-0.2,-0.6,-1,-1.4,-1.8,-2.1,-2.3,6.4,5.8,5.1,4.5,3.9,3.3,2.7,2.1,1.6,1,0.5,0.1,-0.3,-0.7,-1.1,-1.4,-1.7,-2,-2.2,6.3,5.6,4.9,4.3,3.7,3.1,2.5,1.9,1.4,0.9,0.5,0,-0.4,-0.8,-1.1,-1.4,-1.7,-1.9,-2.1,6.2,5.5,4.8,4.2,3.6,2.9,2.3,1.7,1.2,0.8,0.4,0,-0.4,-0.8,-1.1,-1.4,-1.7,-1.8,-2,6.2,5.4,4.7,4.1,3.5,2.8,2.2,1.6,1.1,0.7,0.3,-0.1,-0.5,-0.8,-1.1,-1.4,-1.6,-1.8,-1.9,6.1,5.4,4.7,4.1,3.4,2.8,2.1,1.6,1.1,0.6,0.2,-0.1,-0.5,-0.8,-1.1,-1.3,-1.5,-1.7,-1.8,6.1,5.4,4.7,4,3.4,2.8,2.1,1.6,1.1,0.6,0.2,-0.2,-0.5,-0.8,-1,-1.3,-1.4,-1.6,-1.6,6.1,5.5,4.7,4,3.4,2.7,2.1,1.6,1.1,0.6,0.2,-0.2,-0.5,-0.8,-1,-1.2,-1.4,-1.5,-1.5,6.1,5.4,4.8,4,3.4,2.7,2.1,1.6,1.1,0.6,0.1,-0.2,-0.5,-0.8,-1,-1.2,-1.4,-1.4,-1.4,6.1,5.4,4.8,4.1,3.4,2.7,2.2,1.6,1.1,0.6,0.2,-0.2,-0.5,-0.8,-1,-1.2,-1.3,-1.3,-1.3,6.2,5.5,4.8,4.1,3.5,2.8,2.2,1.6,1.1,0.6,0.2,-0.2,-0.5,-0.8,-1,-1.2,-1.3,-1.3,-1.2,6.4,5.7,5,4.3,3.6,2.9,2.3,1.7,1.1,0.7,0.2,-0.2,-0.5,-0.8,-1,-1.1,-1.2,-1.2,-1.1,6.7,5.9,5.2,4.5,3.8,3.1,2.4,1.8,1.2,0.7,0.2,-0.2,-0.5,-0.8,-1,-1.1,-1.2,-1.1,-1,7,6.3,5.5,4.7,4,3.3,2.6,1.9,1.3,0.7,0.2,-0.2,-0.6,-0.9,-1,-1.1,-1.1,-1,-0.8,7.5,6.6,5.8,5,4.3,3.5,2.8,2.1,1.5,0.8,0.3,-0.2,-0.6,-0.9,-1,-1.2,-1.1,-0.9,-0.7]
  }
};

const design = {
  front: 1,
  tone: {
    wall: 'a2977f',
    wall2: 'e2ddcc',
    roof: '50565c',
    trim: 'c3b99f',
    base: '857c6a',
    glass: '30383e',
    door: '2f5a40',
    metal: 'c9cccc'
  },
  mat: { wall: 'stone_drywall', wall2: 'plaster_lime', roof: 'slate', trim: 'stone_sandstone', base: 'stone_drywall' },
  masses: [
    {
      of: { ring: [[-22.1,1],[17.75,1],[17.7,-13.4],[-22.1,-13.3]] },
      h: 8.6,
      floors: 3,
      face: { style: 'mill', bay: 3.6, w: 0.95, h: 0.4, lights: [2,3], trim: 'c3b99f' },
      roof: { type: 'gable', dir: 0, pitch: 36, over: 0.15, verge: 'coped', color: '50565c' }
    },
    {
      of: { ring: [[-22.1,15.1],[17.8,15],[17.75,1],[-22.1,1]] },
      h: 8.6,
      floors: 3,
      face: { style: 'mill', bay: 3.6, w: 0.95, h: 0.4, lights: [2,3], trim: 'c3b99f' },
      roof: { type: 'gable', dir: 0, pitch: 36, over: 0.15, verge: 'coped', color: '50565c' }
    },
    {
      of: { ring: [[-22.1,-12.5],[-10.2,-12.5],[-10.2,-38],[-22.1,-38]] },
      h: 8.2,
      floors: 3,
      face: { style: 'mill', bay: 3.6, w: 0.95, h: 0.4, lights: [2,3], trim: 'c3b99f' },
      roof: { type: 'gable', dir: 90, pitch: 36, over: 0.15, verge: 'coped', color: '50565c' }
    },
    {
      of: { rect: [-16.15,-44.2,11.9,12.2,0] },
      h: 9.4,
      y: 0.02,
      floors: 3,
      face: { style: 'mill', bay: 3.6, w: 0.95, h: 0.4, lights: [2,3], trim: 'c3b99f' },
      cornice: 'eaves',
      roof: { type: 'flat' }
    },
    {
      of: { ring: [[11.4,49.4],[23.2,49.5],[23.3,14.5],[11.4,14.5]] },
      h: 7.8,
      floors: 3,
      face: { style: 'mill', bay: 3.6, w: 0.95, h: 0.4, lights: [2,3], trim: 'c3b99f' },
      roof: { type: 'gable', dir: 90, pitch: 36, over: 0.15, verge: 'coped', color: '50565c', gableColor: 'e2ddcc' },
      slot: 'wall2'
    },
    {
      of: { ring: [[17,16.8],[36.5,16.8],[36.5,8.3],[17,8.3]] },
      h: 5.4,
      floors: 1,
      face: { style: 'mill', bay: 3.6, w: 0.95, h: 0.4, lights: [2,3], trim: 'c3b99f' },
      roof: { type: 'gable', dir: 0, pitch: 36, over: 0.15, verge: 'coped', color: '50565c', gableColor: 'e2ddcc' },
      slot: 'wall2'
    },
    {
      of: 'plan',
      h: 8.4,
      floors: 3,
      y: 0.02,
      face: { style: 'mill', bay: 3.6, w: 0.95, h: 0.4, lights: [2,3], trim: 'c3b99f' },
      roof: { type: 'gable', pitch: 34, dir: 90, over: 0.15, color: '50565c', maxGable: 22 }
    },
    {
      of: { rect: [-3,-22,12,8,0] },
      h: 5.6,
      floors: 2,
      face: { style: 'mill', bay: 3.6, w: 0.95, h: 0.4, lights: [2,3], trim: 'c3b99f' },
      roof: { type: 'pyramid', rise: 4.2, over: 0.4, color: '50565c' }
    },
    {
      of: { rect: [-43,-6,6,8,0] },
      h: 14,
      y: 0.02,
      floors: 4,
      face: { style: 'mill', bay: 3.6, w: 0.95, h: 0.4, lights: [2,3], trim: 'c3b99f' },
      roof: { type: 'hip', pitch: 30, over: 0.3, color: '50565c' }
    }
  ],
  parts: [
    {
      t: 'turned',
      at: [-16.15,-44.2],
      slot: 'roof',
      color: '50565c',
      n: 4,
      deg: 45,
      layers: [[9.4,8.864570696119914],[16.778,2.3779999999999997]]
    },
    { t: 'box', at: [-16.15,16.54,-44.2], size: [3.045,2.6,3.045], color: '5d5850', slot: 'trim' },
    {
      t: 'turned',
      at: [-16.15,-44.2],
      slot: 'roof',
      color: '43484d',
      n: 4,
      deg: 45,
      layers: [[19.09,3.248],[19.49,3.3349999999999995],[20.04,1.015]]
    },
    { t: 'turned', at: [-49.6,6], n: 8, slot: 'trim', color: '4a4a46', layers: [[12.2,1],[14.799999999999999,0.95]] },
    {
      t: 'turned',
      at: [-49.6,6],
      n: 8,
      slot: 'roof',
      color: '3c4248',
      layers: [[14.7,1.85],[14.95,1.7],[15.6,0.8],[16.299999999999997,0.35],[16.799999999999997,0.08]]
    },
    { t: 'finial', at: [-49.6,16.7,6], h: 0.9, kind: 'ball' },
    { t: 'turned', at: [-16.15,-20], n: 8, slot: 'trim', color: '4a4a46', layers: [[12.2,1],[14.799999999999999,0.95]] },
    {
      t: 'turned',
      at: [-16.15,-20],
      n: 8,
      slot: 'roof',
      color: '3c4248',
      layers: [[14.7,1.85],[14.95,1.7],[15.6,0.8],[16.299999999999997,0.35],[16.799999999999997,0.08]]
    },
    { t: 'finial', at: [-16.15,16.7,-20], h: 0.9, kind: 'ball' },
    { t: 'door', mass: 6, edge: 0, w: 2.6, h: 3, color: '2f5a40' },
    { t: 'door', mass: 0, edge: 3, u: 0.5, w: 3, h: 3.2, surround: 'flat', lights: [2,3], color: '2f5a40' },
    { t: 'door', mass: 2, edge: 3, u: 0.6, w: 2.6, h: 2.9, surround: 'flat', color: '8a3228' },
    { t: 'box', at: [-30.9,6.4,10], size: [18,0.5,1.6], color: '3c3a36', slot: 'paint' },
    { t: 'box', at: [-30.9,6.9,9.25], size: [18,1,0.08], color: '3c3a36', slot: 'paint', near: 1 },
    { t: 'box', at: [-30.9,6.9,10.75], size: [18,1,0.08], color: '3c3a36', slot: 'paint', near: 1 },
    {
      t: 'turned',
      at: [23.8,1.2],
      slot: 'trim',
      color: 'd9dbda',
      n: 10,
      layers: [[0,0.8],[24,0.5],[24.1,0.65],[24.6,0.65]]
    },
    { t: 'boxes', near: 1, slot: 'trim', color: 'c9ccce', at: [[2,11.9,8,1.4,1.9,6]] }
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
