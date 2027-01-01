// Fort Dansborg: Danish fort on the beach at Tranquebar: ochre-cream ramparts round a court, and on the sea side a long upper hall with a stepped central block, a square tower and rows of pinnacles.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fort_dansborg',
  title: 'Fort Dansborg',
  anchor: [79.85571782,11.02461796],
  heading: -87.64670313,
  description: 'Danish fort on the beach at Tranquebar: ochre-cream ramparts round a court, and on the sea side a long upper hall with a stepped central block, a square tower and rows of pinnacles.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[36.63,-44.76],[-36.71,-44.98],[-43.47,-37.96],[-44.88,34.55],[-38.15,41.32],[35.91,44.72],[44.45,38.51],[44.34,-35.4]],
      holes: [[[-28.65,-34.45],[-28.13,20.96],[32.29,21.12],[32.09,1.76],[32.97,-33.76]]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  tone: { wall: 'd8bd8e', roof: 'a58a6a', roof2: '6f625a', trim: 'e4d0a8', base: 'b89a70', glass: '3a2e26', door: '4a3424' },
  mat: { wall: 'plaster_lime', roof: 'gravel', roof2: 'tile_ceramic', trim: 'plaster_lime' },
  masses: [
    {
      of: 'plan',
      h: 5.6,
      floors: 1,
      face: { style: 'arched', bay: 5, w: 1.5, h: 0.5, surround: 'none' },
      courtFace: { style: 'arched', bay: 5, w: 1.5, h: 0.5, surround: 'none' },
      base: { h: 0.6, out: 0.3 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { rect: [-4,30,54,11,0] },
      y: 5.6,
      h: 4.8,
      floors: 1,
      face: { style: 'classical', bay: 3.6, w: 1.3, h: 0.55, surround: 'lintel' },
      base: false,
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { rect: [-2,29.05,17,13.1,0] },
      y: 5.6,
      h: 10.4,
      floors: 2,
      face: { style: 'classical', bay: 3.6, w: 1.3, h: 0.55, surround: 'lintel' },
      base: false,
      cornice: 'classical',
      courses: [1],
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { rect: [-9,31,6,6,0] },
      y: 5.6,
      h: 18,
      floors: 5,
      face: { style: 'slits', bay: 3 },
      base: false,
      cornice: 'corbel',
      courses: true,
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { rect: [38.6,-8,9,40,0] },
      y: 5.6,
      h: 2.8,
      floors: 1,
      face: { style: 'classical', bay: 3.6, w: 1.3, h: 0.55, surround: 'lintel' },
      base: false,
      roof: { type: 'gable', pitch: 30, dir: 90, slot: 'roof2' }
    }
  ],
  parts: [
    { t: 'turned', at: [-30,35.2], slot: 'trim', n: 4, layers: [[11.4,0.45],[12.3,0.4],[13.200000000000001,0.04]] },
    {
      t: 'turned',
      at: [-25.272727272727273,35.2],
      slot: 'trim',
      n: 4,
      layers: [[11.4,0.45],[12.3,0.4],[13.200000000000001,0.04]]
    },
    {
      t: 'turned',
      at: [-20.545454545454547,35.2],
      slot: 'trim',
      n: 4,
      layers: [[11.4,0.45],[12.3,0.4],[13.200000000000001,0.04]]
    },
    {
      t: 'turned',
      at: [-15.818181818181818,35.2],
      slot: 'trim',
      n: 4,
      layers: [[11.4,0.45],[12.3,0.4],[13.200000000000001,0.04]]
    },
    {
      t: 'turned',
      at: [-11.09090909090909,35.2],
      slot: 'trim',
      n: 4,
      layers: [[11.4,0.45],[12.3,0.4],[13.200000000000001,0.04]]
    },
    {
      t: 'turned',
      at: [-6.363636363636363,35.2],
      slot: 'trim',
      n: 4,
      layers: [[11.4,0.45],[12.3,0.4],[13.200000000000001,0.04]]
    },
    {
      t: 'turned',
      at: [-1.6363636363636367,35.2],
      slot: 'trim',
      n: 4,
      layers: [[11.4,0.45],[12.3,0.4],[13.200000000000001,0.04]]
    },
    {
      t: 'turned',
      at: [3.0909090909090935,35.2],
      slot: 'trim',
      n: 4,
      layers: [[11.4,0.45],[12.3,0.4],[13.200000000000001,0.04]]
    },
    {
      t: 'turned',
      at: [7.81818181818182,35.2],
      slot: 'trim',
      n: 4,
      layers: [[11.4,0.45],[12.3,0.4],[13.200000000000001,0.04]]
    },
    {
      t: 'turned',
      at: [12.545454545454547,35.2],
      slot: 'trim',
      n: 4,
      layers: [[11.4,0.45],[12.3,0.4],[13.200000000000001,0.04]]
    },
    {
      t: 'turned',
      at: [17.272727272727273,35.2],
      slot: 'trim',
      n: 4,
      layers: [[11.4,0.45],[12.3,0.4],[13.200000000000001,0.04]]
    },
    { t: 'turned', at: [22,35.2], slot: 'trim', n: 4, layers: [[11.4,0.45],[12.3,0.4],[13.200000000000001,0.04]] },
    { t: 'turned', at: [-10,35.2], slot: 'trim', n: 4, layers: [[16,0.45],[16.9,0.4],[17.8,0.04]] },
    { t: 'turned', at: [-6,35.2], slot: 'trim', n: 4, layers: [[16,0.45],[16.9,0.4],[17.8,0.04]] },
    { t: 'turned', at: [-2,35.2], slot: 'trim', n: 4, layers: [[16,0.45],[16.9,0.4],[17.8,0.04]] },
    { t: 'turned', at: [2,35.2], slot: 'trim', n: 4, layers: [[16,0.45],[16.9,0.4],[17.8,0.04]] },
    { t: 'turned', at: [6,35.2], slot: 'trim', n: 4, layers: [[16,0.45],[16.9,0.4],[17.8,0.04]] },
    { t: 'turned', at: [-36.5,41.5], slot: 'trim', n: 4, layers: [[6.15,0.45],[7.050000000000001,0.4],[7.95,0.04]] },
    { t: 'turned', at: [-30,41.5], slot: 'trim', n: 4, layers: [[6.15,0.45],[7.050000000000001,0.4],[7.95,0.04]] },
    { t: 'turned', at: [-23.5,41.5], slot: 'trim', n: 4, layers: [[6.15,0.45],[7.050000000000001,0.4],[7.95,0.04]] },
    { t: 'turned', at: [-17,41.5], slot: 'trim', n: 4, layers: [[6.15,0.45],[7.050000000000001,0.4],[7.95,0.04]] },
    { t: 'turned', at: [-10.5,41.5], slot: 'trim', n: 4, layers: [[6.15,0.45],[7.050000000000001,0.4],[7.95,0.04]] },
    { t: 'turned', at: [-4,41.5], slot: 'trim', n: 4, layers: [[6.15,0.45],[7.050000000000001,0.4],[7.95,0.04]] },
    { t: 'turned', at: [2.5,41.5], slot: 'trim', n: 4, layers: [[6.15,0.45],[7.050000000000001,0.4],[7.95,0.04]] },
    { t: 'turned', at: [9,41.5], slot: 'trim', n: 4, layers: [[6.15,0.45],[7.050000000000001,0.4],[7.95,0.04]] },
    { t: 'turned', at: [15.5,41.5], slot: 'trim', n: 4, layers: [[6.15,0.45],[7.050000000000001,0.4],[7.95,0.04]] },
    { t: 'turned', at: [22,41.5], slot: 'trim', n: 4, layers: [[6.15,0.45],[7.050000000000001,0.4],[7.95,0.04]] },
    { t: 'turned', at: [28.5,41.5], slot: 'trim', n: 4, layers: [[6.15,0.45],[7.050000000000001,0.4],[7.95,0.04]] },
    { t: 'turned', at: [35,41.5], slot: 'trim', n: 4, layers: [[6.15,0.45],[7.050000000000001,0.4],[7.95,0.04]] },
    { t: 'turned', at: [-42.6,36.2], slot: 'trim', n: 4, layers: [[6.15,0.45],[7.05,0.4],[7.95,0.04]] },
    { t: 'door', mass: 2, edge: 0, w: 2.4, h: 3.4, head: 'round' },
    { t: 'arcade', mass: 2, edge: 0, depth: 0.1, h: 4.4, bay: 3.4, w: 2.2, thick: 0.4 },
    { t: 'box', at: [14,0,43], size: [0.8,5.6000000000000005,2.4], slot: 'trim' },
    { t: 'box', at: [14.8,0,43], size: [0.8,5.2,2.4], slot: 'trim' },
    { t: 'box', at: [15.6,0,43], size: [0.8,4.800000000000001,2.4], slot: 'trim' },
    { t: 'box', at: [16.4,0,43], size: [0.8,4.4,2.4], slot: 'trim' },
    { t: 'box', at: [17.2,0,43], size: [0.8,4,2.4], slot: 'trim' },
    { t: 'box', at: [18,0,43], size: [0.8,3.6,2.4], slot: 'trim' },
    { t: 'box', at: [18.8,0,43], size: [0.8,3.2,2.4], slot: 'trim' },
    { t: 'box', at: [19.6,0,43], size: [0.8,2.8000000000000003,2.4], slot: 'trim' },
    { t: 'box', at: [20.4,0,43], size: [0.8,2.4000000000000004,2.4], slot: 'trim' },
    { t: 'box', at: [21.2,0,43], size: [0.8,2,2.4], slot: 'trim' },
    { t: 'box', at: [22,0,43], size: [0.8,1.6,2.4], slot: 'trim' },
    { t: 'box', at: [22.8,0,43], size: [0.8,1.2000000000000002,2.4], slot: 'trim' },
    { t: 'box', at: [23.6,0,43], size: [0.8,0.8,2.4], slot: 'trim' },
    { t: 'box', at: [24.4,0,43], size: [0.8,0.4,2.4], slot: 'trim' },
    { t: 'flag', at: [-9,31], y: 24, h: 6 }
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
