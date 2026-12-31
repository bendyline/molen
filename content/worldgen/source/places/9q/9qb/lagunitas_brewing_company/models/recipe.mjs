// The Brewery That Couldn't Behave: Lagunitas in Petaluma: the entry to the beer garden between two galvanized corrugated pipe posts carrying the timber name board, with barrels and a plank fence before the brewery sheds.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'lagunitas_brewing_company',
  title: 'The Brewery That Couldn\'t Behave',
  anchor: [-122.66192788,38.27247754],
  heading: -40,
  description: 'Lagunitas in Petaluma: the entry to the beer garden between two galvanized corrugated pipe posts carrying the timber name board, with barrels and a plank fence before the brewery sheds.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: '7c4a38', wall2: 'b9b4a8', trim: '5a3c28', roof: '6b5248', base: '7a7268', glass: '2e3a40', door: '4a2e20' },
  mat: { wall: 'wood_vertical', wall2: 'metal_painted', roof: 'metal_standing_seam', trim: 'wood_painted_lap' },
  masses: [
    {
      of: { ring: [[22.6,-44],[4.6,-44],[4.6,18.6],[22.6,18.6]] },
      h: 9,
      floors: 2,
      slot: 'wall2',
      face: { style: 'mill', bay: 6, w: 1.8, h: 0.4 },
      roof: { type: 'gable', pitch: 14, dir: 90, maxGable: 30, over: 0.3 }
    },
    {
      of: { ring: [[4.6,0.7],[-37.8,0.7],[-37.8,18.6],[4.6,18.6]] },
      h: 5.4,
      floors: 1,
      face: { style: 'mill', bay: 4.2, w: 1.8, h: 0.5 },
      roof: { type: 'gable', pitch: 22, over: 0.6 }
    }
  ],
  parts: [
    {
      t: 'veranda',
      mass: 1,
      edge: 0,
      depth: 3.4,
      h: 3.6,
      bay: 4,
      r: 0.14,
      order: 'square',
      color: '5a3c28',
      roofColor: '6b5248'
    },
    { t: 'turned', at: [-23.6,-22], layers: [[0,0.55],[6.2,0.55]], color: 'a9adae', near: 0, n: 8 },
    { t: 'turned', at: [-23.6,-22], layers: [[0.5,0.63],[0.75,0.63]], color: 'c3c7c8', near: 2, n: 10 },
    { t: 'turned', at: [-23.6,-22], layers: [[1.5,0.63],[1.75,0.63]], color: 'c3c7c8', near: 2, n: 10 },
    { t: 'turned', at: [-23.6,-22], layers: [[2.5,0.63],[2.75,0.63]], color: 'c3c7c8', near: 2, n: 10 },
    { t: 'turned', at: [-23.6,-22], layers: [[3.5,0.63],[3.75,0.63]], color: 'c3c7c8', near: 2, n: 10 },
    { t: 'turned', at: [-23.6,-22], layers: [[4.5,0.63],[4.75,0.63]], color: 'c3c7c8', near: 2, n: 10 },
    { t: 'turned', at: [-23.6,-22], layers: [[5.5,0.63],[5.75,0.63]], color: 'c3c7c8', near: 2, n: 10 },
    { t: 'turned', at: [-16.4,-22], layers: [[0,0.55],[6.2,0.55]], color: 'a9adae', near: 0, n: 8 },
    { t: 'turned', at: [-16.4,-22], layers: [[0.5,0.63],[0.75,0.63]], color: 'c3c7c8', near: 2, n: 10 },
    { t: 'turned', at: [-16.4,-22], layers: [[1.5,0.63],[1.75,0.63]], color: 'c3c7c8', near: 2, n: 10 },
    { t: 'turned', at: [-16.4,-22], layers: [[2.5,0.63],[2.75,0.63]], color: 'c3c7c8', near: 2, n: 10 },
    { t: 'turned', at: [-16.4,-22], layers: [[3.5,0.63],[3.75,0.63]], color: 'c3c7c8', near: 2, n: 10 },
    { t: 'turned', at: [-16.4,-22], layers: [[4.5,0.63],[4.75,0.63]], color: 'c3c7c8', near: 2, n: 10 },
    { t: 'turned', at: [-16.4,-22], layers: [[5.5,0.63],[5.75,0.63]], color: 'c3c7c8', near: 2, n: 10 },
    { t: 'box', at: [-20,5.7,-22], size: [9.6,0.4,0.5], color: '5a3c28', deg: 0, slot: 'trim' },
    { t: 'box', at: [-20,3.75,-22], size: [6.4,1.85,0.18], color: 'b98a54', deg: 0, slot: 'trim' },
    { t: 'box', at: [-37.5,0,-22], size: [0.4,2.2,0.1], color: '74604c', deg: 0, slot: 'trim', near: 1 },
    { t: 'box', at: [-37.06,0,-22], size: [0.4,2.2800000000000002,0.1], color: '74604c', deg: 0, slot: 'trim', near: 1 },
    { t: 'box', at: [-36.62,0,-22], size: [0.4,2.3600000000000003,0.1], color: '74604c', deg: 0, slot: 'trim', near: 1 },
    { t: 'box', at: [-36.18,0,-22], size: [0.4,2.2,0.1], color: '74604c', deg: 0, slot: 'trim', near: 1 },
    { t: 'box', at: [-35.74,0,-22], size: [0.4,2.2800000000000002,0.1], color: '74604c', deg: 0, slot: 'trim', near: 1 },
    { t: 'box', at: [-35.3,0,-22], size: [0.4,2.3600000000000003,0.1], color: '74604c', deg: 0, slot: 'trim', near: 1 },
    { t: 'box', at: [-34.86,0,-22], size: [0.4,2.2,0.1], color: '74604c', deg: 0, slot: 'trim', near: 1 },
    { t: 'box', at: [-34.42,0,-22], size: [0.4,2.2800000000000002,0.1], color: '74604c', deg: 0, slot: 'trim', near: 1 },
    { t: 'box', at: [-33.98,0,-22], size: [0.4,2.3600000000000003,0.1], color: '74604c', deg: 0, slot: 'trim', near: 1 },
    { t: 'box', at: [-33.54,0,-22], size: [0.4,2.2,0.1], color: '74604c', deg: 0, slot: 'trim', near: 1 },
    { t: 'box', at: [-33.1,0,-22], size: [0.4,2.2800000000000002,0.1], color: '74604c', deg: 0, slot: 'trim', near: 1 },
    { t: 'box', at: [-32.66,0,-22], size: [0.4,2.3600000000000003,0.1], color: '74604c', deg: 0, slot: 'trim', near: 1 },
    { t: 'box', at: [-32.22,0,-22], size: [0.4,2.2,0.1], color: '74604c', deg: 0, slot: 'trim', near: 1 },
    { t: 'box', at: [-31.78,0,-22], size: [0.4,2.2800000000000002,0.1], color: '74604c', deg: 0, slot: 'trim', near: 1 },
    { t: 'box', at: [-31.34,0,-22], size: [0.4,2.3600000000000003,0.1], color: '74604c', deg: 0, slot: 'trim', near: 1 },
    { t: 'box', at: [-30.9,0,-22], size: [0.4,2.2,0.1], color: '74604c', deg: 0, slot: 'trim', near: 1 },
    { t: 'box', at: [-30.46,0,-22], size: [0.4,2.2800000000000002,0.1], color: '74604c', deg: 0, slot: 'trim', near: 1 },
    { t: 'box', at: [-30.02,0,-22], size: [0.4,2.3600000000000003,0.1], color: '74604c', deg: 0, slot: 'trim', near: 1 },
    { t: 'box', at: [-29.58,0,-22], size: [0.4,2.2,0.1], color: '74604c', deg: 0, slot: 'trim', near: 1 },
    { t: 'box', at: [-29.14,0,-22], size: [0.4,2.2800000000000002,0.1], color: '74604c', deg: 0, slot: 'trim', near: 1 },
    { t: 'box', at: [-28.7,0,-22], size: [0.4,2.3600000000000003,0.1], color: '74604c', deg: 0, slot: 'trim', near: 1 },
    { t: 'box', at: [-28.259999999999998,0,-22], size: [0.4,2.2,0.1], color: '74604c', deg: 0, slot: 'trim', near: 1 },
    { t: 'box', at: [-27.82,0,-22], size: [0.4,2.2800000000000002,0.1], color: '74604c', deg: 0, slot: 'trim', near: 1 },
    {
      t: 'box',
      at: [-27.380000000000003,0,-22],
      size: [0.4,2.3600000000000003,0.1],
      color: '74604c',
      deg: 0,
      slot: 'trim',
      near: 1
    },
    { t: 'box', at: [-26.939999999999998,0,-22], size: [0.4,2.2,0.1], color: '74604c', deg: 0, slot: 'trim', near: 1 },
    { t: 'box', at: [-26.5,0,-22], size: [0.4,2.2800000000000002,0.1], color: '74604c', deg: 0, slot: 'trim', near: 1 },
    {
      t: 'box',
      at: [-26.060000000000002,0,-22],
      size: [0.4,2.3600000000000003,0.1],
      color: '74604c',
      deg: 0,
      slot: 'trim',
      near: 1
    },
    { t: 'box', at: [-25.619999999999997,0,-22], size: [0.4,2.2,0.1], color: '74604c', deg: 0, slot: 'trim', near: 1 },
    { t: 'box', at: [-25.18,0,-22], size: [0.4,2.2800000000000002,0.1], color: '74604c', deg: 0, slot: 'trim', near: 1 },
    {
      t: 'box',
      at: [-24.740000000000002,0,-22],
      size: [0.4,2.3600000000000003,0.1],
      color: '74604c',
      deg: 0,
      slot: 'trim',
      near: 1
    },
    { t: 'box', at: [-15.4,0,-22], size: [0.4,2.2,0.1], color: '74604c', deg: 0, slot: 'trim', near: 1 },
    { t: 'box', at: [-14.96,0,-22], size: [0.4,2.2800000000000002,0.1], color: '74604c', deg: 0, slot: 'trim', near: 1 },
    { t: 'box', at: [-14.52,0,-22], size: [0.4,2.3600000000000003,0.1], color: '74604c', deg: 0, slot: 'trim', near: 1 },
    { t: 'box', at: [-14.08,0,-22], size: [0.4,2.2,0.1], color: '74604c', deg: 0, slot: 'trim', near: 1 },
    { t: 'box', at: [-13.64,0,-22], size: [0.4,2.2800000000000002,0.1], color: '74604c', deg: 0, slot: 'trim', near: 1 },
    { t: 'box', at: [-13.2,0,-22], size: [0.4,2.3600000000000003,0.1], color: '74604c', deg: 0, slot: 'trim', near: 1 },
    { t: 'box', at: [-12.76,0,-22], size: [0.4,2.2,0.1], color: '74604c', deg: 0, slot: 'trim', near: 1 },
    { t: 'box', at: [-12.32,0,-22], size: [0.4,2.2800000000000002,0.1], color: '74604c', deg: 0, slot: 'trim', near: 1 },
    { t: 'box', at: [-11.88,0,-22], size: [0.4,2.3600000000000003,0.1], color: '74604c', deg: 0, slot: 'trim', near: 1 },
    { t: 'box', at: [-11.440000000000001,0,-22], size: [0.4,2.2,0.1], color: '74604c', deg: 0, slot: 'trim', near: 1 },
    { t: 'box', at: [-11,0,-22], size: [0.4,2.2800000000000002,0.1], color: '74604c', deg: 0, slot: 'trim', near: 1 },
    { t: 'box', at: [-10.56,0,-22], size: [0.4,2.3600000000000003,0.1], color: '74604c', deg: 0, slot: 'trim', near: 1 },
    { t: 'box', at: [-10.120000000000001,0,-22], size: [0.4,2.2,0.1], color: '74604c', deg: 0, slot: 'trim', near: 1 },
    { t: 'box', at: [-9.68,0,-22], size: [0.4,2.2800000000000002,0.1], color: '74604c', deg: 0, slot: 'trim', near: 1 },
    { t: 'box', at: [-9.24,0,-22], size: [0.4,2.3600000000000003,0.1], color: '74604c', deg: 0, slot: 'trim', near: 1 },
    { t: 'box', at: [-8.8,0,-22], size: [0.4,2.2,0.1], color: '74604c', deg: 0, slot: 'trim', near: 1 },
    { t: 'box', at: [-8.36,0,-22], size: [0.4,2.2800000000000002,0.1], color: '74604c', deg: 0, slot: 'trim', near: 1 },
    { t: 'box', at: [-7.92,0,-22], size: [0.4,2.3600000000000003,0.1], color: '74604c', deg: 0, slot: 'trim', near: 1 },
    { t: 'box', at: [-7.48,0,-22], size: [0.4,2.2,0.1], color: '74604c', deg: 0, slot: 'trim', near: 1 },
    {
      t: 'box',
      at: [-7.040000000000001,0,-22],
      size: [0.4,2.2800000000000002,0.1],
      color: '74604c',
      deg: 0,
      slot: 'trim',
      near: 1
    },
    { t: 'box', at: [-6.6,0,-22], size: [0.4,2.3600000000000003,0.1], color: '74604c', deg: 0, slot: 'trim', near: 1 },
    { t: 'box', at: [-6.16,0,-22], size: [0.4,2.2,0.1], color: '74604c', deg: 0, slot: 'trim', near: 1 },
    {
      t: 'box',
      at: [-5.720000000000001,0,-22],
      size: [0.4,2.2800000000000002,0.1],
      color: '74604c',
      deg: 0,
      slot: 'trim',
      near: 1
    },
    {
      t: 'box',
      at: [-5.280000000000001,0,-22],
      size: [0.4,2.3600000000000003,0.1],
      color: '74604c',
      deg: 0,
      slot: 'trim',
      near: 1
    },
    { t: 'box', at: [-4.84,0,-22], size: [0.4,2.2,0.1], color: '74604c', deg: 0, slot: 'trim', near: 1 },
    { t: 'box', at: [-4.4,0,-22], size: [0.4,2.2800000000000002,0.1], color: '74604c', deg: 0, slot: 'trim', near: 1 },
    { t: 'turned', at: [-24.8,-23.4], layers: [[0,0.4],[0.5,0.52],[1,0.4]], color: '8a5a30', near: 1, n: 8 },
    { t: 'turned', at: [-24.8,-23.4], layers: [[0.2,0.49],[0.28,0.49]], color: '45464a', near: 2, n: 8 },
    { t: 'turned', at: [-25.9,-23.2], layers: [[0,0.4],[0.5,0.52],[1,0.4]], color: '8a5a30', near: 1, n: 8 },
    { t: 'turned', at: [-25.9,-23.2], layers: [[0.2,0.49],[0.28,0.49]], color: '45464a', near: 2, n: 8 },
    { t: 'turned', at: [-15.1,-23.3], layers: [[0,0.4],[0.5,0.52],[1,0.4]], color: '8a5a30', near: 1, n: 8 },
    { t: 'turned', at: [-15.1,-23.3], layers: [[0.2,0.49],[0.28,0.49]], color: '45464a', near: 2, n: 8 },
    { t: 'turned', at: [-20,-16], layers: [[0,0.4],[0.5,0.52],[1,0.4]], color: '8a5a30', near: 1, n: 8 },
    { t: 'turned', at: [-20,-16], layers: [[0.2,0.49],[0.28,0.49]], color: '45464a', near: 2, n: 8 },
    { t: 'turned', at: [-18.6,-16], layers: [[0,0.4],[0.5,0.52],[1,0.4]], color: '8a5a30', near: 1, n: 8 },
    { t: 'turned', at: [-18.6,-16], layers: [[0.2,0.49],[0.28,0.49]], color: '45464a', near: 2, n: 8 },
    { t: 'sign', at: [-20,-22.15], deg: 180, y: 4.55, h: 0.7, text: 'LAGUNITAS', color: '3a2416', w: 5.6, weight: 0.18 },
    { t: 'sign', at: [-20,-22.15], deg: 180, y: 3.98, h: 0.34, text: 'BREWING COMPANY', color: '3a2416', w: 5.4 }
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
