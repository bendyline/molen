// Aalborg Historical Museum: Aalborg Historical Museum on Algade: a red brick front on a rusticated pale stone ground floor, pedimented windows, a middle bay with its own gable, a columned entrance and a slate roof with a row of small dormers.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'aalborg_historical_museum',
  title: 'Aalborg Historical Museum',
  anchor: [9.91795487,57.04815402],
  heading: 14.744,
  description: 'Aalborg Historical Museum on Algade: a red brick front on a rusticated pale stone ground floor, pedimented windows, a middle bay with its own gable, a columned entrance and a slate roof with a row of small dormers.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-19.44,4.98],[-0.09,5.77],[19.57,5.8],[19.7,-5.81],[-19.85,-6.16]]}], parts: [] };

const design = {
  tone: { wall: '975442', wall2: 'cbc0a8', trim: 'd8cfba', base: '8c857a', roof: '50555c', glass: '2f3941', door: '8a6a44' },
  mat: { wall: 'brick', wall2: 'stone_sandstone', roof: 'slate' },
  masses: [
    {
      of: 'plan',
      h: 5.6,
      floors: 1,
      slot: 'wall2',
      base: { h: 0.9, out: 0.14 },
      cornice: 'band',
      face: { style: 'georgian', bay: 4.3, w: 1.5, h: 0.56, sillAt: 0.24, lights: [2,3], surround: 'flat', frame: '5a5a50' },
      courses: false,
      roof: { type: 'flat' }
    },
    {
      of: 'plan',
      y: 5.6,
      h: 8.6,
      floors: [4.8,3.8],
      courses: [1],
      cornice: 'classical',
      corniceColor: 'd8cfba',
      quoins: 'd8cfba',
      face: {
        style: 'georgian',
        bay: 4.3,
        w: 1.45,
        h: 0.62,
        sillAt: 0.18,
        lights: [2,3],
        surround: 'pediment',
        frame: 'd8cfba',
        rows: { "1": { h: 0.55, surround: 'flat' } }
      },
      roof: { type: 'hip', pitch: 36, over: 0.45 }
    }
  ],
  parts: [
    { t: 'bands', mass: 0, ys: [2.4], h: 0.1, out: 0.07, edges: [0,1], color: 'b3a78e' },
    { t: 'bands', mass: 0, ys: [3.6999999999999997], h: 0.1, out: 0.07, edges: [0,1], color: 'b3a78e' },
    { t: 'bands', mass: 0, ys: [5], h: 0.1, out: 0.07, edges: [0,1], color: 'b3a78e' },
    { t: 'boxes', slot: 'trim', at: [[-4.4,5.6,5.95,0.55,8.4,0.3],[4.2,5.6,5.95,0.55,8.4,0.3]] },
    { t: 'sheet', slot: 'trim', faces: [[[-4.8,14.45,6.35],[4.6,14.45,6.35],[-0.1,16.7,6.35]]] },
    {
      t: 'rods',
      color: 'd8cfba',
      lines: [
        [[-4.9,14.45,6.45],[-0.1,16.8,6.45],0.2],
        [[-0.1,16.8,6.45],[4.7,14.45,6.45],0.2],
        [[-4.9,14.4,6.45],[4.7,14.4,6.45],0.18]
      ]
    },
    { t: 'door', at: [-0.1,6.12], deg: 0, y: 0.9, w: 2, h: 3.5, head: 'flat', color: '8a6a44' },
    {
      t: 'portico',
      mass: 0,
      edge: 1,
      x: 0.05,
      w: 3.6,
      depth: 0.8,
      h: 4.3,
      n: 2,
      r: 0.22,
      order: 'doric',
      ped: 0.9,
      y: 0.9
    },
    { t: 'steps', at: [-0.1,7], deg: 0, n: 4, w: 3.6, h: 0.9, out: 0.8 },
    { t: 'dormers', mass: 1, edges: [0,1], bay: 4.3, w: 1, h: 1.1, in: 0.7, roof: 'flat' },
    { t: 'chimneys', at: [[-13,-2,19.4,1.2,0.9],[12,-2,19.4,1.2,0.9]] }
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
