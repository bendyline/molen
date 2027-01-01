// Ōi Nuclear Power Plant: The Ohi nuclear power station on Wakasa Bay: two tall cream reactor containments with domed tops and brown bands, the low buildings around them and a long turbine hall with rows of roof vents.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'i_nuclear_power_plant',
  title: 'Ōi Nuclear Power Plant',
  anchor: [135.6520207,35.5405917],
  heading: -40.101,
  description: 'The Ohi nuclear power station on Wakasa Bay: two tall cream reactor containments with domed tops and brown bands, the low buildings around them and a long turbine hall with rows of roof vents.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-100.39,47.19],[-28.99,47.28],[-28.84,59.16],[28.05,59.12],[28.06,47.05],[99.94,46.92],[100.06,-54.3],[10.57,-54.39],[10.73,-54.25],[-25.11,-54.26],[-25.1,-56.16],[-58.21,-56.09],[-58.15,-59.53],[-70.75,-59.66],[-70.85,-52.76],[-100.34,-52.82]]
    },
    {
      ring: [[6.46,108.9],[6.43,126.67],[36.6,126.67],[36.61,108.56],[108.5,108.44],[108.37,72.75],[123.55,72.84],[123.59,59.21],[-108.66,59.28],[-108.52,109.27],[-105.25,109.17],[-105.28,126.93],[-75.45,126.96],[-75.26,109.01]]
    }
  ],
  parts: []
};

