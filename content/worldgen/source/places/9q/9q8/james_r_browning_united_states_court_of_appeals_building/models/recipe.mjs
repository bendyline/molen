// James R. Browning United States Court of Appeals Building: San Francisco’s Beaux-Arts federal courthouse of pale gray granite round a court: a rusticated ground storey of great arches, tall pedimented windows above, projecting pavilions, a heavy cornice and balustrade, and a pedimented entrance on Seventh Street.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'james_r_browning_united_states_court_of_appeals_building',
  title: 'James R. Browning United States Court of Appeals Building',
  anchor: [-122.4110212,37.7799731],
  heading: -0.773373,
  description: 'San Francisco’s Beaux-Arts federal courthouse of pale gray granite round a court: a rusticated ground storey of great arches, tall pedimented windows above, projecting pavilions, a heavy cornice and balustrade, and a pedimented entrance on Seventh Street.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[47.35,38.53],[47.44,31.19],[50.94,31.07],[51.12,16.72],[47.12,16.67],[47.07,-7.37],[50.91,-7.48],[50.91,-21.33],[46.91,-21.38],[46.98,-27.72],[41.65,-27.79],[41.7,-45.97],[-40.08,-45.63],[-40.1,-30.11],[-48.95,-30.04],[-49.03,-23.04],[-52.37,-23.08],[-52.38,-7.89],[-49.21,-8.02],[-49.16,15.01],[-52.32,14.8],[-52.33,29.33],[-49.16,29.19],[-48.94,38.54]],
      holes: [
        [[-31.04,21.4],[25.35,22.42],[25.38,-22.14],[22.72,-22.18],[22.92,-25.68],[-27.3,-26.44],[-27.34,-23.11],[-30.5,-23.31]]
      ]
    }
  ],
  parts: []
};

