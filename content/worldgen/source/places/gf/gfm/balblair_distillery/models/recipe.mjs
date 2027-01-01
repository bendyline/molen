// Balblair Distillery: A Highland distillery of rubble sandstone with dark slate roofs round a forecourt: a round red brick chimney, the pagoda-capped kiln, roof ventilators and rows of gabled warehouses.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'balblair_distillery',
  title: 'Balblair Distillery',
  anchor: [-4.1812196,57.8408316],
  heading: 45,
  description: 'A Highland distillery of rubble sandstone with dark slate roofs round a forecourt: a round red brick chimney, the pagoda-capped kiln, roof ventilators and rows of gabled warehouses.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -37.1,
    z: -25.9,
    step: 6,
    nx: 14,
    h: [-1,-0.9,-0.8,-0.7,-0.6,-0.5,-0.4,-0.3,-0.2,-0.1,0,0.1,0.3,0.4,-0.9,-0.8,-0.7,-0.6,-0.5,-0.4,-0.4,-0.3,-0.1,0,0.1,0.2,0.3,0.4,-0.8,-0.7,-0.6,-0.5,-0.4,-0.4,-0.3,-0.2,0,0,0.1,0.3,0.4,0.5,-0.8,-0.7,-0.5,-0.4,-0.4,-0.3,-0.2,-0.1,0,0.1,0.2,0.3,0.4,0.5,-0.7,-0.6,-0.4,-0.4,-0.3,-0.2,-0.1,0,0.1,0.2,0.2,0.3,0.4,0.5,-0.7,-0.5,-0.4,-0.3,-0.2,-0.1,0,0.1,0.2,0.2,0.3,0.4,0.4,0.5,-0.7,-0.5,-0.4,-0.3,-0.2,0,0.1,0.2,0.2,0.3,0.4,0.4,0.5,0.6,-0.7,-0.5,-0.4,-0.2,-0.1,0,0.1,0.2,0.3,0.4,0.4,0.5,0.6,0.6,-0.7,-0.5,-0.3,-0.1,0,0,0.1,0.2,0.3,0.4,0.4,0.5,0.6,0.6,-0.7,-0.5,-0.3,-0.1,0,0.1,0.1,0.2,0.3,0.3,0.4,0.5,0.5,0.6,-0.7,-0.5,-0.3,-0.2,0,0.1,0.2,0.3,0.3,0.4,0.5,0.5,0.6,0.7,-0.7,-0.5,-0.4,-0.2,0,0.1,0.2,0.3,0.4,0.5,0.5,0.6,0.7,0.7,-0.7,-0.5,-0.4,-0.3,-0.1,0.1,0.2,0.3,0.4,0.5,0.6,0.6,0.7,0.8,-0.7,-0.5,-0.4,-0.3,-0.2,0,0.2,0.2,0.3,0.5,0.6,0.6,0.7,0.8,-0.7,-0.5,-0.4,-0.3,-0.2,0,0.1,0.2,0.3,0.5,0.6,0.6,0.7,0.8,-0.7,-0.5,-0.4,-0.3,-0.2,0,0.1,0.2,0.3,0.5,0.6,0.7,0.8,0.8]
  }
};

