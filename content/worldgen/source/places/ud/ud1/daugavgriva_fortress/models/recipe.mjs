// Daugavgrīva fortress: Star fort at the mouth of the Daugava near Riga, begun by the Swedes in the 17th century and rebuilt by Russia. Grassed earth ramparts with six pointed bastions stand inside a wet moat; brick casemates line the walls, and barracks, an old powder tower and a ruined church stand in the yard.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'daugavgriva_fortress',
  title: 'Daugavgrīva fortress',
  anchor: [24.0393514,57.0451808],
  heading: 2,
  description: 'Star fort at the mouth of the Daugava near Riga, begun by the Swedes in the 17th century and rebuilt by Russia. Grassed earth ramparts with six pointed bastions stand inside a wet moat; brick casemates line the walls, and barracks, an old powder tower and a ruined church stand in the yard.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-70.1,141.79],[-53.73,145.12],[-45.45,135.73],[-40.46,134.25],[-37.97,131.07],[-41.47,128.44],[-49.59,133.43],[-60.04,118.04],[-58.18,115.21],[-58.62,112.29],[-76.66,79.61],[-97.03,40.83],[-98.37,39.42],[-99.78,45.96],[-111.76,51.91]]
    },
    {
      ring: [[-45.18,171.31],[-38.17,176.59],[-20.44,153.55],[-15.46,156.63],[-17.13,169.36],[52.26,173.76],[59.25,178.55],[63.87,171.41],[54.02,163.94],[54.07,155.66],[-3.39,153.27],[-14.01,151.86],[-18.16,149.24],[-17.38,148.08],[-24.72,142.97]]
    },
    { ring: [[99.57,-67.61],[125.7,-26.75],[136.83,-33.81],[109.88,-75.12]] },
    { ring: [[-93.61,-145.21],[-44.61,-147.41],[-45.16,-158.44],[-94.15,-156.08]] },
    { ring: [[-104.84,-57.06],[-115.9,-57.16],[-116.35,-28.38],[-104.8,-28.13]] },
    { ring: [[59.42,-49.3],[45.46,-48.82],[47.74,7.17],[61.86,6.52]] },
    { ring: [[-83.57,-29.68],[-84.35,-84.76],[-96.69,-84.65],[-95.91,-29.42]] },
    { ring: [[-33.81,129.31],[-25.38,123.81],[-35.88,107.28],[-44.3,112.77]] },
    { ring: [[-72.75,52.01],[-58.96,51.2],[-59.36,44.72],[-73.14,45.52]] },
    { ring: [[42.07,133.32],[49.23,133.56],[49.64,122.17],[42.48,121.77]] },
    { ring: [[-6.05,-71.88],[7.98,-79.37],[1.9,-90.85],[-12.15,-83.54]] }
  ],
  parts: [],
  ground: {
    x: -202.3,
    z: -239.6,
    step: 21,
    nx: 21,
    h: [-2.6,-2.6,-2.5,-2.5,-2.7,-2.8,-3.1,-3.2,-3.2,-3.1,-2.8,-2.5,-2,-1.3,-0.6,0.2,0.4,-0.2,-1.2,-4.1,-7.4,-2.5,-2.4,-2.4,-2.4,-2.4,-2.6,-2.8,-2.9,-2.9,-2.9,-2.8,-2.5,-2.1,-1.5,-0.8,-0.2,0.1,-0.3,-1.1,-2.4,-5.9,-2.4,-2.3,-2.2,-2.1,-2.2,-2.3,-2.4,-2.5,-2.6,-2.6,-2.6,-2.5,-2.2,-1.6,-1,-0.5,-0.2,-0.5,-1.1,-1.9,-3.9,-2.4,-2.1,-2,-1.9,-1.9,-2,-2,-2.2,-2.2,-2.1,-2.3,-2.4,-2.2,-1.7,-1.3,-0.7,-0.5,-0.6,-1.2,-1.8,-2.9,-2.3,-2,-1.8,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.8,-2.1,-2.2,-2.2,-1.8,-1.4,-1,-0.7,-0.9,-1.4,-1.8,-2.5,-2.2,-1.9,-1.7,-1.6,-1.6,-1.6,-1.6,-1.4,-1.4,-1.5,-1.8,-2.1,-2.1,-1.8,-1.5,-1.1,-0.8,-0.9,-1.3,-1.8,-2.3,-2.1,-1.8,-1.7,-1.6,-1.6,-1.4,-1.3,-1.2,-1.2,-1.3,-1.6,-1.9,-1.9,-1.8,-1.5,-1.2,-0.9,-0.9,-1.3,-1.7,-2.1,-1.9,-1.7,-1.6,-1.6,-1.6,-1.4,-1.2,-1,-0.9,-1,-1.3,-1.6,-1.8,-1.7,-1.5,-1.1,-0.8,-0.9,-1.3,-1.7,-2.1,-1.7,-1.7,-1.6,-1.6,-1.5,-1.2,-1,-0.8,-0.8,-0.8,-1,-1.4,-1.5,-1.5,-1.3,-1.1,-0.8,-0.9,-1.2,-1.6,-2,-1.6,-1.6,-1.6,-1.6,-1.4,-1.2,-0.8,-0.6,-0.5,-0.5,-0.8,-1.1,-1.2,-1.2,-1.1,-0.8,-0.6,-0.7,-1,-1.5,-1.9,-1.4,-1.4,-1.6,-1.4,-1.3,-0.9,-0.6,-0.3,-0.3,-0.3,-0.5,-0.7,-0.8,-0.9,-0.7,-0.5,-0.4,-0.4,-0.9,-1.2,-1.6,-1.1,-1.4,-1.4,-1.4,-1.1,-0.8,-0.5,-0.1,-0.1,-0.1,-0.1,-0.3,-0.4,-0.4,-0.4,-0.2,-0.1,-0.2,-0.6,-1,-1.4,-1.1,-1.3,-1.4,-1.3,-1,-0.7,-0.3,0,0.1,0.2,0.1,0,0.1,0.1,0.1,0.1,0.1,-0.1,-0.4,-0.8,-1.2,-1,-1.2,-1.4,-1.3,-1,-0.7,-0.2,0.1,0.3,0.3,0.3,0.5,0.5,0.4,0.4,0.3,0.2,-0.1,-0.4,-0.7,-1,-1.1,-1.4,-1.6,-1.5,-1.1,-0.7,-0.3,0,0.2,0.4,0.5,0.8,0.8,0.8,0.7,0.4,0.2,-0.1,-0.4,-0.7,-0.9,-1.2,-1.5,-1.7,-1.6,-1.3,-0.9,-0.5,-0.1,0.1,0.4,0.7,1.1,1.3,1.2,0.9,0.6,0.1,-0.2,-0.4,-0.7,-0.8,-1.4,-1.7,-2,-1.8,-1.5,-1.1,-0.7,-0.3,0,0.3,0.7,1.2,1.5,1.3,1,0.6,0.1,-0.3,-0.5,-0.7,-0.7,-1.4,-1.8,-2.1,-2,-1.7,-1.3,-0.9,-0.6,-0.2,0.1,0.6,1.2,1.6,1.5,1.1,0.6,0,-0.4,-0.5,-0.6,-0.7,-1.4,-1.8,-2.1,-2.1,-1.8,-1.4,-1.1,-0.8,-0.5,-0.1,0.3,1,1.3,1.2,0.9,0.4,-0.1,-0.5,-0.5,-0.7,-0.7,-1.3,-1.7,-2,-2,-1.8,-1.5,-1.2,-1,-0.8,-0.5,0,0.5,0.8,0.8,0.6,0.2,-0.3,-0.5,-0.6,-0.7,-0.8,-1.1,-1.5,-1.8,-1.9,-1.7,-1.5,-1.4,-1.2,-1.1,-0.8,-0.5,-0.1,0.2,0.3,0.1,-0.2,-0.4,-0.5,-0.7,-0.7,-0.9,-0.8,-1.2,-1.6,-1.7,-1.6,-1.5,-1.4,-1.3,-1.2,-1.2,-0.9,-0.5,-0.3,-0.2,-0.3,-0.4,-0.5,-0.7,-0.7,-0.8,-1,-0.5,-1,-1.3,-1.4,-1.4,-1.4,-1.4,-1.3,-1.3,-1.3,-1.1,-0.9,-0.6,-0.6,-0.7,-0.7,-0.7,-0.8,-0.8,-0.8,-1.6,-0.2,-0.5,-0.8,-1,-1.1,-1.1,-1.1,-1.2,-1.3,-1.3,-1.1,-1.1,-1,-1,-1,-1,-1,-1,-1,-1.1,-3.2,0.3,-0.2,-0.5,-0.6,-0.6,-0.7,-0.9,-1,-1,-1.1,-1.1,-1.1,-1.1,-1.1,-1.1,-1.1,-1.2,-1.2,-1.2,-1.8,-5.3]
  }
};

