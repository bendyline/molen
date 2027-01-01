// Perm Regional Museum: The Meshkov House in Perm, home of the regional museum: a cream and white eclectic mansion with a rusticated ground floor of arched windows, a giant order of white columns, a pedimented attic over the middle, a balcony, urns and a roof balustrade.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'perm_regional_museum',
  title: 'Perm Regional Museum',
  anchor: [56.24657103,58.01876737],
  heading: -26.565,
  description: 'The Meshkov House in Perm, home of the regional museum: a cream and white eclectic mansion with a rusticated ground floor of arched windows, a giant order of white columns, a pedimented attic over the middle, a balcony, urns and a roof balustrade.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-14.26,11.34],[-12.84,12.4],[-6.77,12.26],[-4.93,10.35],[-4.92,7.87],[1.87,7.73],[1.94,10.42],[3.77,12.04],[9.57,11.76],[11.48,9.71],[11.35,5.39],[12.97,5.32],[12.9,1.57],[14.53,1.51],[14.1,-10.02],[11.06,-9.95],[9.15,-11.79],[3.64,-11.72],[3.56,-12.64],[-7.75,-12.28],[-7.75,-11.58],[-13.48,-11.44],[-14.83,-9.81]]
    }
  ],
  parts: []
};

const design = {
  front: 22,
  ground: false,
  tone: { wall: 'e6d3a0', trim: 'f6f2e8', roof: '8a8f8e', base: 'cfc6b2', glass: '2e3840', door: '4a3226' },
  mat: { wall: 'stucco', roof: 'metal_standing_seam', trim: 'stucco' },
  masses: [
    {
      of: 'plan',
      h: 12.6,
      floors: [5,4.6,3],
      face: {
        style: 'arched',
        bay: 3.4,
        w: 1.4,
        h: 0.66,
        sillAt: 0.18,
        surround: 'pediment',
        lights: [2,3],
        rows: {
          "0": { style: 'arched', bay: 3.4, w: 1.7, h: 0.72, sillAt: 0.16, surround: 'arch', lights: [2,3] },
          "2": { head: 'flat', h: 0.6, surround: 'flat' }
        }
      },
      base: { h: 1, out: 0.18 },
      courses: [1,2],
      cornice: 'classical',
      corniceScale: 1.2,
      dentils: true,
      roof: { type: 'hip', pitch: 18, over: 0.2, top: 14.6 }
    },
    {
      of: { rect: [-12.6,0,4.6,11,0] },
      y: 12.6,
      h: 3,
      floors: 1,
      face: { style: 'arched', bay: 3, w: 1.1, h: 0.62, surround: 'arch' },
      cornice: 'classical',
      dentils: true,
      roof: { type: 'gable', pitch: 20, dir: 0, over: 0.3, gableColor: 'f6f2e8' }
    }
  ],
  parts: [
    { t: 'column', at: [-15.05,-6], y: 5, h: 7.4, r: 0.3, order: 'corinthian', color: 'f6f2e8' },
    { t: 'column', at: [-15.05,-4], y: 5, h: 7.4, r: 0.3, order: 'corinthian', color: 'f6f2e8' },
    { t: 'column', at: [-15.05,-2.2], y: 5, h: 7.4, r: 0.3, order: 'corinthian', color: 'f6f2e8' },
    { t: 'column', at: [-15.05,1], y: 5, h: 7.4, r: 0.3, order: 'corinthian', color: 'f6f2e8' },
    { t: 'column', at: [-15.05,2.8], y: 5, h: 7.4, r: 0.3, order: 'corinthian', color: 'f6f2e8' },
    { t: 'column', at: [-15.05,4.800000000000001], y: 5, h: 7.4, r: 0.3, order: 'corinthian', color: 'f6f2e8' },
    { t: 'balcony', mass: 0, edge: 22, w: 8, depth: 1.2, y: 5 },
    { t: 'bands', mass: 0, ys: [1.9,2.7,3.5,4.3], h: 0.12, d: 0.07, color: 'd8cdae', edges: [22,1,7,13] },
    { t: 'balustrade', mass: 0, edges: 'all', kind: 'stone', y: 12.6, d: -0.1 },
    {
      t: 'turned',
      near: 1,
      at: [-14.6,-9.6],
      n: 8,
      slot: 'trim',
      layers: [[13.6,0.2],[14.1,0.45],[14.7,0.25],[15.1,0.35],[15.5,0.08]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-14.6,10.8],
      n: 8,
      slot: 'trim',
      layers: [[13.6,0.2],[14.1,0.45],[14.7,0.25],[15.1,0.35],[15.5,0.08]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-6.8,12],
      n: 8,
      slot: 'trim',
      layers: [[13.6,0.2],[14.1,0.45],[14.7,0.25],[15.1,0.35],[15.5,0.08]]
    },
    {
      t: 'turned',
      near: 1,
      at: [9.6,11.6],
      n: 8,
      slot: 'trim',
      layers: [[13.6,0.2],[14.1,0.45],[14.7,0.25],[15.1,0.35],[15.5,0.08]]
    },
    {
      t: 'turned',
      near: 1,
      at: [14,1.4],
      n: 8,
      slot: 'trim',
      layers: [[13.6,0.2],[14.1,0.45],[14.7,0.25],[15.1,0.35],[15.5,0.08]]
    },
    {
      t: 'turned',
      near: 1,
      at: [13.9,-9.8],
      n: 8,
      slot: 'trim',
      layers: [[13.6,0.2],[14.1,0.45],[14.7,0.25],[15.1,0.35],[15.5,0.08]]
    },
    { t: 'dome', at: [10.6,8.6], y: 13.6, r: 1.9, drum: 1.4, rise: 1.8, n: 8, wins: 4, dome: '7a8486', finial: 'spire' },
    { t: 'door', mass: 0, edge: 4, w: 1.8, h: 3.4, head: 'round', surround: 'arch' }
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
