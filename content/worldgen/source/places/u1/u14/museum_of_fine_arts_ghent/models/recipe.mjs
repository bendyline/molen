// Museum of Fine Arts, Ghent: Museum of Fine Arts in the Citadel Park: a long windowless neoclassical building of buff brick and stone, entered through four tall columns between two pylons under a heavy attic with a winged figure at each end.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'museum_of_fine_arts_ghent',
  title: 'Museum of Fine Arts, Ghent',
  anchor: [3.72422999,51.03797137],
  heading: 11.31,
  description: 'Museum of Fine Arts in the Citadel Park: a long windowless neoclassical building of buff brick and stone, entered through four tall columns between two pylons under a heavy attic with a winged figure at each end.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-49.38,36.04],[-48.21,39.06],[-46.03,42.27],[-43.9,44.33],[-38.16,48.16],[-35.36,48.75],[-32.82,49.01],[-27.15,48.64],[-24.27,47.68],[-22.17,46.69],[-19.49,44.81],[-17.53,43.07],[-13.22,47.38],[-11.43,45.87],[-5.79,51.07],[1.17,44.7],[0.66,44.04],[43.99,3.19],[44.84,3.61],[51.8,-2.76],[46.24,-8.54],[48.49,-10.72],[44.18,-15.03],[48.42,-19.71],[49.96,-22.5],[51.1,-26.36],[51.54,-29.9],[50.73,-34.91],[49.44,-38.48],[47.93,-41.24],[43.36,-45.89],[41.05,-46.95],[34.9,-48.98],[29.15,-48.98],[26.43,-48.24],[23.81,-46.95],[19.44,-43.97],[18.33,-42.78],[14.42,-46.99],[12.55,-44.89],[7.21,-50.53],[-0.42,-43.64],[0.29,-43.01],[-11.42,-32.62],[-22.58,-45.33],[-27.3,-41.14],[-29.76,-43.9],[-41.62,-33.29],[-38.96,-30.56],[-43.64,-26.18],[-32.11,-13.56],[-43.42,-3.06],[-43.93,-3.73],[-51.04,2.87],[-45.55,9.23],[-47.18,10.71],[-43.28,14.91],[-46.59,18.44],[-47.91,20.43],[-50.16,26.43],[-50.42,29.93],[-50.23,32.77]]
    }
  ],
  parts: []
};

