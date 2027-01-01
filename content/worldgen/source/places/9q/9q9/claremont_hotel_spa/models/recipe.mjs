// Claremont Hotel & Spa: A white wooden resort hotel at the foot of the Berkeley hills, opened in 1915: long wings with steep gabled roofs and rows of dormers, and a tall square tower with an arcaded belvedere where the wings meet.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'claremont_hotel_spa',
  title: 'Claremont Hotel & Spa',
  anchor: [-122.24216978,37.85947822],
  heading: 63.435,
  description: 'A white wooden resort hotel at the foot of the Berkeley hills, opened in 1915: long wings with steep gabled roofs and rows of dormers, and a tall square tower with an arcaded belvedere where the wings meet.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[91.27,22.4],[88.21,11.12],[85.68,11.44],[81.36,-6.28],[72.81,-4.48],[63.43,-31.58],[49.31,-27.57],[44.87,-40.33],[26.64,-34.95],[28.12,-28.42],[15.88,-32.95],[17.05,-39.48],[8.19,-39.17],[2.82,-22.09],[-0.35,-23.14],[1.34,-28.1],[-2.15,-29.05],[0.71,-37.91],[-13.63,-42.44],[-28.5,-35.37],[-30.61,-39.59],[-36.3,-38.22],[-39.26,-36.53],[-37.36,-32.42],[-60.12,-22.19],[-81.95,-27.04],[-90.59,-5.01],[-67.08,3.85],[-65.71,6.38],[-63.71,8.17],[-61.18,9.44],[-58.76,8.8],[-56.64,7.75],[-54.54,5.11],[-53.7,3.42],[-39.25,-3.32],[-37.36,0.79],[-32.82,1.74],[-31.24,-2.48],[7.67,10.38],[8.93,15.76],[6.4,16.61],[9.14,26.93],[11.67,26.62],[16.3,42.64]]
    }
  ],
  parts: []
};