const design = {
  bury: 2.5,
  tone: {
    wall: 'a4654c',
    wall2: 'b98a6c',
    roof: '8a5a48',
    roof2: '7f8f55',
    trim: 'd8cdb8',
    base: '8f8577',
    glass: '33383a',
    door: '4a3a2c'
  },
  mat: { wall: 'brick', wall2: 'brick', roof: 'tile_flat', roof2: 'thatch', trim: 'plaster_lime', base: 'stone_granite' },
  masses: [
    {
      of: 'plan',
      h: 5.3,
      floors: 1,
      face: { style: 'arched', bay: 6, w: 2.4, h: 0.6 },
      base: false,
      cornice: 'simple',
      roof: { type: 'flat', slot: 'roof2', color: '859357' }
    },
    {
      of: 'plan:1',
      h: 5.3,
      floors: 1,
      face: { style: 'arched', bay: 6, w: 2.4, h: 0.6 },
      base: false,
      cornice: 'simple',
      roof: { type: 'flat', slot: 'roof2', color: '859357' }
    },
    {
      of: { ring: [[118.2,83.6],[132.5,37.3],[120.1,33.1],[104.9,79.3]] },
      h: 5.3,
      floors: 1,
      face: { style: 'arched', bay: 6, w: 2.4, h: 0.6 },
      base: false,
      cornice: 'simple',
      roof: { type: 'flat', slot: 'roof2', color: '859357' }
    },
    {
      of: { ring: [[103.2,86.1],[84.3,139.3],[87.5,144.8],[95.9,148.4],[114.9,90.4]] },
      h: 5.3,
      floors: 1,
      face: { style: 'arched', bay: 6, w: 2.4, h: 0.6 },
      base: false,
      cornice: 'simple',
      roof: { type: 'flat', slot: 'roof2', color: '859357' }
    },
    {
      of: 'plan:2',
      h: 5.3,
      floors: 1,
      face: { style: 'arched', bay: 6, w: 2.4, h: 0.6 },
      base: false,
      cornice: 'simple',
      roof: { type: 'flat', slot: 'roof2', color: '859357' }
    },
    {
      of: 'plan:3',
      h: 5.3,
      floors: 1,
      face: { style: 'arched', bay: 6, w: 2.4, h: 0.6 },
      base: false,
      cornice: 'simple',
      roof: { type: 'flat', slot: 'roof2', color: '859357' }
    },
    {
      of: 'plan:4',
      h: 5.1,
      floors: 1,
      face: { style: 'arched', bay: 6, w: 2.4, h: 0.6 },
      base: false,
      cornice: 'simple',
      roof: { type: 'flat', slot: 'roof2', color: '859357' }
    },
    {
      of: 'plan:5',
      h: 5,
      floors: 1,
      face: { style: 'victorian', bay: 4, w: 1.3, h: 0.5, head: 'segment' },
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 28, over: 0.4 }
    },
    {
      of: 'plan:6',
      h: 5,
      floors: 1,
      face: { style: 'victorian', bay: 4, w: 1.3, h: 0.5, head: 'segment' },
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 28, over: 0.4 }
    },
    {
      of: 'plan:7',
      h: 4.4,
      floors: 1,
      slot: 'wall2',
      face: { style: 'victorian', bay: 4, w: 1.2, h: 0.5 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 34, over: 0.4 }
    },
    {
      of: 'plan:8',
      h: 5,
      floors: 1,
      slot: 'wall2',
      face: { style: 'victorian', bay: 3.6, w: 1.1, h: 0.5 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 34, over: 0.4 }
    },
    {
      of: 'plan:9',
      h: 4,
      floors: 1,
      slot: 'wall2',
      face: { style: 'victorian', bay: 3.6, w: 1.1, h: 0.5 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 34, over: 0.4 }
    },
    {
      of: 'plan:10',
      h: 9.6,
      floors: [4.6,5],
      slot: 'wall2',
      face: { style: 'slits', bay: 5, w: 0.8, h: 0.3 },
      base: { h: 1.6, out: 0.4 },
      cornice: 'corbel',
      roof: { type: 'pyramid', rise: 4.6, over: 0.3 }
    }
  ],
  parts: [
    {
      t: 'rampart',
      path: [[-104,-123],[-107,-108],[-118,-94],[-122,-60],[-121,-35],[-144,-28],[-167,-31],[-192,22],[-146,55],[-129,45],[-114,50],[-73,143],[-97,153],[-97,224],[-38,204],[-17,172],[46,178],[61,206],[122,234],[129,171],[100,150],[118.5,92.5]],
      closed: false,
      h: 6.6,
      batter: 5,
      walk: 5,
      slope: 6.5,
      parapet: { t: 3, h: 1.4 },
      slot: 'roof2',
      color: '74854d',
      top: '8b995c'
    },
    {
      t: 'rampart',
      path: [[121.5,81.5],[136,40],[173,34],[207,-17],[165,-53],[142,-46],[112,-80],[80,-147],[106,-167],[90,-229],[27,-206],[12,-175],[-60,-165],[-94,-191],[-172,-203],[-160,-160],[-121,-160],[-111,-141]],
      closed: false,
      h: 6.6,
      batter: 5,
      walk: 5,
      slope: 6.5,
      parapet: { t: 3, h: 1.4 },
      slot: 'roof2',
      color: '74854d',
      top: '8b995c'
    },
    {
      t: 'gate',
      at: [117.9,87.4],
      deg: -67.8,
      w: 10.4,
      h: 7.2,
      thick: 1.6,
      arches: [{"w":3.8,"h":5.2}],
      slot: 'trim',
      color: 'd8cdb8',
      cornice: 'classical',
      roof: { type: 'gable', dir: 22.2, rise: 2, over: 0.15, color: 'd8cdb8', slot: 'trim', verge: 'none' }
    },
    {
      t: 'gate',
      at: [-109.5,-132.5],
      deg: 101,
      w: 17,
      h: 6.4,
      thick: 1.6,
      arches: [{"w":4.2,"h":4.8}],
      slot: 'wall',
      cornice: 'classical'
    },
    {
      t: 'wall',
      path: [[6.41,85],[21.53,75.85],[20.33,73.95],[23.14,70.61],[23.31,66.21],[20.64,64.03],[15,65.53],[13.3,63.3],[-1.17,72.43]],
      closed: true,
      thick: 1,
      h: 7,
      ragged: 0.55,
      step: 3
    },
    {
      t: 'wall',
      path: [[4.87,82.61],[0,74.4],[-8.09,79.17],[-3.1,87.28]],
      closed: true,
      thick: 1,
      h: 8.5,
      ragged: 0.35,
      step: 3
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
