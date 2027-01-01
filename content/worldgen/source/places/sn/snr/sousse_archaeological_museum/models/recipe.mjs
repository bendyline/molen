// Sousse Archaeological Museum: The Archaeological Museum of Sousse in the kasbah of the medina: high walls of warm buff stone with rounded merlons, a plain gate in a taller section with two long museum banners beside it, and courtyards inside the long walls.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'sousse_archaeological_museum',
  title: 'Sousse Archaeological Museum',
  anchor: [10.6355712,35.82230266],
  heading: -82.875,
  description: 'The Archaeological Museum of Sousse in the kasbah of the medina: high walls of warm buff stone with rounded merlons, a plain gate in a taller section with two long museum banners beside it, and courtyards inside the long walls.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-81.27,12.02],[-82.98,12],[-83.07,17.14],[-81.36,17.16],[-81.81,33.08],[-83.01,33.23],[-82.77,37.1],[-78.9,36.86],[-79.02,35.9],[-32.26,31.27],[-31.99,33.44],[-25.77,32.42],[-26.07,30.02],[-1.75,27.46],[-1.45,29.86],[2.63,29.35],[2.58,26.92],[24.5,24.67],[24.55,27.1],[29.36,26.5],[29.06,24.1],[51.46,21.79],[51.55,24.45],[54.19,24.12],[55.07,27.19],[56.27,28.99],[58.31,29.72],[60.53,29.92],[77.08,27.61],[78.55,21.82],[83.86,21.39],[83.26,16.59],[80.86,16.89],[78.19,-0.58],[81.28,-1.21],[83.35,-4.16],[82.42,-7.7],[79.3,-9.27],[76.92,-8.72],[73.8,-23.95],[75.19,-24.61],[73.06,-33.85],[63.5,-32.17],[64.14,-29.08],[38.91,-23.98],[38.22,-27.55],[33.68,-26.74],[34.4,-22.92],[11.29,-16.62],[10.69,-19.48],[7.1,-18.79],[7.71,-15.93],[-30.79,-5.75],[-38.93,-31.82],[-37.24,-32.03],[-38.06,-36.56],[-43.07,-35.69],[-42.59,-33.8],[-55.2,-31.24],[-55.41,-32.92],[-62.79,-31.51],[-62.35,-29.87],[-77.55,-26.5],[-77.42,-27.49],[-80.78,-29.02],[-82.26,-25.18],[-80.18,-24.22]],
      holes: [
        [[75.91,16.29],[76.96,14.94],[71.7,-13.44],[60.74,-11.33],[60.56,-12.78],[53.23,-10.89],[52,-16.83],[40.59,-14.43],[39.42,-19.89],[34.2,-18.76],[34.71,-14.67],[13.15,-11.49],[12.94,-13.17],[-26.94,-4.28],[-25.71,1.67],[-29.74,2.66],[-27.73,20.71],[-23.58,20.67],[-22.59,26.65]],
        [[-34.42,2.27],[-45.32,2.89],[-49.16,-25.9],[-52.73,-25.21],[-52.88,-26.41],[-61,-24.91],[-58.42,-4.25],[-70.88,-2.45],[-72.65,22.41],[-70.49,22.14],[-70.49,24.1],[-37.15,21.39],[-37.54,18.28],[-32.53,17.4]]
      ]
    }
  ],
  parts: []
};

const design = {
  bury: 12,
  front: 32,
  tone: { wall: 'bca47c', trim: 'd2c098', roof: 'a8987a', base: 'a48e6a', glass: '2a3038', door: '241c16' },
  mat: { wall: 'stone_sandstone', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 8.2,
      floors: 1,
      face: 'blank',
      courtFace: { style: 'arched', bay: 4.4, w: 1.6, h: 0.5 },
      base: { h: 0.7, out: 0.25 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.5, crenel: { w: 0.8, gap: 0.7, h: 0.8, style: 'pointed' } }
    },
    {
      of: { ring: [[73,18.2],[81.9,16.8],[79.2,-0.8],[70.3,0.6]] },
      y: 0.02,
      h: 11.4,
      floors: 1,
      face: 'blank',
      base: { h: 0.7, out: 0.2 },
      cornice: 'simple',
      corniceColor: 'ad9670',
      roof: { type: 'flat', parapet: 0.5, crenel: { w: 0.75, gap: 0.65, h: 0.75, style: 'pointed' } }
    }
  ],
  parts: [
    { t: 'door', mass: 1, edge: 1, w: 3, h: 4.4, head: 'round', surround: 'd2c098' },
    { t: 'relief', mass: 1, edge: 1, x: 3.7, w: 2.6, y: 0.8, h: 10, d: 0.1, color: '6e3440' },
    { t: 'relief', mass: 1, edge: 1, x: 3.7, w: 2.1, y: 4.6, h: 5.6, d: 0.16, color: 'b0968a' },
    { t: 'relief', mass: 1, edge: 1, x: 3.7, w: 1.2, y: 6, h: 2.6, d: 0.2, color: '7c5a4a' },
    {
      t: 'sign',
      mass: 1,
      edge: 1,
      x: 3.7,
      text: 'MUSEE\nMUSEUM',
      h: 0.42,
      y: 2,
      w: 2.3,
      color: 'f0e8da',
      board: '6e3440'
    },
    { t: 'relief', mass: 1, edge: 1, x: 14.100000000000001, w: 2.6, y: 0.8, h: 10, d: 0.1, color: '6e3440' },
    { t: 'relief', mass: 1, edge: 1, x: 14.100000000000001, w: 2.1, y: 4.6, h: 5.6, d: 0.16, color: 'b0968a' },
    { t: 'relief', mass: 1, edge: 1, x: 14.100000000000001, w: 1.2, y: 6, h: 2.6, d: 0.2, color: '7c5a4a' },
    {
      t: 'sign',
      mass: 1,
      edge: 1,
      x: 14.100000000000001,
      text: 'MUSEE\nMUSEUM',
      h: 0.42,
      y: 2,
      w: 2.3,
      color: 'f0e8da',
      board: '6e3440'
    },
    { t: 'window', mass: 1, edge: 1, x: 16.6, y: 3.6, w: 1.1, h: 1.3, head: 'flat' },
    { t: 'flag', at: [76,8.6], y: 11.4, h: 4.5, color: 'b8262e' }
  ]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
