// Cinderella Castle: The castle at the center of the Magic Kingdom park, 57.6 meters high: grey stone walls with round towers below, a pale keep with steep blue roofs and slender turrets above, and one very tall tower with a gold spire. A pointed gateway between the two front towers leads through the building.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'cinderella_castle',
  title: 'Cinderella Castle',
  anchor: [-81.58118468,28.41950449],
  heading: 0,
  description: 'The castle at the center of the Magic Kingdom park, 57.6 meters high: grey stone walls with round towers below, a pale keep with steep blue roofs and slender turrets above, and one very tall tower with a gold spire. A pointed gateway between the two front towers leads through the building.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: {
    wall: 'e4ded6',
    wall2: 'a5a4a4',
    roof: '2f5d8a',
    trim: 'efeae2',
    base: '8f8e8e',
    glass: '33465c',
    door: '5a4632',
    gold: 'c9a13b'
  },
  mat: { wall: 'stucco', wall2: 'stone_ashlar', roof: 'slate', trim: 'stucco', base: 'stone_ashlar' },
  masses: [
    {
      of: {
        ring: [[-12.2,-9.7],[-5.7,-14.9],[7.2,-14.9],[13.2,-12.4],[15,-7.3],[16.2,0.3],[15,7],[12.1,13.2],[7,13.6],[-10.6,13.2],[-13.4,8.4],[-14.9,1.4],[-14.6,-3]]
      },
      h: 12.6,
      floors: [5.4,4,3.2],
      color: 'a5a4a4',
      face: {
        style: 'lancet',
        bay: 3,
        w: 0.75,
        h: 0.46,
        surround: 'flat',
        rows: { "1": { style: 'gothic', bay: 3, w: 1.3, h: 0.6 } }
      },
      base: { h: 1, out: 0.2 },
      courses: [1],
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1, slot: 'base', crenel: { w: 0.8, gap: 0.55, h: 0.8, t: 0.4 } }
    },
    {
      of: { rect: [-0.4,2,13.2,13.8,0] },
      h: 24,
      floors: [8,6,5,5],
      face: { style: 'gothic', bay: 2.6, w: 1, h: 0.6, surround: 'hood' },
      base: false,
      courses: [2,3],
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 62, over: 0.3, top: 35.5 }
    },
    {
      of: { apse: [-0.6,-4.8,4.1,-90,6,0.5] },
      h: 16.4,
      floors: [7,9],
      face: { style: 'gothic', bay: 2.5, w: 1.7, h: 0.72, lights: [2,3], surround: 'hood' },
      base: false,
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 60, over: 0.3 }
    },
    {
      of: { rect: [-1.8,13,9.4,5.4,0] },
      h: 13.4,
      floors: 1,
      color: 'a5a4a4',
      face: 'blank',
      base: { h: 0.8 },
      cornice: 'corbel',
      roof: { type: 'gable', dir: 90, rise: 13.4, over: 0.15, verge: 'coped', gables: [0,2] }
    },
    {
      of: { circle: [-8.2,14.1,2.6,12,15] },
      h: 22,
      floors: 4,
      color: 'a5a4a4',
      face: { style: 'lancet', n: 1, bay: 1, edge: 0.1, w: 0.5, h: 0.42, surround: 'flat', lights: [1,2] },
      base: { h: 0.8, out: 0.2 },
      cornice: 'corbel',
      roof: { type: 'cone', rise: 8.5, over: 0.45, color: '2f5d8a', finial: false }
    },
    {
      of: { circle: [4.4,14.1,2.5,12,15] },
      h: 22,
      floors: 4,
      color: 'a5a4a4',
      face: { style: 'lancet', n: 1, bay: 1, edge: 0.1, w: 0.5, h: 0.42, surround: 'flat', lights: [1,2] },
      base: { h: 0.8, out: 0.2 },
      cornice: 'corbel',
      roof: { type: 'cone', rise: 8.5, over: 0.45, color: '2f5d8a', finial: false }
    },
    {
      of: { circle: [-15.1,-0.6,2,8,22.5] },
      h: 18.6,
      floors: 4,
      color: 'a5a4a4',
      face: { style: 'lancet', n: 1, bay: 1, edge: 0.1, w: 0.5, h: 0.42, surround: 'flat', lights: [1,2] },
      base: { h: 0.8, out: 0.2 },
      cornice: 'corbel',
      roof: { type: 'cone', rise: 7, over: 0.45, color: '2f5d8a', finial: false }
    },
    {
      of: { circle: [-13.4,7.4,2,8,22.5] },
      h: 20.4,
      floors: 4,
      color: 'a5a4a4',
      face: { style: 'lancet', n: 1, bay: 1, edge: 0.1, w: 0.5, h: 0.42, surround: 'flat', lights: [1,2] },
      base: { h: 0.8, out: 0.2 },
      cornice: 'corbel',
      roof: { type: 'cone', rise: 7.4, over: 0.45, color: '2f5d8a', finial: false }
    },
    {
      of: { circle: [16,-1.7,1.95,8,22.5] },
      h: 20.4,
      floors: 4,
      color: 'a5a4a4',
      face: { style: 'lancet', n: 1, bay: 1, edge: 0.1, w: 0.5, h: 0.42, surround: 'flat', lights: [1,2] },
      base: { h: 0.8, out: 0.2 },
      cornice: 'corbel',
      roof: { type: 'cone', rise: 7.4, over: 0.45, color: '2f5d8a', finial: false }
    },
    {
      of: { circle: [14.9,-9.1,2,8,22.5] },
      h: 18.6,
      floors: 4,
      color: 'a5a4a4',
      face: { style: 'lancet', n: 1, bay: 1, edge: 0.1, w: 0.5, h: 0.42, surround: 'flat', lights: [1,2] },
      base: { h: 0.8, out: 0.2 },
      cornice: 'corbel',
      roof: { type: 'cone', rise: 7, over: 0.45, color: '2f5d8a', finial: false }
    },
    {
      of: { circle: [-13.5,-8.3,1.8,8,22.5] },
      h: 20,
      floors: 4,
      color: 'a5a4a4',
      face: { style: 'lancet', n: 1, bay: 1, edge: 0.1, w: 0.5, h: 0.42, surround: 'flat', lights: [1,2] },
      base: { h: 0.8, out: 0.2 },
      cornice: 'corbel',
      roof: { type: 'cone', rise: 7, over: 0.45, color: '2f5d8a', finial: false }
    },
    {
      of: { rect: [14.7,5.8,3.9,4,22] },
      h: 15.2,
      floors: 4,
      color: 'a5a4a4',
      near: 1,
      face: { style: 'lancet', bay: 2.4, w: 0.7, h: 0.45 },
      base: { h: 0.8 },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.7, gap: 0.5, h: 0.7, t: 0.35 } }
    },
    {
      of: { circle: [-6.9,0.8,2.45,8,22.5] },
      h: 25.5,
      y: 10,
      floors: 6,
      color: 'e4ded6',
      face: { style: 'lancet', n: 1, bay: 1, edge: 0.1, w: 0.5, h: 0.42, surround: 'flat', lights: [1,2] },
      base: false,
      cornice: 'corbel',
      roof: { type: 'cone', rise: 10.4, over: 0.45, color: '2f5d8a', finial: false }
    },
    {
      of: { circle: [0.8,8,2.3,12,15] },
      h: 34.4,
      y: 12,
      floors: 9,
      color: 'e4ded6',
      face: { style: 'lancet', n: 1, bay: 1, edge: 0.1, w: 0.5, h: 0.42, surround: 'flat', lights: [1,2] },
      base: false,
      cornice: 'corbel',
      roof: { type: 'cone', rise: 8.6, over: 0.1, color: '2f5d8a', finial: false }
    },
    {
      of: { rect: [-8.2,-11,5.2,5,0] },
      y: 0.05,
      h: 15.6,
      floors: [7,8],
      near: 1,
      face: 'blank',
      faces: {
        "2": {
          style: 'gothic',
          n: 1,
          w: 3,
          h: 0.72,
          lights: [3,3],
          surround: 'hood',
          rows: { "0": { style: 'gothic', n: 1, w: 1.8, h: 0.5 } }
        }
      },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', dir: 90, pitch: 62, over: 0.15, verge: 'coped' }
    },
    {
      of: { rect: [-0.6,-12.6,5.2,5,0] },
      y: 0.05,
      h: 17.4,
      floors: [7,8],
      near: 0,
      face: 'blank',
      faces: {
        "2": {
          style: 'gothic',
          n: 1,
          w: 3,
          h: 0.72,
          lights: [3,3],
          surround: 'hood',
          rows: { "0": { style: 'gothic', n: 1, w: 1.8, h: 0.5 } }
        }
      },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', dir: 90, pitch: 62, over: 0.15, verge: 'coped' }
    },
    {
      of: { rect: [7.2,-11,5.2,5,0] },
      y: 0.05,
      h: 15.6,
      floors: [7,8],
      near: 1,
      face: 'blank',
      faces: {
        "2": {
          style: 'gothic',
          n: 1,
          w: 3,
          h: 0.72,
          lights: [3,3],
          surround: 'hood',
          rows: { "0": { style: 'gothic', n: 1, w: 1.8, h: 0.5 } }
        }
      },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', dir: 90, pitch: 62, over: 0.15, verge: 'coped' }
    }
  ],
  parts: [
    {
      t: 'turned',
      at: [-6.6,8.8],
      near: 0,
      color: 'e4ded6',
      slot: 'wall',
      layers: [[19,1.15],[29.223000000000003,1.15],[29.545,1.3455],[31.5,1.3455]]
    },
    { t: 'turned', at: [-6.6,8.8], near: 0, slot: 'roof', layers: [[31.48,1.541],[34.38,0.782],[39.5,0.05]] },
    {
      t: 'turned',
      at: [-6.6,8.8],
      near: 2,
      slot: 'trim',
      color: 'c9a13b',
      n: 5,
      layers: [[39.1,0.1],[39.88,0.15000000000000002],[40.14,0.05],[41.7,0.02]]
    },
    {
      t: 'turned',
      at: [6.2,8.5],
      near: 1,
      color: 'e4ded6',
      slot: 'wall',
      layers: [[19,1.1],[27.322,1.1],[27.63,1.287],[29.5,1.287]]
    },
    {
      t: 'turned',
      at: [6.2,8.5],
      near: 1,
      slot: 'roof',
      layers: [[29.48,1.4740000000000002],[32.236,0.7480000000000001],[37.1,0.05]]
    },
    {
      t: 'turned',
      at: [6.2,8.5],
      near: 2,
      slot: 'trim',
      color: 'c9a13b',
      n: 5,
      layers: [[36.7,0.1],[37.480000000000004,0.15000000000000002],[37.74,0.05],[39.300000000000004,0.02]]
    },
    {
      t: 'turned',
      at: [6.2,-4.7],
      near: 1,
      color: 'e4ded6',
      slot: 'wall',
      layers: [[17,1.2],[30.624000000000002,1.2],[30.96,1.404],[33,1.404]]
    },
    {
      t: 'turned',
      at: [6.2,-4.7],
      near: 1,
      slot: 'roof',
      layers: [[32.98,1.608],[36.024,0.8160000000000001],[41.4,0.05]]
    },
    {
      t: 'turned',
      at: [6.2,-4.7],
      near: 2,
      slot: 'trim',
      color: 'c9a13b',
      n: 5,
      layers: [[41,0.1],[41.78,0.15000000000000002],[42.04,0.05],[43.6,0.02]]
    },
    {
      t: 'turned',
      at: [-6.8,-4.7],
      near: 1,
      color: 'e4ded6',
      slot: 'wall',
      layers: [[17,1.15],[27.723000000000003,1.15],[28.045,1.3455],[30,1.3455]]
    },
    { t: 'turned', at: [-6.8,-4.7], near: 1, slot: 'roof', layers: [[29.98,1.541],[32.664,0.782],[37.4,0.05]] },
    {
      t: 'turned',
      at: [4.7,7.8],
      near: 1,
      color: 'e4ded6',
      slot: 'wall',
      layers: [[32,0.85],[39.317,0.85],[39.555,0.9944999999999999],[41,0.9944999999999999]]
    },
    { t: 'turned', at: [4.7,7.8], near: 1, slot: 'roof', layers: [[40.98,1.139],[43.52,0.5780000000000001],[48,0.05]] },
    {
      t: 'turned',
      at: [4.7,7.8],
      near: 2,
      slot: 'trim',
      color: 'c9a13b',
      n: 5,
      layers: [[47.6,0.1],[48.38,0.15000000000000002],[48.64,0.05],[50.2,0.02]]
    },
    {
      t: 'turned',
      at: [-2.6,9],
      near: 1,
      color: 'e4ded6',
      slot: 'wall',
      layers: [[22,0.8],[28.416,0.8],[28.64,0.9359999999999999],[30,0.9359999999999999]]
    },
    { t: 'turned', at: [-2.6,9], near: 1, slot: 'roof', layers: [[29.98,1.072],[31.944,0.544],[35.4,0.05]] },
    {
      t: 'turned',
      at: [3.4,5],
      near: 1,
      color: 'e4ded6',
      slot: 'wall',
      layers: [[30,0.8],[35.416000000000004,0.8],[35.64,0.9359999999999999],[37,0.9359999999999999]]
    },
    { t: 'turned', at: [3.4,5], near: 1, slot: 'roof', layers: [[36.98,1.072],[39.16,0.544],[43,0.05]] },
    {
      t: 'turned',
      at: [3.4,5],
      near: 2,
      slot: 'trim',
      color: 'c9a13b',
      n: 5,
      layers: [[42.6,0.1],[43.38,0.15000000000000002],[43.64,0.05],[45.2,0.02]]
    },
    {
      t: 'turned',
      at: [-9.4,3],
      near: 1,
      color: 'e4ded6',
      slot: 'wall',
      layers: [[20,0.85],[27.317,0.85],[27.555,0.9944999999999999],[29,0.9944999999999999]]
    },
    { t: 'turned', at: [-9.4,3], near: 1, slot: 'roof', layers: [[28.98,1.139],[31.016,0.5780000000000001],[34.6,0.05]] },
    {
      t: 'turned',
      at: [2.6,11.4],
      near: 2,
      color: 'e4ded6',
      slot: 'wall',
      layers: [[14,0.8],[23.916,0.8],[24.14,0.9359999999999999],[25.5,0.9359999999999999]]
    },
    { t: 'turned', at: [2.6,11.4], near: 2, slot: 'roof', layers: [[25.48,1.072],[27.3,0.544],[30.5,0.05]] },
    {
      t: 'turned',
      at: [-6,11.6],
      near: 2,
      color: 'e4ded6',
      slot: 'wall',
      layers: [[14,0.75],[23.515,0.75],[23.725,0.8775],[25,0.8775]]
    },
    { t: 'turned', at: [-6,11.6], near: 2, slot: 'roof', layers: [[24.98,1.0050000000000001],[26.8,0.51],[30,0.05]] },
    {
      t: 'turned',
      at: [9.9,11.4],
      near: 1,
      color: 'e4ded6',
      slot: 'wall',
      layers: [[12,1.05],[17.921,1.05],[18.215,1.2285],[20,1.2285]]
    },
    {
      t: 'turned',
      at: [9.9,11.4],
      near: 1,
      slot: 'roof',
      layers: [[19.98,1.4070000000000003],[21.944,0.7140000000000001],[25.4,0.05]]
    },
    {
      t: 'turned',
      at: [9.9,11.4],
      near: 2,
      slot: 'trim',
      color: 'c9a13b',
      n: 5,
      layers: [[25,0.1],[25.78,0.15000000000000002],[26.04,0.05],[27.599999999999998,0.02]]
    },
    {
      t: 'turned',
      at: [8.4,-7.4],
      near: 1,
      color: 'e4ded6',
      slot: 'wall',
      layers: [[12,1],[19.62,1],[19.900000000000002,1.17],[21.6,1.17]]
    },
    {
      t: 'turned',
      at: [8.4,-7.4],
      near: 1,
      slot: 'roof',
      layers: [[21.580000000000002,1.34],[23.616,0.68],[27.200000000000003,0.05]]
    },
    {
      t: 'turned',
      at: [8.4,-7.4],
      near: 2,
      slot: 'trim',
      color: 'c9a13b',
      n: 5,
      layers: [[26.800000000000004,0.1],[27.580000000000005,0.15000000000000002],[27.840000000000003,0.05],[29.400000000000002,0.02]]
    },
    {
      t: 'turned',
      at: [-9,-8.6],
      near: 1,
      color: 'e4ded6',
      slot: 'wall',
      layers: [[12,1],[19.02,1],[19.3,1.17],[21,1.17]]
    },
    { t: 'turned', at: [-9,-8.6], near: 1, slot: 'roof', layers: [[20.98,1.34],[23.016,0.68],[26.6,0.05]] },
    {
      t: 'turned',
      at: [-9,-8.6],
      near: 2,
      slot: 'trim',
      color: 'c9a13b',
      n: 5,
      layers: [[26.200000000000003,0.1],[26.980000000000004,0.15000000000000002],[27.240000000000002,0.05],[28.8,0.02]]
    },
    {
      t: 'turned',
      at: [-8.2,14.1],
      near: 2,
      slot: 'trim',
      color: 'c9a13b',
      n: 5,
      layers: [[30.2,0.12],[31.009999999999998,0.18],[31.279999999999998,0.06],[32.9,0.02]]
    },
    {
      t: 'turned',
      at: [4.4,14.1],
      near: 2,
      slot: 'trim',
      color: 'c9a13b',
      n: 5,
      layers: [[30.2,0.12],[31.009999999999998,0.18],[31.279999999999998,0.06],[32.9,0.02]]
    },
    {
      t: 'turned',
      at: [-15.1,-0.6],
      near: 2,
      slot: 'trim',
      color: 'c9a13b',
      n: 5,
      layers: [[25.3,0.12],[26.11,0.18],[26.38,0.06],[28,0.02]]
    },
    {
      t: 'turned',
      at: [-13.4,7.4],
      near: 2,
      slot: 'trim',
      color: 'c9a13b',
      n: 5,
      layers: [[27.499999999999996,0.12],[28.309999999999995,0.18],[28.579999999999995,0.06],[30.199999999999996,0.02]]
    },
    {
      t: 'turned',
      at: [16,-1.7],
      near: 2,
      slot: 'trim',
      color: 'c9a13b',
      n: 5,
      layers: [[27.499999999999996,0.12],[28.309999999999995,0.18],[28.579999999999995,0.06],[30.199999999999996,0.02]]
    },
    {
      t: 'turned',
      at: [14.9,-9.1],
      near: 2,
      slot: 'trim',
      color: 'c9a13b',
      n: 5,
      layers: [[25.3,0.12],[26.11,0.18],[26.38,0.06],[28,0.02]]
    },
    {
      t: 'turned',
      at: [-13.5,-8.3],
      near: 2,
      slot: 'trim',
      color: 'c9a13b',
      n: 5,
      layers: [[26.7,0.12],[27.509999999999998,0.18],[27.779999999999998,0.06],[29.4,0.02]]
    },
    {
      t: 'turned',
      at: [-6.9,0.8],
      near: 2,
      slot: 'trim',
      color: 'c9a13b',
      n: 5,
      layers: [[45.6,0.12],[46.74,0.18],[47.12,0.06],[49.4,0.02]]
    },
    {
      t: 'turned',
      at: [0.8,8],
      near: 0,
      slot: 'trim',
      color: 'c9a13b',
      n: 5,
      layers: [[54.6,0.22],[56.1,0.33],[56.6,0.11],[59.6,0.02]]
    },
    { t: 'turned', at: [0.8,8], color: 'e4ded6', layers: [[40.2,2.3],[41.4,3],[42.6,3],[42.62,2.5]] },
    {
      t: 'turned',
      at: [0.8,8],
      near: 1,
      slot: 'trim',
      color: 'c9a13b',
      layers: [[46.3,2.75],[47.6,2.1],[48,2.3],[48.4,1.7],[51.6,0.85],[55.4,0.14]]
    },
    {
      t: 'turned',
      at: [2.965063509461097,9.25],
      near: 2,
      n: 6,
      color: 'e4ded6',
      layers: [[42.5,0.36],[46,0.36],[46.05,0.46],[48.6,0.03]]
    },
    {
      t: 'turned',
      at: [0.8000000000000002,10.5],
      near: 2,
      n: 6,
      color: 'e4ded6',
      layers: [[42.5,0.36],[46,0.36],[46.05,0.46],[48.6,0.03]]
    },
    {
      t: 'turned',
      at: [-1.3650635094610968,9.25],
      near: 2,
      n: 6,
      color: 'e4ded6',
      layers: [[42.5,0.36],[46,0.36],[46.05,0.46],[48.6,0.03]]
    },
    {
      t: 'turned',
      at: [-1.3650635094610963,6.75],
      near: 2,
      n: 6,
      color: 'e4ded6',
      layers: [[42.5,0.36],[46,0.36],[46.05,0.46],[48.6,0.03]]
    },
    {
      t: 'turned',
      at: [0.7999999999999996,5.5],
      near: 2,
      n: 6,
      color: 'e4ded6',
      layers: [[42.5,0.36],[46,0.36],[46.05,0.46],[48.6,0.03]]
    },
    {
      t: 'turned',
      at: [2.965063509461096,6.749999999999999],
      near: 2,
      n: 6,
      color: 'e4ded6',
      layers: [[42.5,0.36],[46,0.36],[46.05,0.46],[48.6,0.03]]
    },
    {
      t: 'door',
      mass: 3,
      edge: 0,
      w: 4.2,
      h: 7.2,
      steps: 0,
      head: 'pointed',
      hood: false,
      color: '2b2522',
      lights: [1,1],
      orders: 2
    },
    { t: 'clock', mass: 3, edge: 0, y: 11.4, r: 1.25, near: 1 },
    {
      t: 'door',
      mass: 0,
      edge: 1,
      near: 1,
      u: 0.5,
      w: 4,
      h: 6,
      steps: 0,
      head: 'pointed',
      hood: false,
      color: '2b2522',
      lights: [1,1]
    },
    { t: 'boxes', near: 2, slot: 'trim', color: 'c9a13b', at: [[-1.8,14,15.82,0.3,9.6,0.12,0]] },
    {
      t: 'rods',
      near: 1,
      slot: 'trim',
      color: 'c9a13b',
      lines: [[[-6.5,13.5,15.9],[-1.8,26.9,15.9],0.16],[[2.9,13.5,15.9],[-1.8,26.9,15.9],0.16]]
    },
    {
      t: 'sheet',
      near: 0,
      slot: 'roof',
      color: '2f5d8a',
      faces: [[[-5.7,14.4,15.86],[2.1,14.4,15.86],[-1.8,25.6,15.86]]]
    },
    { t: 'dormers', mass: 1, edges: 'all', near: 1, n: 2, w: 1.4, h: 2.6, in: 0.5, roof: 'gable', y: 0.5 },
    { t: 'balustrade', mass: 0, edges: [1], near: 2, y: 8.2, h: 0.9 }
  ],
  bury: 1.21
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