const design = {
  front: 2,
  ground: false,
  tone: { wall: 'd2c6a6', wall2: 'cfc8b4', roof: '8d8a80', trim: 'd8d2c0', glass: '3c4a54', base: 'a89c80' },
  mat: { wall: 'concrete_panel', wall2: 'concrete_panel' },
  masses: [
    {
      of: 'plan',
      h: 23,
      floors: 4,
      face: { style: 'modern', bay: 7, w: 3, h: 0.32 },
      base: { h: 1.2 },
      cornice: 'band',
      corniceColor: 'b09a70',
      roof: { type: 'flat', parapet: 1 }
    },
    {
      of: 'plan:1',
      h: 30,
      floors: 3,
      slot: 'wall2',
      face: { style: 'modern', bay: 8, w: 4, h: 0.22, rows: { "0": 'blank', "1": 'blank' } },
      base: { h: 2, color: '8e8878' },
      cornice: 'band',
      corniceColor: 'a8966e',
      roof: { type: 'flat', parapet: 1 }
    },
    {
      of: { rect: [0,-20,34,46,0] },
      y: 0.02,
      h: 33,
      floors: 5,
      face: { style: 'modern', bay: 7, w: 3, h: 0.32 },
      cornice: 'band',
      corniceColor: 'b09a70',
      roof: { type: 'flat', parapet: 0.8 }
    }
  ],
  parts: [
    { t: 'turned', slot: 'wall', at: [-60,-2], n: 12, color: 'd4c29a', far: 0, layers: [[0,20.6],[50,20.6]] },
    { t: 'turned', slot: 'wall', at: [-60,-2], n: 12, color: 'c4ad80', far: 0, layers: [[50,20.6],[61,15.038],[66,0.2]] },
    { t: 'turned', slot: 'wall', at: [-60,-2], n: 32, color: 'd4c29a', layers: [[0,20.6],[50,20.6]], near: 1 },
    { t: 'turned', slot: 'trim', at: [-60,-2], n: 32, color: '8f7450', layers: [[50,21.1],[51.6,21.1]], near: 1 },
    { t: 'turned', slot: 'trim', at: [-60,-2], n: 32, color: '8f7450', layers: [[46,20.75],[47,20.75]], near: 1 },
    {
      t: 'turned',
      slot: 'wall',
      at: [-60,-2],
      n: 32,
      color: 'c4ad80',
      layers: [[51.6,20.6],[56.5,19.158],[61,15.038],[64,9.682],[65.6,4.12],[66,0.2]],
      near: 1
    },
    {
      t: 'turned',
      slot: 'trim',
      at: [-60,-2],
      n: 32,
      color: '8f7450',
      layers: [[56.5,19.278000000000002],[57.2,18.660000000000004]],
      near: 1
    },
    {
      t: 'turned',
      slot: 'trim',
      at: [-60,-2],
      n: 32,
      color: 'b8b4a8',
      layers: [[65.4,3.6],[66.8,3.6],[67.4,0.2]],
      near: 1
    },
    { t: 'box', at: [-51,24,18.2], size: [3.4,30,2.2], color: 'b9ad90', slot: 'trim' },
    { t: 'box', at: [-51,33,19.55], size: [3.8,0.3,0.4], color: '7a725e', slot: 'trim', near: 2 },
    { t: 'box', at: [-51,35.1,19.55], size: [3.8,0.3,0.4], color: '7a725e', slot: 'trim', near: 2 },
    { t: 'box', at: [-51,37.2,19.55], size: [3.8,0.3,0.4], color: '7a725e', slot: 'trim', near: 2 },
    { t: 'box', at: [-51,39.3,19.55], size: [3.8,0.3,0.4], color: '7a725e', slot: 'trim', near: 2 },
    { t: 'box', at: [-51,41.4,19.55], size: [3.8,0.3,0.4], color: '7a725e', slot: 'trim', near: 2 },
    { t: 'box', at: [-51,43.5,19.55], size: [3.8,0.3,0.4], color: '7a725e', slot: 'trim', near: 2 },
    { t: 'box', at: [-51,45.6,19.55], size: [3.8,0.3,0.4], color: '7a725e', slot: 'trim', near: 2 },
    { t: 'box', at: [-51,47.7,19.55], size: [3.8,0.3,0.4], color: '7a725e', slot: 'trim', near: 2 },
    { t: 'box', at: [-51,49.8,19.55], size: [3.8,0.3,0.4], color: '7a725e', slot: 'trim', near: 2 },
    { t: 'box', at: [-51,51.9,19.55], size: [3.8,0.3,0.4], color: '7a725e', slot: 'trim', near: 2 },
    { t: 'turned', slot: 'wall', at: [60,-4], n: 12, color: 'd4c29a', far: 0, layers: [[0,20.6],[50,20.6]] },
    { t: 'turned', slot: 'wall', at: [60,-4], n: 12, color: 'c4ad80', far: 0, layers: [[50,20.6],[61,15.038],[66,0.2]] },
    { t: 'turned', slot: 'wall', at: [60,-4], n: 32, color: 'd4c29a', layers: [[0,20.6],[50,20.6]], near: 1 },
    { t: 'turned', slot: 'trim', at: [60,-4], n: 32, color: '8f7450', layers: [[50,21.1],[51.6,21.1]], near: 1 },
    { t: 'turned', slot: 'trim', at: [60,-4], n: 32, color: '8f7450', layers: [[46,20.75],[47,20.75]], near: 1 },
    {
      t: 'turned',
      slot: 'wall',
      at: [60,-4],
      n: 32,
      color: 'c4ad80',
      layers: [[51.6,20.6],[56.5,19.158],[61,15.038],[64,9.682],[65.6,4.12],[66,0.2]],
      near: 1
    },
    {
      t: 'turned',
      slot: 'trim',
      at: [60,-4],
      n: 32,
      color: '8f7450',
      layers: [[56.5,19.278000000000002],[57.2,18.660000000000004]],
      near: 1
    },
    {
      t: 'turned',
      slot: 'trim',
      at: [60,-4],
      n: 32,
      color: 'b8b4a8',
      layers: [[65.4,3.6],[66.8,3.6],[67.4,0.2]],
      near: 1
    },
    { t: 'box', at: [69,24,16.2], size: [3.4,30,2.2], color: 'b9ad90', slot: 'trim' },
    { t: 'box', at: [69,33,17.55], size: [3.8,0.3,0.4], color: '7a725e', slot: 'trim', near: 2 },
    { t: 'box', at: [69,35.1,17.55], size: [3.8,0.3,0.4], color: '7a725e', slot: 'trim', near: 2 },
    { t: 'box', at: [69,37.2,17.55], size: [3.8,0.3,0.4], color: '7a725e', slot: 'trim', near: 2 },
    { t: 'box', at: [69,39.3,17.55], size: [3.8,0.3,0.4], color: '7a725e', slot: 'trim', near: 2 },
    { t: 'box', at: [69,41.4,17.55], size: [3.8,0.3,0.4], color: '7a725e', slot: 'trim', near: 2 },
    { t: 'box', at: [69,43.5,17.55], size: [3.8,0.3,0.4], color: '7a725e', slot: 'trim', near: 2 },
    { t: 'box', at: [69,45.6,17.55], size: [3.8,0.3,0.4], color: '7a725e', slot: 'trim', near: 2 },
    { t: 'box', at: [69,47.7,17.55], size: [3.8,0.3,0.4], color: '7a725e', slot: 'trim', near: 2 },
    { t: 'box', at: [69,49.8,17.55], size: [3.8,0.3,0.4], color: '7a725e', slot: 'trim', near: 2 },
    { t: 'box', at: [69,51.9,17.55], size: [3.8,0.3,0.4], color: '7a725e', slot: 'trim', near: 2 },
    { t: 'bands', mass: 1, ys: [20], h: 1.4, out: 0.15, color: 'a8966e' },
    {
      t: 'boxes',
      slot: 'trim',
      color: '9a968a',
      at: [[-92,29.9,80,7,2.6,6],[-92,29.9,100,7,2.6,6],[-75,29.9,80,7,2.6,6],[-75,29.9,100,7,2.6,6],[-58,29.9,80,7,2.6,6],[-58,29.9,100,7,2.6,6],[-41,29.9,80,7,2.6,6],[-41,29.9,100,7,2.6,6],[-24,29.9,80,7,2.6,6],[-24,29.9,100,7,2.6,6],[-7,29.9,80,7,2.6,6],[-7,29.9,100,7,2.6,6],[10,29.9,80,7,2.6,6],[10,29.9,100,7,2.6,6],[27,29.9,80,7,2.6,6],[27,29.9,100,7,2.6,6],[44,29.9,80,7,2.6,6],[44,29.9,100,7,2.6,6],[61,29.9,80,7,2.6,6],[61,29.9,100,7,2.6,6],[78,29.9,80,7,2.6,6],[78,29.9,100,7,2.6,6],[95,29.9,80,7,2.6,6],[95,29.9,100,7,2.6,6]]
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