const design = {
  front: 23,
  ground: false,
  tone: { wall: 'c6c2b8', trim: 'd8d4ca', roof: '6e6c68', base: 'aaa69c', glass: '37414a', door: '3a332b' },
  mat: { wall: 'stone_granite', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 21.5,
      floors: [6.6,4.3,6,4.6],
      face: {
        bay: 4.4,
        w: 1.7,
        h: 0.6,
        surround: 'flat',
        rows: {
          "0": { head: 'round', w: 2.7, h: 0.72, surround: 'arch', sillAt: 0.14 },
          "1": { h: 0.5 },
          "2": { h: 0.66, surround: 'pediment' },
          "3": { h: 0.5 }
        }
      },
      base: { h: 1.6, out: 0.25, color: 'aaa69c' },
      courses: [1,3],
      cornice: 'classical',
      corniceScale: 1.3,
      dentils: true,
      courtFace: { style: 'georgian', bay: 4.4, w: 1.5, h: 0.6 },
      roof: { type: 'flat', parapet: 1.5 }
    },
    {
      of: { rect: [47.65,23.9,7.299999999999997,14.400000000000002,0] },
      y: 0.02,
      h: 22.3,
      floors: [6.8,4.4,6.2,4.7],
      face: {
        bay: 3.6,
        w: 1.7,
        h: 0.6,
        surround: 'flat',
        rows: {
          "0": { head: 'round', w: 2.7, h: 0.72, surround: 'arch', sillAt: 0.14 },
          "1": { h: 0.5 },
          "2": { h: 0.66, surround: 'pediment' },
          "3": { h: 0.5 }
        }
      },
      base: { h: 1.6, out: 0.25, color: 'aaa69c' },
      courses: [1,3],
      cornice: 'classical',
      corniceScale: 1.3,
      dentils: true,
      roof: { type: 'flat', parapet: 1.8 }
    },
    {
      of: { rect: [47.65,-14.350000000000001,7.299999999999997,13.9,0] },
      y: 0.02,
      h: 22.3,
      floors: [6.8,4.4,6.2,4.7],
      face: {
        bay: 3.6,
        w: 1.7,
        h: 0.6,
        surround: 'flat',
        rows: {
          "0": { head: 'round', w: 2.7, h: 0.72, surround: 'arch', sillAt: 0.14 },
          "1": { h: 0.5 },
          "2": { h: 0.66, surround: 'pediment' },
          "3": { h: 0.5 }
        }
      },
      base: { h: 1.6, out: 0.25, color: 'aaa69c' },
      courses: [1,3],
      cornice: 'classical',
      corniceScale: 1.3,
      dentils: true,
      roof: { type: 'flat', parapet: 1.8 }
    },
    {
      of: { rect: [-48.75,22.05,7.5,14.5,0] },
      y: 0.02,
      h: 22.3,
      floors: [6.8,4.4,6.2,4.7],
      face: {
        bay: 3.6,
        w: 1.7,
        h: 0.6,
        surround: 'flat',
        rows: {
          "0": { head: 'round', w: 2.7, h: 0.72, surround: 'arch', sillAt: 0.14 },
          "1": { h: 0.5 },
          "2": { h: 0.66, surround: 'pediment' },
          "3": { h: 0.5 }
        }
      },
      base: { h: 1.6, out: 0.25, color: 'aaa69c' },
      courses: [1,3],
      cornice: 'classical',
      corniceScale: 1.3,
      dentils: true,
      roof: { type: 'flat', parapet: 1.8 }
    },
    {
      of: { rect: [-48.75,-15.5,7.5,15.200000000000001,0] },
      y: 0.02,
      h: 22.3,
      floors: [6.8,4.4,6.2,4.7],
      face: {
        bay: 3.6,
        w: 1.7,
        h: 0.6,
        surround: 'flat',
        rows: {
          "0": { head: 'round', w: 2.7, h: 0.72, surround: 'arch', sillAt: 0.14 },
          "1": { h: 0.5 },
          "2": { h: 0.66, surround: 'pediment' },
          "3": { h: 0.5 }
        }
      },
      base: { h: 1.6, out: 0.25, color: 'aaa69c' },
      courses: [1,3],
      cornice: 'classical',
      corniceScale: 1.3,
      dentils: true,
      roof: { type: 'flat', parapet: 1.8 }
    },
    {
      of: { rect: [-41.95,35.75,13.899999999999999,7.5,0] },
      y: 0.02,
      h: 22.3,
      floors: [6.8,4.4,6.2,4.7],
      face: {
        bay: 3.6,
        w: 1.7,
        h: 0.6,
        surround: 'flat',
        rows: {
          "0": { head: 'round', w: 2.7, h: 0.72, surround: 'arch', sillAt: 0.14 },
          "1": { h: 0.5 },
          "2": { h: 0.66, surround: 'pediment' },
          "3": { h: 0.5 }
        }
      },
      base: { h: 1.6, out: 0.25, color: 'aaa69c' },
      courses: [1,3],
      cornice: 'classical',
      corniceScale: 1.3,
      dentils: true,
      roof: { type: 'flat', parapet: 1.8 }
    },
    {
      of: { rect: [40.45,35.75,13.899999999999999,7.5,0] },
      y: 0.02,
      h: 22.3,
      floors: [6.8,4.4,6.2,4.7],
      face: {
        bay: 3.6,
        w: 1.7,
        h: 0.6,
        surround: 'flat',
        rows: {
          "0": { head: 'round', w: 2.7, h: 0.72, surround: 'arch', sillAt: 0.14 },
          "1": { h: 0.5 },
          "2": { h: 0.66, surround: 'pediment' },
          "3": { h: 0.5 }
        }
      },
      base: { h: 1.6, out: 0.25, color: 'aaa69c' },
      courses: [1,3],
      cornice: 'classical',
      corniceScale: 1.3,
      dentils: true,
      roof: { type: 'flat', parapet: 1.8 }
    },
    {
      of: { rect: [-0.5,35.9,19,7.799999999999997,0] },
      y: 0.02,
      h: 22.3,
      floors: [6.8,4.4,6.2,4.7],
      face: {
        bay: 3.6,
        w: 1.7,
        h: 0.6,
        surround: 'flat',
        rows: {
          "0": { head: 'round', w: 2.7, h: 0.72, surround: 'arch', sillAt: 0.14 },
          "1": { h: 0.5 },
          "2": { h: 0.66, surround: 'pediment' },
          "3": { h: 0.5 }
        }
      },
      base: { h: 1.6, out: 0.25, color: 'aaa69c' },
      courses: [1,3],
      cornice: 'classical',
      corniceScale: 1.3,
      dentils: true,
      roof: { type: 'flat', parapet: 1.8 }
    }
  ],
  parts: [
    { t: 'bands', mass: 0, ys: [2.6,3.7,4.8,5.7,7.7,8.8,9.9], h: 0.14, out: 0.12, color: 'b2aea4', near: 2 },
    { t: 'front', mass: 7, edge: 0, shape: 'triangle', h: 3.2, w: 17, thick: 0.6, out: 0.2 },
    { t: 'portal', mass: 7, edge: 0, w: 5.6, h: 8, d: 0.8, doorW: 3, doorH: 5.2, head: 'round', rise: 1.4 },
    { t: 'front', mass: 1, edge: 1, shape: 'triangle', h: 2.6, w: 12, thick: 0.6, out: 0.1, near: 1 },
    { t: 'front', mass: 2, edge: 1, shape: 'triangle', h: 2.6, w: 12, thick: 0.6, out: 0.1, near: 1 },
    { t: 'balustrade', mass: 0, edges: [23,11,4,18], kind: 'stone', y: 23, h: 1, d: -0.1 },
    { t: 'steps', at: [-0.5,39.8], w: 9, n: 4, h: 0.9, out: 1 },
    { t: 'flag', at: [-28,36], y: 23, h: 9 },
    { t: 'flag', at: [28,36], y: 23, h: 9 }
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
