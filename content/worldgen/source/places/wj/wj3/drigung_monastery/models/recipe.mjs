// Drigung Monastery: Drigung Til Monastery on its steep hillside in Tibet: whitewashed walls rising from the slope to a stone terrace, white and dark red halls stacked behind it under gilded roofs, and the small houses of the monks above.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'drigung_monastery',
  title: 'Drigung Monastery',
  anchor: [92.2042720920856,30.106685669645138],
  heading: 0,
  description: 'Drigung Til Monastery on its steep hillside in Tibet: whitewashed walls rising from the slope to a stone terrace, white and dark red halls stacked behind it under gilded roofs, and the small houses of the monks above.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    { ring: [[-19.17,6.65],[-16.84,17.49],[-6.77,14.65],[-10.38,4.32]] },
    { ring: [[-53.78,18.27],[-36.99,16.98],[-37.76,8.45],[-54.04,9.23]] }
  ],
  parts: [],
  ground: {
    x: -63.5,
    z: -69.4,
    step: 6,
    nx: 16,
    h: [45.7,44.9,44,43.4,43.9,44.4,45,46,46.9,47.6,48.2,48.7,48.8,48.8,48.6,47.9,43.1,42.5,41.8,41.3,41.6,42,42.4,43,43.6,44,44.3,44.6,44.6,44.6,44.5,43.9,40.6,40.1,39.7,39.4,39.5,39.6,39.6,39.7,39.8,39.9,39.9,39.9,39.9,39.9,39.9,39.4,38,37.8,37.7,37.5,37.4,37.2,36.9,36.5,36,35.7,35.5,35.2,35.2,35.2,35.2,35,35.1,35.2,35.2,35.2,34.8,34.4,33.9,33.1,32.3,31.8,31.4,31,31,31,31,31,31.8,32,32.2,32.3,31.8,31.2,30.5,29.6,28.7,28.1,27.7,27.3,27.3,27.3,27.3,27.3,28.6,28.9,29.2,29.4,28.7,28.1,27.2,26.2,25.1,24.5,24.1,23.7,23.7,23.7,23.7,23.7,24.3,24.5,24.7,24.7,24.1,23.5,22.7,21.8,20.9,20.3,20,19.6,19.5,19.5,19.5,19.4,19.6,19.5,19.4,19.3,18.8,18.3,17.8,17.1,16.4,16,15.6,15.3,15.2,15.2,15.2,14.9,14.9,14.6,14.2,13.8,13.5,13.1,12.8,12.4,12,11.6,11.3,10.9,10.9,10.9,10.8,10.5,9.9,9.5,9.1,8.8,8.6,8.3,8.1,8,7.9,7.5,7,6.6,6.4,6.3,6.2,5.9,4.8,4.4,4.1,3.7,3.7,3.6,3.5,3.7,3.8,3.4,2.8,2.2,1.9,1.7,1.5,1.4,-0.4,-0.7,-1,-1.3,-1.3,-1.2,-1.1,-0.8,-0.5,-0.9,-1.7,-2.4,-2.8,-3.1,-3.4,-3.4,-5.8,-6,-6.2,-6.4,-6.2,-6,-5.9,-5.9,-5.9,-6.4,-7.3,-8.2,-8.6,-8.9,-9.2,-9,-11.2,-11.3,-11.4,-11.4,-11.1,-10.8,-10.7,-11,-11.2,-12,-13,-14,-14.4,-14.7,-15,-14.7,-16.2,-16.3,-16.3,-16.2,-15.9,-15.7,-15.7,-16.1,-16.6,-17.4,-18.5,-19.7,-20,-20.3,-20.5,-20.1,-20.6,-20.6,-20.6,-20.6,-20.6,-20.6,-20.8,-21.4,-21.9,-22.9,-24,-25.1,-25.3,-25.5,-25.6,-25]
  }
};

