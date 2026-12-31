// Sankyo Warehouses: Sankyo Warehouses in Sakata: a row of twelve rice storehouses with white gable ends, black board walls, grey tiled roofs and lower pent roofs along the front.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'sankyo_warehouses',
  title: 'Sankyo Warehouses',
  anchor: [139.83671897,38.9114338],
  heading: -10.125,
  description: 'Sankyo Warehouses in Sakata: a row of twelve rice storehouses with white gable ends, black board walls, grey tiled roofs and lower pent roofs along the front.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: '322a25', roof: '45464b', trim: 'e4e2da', glass: '24282c' },
  mat: { wall: 'plaster_lime', roof: 'tile_flat' },
  masses: [
    {
      of: { rect: [0,-94.19999999999999,29,15.2,0] },
      h: 4.4,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 28, over: 0.55, gableColor: 'fbf9f1' }
    },
    {
      of: { rect: [15.6,-94.19999999999999,2.2,15.2,0] },
      y: 0.02,
      h: 2.7,
      face: 'blank',
      base: false,
      cornice: 'none',
      color: '2b2521',
      roof: { type: 'flat', parapet: 0 }
    },
    {
      of: { rect: [0,-78.5,29,15.2,0] },
      h: 4.4,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 28, over: 0.55, gableColor: 'fbf9f1' }
    },
    {
      of: { rect: [15.6,-78.5,2.2,15.2,0] },
      y: 0.02,
      h: 2.7,
      face: 'blank',
      base: false,
      cornice: 'none',
      color: '2b2521',
      roof: { type: 'flat', parapet: 0 }
    },
    {
      of: { rect: [0,-62.8,29,15.2,0] },
      h: 4.4,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 28, over: 0.55, gableColor: 'fbf9f1' }
    },
    {
      of: { rect: [15.6,-62.8,2.2,15.2,0] },
      y: 0.02,
      h: 2.7,
      face: 'blank',
      base: false,
      cornice: 'none',
      color: '2b2521',
      roof: { type: 'flat', parapet: 0 }
    },
    {
      of: { rect: [0,-47.099999999999994,29,15.2,0] },
      h: 4.4,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 28, over: 0.55, gableColor: 'fbf9f1' }
    },
    {
      of: { rect: [15.6,-47.099999999999994,2.2,15.2,0] },
      y: 0.02,
      h: 2.7,
      face: 'blank',
      base: false,
      cornice: 'none',
      color: '2b2521',
      roof: { type: 'flat', parapet: 0 }
    },
    {
      of: { rect: [0,-31.4,29,15.2,0] },
      h: 4.4,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 28, over: 0.55, gableColor: 'fbf9f1' }
    },
    {
      of: { rect: [15.6,-31.4,2.2,15.2,0] },
      y: 0.02,
      h: 2.7,
      face: 'blank',
      base: false,
      cornice: 'none',
      color: '2b2521',
      roof: { type: 'flat', parapet: 0 }
    },
    {
      of: { rect: [0,-15.7,29,15.2,0] },
      h: 4.4,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 28, over: 0.55, gableColor: 'fbf9f1' }
    },
    {
      of: { rect: [15.6,-15.7,2.2,15.2,0] },
      y: 0.02,
      h: 2.7,
      face: 'blank',
      base: false,
      cornice: 'none',
      color: '2b2521',
      roof: { type: 'flat', parapet: 0 }
    },
    {
      of: { rect: [0,0,29,15.2,0] },
      h: 4.4,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 28, over: 0.55, gableColor: 'fbf9f1' }
    },
    {
      of: { rect: [15.6,0,2.2,15.2,0] },
      y: 0.02,
      h: 2.7,
      face: 'blank',
      base: false,
      cornice: 'none',
      color: '2b2521',
      roof: { type: 'flat', parapet: 0 }
    },
    {
      of: { rect: [0,15.7,29,15.2,0] },
      h: 4.4,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 28, over: 0.55, gableColor: 'fbf9f1' }
    },
    {
      of: { rect: [15.6,15.7,2.2,15.2,0] },
      y: 0.02,
      h: 2.7,
      face: 'blank',
      base: false,
      cornice: 'none',
      color: '2b2521',
      roof: { type: 'flat', parapet: 0 }
    },
    {
      of: { rect: [0,31.4,29,15.2,0] },
      h: 4.4,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 28, over: 0.55, gableColor: 'fbf9f1' }
    },
    {
      of: { rect: [15.6,31.4,2.2,15.2,0] },
      y: 0.02,
      h: 2.7,
      face: 'blank',
      base: false,
      cornice: 'none',
      color: '2b2521',
      roof: { type: 'flat', parapet: 0 }
    },
    {
      of: { rect: [0,47.099999999999994,29,15.2,0] },
      h: 4.4,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 28, over: 0.55, gableColor: 'fbf9f1' }
    },
    {
      of: { rect: [15.6,47.099999999999994,2.2,15.2,0] },
      y: 0.02,
      h: 2.7,
      face: 'blank',
      base: false,
      cornice: 'none',
      color: '2b2521',
      roof: { type: 'flat', parapet: 0 }
    },
    {
      of: { rect: [0,62.8,29,15.2,0] },
      h: 4.4,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 28, over: 0.55, gableColor: 'fbf9f1' }
    },
    {
      of: { rect: [15.6,62.8,2.2,15.2,0] },
      y: 0.02,
      h: 2.7,
      face: 'blank',
      base: false,
      cornice: 'none',
      color: '2b2521',
      roof: { type: 'flat', parapet: 0 }
    },
    {
      of: { rect: [0,78.5,29,15.2,0] },
      h: 4.4,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 28, over: 0.55, gableColor: 'fbf9f1' }
    },
    {
      of: { rect: [15.6,78.5,2.2,15.2,0] },
      y: 0.02,
      h: 2.7,
      face: 'blank',
      base: false,
      cornice: 'none',
      color: '2b2521',
      roof: { type: 'flat', parapet: 0 }
    }
  ],
  parts: [
    {
      t: 'sheet',
      slot: 'roof',
      color: '56565c',
      faces: [
        [[14.52,3.85,-101.74999999999999],[14.52,3.85,-86.64999999999999],[17.25,2.78,-86.64999999999999],[17.25,2.78,-101.74999999999999]]
      ]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'ecebe4',
      near: 2,
      at: [[14.64,4.55,-96.39999999999999,0.05,1.5,0.09,0],[14.64,5.25,-96.39999999999999,0.05,0.09,1.3,0]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'ecebe4',
      near: 2,
      at: [[14.64,4.55,-91.99999999999999,0.05,1.5,0.09,0],[14.64,5.25,-91.99999999999999,0.05,0.09,1.3,0]]
    },
    { t: 'boxes', slot: 'trim', color: '151210', at: [[16.76,0,-90.99999999999999,0.1,2.3,3.2,0]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: '5b4c3e',
      near: 1,
      at: [[16.74,1.5,-97.79999999999998,0.08,0.9,5.4,0],[14.57,6.35,-94.19999999999999,0.1,0.28,9,0]]
    },
    { t: 'boxes', slot: 'roof', color: '38383c', near: 1, at: [[17.3,2.55,-90.99999999999999,1.5,0.18,4.2,0]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: '2b2521',
      near: 2,
      at: [[17.9,0,-92.94999999999999,0.18,2.6,0.18,0],[17.9,0,-89.04999999999998,0.18,2.6,0.18,0]]
    },
    {
      t: 'sheet',
      slot: 'roof',
      color: '56565c',
      faces: [[[14.52,3.85,-86.05],[14.52,3.85,-70.95],[17.25,2.78,-70.95],[17.25,2.78,-86.05]]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'ecebe4',
      near: 2,
      at: [[14.64,4.55,-80.7,0.05,1.5,0.09,0],[14.64,5.25,-80.7,0.05,0.09,1.3,0]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'ecebe4',
      near: 2,
      at: [[14.64,4.55,-76.3,0.05,1.5,0.09,0],[14.64,5.25,-76.3,0.05,0.09,1.3,0]]
    },
    { t: 'boxes', slot: 'trim', color: '151210', at: [[16.76,0,-75.3,0.1,2.3,3.2,0]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: '5b4c3e',
      near: 1,
      at: [[16.74,1.5,-82.1,0.08,0.9,5.4,0],[14.57,6.35,-78.5,0.1,0.28,9,0]]
    },
    { t: 'boxes', slot: 'roof', color: '38383c', near: 1, at: [[17.3,2.55,-75.3,1.5,0.18,4.2,0]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: '2b2521',
      near: 2,
      at: [[17.9,0,-77.25,0.18,2.6,0.18,0],[17.9,0,-73.35,0.18,2.6,0.18,0]]
    },
    {
      t: 'sheet',
      slot: 'roof',
      color: '56565c',
      faces: [[[14.52,3.85,-70.35],[14.52,3.85,-55.25],[17.25,2.78,-55.25],[17.25,2.78,-70.35]]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'ecebe4',
      near: 2,
      at: [[14.64,4.55,-65,0.05,1.5,0.09,0],[14.64,5.25,-65,0.05,0.09,1.3,0]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'ecebe4',
      near: 2,
      at: [[14.64,4.55,-60.599999999999994,0.05,1.5,0.09,0],[14.64,5.25,-60.599999999999994,0.05,0.09,1.3,0]]
    },
    { t: 'boxes', slot: 'trim', color: '151210', at: [[16.76,0,-59.599999999999994,0.1,2.3,3.2,0]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: '5b4c3e',
      near: 1,
      at: [[16.74,1.5,-66.39999999999999,0.08,0.9,5.4,0],[14.57,6.35,-62.8,0.1,0.28,9,0]]
    },
    { t: 'boxes', slot: 'roof', color: '38383c', near: 1, at: [[17.3,2.55,-59.599999999999994,1.5,0.18,4.2,0]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: '2b2521',
      near: 2,
      at: [[17.9,0,-61.55,0.18,2.6,0.18,0],[17.9,0,-57.65,0.18,2.6,0.18,0]]
    },
    {
      t: 'sheet',
      slot: 'roof',
      color: '56565c',
      faces: [[[14.52,3.85,-54.64999999999999],[14.52,3.85,-39.55],[17.25,2.78,-39.55],[17.25,2.78,-54.64999999999999]]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'ecebe4',
      near: 2,
      at: [[14.64,4.55,-49.3,0.05,1.5,0.09,0],[14.64,5.25,-49.3,0.05,0.09,1.3,0]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'ecebe4',
      near: 2,
      at: [[14.64,4.55,-44.89999999999999,0.05,1.5,0.09,0],[14.64,5.25,-44.89999999999999,0.05,0.09,1.3,0]]
    },
    { t: 'boxes', slot: 'trim', color: '151210', at: [[16.76,0,-43.89999999999999,0.1,2.3,3.2,0]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: '5b4c3e',
      near: 1,
      at: [[16.74,1.5,-50.699999999999996,0.08,0.9,5.4,0],[14.57,6.35,-47.099999999999994,0.1,0.28,9,0]]
    },
    { t: 'boxes', slot: 'roof', color: '38383c', near: 1, at: [[17.3,2.55,-43.89999999999999,1.5,0.18,4.2,0]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: '2b2521',
      near: 2,
      at: [[17.9,0,-45.849999999999994,0.18,2.6,0.18,0],[17.9,0,-41.949999999999996,0.18,2.6,0.18,0]]
    },
    {
      t: 'sheet',
      slot: 'roof',
      color: '56565c',
      faces: [
        [[14.52,3.85,-38.949999999999996],[14.52,3.85,-23.849999999999998],[17.25,2.78,-23.849999999999998],[17.25,2.78,-38.949999999999996]]
      ]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'ecebe4',
      near: 2,
      at: [[14.64,4.55,-33.6,0.05,1.5,0.09,0],[14.64,5.25,-33.6,0.05,0.09,1.3,0]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'ecebe4',
      near: 2,
      at: [[14.64,4.55,-29.2,0.05,1.5,0.09,0],[14.64,5.25,-29.2,0.05,0.09,1.3,0]]
    },
    { t: 'boxes', slot: 'trim', color: '151210', at: [[16.76,0,-28.2,0.1,2.3,3.2,0]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: '5b4c3e',
      near: 1,
      at: [[16.74,1.5,-35,0.08,0.9,5.4,0],[14.57,6.35,-31.4,0.1,0.28,9,0]]
    },
    { t: 'boxes', slot: 'roof', color: '38383c', near: 1, at: [[17.3,2.55,-28.2,1.5,0.18,4.2,0]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: '2b2521',
      near: 2,
      at: [[17.9,0,-30.15,0.18,2.6,0.18,0],[17.9,0,-26.25,0.18,2.6,0.18,0]]
    },
    {
      t: 'sheet',
      slot: 'roof',
      color: '56565c',
      faces: [[[14.52,3.85,-23.25],[14.52,3.85,-8.149999999999999],[17.25,2.78,-8.149999999999999],[17.25,2.78,-23.25]]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'ecebe4',
      near: 2,
      at: [[14.64,4.55,-17.9,0.05,1.5,0.09,0],[14.64,5.25,-17.9,0.05,0.09,1.3,0]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'ecebe4',
      near: 2,
      at: [[14.64,4.55,-13.5,0.05,1.5,0.09,0],[14.64,5.25,-13.5,0.05,0.09,1.3,0]]
    },
    { t: 'boxes', slot: 'trim', color: '151210', at: [[16.76,0,-12.5,0.1,2.3,3.2,0]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: '5b4c3e',
      near: 1,
      at: [[16.74,1.5,-19.3,0.08,0.9,5.4,0],[14.57,6.35,-15.7,0.1,0.28,9,0]]
    },
    { t: 'boxes', slot: 'roof', color: '38383c', near: 1, at: [[17.3,2.55,-12.5,1.5,0.18,4.2,0]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: '2b2521',
      near: 2,
      at: [[17.9,0,-14.45,0.18,2.6,0.18,0],[17.9,0,-10.549999999999999,0.18,2.6,0.18,0]]
    },
    {
      t: 'sheet',
      slot: 'roof',
      color: '56565c',
      faces: [[[14.52,3.85,-7.55],[14.52,3.85,7.55],[17.25,2.78,7.55],[17.25,2.78,-7.55]]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'ecebe4',
      near: 2,
      at: [[14.64,4.55,-2.2,0.05,1.5,0.09,0],[14.64,5.25,-2.2,0.05,0.09,1.3,0]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'ecebe4',
      near: 2,
      at: [[14.64,4.55,2.2,0.05,1.5,0.09,0],[14.64,5.25,2.2,0.05,0.09,1.3,0]]
    },
    { t: 'boxes', slot: 'trim', color: '151210', at: [[16.76,0,3.2,0.1,2.3,3.2,0]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: '5b4c3e',
      near: 1,
      at: [[16.74,1.5,-3.6,0.08,0.9,5.4,0],[14.57,6.35,0,0.1,0.28,9,0]]
    },
    { t: 'boxes', slot: 'roof', color: '38383c', near: 1, at: [[17.3,2.55,3.2,1.5,0.18,4.2,0]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: '2b2521',
      near: 2,
      at: [[17.9,0,1.25,0.18,2.6,0.18,0],[17.9,0,5.15,0.18,2.6,0.18,0]]
    },
    {
      t: 'sheet',
      slot: 'roof',
      color: '56565c',
      faces: [[[14.52,3.85,8.149999999999999],[14.52,3.85,23.25],[17.25,2.78,23.25],[17.25,2.78,8.149999999999999]]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'ecebe4',
      near: 2,
      at: [[14.64,4.55,13.5,0.05,1.5,0.09,0],[14.64,5.25,13.5,0.05,0.09,1.3,0]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'ecebe4',
      near: 2,
      at: [[14.64,4.55,17.9,0.05,1.5,0.09,0],[14.64,5.25,17.9,0.05,0.09,1.3,0]]
    },
    { t: 'boxes', slot: 'trim', color: '151210', at: [[16.76,0,18.9,0.1,2.3,3.2,0]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: '5b4c3e',
      near: 1,
      at: [[16.74,1.5,12.1,0.08,0.9,5.4,0],[14.57,6.35,15.7,0.1,0.28,9,0]]
    },
    { t: 'boxes', slot: 'roof', color: '38383c', near: 1, at: [[17.3,2.55,18.9,1.5,0.18,4.2,0]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: '2b2521',
      near: 2,
      at: [[17.9,0,16.95,0.18,2.6,0.18,0],[17.9,0,20.85,0.18,2.6,0.18,0]]
    },
    {
      t: 'sheet',
      slot: 'roof',
      color: '56565c',
      faces: [
        [[14.52,3.85,23.849999999999998],[14.52,3.85,38.949999999999996],[17.25,2.78,38.949999999999996],[17.25,2.78,23.849999999999998]]
      ]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'ecebe4',
      near: 2,
      at: [[14.64,4.55,29.2,0.05,1.5,0.09,0],[14.64,5.25,29.2,0.05,0.09,1.3,0]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'ecebe4',
      near: 2,
      at: [[14.64,4.55,33.6,0.05,1.5,0.09,0],[14.64,5.25,33.6,0.05,0.09,1.3,0]]
    },
    { t: 'boxes', slot: 'trim', color: '151210', at: [[16.76,0,34.6,0.1,2.3,3.2,0]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: '5b4c3e',
      near: 1,
      at: [[16.74,1.5,27.799999999999997,0.08,0.9,5.4,0],[14.57,6.35,31.4,0.1,0.28,9,0]]
    },
    { t: 'boxes', slot: 'roof', color: '38383c', near: 1, at: [[17.3,2.55,34.6,1.5,0.18,4.2,0]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: '2b2521',
      near: 2,
      at: [[17.9,0,32.65,0.18,2.6,0.18,0],[17.9,0,36.55,0.18,2.6,0.18,0]]
    },
    {
      t: 'sheet',
      slot: 'roof',
      color: '56565c',
      faces: [[[14.52,3.85,39.55],[14.52,3.85,54.64999999999999],[17.25,2.78,54.64999999999999],[17.25,2.78,39.55]]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'ecebe4',
      near: 2,
      at: [[14.64,4.55,44.89999999999999,0.05,1.5,0.09,0],[14.64,5.25,44.89999999999999,0.05,0.09,1.3,0]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'ecebe4',
      near: 2,
      at: [[14.64,4.55,49.3,0.05,1.5,0.09,0],[14.64,5.25,49.3,0.05,0.09,1.3,0]]
    },
    { t: 'boxes', slot: 'trim', color: '151210', at: [[16.76,0,50.3,0.1,2.3,3.2,0]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: '5b4c3e',
      near: 1,
      at: [[16.74,1.5,43.49999999999999,0.08,0.9,5.4,0],[14.57,6.35,47.099999999999994,0.1,0.28,9,0]]
    },
    { t: 'boxes', slot: 'roof', color: '38383c', near: 1, at: [[17.3,2.55,50.3,1.5,0.18,4.2,0]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: '2b2521',
      near: 2,
      at: [[17.9,0,48.349999999999994,0.18,2.6,0.18,0],[17.9,0,52.24999999999999,0.18,2.6,0.18,0]]
    },
    {
      t: 'sheet',
      slot: 'roof',
      color: '56565c',
      faces: [[[14.52,3.85,55.25],[14.52,3.85,70.35],[17.25,2.78,70.35],[17.25,2.78,55.25]]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'ecebe4',
      near: 2,
      at: [[14.64,4.55,60.599999999999994,0.05,1.5,0.09,0],[14.64,5.25,60.599999999999994,0.05,0.09,1.3,0]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'ecebe4',
      near: 2,
      at: [[14.64,4.55,65,0.05,1.5,0.09,0],[14.64,5.25,65,0.05,0.09,1.3,0]]
    },
    { t: 'boxes', slot: 'trim', color: '151210', at: [[16.76,0,66,0.1,2.3,3.2,0]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: '5b4c3e',
      near: 1,
      at: [[16.74,1.5,59.199999999999996,0.08,0.9,5.4,0],[14.57,6.35,62.8,0.1,0.28,9,0]]
    },
    { t: 'boxes', slot: 'roof', color: '38383c', near: 1, at: [[17.3,2.55,66,1.5,0.18,4.2,0]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: '2b2521',
      near: 2,
      at: [[17.9,0,64.05,0.18,2.6,0.18,0],[17.9,0,67.95,0.18,2.6,0.18,0]]
    },
    {
      t: 'sheet',
      slot: 'roof',
      color: '56565c',
      faces: [[[14.52,3.85,70.95],[14.52,3.85,86.05],[17.25,2.78,86.05],[17.25,2.78,70.95]]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'ecebe4',
      near: 2,
      at: [[14.64,4.55,76.3,0.05,1.5,0.09,0],[14.64,5.25,76.3,0.05,0.09,1.3,0]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'ecebe4',
      near: 2,
      at: [[14.64,4.55,80.7,0.05,1.5,0.09,0],[14.64,5.25,80.7,0.05,0.09,1.3,0]]
    },
    { t: 'boxes', slot: 'trim', color: '151210', at: [[16.76,0,81.7,0.1,2.3,3.2,0]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: '5b4c3e',
      near: 1,
      at: [[16.74,1.5,74.9,0.08,0.9,5.4,0],[14.57,6.35,78.5,0.1,0.28,9,0]]
    },
    { t: 'boxes', slot: 'roof', color: '38383c', near: 1, at: [[17.3,2.55,81.7,1.5,0.18,4.2,0]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: '2b2521',
      near: 2,
      at: [[17.9,0,79.75,0.18,2.6,0.18,0],[17.9,0,83.65,0.18,2.6,0.18,0]]
    },
    {
      t: 'boxes',
      slot: 'glass',
      color: '24282c',
      at: [[14.56,4.55,-96.39999999999999,0.1,1.5,1.3,0],[14.56,4.55,-91.99999999999999,0.1,1.5,1.3,0],[14.56,4.55,-80.7,0.1,1.5,1.3,0],[14.56,4.55,-76.3,0.1,1.5,1.3,0],[14.56,4.55,-65,0.1,1.5,1.3,0],[14.56,4.55,-60.599999999999994,0.1,1.5,1.3,0],[14.56,4.55,-49.3,0.1,1.5,1.3,0],[14.56,4.55,-44.89999999999999,0.1,1.5,1.3,0],[14.56,4.55,-33.6,0.1,1.5,1.3,0],[14.56,4.55,-29.2,0.1,1.5,1.3,0],[14.56,4.55,-17.9,0.1,1.5,1.3,0],[14.56,4.55,-13.5,0.1,1.5,1.3,0],[14.56,4.55,-2.2,0.1,1.5,1.3,0],[14.56,4.55,2.2,0.1,1.5,1.3,0],[14.56,4.55,13.5,0.1,1.5,1.3,0],[14.56,4.55,17.9,0.1,1.5,1.3,0],[14.56,4.55,29.2,0.1,1.5,1.3,0],[14.56,4.55,33.6,0.1,1.5,1.3,0],[14.56,4.55,44.89999999999999,0.1,1.5,1.3,0],[14.56,4.55,49.3,0.1,1.5,1.3,0],[14.56,4.55,60.599999999999994,0.1,1.5,1.3,0],[14.56,4.55,65,0.1,1.5,1.3,0],[14.56,4.55,76.3,0.1,1.5,1.3,0],[14.56,4.55,80.7,0.1,1.5,1.3,0]]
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
