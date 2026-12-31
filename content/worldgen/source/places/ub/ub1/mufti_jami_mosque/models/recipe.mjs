// Mufti-Jami Mosque: The Mufti-Jami mosque in Feodosia: a square hall of brown rubble stone with a low silvery dome on an octagonal drum, a porch of five arches on white columns under a green metal roof and one minaret with a gallery and green conical cap.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'mufti_jami_mosque',
  title: 'Mufti-Jami Mosque',
  anchor: [35.3918046,45.021906],
  heading: 175,
  description: 'The Mufti-Jami mosque in Feodosia: a square hall of brown rubble stone with a low silvery dome on an octagonal drum, a porch of five arches on white columns under a green metal roof and one minaret with a gallery and green conical cap.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'a8917a', trim: 'ece9e0', roof: 'c4c8c6', base: '8a7c68', glass: '2c3034', door: '8a5a24' },
  mat: { wall: 'stone_sandstone', roof: 'metal_standing_seam', trim: 'plaster_lime', roof2: 'metal_standing_seam' },
  masses: [
    {
      of: { rect: [-0.4,-2.8,21.8,18,0] },
      h: 9.6,
      floors: [4.6,4.6],
      face: {
        style: 'arched',
        bay: 4.6,
        w: 1.1,
        h: 0.55,
        surround: 'arch',
        rows: { "0": { head: 'flat', h: 0.5, surround: 'flat' } }
      },
      base: { h: 0.5 },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.3 }
    },
    { of: { rect: [-0.4,9.3,22,6,0] }, h: 6, hidden: true }
  ],
  parts: [
    { t: 'turned', at: [-0.4,-2.8], n: 8, deg: 22.5, slot: 'wall', color: 'b8ac98', layers: [[9.6,8.6],[12.6,8.6]] },
    { t: 'turned', at: [-0.4,-2.8], n: 8, deg: 22.5, slot: 'trim', color: 'ece9e0', layers: [[12.6,8.95],[13,8.95]] },
    { t: 'box', at: [-0.4,10.4,5.180000000000001], size: [1,1.5,0.1], color: '2c3034', slot: 'glass', deg: 0 },
    {
      t: 'box',
      at: [5.242712113868649,10.4,2.84271211386865],
      size: [1,1.5,0.1],
      color: '2c3034',
      slot: 'glass',
      deg: -45
    },
    { t: 'box', at: [7.58,10.4,-2.7999999999999994], size: [1,1.5,0.1], color: '2c3034', slot: 'glass', deg: -90 },
    {
      t: 'box',
      at: [5.24271211386865,10.4,-8.442712113868648],
      size: [1,1.5,0.1],
      color: '2c3034',
      slot: 'glass',
      deg: -135
    },
    {
      t: 'box',
      at: [-0.399999999999999,10.4,-10.780000000000001],
      size: [1,1.5,0.1],
      color: '2c3034',
      slot: 'glass',
      deg: -180
    },
    {
      t: 'box',
      at: [-6.0427121138686495,10.4,-8.442712113868652],
      size: [1,1.5,0.1],
      color: '2c3034',
      slot: 'glass',
      deg: -225
    },
    { t: 'box', at: [-8.38,10.4,-2.800000000000001], size: [1,1.5,0.1], color: '2c3034', slot: 'glass', deg: -270 },
    {
      t: 'box',
      at: [-6.042712113868651,10.4,2.8427121138686484],
      size: [1,1.5,0.1],
      color: '2c3034',
      slot: 'glass',
      deg: -315
    },
    { t: 'turned', at: [-0.4,-2.8], n: 24, slot: 'roof', layers: [[13,8.3],[14.6,7.3],[16,5.6],[17,3.4],[17.5,0.4]] },
    { t: 'finial', at: [-0.4,17.45,-2.8], h: 1.8, kind: 'crescent' },
    { t: 'arcade', mass: 1, edge: 0, depth: 0, h: 5.4, bay: 4.3, w: 3.7, open: 4.7, thick: 0.4, color: 'ece9e0' },
    { t: 'column', at: [-11,12.2], h: 3, r: 0.24, color: 'ece9e0' },
    { t: 'column', at: [-6.76,12.2], h: 3, r: 0.24, color: 'ece9e0' },
    { t: 'column', at: [-2.519999999999999,12.2], h: 3, r: 0.24, color: 'ece9e0' },
    { t: 'column', at: [1.720000000000001,12.2], h: 3, r: 0.24, color: 'ece9e0' },
    { t: 'column', at: [5.960000000000001,12.2], h: 3, r: 0.24, color: 'ece9e0' },
    { t: 'column', at: [10.200000000000003,12.2], h: 3, r: 0.24, color: 'ece9e0' },
    {
      t: 'sheet',
      slot: 'roof2',
      color: '5f8a72',
      faces: [[[-11.8,6.9,6.2],[11,6.9,6.2],[11.4,5.5,12.9],[-12.2,5.5,12.9]]]
    },
    { t: 'box', at: [-0.4,0,6.28], size: [2,3.2,0.12], color: '8a5a24', slot: 'door', deg: 0 },
    {
      t: 'turned',
      at: [11.8,6],
      n: 4,
      deg: 45,
      slot: 'wall',
      color: 'b8ac98',
      layers: [[0,2.5455844122715714],[5,2.4041630560342617]]
    },
    { t: 'turned', at: [11.8,6], n: 12, deg: 15, slot: 'wall', color: 'd4ccba', layers: [[5,1.6],[7,1.15],[18.4,1]] },
    {
      t: 'turned',
      at: [11.8,6],
      n: 12,
      deg: 15,
      slot: 'trim',
      color: 'd4ccba',
      layers: [[18.4,1.05],[19.5,1.7],[19.8,1.7]]
    },
    { t: 'turned', at: [11.8,6], n: 12, deg: 15, slot: 'trim', color: 'ece9e0', layers: [[19.8,1.65],[20.8,1.65]] },
    { t: 'turned', at: [11.8,6], n: 12, deg: 15, slot: 'wall', color: 'd4ccba', layers: [[20.8,0.9],[23.4,0.88]] },
    {
      t: 'turned',
      at: [11.8,6],
      n: 12,
      deg: 15,
      slot: 'roof2',
      color: '5f8a72',
      layers: [[23.4,1.3],[23.7,1.15],[26.4,0.05]]
    },
    { t: 'finial', at: [11.8,26.4,6], h: 1.1, kind: 'crescent' }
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