const design = {
  front: 1,
  deg: -3,
  bury: 2.5,
  tone: {
    wall: 'ece7dc',
    wall2: '7d2f2b',
    roof: '8c8071',
    trim: 'e6e0d4',
    base: 'e2ddd2',
    glass: '2f2a28',
    door: '5a2a22',
    gold: 'd2a23c',
    roof2: 'd19f35'
  },
  mat: {
    wall: 'plaster_lime',
    wall2: 'plaster_lime',
    roof: 'gravel',
    roof2: 'metal_painted',
    trim: 'plaster_lime',
    base: 'plaster_lime'
  },
  masses: [
    {
      of: { rect: [-28,13.4,52,11,-3] },
      h: 5.5,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', color: 'a89a86' }
    },
    {
      of: { rect: [-28,13.4,52,11,-3] },
      grow: 0.14,
      y: 5.5,
      h: 1.2,
      floors: 1,
      face: 'blank',
      color: '6e2a2a',
      cornice: 'simple',
      corniceColor: 'e6e0d4',
      roof: { type: 'flat', parapet: 0.25, coping: '4a2622', color: '8c8071' }
    },
    {
      of: { rect: [-29,8.4,27,10,-3] },
      y: 5.5,
      h: 5,
      floors: 1,
      slot: 'wall2',
      face: { style: 'chalet', bay: 3.1, w: 1.25, h: 0.56, lights: [2,2], surround: 'flat', trim: '2a2522', frame: '7a4a34' },
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-29,7.2,27.6,12,-3] },
      y: 10.5,
      h: 4.4,
      floors: 1,
      face: { style: 'chalet', bay: 3.1, w: 1.25, h: 0.52, lights: [2,2], surround: 'flat', trim: '2a2522', frame: '7a4a34' },
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-29,7.2,27.6,12,-3] },
      grow: 0.14,
      y: 14.9,
      h: 1.3,
      floors: 1,
      face: 'blank',
      color: '6e2a2a',
      cornice: 'simple',
      corniceColor: 'e6e0d4',
      roof: { type: 'flat', parapet: 0.25, coping: '4a2622', color: '8c8071' }
    },
    {
      of: { rect: [-31,3.6,21,11,-3] },
      y: 10.5,
      h: 9.6,
      floors: [5.7,3.9],
      face: { style: 'chalet', bay: 3.1, w: 1.25, h: 0.52, lights: [2,2], surround: 'flat', trim: '2a2522', frame: '7a4a34' },
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-31,3.6,21,11,-3] },
      grow: 0.14,
      y: 20.1,
      h: 1.3,
      floors: 1,
      face: 'blank',
      color: '6e2a2a',
      cornice: 'simple',
      corniceColor: 'e6e0d4',
      roof: { type: 'flat', parapet: 0.25, coping: '4a2622', color: '8c8071' }
    },
    {
      of: { rect: [-31,3.4,8,5.4,-3] },
      y: 21.4,
      h: 2.3,
      floors: 1,
      face: { style: 'shoji', bay: 2, w: 1.3, h: 0.55, frame: '6e2a2a' },
      color: 'e9dfc6',
      cornice: 'corbel',
      corniceColor: '8a5a2c',
      roof: {
        type: 'irimoya',
        rise: 3,
        over: 1.3,
        lift: 0.7,
        gablet: 0.4,
        color: 'd19f35',
        trim: 'b9852a',
        gableColor: 'b07a26'
      }
    },
    {
      of: 'plan',
      h: 14.5,
      floors: [5.5,4.6,4.4],
      slot: 'wall2',
      face: { style: 'chalet', bay: 3.6, w: 1.25, h: 0.52, lights: [2,2], surround: 'flat', trim: 'c9a24a', frame: '7a4a34' },
      base: false,
      faces: {  },
      cornice: 'none',
      roof: { type: 'flat' }
    },
    { of: 'plan', grow: -0.5, y: 14.5, h: 3.4, floors: 1, face: 'blank', cornice: 'none', roof: { type: 'flat' } },
    {
      of: 'plan',
      grow: -0.35,
      y: 17.9,
      h: 1.2,
      floors: 1,
      face: 'blank',
      color: '6e2a2a',
      cornice: 'simple',
      corniceColor: 'e6e0d4',
      roof: { type: 'flat', parapet: 0.25, coping: '4a2622', color: '8c8071' }
    },
    {
      of: { rect: [-13.1,10.9,5.4,5.4,-14] },
      y: 19.1,
      h: 2.4,
      floors: 1,
      face: { style: 'shoji', bay: 1.8, w: 1.2, h: 0.55, frame: '6e2a2a' },
      color: 'e9dfc6',
      cornice: 'corbel',
      corniceColor: '8a5a2c',
      roof: { type: 'flared', rise: 3, over: 1.4, lift: 0.8, color: 'd19f35', trim: 'b9852a' }
    },
    {
      of: 'plan:1',
      h: 10.5,
      floors: [5.5,5],
      face: { style: 'chalet', bay: 3.1, w: 1.25, h: 0.52, lights: [2,2], surround: 'flat', trim: '2a2522', frame: '7a4a34' },
      rows: {  },
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: 'plan:1',
      grow: 0.14,
      y: 10.5,
      h: 1.2,
      floors: 1,
      face: 'blank',
      color: '6e2a2a',
      cornice: 'simple',
      corniceColor: 'e6e0d4',
      roof: { type: 'flat', parapet: 0.25, coping: '4a2622', color: '8c8071' }
    },
    {
      of: { rect: [-19.4,3.4,7,11,-3] },
      y: 3.5,
      h: 11.4,
      floors: 3,
      face: { style: 'ribbon', h: 0.6, mullion: 1.4, frame: 'e6e0d4' },
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-19.4,3.4,7,11,-3] },
      grow: 0.14,
      y: 14.9,
      h: 1.1,
      floors: 1,
      face: 'blank',
      color: '6e2a2a',
      cornice: 'simple',
      corniceColor: 'e6e0d4',
      roof: { type: 'flat', parapet: 0.25, coping: '4a2622', color: '8c8071' }
    },
    {
      of: { rect: [-54,-20,9,6,-4] },
      h: 3.3,
      floors: 1,
      face: { style: 'chalet', bay: 2.6, w: 0.9, h: 0.52, lights: [2,2], surround: 'flat', trim: '2a2522', frame: '7a4a34' },
      faces: { "2": 'blank' },
      base: false,
      color: 'e6dfd0',
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.3, coping: '6e2a2a' }
    },
    {
      of: { rect: [-40,-22,7,6,3] },
      h: 3.3,
      floors: 1,
      face: { style: 'chalet', bay: 2.6, w: 0.9, h: 0.52, lights: [2,2], surround: 'flat', trim: '2a2522', frame: '7a4a34' },
      faces: { "2": 'blank' },
      base: false,
      color: 'cbb89c',
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.3, coping: '6e2a2a' }
    },
    {
      of: { rect: [-26,-24,9,6,-6] },
      h: 3.3,
      floors: 1,
      face: { style: 'chalet', bay: 2.6, w: 0.9, h: 0.52, lights: [2,2], surround: 'flat', trim: '2a2522', frame: '7a4a34' },
      faces: { "2": 'blank' },
      base: false,
      color: 'e6dfd0',
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.3, coping: '6e2a2a' }
    },
    {
      of: { rect: [-10,-20,7,5.5,8] },
      h: 3.3,
      floors: 1,
      face: { style: 'chalet', bay: 2.6, w: 0.9, h: 0.52, lights: [2,2], surround: 'flat', trim: '2a2522', frame: '7a4a34' },
      faces: { "2": 'blank' },
      base: false,
      color: 'd8cbb2',
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.3, coping: '6e2a2a' }
    },
    {
      of: { rect: [4,-12,8,6,-5] },
      h: 3.3,
      floors: 1,
      face: { style: 'chalet', bay: 2.6, w: 0.9, h: 0.52, lights: [2,2], surround: 'flat', trim: '2a2522', frame: '7a4a34' },
      faces: { "2": 'blank' },
      base: false,
      color: 'e6dfd0',
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.3, coping: '6e2a2a' }
    },
    {
      of: { rect: [-45,-41,8,6,5] },
      h: 3.3,
      floors: 1,
      face: { style: 'chalet', bay: 2.6, w: 0.9, h: 0.52, lights: [2,2], surround: 'flat', trim: '2a2522', frame: '7a4a34' },
      faces: { "2": 'blank' },
      base: false,
      color: 'e6dfd0',
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.3, coping: '6e2a2a' }
    },
    {
      of: { rect: [-31,-43,7,5.5,-7] },
      h: 3.3,
      floors: 1,
      face: { style: 'chalet', bay: 2.6, w: 0.9, h: 0.52, lights: [2,2], surround: 'flat', trim: '2a2522', frame: '7a4a34' },
      faces: { "2": 'blank' },
      base: false,
      color: 'ddd3c0',
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.3, coping: '6e2a2a' }
    },
    {
      of: { rect: [-16,-40,8,6,2] },
      h: 3.3,
      floors: 1,
      face: { style: 'chalet', bay: 2.6, w: 0.9, h: 0.52, lights: [2,2], surround: 'flat', trim: '2a2522', frame: '7a4a34' },
      faces: { "2": 'blank' },
      base: false,
      color: 'e6dfd0',
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.3, coping: '6e2a2a' }
    },
    {
      of: { rect: [0,-36,7,5.5,6] },
      h: 3.3,
      floors: 1,
      face: { style: 'chalet', bay: 2.6, w: 0.9, h: 0.52, lights: [2,2], surround: 'flat', trim: '2a2522', frame: '7a4a34' },
      faces: { "2": 'blank' },
      base: false,
      color: 'cbb89c',
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.3, coping: '6e2a2a' }
    },
    {
      of: { rect: [14,-34,8,6,-4] },
      h: 3.3,
      floors: 1,
      face: { style: 'chalet', bay: 2.6, w: 0.9, h: 0.52, lights: [2,2], surround: 'flat', trim: '2a2522', frame: '7a4a34' },
      faces: { "2": 'blank' },
      base: false,
      color: 'ddd3c0',
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.3, coping: '6e2a2a' }
    },
    {
      of: { rect: [-34,-61,8,5.5,-5] },
      h: 3.3,
      floors: 1,
      face: { style: 'chalet', bay: 2.6, w: 0.9, h: 0.52, lights: [2,2], surround: 'flat', trim: '2a2522', frame: '7a4a34' },
      faces: { "2": 'blank' },
      base: false,
      color: 'cbb89c',
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.3, coping: '6e2a2a' }
    }
  ],
  parts: [
    { t: 'finial', at: [-31,26.599999999999998,3.4], h: 1.5, kind: 'spire', color: 'dfb04a' },
    { t: 'finial', at: [-33.3,26.4,3.5], h: 0.9, kind: 'spire', color: 'dfb04a', near: 1 },
    { t: 'finial', at: [-28.7,26.4,3.3], h: 0.9, kind: 'spire', color: 'dfb04a', near: 1 },
    { t: 'finial', at: [-13.1,24.3,10.9], h: 1.6, kind: 'spire', color: 'dfb04a' },
    {
      t: 'turned',
      at: [-41,8.9],
      slot: 'roof2',
      color: 'd19f35',
      near: 1,
      n: 8,
      layers: [[21.299999999999997,0.5],[21.549999999999997,0.62],[23.099999999999998,0.62],[23.15,0.72],[23.349999999999998,0.72],[23.5,0.3],[24.099999999999998,0.05]]
    },
    {
      t: 'turned',
      at: [-21.3,7.9],
      slot: 'roof2',
      color: 'd19f35',
      near: 1,
      n: 8,
      layers: [[21.299999999999997,0.5],[21.549999999999997,0.62],[23.099999999999998,0.62],[23.15,0.72],[23.349999999999998,0.72],[23.5,0.3],[24.099999999999998,0.05]]
    },
    {
      t: 'turned',
      at: [-41.8,13],
      slot: 'roof2',
      color: 'd19f35',
      near: 1,
      n: 8,
      layers: [[16.099999999999998,0.5],[16.349999999999998,0.62],[17.9,0.62],[17.95,0.72],[18.15,0.72],[18.3,0.3],[18.9,0.05]]
    },
    {
      t: 'turned',
      at: [-16.4,11.6],
      slot: 'roof2',
      color: 'd19f35',
      near: 1,
      n: 8,
      layers: [[16.099999999999998,0.5],[16.349999999999998,0.62],[17.9,0.62],[17.95,0.72],[18.15,0.72],[18.3,0.3],[18.9,0.05]]
    },
    {
      t: 'turned',
      at: [-29,12.5],
      slot: 'roof2',
      color: 'd19f35',
      near: 1,
      n: 8,
      layers: [[16.099999999999998,0.5],[16.349999999999998,0.62],[17.9,0.62],[17.95,0.72],[18.15,0.72],[18.3,0.3],[18.9,0.05]]
    },
    { t: 'balcony', mass: 8, edge: 1, y: 5.9, w: 9.6, depth: 1.1, color: 'b98a3c', rail: 'c9a24a' },
    { t: 'balcony', mass: 8, edge: 2, y: 5.9, w: 9.4, depth: 1.1, color: 'b98a3c', rail: 'c9a24a' },
    { t: 'door', mass: 2, edge: 0, w: 2.4, h: 3.4, surround: 'flat' },
    {
      t: 'boxes',
      deg: -3,
      slot: 'base',
      color: 'cfc7b8',
      near: 1,
      at: [[-41.4,5.5,15.6,2.4,0.42,0.7],[-40.98,5.92,15.049999999999999,2.4,0.42,0.7],[-40.559999999999995,6.34,14.5,2.4,0.42,0.7],[-40.14,6.76,13.95,2.4,0.42,0.7],[-39.72,7.18,13.399999999999999,2.4,0.42,0.7],[-39.3,7.6,12.85,2.4,0.42,0.7],[-38.879999999999995,8.02,12.299999999999999,2.4,0.42,0.7],[-38.46,8.44,11.75,2.4,0.42,0.7],[-38.04,8.86,11.2,2.4,0.42,0.7],[-37.62,9.28,10.649999999999999,2.4,0.42,0.7],[-37.199999999999996,9.7,10.1,2.4,0.42,0.7]]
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