const design = {
  front: 0,
  tone: {
    wall: 'c3ab7c',
    wall2: 'a8946c',
    trim: 'd3c8aa',
    roof: '6e6a62',
    base: '8f8a80',
    glass: '39424a',
    door: '3f2e20',
    gold: 'b08a40'
  },
  mat: { wall: 'brick', wall2: 'stone_limestone', roof: 'membrane', base: 'stone_granite' },
  ground: false,
  masses: [
    {
      of: 'plan',
      h: 9.6,
      floors: 1,
      face: 'blank',
      base: { h: 1.4, out: 0.18 },
      pilasters: { bay: 6, w: 0.7, d: 0.16, color: 'd3c8aa' },
      cornice: 'classical',
      corniceColor: 'd3c8aa',
      roof: { type: 'flat', parapet: 1 }
    },
    {
      of: {
        ring: [[-32.95086,-23.617139999999996],[-43.20381,-33.87009],[-39.66831,-37.40559],[-29.41536,-27.152639999999998]]
      },
      h: 12.4,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      base: { h: 2.2, out: 0.1 },
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: {
        ring: [[-20.081639999999997,-36.48636],[-30.33459,-46.739309999999996],[-26.799089999999996,-50.274809999999995],[-16.546139999999998,-40.02186]]
      },
      h: 12.4,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      base: { h: 2.2, out: 0.1 },
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: {
        ring: [[-29.41536,-27.152639999999998],[-36.839909999999996,-34.577189999999995],[-27.506189999999997,-43.91091],[-20.081639999999997,-36.48636]]
      },
      h: 12.4,
      floors: 1,
      color: 'c99a4a',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat' },
      y: 0.02
    },
    {
      of: {
        ring: [[-33.16298999999999,-23.40501],[-43.69877999999999,-33.940799999999996],[-26.869799999999998,-50.76978],[-16.33401,-40.23399]]
      },
      y: 12.4,
      h: 3.6,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      base: false,
      courses: true,
      cornice: 'classical',
      corniceScale: 1.6,
      dentils: true,
      roof: { type: 'flat', parapet: 0.8 }
    }
  ],
  parts: [
    { t: 'column', at: [-37.90055999999999,-37.476299999999995], y: 2.2, r: 0.55, h: 10.2, order: 'ionic' },
    { t: 'column', at: [-35.355,-40.02186], y: 2.2, r: 0.55, h: 10.2, order: 'ionic' },
    { t: 'column', at: [-32.95085999999999,-42.425999999999995], y: 2.2, r: 0.55, h: 10.2, order: 'ionic' },
    { t: 'column', at: [-30.405299999999997,-44.97155999999999], y: 2.2, r: 0.55, h: 10.2, order: 'ionic' },
    {
      t: 'boxes',
      slot: 'base',
      at: [[-35.736833999999995,0,-42.807834,13.2,0.27,5.4,-45],[-35.439852,0.27,-42.510852,13.2,0.27,5.380000000000001,-45],[-35.14287,0.54,-42.21387,13.2,0.27,5.36,-45],[-34.845887999999995,0.81,-41.916888,13.2,0.27,5.340000000000001,-45],[-34.548905999999995,1.08,-41.61990599999999,13.2,0.27,5.32,-45],[-34.251924,1.35,-41.322924,13.2,0.27,5.300000000000001,-45],[-33.954942,1.62,-41.025942,13.2,0.27,5.28,-45],[-33.657959999999996,1.8900000000000001,-40.72896,13.2,0.27,5.260000000000001,-45]]
    },
    { t: 'boxes', slot: 'door', at: [[-32.24376,2.2,-39.31476,2.4,4.4,0.16,-45]] },
    { t: 'boxes', slot: 'trim', color: 'a02a2c', at: [[-41.520911999999996,4,-35.722691999999995,1.7,6.6,0.14,-45]] },
    { t: 'boxes', slot: 'trim', color: 'a02a2c', at: [[-28.651691999999993,4,-48.591911999999994,1.7,6.6,0.14,-45]] },
    {
      t: 'boxes',
      near: 1,
      slot: 'trim',
      at: [[-41.43606,13.6,-36.344939999999994,3.4,1.5,0.16,-45],[-38.395529999999994,13.6,-39.38547,3.4,1.5,0.16,-45],[-35.355,13.6,-42.425999999999995,3.4,1.5,0.16,-45],[-32.31447,13.6,-45.46652999999999,3.4,1.5,0.16,-45],[-29.273939999999996,13.6,-48.507059999999996,3.4,1.5,0.16,-45]]
    },
    {
      t: 'turned',
      at: [-41.86032,-33.940799999999996],
      slot: 'trim',
      color: '5f8a78',
      layers: [[16.8,0.5],[18.2,0.3],[18.9,0.36],[19.1,0.12],[19.5,0.22],[19.7,0.05]]
    },
    {
      t: 'rods',
      color: '5f8a78',
      lines: [
        [[-41.86032,18.6,-33.940799999999996],[-42.56741999999999,20.2,-32.809439999999995],0.16],
        [[-41.86032,18.6,-33.940799999999996],[-40.728959999999994,20.2,-34.6479],0.16],
        [[-41.86032,18.3,-33.940799999999996],[-42.56741999999999,19.2,-32.809439999999995],0.12],
        [[-41.86032,18.3,-33.940799999999996],[-40.728959999999994,19.2,-34.6479],0.12]
      ]
    },
    {
      t: 'turned',
      at: [-26.869799999999998,-48.93132],
      slot: 'trim',
      color: '5f8a78',
      layers: [[16.8,0.5],[18.2,0.3],[18.9,0.36],[19.1,0.12],[19.5,0.22],[19.7,0.05]]
    },
    {
      t: 'rods',
      color: '5f8a78',
      lines: [
        [[-26.869799999999998,18.6,-48.93132],[-27.5769,20.2,-47.79995999999999],0.16],
        [[-26.869799999999998,18.6,-48.93132],[-25.738439999999997,20.2,-49.63841999999999],0.16],
        [[-26.869799999999998,18.3,-48.93132],[-27.5769,19.2,-47.79995999999999],0.12],
        [[-26.869799999999998,18.3,-48.93132],[-25.738439999999997,19.2,-49.63841999999999],0.12]
      ]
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