const design = {
  front: 0,
  tone: {
    wall: '8a6d5a',
    wall2: '7d6a5c',
    trim: '9a4a40',
    roof: '45464a',
    roof2: '6d7378',
    base: '5f4f42',
    glass: '3a444c',
    door: '7a3a32'
  },
  mat: { wall: 'stone_drywall', wall2: 'stone_drywall', roof: 'slate', roof2: 'metal_standing_seam' },
  masses: [
    {
      of: { rect: [27.200000000000003,-8.8,10.8,22.4,0] },
      h: 3.6,
      floors: 1,
      face: { style: 'cottage', bay: 3.4, w: 1.4, h: 0.5, frame: '9a4a40' },
      roof: { type: 'gable', pitch: 38, dir: 90, over: 0.35, verge: 'coped' }
    },
    {
      of: { rect: [14.350000000000001,-14.55,14.9,14.100000000000001,0] },
      y: 0.02,
      h: 6.2,
      floors: 2,
      slot: 'wall2',
      face: { style: 'cottage', bay: 3.2, w: 1.1 },
      roof: { type: 'gable', pitch: 38, over: 0.3 }
    },
    {
      of: { rect: [6.8999999999999995,-0.8500000000000001,11.4,15.100000000000001,0] },
      h: 5.3,
      floors: 2,
      face: { style: 'cottage', bay: 3, w: 1.1 },
      roof: { type: 'gable', pitch: 38, dir: 0 }
    },
    {
      of: { rect: [-5.249999999999999,-14.85,24.299999999999997,12.7,0] },
      h: 5.6,
      floors: 2,
      slot: 'wall2',
      face: { style: 'cottage', bay: 3.2, w: 1.1 },
      roof: { type: 'gable', pitch: 36 }
    },
    {
      of: { rect: [-25.099999999999998,-12.85,15.399999999999999,11.7,0] },
      y: 0.02,
      h: 4.6,
      floors: 1,
      face: { style: 'cottage', bay: 3.4, w: 1.2 },
      roof: { type: 'gable', pitch: 36 }
    },
    {
      of: { rect: [-23.5,6.9,18.200000000000003,27.8,0] },
      h: 4,
      floors: 1,
      face: { style: 'cottage', bay: 3.6, w: 1.1 },
      roof: { type: 'gable', pitch: 34, dir: 90, over: 0.3 }
    },
    {
      of: { rect: [12,17.15,42,11.1,0] },
      y: 0.02,
      h: 3.2,
      floors: 1,
      slot: 'wall2',
      face: { style: 'slits', bay: 6, w: 0.8, h: 0.35 },
      roof: { type: 'gable', pitch: 30, dir: 0 }
    },
    {
      of: { rect: [12,28.45,42,11.100000000000001,0] },
      y: 0.02,
      h: 3.2,
      floors: 1,
      slot: 'wall2',
      face: { style: 'slits', bay: 6, w: 0.8, h: 0.35 },
      roof: { type: 'gable', pitch: 30, dir: 0 }
    },
    {
      of: { rect: [12,39.75,42,11.099999999999994,0] },
      y: 0.02,
      h: 3.2,
      floors: 1,
      slot: 'wall2',
      face: { style: 'slits', bay: 6, w: 0.8, h: 0.35 },
      roof: { type: 'gable', pitch: 30, dir: 0 }
    },
    {
      of: { rect: [12,51.05000000000001,42,11.100000000000001,0] },
      y: 0.02,
      h: 3.2,
      floors: 1,
      slot: 'wall2',
      face: { style: 'slits', bay: 6, w: 0.8, h: 0.35 },
      roof: { type: 'gable', pitch: 30, dir: 0 }
    },
    {
      of: { rect: [10.5,-10.9,8,8.2,0] },
      y: 0.02,
      h: 9.2,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'pyramid', rise: 7, over: 0.4 }
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 1, u: 0.3, w: 1.5, h: 2.5 },
    { t: 'gable', mass: 0, edge: 1, u: 0.86, w: 5.4, h: 2.6, out: 0.5 },
    { t: 'boxes', at: [[33.25,2.5,-15.6,0.12,1.2,1.8]], slot: 'glass' },
    { t: 'boxes', slot: 'wall2', color: '5b5550', at: [[10.5,14.6,-11.5,2.4,2.2,2.4]] },
    {
      t: 'turned',
      slot: 'roof',
      at: [10.5,-11.5],
      n: 4,
      deg: 45,
      color: '3a3d42',
      layers: [[16.7,2.6],[17.2,1.7],[18.4,0.55],[19,0.2],[20.1,0.05]]
    },
    {
      t: 'turned',
      slot: 'wall',
      at: [5.5,3.5],
      n: 14,
      color: '8a4c3e',
      layers: [[0,2.3],[23.4,1.55],[23.5,1.8],[25,1.8],[25.1,1.5]]
    },
    { t: 'turned', slot: 'trim', at: [5.5,3.5], n: 14, color: '2e2a28', layers: [[25.1,1.6],[26.6,1.6]] },
    { t: 'boxes', slot: 'trim', color: 'd8d6cc', at: [[13,8.6,-18,4.6,1.3,2]] },
    { t: 'boxes', slot: 'roof2', color: '5a6066', at: [[13,9.9,-18,5.2,0.35,2.6]] },
    { t: 'boxes', slot: 'trim', color: 'd8d6cc', at: [[-4,7.9,-15,4.6,1.3,2]] },
    { t: 'boxes', slot: 'roof2', color: '5a6066', at: [[-4,9.2,-15,5.2,0.35,2.6]] },
    { t: 'boxes', slot: 'trim', color: 'd8d6cc', at: [[-12,7.9,-15,4.6,1.3,2]] },
    { t: 'boxes', slot: 'roof2', color: '5a6066', at: [[-12,9.2,-15,5.2,0.35,2.6]] },
    { t: 'chimneys', at: [[32,-9,7.6,0.9,0.7],[-25,20,8.4,0.9,0.7]] }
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
