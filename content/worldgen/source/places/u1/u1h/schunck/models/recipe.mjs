// Schunck: The Glaspaleis in Heerlen, home of SCHUNCK: a 1930s glass cube with a fine white grid around all floors, a dark set-back ground storey and white pavilions on the roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'schunck',
  title: 'Schunck',
  anchor: [5.97938487,50.88782423],
  heading: 65.225,
  description: 'The Glaspaleis in Heerlen, home of SCHUNCK: a 1930s glass cube with a fine white grid around all floors, a dark set-back ground storey and white pavilions on the roof.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[11.27,-9.48],[11.31,-10.9],[-0.4,-13.41],[-12.8,-13.95],[-19.29,-13.83],[-19.16,14.65],[12.77,14.24],[12.75,13.4],[19.23,13.28],[19.41,0.3],[13.92,-0.37],[13.59,-5.5],[12.88,-9.36]]
    }
  ],
  parts: []
};

const design = {
  tone: { wall: 'dfe3e2', trim: 'eef0ee', base: '55585a', roof: '9a9d9c', glass: '55707c', door: '25282a' },
  mat: { wall: 'stucco', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 23,
      floors: [4.6,3.1,3.1,3.1,3,3,3.1],
      base: false,
      cornice: 'none',
      courses: false,
      face: { style: 'curtain', bay: 3.6, frame: 'e4e8e8', glass: '5a7884', rows: { "0": { frame: '34383a', glass: '26313a' } } },
      roof: { type: 'flat', parapet: 0.3, coping: 'eef0ee' }
    },
    {
      of: { rect: [1,-2,22,13,0] },
      y: 23,
      h: 3.2,
      floors: 1,
      face: { style: 'ribbon', h: 0.45 },
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { circle: [-13,7,4.4,20] },
      y: 23,
      h: 3.4,
      floors: 1,
      face: { style: 'ribbon', h: 0.6 },
      cornice: 'none',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    { t: 'bands', mass: 0, ys: [4.55,7.65,10.75,13.85,16.85,19.85], h: 0.24, out: 0.16, color: 'eef0ee' },
    { t: 'bands', mass: 0, ys: [4.1], h: 0.3, out: 1.1, edges: [4,5], color: '3a3e40' },
    { t: 'bands', mass: 2, ys: [3.3], h: 0.3, out: 0.6, color: 'eef0ee' },
    { t: 'sign', edge: 5, u: 0.86, y: 7.8, h: 1.5, gap: 0.9, text: 'S\nC\nH\nU\nN\nC\nK', color: 'e9ecec' },
    { t: 'door', edge: 5, w: 3, h: 3, color: '25282a' },
    { t: 'rods', color: 'c8ccce', lines: [[[2,26,3],[2,33,3],0.09]] }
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