const design = {
  front: 44,
  bury: 1.2,
  tone: { wall: 'f1efe8', trim: 'f6f4ee', roof: '666b6d', base: 'cfcabd', glass: '3b4850', door: '5b4638' },
  mat: { wall: 'wood_painted_lap', trim: 'wood_painted_lap', roof: 'shingle_asphalt', base: 'stucco' },
  masses: [
    {
      of: 'plan',
      h: 6.6,
      floors: 2,
      face: { style: 'georgian', bay: 4.2, w: 2.1, h: 0.56, lights: [2,3], surround: 'flat' },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.9, color: 'b5b1a6' }
    },
    {
      of: { rect: [-13,-17,41,21,18.4] },
      y: 6,
      h: 11.399999999999999,
      floors: 3,
      face: { style: 'georgian', bay: 3.3, w: 1.35, h: 0.56, lights: [2,3], surround: 'flat' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 38, over: 0.7, maxGable: 26, verge: 'board' }
    },
    {
      of: { rect: [-49,-13.6,36,19.5,-24.5] },
      y: 6,
      h: 10.600000000000001,
      floors: 3,
      face: { style: 'georgian', bay: 3.3, w: 1.35, h: 0.56, lights: [2,3], surround: 'flat' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 38, over: 0.7, maxGable: 26, verge: 'board' }
    },
    {
      of: { rect: [-75.5,-11.6,31,19.5,18] },
      y: 6,
      h: 10.600000000000001,
      floors: 3,
      face: { style: 'georgian', bay: 3.3, w: 1.35, h: 0.56, lights: [2,3], surround: 'flat' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 38, over: 0.7, maxGable: 26, verge: 'board' }
    },
    {
      of: { rect: [13.31950858253871,1.9168748630290295,18.5,46,-15.5] },
      y: 6,
      h: 12,
      floors: 3,
      face: { style: 'georgian', bay: 3.3, w: 1.35, h: 0.56, lights: [2,3], surround: 'flat' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 38, over: 0.7, maxGable: 26, verge: 'board', dir: 74.5 }
    },
    {
      of: { rect: [58.7154629344484,-6.521568623736297,18.5,45,-15.5] },
      y: 6,
      h: 12,
      floors: 3,
      face: { style: 'georgian', bay: 3.3, w: 1.35, h: 0.56, lights: [2,3], surround: 'flat' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 38, over: 0.7, maxGable: 26, verge: 'board', dir: 74.5 }
    },
    {
      of: { rect: [32.276148493397955,-15.793173225274352,48,18,-15.5] },
      y: 6,
      h: 11.399999999999999,
      floors: 3,
      face: { style: 'georgian', bay: 3.3, w: 1.35, h: 0.56, lights: [2,3], surround: 'flat' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 38, over: 0.7, maxGable: 26, verge: 'board' }
    },
    {
      of: { rect: [74.42122320216485,5.207842888058277,23,17.5,-15.5] },
      y: 6,
      h: 11,
      floors: 3,
      face: { style: 'georgian', bay: 3.3, w: 1.35, h: 0.56, lights: [2,3], surround: 'flat' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 38, over: 0.7, maxGable: 26, verge: 'board' }
    },
    {
      of: { rect: [-4.5,-4.5,12,12,18.4] },
      y: 6,
      h: 27.4,
      floors: 8,
      face: { style: 'georgian', bay: 3.4, w: 1.25, h: 0.56, lights: [2,3], surround: 'flat' },
      cornice: 'classical',
      corniceScale: 1.5,
      courses: [6],
      roof: { type: 'flat', parapet: 0.9 }
    },
    {
      of: { rect: [-4.5,-4.5,10,10,18.4] },
      y: 33.4,
      h: 6.6,
      floors: 1,
      face: { style: 'arched', bay: 3, n: 3, w: 1.9, h: 0.72, sillAt: 0.14, lights: [1,1], glass: '4b5860' },
      cornice: 'classical',
      corniceScale: 1.2,
      roof: { type: 'bell', rise: 5.4, over: 0.7, finial: false }
    }
  ],
  parts: [
    { t: 'dormers', near: 1, mass: 1, edge: 0, n: 10, w: 1.5, h: 1.3, in: 1.6, roof: 'gable' },
    { t: 'dormers', near: 1, mass: 2, edge: 0, n: 8, w: 1.5, h: 1.3, in: 1.6, roof: 'gable' },
    { t: 'dormers', near: 1, mass: 2, edge: 2, n: 8, w: 1.5, h: 1.3, in: 1.6, roof: 'gable' },
    { t: 'dormers', near: 1, mass: 3, edge: 0, n: 7, w: 1.5, h: 1.3, in: 1.6, roof: 'gable' },
    { t: 'dormers', near: 1, mass: 3, edge: 2, n: 7, w: 1.5, h: 1.3, in: 1.6, roof: 'gable' },
    { t: 'dormers', near: 1, mass: 6, edge: 0, n: 8, w: 1.5, h: 1.3, in: 1.6, roof: 'gable' },
    { t: 'dormers', near: 1, mass: 7, edge: 0, n: 5, w: 1.5, h: 1.3, in: 1.6, roof: 'gable' },
    { t: 'dormers', near: 1, mass: 4, edge: 1, n: 8, w: 1.5, h: 1.3, in: 1.6, roof: 'gable' },
    { t: 'dormers', near: 1, mass: 4, edge: 3, n: 8, w: 1.5, h: 1.3, in: 1.6, roof: 'gable' },
    { t: 'dormers', near: 1, mass: 5, edge: 1, n: 8, w: 1.5, h: 1.3, in: 1.6, roof: 'gable' },
    { t: 'dormers', near: 1, mass: 5, edge: 3, n: 8, w: 1.5, h: 1.3, in: 1.6, roof: 'gable' },
    {
      t: 'gable',
      mass: 2,
      edge: 0,
      x: 9.4,
      w: 8,
      h: 0.4,
      rise: 5,
      out: 0.5,
      window: { w: 1.6, h: 1.5, y: 1.4, head: 'flat' }
    },
    {
      t: 'gable',
      mass: 2,
      edge: 0,
      x: 18,
      w: 8,
      h: 0.4,
      rise: 5,
      out: 0.5,
      window: { w: 1.6, h: 1.5, y: 1.4, head: 'flat' }
    },
    {
      t: 'gable',
      mass: 2,
      edge: 0,
      x: 26.6,
      w: 8,
      h: 0.4,
      rise: 5,
      out: 0.5,
      window: { w: 1.6, h: 1.5, y: 1.4, head: 'flat' }
    },
    { t: 'window', mass: 4, edge: 0, x: 4.85, y: 12.8, w: 1.3, h: 1.3, head: 'flat', lights: [2,3] },
    { t: 'window', mass: 4, edge: 0, x: 7.75, y: 12.8, w: 1.3, h: 2.1, head: 'flat', lights: [2,3] },
    { t: 'window', mass: 4, edge: 0, x: 10.75, y: 12.8, w: 1.3, h: 2.1, head: 'flat', lights: [2,3] },
    { t: 'window', mass: 4, edge: 0, x: 13.65, y: 12.8, w: 1.3, h: 1.3, head: 'flat', lights: [2,3] },
    { t: 'window', mass: 5, edge: 0, x: 4.85, y: 12.8, w: 1.3, h: 1.3, head: 'flat', lights: [2,3] },
    { t: 'window', mass: 5, edge: 0, x: 7.75, y: 12.8, w: 1.3, h: 2.1, head: 'flat', lights: [2,3] },
    { t: 'window', mass: 5, edge: 0, x: 10.75, y: 12.8, w: 1.3, h: 2.1, head: 'flat', lights: [2,3] },
    { t: 'window', mass: 5, edge: 0, x: 13.65, y: 12.8, w: 1.3, h: 1.3, head: 'flat', lights: [2,3] },
    { t: 'relief', near: 2, mass: 4, edge: 0, y: 12.2, w: 17.6, h: 0.28, d: 0.12, color: 'a9a79f' },
    {
      t: 'relief',
      near: 2,
      mass: 4,
      edge: 0,
      x: 6.25,
      y: 12.4,
      w: 0.26,
      h: 3.3499999999999996,
      d: 0.14,
      color: 'a9a79f'
    },
    { t: 'relief', near: 2, mass: 4, edge: 0, x: 9.25, y: 12.4, w: 0.26, h: 5.6, d: 0.14, color: 'a9a79f' },
    {
      t: 'relief',
      near: 2,
      mass: 4,
      edge: 0,
      x: 12.25,
      y: 12.4,
      w: 0.26,
      h: 3.3499999999999996,
      d: 0.14,
      color: 'a9a79f'
    },
    { t: 'relief', near: 2, mass: 5, edge: 0, y: 12.2, w: 17.6, h: 0.28, d: 0.12, color: 'a9a79f' },
    {
      t: 'relief',
      near: 2,
      mass: 5,
      edge: 0,
      x: 6.25,
      y: 12.4,
      w: 0.26,
      h: 3.3499999999999996,
      d: 0.14,
      color: 'a9a79f'
    },
    { t: 'relief', near: 2, mass: 5, edge: 0, x: 9.25, y: 12.4, w: 0.26, h: 5.6, d: 0.14, color: 'a9a79f' },
    {
      t: 'relief',
      near: 2,
      mass: 5,
      edge: 0,
      x: 12.25,
      y: 12.4,
      w: 0.26,
      h: 3.3499999999999996,
      d: 0.14,
      color: 'a9a79f'
    },
    {
      t: 'cupola',
      at: [-4.5,-4.5],
      y: 44.8,
      r: 1.4,
      n: 8,
      columns: 8,
      drum: 1.9,
      wins: 0,
      rise: 1.4,
      shape: 'dome',
      finial: 'spire',
      finialH: 3
    },
    { t: 'balustrade', mass: 8, edges: 'all', y: 27.4, d: 0.5 },
    { t: 'canopy', mass: 0, edge: 38, w: 12, depth: 5, y: 4, thick: 0.5, posts: 4, postColor: 'f1efe8', r: 0.3 },
    {
      t: 'chimneys',
      at: [[-30,-21,26.6,2,1.2],[-62,-8,25.6,2,1.2],[-86,-15,25.6,2,1.2],[20,-8,27.6,2,1.2],[44,-14,27.6,2,1.2],[70,4,26,2,1.2],[48,-32,27,2,1.2]],
      color: 'e6e2d8'
    }
  ]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
