// Grand Hotel Karel V: Grand Hotel Karel V in Utrecht: a long cream plastered building with sash windows, dark hipped roofs, a projecting pedimented centre bay with the hotel name and a glass entrance canopy.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'grand_hotel_karel_v',
  title: 'Grand Hotel Karel V',
  anchor: [5.11841506,52.08789901],
  heading: -33.69,
  description: 'Grand Hotel Karel V in Utrecht: a long cream plastered building with sash windows, dark hipped roofs, a projecting pedimented centre bay with the hotel name and a glass entrance canopy.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[27.8,-21.35],[27.76,-24.26],[28.16,-24.2],[27.95,-29.19],[25.21,-29.03],[25.11,-29.55],[18.54,-29.29],[18.65,-16.87],[19.97,-16.87],[20.17,-9.24],[8.58,-9.04],[8.57,-11.69],[5.16,-11.53],[5.07,-14.69],[-1.1,-14.38],[-1.09,-11.74],[-10.56,-11.43],[-10.66,-14.58],[-13.67,-14.39],[-13.77,-11.58],[-40.07,-11.48],[-39.92,-14.69],[-42.98,-14.73],[-41.29,-36.77],[-40.89,-36.72],[-40.02,-45.62],[-48.11,-46.39],[-51.21,-8.33],[-55.9,-8.58],[-56.05,-5.37],[-56.3,-5.33],[-56.72,-1.41],[-57.07,-0.54],[-56.77,0.33],[-57.07,7.4],[-52.49,7.81],[-55.79,46.18],[-47.5,46.63],[-45.37,16.96],[-42.01,17.22],[-41.8,14.27],[-45.16,14.01],[-44.55,5.15],[-38.6,5.82],[-38.39,7.51],[-37.94,8.47],[-36.66,8.88],[-35.69,7.75],[-35.5,2.15],[-29.7,2.05],[-29.59,7.86],[-22.88,7.7],[-23.03,4.3],[-21.45,4.25],[-21.5,2],[4.91,1.75],[5.01,24.09],[14.42,24.19],[14.27,24.75],[27.6,24.59],[27.5,21.45],[26.02,21.34],[25.77,2.21],[28.67,2.15],[28.37,-8.63],[34.73,-8.58],[34.47,-12.5],[49.33,-12.29],[56.96,-46.9],[36.6,-46.79],[36.81,-39.82],[50.91,-40.13],[46.63,-21.15]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  tone: { wall: 'ece0c2', trim: 'f3efe2', roof: '494b52', base: 'bdb5a2', glass: '3a434a', door: '262422' },
  mat: { wall: 'plaster_lime', roof: 'slate' },
  masses: [
    {
      of: 'plan',
      h: 11.2,
      floors: [4,3.8,3.2],
      face: { style: 'georgian', bay: 3, w: 1.25, frame: 'f4f2ea' },
      base: { h: 1, out: 0.08 },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 38, over: 0.35 }
    },
    {
      of: { rect: [-8,3,10.5,3.4,0] },
      y: 0.02,
      h: 12.6,
      floors: [4,4,3.6],
      face: { style: 'georgian', bay: 3.3, w: 1.4, frame: 'f4f2ea' },
      faces: { "2": 'blank' },
      base: { h: 1, out: 0.08 },
      courses: [1],
      cornice: 'classical',
      quoins: false,
      roof: { type: 'gable', pitch: 27, dir: 90, gables: [0], over: 0.4 }
    }
  ],
  parts: [
    { t: 'window', mass: 1, edge: 0, y: 13.2, w: 1.2, h: 1.2, head: 'round', surround: 'none', lights: [2,2] },
    { t: 'door', mass: 1, edge: 0, w: 2.2, h: 3, color: '2a2724' },
    { t: 'canopy', mass: 1, edge: 0, w: 8, depth: 2.6, y: 3.5, thick: 0.18, color: '33353a', posts: 3, r: 0.08 },
    {
      t: 'boxes',
      slot: 'trim',
      color: '2c2a28',
      near: 2,
      at: [[-10.85,7.8,4.76,0.42,0.6,0.06,0],[-9.9,7.8,4.76,0.42,0.6,0.06,0],[-8.95,7.8,4.76,0.42,0.6,0.06,0],[-8,7.8,4.76,0.42,0.6,0.06,0],[-7.05,7.8,4.76,0.42,0.6,0.06,0],[-6.1,7.8,4.76,0.42,0.6,0.06,0],[-5.15,7.8,4.76,0.42,0.6,0.06,0]]
    },
    { t: 'dormers', mass: 0, edges: [54], n: 6, w: 1.2, h: 1.3, in: 1.1, roof: 'hip' },
    { t: 'dormers', mass: 0, edges: [35], n: 8, w: 1.2, h: 1.3, in: 1.1, roof: 'hip' },
    { t: 'chimneys', at: [[-44,-25,18,1.6,0.8,0],[-46,20,18,1.6,0.8,0],[-25,-5,19,1.6,0.8,0],[14,-8,19,1.6,0.8,0]] }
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
