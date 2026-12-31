// National Museum of Prehistory (Taiwan): The National Museum of Prehistory in Taitung: flat-roofed blocks of orange-red brick marked into a grid, pale turquoise open frames standing in front of them, a grey colonnaded entrance and a tall sun-disc sculpture on the forecourt.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'national_museum_of_prehistory_taiwan',
  title: 'National Museum of Prehistory (Taiwan)',
  anchor: [121.09176758,22.7606438],
  heading: -60.945,
  description: 'The National Museum of Prehistory in Taitung: flat-roofed blocks of orange-red brick marked into a grid, pale turquoise open frames standing in front of them, a grey colonnaded entrance and a tall sun-disc sculpture on the forecourt.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-87.63,31.95],[-79.5,31.85],[-79.4,39.98],[-74.34,40],[-74.36,33.72],[-56.87,33.45],[-56.8,60.81],[-11.09,60.3],[-11.25,36.76],[-3.5,36.55],[-3.58,29.03],[12.44,28.95],[12.63,53.1],[51.06,52.55],[50.79,32.22],[80.37,32.17],[79.99,3.71],[81.19,5.88],[83.68,6.38],[85.6,5.32],[87.14,3.53],[87.74,0.66],[86.31,-1.37],[84.54,-2.28],[82.45,-2.06],[80.18,-0.49],[80.61,-27.5],[41.14,-28.24],[41.54,-44.54],[-1.76,-45.36],[-1.65,-51.41],[-39.28,-52.24],[-39.67,-52.02],[-76.03,-52.61],[-75.86,-60.26],[-76.86,-60.34],[-77.02,-55.52],[-87.6,-55.31]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  tone: { wall: 'b06448', wall2: 'c9ccc4', trim: 'd9d4c6', roof: '8a8880', base: '8d8478', glass: '3e545a', door: '33383a' },
  mat: { wall: 'brick', roof: 'membrane', wall2: 'concrete_panel' },
  masses: [
    {
      of: 'plan',
      h: 11.5,
      floors: 3,
      face: { style: 'modern', bay: 7, w: 1.4, h: 0.45 },
      courses: [1,2],
      pilasters: { bay: 6.5, w: 0.35, d: 0.12 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { rect: [-33,30,40,40,0] },
      y: 0.02,
      h: 15,
      face: { style: 'modern', bay: 8, w: 1.2, h: 0.4 },
      courses: [1,2,3],
      floors: 4,
      pilasters: { bay: 6.5, w: 0.35, d: 0.14 },
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { rect: [34,30,34,36,0] },
      y: 0.03,
      h: 14,
      face: { style: 'modern', bay: 8, w: 1.2, h: 0.4 },
      floors: 4,
      courses: [1,2,3],
      pilasters: { bay: 6.5, w: 0.35, d: 0.14 },
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { rect: [-68,-30,22,36,0] },
      h: 20,
      floors: 5,
      slot: 'wall2',
      color: 'bfcabe',
      face: { style: 'modern', bay: 3.2, w: 1.4, h: 0.5 },
      roof: { type: 'flat', parapet: 0.6 }
    }
  ],
  parts: [
    {
      t: 'boxes',
      slot: 'trim',
      color: '8fc4cc',
      at: [[24,0,50.5,0.9,11,1.2,0],[29,0,50.5,0.9,11,1.2,0],[34,0,50.5,0.9,11,1.2,0],[39,0,50.5,0.9,11,1.2,0],[44,0,50.5,0.9,11,1.2,0],[34,0.05,50.5,20.9,0.9,1.3,0],[34,5.05,50.5,20.9,0.9,1.3,0],[34,10.05,50.5,20.9,0.9,1.3,0]]
    },
    { t: 'sheet', slot: 'glass', color: '3a5056', faces: [[[24,0.3,49.8],[44,0.3,49.8],[44,10.7,49.8],[24,10.7,49.8]]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: '8fc4cc',
      at: [[-47,0,62,0.9,11,1.2,0],[-42.5,0,62,0.9,11,1.2,0],[-38,0,62,0.9,11,1.2,0],[-33.5,0,62,0.9,11,1.2,0],[-29,0,62,0.9,11,1.2,0],[-38,0.05,62,18.9,0.9,1.3,0],[-38,5.05,62,18.9,0.9,1.3,0],[-38,10.05,62,18.9,0.9,1.3,0]]
    },
    {
      t: 'sheet',
      slot: 'glass',
      color: '3a5056',
      faces: [[[-47,0.3,61.3],[-29,0.3,61.3],[-29,10.7,61.3],[-47,10.7,61.3]]]
    },
    { t: 'box', at: [0,0,33], size: [24,0.9,9], color: 'a8a498', deg: 0 },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'c9ccc4',
      at: [[-10.8,0.9,36.4,0.9,11.4,1,0],[-7.2,0.9,36.4,0.9,11.4,1,0],[-3.6,0.9,36.4,0.9,11.4,1,0],[0,0.9,36.4,0.9,11.4,1,0],[3.6,0.9,36.4,0.9,11.4,1,0],[7.2,0.9,36.4,0.9,11.4,1,0],[10.8,0.9,36.4,0.9,11.4,1,0],[0,12.3,34,23.6,2.2,6.6,0],[0,6.4,34.6,22.6,0.5,4.4,0]]
    },
    { t: 'sheet', slot: 'glass', color: '3a4a4e', faces: [[[-11,0.9,32],[11,0.9,32],[11,12.2,32],[-11,12.2,32]]] },
    { t: 'sheet', slot: 'trim', color: '4a5a48', faces: [[[-7,12.9,37.4],[7,12.9,37.4],[7,13.9,37.4],[-7,13.9,37.4]]] },
    { t: 'box', at: [-24,0,76], size: [1.6,6,2.4], color: '9aaab0', deg: 0 },
    { t: 'box', at: [-17,0,76], size: [1.6,6,2.4], color: '9aaab0', deg: 0 },
    { t: 'box', at: [-20.5,5,76], size: [9,1.4,2.6], color: '9aaab0', deg: 0 },
    {
      t: 'sheet',
      slot: 'trim',
      color: '8a4c34',
      faces: [
        [[-15.802,11,77.71],[-16.031,12.545,77.626],[-16.699,13.939,77.384],[-17.738,15.045,77.005],[-19.048,15.755,76.528],[-20.5,16,76],[-21.952,15.755,75.472],[-23.262,15.045,74.995],[-24.301,13.939,74.616],[-24.969,12.545,74.374],[-25.198,11,74.29],[-24.969,9.455,74.374],[-24.301,8.061,74.616],[-23.262,6.955,74.995],[-21.952,6.245,75.472],[-20.5,6,76],[-19.048,6.245,76.528],[-17.738,6.955,77.005],[-16.699,8.061,77.384],[-16.031,9.455,77.626]]
      ]
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: '6a3426',
      faces: [
        [[-18.648,11,76.759],[-18.834,11.868,76.691],[-19.356,12.564,76.502],[-20.109,12.95,76.227],[-20.946,12.95,75.923],[-21.699,12.564,75.649],[-22.221,11.868,75.459],[-22.407,11,75.391],[-22.221,10.132,75.459],[-21.699,9.436,75.649],[-20.946,9.05,75.923],[-20.109,9.05,76.227],[-19.356,9.436,76.502],[-18.834,10.132,76.691]]
      ]
    },
    { t: 'rods', color: 'b89050', lines: [[[-28,8.5,76.4],[-12,14,76.4],0.18]] }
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
