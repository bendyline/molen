// Palitana Temples: Jain temples on Shatrunjaya hill: the walled court of the main temple of Adinath on the southern summit, temples along the street to the gate, and the walled court of the tall Chaumukh temple on the northern summit. Each temple has a curved stone spire, a domed hall and a porch, and rows of small shrines line the walls.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'palitana_temples',
  title: 'Palitana Temples',
  anchor: [71.79392,21.48148],
  heading: 0,
  description: 'Jain temples on Shatrunjaya hill: the walled court of the main temple of Adinath on the southern summit, temples along the street to the gate, and the walled court of the tall Chaumukh temple on the northern summit. Each temple has a curved stone spire, a domed hall and a porch, and rows of small shrines line the walls.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'd9d5cb', roof: 'd8d2c4', trim: 'd9c7a4', base: 'c9b08a', glass: '3b332b', gold: 'c9a24a' },
  mat: { wall: 'stone_limestone', roof: 'stone_limestone', trim: 'stone_limestone', base: 'stone_limestone' },
  masses: [
    {
      of: { rect: [-22.3,-7,23.22,14.04,0] },
      y: 1.5999999999999996,
      h: 6.16,
      near: 1,
      face: 'blank',
      base: false,
      cornice: 'simple',
      slot: 'base',
      color: 'c9b08a',
      roof: { type: 'flat', parapet: 0 }
    },
    {
      of: { rect: [-28.24,-7,10.8,11.34,0] },
      y: 7.7299999999999995,
      h: 7.290000000000001,
      near: 0,
      color: 'e0b880',
      face: 'blank',
      base: false,
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'flat', parapet: 0 }
    },
    {
      of: { rect: [-18.52,-7,9.18,11.88,0] },
      y: 7.7299999999999995,
      h: 5.13,
      near: 0,
      color: 'e0b880',
      floors: 2,
      face: {
        style: 'arched',
        bay: 3.105,
        w: 2.025,
        h: 0.7,
        sillAt: 0.12,
        lights: [1,1],
        glass: '3b332b',
        surround: 'none',
        sill: false
      },
      base: false,
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'hip', rise: 2.025, over: 0, color: 'e0b880' }
    },
    {
      of: { rect: [-12.04,-7,4.32,5.4,0] },
      y: 7.7299999999999995,
      h: 4.32,
      near: 1,
      color: 'e0b880',
      face: {
        style: 'arched',
        bay: 3.2399999999999998,
        w: 2.97,
        h: 0.84,
        sillAt: 0.02,
        lights: [1,1],
        glass: '3b332b',
        surround: 'none',
        sill: false,
        n: 1
      },
      base: false,
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'flat', parapet: 0 }
    },
    {
      of: { rect: [-28.24,-7,10.92,11.46,0] },
      y: 7.7299999999999995,
      h: 7.236000000000001,
      near: 2,
      color: 'e0b880',
      face: 'blank',
      base: false,
      cornice: 'none',
      pilasters: { bay: 1.8900000000000001, w: 0.8099999999999999, d: 0.1, caps: false },
      roof: { type: 'none' }
    },
    {
      of: { rect: [2.65,-2,11.61,7.02,180] },
      y: -2.4,
      h: 5.08,
      near: 1,
      face: 'blank',
      base: false,
      cornice: 'simple',
      slot: 'base',
      color: 'c9b08a',
      roof: { type: 'flat', parapet: 0 }
    },
    {
      of: { rect: [5.62,-2,5.4,5.67,180] },
      y: 2.6500000000000004,
      h: 3.6450000000000005,
      near: 0,
      color: 'dcb27a',
      face: 'blank',
      base: false,
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'flat', parapet: 0 }
    },
    {
      of: { rect: [0.76,-2,4.59,5.94,180] },
      y: 2.6500000000000004,
      h: 2.565,
      near: 0,
      color: 'dcb27a',
      floors: 1,
      face: {
        style: 'arched',
        bay: 1.5525,
        w: 1.0125,
        h: 0.7,
        sillAt: 0.12,
        lights: [1,1],
        glass: '3b332b',
        surround: 'none',
        sill: false
      },
      base: false,
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'hip', rise: 1.0125, over: 0, color: 'dcb27a' }
    },
    {
      of: { rect: [-2.48,-2,2.16,2.7,180] },
      y: 2.6500000000000004,
      h: 2.16,
      near: 2,
      color: 'dcb27a',
      face: {
        style: 'arched',
        bay: 1.6199999999999999,
        w: 1.485,
        h: 0.84,
        sillAt: 0.02,
        lights: [1,1],
        glass: '3b332b',
        surround: 'none',
        sill: false,
        n: 1
      },
      base: false,
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'flat', parapet: 0 }
    },
    {
      of: { rect: [5.62,-2,5.52,5.79,180] },
      y: 2.6500000000000004,
      h: 3.6180000000000003,
      near: 2,
      color: 'dcb27a',
      face: 'blank',
      base: false,
      cornice: 'none',
      pilasters: { bay: 0.9450000000000001, w: 0.40499999999999997, d: 0.1, caps: false },
      roof: { type: 'none' }
    },
    {
      of: { rect: [12.55,-20.5,12.47,7.54,180] },
      y: -1,
      h: 5.16,
      near: 1,
      face: 'blank',
      base: false,
      cornice: 'simple',
      slot: 'base',
      color: 'c9b08a',
      roof: { type: 'flat', parapet: 0 }
    },
    {
      of: { rect: [15.74,-20.5,5.8,6.09,180] },
      y: 4.13,
      h: 3.915,
      near: 0,
      color: 'e0b880',
      face: 'blank',
      base: false,
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'flat', parapet: 0 }
    },
    {
      of: { rect: [10.52,-20.5,4.93,6.38,180] },
      y: 4.13,
      h: 2.755,
      near: 0,
      color: 'e0b880',
      floors: 1,
      face: {
        style: 'arched',
        bay: 1.6675,
        w: 1.0875,
        h: 0.7,
        sillAt: 0.12,
        lights: [1,1],
        glass: '3b332b',
        surround: 'none',
        sill: false
      },
      base: false,
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'hip', rise: 1.0875, over: 0, color: 'e0b880' }
    },
    {
      of: { rect: [7.04,-20.5,2.32,2.9,180] },
      y: 4.13,
      h: 2.32,
      near: 2,
      color: 'e0b880',
      face: {
        style: 'arched',
        bay: 1.74,
        w: 1.595,
        h: 0.84,
        sillAt: 0.02,
        lights: [1,1],
        glass: '3b332b',
        surround: 'none',
        sill: false,
        n: 1
      },
      base: false,
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'flat', parapet: 0 }
    },
    {
      of: { rect: [15.74,-20.5,5.92,6.21,180] },
      y: 4.13,
      h: 3.886,
      near: 2,
      color: 'e0b880',
      face: 'blank',
      base: false,
      cornice: 'none',
      pilasters: { bay: 1.0150000000000001, w: 0.435, d: 0.1, caps: false },
      roof: { type: 'none' }
    },
    {
      of: { rect: [-12,10.35,9.89,5.98,-90] },
      y: -4.6,
      h: 4.92,
      near: 1,
      face: 'blank',
      base: false,
      cornice: 'simple',
      slot: 'base',
      color: 'c9b08a',
      roof: { type: 'flat', parapet: 0 }
    },
    {
      of: { rect: [-12,12.88,4.6,4.83,-90] },
      y: 0.29000000000000004,
      h: 3.1050000000000004,
      near: 0,
      color: 'dcb27a',
      face: 'blank',
      base: false,
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'flat', parapet: 0 }
    },
    {
      of: { rect: [-12,8.74,3.91,5.06,-90] },
      y: 0.29000000000000004,
      h: 2.185,
      near: 0,
      color: 'dcb27a',
      floors: 1,
      face: {
        style: 'arched',
        bay: 1.3225,
        w: 0.8624999999999999,
        h: 0.7,
        sillAt: 0.12,
        lights: [1,1],
        glass: '3b332b',
        surround: 'none',
        sill: false
      },
      base: false,
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'hip', rise: 0.8624999999999999, over: 0, color: 'dcb27a' }
    },
    {
      of: { rect: [-12,5.98,1.84,2.3,-90] },
      y: 0.29000000000000004,
      h: 1.84,
      near: 2,
      color: 'dcb27a',
      face: {
        style: 'arched',
        bay: 1.38,
        w: 1.265,
        h: 0.84,
        sillAt: 0.02,
        lights: [1,1],
        glass: '3b332b',
        surround: 'none',
        sill: false,
        n: 1
      },
      base: false,
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'flat', parapet: 0 }
    },
    {
      of: { rect: [-12,12.88,4.72,4.95,-90] },
      y: 0.29000000000000004,
      h: 3.0820000000000003,
      near: 2,
      color: 'dcb27a',
      face: 'blank',
      base: false,
      cornice: 'none',
      pilasters: { bay: 0.805, w: 0.345, d: 0.1, caps: false },
      roof: { type: 'none' }
    },
    {
      of: { rect: [-33,12.25,10.75,6.5,-90] },
      y: -1.4,
      h: 5,
      near: 1,
      face: 'blank',
      base: false,
      cornice: 'simple',
      slot: 'base',
      color: 'c9b08a',
      roof: { type: 'flat', parapet: 0 }
    },
    {
      of: { rect: [-33,15,5,5.25,-90] },
      y: 3.5700000000000003,
      h: 3.375,
      near: 1,
      color: 'c8b18f',
      face: 'blank',
      base: false,
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'flat', parapet: 0 }
    },
    {
      of: { rect: [-33,10.5,4.25,5.5,-90] },
      y: 3.5700000000000003,
      h: 2.375,
      near: 1,
      color: 'c8b18f',
      floors: 1,
      face: {
        style: 'arched',
        bay: 1.4375,
        w: 0.9375,
        h: 0.7,
        sillAt: 0.12,
        lights: [1,1],
        glass: '3b332b',
        surround: 'none',
        sill: false
      },
      base: false,
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'hip', rise: 0.9375, over: 0, color: 'c8b18f' }
    },
    {
      of: { rect: [-33,7.5,2,2.5,-90] },
      y: 3.5700000000000003,
      h: 2,
      near: 2,
      color: 'c8b18f',
      face: {
        style: 'arched',
        bay: 1.5,
        w: 1.375,
        h: 0.84,
        sillAt: 0.02,
        lights: [1,1],
        glass: '3b332b',
        surround: 'none',
        sill: false,
        n: 1
      },
      base: false,
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'flat', parapet: 0 }
    },
    {
      of: { rect: [-33,15,5.12,5.37,-90] },
      y: 3.5700000000000003,
      h: 3.35,
      near: 2,
      color: 'c8b18f',
      face: 'blank',
      base: false,
      cornice: 'none',
      pilasters: { bay: 0.8750000000000001, w: 0.375, d: 0.1, caps: false },
      roof: { type: 'none' }
    },
    {
      of: { rect: [-44.95,21.5,9.03,5.46,0] },
      y: -2,
      h: 4.84,
      near: 1,
      face: 'blank',
      base: false,
      cornice: 'simple',
      slot: 'base',
      color: 'c9b08a',
      roof: { type: 'flat', parapet: 0 }
    },
    {
      of: { rect: [-47.26,21.5,4.2,4.41,0] },
      y: 2.81,
      h: 2.835,
      near: 1,
      color: 'ddd9cf',
      face: 'blank',
      base: false,
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'flat', parapet: 0 }
    },
    {
      of: { rect: [-43.48,21.5,3.57,4.62,0] },
      y: 2.81,
      h: 1.995,
      near: 1,
      color: 'ddd9cf',
      floors: 1,
      face: {
        style: 'arched',
        bay: 1.2075,
        w: 0.7875,
        h: 0.7,
        sillAt: 0.12,
        lights: [1,1],
        glass: '3b332b',
        surround: 'none',
        sill: false
      },
      base: false,
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'hip', rise: 0.7875, over: 0, color: 'ddd9cf' }
    },
    {
      of: { rect: [-40.96,21.5,1.68,2.1,0] },
      y: 2.81,
      h: 1.68,
      near: 2,
      color: 'ddd9cf',
      face: {
        style: 'arched',
        bay: 1.26,
        w: 1.155,
        h: 0.84,
        sillAt: 0.02,
        lights: [1,1],
        glass: '3b332b',
        surround: 'none',
        sill: false,
        n: 1
      },
      base: false,
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'flat', parapet: 0 }
    },
    {
      of: { rect: [-47.26,21.5,4.32,4.53,0] },
      y: 2.81,
      h: 2.814,
      near: 2,
      color: 'ddd9cf',
      face: 'blank',
      base: false,
      cornice: 'none',
      pilasters: { bay: 0.7350000000000001, w: 0.315, d: 0.1, caps: false },
      roof: { type: 'none' }
    },
    {
      of: { rect: [-31,25.55,8.17,4.94,-90] },
      y: -5.4,
      h: 4.76,
      near: 1,
      face: 'blank',
      base: false,
      cornice: 'simple',
      slot: 'base',
      color: 'c9b08a',
      roof: { type: 'flat', parapet: 0 }
    },
    {
      of: { rect: [-31,27.64,3.8,3.99,-90] },
      y: -0.6699999999999999,
      h: 2.5650000000000004,
      near: 1,
      color: 'ddd9cf',
      face: 'blank',
      base: false,
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'flat', parapet: 0 }
    },
    {
      of: { rect: [-31,24.22,3.23,4.18,-90] },
      y: -0.6699999999999999,
      h: 1.805,
      near: 1,
      color: 'ddd9cf',
      floors: 1,
      face: {
        style: 'arched',
        bay: 1.0925,
        w: 0.7125,
        h: 0.7,
        sillAt: 0.12,
        lights: [1,1],
        glass: '3b332b',
        surround: 'none',
        sill: false
      },
      base: false,
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'hip', rise: 0.7125, over: 0, color: 'ddd9cf' }
    },
    {
      of: { rect: [-31,21.94,1.52,1.9,-90] },
      y: -0.6699999999999999,
      h: 1.52,
      near: 2,
      color: 'ddd9cf',
      face: {
        style: 'arched',
        bay: 1.14,
        w: 1.045,
        h: 0.84,
        sillAt: 0.02,
        lights: [1,1],
        glass: '3b332b',
        surround: 'none',
        sill: false,
        n: 1
      },
      base: false,
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'flat', parapet: 0 }
    },
    {
      of: { rect: [-31,27.64,3.92,4.11,-90] },
      y: -0.6699999999999999,
      h: 2.5460000000000003,
      near: 2,
      color: 'ddd9cf',
      face: 'blank',
      base: false,
      cornice: 'none',
      pilasters: { bay: 0.665, w: 0.285, d: 0.1, caps: false },
      roof: { type: 'none' }
    },
    {
      of: { rect: [-15,-25.8,10.32,6.24,90] },
      y: 3,
      h: 4.96,
      near: 1,
      face: 'blank',
      base: false,
      cornice: 'simple',
      slot: 'base',
      color: 'c9b08a',
      roof: { type: 'flat', parapet: 0 }
    },
    {
      of: { rect: [-15,-28.44,4.8,5.04,90] },
      y: 7.93,
      h: 3.24,
      near: 0,
      color: 'dcb27a',
      face: 'blank',
      base: false,
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'flat', parapet: 0 }
    },
    {
      of: { rect: [-15,-24.12,4.08,5.28,90] },
      y: 7.93,
      h: 2.2800000000000002,
      near: 0,
      color: 'dcb27a',
      floors: 1,
      face: {
        style: 'arched',
        bay: 1.3800000000000001,
        w: 0.8999999999999999,
        h: 0.7,
        sillAt: 0.12,
        lights: [1,1],
        glass: '3b332b',
        surround: 'none',
        sill: false
      },
      base: false,
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'hip', rise: 0.8999999999999999, over: 0, color: 'dcb27a' }
    },
    {
      of: { rect: [-15,-21.24,1.92,2.4,90] },
      y: 7.93,
      h: 1.92,
      near: 2,
      color: 'dcb27a',
      face: {
        style: 'arched',
        bay: 1.44,
        w: 1.32,
        h: 0.84,
        sillAt: 0.02,
        lights: [1,1],
        glass: '3b332b',
        surround: 'none',
        sill: false,
        n: 1
      },
      base: false,
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'flat', parapet: 0 }
    },
    {
      of: { rect: [-15,-28.44,4.92,5.16,90] },
      y: 7.93,
      h: 3.216,
      near: 2,
      color: 'dcb27a',
      face: 'blank',
      base: false,
      cornice: 'none',
      pilasters: { bay: 0.8400000000000001, w: 0.36, d: 0.1, caps: false },
      roof: { type: 'none' }
    },
    {
      of: { rect: [-31,-27.95,9.03,5.46,90] },
      y: 3.4000000000000004,
      h: 4.84,
      near: 1,
      face: 'blank',
      base: false,
      cornice: 'simple',
      slot: 'base',
      color: 'c9b08a',
      roof: { type: 'flat', parapet: 0 }
    },
    {
      of: { rect: [-31,-30.26,4.2,4.41,90] },
      y: 8.21,
      h: 2.835,
      near: 1,
      color: 'dcb27a',
      face: 'blank',
      base: false,
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'flat', parapet: 0 }
    },
    {
      of: { rect: [-31,-26.48,3.57,4.62,90] },
      y: 8.21,
      h: 1.995,
      near: 1,
      color: 'dcb27a',
      floors: 1,
      face: {
        style: 'arched',
        bay: 1.2075,
        w: 0.7875,
        h: 0.7,
        sillAt: 0.12,
        lights: [1,1],
        glass: '3b332b',
        surround: 'none',
        sill: false
      },
      base: false,
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'hip', rise: 0.7875, over: 0, color: 'dcb27a' }
    },
    {
      of: { rect: [-31,-23.96,1.68,2.1,90] },
      y: 8.21,
      h: 1.68,
      near: 2,
      color: 'dcb27a',
      face: {
        style: 'arched',
        bay: 1.26,
        w: 1.155,
        h: 0.84,
        sillAt: 0.02,
        lights: [1,1],
        glass: '3b332b',
        surround: 'none',
        sill: false,
        n: 1
      },
      base: false,
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'flat', parapet: 0 }
    },
    {
      of: { rect: [-31,-30.26,4.32,4.53,90] },
      y: 8.21,
      h: 2.814,
      near: 2,
      color: 'dcb27a',
      face: 'blank',
      base: false,
      cornice: 'none',
      pilasters: { bay: 0.7350000000000001, w: 0.315, d: 0.1, caps: false },
      roof: { type: 'none' }
    },
    {
      of: { rect: [-45.05,-13,8.17,4.94,0] },
      y: 2,
      h: 4.76,
      near: 1,
      face: 'blank',
      base: false,
      cornice: 'simple',
      slot: 'base',
      color: 'c9b08a',
      roof: { type: 'flat', parapet: 0 }
    },
    {
      of: { rect: [-47.14,-13,3.8,3.99,0] },
      y: 6.7299999999999995,
      h: 2.5650000000000004,
      near: 1,
      color: 'c8b18f',
      face: 'blank',
      base: false,
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'flat', parapet: 0 }
    },
    {
      of: { rect: [-43.72,-13,3.23,4.18,0] },
      y: 6.7299999999999995,
      h: 1.805,
      near: 1,
      color: 'c8b18f',
      floors: 1,
      face: {
        style: 'arched',
        bay: 1.0925,
        w: 0.7125,
        h: 0.7,
        sillAt: 0.12,
        lights: [1,1],
        glass: '3b332b',
        surround: 'none',
        sill: false
      },
      base: false,
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'hip', rise: 0.7125, over: 0, color: 'c8b18f' }
    },
    {
      of: { rect: [-41.44,-13,1.52,1.9,0] },
      y: 6.7299999999999995,
      h: 1.52,
      near: 2,
      color: 'c8b18f',
      face: {
        style: 'arched',
        bay: 1.14,
        w: 1.045,
        h: 0.84,
        sillAt: 0.02,
        lights: [1,1],
        glass: '3b332b',
        surround: 'none',
        sill: false,
        n: 1
      },
      base: false,
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'flat', parapet: 0 }
    },
    {
      of: { rect: [-47.14,-13,3.92,4.11,0] },
      y: 6.7299999999999995,
      h: 2.5460000000000003,
      near: 2,
      color: 'c8b18f',
      face: 'blank',
      base: false,
      cornice: 'none',
      pilasters: { bay: 0.665, w: 0.285, d: 0.1, caps: false },
      roof: { type: 'none' }
    },
    {
      of: { rect: [4,-34.4,9.46,5.72,90] },
      y: 1.7999999999999998,
      h: 4.88,
      near: 1,
      face: 'blank',
      base: false,
      cornice: 'simple',
      slot: 'base',
      color: 'c9b08a',
      roof: { type: 'flat', parapet: 0 }
    },
    {
      of: { rect: [4,-36.82,4.4,4.62,90] },
      y: 6.6499999999999995,
      h: 2.97,
      near: 0,
      color: 'c8b18f',
      face: 'blank',
      base: false,
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'flat', parapet: 0 }
    },
    {
      of: { rect: [4,-32.86,3.74,4.84,90] },
      y: 6.6499999999999995,
      h: 2.09,
      near: 0,
      color: 'c8b18f',
      floors: 1,
      face: {
        style: 'arched',
        bay: 1.2650000000000001,
        w: 0.825,
        h: 0.7,
        sillAt: 0.12,
        lights: [1,1],
        glass: '3b332b',
        surround: 'none',
        sill: false
      },
      base: false,
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'hip', rise: 0.825, over: 0, color: 'c8b18f' }
    },
    {
      of: { rect: [4,-30.22,1.76,2.2,90] },
      y: 6.6499999999999995,
      h: 1.76,
      near: 2,
      color: 'c8b18f',
      face: {
        style: 'arched',
        bay: 1.3199999999999998,
        w: 1.21,
        h: 0.84,
        sillAt: 0.02,
        lights: [1,1],
        glass: '3b332b',
        surround: 'none',
        sill: false,
        n: 1
      },
      base: false,
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'flat', parapet: 0 }
    },
    {
      of: { rect: [4,-36.82,4.52,4.74,90] },
      y: 6.6499999999999995,
      h: 2.9480000000000004,
      near: 2,
      color: 'c8b18f',
      face: 'blank',
      base: false,
      cornice: 'none',
      pilasters: { bay: 0.77, w: 0.32999999999999996, d: 0.1, caps: false },
      roof: { type: 'none' }
    },
    {
      of: { rect: [79,-63,8.6,5.2,-90] },
      y: -4.4,
      h: 4.8,
      near: 1,
      face: 'blank',
      base: false,
      cornice: 'simple',
      slot: 'base',
      color: 'c9b08a',
      roof: { type: 'flat', parapet: 0 }
    },
    {
      of: { rect: [79,-60.8,4,4.2,-90] },
      y: 0.37,
      h: 2.7,
      near: 1,
      color: 'ddd9cf',
      face: 'blank',
      base: false,
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'flat', parapet: 0 }
    },
    {
      of: { rect: [79,-64.4,3.4,4.4,-90] },
      y: 0.37,
      h: 1.9,
      near: 1,
      color: 'ddd9cf',
      floors: 1,
      face: {
        style: 'arched',
        bay: 1.1500000000000001,
        w: 0.75,
        h: 0.7,
        sillAt: 0.12,
        lights: [1,1],
        glass: '3b332b',
        surround: 'none',
        sill: false
      },
      base: false,
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'hip', rise: 0.75, over: 0, color: 'ddd9cf' }
    },
    {
      of: { rect: [79,-66.8,1.6,2,-90] },
      y: 0.37,
      h: 1.6,
      near: 2,
      color: 'ddd9cf',
      face: {
        style: 'arched',
        bay: 1.2,
        w: 1.1,
        h: 0.84,
        sillAt: 0.02,
        lights: [1,1],
        glass: '3b332b',
        surround: 'none',
        sill: false,
        n: 1
      },
      base: false,
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'flat', parapet: 0 }
    },
    {
      of: { rect: [79,-60.8,4.12,4.32,-90] },
      y: 0.37,
      h: 2.68,
      near: 2,
      color: 'ddd9cf',
      face: 'blank',
      base: false,
      cornice: 'none',
      pilasters: { bay: 0.7000000000000001, w: 0.3, d: 0.1, caps: false },
      roof: { type: 'none' }
    },
    {
      of: { rect: [90,-66.25,10.75,6.5,-90] },
      y: -7.2,
      h: 5,
      near: 1,
      face: 'blank',
      base: false,
      cornice: 'simple',
      slot: 'base',
      color: 'c9b08a',
      roof: { type: 'flat', parapet: 0 }
    },
    {
      of: { rect: [90,-63.5,5,5.25,-90] },
      y: -2.23,
      h: 3.375,
      near: 0,
      color: 'ddd9cf',
      face: 'blank',
      base: false,
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'flat', parapet: 0 }
    },
    {
      of: { rect: [90,-68,4.25,5.5,-90] },
      y: -2.23,
      h: 2.375,
      near: 0,
      color: 'ddd9cf',
      floors: 1,
      face: {
        style: 'arched',
        bay: 1.4375,
        w: 0.9375,
        h: 0.7,
        sillAt: 0.12,
        lights: [1,1],
        glass: '3b332b',
        surround: 'none',
        sill: false
      },
      base: false,
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'hip', rise: 0.9375, over: 0, color: 'ddd9cf' }
    },
    {
      of: { rect: [90,-71,2,2.5,-90] },
      y: -2.23,
      h: 2,
      near: 2,
      color: 'ddd9cf',
      face: {
        style: 'arched',
        bay: 1.5,
        w: 1.375,
        h: 0.84,
        sillAt: 0.02,
        lights: [1,1],
        glass: '3b332b',
        surround: 'none',
        sill: false,
        n: 1
      },
      base: false,
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'flat', parapet: 0 }
    },
    {
      of: { rect: [90,-63.5,5.12,5.37,-90] },
      y: -2.23,
      h: 3.35,
      near: 2,
      color: 'ddd9cf',
      face: 'blank',
      base: false,
      cornice: 'none',
      pilasters: { bay: 0.8750000000000001, w: 0.375, d: 0.1, caps: false },
      roof: { type: 'none' }
    },
    {
      of: { rect: [103,-70.05,9.03,5.46,-90] },
      y: -10.4,
      h: 4.84,
      near: 1,
      face: 'blank',
      base: false,
      cornice: 'simple',
      slot: 'base',
      color: 'c9b08a',
      roof: { type: 'flat', parapet: 0 }
    },
    {
      of: { rect: [103,-67.74,4.2,4.41,-90] },
      y: -5.590000000000001,
      h: 2.835,
      near: 1,
      color: 'ddd9cf',
      face: 'blank',
      base: false,
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'flat', parapet: 0 }
    },
    {
      of: { rect: [103,-71.52,3.57,4.62,-90] },
      y: -5.590000000000001,
      h: 1.995,
      near: 1,
      color: 'ddd9cf',
      floors: 1,
      face: {
        style: 'arched',
        bay: 1.2075,
        w: 0.7875,
        h: 0.7,
        sillAt: 0.12,
        lights: [1,1],
        glass: '3b332b',
        surround: 'none',
        sill: false
      },
      base: false,
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'hip', rise: 0.7875, over: 0, color: 'ddd9cf' }
    },
    {
      of: { rect: [103,-74.04,1.68,2.1,-90] },
      y: -5.590000000000001,
      h: 1.68,
      near: 2,
      color: 'ddd9cf',
      face: {
        style: 'arched',
        bay: 1.26,
        w: 1.155,
        h: 0.84,
        sillAt: 0.02,
        lights: [1,1],
        glass: '3b332b',
        surround: 'none',
        sill: false,
        n: 1
      },
      base: false,
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'flat', parapet: 0 }
    },
    {
      of: { rect: [103,-67.74,4.32,4.53,-90] },
      y: -5.590000000000001,
      h: 2.814,
      near: 2,
      color: 'ddd9cf',
      face: 'blank',
      base: false,
      cornice: 'none',
      pilasters: { bay: 0.7350000000000001, w: 0.315, d: 0.1, caps: false },
      roof: { type: 'none' }
    },
    {
      of: { rect: [125,-69.6,9.46,5.72,-90] },
      y: -16.8,
      h: 4.88,
      near: 1,
      face: 'blank',
      base: false,
      cornice: 'simple',
      slot: 'base',
      color: 'c9b08a',
      roof: { type: 'flat', parapet: 0 }
    },
    {
      of: { rect: [125,-67.18,4.4,4.62,-90] },
      y: -11.95,
      h: 2.97,
      near: 1,
      color: 'ddd9cf',
      face: 'blank',
      base: false,
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'flat', parapet: 0 }
    },
    {
      of: { rect: [125,-71.14,3.74,4.84,-90] },
      y: -11.95,
      h: 2.09,
      near: 1,
      color: 'ddd9cf',
      floors: 1,
      face: {
        style: 'arched',
        bay: 1.2650000000000001,
        w: 0.825,
        h: 0.7,
        sillAt: 0.12,
        lights: [1,1],
        glass: '3b332b',
        surround: 'none',
        sill: false
      },
      base: false,
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'hip', rise: 0.825, over: 0, color: 'ddd9cf' }
    },
    {
      of: { rect: [125,-73.78,1.76,2.2,-90] },
      y: -11.95,
      h: 1.76,
      near: 2,
      color: 'ddd9cf',
      face: {
        style: 'arched',
        bay: 1.3199999999999998,
        w: 1.21,
        h: 0.84,
        sillAt: 0.02,
        lights: [1,1],
        glass: '3b332b',
        surround: 'none',
        sill: false,
        n: 1
      },
      base: false,
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'flat', parapet: 0 }
    },
    {
      of: { rect: [125,-67.18,4.52,4.74,-90] },
      y: -11.95,
      h: 2.9480000000000004,
      near: 2,
      color: 'ddd9cf',
      face: 'blank',
      base: false,
      cornice: 'none',
      pilasters: { bay: 0.77, w: 0.32999999999999996, d: 0.1, caps: false },
      roof: { type: 'none' }
    },
    {
      of: { rect: [98,-96.65,11.61,7.02,90] },
      y: -9.2,
      h: 5.08,
      near: 1,
      face: 'blank',
      base: false,
      cornice: 'simple',
      slot: 'base',
      color: 'c9b08a',
      roof: { type: 'flat', parapet: 0 }
    },
    {
      of: { rect: [98,-99.62,5.4,5.67,90] },
      y: -4.15,
      h: 3.6450000000000005,
      near: 0,
      color: 'ddd9cf',
      face: 'blank',
      base: false,
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'flat', parapet: 0 }
    },
    {
      of: { rect: [98,-94.76,4.59,5.94,90] },
      y: -4.15,
      h: 2.565,
      near: 0,
      color: 'ddd9cf',
      floors: 1,
      face: {
        style: 'arched',
        bay: 1.5525,
        w: 1.0125,
        h: 0.7,
        sillAt: 0.12,
        lights: [1,1],
        glass: '3b332b',
        surround: 'none',
        sill: false
      },
      base: false,
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'hip', rise: 1.0125, over: 0, color: 'ddd9cf' }
    },
    {
      of: { rect: [98,-91.52,2.16,2.7,90] },
      y: -4.15,
      h: 2.16,
      near: 2,
      color: 'ddd9cf',
      face: {
        style: 'arched',
        bay: 1.6199999999999999,
        w: 1.485,
        h: 0.84,
        sillAt: 0.02,
        lights: [1,1],
        glass: '3b332b',
        surround: 'none',
        sill: false,
        n: 1
      },
      base: false,
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'flat', parapet: 0 }
    },
    {
      of: { rect: [98,-99.62,5.52,5.79,90] },
      y: -4.15,
      h: 3.6180000000000003,
      near: 2,
      color: 'ddd9cf',
      face: 'blank',
      base: false,
      cornice: 'none',
      pilasters: { bay: 0.9450000000000001, w: 0.40499999999999997, d: 0.1, caps: false },
      roof: { type: 'none' }
    },
    {
      of: { rect: [82,-90.95,9.03,5.46,90] },
      y: -6,
      h: 4.84,
      near: 1,
      face: 'blank',
      base: false,
      cornice: 'simple',
      slot: 'base',
      color: 'c9b08a',
      roof: { type: 'flat', parapet: 0 }
    },
    {
      of: { rect: [82,-93.26,4.2,4.41,90] },
      y: -1.1900000000000002,
      h: 2.835,
      near: 1,
      color: 'c8b18f',
      face: 'blank',
      base: false,
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'flat', parapet: 0 }
    },
    {
      of: { rect: [82,-89.48,3.57,4.62,90] },
      y: -1.1900000000000002,
      h: 1.995,
      near: 1,
      color: 'c8b18f',
      floors: 1,
      face: {
        style: 'arched',
        bay: 1.2075,
        w: 0.7875,
        h: 0.7,
        sillAt: 0.12,
        lights: [1,1],
        glass: '3b332b',
        surround: 'none',
        sill: false
      },
      base: false,
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'hip', rise: 0.7875, over: 0, color: 'c8b18f' }
    },
    {
      of: { rect: [82,-86.96,1.68,2.1,90] },
      y: -1.1900000000000002,
      h: 1.68,
      near: 2,
      color: 'c8b18f',
      face: {
        style: 'arched',
        bay: 1.26,
        w: 1.155,
        h: 0.84,
        sillAt: 0.02,
        lights: [1,1],
        glass: '3b332b',
        surround: 'none',
        sill: false,
        n: 1
      },
      base: false,
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'flat', parapet: 0 }
    },
    {
      of: { rect: [82,-93.26,4.32,4.53,90] },
      y: -1.1900000000000002,
      h: 2.814,
      near: 2,
      color: 'c8b18f',
      face: 'blank',
      base: false,
      cornice: 'none',
      pilasters: { bay: 0.7350000000000001, w: 0.315, d: 0.1, caps: false },
      roof: { type: 'none' }
    },
    {
      of: { rect: [113,-96.9,9.46,5.72,90] },
      y: -12,
      h: 4.88,
      near: 1,
      face: 'blank',
      base: false,
      cornice: 'simple',
      slot: 'base',
      color: 'c9b08a',
      roof: { type: 'flat', parapet: 0 }
    },
    {
      of: { rect: [113,-99.32,4.4,4.62,90] },
      y: -7.15,
      h: 2.97,
      near: 1,
      color: 'ddd9cf',
      face: 'blank',
      base: false,
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'flat', parapet: 0 }
    },
    {
      of: { rect: [113,-95.36,3.74,4.84,90] },
      y: -7.15,
      h: 2.09,
      near: 1,
      color: 'ddd9cf',
      floors: 1,
      face: {
        style: 'arched',
        bay: 1.2650000000000001,
        w: 0.825,
        h: 0.7,
        sillAt: 0.12,
        lights: [1,1],
        glass: '3b332b',
        surround: 'none',
        sill: false
      },
      base: false,
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'hip', rise: 0.825, over: 0, color: 'ddd9cf' }
    },
    {
      of: { rect: [113,-92.72,1.76,2.2,90] },
      y: -7.15,
      h: 1.76,
      near: 2,
      color: 'ddd9cf',
      face: {
        style: 'arched',
        bay: 1.3199999999999998,
        w: 1.21,
        h: 0.84,
        sillAt: 0.02,
        lights: [1,1],
        glass: '3b332b',
        surround: 'none',
        sill: false,
        n: 1
      },
      base: false,
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'flat', parapet: 0 }
    },
    {
      of: { rect: [113,-99.32,4.52,4.74,90] },
      y: -7.15,
      h: 2.9480000000000004,
      near: 2,
      color: 'ddd9cf',
      face: 'blank',
      base: false,
      cornice: 'none',
      pilasters: { bay: 0.77, w: 0.32999999999999996, d: 0.1, caps: false },
      roof: { type: 'none' }
    },
    {
      of: { rect: [52,-80.8,10.32,6.24,90] },
      y: 0.20000000000000018,
      h: 4.96,
      near: 1,
      face: 'blank',
      base: false,
      cornice: 'simple',
      slot: 'base',
      color: 'c9b08a',
      roof: { type: 'flat', parapet: 0 }
    },
    {
      of: { rect: [52,-83.44,4.8,5.04,90] },
      y: 5.13,
      h: 3.24,
      near: 0,
      color: 'ddd9cf',
      face: 'blank',
      base: false,
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'flat', parapet: 0 }
    },
    {
      of: { rect: [52,-79.12,4.08,5.28,90] },
      y: 5.13,
      h: 2.2800000000000002,
      near: 0,
      color: 'ddd9cf',
      floors: 1,
      face: {
        style: 'arched',
        bay: 1.3800000000000001,
        w: 0.8999999999999999,
        h: 0.7,
        sillAt: 0.12,
        lights: [1,1],
        glass: '3b332b',
        surround: 'none',
        sill: false
      },
      base: false,
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'hip', rise: 0.8999999999999999, over: 0, color: 'ddd9cf' }
    },
    {
      of: { rect: [52,-76.24,1.92,2.4,90] },
      y: 5.13,
      h: 1.92,
      near: 2,
      color: 'ddd9cf',
      face: {
        style: 'arched',
        bay: 1.44,
        w: 1.32,
        h: 0.84,
        sillAt: 0.02,
        lights: [1,1],
        glass: '3b332b',
        surround: 'none',
        sill: false,
        n: 1
      },
      base: false,
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'flat', parapet: 0 }
    },
    {
      of: { rect: [52,-83.44,4.92,5.16,90] },
      y: 5.13,
      h: 3.216,
      near: 2,
      color: 'ddd9cf',
      face: 'blank',
      base: false,
      cornice: 'none',
      pilasters: { bay: 0.8400000000000001, w: 0.36, d: 0.1, caps: false },
      roof: { type: 'none' }
    },
    {
      of: { rect: [144.1,-300,26.66,16.12,0] },
      y: 8.6,
      h: 6.48,
      near: 1,
      face: 'blank',
      base: false,
      cornice: 'simple',
      slot: 'base',
      color: 'c9b08a',
      roof: { type: 'flat', parapet: 0 }
    },
    {
      of: { rect: [137.28,-300,12.4,13.02,0] },
      y: 15.05,
      h: 8.370000000000001,
      near: 0,
      color: 'e0bd8c',
      face: 'blank',
      base: false,
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'flat', parapet: 0 }
    },
    {
      of: { rect: [148.44,-300,10.54,13.64,0] },
      y: 15.05,
      h: 5.89,
      near: 0,
      color: 'e0bd8c',
      floors: 2,
      face: {
        style: 'arched',
        bay: 3.565,
        w: 2.3249999999999997,
        h: 0.7,
        sillAt: 0.12,
        lights: [1,1],
        glass: '3b332b',
        surround: 'none',
        sill: false
      },
      base: false,
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'hip', rise: 2.3249999999999997, over: 0, color: 'e0bd8c' }
    },
    {
      of: { rect: [155.88,-300,4.96,6.2,0] },
      y: 15.05,
      h: 4.96,
      near: 1,
      color: 'e0bd8c',
      face: {
        style: 'arched',
        bay: 3.7199999999999998,
        w: 3.41,
        h: 0.84,
        sillAt: 0.02,
        lights: [1,1],
        glass: '3b332b',
        surround: 'none',
        sill: false,
        n: 1
      },
      base: false,
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'flat', parapet: 0 }
    },
    {
      of: { rect: [137.28,-300,12.52,13.14,0] },
      y: 15.05,
      h: 8.308,
      near: 2,
      color: 'e0bd8c',
      face: 'blank',
      base: false,
      cornice: 'none',
      pilasters: { bay: 2.1700000000000004, w: 0.9299999999999999, d: 0.1, caps: false },
      roof: { type: 'none' }
    },
    {
      of: { rect: [142.3,-279,11.18,6.76,0] },
      y: 5.800000000000001,
      h: 5.04,
      near: 1,
      face: 'blank',
      base: false,
      cornice: 'simple',
      slot: 'base',
      color: 'c9b08a',
      roof: { type: 'flat', parapet: 0 }
    },
    {
      of: { rect: [139.44,-279,5.2,5.46,0] },
      y: 10.81,
      h: 3.5100000000000002,
      near: 1,
      color: 'ddd9cf',
      face: 'blank',
      base: false,
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'flat', parapet: 0 }
    },
    {
      of: { rect: [144.12,-279,4.42,5.72,0] },
      y: 10.81,
      h: 2.47,
      near: 1,
      color: 'ddd9cf',
      floors: 1,
      face: {
        style: 'arched',
        bay: 1.495,
        w: 0.975,
        h: 0.7,
        sillAt: 0.12,
        lights: [1,1],
        glass: '3b332b',
        surround: 'none',
        sill: false
      },
      base: false,
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'hip', rise: 0.975, over: 0, color: 'ddd9cf' }
    },
    {
      of: { rect: [147.24,-279,2.08,2.6,0] },
      y: 10.81,
      h: 2.08,
      near: 2,
      color: 'ddd9cf',
      face: {
        style: 'arched',
        bay: 1.56,
        w: 1.43,
        h: 0.84,
        sillAt: 0.02,
        lights: [1,1],
        glass: '3b332b',
        surround: 'none',
        sill: false,
        n: 1
      },
      base: false,
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'flat', parapet: 0 }
    },
    {
      of: { rect: [139.44,-279,5.32,5.58,0] },
      y: 10.81,
      h: 3.484,
      near: 2,
      color: 'ddd9cf',
      face: 'blank',
      base: false,
      cornice: 'none',
      pilasters: { bay: 0.9100000000000001, w: 0.39, d: 0.1, caps: false },
      roof: { type: 'none' }
    },
    {
      of: { rect: [164.7,-300,11.18,6.76,180] },
      y: 5.6,
      h: 5.04,
      near: 1,
      face: 'blank',
      base: false,
      cornice: 'simple',
      slot: 'base',
      color: 'c9b08a',
      roof: { type: 'flat', parapet: 0 }
    },
    {
      of: { rect: [167.56,-300,5.2,5.46,180] },
      y: 10.610000000000001,
      h: 3.5100000000000002,
      near: 0,
      color: 'e0bd8c',
      face: 'blank',
      base: false,
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'flat', parapet: 0 }
    },
    {
      of: { rect: [162.88,-300,4.42,5.72,180] },
      y: 10.610000000000001,
      h: 2.47,
      near: 0,
      color: 'e0bd8c',
      floors: 1,
      face: {
        style: 'arched',
        bay: 1.495,
        w: 0.975,
        h: 0.7,
        sillAt: 0.12,
        lights: [1,1],
        glass: '3b332b',
        surround: 'none',
        sill: false
      },
      base: false,
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'hip', rise: 0.975, over: 0, color: 'e0bd8c' }
    },
    {
      of: { rect: [159.76,-300,2.08,2.6,180] },
      y: 10.610000000000001,
      h: 2.08,
      near: 2,
      color: 'e0bd8c',
      face: {
        style: 'arched',
        bay: 1.56,
        w: 1.43,
        h: 0.84,
        sillAt: 0.02,
        lights: [1,1],
        glass: '3b332b',
        surround: 'none',
        sill: false,
        n: 1
      },
      base: false,
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'flat', parapet: 0 }
    },
    {
      of: { rect: [167.56,-300,5.32,5.58,180] },
      y: 10.610000000000001,
      h: 3.484,
      near: 2,
      color: 'e0bd8c',
      face: 'blank',
      base: false,
      cornice: 'none',
      pilasters: { bay: 0.9100000000000001, w: 0.39, d: 0.1, caps: false },
      roof: { type: 'none' }
    },
    {
      of: { rect: [117.1,-314,9.46,5.72,0] },
      y: 8.4,
      h: 4.88,
      near: 1,
      face: 'blank',
      base: false,
      cornice: 'simple',
      slot: 'base',
      color: 'c9b08a',
      roof: { type: 'flat', parapet: 0 }
    },
    {
      of: { rect: [114.68,-314,4.4,4.62,0] },
      y: 13.250000000000002,
      h: 2.97,
      near: 1,
      color: 'ddd9cf',
      face: 'blank',
      base: false,
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'flat', parapet: 0 }
    },
    {
      of: { rect: [118.64,-314,3.74,4.84,0] },
      y: 13.250000000000002,
      h: 2.09,
      near: 1,
      color: 'ddd9cf',
      floors: 1,
      face: {
        style: 'arched',
        bay: 1.2650000000000001,
        w: 0.825,
        h: 0.7,
        sillAt: 0.12,
        lights: [1,1],
        glass: '3b332b',
        surround: 'none',
        sill: false
      },
      base: false,
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'hip', rise: 0.825, over: 0, color: 'ddd9cf' }
    },
    {
      of: { rect: [121.28,-314,1.76,2.2,0] },
      y: 13.250000000000002,
      h: 1.76,
      near: 2,
      color: 'ddd9cf',
      face: {
        style: 'arched',
        bay: 1.3199999999999998,
        w: 1.21,
        h: 0.84,
        sillAt: 0.02,
        lights: [1,1],
        glass: '3b332b',
        surround: 'none',
        sill: false,
        n: 1
      },
      base: false,
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'flat', parapet: 0 }
    },
    {
      of: { rect: [114.68,-314,4.52,4.74,0] },
      y: 13.250000000000002,
      h: 2.9480000000000004,
      near: 2,
      color: 'ddd9cf',
      face: 'blank',
      base: false,
      cornice: 'none',
      pilasters: { bay: 0.77, w: 0.32999999999999996, d: 0.1, caps: false },
      roof: { type: 'none' }
    },
    {
      of: { rect: [117.1,-287,9.46,5.72,0] },
      y: 10.6,
      h: 4.88,
      near: 1,
      face: 'blank',
      base: false,
      cornice: 'simple',
      slot: 'base',
      color: 'c9b08a',
      roof: { type: 'flat', parapet: 0 }
    },
    {
      of: { rect: [114.68,-287,4.4,4.62,0] },
      y: 15.450000000000001,
      h: 2.97,
      near: 1,
      color: 'ddd9cf',
      face: 'blank',
      base: false,
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'flat', parapet: 0 }
    },
    {
      of: { rect: [118.64,-287,3.74,4.84,0] },
      y: 15.450000000000001,
      h: 2.09,
      near: 1,
      color: 'ddd9cf',
      floors: 1,
      face: {
        style: 'arched',
        bay: 1.2650000000000001,
        w: 0.825,
        h: 0.7,
        sillAt: 0.12,
        lights: [1,1],
        glass: '3b332b',
        surround: 'none',
        sill: false
      },
      base: false,
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'hip', rise: 0.825, over: 0, color: 'ddd9cf' }
    },
    {
      of: { rect: [121.28,-287,1.76,2.2,0] },
      y: 15.450000000000001,
      h: 1.76,
      near: 2,
      color: 'ddd9cf',
      face: {
        style: 'arched',
        bay: 1.3199999999999998,
        w: 1.21,
        h: 0.84,
        sillAt: 0.02,
        lights: [1,1],
        glass: '3b332b',
        surround: 'none',
        sill: false,
        n: 1
      },
      base: false,
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'flat', parapet: 0 }
    },
    {
      of: { rect: [114.68,-287,4.52,4.74,0] },
      y: 15.450000000000001,
      h: 2.9480000000000004,
      near: 2,
      color: 'ddd9cf',
      face: 'blank',
      base: false,
      cornice: 'none',
      pilasters: { bay: 0.77, w: 0.32999999999999996, d: 0.1, caps: false },
      roof: { type: 'none' }
    }
  ],
  parts: [
    {
      t: 'turned',
      at: [-28.24,-7],
      n: 4,
      deg: 45,
      near: 0,
      color: 'e0b880',
      layers: [[14.51,7.290000000000001],[21.314,6.2694],[27.47,3.3534000000000006],[30.71,0.324]]
    },
    {
      t: 'turned',
      at: [-24.73,-7],
      n: 4,
      deg: 45,
      near: 2,
      color: 'e0b880',
      layers: [[14.51,3.5100000000000002],[17.7986,3.0185999999999997],[20.774,1.6146000000000003],[22.339999999999996,0.324]]
    },
    {
      t: 'turned',
      at: [-31.75,-7],
      n: 4,
      deg: 45,
      near: 2,
      color: 'e0b880',
      layers: [[14.51,3.5100000000000002],[17.7986,3.0185999999999997],[20.774,1.6146000000000003],[22.339999999999996,0.324]]
    },
    {
      t: 'turned',
      at: [-28.24,-3.49],
      n: 4,
      deg: 45,
      near: 2,
      color: 'e0b880',
      layers: [[14.51,3.5100000000000002],[17.7986,3.0185999999999997],[20.774,1.6146000000000003],[22.339999999999996,0.324]]
    },
    {
      t: 'turned',
      at: [-28.24,-10.51],
      n: 4,
      deg: 45,
      near: 2,
      color: 'e0b880',
      layers: [[14.51,3.5100000000000002],[17.7986,3.0185999999999997],[20.774,1.6146000000000003],[22.339999999999996,0.324]]
    },
    {
      t: 'turned',
      at: [-24.19,-2.95],
      n: 4,
      deg: 45,
      near: 3,
      color: 'e0b880',
      layers: [[14.51,2.025],[16.4378,1.7415],[18.182,0.9315000000000001],[19.1,0.324]]
    },
    {
      t: 'turned',
      at: [-24.19,-11.05],
      n: 4,
      deg: 45,
      near: 3,
      color: 'e0b880',
      layers: [[14.51,2.025],[16.4378,1.7415],[18.182,0.9315000000000001],[19.1,0.324]]
    },
    {
      t: 'turned',
      at: [-32.29,-2.95],
      n: 4,
      deg: 45,
      near: 3,
      color: 'e0b880',
      layers: [[14.51,2.025],[16.4378,1.7415],[18.182,0.9315000000000001],[19.1,0.324]]
    },
    {
      t: 'turned',
      at: [-32.29,-11.05],
      n: 4,
      deg: 45,
      near: 3,
      color: 'e0b880',
      layers: [[14.51,2.025],[16.4378,1.7415],[18.182,0.9315000000000001],[19.1,0.324]]
    },
    {
      t: 'turned',
      at: [-28.24,-7],
      near: 2,
      color: 'e0b880',
      layers: [[28.28,1.35],[29.089999999999996,2.835],[30.035000000000004,1.8900000000000001],[30.979999999999997,1.2149999999999999],[32.6,0.162]]
    },
    {
      t: 'dome',
      at: [-18.52,-7],
      near: 1,
      y: 12.84,
      r: 4.590000000000001,
      drum: 0.54,
      wins: 0,
      rise: 3.2399999999999998,
      shape: 'dome',
      dome: 'e0b880',
      color: 'e0b880',
      finial: 'spire',
      finialH: 1.35
    },
    {
      t: 'dome',
      at: [-12.04,-7],
      near: 2,
      y: 12.029999999999998,
      r: 2.2950000000000004,
      drum: 0.27,
      wins: 0,
      rise: 1.6199999999999999,
      shape: 'dome',
      dome: 'e0b880',
      color: 'e0b880',
      finial: 'spire',
      finialH: 0.8099999999999999
    },
    {
      t: 'boxes',
      near: 3,
      color: 'e0b880',
      at: [[-22.03,12.850000000000001,-11.86,1.35,1.35,1.35,0],[-22.03,12.850000000000001,-2.14,1.35,1.35,1.35,0],[-15.01,12.850000000000001,-11.86,1.35,1.35,1.35,0],[-15.01,12.850000000000001,-2.14,1.35,1.35,1.35,0]]
    },
    {
      t: 'turned',
      at: [-22.03,-11.86],
      n: 4,
      deg: 45,
      near: 3,
      color: 'e0b880',
      layers: [[14.200000000000001,0.9450000000000001],[15.59,0.108]]
    },
    {
      t: 'turned',
      at: [-22.03,-2.14],
      n: 4,
      deg: 45,
      near: 3,
      color: 'e0b880',
      layers: [[14.200000000000001,0.9450000000000001],[15.59,0.108]]
    },
    {
      t: 'turned',
      at: [-15.01,-11.86],
      n: 4,
      deg: 45,
      near: 3,
      color: 'e0b880',
      layers: [[14.200000000000001,0.9450000000000001],[15.59,0.108]]
    },
    {
      t: 'turned',
      at: [-15.01,-2.14],
      n: 4,
      deg: 45,
      near: 3,
      color: 'e0b880',
      layers: [[14.200000000000001,0.9450000000000001],[15.59,0.108]]
    },
    { t: 'rods', near: 2, color: '8a8378', lines: [[[-28.24,31.79,-7],[-28.24,35.84,-7],0.05]] },
    {
      t: 'turned',
      at: [5.62,-2],
      n: 4,
      deg: 225,
      near: 0,
      color: 'dcb27a',
      layers: [[6.055,3.6450000000000005],[9.457,3.1347],[12.535,1.6767000000000003],[14.155000000000001,0.162]]
    },
    {
      t: 'turned',
      at: [3.86,-2],
      n: 4,
      deg: 225,
      near: 2,
      color: 'dcb27a',
      layers: [[6.055,1.7550000000000001],[7.699299999999999,1.5092999999999999],[9.187000000000001,0.8073000000000001],[9.969999999999999,0.162]]
    },
    {
      t: 'turned',
      at: [7.38,-2],
      n: 4,
      deg: 225,
      near: 2,
      color: 'dcb27a',
      layers: [[6.055,1.7550000000000001],[7.699299999999999,1.5092999999999999],[9.187000000000001,0.8073000000000001],[9.969999999999999,0.162]]
    },
    {
      t: 'turned',
      at: [5.62,-3.75],
      n: 4,
      deg: 225,
      near: 2,
      color: 'dcb27a',
      layers: [[6.055,1.7550000000000001],[7.699299999999999,1.5092999999999999],[9.187000000000001,0.8073000000000001],[9.969999999999999,0.162]]
    },
    {
      t: 'turned',
      at: [5.62,-0.24],
      n: 4,
      deg: 225,
      near: 2,
      color: 'dcb27a',
      layers: [[6.055,1.7550000000000001],[7.699299999999999,1.5092999999999999],[9.187000000000001,0.8073000000000001],[9.969999999999999,0.162]]
    },
    {
      t: 'turned',
      at: [3.59,-4.03],
      n: 4,
      deg: 225,
      near: 3,
      color: 'dcb27a',
      layers: [[6.055,1.0125],[7.0189,0.87075],[7.891,0.46575000000000005],[8.35,0.162]]
    },
    {
      t: 'turned',
      at: [3.6,0.02],
      n: 4,
      deg: 225,
      near: 3,
      color: 'dcb27a',
      layers: [[6.055,1.0125],[7.0189,0.87075],[7.891,0.46575000000000005],[8.35,0.162]]
    },
    {
      t: 'turned',
      at: [7.65,-4.03],
      n: 4,
      deg: 225,
      near: 3,
      color: 'dcb27a',
      layers: [[6.055,1.0125],[7.0189,0.87075],[7.891,0.46575000000000005],[8.35,0.162]]
    },
    {
      t: 'turned',
      at: [7.65,0.02],
      n: 4,
      deg: 225,
      near: 3,
      color: 'dcb27a',
      layers: [[6.055,1.0125],[7.0189,0.87075],[7.891,0.46575000000000005],[8.35,0.162]]
    },
    {
      t: 'turned',
      at: [5.62,-2],
      near: 2,
      color: 'dcb27a',
      layers: [[12.94,0.675],[13.344999999999999,1.4175],[13.8175,0.9450000000000001],[14.29,0.6074999999999999],[15.1,0.081]]
    },
    {
      t: 'dome',
      at: [0.76,-2],
      near: 2,
      y: 5.195000000000001,
      r: 2.2950000000000004,
      drum: 0.27,
      wins: 0,
      rise: 1.6199999999999999,
      shape: 'dome',
      dome: 'dcb27a',
      color: 'dcb27a',
      finial: 'spire',
      finialH: 0.675
    },
    {
      t: 'dome',
      at: [-2.48,-2],
      near: 2,
      y: 4.79,
      r: 1.1475000000000002,
      drum: 0.135,
      wins: 0,
      rise: 0.8099999999999999,
      shape: 'dome',
      dome: 'dcb27a',
      color: 'dcb27a',
      finial: 'spire',
      finialH: 0.40499999999999997
    },
    {
      t: 'boxes',
      near: 3,
      color: 'dcb27a',
      at: [[2.52,5.205000000000001,0.43,0.675,0.675,0.675,180],[2.51,5.205000000000001,-4.43,0.675,0.675,0.675,180],[-0.99,5.205000000000001,0.43,0.675,0.675,0.675,180],[-1,5.205000000000001,-4.43,0.675,0.675,0.675,180]]
    },
    {
      t: 'turned',
      at: [2.52,0.43],
      n: 4,
      deg: 225,
      near: 3,
      color: 'dcb27a',
      layers: [[5.88,0.47250000000000003],[6.595000000000001,0.054]]
    },
    {
      t: 'turned',
      at: [2.51,-4.43],
      n: 4,
      deg: 225,
      near: 3,
      color: 'dcb27a',
      layers: [[5.88,0.47250000000000003],[6.595000000000001,0.054]]
    },
    {
      t: 'turned',
      at: [-0.99,0.43],
      n: 4,
      deg: 225,
      near: 3,
      color: 'dcb27a',
      layers: [[5.88,0.47250000000000003],[6.595000000000001,0.054]]
    },
    {
      t: 'turned',
      at: [-1,-4.43],
      n: 4,
      deg: 225,
      near: 3,
      color: 'dcb27a',
      layers: [[5.88,0.47250000000000003],[6.595000000000001,0.054]]
    },
    { t: 'rods', near: 2, color: '8a8378', lines: [[[5.62,14.694999999999999,-2],[5.62,16.720000000000002,-2],0.05]] },
    {
      t: 'turned',
      at: [15.74,-20.5],
      n: 4,
      deg: 225,
      near: 0,
      color: 'e0b880',
      layers: [[7.785,3.915],[11.439000000000002,3.3669000000000002],[14.745000000000001,1.8009000000000002],[16.485,0.17400000000000002]]
    },
    {
      t: 'turned',
      at: [13.86,-20.5],
      n: 4,
      deg: 225,
      near: 2,
      color: 'e0b880',
      layers: [[7.785,1.885],[9.5511,1.6211],[11.149000000000001,0.8671000000000001],[11.99,0.17400000000000002]]
    },
    {
      t: 'turned',
      at: [17.63,-20.5],
      n: 4,
      deg: 225,
      near: 2,
      color: 'e0b880',
      layers: [[7.785,1.885],[9.5511,1.6211],[11.149000000000001,0.8671000000000001],[11.99,0.17400000000000002]]
    },
    {
      t: 'turned',
      at: [15.74,-22.39],
      n: 4,
      deg: 225,
      near: 2,
      color: 'e0b880',
      layers: [[7.785,1.885],[9.5511,1.6211],[11.149000000000001,0.8671000000000001],[11.99,0.17400000000000002]]
    },
    {
      t: 'turned',
      at: [15.74,-18.61],
      n: 4,
      deg: 225,
      near: 2,
      color: 'e0b880',
      layers: [[7.785,1.885],[9.5511,1.6211],[11.149000000000001,0.8671000000000001],[11.99,0.17400000000000002]]
    },
    {
      t: 'turned',
      at: [13.56,-22.68],
      n: 4,
      deg: 225,
      near: 3,
      color: 'e0b880',
      layers: [[7.785,1.0875],[8.8203,0.93525],[9.757,0.5002500000000001],[10.25,0.17400000000000002]]
    },
    {
      t: 'turned',
      at: [13.56,-18.32],
      n: 4,
      deg: 225,
      near: 3,
      color: 'e0b880',
      layers: [[7.785,1.0875],[8.8203,0.93525],[9.757,0.5002500000000001],[10.25,0.17400000000000002]]
    },
    {
      t: 'turned',
      at: [17.91,-22.68],
      n: 4,
      deg: 225,
      near: 3,
      color: 'e0b880',
      layers: [[7.785,1.0875],[8.8203,0.93525],[9.757,0.5002500000000001],[10.25,0.17400000000000002]]
    },
    {
      t: 'turned',
      at: [17.91,-18.32],
      n: 4,
      deg: 225,
      near: 3,
      color: 'e0b880',
      layers: [[7.785,1.0875],[8.8203,0.93525],[9.757,0.5002500000000001],[10.25,0.17400000000000002]]
    },
    {
      t: 'turned',
      at: [15.74,-20.5],
      near: 2,
      color: 'e0b880',
      layers: [[15.18,0.7250000000000001],[15.615,1.5225],[16.122500000000002,1.0150000000000001],[16.63,0.6525],[17.5,0.08700000000000001]]
    },
    {
      t: 'dome',
      at: [10.52,-20.5],
      near: 2,
      y: 6.865,
      r: 2.4650000000000003,
      drum: 0.29,
      wins: 0,
      rise: 1.74,
      shape: 'dome',
      dome: 'e0b880',
      color: 'e0b880',
      finial: 'spire',
      finialH: 0.7250000000000001
    },
    {
      t: 'dome',
      at: [7.04,-20.5],
      near: 2,
      y: 6.430000000000001,
      r: 1.2325000000000002,
      drum: 0.145,
      wins: 0,
      rise: 0.87,
      shape: 'dome',
      dome: 'e0b880',
      color: 'e0b880',
      finial: 'spire',
      finialH: 0.435
    },
    {
      t: 'boxes',
      near: 3,
      color: 'e0b880',
      at: [[12.41,6.875,-17.89,0.7250000000000001,0.7250000000000001,0.7250000000000001,180],[12.41,6.875,-23.11,0.7250000000000001,0.7250000000000001,0.7250000000000001,180],[8.63,6.875,-17.89,0.7250000000000001,0.7250000000000001,0.7250000000000001,180],[8.63,6.875,-23.11,0.7250000000000001,0.7250000000000001,0.7250000000000001,180]]
    },
    {
      t: 'turned',
      at: [12.41,-17.89],
      n: 4,
      deg: 225,
      near: 3,
      color: 'e0b880',
      layers: [[7.6,0.5075000000000001],[8.365,0.058]]
    },
    {
      t: 'turned',
      at: [12.41,-23.11],
      n: 4,
      deg: 225,
      near: 3,
      color: 'e0b880',
      layers: [[7.6,0.5075000000000001],[8.365,0.058]]
    },
    {
      t: 'turned',
      at: [8.63,-17.89],
      n: 4,
      deg: 225,
      near: 3,
      color: 'e0b880',
      layers: [[7.6,0.5075000000000001],[8.365,0.058]]
    },
    {
      t: 'turned',
      at: [8.63,-23.11],
      n: 4,
      deg: 225,
      near: 3,
      color: 'e0b880',
      layers: [[7.6,0.5075000000000001],[8.365,0.058]]
    },
    {
      t: 'rods',
      near: 2,
      color: '8a8378',
      lines: [[[15.74,17.064999999999998,-20.5],[15.74,19.240000000000002,-20.5],0.05]]
    },
    {
      t: 'turned',
      at: [-12,12.88],
      n: 4,
      deg: -45,
      near: 0,
      color: 'dcb27a',
      layers: [[3.1950000000000003,3.1050000000000004],[6.093000000000001,2.6703],[8.715000000000002,1.4283000000000001],[10.095,0.138]]
    },
    {
      t: 'turned',
      at: [-12,11.38],
      n: 4,
      deg: -45,
      near: 2,
      color: 'dcb27a',
      layers: [[3.1950000000000003,1.495],[4.5957,1.2857],[5.863000000000001,0.6877000000000001],[6.53,0.138]]
    },
    {
      t: 'turned',
      at: [-12,14.38],
      n: 4,
      deg: -45,
      near: 2,
      color: 'dcb27a',
      layers: [[3.1950000000000003,1.495],[4.5957,1.2857],[5.863000000000001,0.6877000000000001],[6.53,0.138]]
    },
    {
      t: 'turned',
      at: [-10.5,12.88],
      n: 4,
      deg: -45,
      near: 2,
      color: 'dcb27a',
      layers: [[3.1950000000000003,1.495],[4.5957,1.2857],[5.863000000000001,0.6877000000000001],[6.53,0.138]]
    },
    {
      t: 'turned',
      at: [-13.5,12.88],
      n: 4,
      deg: -45,
      near: 2,
      color: 'dcb27a',
      layers: [[3.1950000000000003,1.495],[4.5957,1.2857],[5.863000000000001,0.6877000000000001],[6.53,0.138]]
    },
    {
      t: 'turned',
      at: [-10.28,11.15],
      n: 4,
      deg: -45,
      near: 3,
      color: 'dcb27a',
      layers: [[3.1950000000000003,0.8624999999999999],[4.0161,0.74175],[4.759,0.39675000000000005],[5.15,0.138]]
    },
    {
      t: 'turned',
      at: [-13.72,11.15],
      n: 4,
      deg: -45,
      near: 3,
      color: 'dcb27a',
      layers: [[3.1950000000000003,0.8624999999999999],[4.0161,0.74175],[4.759,0.39675000000000005],[5.15,0.138]]
    },
    {
      t: 'turned',
      at: [-10.28,14.61],
      n: 4,
      deg: -45,
      near: 3,
      color: 'dcb27a',
      layers: [[3.1950000000000003,0.8624999999999999],[4.0161,0.74175],[4.759,0.39675000000000005],[5.15,0.138]]
    },
    {
      t: 'turned',
      at: [-13.72,14.61],
      n: 4,
      deg: -45,
      near: 3,
      color: 'dcb27a',
      layers: [[3.1950000000000003,0.8624999999999999],[4.0161,0.74175],[4.759,0.39675000000000005],[5.15,0.138]]
    },
    {
      t: 'turned',
      at: [-12,12.88],
      near: 2,
      color: 'dcb27a',
      layers: [[9.06,0.5750000000000001],[9.405000000000001,1.2075],[9.807500000000001,0.805],[10.209999999999999,0.5175],[10.9,0.069]]
    },
    {
      t: 'dome',
      at: [-12,8.74],
      near: 2,
      y: 2.4550000000000005,
      r: 1.955,
      drum: 0.23,
      wins: 0,
      rise: 1.38,
      shape: 'dome',
      dome: 'dcb27a',
      color: 'dcb27a',
      finial: 'spire',
      finialH: 0.5750000000000001
    },
    {
      t: 'dome',
      at: [-12,5.98],
      near: 2,
      y: 2.11,
      r: 0.9775,
      drum: 0.115,
      wins: 0,
      rise: 0.69,
      shape: 'dome',
      dome: 'dcb27a',
      color: 'dcb27a',
      finial: 'spire',
      finialH: 0.345
    },
    {
      t: 'boxes',
      near: 3,
      color: 'dcb27a',
      at: [[-14.07,2.4650000000000003,10.23,0.5750000000000001,0.5750000000000001,0.5750000000000001,-90],[-9.93,2.4650000000000003,10.23,0.5750000000000001,0.5750000000000001,0.5750000000000001,-90],[-14.07,2.4650000000000003,7.25,0.5750000000000001,0.5750000000000001,0.5750000000000001,-90],[-9.93,2.4650000000000003,7.25,0.5750000000000001,0.5750000000000001,0.5750000000000001,-90]]
    },
    { t: 'turned', at: [-14.07,10.23], n: 4, deg: -45, near: 3, color: 'dcb27a', layers: [[3.04,0.4025],[3.655,0.046]] },
    { t: 'turned', at: [-9.93,10.23], n: 4, deg: -45, near: 3, color: 'dcb27a', layers: [[3.04,0.4025],[3.655,0.046]] },
    { t: 'turned', at: [-14.07,7.25], n: 4, deg: -45, near: 3, color: 'dcb27a', layers: [[3.04,0.4025],[3.655,0.046]] },
    { t: 'turned', at: [-9.93,7.25], n: 4, deg: -45, near: 3, color: 'dcb27a', layers: [[3.04,0.4025],[3.655,0.046]] },
    { t: 'rods', near: 2, color: '8a8378', lines: [[[-12,10.555,12.88],[-12,12.280000000000001,12.88],0.05]] },
    {
      t: 'turned',
      at: [-33,15],
      n: 4,
      deg: -45,
      near: 1,
      color: 'c8b18f',
      layers: [[6.725,3.375],[9.875000000000002,2.9025000000000003],[12.725,1.5525000000000002],[14.225,0.15]]
    },
    {
      t: 'turned',
      at: [-33,13.38],
      n: 4,
      deg: -45,
      near: 2,
      color: 'c8b18f',
      layers: [[6.725,1.625],[8.2475,1.3975],[9.625,0.7475],[10.35,0.15]]
    },
    {
      t: 'turned',
      at: [-33,16.63],
      n: 4,
      deg: -45,
      near: 2,
      color: 'c8b18f',
      layers: [[6.725,1.625],[8.2475,1.3975],[9.625,0.7475],[10.35,0.15]]
    },
    {
      t: 'turned',
      at: [-31.38,15],
      n: 4,
      deg: -45,
      near: 2,
      color: 'c8b18f',
      layers: [[6.725,1.625],[8.2475,1.3975],[9.625,0.7475],[10.35,0.15]]
    },
    {
      t: 'turned',
      at: [-34.63,15],
      n: 4,
      deg: -45,
      near: 2,
      color: 'c8b18f',
      layers: [[6.725,1.625],[8.2475,1.3975],[9.625,0.7475],[10.35,0.15]]
    },
    {
      t: 'turned',
      at: [-31.13,13.13],
      n: 4,
      deg: -45,
      near: 3,
      color: 'c8b18f',
      layers: [[6.725,0.9375],[7.6175,0.80625],[8.424999999999999,0.43125],[8.85,0.15]]
    },
    {
      t: 'turned',
      at: [-34.88,13.13],
      n: 4,
      deg: -45,
      near: 3,
      color: 'c8b18f',
      layers: [[6.725,0.9375],[7.6175,0.80625],[8.424999999999999,0.43125],[8.85,0.15]]
    },
    {
      t: 'turned',
      at: [-31.13,16.88],
      n: 4,
      deg: -45,
      near: 3,
      color: 'c8b18f',
      layers: [[6.725,0.9375],[7.6175,0.80625],[8.424999999999999,0.43125],[8.85,0.15]]
    },
    {
      t: 'turned',
      at: [-34.88,16.88],
      n: 4,
      deg: -45,
      near: 3,
      color: 'c8b18f',
      layers: [[6.725,0.9375],[7.6175,0.80625],[8.424999999999999,0.43125],[8.85,0.15]]
    },
    {
      t: 'turned',
      at: [-33,15],
      near: 2,
      color: 'c8b18f',
      layers: [[13.1,0.625],[13.475,1.3125],[13.9125,0.8750000000000001],[14.35,0.5625],[15.1,0.075]]
    },
    {
      t: 'dome',
      at: [-33,10.5],
      near: 2,
      y: 5.925,
      r: 2.125,
      drum: 0.25,
      wins: 0,
      rise: 1.5,
      shape: 'dome',
      dome: 'c8b18f',
      color: 'c8b18f',
      finial: 'spire',
      finialH: 0.625
    },
    {
      t: 'dome',
      at: [-33,7.5],
      near: 2,
      y: 5.55,
      r: 1.0625,
      drum: 0.125,
      wins: 0,
      rise: 0.75,
      shape: 'dome',
      dome: 'c8b18f',
      color: 'c8b18f',
      finial: 'spire',
      finialH: 0.375
    },
    {
      t: 'boxes',
      near: 3,
      color: 'c8b18f',
      at: [[-35.25,5.935,12.13,0.625,0.625,0.625,-90],[-30.75,5.935,12.13,0.625,0.625,0.625,-90],[-35.25,5.935,8.88,0.625,0.625,0.625,-90],[-30.75,5.935,8.88,0.625,0.625,0.625,-90]]
    },
    {
      t: 'turned',
      at: [-35.25,12.13],
      n: 4,
      deg: -45,
      near: 3,
      color: 'c8b18f',
      layers: [[6.56,0.43750000000000006],[7.225,0.05]]
    },
    {
      t: 'turned',
      at: [-30.75,12.13],
      n: 4,
      deg: -45,
      near: 3,
      color: 'c8b18f',
      layers: [[6.56,0.43750000000000006],[7.225,0.05]]
    },
    {
      t: 'turned',
      at: [-35.25,8.88],
      n: 4,
      deg: -45,
      near: 3,
      color: 'c8b18f',
      layers: [[6.56,0.43750000000000006],[7.225,0.05]]
    },
    {
      t: 'turned',
      at: [-30.75,8.88],
      n: 4,
      deg: -45,
      near: 3,
      color: 'c8b18f',
      layers: [[6.56,0.43750000000000006],[7.225,0.05]]
    },
    { t: 'rods', near: 2, color: '8a8378', lines: [[[-33,14.725,15],[-33,16.6,15],0.05]] },
    {
      t: 'turned',
      at: [-47.26,21.5],
      n: 4,
      deg: 45,
      near: 1,
      color: 'ddd9cf',
      layers: [[5.465,2.835],[8.111,2.4381000000000004],[10.505,1.3041000000000003],[11.765,0.126]]
    },
    {
      t: 'turned',
      at: [-45.9,21.5],
      n: 4,
      deg: 45,
      near: 2,
      color: 'ddd9cf',
      layers: [[5.465,1.365],[6.7439,1.1739],[7.901000000000001,0.6279],[8.51,0.126]]
    },
    {
      t: 'turned',
      at: [-48.63,21.5],
      n: 4,
      deg: 45,
      near: 2,
      color: 'ddd9cf',
      layers: [[5.465,1.365],[6.7439,1.1739],[7.901000000000001,0.6279],[8.51,0.126]]
    },
    {
      t: 'turned',
      at: [-47.26,22.86],
      n: 4,
      deg: 45,
      near: 2,
      color: 'ddd9cf',
      layers: [[5.465,1.365],[6.7439,1.1739],[7.901000000000001,0.6279],[8.51,0.126]]
    },
    {
      t: 'turned',
      at: [-47.26,20.14],
      n: 4,
      deg: 45,
      near: 2,
      color: 'ddd9cf',
      layers: [[5.465,1.365],[6.7439,1.1739],[7.901000000000001,0.6279],[8.51,0.126]]
    },
    {
      t: 'turned',
      at: [-45.69,23.07],
      n: 4,
      deg: 45,
      near: 3,
      color: 'ddd9cf',
      layers: [[5.465,0.7875],[6.2147,0.67725],[6.893,0.36225],[7.25,0.126]]
    },
    {
      t: 'turned',
      at: [-45.69,19.93],
      n: 4,
      deg: 45,
      near: 3,
      color: 'ddd9cf',
      layers: [[5.465,0.7875],[6.2147,0.67725],[6.893,0.36225],[7.25,0.126]]
    },
    {
      t: 'turned',
      at: [-48.84,23.07],
      n: 4,
      deg: 45,
      near: 3,
      color: 'ddd9cf',
      layers: [[5.465,0.7875],[6.2147,0.67725],[6.893,0.36225],[7.25,0.126]]
    },
    {
      t: 'turned',
      at: [-48.84,19.93],
      n: 4,
      deg: 45,
      near: 3,
      color: 'ddd9cf',
      layers: [[5.465,0.7875],[6.2147,0.67725],[6.893,0.36225],[7.25,0.126]]
    },
    {
      t: 'turned',
      at: [-47.26,21.5],
      near: 2,
      color: 'ddd9cf',
      layers: [[10.82,0.525],[11.135,1.1025],[11.5025,0.7350000000000001],[11.87,0.4725],[12.5,0.063]]
    },
    {
      t: 'dome',
      at: [-43.48,21.5],
      near: 2,
      y: 4.785,
      r: 1.7850000000000001,
      drum: 0.21,
      wins: 0,
      rise: 1.26,
      shape: 'dome',
      dome: 'ddd9cf',
      color: 'ddd9cf',
      finial: 'spire',
      finialH: 0.525
    },
    {
      t: 'dome',
      at: [-40.96,21.5],
      near: 2,
      y: 4.47,
      r: 0.8925000000000001,
      drum: 0.105,
      wins: 0,
      rise: 0.63,
      shape: 'dome',
      dome: 'ddd9cf',
      color: 'ddd9cf',
      finial: 'spire',
      finialH: 0.315
    },
    {
      t: 'boxes',
      near: 3,
      color: 'ddd9cf',
      at: [[-44.84,4.795,19.61,0.525,0.525,0.525,0],[-44.84,4.795,23.39,0.525,0.525,0.525,0],[-42.12,4.795,19.61,0.525,0.525,0.525,0],[-42.12,4.795,23.39,0.525,0.525,0.525,0]]
    },
    {
      t: 'turned',
      at: [-44.84,19.61],
      n: 4,
      deg: 45,
      near: 3,
      color: 'ddd9cf',
      layers: [[5.319999999999999,0.36750000000000005],[5.885,0.042]]
    },
    {
      t: 'turned',
      at: [-44.84,23.39],
      n: 4,
      deg: 45,
      near: 3,
      color: 'ddd9cf',
      layers: [[5.319999999999999,0.36750000000000005],[5.885,0.042]]
    },
    {
      t: 'turned',
      at: [-42.12,19.61],
      n: 4,
      deg: 45,
      near: 3,
      color: 'ddd9cf',
      layers: [[5.319999999999999,0.36750000000000005],[5.885,0.042]]
    },
    {
      t: 'turned',
      at: [-42.12,23.39],
      n: 4,
      deg: 45,
      near: 3,
      color: 'ddd9cf',
      layers: [[5.319999999999999,0.36750000000000005],[5.885,0.042]]
    },
    { t: 'rods', near: 2, color: '8a8378', lines: [[[-47.26,12.185,21.5],[-47.26,13.760000000000002,21.5],0.05]] },
    {
      t: 'turned',
      at: [-31,27.64],
      n: 4,
      deg: -45,
      near: 1,
      color: 'ddd9cf',
      layers: [[1.7350000000000003,2.5650000000000004],[4.129000000000001,2.2059],[6.295,1.1799000000000002],[7.4350000000000005,0.114]]
    },
    {
      t: 'turned',
      at: [-31,26.41],
      n: 4,
      deg: -45,
      near: 2,
      color: 'ddd9cf',
      layers: [[1.7350000000000003,1.235],[2.8920999999999997,1.0621],[3.9390000000000005,0.5681],[4.49,0.114]]
    },
    {
      t: 'turned',
      at: [-31,28.88],
      n: 4,
      deg: -45,
      near: 2,
      color: 'ddd9cf',
      layers: [[1.7350000000000003,1.235],[2.8920999999999997,1.0621],[3.9390000000000005,0.5681],[4.49,0.114]]
    },
    {
      t: 'turned',
      at: [-29.77,27.64],
      n: 4,
      deg: -45,
      near: 2,
      color: 'ddd9cf',
      layers: [[1.7350000000000003,1.235],[2.8920999999999997,1.0621],[3.9390000000000005,0.5681],[4.49,0.114]]
    },
    {
      t: 'turned',
      at: [-32.23,27.64],
      n: 4,
      deg: -45,
      near: 2,
      color: 'ddd9cf',
      layers: [[1.7350000000000003,1.235],[2.8920999999999997,1.0621],[3.9390000000000005,0.5681],[4.49,0.114]]
    },
    {
      t: 'turned',
      at: [-29.57,26.21],
      n: 4,
      deg: -45,
      near: 3,
      color: 'ddd9cf',
      layers: [[1.7350000000000003,0.7125],[2.4133,0.61275],[3.0269999999999997,0.32775000000000004],[3.35,0.114]]
    },
    {
      t: 'turned',
      at: [-32.42,26.21],
      n: 4,
      deg: -45,
      near: 3,
      color: 'ddd9cf',
      layers: [[1.7350000000000003,0.7125],[2.4133,0.61275],[3.0269999999999997,0.32775000000000004],[3.35,0.114]]
    },
    {
      t: 'turned',
      at: [-29.57,29.07],
      n: 4,
      deg: -45,
      near: 3,
      color: 'ddd9cf',
      layers: [[1.7350000000000003,0.7125],[2.4133,0.61275],[3.0269999999999997,0.32775000000000004],[3.35,0.114]]
    },
    {
      t: 'turned',
      at: [-32.42,29.07],
      n: 4,
      deg: -45,
      near: 3,
      color: 'ddd9cf',
      layers: [[1.7350000000000003,0.7125],[2.4133,0.61275],[3.0269999999999997,0.32775000000000004],[3.35,0.114]]
    },
    {
      t: 'turned',
      at: [-31,27.64],
      near: 2,
      color: 'ddd9cf',
      layers: [[6.58,0.47500000000000003],[6.865,0.9974999999999999],[7.1975,0.665],[7.529999999999999,0.4275],[8.1,0.057]]
    },
    {
      t: 'dome',
      at: [-31,24.22],
      near: 2,
      y: 1.1150000000000004,
      r: 1.6150000000000002,
      drum: 0.19,
      wins: 0,
      rise: 1.14,
      shape: 'dome',
      dome: 'ddd9cf',
      color: 'ddd9cf',
      finial: 'spire',
      finialH: 0.47500000000000003
    },
    {
      t: 'dome',
      at: [-31,21.94],
      near: 2,
      y: 0.8299999999999998,
      r: 0.8075000000000001,
      drum: 0.095,
      wins: 0,
      rise: 0.57,
      shape: 'dome',
      dome: 'ddd9cf',
      color: 'ddd9cf',
      finial: 'spire',
      finialH: 0.285
    },
    {
      t: 'boxes',
      near: 3,
      color: 'ddd9cf',
      at: [[-32.71,1.1250000000000004,25.45,0.47500000000000003,0.47500000000000003,0.47500000000000003,-90],[-29.29,1.1250000000000004,25.45,0.47500000000000003,0.47500000000000003,0.47500000000000003,-90],[-32.71,1.1250000000000004,22.98,0.47500000000000003,0.47500000000000003,0.47500000000000003,-90],[-29.29,1.1250000000000004,22.98,0.47500000000000003,0.47500000000000003,0.47500000000000003,-90]]
    },
    { t: 'turned', at: [-32.71,25.45], n: 4, deg: -45, near: 3, color: 'ddd9cf', layers: [[1.6,0.3325],[2.115,0.038]] },
    { t: 'turned', at: [-29.29,25.45], n: 4, deg: -45, near: 3, color: 'ddd9cf', layers: [[1.6,0.3325],[2.115,0.038]] },
    { t: 'turned', at: [-32.71,22.98], n: 4, deg: -45, near: 3, color: 'ddd9cf', layers: [[1.6,0.3325],[2.115,0.038]] },
    { t: 'turned', at: [-29.29,22.98], n: 4, deg: -45, near: 3, color: 'ddd9cf', layers: [[1.6,0.3325],[2.115,0.038]] },
    { t: 'rods', near: 2, color: '8a8378', lines: [[[-31,7.8149999999999995,27.64],[-31,9.24,27.64],0.05]] },
    {
      t: 'turned',
      at: [-15,-28.44],
      n: 4,
      deg: 135,
      near: 0,
      color: 'dcb27a',
      layers: [[10.96,3.24],[13.984000000000002,2.7864000000000004],[16.72,1.4904000000000002],[18.16,0.14400000000000002]]
    },
    {
      t: 'turned',
      at: [-15,-26.88],
      n: 4,
      deg: 135,
      near: 2,
      color: 'dcb27a',
      layers: [[10.96,1.56],[12.4216,1.3416],[13.744,0.7176],[14.44,0.14400000000000002]]
    },
    {
      t: 'turned',
      at: [-15,-30],
      n: 4,
      deg: 135,
      near: 2,
      color: 'dcb27a',
      layers: [[10.96,1.56],[12.4216,1.3416],[13.744,0.7176],[14.44,0.14400000000000002]]
    },
    {
      t: 'turned',
      at: [-16.56,-28.44],
      n: 4,
      deg: 135,
      near: 2,
      color: 'dcb27a',
      layers: [[10.96,1.56],[12.4216,1.3416],[13.744,0.7176],[14.44,0.14400000000000002]]
    },
    {
      t: 'turned',
      at: [-13.44,-28.44],
      n: 4,
      deg: 135,
      near: 2,
      color: 'dcb27a',
      layers: [[10.96,1.56],[12.4216,1.3416],[13.744,0.7176],[14.44,0.14400000000000002]]
    },
    {
      t: 'turned',
      at: [-16.8,-26.64],
      n: 4,
      deg: 135,
      near: 3,
      color: 'dcb27a',
      layers: [[10.96,0.8999999999999999],[11.8168,0.774],[12.591999999999999,0.41400000000000003],[13,0.14400000000000002]]
    },
    {
      t: 'turned',
      at: [-13.2,-26.64],
      n: 4,
      deg: 135,
      near: 3,
      color: 'dcb27a',
      layers: [[10.96,0.8999999999999999],[11.8168,0.774],[12.591999999999999,0.41400000000000003],[13,0.14400000000000002]]
    },
    {
      t: 'turned',
      at: [-16.8,-30.24],
      n: 4,
      deg: 135,
      near: 3,
      color: 'dcb27a',
      layers: [[10.96,0.8999999999999999],[11.8168,0.774],[12.591999999999999,0.41400000000000003],[13,0.14400000000000002]]
    },
    {
      t: 'turned',
      at: [-13.2,-30.24],
      n: 4,
      deg: 135,
      near: 3,
      color: 'dcb27a',
      layers: [[10.96,0.8999999999999999],[11.8168,0.774],[12.591999999999999,0.41400000000000003],[13,0.14400000000000002]]
    },
    {
      t: 'turned',
      at: [-15,-28.44],
      near: 2,
      color: 'dcb27a',
      layers: [[17.08,0.6000000000000001],[17.439999999999998,1.26],[17.86,0.8400000000000001],[18.28,0.54],[19,0.07200000000000001]]
    },
    {
      t: 'dome',
      at: [-15,-24.12],
      near: 2,
      y: 10.19,
      r: 2.04,
      drum: 0.24,
      wins: 0,
      rise: 1.44,
      shape: 'dome',
      dome: 'dcb27a',
      color: 'dcb27a',
      finial: 'spire',
      finialH: 0.6000000000000001
    },
    {
      t: 'dome',
      at: [-15,-21.24],
      near: 2,
      y: 9.829999999999998,
      r: 1.02,
      drum: 0.12,
      wins: 0,
      rise: 0.72,
      shape: 'dome',
      dome: 'dcb27a',
      color: 'dcb27a',
      finial: 'spire',
      finialH: 0.36
    },
    {
      t: 'boxes',
      near: 3,
      color: 'dcb27a',
      at: [[-12.84,10.200000000000001,-25.68,0.6000000000000001,0.6000000000000001,0.6000000000000001,90],[-17.16,10.200000000000001,-25.68,0.6000000000000001,0.6000000000000001,0.6000000000000001,90],[-12.84,10.200000000000001,-22.56,0.6000000000000001,0.6000000000000001,0.6000000000000001,90],[-17.16,10.200000000000001,-22.56,0.6000000000000001,0.6000000000000001,0.6000000000000001,90]]
    },
    {
      t: 'turned',
      at: [-12.84,-25.68],
      n: 4,
      deg: 135,
      near: 3,
      color: 'dcb27a',
      layers: [[10.8,0.42000000000000004],[11.44,0.048]]
    },
    {
      t: 'turned',
      at: [-17.16,-25.68],
      n: 4,
      deg: 135,
      near: 3,
      color: 'dcb27a',
      layers: [[10.8,0.42000000000000004],[11.44,0.048]]
    },
    {
      t: 'turned',
      at: [-12.84,-22.56],
      n: 4,
      deg: 135,
      near: 3,
      color: 'dcb27a',
      layers: [[10.8,0.42000000000000004],[11.44,0.048]]
    },
    {
      t: 'turned',
      at: [-17.16,-22.56],
      n: 4,
      deg: 135,
      near: 3,
      color: 'dcb27a',
      layers: [[10.8,0.42000000000000004],[11.44,0.048]]
    },
    { t: 'rods', near: 2, color: '8a8378', lines: [[[-15,18.64,-28.44],[-15,20.44,-28.44],0.05]] },
    {
      t: 'turned',
      at: [-31,-30.26],
      n: 4,
      deg: 135,
      near: 1,
      color: 'dcb27a',
      layers: [[10.865,2.835],[13.511000000000001,2.4381000000000004],[15.905000000000001,1.3041000000000003],[17.165,0.126]]
    },
    {
      t: 'turned',
      at: [-31,-28.89],
      n: 4,
      deg: 135,
      near: 2,
      color: 'dcb27a',
      layers: [[10.865,1.365],[12.1439,1.1739],[13.301000000000002,0.6279],[13.91,0.126]]
    },
    {
      t: 'turned',
      at: [-31,-31.63],
      n: 4,
      deg: 135,
      near: 2,
      color: 'dcb27a',
      layers: [[10.865,1.365],[12.1439,1.1739],[13.301000000000002,0.6279],[13.91,0.126]]
    },
    {
      t: 'turned',
      at: [-32.37,-30.26],
      n: 4,
      deg: 135,
      near: 2,
      color: 'dcb27a',
      layers: [[10.865,1.365],[12.1439,1.1739],[13.301000000000002,0.6279],[13.91,0.126]]
    },
    {
      t: 'turned',
      at: [-29.64,-30.26],
      n: 4,
      deg: 135,
      near: 2,
      color: 'dcb27a',
      layers: [[10.865,1.365],[12.1439,1.1739],[13.301000000000002,0.6279],[13.91,0.126]]
    },
    {
      t: 'turned',
      at: [-32.58,-28.68],
      n: 4,
      deg: 135,
      near: 3,
      color: 'dcb27a',
      layers: [[10.865,0.7875],[11.6147,0.67725],[12.293,0.36225],[12.65,0.126]]
    },
    {
      t: 'turned',
      at: [-29.43,-28.68],
      n: 4,
      deg: 135,
      near: 3,
      color: 'dcb27a',
      layers: [[10.865,0.7875],[11.6147,0.67725],[12.293,0.36225],[12.65,0.126]]
    },
    {
      t: 'turned',
      at: [-32.58,-31.84],
      n: 4,
      deg: 135,
      near: 3,
      color: 'dcb27a',
      layers: [[10.865,0.7875],[11.6147,0.67725],[12.293,0.36225],[12.65,0.126]]
    },
    {
      t: 'turned',
      at: [-29.43,-31.84],
      n: 4,
      deg: 135,
      near: 3,
      color: 'dcb27a',
      layers: [[10.865,0.7875],[11.6147,0.67725],[12.293,0.36225],[12.65,0.126]]
    },
    {
      t: 'turned',
      at: [-31,-30.26],
      near: 2,
      color: 'dcb27a',
      layers: [[16.22,0.525],[16.535,1.1025],[16.9025,0.7350000000000001],[17.27,0.4725],[17.9,0.063]]
    },
    {
      t: 'dome',
      at: [-31,-26.48],
      near: 2,
      y: 10.184999999999999,
      r: 1.7850000000000001,
      drum: 0.21,
      wins: 0,
      rise: 1.26,
      shape: 'dome',
      dome: 'dcb27a',
      color: 'dcb27a',
      finial: 'spire',
      finialH: 0.525
    },
    {
      t: 'dome',
      at: [-31,-23.96],
      near: 2,
      y: 9.87,
      r: 0.8925000000000001,
      drum: 0.105,
      wins: 0,
      rise: 0.63,
      shape: 'dome',
      dome: 'dcb27a',
      color: 'dcb27a',
      finial: 'spire',
      finialH: 0.315
    },
    {
      t: 'boxes',
      near: 3,
      color: 'dcb27a',
      at: [[-29.11,10.195,-27.84,0.525,0.525,0.525,90],[-32.89,10.195,-27.84,0.525,0.525,0.525,90],[-29.11,10.195,-25.12,0.525,0.525,0.525,90],[-32.89,10.195,-25.12,0.525,0.525,0.525,90]]
    },
    {
      t: 'turned',
      at: [-29.11,-27.84],
      n: 4,
      deg: 135,
      near: 3,
      color: 'dcb27a',
      layers: [[10.72,0.36750000000000005],[11.285,0.042]]
    },
    {
      t: 'turned',
      at: [-32.89,-27.84],
      n: 4,
      deg: 135,
      near: 3,
      color: 'dcb27a',
      layers: [[10.72,0.36750000000000005],[11.285,0.042]]
    },
    {
      t: 'turned',
      at: [-29.11,-25.12],
      n: 4,
      deg: 135,
      near: 3,
      color: 'dcb27a',
      layers: [[10.72,0.36750000000000005],[11.285,0.042]]
    },
    {
      t: 'turned',
      at: [-32.89,-25.12],
      n: 4,
      deg: 135,
      near: 3,
      color: 'dcb27a',
      layers: [[10.72,0.36750000000000005],[11.285,0.042]]
    },
    { t: 'rods', near: 2, color: '8a8378', lines: [[[-31,17.585,-30.26],[-31,19.160000000000004,-30.26],0.05]] },
    {
      t: 'turned',
      at: [-47.14,-13],
      n: 4,
      deg: 45,
      near: 1,
      color: 'c8b18f',
      layers: [[9.135,2.5650000000000004],[11.529,2.2059],[13.695,1.1799000000000002],[14.835,0.114]]
    },
    {
      t: 'turned',
      at: [-45.91,-13],
      n: 4,
      deg: 45,
      near: 2,
      color: 'c8b18f',
      layers: [[9.135,1.235],[10.2921,1.0621],[11.339,0.5681],[11.89,0.114]]
    },
    {
      t: 'turned',
      at: [-48.38,-13],
      n: 4,
      deg: 45,
      near: 2,
      color: 'c8b18f',
      layers: [[9.135,1.235],[10.2921,1.0621],[11.339,0.5681],[11.89,0.114]]
    },
    {
      t: 'turned',
      at: [-47.14,-11.77],
      n: 4,
      deg: 45,
      near: 2,
      color: 'c8b18f',
      layers: [[9.135,1.235],[10.2921,1.0621],[11.339,0.5681],[11.89,0.114]]
    },
    {
      t: 'turned',
      at: [-47.14,-14.23],
      n: 4,
      deg: 45,
      near: 2,
      color: 'c8b18f',
      layers: [[9.135,1.235],[10.2921,1.0621],[11.339,0.5681],[11.89,0.114]]
    },
    {
      t: 'turned',
      at: [-45.72,-11.57],
      n: 4,
      deg: 45,
      near: 3,
      color: 'c8b18f',
      layers: [[9.135,0.7125],[9.8133,0.61275],[10.427,0.32775000000000004],[10.75,0.114]]
    },
    {
      t: 'turned',
      at: [-45.72,-14.43],
      n: 4,
      deg: 45,
      near: 3,
      color: 'c8b18f',
      layers: [[9.135,0.7125],[9.8133,0.61275],[10.427,0.32775000000000004],[10.75,0.114]]
    },
    {
      t: 'turned',
      at: [-48.56,-11.57],
      n: 4,
      deg: 45,
      near: 3,
      color: 'c8b18f',
      layers: [[9.135,0.7125],[9.8133,0.61275],[10.427,0.32775000000000004],[10.75,0.114]]
    },
    {
      t: 'turned',
      at: [-48.56,-14.43],
      n: 4,
      deg: 45,
      near: 3,
      color: 'c8b18f',
      layers: [[9.135,0.7125],[9.8133,0.61275],[10.427,0.32775000000000004],[10.75,0.114]]
    },
    {
      t: 'turned',
      at: [-47.14,-13],
      near: 2,
      color: 'c8b18f',
      layers: [[13.98,0.47500000000000003],[14.265,0.9974999999999999],[14.5975,0.665],[14.93,0.4275],[15.5,0.057]]
    },
    {
      t: 'dome',
      at: [-43.72,-13],
      near: 2,
      y: 8.515,
      r: 1.6150000000000002,
      drum: 0.19,
      wins: 0,
      rise: 1.14,
      shape: 'dome',
      dome: 'c8b18f',
      color: 'c8b18f',
      finial: 'spire',
      finialH: 0.47500000000000003
    },
    {
      t: 'dome',
      at: [-41.44,-13],
      near: 2,
      y: 8.229999999999999,
      r: 0.8075000000000001,
      drum: 0.095,
      wins: 0,
      rise: 0.57,
      shape: 'dome',
      dome: 'c8b18f',
      color: 'c8b18f',
      finial: 'spire',
      finialH: 0.285
    },
    {
      t: 'boxes',
      near: 3,
      color: 'c8b18f',
      at: [[-44.95,8.525000000000002,-14.71,0.47500000000000003,0.47500000000000003,0.47500000000000003,0],[-44.95,8.525000000000002,-11.29,0.47500000000000003,0.47500000000000003,0.47500000000000003,0],[-42.48,8.525000000000002,-14.71,0.47500000000000003,0.47500000000000003,0.47500000000000003,0],[-42.48,8.525000000000002,-11.29,0.47500000000000003,0.47500000000000003,0.47500000000000003,0]]
    },
    { t: 'turned', at: [-44.95,-14.71], n: 4, deg: 45, near: 3, color: 'c8b18f', layers: [[9,0.3325],[9.515,0.038]] },
    { t: 'turned', at: [-44.95,-11.29], n: 4, deg: 45, near: 3, color: 'c8b18f', layers: [[9,0.3325],[9.515,0.038]] },
    { t: 'turned', at: [-42.48,-14.71], n: 4, deg: 45, near: 3, color: 'c8b18f', layers: [[9,0.3325],[9.515,0.038]] },
    { t: 'turned', at: [-42.48,-11.29], n: 4, deg: 45, near: 3, color: 'c8b18f', layers: [[9,0.3325],[9.515,0.038]] },
    { t: 'rods', near: 2, color: '8a8378', lines: [[[-47.14,15.215,-13],[-47.14,16.64,-13],0.05]] },
    {
      t: 'turned',
      at: [4,-36.82],
      n: 4,
      deg: 135,
      near: 0,
      color: 'c8b18f',
      layers: [[9.43,2.97],[12.202000000000002,2.5542000000000002],[14.71,1.3662000000000003],[16.03,0.132]]
    },
    {
      t: 'turned',
      at: [4,-35.39],
      n: 4,
      deg: 135,
      near: 2,
      color: 'c8b18f',
      layers: [[9.43,1.4300000000000002],[10.7698,1.2298],[11.982,0.6578],[12.620000000000001,0.132]]
    },
    {
      t: 'turned',
      at: [4,-38.25],
      n: 4,
      deg: 135,
      near: 2,
      color: 'c8b18f',
      layers: [[9.43,1.4300000000000002],[10.7698,1.2298],[11.982,0.6578],[12.620000000000001,0.132]]
    },
    {
      t: 'turned',
      at: [2.57,-36.82],
      n: 4,
      deg: 135,
      near: 2,
      color: 'c8b18f',
      layers: [[9.43,1.4300000000000002],[10.7698,1.2298],[11.982,0.6578],[12.620000000000001,0.132]]
    },
    {
      t: 'turned',
      at: [5.43,-36.82],
      n: 4,
      deg: 135,
      near: 2,
      color: 'c8b18f',
      layers: [[9.43,1.4300000000000002],[10.7698,1.2298],[11.982,0.6578],[12.620000000000001,0.132]]
    },
    {
      t: 'turned',
      at: [2.35,-35.17],
      n: 4,
      deg: 135,
      near: 3,
      color: 'c8b18f',
      layers: [[9.43,0.825],[10.215399999999999,0.7095],[10.925999999999998,0.37950000000000006],[11.3,0.132]]
    },
    {
      t: 'turned',
      at: [5.65,-35.17],
      n: 4,
      deg: 135,
      near: 3,
      color: 'c8b18f',
      layers: [[9.43,0.825],[10.215399999999999,0.7095],[10.925999999999998,0.37950000000000006],[11.3,0.132]]
    },
    {
      t: 'turned',
      at: [2.35,-38.47],
      n: 4,
      deg: 135,
      near: 3,
      color: 'c8b18f',
      layers: [[9.43,0.825],[10.215399999999999,0.7095],[10.925999999999998,0.37950000000000006],[11.3,0.132]]
    },
    {
      t: 'turned',
      at: [5.65,-38.47],
      n: 4,
      deg: 135,
      near: 3,
      color: 'c8b18f',
      layers: [[9.43,0.825],[10.215399999999999,0.7095],[10.925999999999998,0.37950000000000006],[11.3,0.132]]
    },
    {
      t: 'turned',
      at: [4,-36.82],
      near: 2,
      color: 'c8b18f',
      layers: [[15.04,0.55],[15.370000000000001,1.155],[15.754999999999999,0.77],[16.14,0.495],[16.8,0.066]]
    },
    {
      t: 'dome',
      at: [4,-32.86],
      near: 2,
      y: 8.719999999999999,
      r: 1.87,
      drum: 0.22,
      wins: 0,
      rise: 1.3199999999999998,
      shape: 'dome',
      dome: 'c8b18f',
      color: 'c8b18f',
      finial: 'spire',
      finialH: 0.55
    },
    {
      t: 'dome',
      at: [4,-30.22],
      near: 2,
      y: 8.389999999999999,
      r: 0.935,
      drum: 0.11,
      wins: 0,
      rise: 0.6599999999999999,
      shape: 'dome',
      dome: 'c8b18f',
      color: 'c8b18f',
      finial: 'spire',
      finialH: 0.32999999999999996
    },
    {
      t: 'boxes',
      near: 3,
      color: 'c8b18f',
      at: [[5.98,8.73,-34.29,0.55,0.55,0.55,90],[2.02,8.73,-34.29,0.55,0.55,0.55,90],[5.98,8.73,-31.43,0.55,0.55,0.55,90],[2.02,8.73,-31.43,0.55,0.55,0.55,90]]
    },
    {
      t: 'turned',
      at: [5.98,-34.29],
      n: 4,
      deg: 135,
      near: 3,
      color: 'c8b18f',
      layers: [[9.280000000000001,0.385],[9.870000000000001,0.044]]
    },
    {
      t: 'turned',
      at: [2.02,-34.29],
      n: 4,
      deg: 135,
      near: 3,
      color: 'c8b18f',
      layers: [[9.280000000000001,0.385],[9.870000000000001,0.044]]
    },
    {
      t: 'turned',
      at: [5.98,-31.43],
      n: 4,
      deg: 135,
      near: 3,
      color: 'c8b18f',
      layers: [[9.280000000000001,0.385],[9.870000000000001,0.044]]
    },
    {
      t: 'turned',
      at: [2.02,-31.43],
      n: 4,
      deg: 135,
      near: 3,
      color: 'c8b18f',
      layers: [[9.280000000000001,0.385],[9.870000000000001,0.044]]
    },
    { t: 'rods', near: 2, color: '8a8378', lines: [[[4,16.47,-36.82],[4,18.12,-36.82],0.05]] },
    {
      t: 'turned',
      at: [79,-60.8],
      n: 4,
      deg: -45,
      near: 1,
      color: 'ddd9cf',
      layers: [[2.9000000000000004,2.7],[5.42,2.322],[7.700000000000001,1.2420000000000002],[8.9,0.12]]
    },
    {
      t: 'turned',
      at: [79,-62.1],
      n: 4,
      deg: -45,
      near: 2,
      color: 'ddd9cf',
      layers: [[2.9000000000000004,1.3],[4.117999999999999,1.1179999999999999],[5.220000000000001,0.5980000000000001],[5.8,0.12]]
    },
    {
      t: 'turned',
      at: [79,-59.5],
      n: 4,
      deg: -45,
      near: 2,
      color: 'ddd9cf',
      layers: [[2.9000000000000004,1.3],[4.117999999999999,1.1179999999999999],[5.220000000000001,0.5980000000000001],[5.8,0.12]]
    },
    {
      t: 'turned',
      at: [80.3,-60.8],
      n: 4,
      deg: -45,
      near: 2,
      color: 'ddd9cf',
      layers: [[2.9000000000000004,1.3],[4.117999999999999,1.1179999999999999],[5.220000000000001,0.5980000000000001],[5.8,0.12]]
    },
    {
      t: 'turned',
      at: [77.7,-60.8],
      n: 4,
      deg: -45,
      near: 2,
      color: 'ddd9cf',
      layers: [[2.9000000000000004,1.3],[4.117999999999999,1.1179999999999999],[5.220000000000001,0.5980000000000001],[5.8,0.12]]
    },
    {
      t: 'turned',
      at: [80.5,-62.3],
      n: 4,
      deg: -45,
      near: 3,
      color: 'ddd9cf',
      layers: [[2.9000000000000004,0.75],[3.6139999999999994,0.645],[4.26,0.34500000000000003],[4.6,0.12]]
    },
    {
      t: 'turned',
      at: [77.5,-62.3],
      n: 4,
      deg: -45,
      near: 3,
      color: 'ddd9cf',
      layers: [[2.9000000000000004,0.75],[3.6139999999999994,0.645],[4.26,0.34500000000000003],[4.6,0.12]]
    },
    {
      t: 'turned',
      at: [80.5,-59.3],
      n: 4,
      deg: -45,
      near: 3,
      color: 'ddd9cf',
      layers: [[2.9000000000000004,0.75],[3.6139999999999994,0.645],[4.26,0.34500000000000003],[4.6,0.12]]
    },
    {
      t: 'turned',
      at: [77.5,-59.3],
      n: 4,
      deg: -45,
      near: 3,
      color: 'ddd9cf',
      layers: [[2.9000000000000004,0.75],[3.6139999999999994,0.645],[4.26,0.34500000000000003],[4.6,0.12]]
    },
    {
      t: 'turned',
      at: [79,-60.8],
      near: 2,
      color: 'ddd9cf',
      layers: [[8,0.5],[8.299999999999999,1.05],[8.65,0.7000000000000001],[8.999999999999998,0.44999999999999996],[9.6,0.06]]
    },
    {
      t: 'dome',
      at: [79,-64.4],
      near: 2,
      y: 2.2500000000000004,
      r: 1.7000000000000002,
      drum: 0.2,
      wins: 0,
      rise: 1.2,
      shape: 'dome',
      dome: 'ddd9cf',
      color: 'ddd9cf',
      finial: 'spire',
      finialH: 0.5
    },
    {
      t: 'dome',
      at: [79,-66.8],
      near: 2,
      y: 1.95,
      r: 0.8500000000000001,
      drum: 0.1,
      wins: 0,
      rise: 0.6,
      shape: 'dome',
      dome: 'ddd9cf',
      color: 'ddd9cf',
      finial: 'spire',
      finialH: 0.3
    },
    {
      t: 'boxes',
      near: 3,
      color: 'ddd9cf',
      at: [[77.2,2.2600000000000002,-63.1,0.5,0.5,0.5,-90],[80.8,2.2600000000000002,-63.1,0.5,0.5,0.5,-90],[77.2,2.2600000000000002,-65.7,0.5,0.5,0.5,-90],[80.8,2.2600000000000002,-65.7,0.5,0.5,0.5,-90]]
    },
    {
      t: 'turned',
      at: [77.2,-63.1],
      n: 4,
      deg: -45,
      near: 3,
      color: 'ddd9cf',
      layers: [[2.7600000000000002,0.35000000000000003],[3.3000000000000003,0.04]]
    },
    {
      t: 'turned',
      at: [80.8,-63.1],
      n: 4,
      deg: -45,
      near: 3,
      color: 'ddd9cf',
      layers: [[2.7600000000000002,0.35000000000000003],[3.3000000000000003,0.04]]
    },
    {
      t: 'turned',
      at: [77.2,-65.7],
      n: 4,
      deg: -45,
      near: 3,
      color: 'ddd9cf',
      layers: [[2.7600000000000002,0.35000000000000003],[3.3000000000000003,0.04]]
    },
    {
      t: 'turned',
      at: [80.8,-65.7],
      n: 4,
      deg: -45,
      near: 3,
      color: 'ddd9cf',
      layers: [[2.7600000000000002,0.35000000000000003],[3.3000000000000003,0.04]]
    },
    { t: 'rods', near: 2, color: '8a8378', lines: [[[79,9.299999999999999,-60.8],[79,10.8,-60.8],0.05]] },
    {
      t: 'turned',
      at: [90,-63.5],
      n: 4,
      deg: -45,
      near: 0,
      color: 'ddd9cf',
      layers: [[0.9249999999999998,3.375],[4.075000000000001,2.9025000000000003],[6.925,1.5525000000000002],[8.425,0.15]]
    },
    {
      t: 'turned',
      at: [90,-65.13],
      n: 4,
      deg: -45,
      near: 2,
      color: 'ddd9cf',
      layers: [[0.9249999999999998,1.625],[2.4475,1.3975],[3.825,0.7475],[4.55,0.15]]
    },
    {
      t: 'turned',
      at: [90,-61.88],
      n: 4,
      deg: -45,
      near: 2,
      color: 'ddd9cf',
      layers: [[0.9249999999999998,1.625],[2.4475,1.3975],[3.825,0.7475],[4.55,0.15]]
    },
    {
      t: 'turned',
      at: [91.63,-63.5],
      n: 4,
      deg: -45,
      near: 2,
      color: 'ddd9cf',
      layers: [[0.9249999999999998,1.625],[2.4475,1.3975],[3.825,0.7475],[4.55,0.15]]
    },
    {
      t: 'turned',
      at: [88.38,-63.5],
      n: 4,
      deg: -45,
      near: 2,
      color: 'ddd9cf',
      layers: [[0.9249999999999998,1.625],[2.4475,1.3975],[3.825,0.7475],[4.55,0.15]]
    },
    {
      t: 'turned',
      at: [91.88,-65.38],
      n: 4,
      deg: -45,
      near: 3,
      color: 'ddd9cf',
      layers: [[0.9249999999999998,0.9375],[1.8175,0.80625],[2.624999999999999,0.43125],[3.05,0.15]]
    },
    {
      t: 'turned',
      at: [88.13,-65.38],
      n: 4,
      deg: -45,
      near: 3,
      color: 'ddd9cf',
      layers: [[0.9249999999999998,0.9375],[1.8175,0.80625],[2.624999999999999,0.43125],[3.05,0.15]]
    },
    {
      t: 'turned',
      at: [91.88,-61.63],
      n: 4,
      deg: -45,
      near: 3,
      color: 'ddd9cf',
      layers: [[0.9249999999999998,0.9375],[1.8175,0.80625],[2.624999999999999,0.43125],[3.05,0.15]]
    },
    {
      t: 'turned',
      at: [88.13,-61.63],
      n: 4,
      deg: -45,
      near: 3,
      color: 'ddd9cf',
      layers: [[0.9249999999999998,0.9375],[1.8175,0.80625],[2.624999999999999,0.43125],[3.05,0.15]]
    },
    {
      t: 'turned',
      at: [90,-63.5],
      near: 2,
      color: 'ddd9cf',
      layers: [[7.3,0.625],[7.675,1.3125],[8.1125,0.8750000000000001],[8.55,0.5625],[9.3,0.075]]
    },
    {
      t: 'dome',
      at: [90,-68],
      near: 2,
      y: 0.12499999999999982,
      r: 2.125,
      drum: 0.25,
      wins: 0,
      rise: 1.5,
      shape: 'dome',
      dome: 'ddd9cf',
      color: 'ddd9cf',
      finial: 'spire',
      finialH: 0.625
    },
    {
      t: 'dome',
      at: [90,-71],
      near: 2,
      y: -0.25000000000000017,
      r: 1.0625,
      drum: 0.125,
      wins: 0,
      rise: 0.75,
      shape: 'dome',
      dome: 'ddd9cf',
      color: 'ddd9cf',
      finial: 'spire',
      finialH: 0.375
    },
    {
      t: 'boxes',
      near: 3,
      color: 'ddd9cf',
      at: [[87.75,0.13499999999999981,-66.38,0.625,0.625,0.625,-90],[92.25,0.13499999999999981,-66.38,0.625,0.625,0.625,-90],[87.75,0.13499999999999981,-69.63,0.625,0.625,0.625,-90],[92.25,0.13499999999999981,-69.63,0.625,0.625,0.625,-90]]
    },
    {
      t: 'turned',
      at: [87.75,-66.38],
      n: 4,
      deg: -45,
      near: 3,
      color: 'ddd9cf',
      layers: [[0.7599999999999998,0.43750000000000006],[1.4249999999999998,0.05]]
    },
    {
      t: 'turned',
      at: [92.25,-66.38],
      n: 4,
      deg: -45,
      near: 3,
      color: 'ddd9cf',
      layers: [[0.7599999999999998,0.43750000000000006],[1.4249999999999998,0.05]]
    },
    {
      t: 'turned',
      at: [87.75,-69.63],
      n: 4,
      deg: -45,
      near: 3,
      color: 'ddd9cf',
      layers: [[0.7599999999999998,0.43750000000000006],[1.4249999999999998,0.05]]
    },
    {
      t: 'turned',
      at: [92.25,-69.63],
      n: 4,
      deg: -45,
      near: 3,
      color: 'ddd9cf',
      layers: [[0.7599999999999998,0.43750000000000006],[1.4249999999999998,0.05]]
    },
    { t: 'rods', near: 2, color: '8a8378', lines: [[[90,8.925,-63.5],[90,10.8,-63.5],0.05]] },
    {
      t: 'turned',
      at: [103,-67.74],
      n: 4,
      deg: -45,
      near: 1,
      color: 'ddd9cf',
      layers: [[-2.935,2.835],[-0.2889999999999997,2.4381000000000004],[2.1050000000000004,1.3041000000000003],[3.365,0.126]]
    },
    {
      t: 'turned',
      at: [103,-69.11],
      n: 4,
      deg: -45,
      near: 2,
      color: 'ddd9cf',
      layers: [[-2.935,1.365],[-1.6561000000000003,1.1739],[-0.49899999999999967,0.6279],[0.10999999999999943,0.126]]
    },
    {
      t: 'turned',
      at: [103,-66.38],
      n: 4,
      deg: -45,
      near: 2,
      color: 'ddd9cf',
      layers: [[-2.935,1.365],[-1.6561000000000003,1.1739],[-0.49899999999999967,0.6279],[0.10999999999999943,0.126]]
    },
    {
      t: 'turned',
      at: [104.36,-67.74],
      n: 4,
      deg: -45,
      near: 2,
      color: 'ddd9cf',
      layers: [[-2.935,1.365],[-1.6561000000000003,1.1739],[-0.49899999999999967,0.6279],[0.10999999999999943,0.126]]
    },
    {
      t: 'turned',
      at: [101.64,-67.74],
      n: 4,
      deg: -45,
      near: 2,
      color: 'ddd9cf',
      layers: [[-2.935,1.365],[-1.6561000000000003,1.1739],[-0.49899999999999967,0.6279],[0.10999999999999943,0.126]]
    },
    {
      t: 'turned',
      at: [104.58,-69.31],
      n: 4,
      deg: -45,
      near: 3,
      color: 'ddd9cf',
      layers: [[-2.935,0.7875],[-2.1853000000000007,0.67725],[-1.5070000000000006,0.36225],[-1.1500000000000004,0.126]]
    },
    {
      t: 'turned',
      at: [101.42,-69.31],
      n: 4,
      deg: -45,
      near: 3,
      color: 'ddd9cf',
      layers: [[-2.935,0.7875],[-2.1853000000000007,0.67725],[-1.5070000000000006,0.36225],[-1.1500000000000004,0.126]]
    },
    {
      t: 'turned',
      at: [104.58,-66.17],
      n: 4,
      deg: -45,
      near: 3,
      color: 'ddd9cf',
      layers: [[-2.935,0.7875],[-2.1853000000000007,0.67725],[-1.5070000000000006,0.36225],[-1.1500000000000004,0.126]]
    },
    {
      t: 'turned',
      at: [101.42,-66.17],
      n: 4,
      deg: -45,
      near: 3,
      color: 'ddd9cf',
      layers: [[-2.935,0.7875],[-2.1853000000000007,0.67725],[-1.5070000000000006,0.36225],[-1.1500000000000004,0.126]]
    },
    {
      t: 'turned',
      at: [103,-67.74],
      near: 2,
      color: 'ddd9cf',
      layers: [[2.42,0.525],[2.7349999999999994,1.1025],[3.102499999999999,0.7350000000000001],[3.469999999999999,0.4725],[4.1,0.063]]
    },
    {
      t: 'dome',
      at: [103,-71.52],
      near: 2,
      y: -3.615,
      r: 1.7850000000000001,
      drum: 0.21,
      wins: 0,
      rise: 1.26,
      shape: 'dome',
      dome: 'ddd9cf',
      color: 'ddd9cf',
      finial: 'spire',
      finialH: 0.525
    },
    {
      t: 'dome',
      at: [103,-74.04],
      near: 2,
      y: -3.93,
      r: 0.8925000000000001,
      drum: 0.105,
      wins: 0,
      rise: 0.63,
      shape: 'dome',
      dome: 'ddd9cf',
      color: 'ddd9cf',
      finial: 'spire',
      finialH: 0.315
    },
    {
      t: 'boxes',
      near: 3,
      color: 'ddd9cf',
      at: [[101.11,-3.6050000000000004,-70.16,0.525,0.525,0.525,-90],[104.89,-3.6050000000000004,-70.16,0.525,0.525,0.525,-90],[101.11,-3.6050000000000004,-72.89,0.525,0.525,0.525,-90],[104.89,-3.6050000000000004,-72.89,0.525,0.525,0.525,-90]]
    },
    {
      t: 'turned',
      at: [101.11,-70.16],
      n: 4,
      deg: -45,
      near: 3,
      color: 'ddd9cf',
      layers: [[-3.0800000000000005,0.36750000000000005],[-2.5150000000000006,0.042]]
    },
    {
      t: 'turned',
      at: [104.89,-70.16],
      n: 4,
      deg: -45,
      near: 3,
      color: 'ddd9cf',
      layers: [[-3.0800000000000005,0.36750000000000005],[-2.5150000000000006,0.042]]
    },
    {
      t: 'turned',
      at: [101.11,-72.89],
      n: 4,
      deg: -45,
      near: 3,
      color: 'ddd9cf',
      layers: [[-3.0800000000000005,0.36750000000000005],[-2.5150000000000006,0.042]]
    },
    {
      t: 'turned',
      at: [104.89,-72.89],
      n: 4,
      deg: -45,
      near: 3,
      color: 'ddd9cf',
      layers: [[-3.0800000000000005,0.36750000000000005],[-2.5150000000000006,0.042]]
    },
    { t: 'rods', near: 2, color: '8a8378', lines: [[[103,3.785,-67.74],[103,5.360000000000001,-67.74],0.05]] },
    {
      t: 'turned',
      at: [125,-67.18],
      n: 4,
      deg: -45,
      near: 1,
      color: 'ddd9cf',
      layers: [[-9.17,2.97],[-6.398,2.5542000000000002],[-3.8900000000000006,1.3662000000000003],[-2.5700000000000003,0.132]]
    },
    {
      t: 'turned',
      at: [125,-68.61],
      n: 4,
      deg: -45,
      near: 2,
      color: 'ddd9cf',
      layers: [[-9.17,1.4300000000000002],[-7.830200000000001,1.2298],[-6.618,0.6578],[-5.98,0.132]]
    },
    {
      t: 'turned',
      at: [125,-65.75],
      n: 4,
      deg: -45,
      near: 2,
      color: 'ddd9cf',
      layers: [[-9.17,1.4300000000000002],[-7.830200000000001,1.2298],[-6.618,0.6578],[-5.98,0.132]]
    },
    {
      t: 'turned',
      at: [126.43,-67.18],
      n: 4,
      deg: -45,
      near: 2,
      color: 'ddd9cf',
      layers: [[-9.17,1.4300000000000002],[-7.830200000000001,1.2298],[-6.618,0.6578],[-5.98,0.132]]
    },
    {
      t: 'turned',
      at: [123.57,-67.18],
      n: 4,
      deg: -45,
      near: 2,
      color: 'ddd9cf',
      layers: [[-9.17,1.4300000000000002],[-7.830200000000001,1.2298],[-6.618,0.6578],[-5.98,0.132]]
    },
    {
      t: 'turned',
      at: [126.65,-68.83],
      n: 4,
      deg: -45,
      near: 3,
      color: 'ddd9cf',
      layers: [[-9.17,0.825],[-8.3846,0.7095],[-7.674000000000001,0.37950000000000006],[-7.300000000000001,0.132]]
    },
    {
      t: 'turned',
      at: [123.35,-68.83],
      n: 4,
      deg: -45,
      near: 3,
      color: 'ddd9cf',
      layers: [[-9.17,0.825],[-8.3846,0.7095],[-7.674000000000001,0.37950000000000006],[-7.300000000000001,0.132]]
    },
    {
      t: 'turned',
      at: [126.65,-65.53],
      n: 4,
      deg: -45,
      near: 3,
      color: 'ddd9cf',
      layers: [[-9.17,0.825],[-8.3846,0.7095],[-7.674000000000001,0.37950000000000006],[-7.300000000000001,0.132]]
    },
    {
      t: 'turned',
      at: [123.35,-65.53],
      n: 4,
      deg: -45,
      near: 3,
      color: 'ddd9cf',
      layers: [[-9.17,0.825],[-8.3846,0.7095],[-7.674000000000001,0.37950000000000006],[-7.300000000000001,0.132]]
    },
    {
      t: 'turned',
      at: [125,-67.18],
      near: 2,
      color: 'ddd9cf',
      layers: [[-3.5600000000000005,0.55],[-3.2300000000000004,1.155],[-2.8450000000000006,0.77],[-2.460000000000001,0.495],[-1.8000000000000007,0.066]]
    },
    {
      t: 'dome',
      at: [125,-71.14],
      near: 2,
      y: -9.88,
      r: 1.87,
      drum: 0.22,
      wins: 0,
      rise: 1.3199999999999998,
      shape: 'dome',
      dome: 'ddd9cf',
      color: 'ddd9cf',
      finial: 'spire',
      finialH: 0.55
    },
    {
      t: 'dome',
      at: [125,-73.78],
      near: 2,
      y: -10.21,
      r: 0.935,
      drum: 0.11,
      wins: 0,
      rise: 0.6599999999999999,
      shape: 'dome',
      dome: 'ddd9cf',
      color: 'ddd9cf',
      finial: 'spire',
      finialH: 0.32999999999999996
    },
    {
      t: 'boxes',
      near: 3,
      color: 'ddd9cf',
      at: [[123.02,-9.87,-69.71,0.55,0.55,0.55,-90],[126.98,-9.87,-69.71,0.55,0.55,0.55,-90],[123.02,-9.87,-72.57,0.55,0.55,0.55,-90],[126.98,-9.87,-72.57,0.55,0.55,0.55,-90]]
    },
    { t: 'turned', at: [123.02,-69.71], n: 4, deg: -45, near: 3, color: 'ddd9cf', layers: [[-9.32,0.385],[-8.73,0.044]] },
    { t: 'turned', at: [126.98,-69.71], n: 4, deg: -45, near: 3, color: 'ddd9cf', layers: [[-9.32,0.385],[-8.73,0.044]] },
    { t: 'turned', at: [123.02,-72.57], n: 4, deg: -45, near: 3, color: 'ddd9cf', layers: [[-9.32,0.385],[-8.73,0.044]] },
    { t: 'turned', at: [126.98,-72.57], n: 4, deg: -45, near: 3, color: 'ddd9cf', layers: [[-9.32,0.385],[-8.73,0.044]] },
    {
      t: 'rods',
      near: 2,
      color: '8a8378',
      lines: [[[125,-2.130000000000001,-67.18],[125,-0.4800000000000004,-67.18],0.05]]
    },
    {
      t: 'turned',
      at: [98,-99.62],
      n: 4,
      deg: 135,
      near: 0,
      color: 'ddd9cf',
      layers: [[-0.7450000000000001,3.6450000000000005],[2.657000000000001,3.1347],[5.735,1.6767000000000003],[7.355000000000001,0.162]]
    },
    {
      t: 'turned',
      at: [98,-97.86],
      n: 4,
      deg: 135,
      near: 2,
      color: 'ddd9cf',
      layers: [[-0.7450000000000001,1.7550000000000001],[0.8992999999999993,1.5092999999999999],[2.3870000000000005,0.8073000000000001],[3.169999999999999,0.162]]
    },
    {
      t: 'turned',
      at: [98,-101.38],
      n: 4,
      deg: 135,
      near: 2,
      color: 'ddd9cf',
      layers: [[-0.7450000000000001,1.7550000000000001],[0.8992999999999993,1.5092999999999999],[2.3870000000000005,0.8073000000000001],[3.169999999999999,0.162]]
    },
    {
      t: 'turned',
      at: [96.25,-99.62],
      n: 4,
      deg: 135,
      near: 2,
      color: 'ddd9cf',
      layers: [[-0.7450000000000001,1.7550000000000001],[0.8992999999999993,1.5092999999999999],[2.3870000000000005,0.8073000000000001],[3.169999999999999,0.162]]
    },
    {
      t: 'turned',
      at: [99.75,-99.62],
      n: 4,
      deg: 135,
      near: 2,
      color: 'ddd9cf',
      layers: [[-0.7450000000000001,1.7550000000000001],[0.8992999999999993,1.5092999999999999],[2.3870000000000005,0.8073000000000001],[3.169999999999999,0.162]]
    },
    {
      t: 'turned',
      at: [95.97,-97.59],
      n: 4,
      deg: 135,
      near: 3,
      color: 'ddd9cf',
      layers: [[-0.7450000000000001,1.0125],[0.21889999999999965,0.87075],[1.0909999999999993,0.46575000000000005],[1.5499999999999998,0.162]]
    },
    {
      t: 'turned',
      at: [100.03,-97.59],
      n: 4,
      deg: 135,
      near: 3,
      color: 'ddd9cf',
      layers: [[-0.7450000000000001,1.0125],[0.21889999999999965,0.87075],[1.0909999999999993,0.46575000000000005],[1.5499999999999998,0.162]]
    },
    {
      t: 'turned',
      at: [95.97,-101.64],
      n: 4,
      deg: 135,
      near: 3,
      color: 'ddd9cf',
      layers: [[-0.7450000000000001,1.0125],[0.21889999999999965,0.87075],[1.0909999999999993,0.46575000000000005],[1.5499999999999998,0.162]]
    },
    {
      t: 'turned',
      at: [100.03,-101.64],
      n: 4,
      deg: 135,
      near: 3,
      color: 'ddd9cf',
      layers: [[-0.7450000000000001,1.0125],[0.21889999999999965,0.87075],[1.0909999999999993,0.46575000000000005],[1.5499999999999998,0.162]]
    },
    {
      t: 'turned',
      at: [98,-99.62],
      near: 2,
      color: 'ddd9cf',
      layers: [[6.14,0.675],[6.544999999999999,1.4175],[7.017500000000001,0.9450000000000001],[7.489999999999999,0.6074999999999999],[8.3,0.081]]
    },
    {
      t: 'dome',
      at: [98,-94.76],
      near: 2,
      y: -1.6049999999999998,
      r: 2.2950000000000004,
      drum: 0.27,
      wins: 0,
      rise: 1.6199999999999999,
      shape: 'dome',
      dome: 'ddd9cf',
      color: 'ddd9cf',
      finial: 'spire',
      finialH: 0.675
    },
    {
      t: 'dome',
      at: [98,-91.52],
      near: 2,
      y: -2.0100000000000002,
      r: 1.1475000000000002,
      drum: 0.135,
      wins: 0,
      rise: 0.8099999999999999,
      shape: 'dome',
      dome: 'ddd9cf',
      color: 'ddd9cf',
      finial: 'spire',
      finialH: 0.40499999999999997
    },
    {
      t: 'boxes',
      near: 3,
      color: 'ddd9cf',
      at: [[100.43,-1.5949999999999998,-96.52,0.675,0.675,0.675,90],[95.57,-1.5949999999999998,-96.52,0.675,0.675,0.675,90],[100.43,-1.5949999999999998,-93,0.675,0.675,0.675,90],[95.57,-1.5949999999999998,-93,0.675,0.675,0.675,90]]
    },
    {
      t: 'turned',
      at: [100.43,-96.52],
      n: 4,
      deg: 135,
      near: 3,
      color: 'ddd9cf',
      layers: [[-0.9199999999999999,0.47250000000000003],[-0.20500000000000007,0.054]]
    },
    {
      t: 'turned',
      at: [95.57,-96.52],
      n: 4,
      deg: 135,
      near: 3,
      color: 'ddd9cf',
      layers: [[-0.9199999999999999,0.47250000000000003],[-0.20500000000000007,0.054]]
    },
    {
      t: 'turned',
      at: [100.43,-93],
      n: 4,
      deg: 135,
      near: 3,
      color: 'ddd9cf',
      layers: [[-0.9199999999999999,0.47250000000000003],[-0.20500000000000007,0.054]]
    },
    {
      t: 'turned',
      at: [95.57,-93],
      n: 4,
      deg: 135,
      near: 3,
      color: 'ddd9cf',
      layers: [[-0.9199999999999999,0.47250000000000003],[-0.20500000000000007,0.054]]
    },
    { t: 'rods', near: 2, color: '8a8378', lines: [[[98,7.894999999999999,-99.62],[98,9.920000000000002,-99.62],0.05]] },
    {
      t: 'turned',
      at: [82,-93.26],
      n: 4,
      deg: 135,
      near: 1,
      color: 'c8b18f',
      layers: [[1.4650000000000003,2.835],[4.111000000000001,2.4381000000000004],[6.505000000000001,1.3041000000000003],[7.765000000000001,0.126]]
    },
    {
      t: 'turned',
      at: [82,-91.89],
      n: 4,
      deg: 135,
      near: 2,
      color: 'c8b18f',
      layers: [[1.4650000000000003,1.365],[2.7439,1.1739],[3.9010000000000007,0.6279],[4.51,0.126]]
    },
    {
      t: 'turned',
      at: [82,-94.63],
      n: 4,
      deg: 135,
      near: 2,
      color: 'c8b18f',
      layers: [[1.4650000000000003,1.365],[2.7439,1.1739],[3.9010000000000007,0.6279],[4.51,0.126]]
    },
    {
      t: 'turned',
      at: [80.64,-93.26],
      n: 4,
      deg: 135,
      near: 2,
      color: 'c8b18f',
      layers: [[1.4650000000000003,1.365],[2.7439,1.1739],[3.9010000000000007,0.6279],[4.51,0.126]]
    },
    {
      t: 'turned',
      at: [83.36,-93.26],
      n: 4,
      deg: 135,
      near: 2,
      color: 'c8b18f',
      layers: [[1.4650000000000003,1.365],[2.7439,1.1739],[3.9010000000000007,0.6279],[4.51,0.126]]
    },
    {
      t: 'turned',
      at: [80.42,-91.69],
      n: 4,
      deg: 135,
      near: 3,
      color: 'c8b18f',
      layers: [[1.4650000000000003,0.7875],[2.2146999999999997,0.67725],[2.893,0.36225],[3.25,0.126]]
    },
    {
      t: 'turned',
      at: [83.58,-91.69],
      n: 4,
      deg: 135,
      near: 3,
      color: 'c8b18f',
      layers: [[1.4650000000000003,0.7875],[2.2146999999999997,0.67725],[2.893,0.36225],[3.25,0.126]]
    },
    {
      t: 'turned',
      at: [80.42,-94.83],
      n: 4,
      deg: 135,
      near: 3,
      color: 'c8b18f',
      layers: [[1.4650000000000003,0.7875],[2.2146999999999997,0.67725],[2.893,0.36225],[3.25,0.126]]
    },
    {
      t: 'turned',
      at: [83.58,-94.83],
      n: 4,
      deg: 135,
      near: 3,
      color: 'c8b18f',
      layers: [[1.4650000000000003,0.7875],[2.2146999999999997,0.67725],[2.893,0.36225],[3.25,0.126]]
    },
    {
      t: 'turned',
      at: [82,-93.26],
      near: 2,
      color: 'c8b18f',
      layers: [[6.82,0.525],[7.135,1.1025],[7.5024999999999995,0.7350000000000001],[7.869999999999999,0.4725],[8.5,0.063]]
    },
    {
      t: 'dome',
      at: [82,-89.48],
      near: 2,
      y: 0.7849999999999999,
      r: 1.7850000000000001,
      drum: 0.21,
      wins: 0,
      rise: 1.26,
      shape: 'dome',
      dome: 'c8b18f',
      color: 'c8b18f',
      finial: 'spire',
      finialH: 0.525
    },
    {
      t: 'dome',
      at: [82,-86.96],
      near: 2,
      y: 0.47000000000000003,
      r: 0.8925000000000001,
      drum: 0.105,
      wins: 0,
      rise: 0.63,
      shape: 'dome',
      dome: 'c8b18f',
      color: 'c8b18f',
      finial: 'spire',
      finialH: 0.315
    },
    {
      t: 'boxes',
      near: 3,
      color: 'c8b18f',
      at: [[83.89,0.7949999999999999,-90.84,0.525,0.525,0.525,90],[80.11,0.7949999999999999,-90.84,0.525,0.525,0.525,90],[83.89,0.7949999999999999,-88.11,0.525,0.525,0.525,90],[80.11,0.7949999999999999,-88.11,0.525,0.525,0.525,90]]
    },
    {
      t: 'turned',
      at: [83.89,-90.84],
      n: 4,
      deg: 135,
      near: 3,
      color: 'c8b18f',
      layers: [[1.3199999999999998,0.36750000000000005],[1.8849999999999998,0.042]]
    },
    {
      t: 'turned',
      at: [80.11,-90.84],
      n: 4,
      deg: 135,
      near: 3,
      color: 'c8b18f',
      layers: [[1.3199999999999998,0.36750000000000005],[1.8849999999999998,0.042]]
    },
    {
      t: 'turned',
      at: [83.89,-88.11],
      n: 4,
      deg: 135,
      near: 3,
      color: 'c8b18f',
      layers: [[1.3199999999999998,0.36750000000000005],[1.8849999999999998,0.042]]
    },
    {
      t: 'turned',
      at: [80.11,-88.11],
      n: 4,
      deg: 135,
      near: 3,
      color: 'c8b18f',
      layers: [[1.3199999999999998,0.36750000000000005],[1.8849999999999998,0.042]]
    },
    { t: 'rods', near: 2, color: '8a8378', lines: [[[82,8.185,-93.26],[82,9.760000000000002,-93.26],0.05]] },
    {
      t: 'turned',
      at: [113,-99.32],
      n: 4,
      deg: 135,
      near: 1,
      color: 'ddd9cf',
      layers: [[-4.369999999999999,2.97],[-1.597999999999999,2.5542000000000002],[0.9100000000000001,1.3662000000000003],[2.2300000000000004,0.132]]
    },
    {
      t: 'turned',
      at: [113,-97.89],
      n: 4,
      deg: 135,
      near: 2,
      color: 'ddd9cf',
      layers: [[-4.369999999999999,1.4300000000000002],[-3.0302000000000007,1.2298],[-1.8179999999999996,0.6578],[-1.1799999999999997,0.132]]
    },
    {
      t: 'turned',
      at: [113,-100.75],
      n: 4,
      deg: 135,
      near: 2,
      color: 'ddd9cf',
      layers: [[-4.369999999999999,1.4300000000000002],[-3.0302000000000007,1.2298],[-1.8179999999999996,0.6578],[-1.1799999999999997,0.132]]
    },
    {
      t: 'turned',
      at: [111.57,-99.32],
      n: 4,
      deg: 135,
      near: 2,
      color: 'ddd9cf',
      layers: [[-4.369999999999999,1.4300000000000002],[-3.0302000000000007,1.2298],[-1.8179999999999996,0.6578],[-1.1799999999999997,0.132]]
    },
    {
      t: 'turned',
      at: [114.43,-99.32],
      n: 4,
      deg: 135,
      near: 2,
      color: 'ddd9cf',
      layers: [[-4.369999999999999,1.4300000000000002],[-3.0302000000000007,1.2298],[-1.8179999999999996,0.6578],[-1.1799999999999997,0.132]]
    },
    {
      t: 'turned',
      at: [111.35,-97.67],
      n: 4,
      deg: 135,
      near: 3,
      color: 'ddd9cf',
      layers: [[-4.369999999999999,0.825],[-3.5846,0.7095],[-2.8740000000000006,0.37950000000000006],[-2.5,0.132]]
    },
    {
      t: 'turned',
      at: [114.65,-97.67],
      n: 4,
      deg: 135,
      near: 3,
      color: 'ddd9cf',
      layers: [[-4.369999999999999,0.825],[-3.5846,0.7095],[-2.8740000000000006,0.37950000000000006],[-2.5,0.132]]
    },
    {
      t: 'turned',
      at: [111.35,-100.97],
      n: 4,
      deg: 135,
      near: 3,
      color: 'ddd9cf',
      layers: [[-4.369999999999999,0.825],[-3.5846,0.7095],[-2.8740000000000006,0.37950000000000006],[-2.5,0.132]]
    },
    {
      t: 'turned',
      at: [114.65,-100.97],
      n: 4,
      deg: 135,
      near: 3,
      color: 'ddd9cf',
      layers: [[-4.369999999999999,0.825],[-3.5846,0.7095],[-2.8740000000000006,0.37950000000000006],[-2.5,0.132]]
    },
    {
      t: 'turned',
      at: [113,-99.32],
      near: 2,
      color: 'ddd9cf',
      layers: [[1.2400000000000002,0.55],[1.5700000000000003,1.155],[1.955,0.77],[2.34,0.495],[3,0.066]]
    },
    {
      t: 'dome',
      at: [113,-95.36],
      near: 2,
      y: -5.079999999999999,
      r: 1.87,
      drum: 0.22,
      wins: 0,
      rise: 1.3199999999999998,
      shape: 'dome',
      dome: 'ddd9cf',
      color: 'ddd9cf',
      finial: 'spire',
      finialH: 0.55
    },
    {
      t: 'dome',
      at: [113,-92.72],
      near: 2,
      y: -5.41,
      r: 0.935,
      drum: 0.11,
      wins: 0,
      rise: 0.6599999999999999,
      shape: 'dome',
      dome: 'ddd9cf',
      color: 'ddd9cf',
      finial: 'spire',
      finialH: 0.32999999999999996
    },
    {
      t: 'boxes',
      near: 3,
      color: 'ddd9cf',
      at: [[114.98,-5.069999999999999,-96.79,0.55,0.55,0.55,90],[111.02,-5.069999999999999,-96.79,0.55,0.55,0.55,90],[114.98,-5.069999999999999,-93.93,0.55,0.55,0.55,90],[111.02,-5.069999999999999,-93.93,0.55,0.55,0.55,90]]
    },
    {
      t: 'turned',
      at: [114.98,-96.79],
      n: 4,
      deg: 135,
      near: 3,
      color: 'ddd9cf',
      layers: [[-4.5200000000000005,0.385],[-3.9299999999999997,0.044]]
    },
    {
      t: 'turned',
      at: [111.02,-96.79],
      n: 4,
      deg: 135,
      near: 3,
      color: 'ddd9cf',
      layers: [[-4.5200000000000005,0.385],[-3.9299999999999997,0.044]]
    },
    {
      t: 'turned',
      at: [114.98,-93.93],
      n: 4,
      deg: 135,
      near: 3,
      color: 'ddd9cf',
      layers: [[-4.5200000000000005,0.385],[-3.9299999999999997,0.044]]
    },
    {
      t: 'turned',
      at: [111.02,-93.93],
      n: 4,
      deg: 135,
      near: 3,
      color: 'ddd9cf',
      layers: [[-4.5200000000000005,0.385],[-3.9299999999999997,0.044]]
    },
    { t: 'rods', near: 2, color: '8a8378', lines: [[[113,2.67,-99.32],[113,4.32,-99.32],0.05]] },
    {
      t: 'turned',
      at: [52,-83.44],
      n: 4,
      deg: 135,
      near: 0,
      color: 'ddd9cf',
      layers: [[8.16,3.24],[11.184000000000001,2.7864000000000004],[13.920000000000002,1.4904000000000002],[15.36,0.14400000000000002]]
    },
    {
      t: 'turned',
      at: [52,-81.88],
      n: 4,
      deg: 135,
      near: 2,
      color: 'ddd9cf',
      layers: [[8.16,1.56],[9.6216,1.3416],[10.944,0.7176],[11.64,0.14400000000000002]]
    },
    {
      t: 'turned',
      at: [52,-85],
      n: 4,
      deg: 135,
      near: 2,
      color: 'ddd9cf',
      layers: [[8.16,1.56],[9.6216,1.3416],[10.944,0.7176],[11.64,0.14400000000000002]]
    },
    {
      t: 'turned',
      at: [50.44,-83.44],
      n: 4,
      deg: 135,
      near: 2,
      color: 'ddd9cf',
      layers: [[8.16,1.56],[9.6216,1.3416],[10.944,0.7176],[11.64,0.14400000000000002]]
    },
    {
      t: 'turned',
      at: [53.56,-83.44],
      n: 4,
      deg: 135,
      near: 2,
      color: 'ddd9cf',
      layers: [[8.16,1.56],[9.6216,1.3416],[10.944,0.7176],[11.64,0.14400000000000002]]
    },
    {
      t: 'turned',
      at: [50.2,-81.64],
      n: 4,
      deg: 135,
      near: 3,
      color: 'ddd9cf',
      layers: [[8.16,0.8999999999999999],[9.0168,0.774],[9.792,0.41400000000000003],[10.2,0.14400000000000002]]
    },
    {
      t: 'turned',
      at: [53.8,-81.64],
      n: 4,
      deg: 135,
      near: 3,
      color: 'ddd9cf',
      layers: [[8.16,0.8999999999999999],[9.0168,0.774],[9.792,0.41400000000000003],[10.2,0.14400000000000002]]
    },
    {
      t: 'turned',
      at: [50.2,-85.24],
      n: 4,
      deg: 135,
      near: 3,
      color: 'ddd9cf',
      layers: [[8.16,0.8999999999999999],[9.0168,0.774],[9.792,0.41400000000000003],[10.2,0.14400000000000002]]
    },
    {
      t: 'turned',
      at: [53.8,-85.24],
      n: 4,
      deg: 135,
      near: 3,
      color: 'ddd9cf',
      layers: [[8.16,0.8999999999999999],[9.0168,0.774],[9.792,0.41400000000000003],[10.2,0.14400000000000002]]
    },
    {
      t: 'turned',
      at: [52,-83.44],
      near: 2,
      color: 'ddd9cf',
      layers: [[14.280000000000001,0.6000000000000001],[14.64,1.26],[15.059999999999999,0.8400000000000001],[15.48,0.54],[16.2,0.07200000000000001]]
    },
    {
      t: 'dome',
      at: [52,-79.12],
      near: 2,
      y: 7.390000000000001,
      r: 2.04,
      drum: 0.24,
      wins: 0,
      rise: 1.44,
      shape: 'dome',
      dome: 'ddd9cf',
      color: 'ddd9cf',
      finial: 'spire',
      finialH: 0.6000000000000001
    },
    {
      t: 'dome',
      at: [52,-76.24],
      near: 2,
      y: 7.03,
      r: 1.02,
      drum: 0.12,
      wins: 0,
      rise: 0.72,
      shape: 'dome',
      dome: 'ddd9cf',
      color: 'ddd9cf',
      finial: 'spire',
      finialH: 0.36
    },
    {
      t: 'boxes',
      near: 3,
      color: 'ddd9cf',
      at: [[54.16,7.4,-80.68,0.6000000000000001,0.6000000000000001,0.6000000000000001,90],[49.84,7.4,-80.68,0.6000000000000001,0.6000000000000001,0.6000000000000001,90],[54.16,7.4,-77.56,0.6000000000000001,0.6000000000000001,0.6000000000000001,90],[49.84,7.4,-77.56,0.6000000000000001,0.6000000000000001,0.6000000000000001,90]]
    },
    {
      t: 'turned',
      at: [54.16,-80.68],
      n: 4,
      deg: 135,
      near: 3,
      color: 'ddd9cf',
      layers: [[7.999999999999999,0.42000000000000004],[8.64,0.048]]
    },
    {
      t: 'turned',
      at: [49.84,-80.68],
      n: 4,
      deg: 135,
      near: 3,
      color: 'ddd9cf',
      layers: [[7.999999999999999,0.42000000000000004],[8.64,0.048]]
    },
    {
      t: 'turned',
      at: [54.16,-77.56],
      n: 4,
      deg: 135,
      near: 3,
      color: 'ddd9cf',
      layers: [[7.999999999999999,0.42000000000000004],[8.64,0.048]]
    },
    {
      t: 'turned',
      at: [49.84,-77.56],
      n: 4,
      deg: 135,
      near: 3,
      color: 'ddd9cf',
      layers: [[7.999999999999999,0.42000000000000004],[8.64,0.048]]
    },
    { t: 'rods', near: 2, color: '8a8378', lines: [[[52,15.84,-83.44],[52,17.64,-83.44],0.05]] },
    {
      t: 'turned',
      at: [137.28,-300],
      n: 4,
      deg: 45,
      near: 0,
      color: 'e0bd8c',
      layers: [[22.83,8.370000000000001],[30.642000000000003,7.198200000000001],[37.71,3.8502000000000005],[41.43,0.372]]
    },
    {
      t: 'turned',
      at: [141.31,-300],
      n: 4,
      deg: 45,
      near: 2,
      color: 'e0bd8c',
      layers: [[22.83,4.03],[26.6058,3.4657999999999998],[30.022,1.8538000000000001],[31.82,0.372]]
    },
    {
      t: 'turned',
      at: [133.25,-300],
      n: 4,
      deg: 45,
      near: 2,
      color: 'e0bd8c',
      layers: [[22.83,4.03],[26.6058,3.4657999999999998],[30.022,1.8538000000000001],[31.82,0.372]]
    },
    {
      t: 'turned',
      at: [137.28,-295.97],
      n: 4,
      deg: 45,
      near: 2,
      color: 'e0bd8c',
      layers: [[22.83,4.03],[26.6058,3.4657999999999998],[30.022,1.8538000000000001],[31.82,0.372]]
    },
    {
      t: 'turned',
      at: [137.28,-304.03],
      n: 4,
      deg: 45,
      near: 2,
      color: 'e0bd8c',
      layers: [[22.83,4.03],[26.6058,3.4657999999999998],[30.022,1.8538000000000001],[31.82,0.372]]
    },
    {
      t: 'turned',
      at: [141.93,-295.35],
      n: 4,
      deg: 45,
      near: 3,
      color: 'e0bd8c',
      layers: [[22.83,2.3249999999999997],[25.0434,1.9995],[27.046,1.0695000000000001],[28.1,0.372]]
    },
    {
      t: 'turned',
      at: [141.93,-304.65],
      n: 4,
      deg: 45,
      near: 3,
      color: 'e0bd8c',
      layers: [[22.83,2.3249999999999997],[25.0434,1.9995],[27.046,1.0695000000000001],[28.1,0.372]]
    },
    {
      t: 'turned',
      at: [132.63,-295.35],
      n: 4,
      deg: 45,
      near: 3,
      color: 'e0bd8c',
      layers: [[22.83,2.3249999999999997],[25.0434,1.9995],[27.046,1.0695000000000001],[28.1,0.372]]
    },
    {
      t: 'turned',
      at: [132.63,-304.65],
      n: 4,
      deg: 45,
      near: 3,
      color: 'e0bd8c',
      layers: [[22.83,2.3249999999999997],[25.0434,1.9995],[27.046,1.0695000000000001],[28.1,0.372]]
    },
    {
      t: 'turned',
      at: [137.28,-300],
      near: 2,
      color: 'e0bd8c',
      layers: [[38.64,1.55],[39.57,3.255],[40.655,2.1700000000000004],[41.739999999999995,1.395],[43.6,0.186]]
    },
    {
      t: 'dome',
      at: [148.44,-300],
      near: 1,
      y: 20.919999999999998,
      r: 5.2700000000000005,
      drum: 0.62,
      wins: 0,
      rise: 3.7199999999999998,
      shape: 'dome',
      dome: 'e0bd8c',
      color: 'e0bd8c',
      finial: 'spire',
      finialH: 1.55
    },
    {
      t: 'dome',
      at: [155.88,-300],
      near: 2,
      y: 19.99,
      r: 2.6350000000000002,
      drum: 0.31,
      wins: 0,
      rise: 1.8599999999999999,
      shape: 'dome',
      dome: 'e0bd8c',
      color: 'e0bd8c',
      finial: 'spire',
      finialH: 0.9299999999999999
    },
    {
      t: 'boxes',
      near: 3,
      color: 'e0bd8c',
      at: [[144.41,20.93,-305.58,1.55,1.55,1.55,0],[144.41,20.93,-294.42,1.55,1.55,1.55,0],[152.47,20.93,-305.58,1.55,1.55,1.55,0],[152.47,20.93,-294.42,1.55,1.55,1.55,0]]
    },
    {
      t: 'turned',
      at: [144.41,-305.58],
      n: 4,
      deg: 45,
      near: 3,
      color: 'e0bd8c',
      layers: [[22.48,1.0850000000000002],[24.07,0.124]]
    },
    {
      t: 'turned',
      at: [144.41,-294.42],
      n: 4,
      deg: 45,
      near: 3,
      color: 'e0bd8c',
      layers: [[22.48,1.0850000000000002],[24.07,0.124]]
    },
    {
      t: 'turned',
      at: [152.47,-305.58],
      n: 4,
      deg: 45,
      near: 3,
      color: 'e0bd8c',
      layers: [[22.48,1.0850000000000002],[24.07,0.124]]
    },
    {
      t: 'turned',
      at: [152.47,-294.42],
      n: 4,
      deg: 45,
      near: 3,
      color: 'e0bd8c',
      layers: [[22.48,1.0850000000000002],[24.07,0.124]]
    },
    { t: 'rods', near: 2, color: '8a8378', lines: [[[137.28,42.67,-300],[137.28,47.32000000000001,-300],0.05]] },
    {
      t: 'turned',
      at: [139.44,-279],
      n: 4,
      deg: 45,
      near: 1,
      color: 'ddd9cf',
      layers: [[14.09,3.5100000000000002],[17.366,3.0186],[20.330000000000002,1.6146000000000003],[21.89,0.156]]
    },
    {
      t: 'turned',
      at: [141.13,-279],
      n: 4,
      deg: 45,
      near: 2,
      color: 'ddd9cf',
      layers: [[14.09,1.69],[15.6734,1.4534],[17.106,0.7774000000000001],[17.86,0.156]]
    },
    {
      t: 'turned',
      at: [137.75,-279],
      n: 4,
      deg: 45,
      near: 2,
      color: 'ddd9cf',
      layers: [[14.09,1.69],[15.6734,1.4534],[17.106,0.7774000000000001],[17.86,0.156]]
    },
    {
      t: 'turned',
      at: [139.44,-277.31],
      n: 4,
      deg: 45,
      near: 2,
      color: 'ddd9cf',
      layers: [[14.09,1.69],[15.6734,1.4534],[17.106,0.7774000000000001],[17.86,0.156]]
    },
    {
      t: 'turned',
      at: [139.44,-280.69],
      n: 4,
      deg: 45,
      near: 2,
      color: 'ddd9cf',
      layers: [[14.09,1.69],[15.6734,1.4534],[17.106,0.7774000000000001],[17.86,0.156]]
    },
    {
      t: 'turned',
      at: [141.39,-277.05],
      n: 4,
      deg: 45,
      near: 3,
      color: 'ddd9cf',
      layers: [[14.09,0.975],[15.0182,0.8385],[15.858,0.4485],[16.3,0.156]]
    },
    {
      t: 'turned',
      at: [141.39,-280.95],
      n: 4,
      deg: 45,
      near: 3,
      color: 'ddd9cf',
      layers: [[14.09,0.975],[15.0182,0.8385],[15.858,0.4485],[16.3,0.156]]
    },
    {
      t: 'turned',
      at: [137.49,-277.05],
      n: 4,
      deg: 45,
      near: 3,
      color: 'ddd9cf',
      layers: [[14.09,0.975],[15.0182,0.8385],[15.858,0.4485],[16.3,0.156]]
    },
    {
      t: 'turned',
      at: [137.49,-280.95],
      n: 4,
      deg: 45,
      near: 3,
      color: 'ddd9cf',
      layers: [[14.09,0.975],[15.0182,0.8385],[15.858,0.4485],[16.3,0.156]]
    },
    {
      t: 'turned',
      at: [139.44,-279],
      near: 2,
      color: 'ddd9cf',
      layers: [[20.72,0.65],[21.11,1.365],[21.565,0.9100000000000001],[22.02,0.585],[22.8,0.078]]
    },
    {
      t: 'dome',
      at: [144.12,-279],
      near: 2,
      y: 13.26,
      r: 2.21,
      drum: 0.26,
      wins: 0,
      rise: 1.56,
      shape: 'dome',
      dome: 'ddd9cf',
      color: 'ddd9cf',
      finial: 'spire',
      finialH: 0.65
    },
    {
      t: 'dome',
      at: [147.24,-279],
      near: 2,
      y: 12.870000000000001,
      r: 1.105,
      drum: 0.13,
      wins: 0,
      rise: 0.78,
      shape: 'dome',
      dome: 'ddd9cf',
      color: 'ddd9cf',
      finial: 'spire',
      finialH: 0.39
    },
    {
      t: 'boxes',
      near: 3,
      color: 'ddd9cf',
      at: [[142.43,13.270000000000001,-281.34,0.65,0.65,0.65,0],[142.43,13.270000000000001,-276.66,0.65,0.65,0.65,0],[145.81,13.270000000000001,-281.34,0.65,0.65,0.65,0],[145.81,13.270000000000001,-276.66,0.65,0.65,0.65,0]]
    },
    {
      t: 'turned',
      at: [142.43,-281.34],
      n: 4,
      deg: 45,
      near: 3,
      color: 'ddd9cf',
      layers: [[13.920000000000002,0.45500000000000007],[14.61,0.052000000000000005]]
    },
    {
      t: 'turned',
      at: [142.43,-276.66],
      n: 4,
      deg: 45,
      near: 3,
      color: 'ddd9cf',
      layers: [[13.920000000000002,0.45500000000000007],[14.61,0.052000000000000005]]
    },
    {
      t: 'turned',
      at: [145.81,-281.34],
      n: 4,
      deg: 45,
      near: 3,
      color: 'ddd9cf',
      layers: [[13.920000000000002,0.45500000000000007],[14.61,0.052000000000000005]]
    },
    {
      t: 'turned',
      at: [145.81,-276.66],
      n: 4,
      deg: 45,
      near: 3,
      color: 'ddd9cf',
      layers: [[13.920000000000002,0.45500000000000007],[14.61,0.052000000000000005]]
    },
    { t: 'rods', near: 2, color: '8a8378', lines: [[[139.44,22.41,-279],[139.44,24.360000000000003,-279],0.05]] },
    {
      t: 'turned',
      at: [167.56,-300],
      n: 4,
      deg: 225,
      near: 0,
      color: 'e0bd8c',
      layers: [[13.89,3.5100000000000002],[17.166,3.0186],[20.130000000000003,1.6146000000000003],[21.689999999999998,0.156]]
    },
    {
      t: 'turned',
      at: [165.87,-300],
      n: 4,
      deg: 225,
      near: 2,
      color: 'e0bd8c',
      layers: [[13.89,1.69],[15.4734,1.4534],[16.906,0.7774000000000001],[17.66,0.156]]
    },
    {
      t: 'turned',
      at: [169.25,-300],
      n: 4,
      deg: 225,
      near: 2,
      color: 'e0bd8c',
      layers: [[13.89,1.69],[15.4734,1.4534],[16.906,0.7774000000000001],[17.66,0.156]]
    },
    {
      t: 'turned',
      at: [167.56,-301.69],
      n: 4,
      deg: 225,
      near: 2,
      color: 'e0bd8c',
      layers: [[13.89,1.69],[15.4734,1.4534],[16.906,0.7774000000000001],[17.66,0.156]]
    },
    {
      t: 'turned',
      at: [167.56,-298.31],
      n: 4,
      deg: 225,
      near: 2,
      color: 'e0bd8c',
      layers: [[13.89,1.69],[15.4734,1.4534],[16.906,0.7774000000000001],[17.66,0.156]]
    },
    {
      t: 'turned',
      at: [165.61,-301.95],
      n: 4,
      deg: 225,
      near: 3,
      color: 'e0bd8c',
      layers: [[13.89,0.975],[14.8182,0.8385],[15.658,0.4485],[16.1,0.156]]
    },
    {
      t: 'turned',
      at: [165.61,-298.05],
      n: 4,
      deg: 225,
      near: 3,
      color: 'e0bd8c',
      layers: [[13.89,0.975],[14.8182,0.8385],[15.658,0.4485],[16.1,0.156]]
    },
    {
      t: 'turned',
      at: [169.51,-301.95],
      n: 4,
      deg: 225,
      near: 3,
      color: 'e0bd8c',
      layers: [[13.89,0.975],[14.8182,0.8385],[15.658,0.4485],[16.1,0.156]]
    },
    {
      t: 'turned',
      at: [169.51,-298.05],
      n: 4,
      deg: 225,
      near: 3,
      color: 'e0bd8c',
      layers: [[13.89,0.975],[14.8182,0.8385],[15.658,0.4485],[16.1,0.156]]
    },
    {
      t: 'turned',
      at: [167.56,-300],
      near: 2,
      color: 'e0bd8c',
      layers: [[20.52,0.65],[20.91,1.365],[21.365000000000002,0.9100000000000001],[21.82,0.585],[22.6,0.078]]
    },
    {
      t: 'dome',
      at: [162.88,-300],
      near: 2,
      y: 13.059999999999999,
      r: 2.21,
      drum: 0.26,
      wins: 0,
      rise: 1.56,
      shape: 'dome',
      dome: 'e0bd8c',
      color: 'e0bd8c',
      finial: 'spire',
      finialH: 0.65
    },
    {
      t: 'dome',
      at: [159.76,-300],
      near: 2,
      y: 12.669999999999998,
      r: 1.105,
      drum: 0.13,
      wins: 0,
      rise: 0.78,
      shape: 'dome',
      dome: 'e0bd8c',
      color: 'e0bd8c',
      finial: 'spire',
      finialH: 0.39
    },
    {
      t: 'boxes',
      near: 3,
      color: 'e0bd8c',
      at: [[164.57,13.07,-297.66,0.65,0.65,0.65,180],[164.57,13.07,-302.34,0.65,0.65,0.65,180],[161.19,13.07,-297.66,0.65,0.65,0.65,180],[161.19,13.07,-302.34,0.65,0.65,0.65,180]]
    },
    {
      t: 'turned',
      at: [164.57,-297.66],
      n: 4,
      deg: 225,
      near: 3,
      color: 'e0bd8c',
      layers: [[13.72,0.45500000000000007],[14.41,0.052000000000000005]]
    },
    {
      t: 'turned',
      at: [164.57,-302.34],
      n: 4,
      deg: 225,
      near: 3,
      color: 'e0bd8c',
      layers: [[13.72,0.45500000000000007],[14.41,0.052000000000000005]]
    },
    {
      t: 'turned',
      at: [161.19,-297.66],
      n: 4,
      deg: 225,
      near: 3,
      color: 'e0bd8c',
      layers: [[13.72,0.45500000000000007],[14.41,0.052000000000000005]]
    },
    {
      t: 'turned',
      at: [161.19,-302.34],
      n: 4,
      deg: 225,
      near: 3,
      color: 'e0bd8c',
      layers: [[13.72,0.45500000000000007],[14.41,0.052000000000000005]]
    },
    { t: 'rods', near: 2, color: '8a8378', lines: [[[167.56,22.21,-300],[167.56,24.160000000000004,-300],0.05]] },
    {
      t: 'turned',
      at: [114.68,-314],
      n: 4,
      deg: 45,
      near: 1,
      color: 'ddd9cf',
      layers: [[16.03,2.97],[18.802,2.5542000000000002],[21.310000000000002,1.3662000000000003],[22.630000000000003,0.132]]
    },
    {
      t: 'turned',
      at: [116.11,-314],
      n: 4,
      deg: 45,
      near: 2,
      color: 'ddd9cf',
      layers: [[16.03,1.4300000000000002],[17.369799999999998,1.2298],[18.582,0.6578],[19.22,0.132]]
    },
    {
      t: 'turned',
      at: [113.25,-314],
      n: 4,
      deg: 45,
      near: 2,
      color: 'ddd9cf',
      layers: [[16.03,1.4300000000000002],[17.369799999999998,1.2298],[18.582,0.6578],[19.22,0.132]]
    },
    {
      t: 'turned',
      at: [114.68,-312.57],
      n: 4,
      deg: 45,
      near: 2,
      color: 'ddd9cf',
      layers: [[16.03,1.4300000000000002],[17.369799999999998,1.2298],[18.582,0.6578],[19.22,0.132]]
    },
    {
      t: 'turned',
      at: [114.68,-315.43],
      n: 4,
      deg: 45,
      near: 2,
      color: 'ddd9cf',
      layers: [[16.03,1.4300000000000002],[17.369799999999998,1.2298],[18.582,0.6578],[19.22,0.132]]
    },
    {
      t: 'turned',
      at: [116.33,-312.35],
      n: 4,
      deg: 45,
      near: 3,
      color: 'ddd9cf',
      layers: [[16.03,0.825],[16.8154,0.7095],[17.526,0.37950000000000006],[17.9,0.132]]
    },
    {
      t: 'turned',
      at: [116.33,-315.65],
      n: 4,
      deg: 45,
      near: 3,
      color: 'ddd9cf',
      layers: [[16.03,0.825],[16.8154,0.7095],[17.526,0.37950000000000006],[17.9,0.132]]
    },
    {
      t: 'turned',
      at: [113.03,-312.35],
      n: 4,
      deg: 45,
      near: 3,
      color: 'ddd9cf',
      layers: [[16.03,0.825],[16.8154,0.7095],[17.526,0.37950000000000006],[17.9,0.132]]
    },
    {
      t: 'turned',
      at: [113.03,-315.65],
      n: 4,
      deg: 45,
      near: 3,
      color: 'ddd9cf',
      layers: [[16.03,0.825],[16.8154,0.7095],[17.526,0.37950000000000006],[17.9,0.132]]
    },
    {
      t: 'turned',
      at: [114.68,-314],
      near: 2,
      color: 'ddd9cf',
      layers: [[21.64,0.55],[21.97,1.155],[22.355,0.77],[22.740000000000002,0.495],[23.4,0.066]]
    },
    {
      t: 'dome',
      at: [118.64,-314],
      near: 2,
      y: 15.32,
      r: 1.87,
      drum: 0.22,
      wins: 0,
      rise: 1.3199999999999998,
      shape: 'dome',
      dome: 'ddd9cf',
      color: 'ddd9cf',
      finial: 'spire',
      finialH: 0.55
    },
    {
      t: 'dome',
      at: [121.28,-314],
      near: 2,
      y: 14.989999999999998,
      r: 0.935,
      drum: 0.11,
      wins: 0,
      rise: 0.6599999999999999,
      shape: 'dome',
      dome: 'ddd9cf',
      color: 'ddd9cf',
      finial: 'spire',
      finialH: 0.32999999999999996
    },
    {
      t: 'boxes',
      near: 3,
      color: 'ddd9cf',
      at: [[117.21,15.330000000000002,-315.98,0.55,0.55,0.55,0],[117.21,15.330000000000002,-312.02,0.55,0.55,0.55,0],[120.07,15.330000000000002,-315.98,0.55,0.55,0.55,0],[120.07,15.330000000000002,-312.02,0.55,0.55,0.55,0]]
    },
    { t: 'turned', at: [117.21,-315.98], n: 4, deg: 45, near: 3, color: 'ddd9cf', layers: [[15.88,0.385],[16.47,0.044]] },
    { t: 'turned', at: [117.21,-312.02], n: 4, deg: 45, near: 3, color: 'ddd9cf', layers: [[15.88,0.385],[16.47,0.044]] },
    { t: 'turned', at: [120.07,-315.98], n: 4, deg: 45, near: 3, color: 'ddd9cf', layers: [[15.88,0.385],[16.47,0.044]] },
    { t: 'turned', at: [120.07,-312.02], n: 4, deg: 45, near: 3, color: 'ddd9cf', layers: [[15.88,0.385],[16.47,0.044]] },
    { t: 'rods', near: 2, color: '8a8378', lines: [[[114.68,23.07,-314],[114.68,24.72,-314],0.05]] },
    {
      t: 'turned',
      at: [114.68,-287],
      n: 4,
      deg: 45,
      near: 1,
      color: 'ddd9cf',
      layers: [[18.23,2.97],[21.002000000000002,2.5542000000000002],[23.509999999999998,1.3662000000000003],[24.83,0.132]]
    },
    {
      t: 'turned',
      at: [116.11,-287],
      n: 4,
      deg: 45,
      near: 2,
      color: 'ddd9cf',
      layers: [[18.23,1.4300000000000002],[19.5698,1.2298],[20.782,0.6578],[21.42,0.132]]
    },
    {
      t: 'turned',
      at: [113.25,-287],
      n: 4,
      deg: 45,
      near: 2,
      color: 'ddd9cf',
      layers: [[18.23,1.4300000000000002],[19.5698,1.2298],[20.782,0.6578],[21.42,0.132]]
    },
    {
      t: 'turned',
      at: [114.68,-285.57],
      n: 4,
      deg: 45,
      near: 2,
      color: 'ddd9cf',
      layers: [[18.23,1.4300000000000002],[19.5698,1.2298],[20.782,0.6578],[21.42,0.132]]
    },
    {
      t: 'turned',
      at: [114.68,-288.43],
      n: 4,
      deg: 45,
      near: 2,
      color: 'ddd9cf',
      layers: [[18.23,1.4300000000000002],[19.5698,1.2298],[20.782,0.6578],[21.42,0.132]]
    },
    {
      t: 'turned',
      at: [116.33,-285.35],
      n: 4,
      deg: 45,
      near: 3,
      color: 'ddd9cf',
      layers: [[18.23,0.825],[19.0154,0.7095],[19.726,0.37950000000000006],[20.1,0.132]]
    },
    {
      t: 'turned',
      at: [116.33,-288.65],
      n: 4,
      deg: 45,
      near: 3,
      color: 'ddd9cf',
      layers: [[18.23,0.825],[19.0154,0.7095],[19.726,0.37950000000000006],[20.1,0.132]]
    },
    {
      t: 'turned',
      at: [113.03,-285.35],
      n: 4,
      deg: 45,
      near: 3,
      color: 'ddd9cf',
      layers: [[18.23,0.825],[19.0154,0.7095],[19.726,0.37950000000000006],[20.1,0.132]]
    },
    {
      t: 'turned',
      at: [113.03,-288.65],
      n: 4,
      deg: 45,
      near: 3,
      color: 'ddd9cf',
      layers: [[18.23,0.825],[19.0154,0.7095],[19.726,0.37950000000000006],[20.1,0.132]]
    },
    {
      t: 'turned',
      at: [114.68,-287],
      near: 2,
      color: 'ddd9cf',
      layers: [[23.84,0.55],[24.17,1.155],[24.555,0.77],[24.939999999999998,0.495],[25.6,0.066]]
    },
    {
      t: 'dome',
      at: [118.64,-287],
      near: 2,
      y: 17.52,
      r: 1.87,
      drum: 0.22,
      wins: 0,
      rise: 1.3199999999999998,
      shape: 'dome',
      dome: 'ddd9cf',
      color: 'ddd9cf',
      finial: 'spire',
      finialH: 0.55
    },
    {
      t: 'dome',
      at: [121.28,-287],
      near: 2,
      y: 17.189999999999998,
      r: 0.935,
      drum: 0.11,
      wins: 0,
      rise: 0.6599999999999999,
      shape: 'dome',
      dome: 'ddd9cf',
      color: 'ddd9cf',
      finial: 'spire',
      finialH: 0.32999999999999996
    },
    {
      t: 'boxes',
      near: 3,
      color: 'ddd9cf',
      at: [[117.21,17.53,-288.98,0.55,0.55,0.55,0],[117.21,17.53,-285.02,0.55,0.55,0.55,0],[120.07,17.53,-288.98,0.55,0.55,0.55,0],[120.07,17.53,-285.02,0.55,0.55,0.55,0]]
    },
    {
      t: 'turned',
      at: [117.21,-288.98],
      n: 4,
      deg: 45,
      near: 3,
      color: 'ddd9cf',
      layers: [[18.080000000000002,0.385],[18.67,0.044]]
    },
    {
      t: 'turned',
      at: [117.21,-285.02],
      n: 4,
      deg: 45,
      near: 3,
      color: 'ddd9cf',
      layers: [[18.080000000000002,0.385],[18.67,0.044]]
    },
    {
      t: 'turned',
      at: [120.07,-288.98],
      n: 4,
      deg: 45,
      near: 3,
      color: 'ddd9cf',
      layers: [[18.080000000000002,0.385],[18.67,0.044]]
    },
    {
      t: 'turned',
      at: [120.07,-285.02],
      n: 4,
      deg: 45,
      near: 3,
      color: 'ddd9cf',
      layers: [[18.080000000000002,0.385],[18.67,0.044]]
    },
    { t: 'rods', near: 2, color: '8a8378', lines: [[[114.68,25.27,-287],[114.68,26.92,-287],0.05]] },
    { t: 'wall', path: [[-57,-20],[-41,-38]], y: -1, h: 10.5, thick: 1.3, color: 'd9d5cb' },
    {
      t: 'wall',
      path: [[-57,-20],[-41,-38]],
      near: 2,
      y: 9.2,
      h: 0.35,
      thick: 1.16,
      color: 'd9d5cb',
      crenel: { w: 0.75, gap: 0.35, h: 0.95, t: 0.4, style: 'pointed' }
    },
    {
      t: 'wall',
      path: [[-41,-38],[-12,-46]],
      y: 0.20000000000000018,
      h: 10.424999999999999,
      thick: 1.3,
      color: 'd9d5cb'
    },
    {
      t: 'wall',
      path: [[-41,-38],[-12,-46]],
      near: 2,
      y: 10.325,
      h: 0.35,
      thick: 1.16,
      color: 'd9d5cb',
      crenel: { w: 0.75, gap: 0.35, h: 0.95, t: 0.4, style: 'pointed' }
    },
    { t: 'wall', path: [[-12,-46],[14,-44]], y: 1, h: 9.825, thick: 1.3, color: 'd9d5cb' },
    {
      t: 'wall',
      path: [[-12,-46],[14,-44]],
      near: 2,
      y: 10.524999999999999,
      h: 0.35,
      thick: 1.16,
      color: 'd9d5cb',
      crenel: { w: 0.75, gap: 0.35, h: 0.95, t: 0.4, style: 'pointed' }
    },
    { t: 'wall', path: [[14,-44],[26,-30]], y: -2.4, h: 12.149999999999999, thick: 1.3, color: 'd9d5cb' },
    {
      t: 'wall',
      path: [[14,-44],[26,-30]],
      near: 2,
      y: 9.449999999999998,
      h: 0.35,
      thick: 1.16,
      color: 'd9d5cb',
      crenel: { w: 0.75, gap: 0.35, h: 0.95, t: 0.4, style: 'pointed' }
    },
    { t: 'wall', path: [[26,-30],[24,-10]], y: -7.6, h: 13.5, thick: 1.3, color: 'd9d5cb' },
    {
      t: 'wall',
      path: [[26,-30],[24,-10]],
      near: 2,
      y: 5.6000000000000005,
      h: 0.35,
      thick: 1.16,
      color: 'd9d5cb',
      crenel: { w: 0.75, gap: 0.35, h: 0.95, t: 0.4, style: 'pointed' }
    },
    { t: 'wall', path: [[24,-10],[10,12]], y: -10.1, h: 11.475, thick: 1.3, color: 'd9d5cb' },
    {
      t: 'wall',
      path: [[24,-10],[10,12]],
      near: 2,
      y: 1.075,
      h: 0.35,
      thick: 1.16,
      color: 'd9d5cb',
      crenel: { w: 0.75, gap: 0.35, h: 0.95, t: 0.4, style: 'pointed' }
    },
    { t: 'wall', path: [[10,12],[-7,24]], y: -11.1, h: 10.35, thick: 1.3, color: 'd9d5cb' },
    {
      t: 'wall',
      path: [[10,12],[-7,24]],
      near: 2,
      y: -1.05,
      h: 0.35,
      thick: 1.16,
      color: 'd9d5cb',
      crenel: { w: 0.75, gap: 0.35, h: 0.95, t: 0.4, style: 'pointed' }
    },
    { t: 'wall', path: [[-7,24],[-23,36]], y: -11.1, h: 9.6, thick: 1.3, color: 'd9d5cb' },
    {
      t: 'wall',
      path: [[-7,24],[-23,36]],
      near: 2,
      y: -1.8,
      h: 0.35,
      thick: 1.16,
      color: 'd9d5cb',
      crenel: { w: 0.75, gap: 0.35, h: 0.95, t: 0.4, style: 'pointed' }
    },
    { t: 'wall', path: [[-23,36],[-49,34]], y: -11.1, h: 14.924999999999999, thick: 1.3, color: 'd9d5cb' },
    {
      t: 'wall',
      path: [[-23,36],[-49,34]],
      near: 2,
      y: 3.5249999999999995,
      h: 0.35,
      thick: 1.16,
      color: 'd9d5cb',
      crenel: { w: 0.75, gap: 0.35, h: 0.95, t: 0.4, style: 'pointed' }
    },
    { t: 'wall', path: [[-49,34],[-60,10]], y: -4, h: 11.85, thick: 1.3, color: 'd9d5cb' },
    {
      t: 'wall',
      path: [[-49,34],[-60,10]],
      near: 2,
      y: 7.55,
      h: 0.35,
      thick: 1.16,
      color: 'd9d5cb',
      crenel: { w: 0.75, gap: 0.35, h: 0.95, t: 0.4, style: 'pointed' }
    },
    { t: 'wall', path: [[-60,10],[-57,-20]], y: -1, h: 9.6, thick: 1.3, color: 'd9d5cb' },
    {
      t: 'wall',
      path: [[-60,10],[-57,-20]],
      near: 2,
      y: 8.299999999999999,
      h: 0.35,
      thick: 1.16,
      color: 'd9d5cb',
      crenel: { w: 0.75, gap: 0.35, h: 0.95, t: 0.4, style: 'pointed' }
    },
    { t: 'wall', path: [[100,-330],[100,-266]], y: 4, h: 14.3, thick: 1.3, color: 'd9d5cb' },
    {
      t: 'wall',
      path: [[100,-330],[100,-266]],
      near: 2,
      y: 18,
      h: 0.35,
      thick: 1.16,
      color: 'd9d5cb',
      crenel: { w: 0.75, gap: 0.35, h: 0.95, t: 0.4, style: 'pointed' }
    },
    { t: 'wall', path: [[100,-266],[180,-266]], y: -2, h: 18.8, thick: 1.3, color: 'd9d5cb' },
    {
      t: 'wall',
      path: [[100,-266],[180,-266]],
      near: 2,
      y: 16.5,
      h: 0.35,
      thick: 1.16,
      color: 'd9d5cb',
      crenel: { w: 0.75, gap: 0.35, h: 0.95, t: 0.4, style: 'pointed' }
    },
    { t: 'wall', path: [[180,-266],[183,-332]], y: -2, h: 10.25, thick: 1.3, color: 'd9d5cb' },
    {
      t: 'wall',
      path: [[180,-266],[183,-332]],
      near: 2,
      y: 7.95,
      h: 0.35,
      thick: 1.16,
      color: 'd9d5cb',
      crenel: { w: 0.75, gap: 0.35, h: 0.95, t: 0.4, style: 'pointed' }
    },
    { t: 'wall', path: [[183,-332],[100,-330]], y: -1.4, h: 13.850000000000001, thick: 1.3, color: 'd9d5cb' },
    {
      t: 'wall',
      path: [[183,-332],[100,-330]],
      near: 2,
      y: 12.15,
      h: 0.35,
      thick: 1.16,
      color: 'd9d5cb',
      crenel: { w: 0.75, gap: 0.35, h: 0.95, t: 0.4, style: 'pointed' }
    },
    {
      t: 'turned',
      at: [-57,-20],
      near: 1,
      color: 'd9d5cb',
      layers: [[-3,3.4560000000000004],[7.960000000000001,3.2],[8.032,3.3600000000000003],[11.2,3.2640000000000002],[11.219999999999999,0.96]]
    },
    {
      t: 'turned',
      at: [-60,10],
      near: 1,
      color: 'd9d5cb',
      layers: [[-3,3.4560000000000004],[7.960000000000001,3.2],[8.032,3.3600000000000003],[11.2,3.2640000000000002],[11.219999999999999,0.96]]
    },
    {
      t: 'turned',
      at: [-49,34],
      near: 1,
      color: 'd9d5cb',
      layers: [[-6,3.672],[5.4,3.4],[5.48,3.57],[9,3.468],[9.02,1.02]]
    },
    {
      t: 'turned',
      at: [10,12],
      near: 1,
      color: 'd9d5cb',
      layers: [[-12.1,3.672],[-0.14999999999999947,3.4],[-0.05999999999999872,3.57],[3.9000000000000004,3.468],[3.9200000000000004,1.02]]
    },
    {
      t: 'turned',
      at: [26,-30],
      near: 1,
      color: 'd9d5cb',
      layers: [[-4.4,3.672],[7,3.4],[7.08,3.57],[10.6,3.468],[10.62,1.02]]
    },
    {
      t: 'turned',
      at: [100,-330],
      near: 1,
      color: 'd9d5cb',
      layers: [[2,3.8880000000000003],[13.620000000000001,3.6],[13.704,3.7800000000000002],[17.4,3.672],[17.419999999999998,1.08]]
    },
    {
      t: 'turned',
      at: [100,-266],
      near: 1,
      color: 'd9d5cb',
      layers: [[8,3.8880000000000003],[19.62,3.6],[19.704,3.7800000000000002],[23.4,3.672],[23.419999999999998,1.08]]
    },
    {
      t: 'turned',
      at: [180,-266],
      near: 1,
      color: 'd9d5cb',
      layers: [[-4,3.8880000000000003],[7.620000000000001,3.6],[7.704000000000001,3.7800000000000002],[11.4,3.672],[11.42,1.08]]
    },
    {
      t: 'turned',
      at: [183,-332],
      near: 1,
      color: 'd9d5cb',
      layers: [[-3.4,3.8880000000000003],[8.22,3.6],[8.304,3.7800000000000002],[12,3.672],[12.02,1.08]]
    },
    {
      t: 'boxes',
      near: 2,
      color: 'cfc9bb',
      at: [[-53.55714285714286,1.4714285714285715,-18.271428571428572,2.5,5.7,2.6,-50.64054943215682]]
    },
    {
      t: 'turned',
      at: [-53.55714285714286,-18.271428571428572],
      n: 4,
      deg: -5.640549432156817,
      near: 1,
      color: '9a9389',
      layers: [[7.151428571428572,1.55],[9.709428571428571,0.04]]
    },
    {
      t: 'turned',
      at: [-53.55714285714286,-18.271428571428572],
      n: 4,
      deg: -5.640549432156817,
      near: 2,
      color: '9a9389',
      layers: [[7.151428571428572,1.66],[8.57542857142857,1.24],[9.871428571428572,0.05]]
    },
    {
      t: 'boxes',
      near: 2,
      color: 'cfc9bb',
      at: [[-51.471428571428575,1.6142857142857148,-20.814285714285713,2.5,5.7,2.6,-50.64054943215682]]
    },
    {
      t: 'turned',
      at: [-51.471428571428575,-20.814285714285713],
      n: 4,
      deg: -5.640549432156817,
      near: 1,
      color: '9a9389',
      layers: [[7.294285714285715,1.55],[9.852285714285715,0.04]]
    },
    {
      t: 'turned',
      at: [-51.471428571428575,-20.814285714285713],
      n: 4,
      deg: -5.640549432156817,
      near: 2,
      color: '9a9389',
      layers: [[7.294285714285715,1.66],[8.718285714285715,1.24],[10.014285714285716,0.05]]
    },
    {
      t: 'boxes',
      near: 2,
      color: 'cfc9bb',
      at: [[-49.385714285714286,1.7571428571428571,-23.357142857142854,2.5,5.7,2.6,-50.64054943215682]]
    },
    {
      t: 'turned',
      at: [-49.385714285714286,-23.357142857142854],
      n: 4,
      deg: -5.640549432156817,
      near: 1,
      color: '9a9389',
      layers: [[7.437142857142858,1.55],[9.995142857142858,0.04]]
    },
    {
      t: 'turned',
      at: [-49.385714285714286,-23.357142857142854],
      n: 4,
      deg: -5.640549432156817,
      near: 2,
      color: '9a9389',
      layers: [[7.437142857142858,1.66],[8.861142857142857,1.24],[10.157142857142858,0.05]]
    },
    { t: 'boxes', near: 2, color: 'cfc9bb', at: [[-47.3,1.9000000000000004,-25.9,2.5,5.7,2.6,-50.64054943215682]] },
    {
      t: 'turned',
      at: [-47.3,-25.9],
      n: 4,
      deg: -5.640549432156817,
      near: 1,
      color: '9a9389',
      layers: [[7.580000000000001,1.55],[10.138000000000002,0.04]]
    },
    {
      t: 'turned',
      at: [-47.3,-25.9],
      n: 4,
      deg: -5.640549432156817,
      near: 2,
      color: '9a9389',
      layers: [[7.580000000000001,1.66],[9.004000000000001,1.24],[10.3,0.05]]
    },
    {
      t: 'boxes',
      near: 2,
      color: 'cfc9bb',
      at: [[-45.214285714285715,2.0428571428571436,-28.442857142857143,2.5,5.7,2.6,-50.64054943215682]]
    },
    {
      t: 'turned',
      at: [-45.214285714285715,-28.442857142857143],
      n: 4,
      deg: -5.640549432156817,
      near: 1,
      color: '9a9389',
      layers: [[7.722857142857144,1.55],[10.280857142857144,0.04]]
    },
    {
      t: 'turned',
      at: [-45.214285714285715,-28.442857142857143],
      n: 4,
      deg: -5.640549432156817,
      near: 2,
      color: '9a9389',
      layers: [[7.722857142857144,1.66],[9.146857142857144,1.24],[10.442857142857143,0.05]]
    },
    {
      t: 'boxes',
      near: 2,
      color: 'cfc9bb',
      at: [[-43.12857142857143,2.185714285714286,-30.985714285714284,2.5,5.7,2.6,-50.64054943215682]]
    },
    {
      t: 'turned',
      at: [-43.12857142857143,-30.985714285714284],
      n: 4,
      deg: -5.640549432156817,
      near: 1,
      color: '9a9389',
      layers: [[7.8657142857142865,1.55],[10.423714285714286,0.04]]
    },
    {
      t: 'turned',
      at: [-43.12857142857143,-30.985714285714284],
      n: 4,
      deg: -5.640549432156817,
      near: 2,
      color: '9a9389',
      layers: [[7.8657142857142865,1.66],[9.289714285714286,1.24],[10.585714285714285,0.05]]
    },
    {
      t: 'boxes',
      near: 2,
      color: 'cfc9bb',
      at: [[-41.042857142857144,2.328571428571429,-33.528571428571425,2.5,5.7,2.6,-50.64054943215682]]
    },
    {
      t: 'turned',
      at: [-41.042857142857144,-33.528571428571425],
      n: 4,
      deg: -5.640549432156817,
      near: 1,
      color: '9a9389',
      layers: [[8.008571428571429,1.55],[10.566571428571429,0.04]]
    },
    {
      t: 'turned',
      at: [-41.042857142857144,-33.528571428571425],
      n: 4,
      deg: -5.640549432156817,
      near: 2,
      color: '9a9389',
      layers: [[8.008571428571429,1.66],[9.432571428571428,1.24],[10.72857142857143,0.05]]
    },
    { t: 'boxes', near: 2, color: 'cfc9bb', at: [[-35.5,2.4625000000000004,-37.0125,2.5,5.7,2.6,-15.376251248826193]] },
    {
      t: 'turned',
      at: [-35.5,-37.0125],
      n: 4,
      deg: 29.623748751173807,
      near: 1,
      color: '9a9389',
      layers: [[8.142500000000002,1.55],[10.700500000000002,0.04]]
    },
    {
      t: 'turned',
      at: [-35.5,-37.0125],
      n: 4,
      deg: 29.623748751173807,
      near: 2,
      color: '9a9389',
      layers: [[8.142500000000002,1.66],[9.566500000000001,1.24],[10.8625,0.05]]
    },
    { t: 'boxes', near: 2, color: 'cfc9bb', at: [[-32.5,2.5875000000000004,-37.8375,2.5,5.7,2.6,-15.376251248826193]] },
    {
      t: 'turned',
      at: [-32.5,-37.8375],
      n: 4,
      deg: 29.623748751173807,
      near: 1,
      color: '9a9389',
      layers: [[8.267500000000002,1.55],[10.825500000000002,0.04]]
    },
    {
      t: 'turned',
      at: [-32.5,-37.8375],
      n: 4,
      deg: 29.623748751173807,
      near: 2,
      color: '9a9389',
      layers: [[8.267500000000002,1.66],[9.691500000000001,1.24],[10.9875,0.05]]
    },
    { t: 'boxes', near: 2, color: 'cfc9bb', at: [[-29.5,2.7125000000000004,-38.6625,2.5,5.7,2.6,-15.376251248826193]] },
    {
      t: 'turned',
      at: [-29.5,-38.6625],
      n: 4,
      deg: 29.623748751173807,
      near: 1,
      color: '9a9389',
      layers: [[8.392500000000002,1.55],[10.950500000000002,0.04]]
    },
    {
      t: 'turned',
      at: [-29.5,-38.6625],
      n: 4,
      deg: 29.623748751173807,
      near: 2,
      color: '9a9389',
      layers: [[8.392500000000002,1.66],[9.816500000000001,1.24],[11.1125,0.05]]
    },
    {
      t: 'boxes',
      near: 2,
      color: 'cfc9bb',
      at: [[-26.5,2.8375000000000004,-39.487500000000004,2.5,5.7,2.6,-15.376251248826193]]
    },
    {
      t: 'turned',
      at: [-26.5,-39.487500000000004],
      n: 4,
      deg: 29.623748751173807,
      near: 1,
      color: '9a9389',
      layers: [[8.517500000000002,1.55],[11.075500000000002,0.04]]
    },
    {
      t: 'turned',
      at: [-26.5,-39.487500000000004],
      n: 4,
      deg: 29.623748751173807,
      near: 2,
      color: '9a9389',
      layers: [[8.517500000000002,1.66],[9.941500000000001,1.24],[11.2375,0.05]]
    },
    { t: 'boxes', near: 2, color: 'cfc9bb', at: [[-23.5,2.9625000000000004,-40.3125,2.5,5.7,2.6,-15.376251248826193]] },
    {
      t: 'turned',
      at: [-23.5,-40.3125],
      n: 4,
      deg: 29.623748751173807,
      near: 1,
      color: '9a9389',
      layers: [[8.642500000000002,1.55],[11.200500000000002,0.04]]
    },
    {
      t: 'turned',
      at: [-23.5,-40.3125],
      n: 4,
      deg: 29.623748751173807,
      near: 2,
      color: '9a9389',
      layers: [[8.642500000000002,1.66],[10.066500000000001,1.24],[11.3625,0.05]]
    },
    { t: 'boxes', near: 2, color: 'cfc9bb', at: [[-20.5,3.0875000000000004,-41.1375,2.5,5.7,2.6,-15.376251248826193]] },
    {
      t: 'turned',
      at: [-20.5,-41.1375],
      n: 4,
      deg: 29.623748751173807,
      near: 1,
      color: '9a9389',
      layers: [[8.767500000000002,1.55],[11.325500000000002,0.04]]
    },
    {
      t: 'turned',
      at: [-20.5,-41.1375],
      n: 4,
      deg: 29.623748751173807,
      near: 2,
      color: '9a9389',
      layers: [[8.767500000000002,1.66],[10.191500000000001,1.24],[11.4875,0.05]]
    },
    {
      t: 'boxes',
      near: 2,
      color: 'cfc9bb',
      at: [[-17.5,3.2125000000000004,-41.962500000000006,2.5,5.7,2.6,-15.376251248826193]]
    },
    {
      t: 'turned',
      at: [-17.5,-41.962500000000006],
      n: 4,
      deg: 29.623748751173807,
      near: 1,
      color: '9a9389',
      layers: [[8.892500000000002,1.55],[11.450500000000002,0.04]]
    },
    {
      t: 'turned',
      at: [-17.5,-41.962500000000006],
      n: 4,
      deg: 29.623748751173807,
      near: 2,
      color: '9a9389',
      layers: [[8.892500000000002,1.66],[10.316500000000001,1.24],[11.6125,0.05]]
    },
    { t: 'boxes', near: 2, color: 'cfc9bb', at: [[-14.5,3.3375000000000004,-42.7875,2.5,5.7,2.6,-15.376251248826193]] },
    {
      t: 'turned',
      at: [-14.5,-42.7875],
      n: 4,
      deg: 29.623748751173807,
      near: 1,
      color: '9a9389',
      layers: [[9.017500000000002,1.55],[11.575500000000002,0.04]]
    },
    {
      t: 'turned',
      at: [-14.5,-42.7875],
      n: 4,
      deg: 29.623748751173807,
      near: 2,
      color: '9a9389',
      layers: [[9.017500000000002,1.66],[10.441500000000001,1.24],[11.7375,0.05]]
    },
    {
      t: 'boxes',
      near: 2,
      color: 'cfc9bb',
      at: [[-7.5,3.371428571428572,-43.16428571428571,2.5,5.7,2.6,5.169827887557854]]
    },
    {
      t: 'turned',
      at: [-7.5,-43.16428571428571],
      n: 4,
      deg: 50.16982788755785,
      near: 1,
      color: '9a9389',
      layers: [[9.051428571428573,1.55],[11.609428571428573,0.04]]
    },
    {
      t: 'turned',
      at: [-7.5,-43.16428571428571],
      n: 4,
      deg: 50.16982788755785,
      near: 2,
      color: '9a9389',
      layers: [[9.051428571428573,1.66],[10.475428571428573,1.24],[11.771428571428572,0.05]]
    },
    {
      t: 'boxes',
      near: 2,
      color: 'cfc9bb',
      at: [[-4.5,3.314285714285715,-42.89285714285714,2.5,5.7,2.6,5.169827887557854]]
    },
    {
      t: 'turned',
      at: [-4.5,-42.89285714285714],
      n: 4,
      deg: 50.16982788755785,
      near: 1,
      color: '9a9389',
      layers: [[8.994285714285716,1.55],[11.552285714285716,0.04]]
    },
    {
      t: 'turned',
      at: [-4.5,-42.89285714285714],
      n: 4,
      deg: 50.16982788755785,
      near: 2,
      color: '9a9389',
      layers: [[8.994285714285716,1.66],[10.418285714285716,1.24],[11.714285714285715,0.05]]
    },
    {
      t: 'boxes',
      near: 2,
      color: 'cfc9bb',
      at: [[-1.5,3.257142857142857,-42.62142857142857,2.5,5.7,2.6,5.169827887557854]]
    },
    {
      t: 'turned',
      at: [-1.5,-42.62142857142857],
      n: 4,
      deg: 50.16982788755785,
      near: 1,
      color: '9a9389',
      layers: [[8.937142857142858,1.55],[11.495142857142858,0.04]]
    },
    {
      t: 'turned',
      at: [-1.5,-42.62142857142857],
      n: 4,
      deg: 50.16982788755785,
      near: 2,
      color: '9a9389',
      layers: [[8.937142857142858,1.66],[10.361142857142857,1.24],[11.657142857142858,0.05]]
    },
    { t: 'boxes', near: 2, color: 'cfc9bb', at: [[1.5,3.2,-42.349999999999994,2.5,5.7,2.6,5.169827887557854]] },
    {
      t: 'turned',
      at: [1.5,-42.349999999999994],
      n: 4,
      deg: 50.16982788755785,
      near: 1,
      color: '9a9389',
      layers: [[8.88,1.55],[11.438,0.04]]
    },
    {
      t: 'turned',
      at: [1.5,-42.349999999999994],
      n: 4,
      deg: 50.16982788755785,
      near: 2,
      color: '9a9389',
      layers: [[8.88,1.66],[10.304,1.24],[11.600000000000001,0.05]]
    },
    {
      t: 'boxes',
      near: 2,
      color: 'cfc9bb',
      at: [[4.500000000000002,3.1428571428571432,-42.07857142857143,2.5,5.7,2.6,5.169827887557854]]
    },
    {
      t: 'turned',
      at: [4.500000000000002,-42.07857142857143],
      n: 4,
      deg: 50.16982788755785,
      near: 1,
      color: '9a9389',
      layers: [[8.822857142857144,1.55],[11.380857142857144,0.04]]
    },
    {
      t: 'turned',
      at: [4.500000000000002,-42.07857142857143],
      n: 4,
      deg: 50.16982788755785,
      near: 2,
      color: '9a9389',
      layers: [[8.822857142857144,1.66],[10.246857142857143,1.24],[11.542857142857144,0.05]]
    },
    {
      t: 'boxes',
      near: 2,
      color: 'cfc9bb',
      at: [[7.5,3.0857142857142854,-41.80714285714286,2.5,5.7,2.6,5.169827887557854]]
    },
    {
      t: 'turned',
      at: [7.5,-41.80714285714286],
      n: 4,
      deg: 50.16982788755785,
      near: 1,
      color: '9a9389',
      layers: [[8.765714285714285,1.55],[11.323714285714285,0.04]]
    },
    {
      t: 'turned',
      at: [7.5,-41.80714285714286],
      n: 4,
      deg: 50.16982788755785,
      near: 2,
      color: '9a9389',
      layers: [[8.765714285714285,1.66],[10.189714285714285,1.24],[11.485714285714286,0.05]]
    },
    {
      t: 'boxes',
      near: 2,
      color: 'cfc9bb',
      at: [[10.5,3.0285714285714285,-41.535714285714285,2.5,5.7,2.6,5.169827887557854]]
    },
    {
      t: 'turned',
      at: [10.5,-41.535714285714285],
      n: 4,
      deg: 50.16982788755785,
      near: 1,
      color: '9a9389',
      layers: [[8.708571428571428,1.55],[11.266571428571428,0.04]]
    },
    {
      t: 'turned',
      at: [10.5,-41.535714285714285],
      n: 4,
      deg: 50.16982788755785,
      near: 2,
      color: '9a9389',
      layers: [[8.708571428571428,1.66],[10.132571428571428,1.24],[11.428571428571429,0.05]]
    },
    {
      t: 'boxes',
      near: 2,
      color: 'cfc9bb',
      at: [[-56.07142857142857,1.3857142857142861,-12.428571428571429,2.5,5.7,2.6,92.60256220249981]]
    },
    {
      t: 'turned',
      at: [-56.07142857142857,-12.428571428571429],
      n: 4,
      deg: 137.60256220249983,
      near: 1,
      color: '9a9389',
      layers: [[7.065714285714287,1.55],[9.623714285714286,0.04]]
    },
    {
      t: 'turned',
      at: [-56.07142857142857,-12.428571428571429],
      n: 4,
      deg: 137.60256220249983,
      near: 2,
      color: '9a9389',
      layers: [[7.065714285714287,1.66],[8.489714285714285,1.24],[9.785714285714286,0.05]]
    },
    {
      t: 'boxes',
      near: 2,
      color: 'cfc9bb',
      at: [[-56.214285714285715,1.3571428571428577,-9.285714285714285,2.5,5.7,2.6,92.60256220249981]]
    },
    {
      t: 'turned',
      at: [-56.214285714285715,-9.285714285714285],
      n: 4,
      deg: 137.60256220249983,
      near: 1,
      color: '9a9389',
      layers: [[7.037142857142858,1.55],[9.595142857142857,0.04]]
    },
    {
      t: 'turned',
      at: [-56.214285714285715,-9.285714285714285],
      n: 4,
      deg: 137.60256220249983,
      near: 2,
      color: '9a9389',
      layers: [[7.037142857142858,1.66],[8.461142857142857,1.24],[9.757142857142858,0.05]]
    },
    {
      t: 'boxes',
      near: 2,
      color: 'cfc9bb',
      at: [[-56.357142857142854,1.3285714285714292,-6.142857142857142,2.5,5.7,2.6,92.60256220249981]]
    },
    {
      t: 'turned',
      at: [-56.357142857142854,-6.142857142857142],
      n: 4,
      deg: 137.60256220249983,
      near: 1,
      color: '9a9389',
      layers: [[7.00857142857143,1.55],[9.566571428571429,0.04]]
    },
    {
      t: 'turned',
      at: [-56.357142857142854,-6.142857142857142],
      n: 4,
      deg: 137.60256220249983,
      near: 2,
      color: '9a9389',
      layers: [[7.00857142857143,1.66],[8.432571428571428,1.24],[9.72857142857143,0.05]]
    },
    { t: 'boxes', near: 2, color: 'cfc9bb', at: [[-56.5,1.3000000000000007,-3,2.5,5.7,2.6,92.60256220249981]] },
    {
      t: 'turned',
      at: [-56.5,-3],
      n: 4,
      deg: 137.60256220249983,
      near: 1,
      color: '9a9389',
      layers: [[6.980000000000001,1.55],[9.538,0.04]]
    },
    {
      t: 'turned',
      at: [-56.5,-3],
      n: 4,
      deg: 137.60256220249983,
      near: 2,
      color: '9a9389',
      layers: [[6.980000000000001,1.66],[8.404,1.24],[9.700000000000001,0.05]]
    },
    {
      t: 'boxes',
      near: 2,
      color: 'cfc9bb',
      at: [[-56.642857142857146,1.2714285714285714,0.14285714285714413,2.5,5.7,2.6,92.60256220249981]]
    },
    {
      t: 'turned',
      at: [-56.642857142857146,0.14285714285714413],
      n: 4,
      deg: 137.60256220249983,
      near: 1,
      color: '9a9389',
      layers: [[6.951428571428572,1.55],[9.509428571428572,0.04]]
    },
    {
      t: 'turned',
      at: [-56.642857142857146,0.14285714285714413],
      n: 4,
      deg: 137.60256220249983,
      near: 2,
      color: '9a9389',
      layers: [[6.951428571428572,1.66],[8.375428571428571,1.24],[9.67142857142857,0.05]]
    },
    {
      t: 'boxes',
      near: 2,
      color: 'cfc9bb',
      at: [[-56.785714285714285,1.2428571428571429,3.2857142857142847,2.5,5.7,2.6,92.60256220249981]]
    },
    {
      t: 'turned',
      at: [-56.785714285714285,3.2857142857142847],
      n: 4,
      deg: 137.60256220249983,
      near: 1,
      color: '9a9389',
      layers: [[6.9228571428571435,1.55],[9.480857142857143,0.04]]
    },
    {
      t: 'turned',
      at: [-56.785714285714285,3.2857142857142847],
      n: 4,
      deg: 137.60256220249983,
      near: 2,
      color: '9a9389',
      layers: [[6.9228571428571435,1.66],[8.346857142857143,1.24],[9.642857142857142,0.05]]
    },
    {
      t: 'boxes',
      near: 2,
      color: 'cfc9bb',
      at: [[-56.92857142857143,1.2142857142857144,6.428571428571431,2.5,5.7,2.6,92.60256220249981]]
    },
    {
      t: 'turned',
      at: [-56.92857142857143,6.428571428571431],
      n: 4,
      deg: 137.60256220249983,
      near: 1,
      color: '9a9389',
      layers: [[6.894285714285715,1.55],[9.452285714285715,0.04]]
    },
    {
      t: 'turned',
      at: [-56.92857142857143,6.428571428571431],
      n: 4,
      deg: 137.60256220249983,
      near: 2,
      color: '9a9389',
      layers: [[6.894285714285715,1.66],[8.318285714285715,1.24],[9.614285714285714,0.05]]
    },
    {
      t: 'boxes',
      near: 2,
      color: 'cfc9bb',
      at: [[-54.892857142857146,0.44285714285714306,13.357142857142858,2.5,5.7,2.6,65.89776549883887]]
    },
    {
      t: 'turned',
      at: [-54.892857142857146,13.357142857142858],
      n: 4,
      deg: 110.89776549883887,
      near: 1,
      color: '9a9389',
      layers: [[6.122857142857144,1.55],[8.680857142857143,0.04]]
    },
    {
      t: 'turned',
      at: [-54.892857142857146,13.357142857142858],
      n: 4,
      deg: 110.89776549883887,
      near: 2,
      color: '9a9389',
      layers: [[6.122857142857144,1.66],[7.546857142857143,1.24],[8.842857142857143,0.05]]
    },
    {
      t: 'boxes',
      near: 2,
      color: 'cfc9bb',
      at: [[-53.67857142857143,0.12857142857142856,16.07142857142857,2.5,5.7,2.6,65.89776549883887]]
    },
    {
      t: 'turned',
      at: [-53.67857142857143,16.07142857142857],
      n: 4,
      deg: 110.89776549883887,
      near: 1,
      color: '9a9389',
      layers: [[5.80857142857143,1.55],[8.36657142857143,0.04]]
    },
    {
      t: 'turned',
      at: [-53.67857142857143,16.07142857142857],
      n: 4,
      deg: 110.89776549883887,
      near: 2,
      color: '9a9389',
      layers: [[5.80857142857143,1.66],[7.232571428571429,1.24],[8.528571428571428,0.05]]
    },
    {
      t: 'boxes',
      near: 2,
      color: 'cfc9bb',
      at: [[-52.464285714285715,-0.18571428571428594,18.785714285714285,2.5,5.7,2.6,65.89776549883887]]
    },
    {
      t: 'turned',
      at: [-52.464285714285715,18.785714285714285],
      n: 4,
      deg: 110.89776549883887,
      near: 1,
      color: '9a9389',
      layers: [[5.494285714285715,1.55],[8.052285714285714,0.04]]
    },
    {
      t: 'turned',
      at: [-52.464285714285715,18.785714285714285],
      n: 4,
      deg: 110.89776549883887,
      near: 2,
      color: '9a9389',
      layers: [[5.494285714285715,1.66],[6.918285714285714,1.24],[8.214285714285715,0.05]]
    },
    { t: 'boxes', near: 2, color: 'cfc9bb', at: [[-51.25,-0.5,21.5,2.5,5.7,2.6,65.89776549883887]] },
    {
      t: 'turned',
      at: [-51.25,21.5],
      n: 4,
      deg: 110.89776549883887,
      near: 1,
      color: '9a9389',
      layers: [[5.180000000000001,1.55],[7.738,0.04]]
    },
    {
      t: 'turned',
      at: [-51.25,21.5],
      n: 4,
      deg: 110.89776549883887,
      near: 2,
      color: '9a9389',
      layers: [[5.180000000000001,1.66],[6.604,1.24],[7.9,0.05]]
    },
    {
      t: 'boxes',
      near: 2,
      color: 'cfc9bb',
      at: [[-50.035714285714285,-0.8142857142857145,24.214285714285715,2.5,5.7,2.6,65.89776549883887]]
    },
    {
      t: 'turned',
      at: [-50.035714285714285,24.214285714285715],
      n: 4,
      deg: 110.89776549883887,
      near: 1,
      color: '9a9389',
      layers: [[4.8657142857142865,1.55],[7.423714285714286,0.04]]
    },
    {
      t: 'turned',
      at: [-50.035714285714285,24.214285714285715],
      n: 4,
      deg: 110.89776549883887,
      near: 2,
      color: '9a9389',
      layers: [[4.8657142857142865,1.66],[6.289714285714286,1.24],[7.585714285714285,0.05]]
    },
    {
      t: 'boxes',
      near: 2,
      color: 'cfc9bb',
      at: [[-48.82142857142857,-1.1285714285714286,26.92857142857143,2.5,5.7,2.6,65.89776549883887]]
    },
    {
      t: 'turned',
      at: [-48.82142857142857,26.92857142857143],
      n: 4,
      deg: 110.89776549883887,
      near: 1,
      color: '9a9389',
      layers: [[4.551428571428572,1.55],[7.109428571428571,0.04]]
    },
    {
      t: 'turned',
      at: [-48.82142857142857,26.92857142857143],
      n: 4,
      deg: 110.89776549883887,
      near: 2,
      color: '9a9389',
      layers: [[4.551428571428572,1.66],[5.975428571428571,1.24],[7.271428571428572,0.05]]
    },
    {
      t: 'boxes',
      near: 2,
      color: 'cfc9bb',
      at: [[-47.607142857142854,-1.442857142857143,29.642857142857142,2.5,5.7,2.6,65.89776549883887]]
    },
    {
      t: 'turned',
      at: [-47.607142857142854,29.642857142857142],
      n: 4,
      deg: 110.89776549883887,
      near: 1,
      color: '9a9389',
      layers: [[4.2371428571428575,1.55],[6.795142857142857,0.04]]
    },
    {
      t: 'turned',
      at: [-47.607142857142854,29.642857142857142],
      n: 4,
      deg: 110.89776549883887,
      near: 2,
      color: '9a9389',
      layers: [[4.2371428571428575,1.66],[5.661142857142857,1.24],[6.957142857142857,0.05]]
    },
    {
      t: 'boxes',
      near: 2,
      color: 'cfc9bb',
      at: [[-42.416666666666664,-2.1,31.53333333333333,2.5,5.7,2.6,4.8135508937065365]]
    },
    {
      t: 'turned',
      at: [-42.416666666666664,31.53333333333333],
      n: 4,
      deg: 49.813550893706534,
      near: 1,
      color: '9a9389',
      layers: [[3.58,1.55],[6.138,0.04]]
    },
    {
      t: 'turned',
      at: [-42.416666666666664,31.53333333333333],
      n: 4,
      deg: 49.813550893706534,
      near: 2,
      color: '9a9389',
      layers: [[3.58,1.66],[5.004,1.24],[6.300000000000001,0.05]]
    },
    { t: 'boxes', near: 2, color: 'cfc9bb', at: [[-39.25,-3.1,31.799999999999997,2.5,5.7,2.6,4.8135508937065365]] },
    {
      t: 'turned',
      at: [-39.25,31.799999999999997],
      n: 4,
      deg: 49.813550893706534,
      near: 1,
      color: '9a9389',
      layers: [[2.58,1.55],[5.138,0.04]]
    },
    {
      t: 'turned',
      at: [-39.25,31.799999999999997],
      n: 4,
      deg: 49.813550893706534,
      near: 2,
      color: '9a9389',
      layers: [[2.58,1.66],[4.004,1.24],[5.300000000000001,0.05]]
    },
    {
      t: 'boxes',
      near: 2,
      color: 'cfc9bb',
      at: [[-36.083333333333336,-4.1,32.06666666666666,2.5,5.7,2.6,4.8135508937065365]]
    },
    {
      t: 'turned',
      at: [-36.083333333333336,32.06666666666666],
      n: 4,
      deg: 49.813550893706534,
      near: 1,
      color: '9a9389',
      layers: [[1.58,1.55],[4.138,0.04]]
    },
    {
      t: 'turned',
      at: [-36.083333333333336,32.06666666666666],
      n: 4,
      deg: 49.813550893706534,
      near: 2,
      color: '9a9389',
      layers: [[1.58,1.66],[3.004,1.24],[4.300000000000001,0.05]]
    },
    {
      t: 'boxes',
      near: 2,
      color: 'cfc9bb',
      at: [[-32.916666666666664,-5.1,32.333333333333336,2.5,5.7,2.6,4.8135508937065365]]
    },
    {
      t: 'turned',
      at: [-32.916666666666664,32.333333333333336],
      n: 4,
      deg: 49.813550893706534,
      near: 1,
      color: '9a9389',
      layers: [[0.5800000000000001,1.55],[3.1380000000000003,0.04]]
    },
    {
      t: 'turned',
      at: [-32.916666666666664,32.333333333333336],
      n: 4,
      deg: 49.813550893706534,
      near: 2,
      color: '9a9389',
      layers: [[0.5800000000000001,1.66],[2.004,1.24],[3.3000000000000003,0.05]]
    },
    { t: 'boxes', near: 2, color: 'cfc9bb', at: [[-29.75,-6.1,32.6,2.5,5.7,2.6,4.8135508937065365]] },
    {
      t: 'turned',
      at: [-29.75,32.6],
      n: 4,
      deg: 49.813550893706534,
      near: 1,
      color: '9a9389',
      layers: [[-0.41999999999999993,1.55],[2.1380000000000003,0.04]]
    },
    {
      t: 'turned',
      at: [-29.75,32.6],
      n: 4,
      deg: 49.813550893706534,
      near: 2,
      color: '9a9389',
      layers: [[-0.41999999999999993,1.66],[1.004,1.24],[2.3000000000000003,0.05]]
    },
    {
      t: 'boxes',
      near: 2,
      color: 'cfc9bb',
      at: [[-26.583333333333336,-7.1,32.86666666666667,2.5,5.7,2.6,4.8135508937065365]]
    },
    {
      t: 'turned',
      at: [-26.583333333333336,32.86666666666667],
      n: 4,
      deg: 49.813550893706534,
      near: 1,
      color: '9a9389',
      layers: [[-1.4199999999999995,1.55],[1.1380000000000008,0.04]]
    },
    {
      t: 'turned',
      at: [-26.583333333333336,32.86666666666667],
      n: 4,
      deg: 49.813550893706534,
      near: 2,
      color: '9a9389',
      layers: [[-1.4199999999999995,1.66],[0.004000000000000448,1.24],[1.3000000000000007,0.05]]
    },
    { t: 'boxes', near: 2, color: 'cfc9bb', at: [[102.6,6.7785714285714285,-324,2.5,5.7,2.6,90]] },
    {
      t: 'turned',
      at: [102.6,-324],
      n: 4,
      deg: 135,
      near: 1,
      color: '9a9389',
      layers: [[12.458571428571428,1.55],[15.016571428571428,0.04]]
    },
    {
      t: 'turned',
      at: [102.6,-324],
      n: 4,
      deg: 135,
      near: 2,
      color: '9a9389',
      layers: [[12.458571428571428,1.66],[13.882571428571428,1.24],[15.178571428571429,0.05]]
    },
    { t: 'boxes', near: 2, color: 'cfc9bb', at: [[102.6,7.135714285714286,-320,2.5,5.7,2.6,90]] },
    {
      t: 'turned',
      at: [102.6,-320],
      n: 4,
      deg: 135,
      near: 1,
      color: '9a9389',
      layers: [[12.815714285714286,1.55],[15.373714285714286,0.04]]
    },
    {
      t: 'turned',
      at: [102.6,-320],
      n: 4,
      deg: 135,
      near: 2,
      color: '9a9389',
      layers: [[12.815714285714286,1.66],[14.239714285714285,1.24],[15.535714285714286,0.05]]
    },
    { t: 'boxes', near: 2, color: 'cfc9bb', at: [[102.6,7.492857142857142,-316,2.5,5.7,2.6,90]] },
    {
      t: 'turned',
      at: [102.6,-316],
      n: 4,
      deg: 135,
      near: 1,
      color: '9a9389',
      layers: [[13.172857142857143,1.55],[15.730857142857143,0.04]]
    },
    {
      t: 'turned',
      at: [102.6,-316],
      n: 4,
      deg: 135,
      near: 2,
      color: '9a9389',
      layers: [[13.172857142857143,1.66],[14.596857142857143,1.24],[15.892857142857142,0.05]]
    },
    { t: 'boxes', near: 2, color: 'cfc9bb', at: [[102.6,7.85,-312,2.5,5.7,2.6,90]] },
    {
      t: 'turned',
      at: [102.6,-312],
      n: 4,
      deg: 135,
      near: 1,
      color: '9a9389',
      layers: [[13.530000000000001,1.55],[16.088,0.04]]
    },
    {
      t: 'turned',
      at: [102.6,-312],
      n: 4,
      deg: 135,
      near: 2,
      color: '9a9389',
      layers: [[13.530000000000001,1.66],[14.954,1.24],[16.25,0.05]]
    },
    { t: 'boxes', near: 2, color: 'cfc9bb', at: [[102.6,8.207142857142857,-308,2.5,5.7,2.6,90]] },
    {
      t: 'turned',
      at: [102.6,-308],
      n: 4,
      deg: 135,
      near: 1,
      color: '9a9389',
      layers: [[13.887142857142859,1.55],[16.44514285714286,0.04]]
    },
    {
      t: 'turned',
      at: [102.6,-308],
      n: 4,
      deg: 135,
      near: 2,
      color: '9a9389',
      layers: [[13.887142857142859,1.66],[15.311142857142858,1.24],[16.607142857142858,0.05]]
    },
    { t: 'boxes', near: 2, color: 'cfc9bb', at: [[102.6,8.564285714285713,-304,2.5,5.7,2.6,90]] },
    {
      t: 'turned',
      at: [102.6,-304],
      n: 4,
      deg: 135,
      near: 1,
      color: '9a9389',
      layers: [[14.244285714285713,1.55],[16.802285714285713,0.04]]
    },
    {
      t: 'turned',
      at: [102.6,-304],
      n: 4,
      deg: 135,
      near: 2,
      color: '9a9389',
      layers: [[14.244285714285713,1.66],[15.668285714285712,1.24],[16.964285714285715,0.05]]
    },
    { t: 'boxes', near: 2, color: 'cfc9bb', at: [[102.6,8.92142857142857,-300,2.5,5.7,2.6,90]] },
    {
      t: 'turned',
      at: [102.6,-300],
      n: 4,
      deg: 135,
      near: 1,
      color: '9a9389',
      layers: [[14.60142857142857,1.55],[17.15942857142857,0.04]]
    },
    {
      t: 'turned',
      at: [102.6,-300],
      n: 4,
      deg: 135,
      near: 2,
      color: '9a9389',
      layers: [[14.60142857142857,1.66],[16.02542857142857,1.24],[17.32142857142857,0.05]]
    },
    { t: 'boxes', near: 2, color: 'cfc9bb', at: [[102.6,9.278571428571428,-296,2.5,5.7,2.6,90]] },
    {
      t: 'turned',
      at: [102.6,-296],
      n: 4,
      deg: 135,
      near: 1,
      color: '9a9389',
      layers: [[14.958571428571428,1.55],[17.516571428571428,0.04]]
    },
    {
      t: 'turned',
      at: [102.6,-296],
      n: 4,
      deg: 135,
      near: 2,
      color: '9a9389',
      layers: [[14.958571428571428,1.66],[16.382571428571428,1.24],[17.67857142857143,0.05]]
    },
    { t: 'boxes', near: 2, color: 'cfc9bb', at: [[102.6,9.635714285714286,-292,2.5,5.7,2.6,90]] },
    {
      t: 'turned',
      at: [102.6,-292],
      n: 4,
      deg: 135,
      near: 1,
      color: '9a9389',
      layers: [[15.315714285714286,1.55],[17.873714285714286,0.04]]
    },
    {
      t: 'turned',
      at: [102.6,-292],
      n: 4,
      deg: 135,
      near: 2,
      color: '9a9389',
      layers: [[15.315714285714286,1.66],[16.739714285714285,1.24],[18.035714285714285,0.05]]
    },
    { t: 'boxes', near: 2, color: 'cfc9bb', at: [[102.6,9.992857142857144,-288,2.5,5.7,2.6,90]] },
    {
      t: 'turned',
      at: [102.6,-288],
      n: 4,
      deg: 135,
      near: 1,
      color: '9a9389',
      layers: [[15.672857142857143,1.55],[18.230857142857143,0.04]]
    },
    {
      t: 'turned',
      at: [102.6,-288],
      n: 4,
      deg: 135,
      near: 2,
      color: '9a9389',
      layers: [[15.672857142857143,1.66],[17.096857142857143,1.24],[18.392857142857146,0.05]]
    },
    { t: 'boxes', near: 2, color: 'cfc9bb', at: [[102.6,10.35,-284,2.5,5.7,2.6,90]] },
    { t: 'turned', at: [102.6,-284], n: 4, deg: 135, near: 1, color: '9a9389', layers: [[16.03,1.55],[18.588,0.04]] },
    {
      t: 'turned',
      at: [102.6,-284],
      n: 4,
      deg: 135,
      near: 2,
      color: '9a9389',
      layers: [[16.03,1.66],[17.454,1.24],[18.75,0.05]]
    },
    { t: 'boxes', near: 2, color: 'cfc9bb', at: [[102.6,10.707142857142856,-280,2.5,5.7,2.6,90]] },
    {
      t: 'turned',
      at: [102.6,-280],
      n: 4,
      deg: 135,
      near: 1,
      color: '9a9389',
      layers: [[16.387142857142855,1.55],[18.945142857142855,0.04]]
    },
    {
      t: 'turned',
      at: [102.6,-280],
      n: 4,
      deg: 135,
      near: 2,
      color: '9a9389',
      layers: [[16.387142857142855,1.66],[17.811142857142855,1.24],[19.107142857142854,0.05]]
    },
    { t: 'boxes', near: 2, color: 'cfc9bb', at: [[102.6,11.064285714285713,-276,2.5,5.7,2.6,90]] },
    {
      t: 'turned',
      at: [102.6,-276],
      n: 4,
      deg: 135,
      near: 1,
      color: '9a9389',
      layers: [[16.744285714285713,1.55],[19.302285714285713,0.04]]
    },
    {
      t: 'turned',
      at: [102.6,-276],
      n: 4,
      deg: 135,
      near: 2,
      color: '9a9389',
      layers: [[16.744285714285713,1.66],[18.168285714285712,1.24],[19.464285714285715,0.05]]
    },
    { t: 'boxes', near: 2, color: 'cfc9bb', at: [[102.6,11.42142857142857,-272,2.5,5.7,2.6,90]] },
    {
      t: 'turned',
      at: [102.6,-272],
      n: 4,
      deg: 135,
      near: 1,
      color: '9a9389',
      layers: [[17.10142857142857,1.55],[19.65942857142857,0.04]]
    },
    {
      t: 'turned',
      at: [102.6,-272],
      n: 4,
      deg: 135,
      near: 2,
      color: '9a9389',
      layers: [[17.10142857142857,1.66],[18.52542857142857,1.24],[19.82142857142857,0.05]]
    },
    { t: 'boxes', near: 2, color: 'cfc9bb', at: [[108.05882352941177,11.270588235294117,-268.6,2.5,5.7,2.6,0]] },
    {
      t: 'turned',
      at: [108.05882352941177,-268.6],
      n: 4,
      deg: 45,
      near: 1,
      color: '9a9389',
      layers: [[16.950588235294116,1.55],[19.508588235294116,0.04]]
    },
    {
      t: 'turned',
      at: [108.05882352941177,-268.6],
      n: 4,
      deg: 45,
      near: 2,
      color: '9a9389',
      layers: [[16.950588235294116,1.66],[18.374588235294116,1.24],[19.67058823529412,0.05]]
    },
    { t: 'boxes', near: 2, color: 'cfc9bb', at: [[112.17647058823529,10.611764705882353,-268.6,2.5,5.7,2.6,0]] },
    {
      t: 'turned',
      at: [112.17647058823529,-268.6],
      n: 4,
      deg: 45,
      near: 1,
      color: '9a9389',
      layers: [[16.291764705882354,1.55],[18.849764705882354,0.04]]
    },
    {
      t: 'turned',
      at: [112.17647058823529,-268.6],
      n: 4,
      deg: 45,
      near: 2,
      color: '9a9389',
      layers: [[16.291764705882354,1.66],[17.715764705882354,1.24],[19.011764705882353,0.05]]
    },
    { t: 'boxes', near: 2, color: 'cfc9bb', at: [[116.29411764705883,9.952941176470588,-268.6,2.5,5.7,2.6,0]] },
    {
      t: 'turned',
      at: [116.29411764705883,-268.6],
      n: 4,
      deg: 45,
      near: 1,
      color: '9a9389',
      layers: [[15.632941176470588,1.55],[18.190941176470588,0.04]]
    },
    {
      t: 'turned',
      at: [116.29411764705883,-268.6],
      n: 4,
      deg: 45,
      near: 2,
      color: '9a9389',
      layers: [[15.632941176470588,1.66],[17.056941176470588,1.24],[18.352941176470587,0.05]]
    },
    { t: 'boxes', near: 2, color: 'cfc9bb', at: [[120.41176470588235,9.294117647058822,-268.6,2.5,5.7,2.6,0]] },
    {
      t: 'turned',
      at: [120.41176470588235,-268.6],
      n: 4,
      deg: 45,
      near: 1,
      color: '9a9389',
      layers: [[14.974117647058822,1.55],[17.532117647058822,0.04]]
    },
    {
      t: 'turned',
      at: [120.41176470588235,-268.6],
      n: 4,
      deg: 45,
      near: 2,
      color: '9a9389',
      layers: [[14.974117647058822,1.66],[16.39811764705882,1.24],[17.694117647058825,0.05]]
    },
    { t: 'boxes', near: 2, color: 'cfc9bb', at: [[124.52941176470588,8.635294117647058,-268.6,2.5,5.7,2.6,0]] },
    {
      t: 'turned',
      at: [124.52941176470588,-268.6],
      n: 4,
      deg: 45,
      near: 1,
      color: '9a9389',
      layers: [[14.31529411764706,1.55],[16.87329411764706,0.04]]
    },
    {
      t: 'turned',
      at: [124.52941176470588,-268.6],
      n: 4,
      deg: 45,
      near: 2,
      color: '9a9389',
      layers: [[14.31529411764706,1.66],[15.73929411764706,1.24],[17.03529411764706,0.05]]
    },
    { t: 'boxes', near: 2, color: 'cfc9bb', at: [[128.64705882352942,7.976470588235294,-268.6,2.5,5.7,2.6,0]] },
    {
      t: 'turned',
      at: [128.64705882352942,-268.6],
      n: 4,
      deg: 45,
      near: 1,
      color: '9a9389',
      layers: [[13.656470588235294,1.55],[16.214470588235294,0.04]]
    },
    {
      t: 'turned',
      at: [128.64705882352942,-268.6],
      n: 4,
      deg: 45,
      near: 2,
      color: '9a9389',
      layers: [[13.656470588235294,1.66],[15.080470588235293,1.24],[16.376470588235293,0.05]]
    },
    { t: 'boxes', near: 2, color: 'cfc9bb', at: [[132.76470588235293,7.31764705882353,-268.6,2.5,5.7,2.6,0]] },
    {
      t: 'turned',
      at: [132.76470588235293,-268.6],
      n: 4,
      deg: 45,
      near: 1,
      color: '9a9389',
      layers: [[12.997647058823532,1.55],[15.555647058823531,0.04]]
    },
    {
      t: 'turned',
      at: [132.76470588235293,-268.6],
      n: 4,
      deg: 45,
      near: 2,
      color: '9a9389',
      layers: [[12.997647058823532,1.66],[14.421647058823531,1.24],[15.71764705882353,0.05]]
    },
    { t: 'boxes', near: 2, color: 'cfc9bb', at: [[136.88235294117646,6.658823529411766,-268.6,2.5,5.7,2.6,0]] },
    {
      t: 'turned',
      at: [136.88235294117646,-268.6],
      n: 4,
      deg: 45,
      near: 1,
      color: '9a9389',
      layers: [[12.338823529411766,1.55],[14.896823529411765,0.04]]
    },
    {
      t: 'turned',
      at: [136.88235294117646,-268.6],
      n: 4,
      deg: 45,
      near: 2,
      color: '9a9389',
      layers: [[12.338823529411766,1.66],[13.762823529411765,1.24],[15.058823529411766,0.05]]
    },
    { t: 'boxes', near: 2, color: 'cfc9bb', at: [[141,6,-268.6,2.5,5.7,2.6,0]] },
    { t: 'turned', at: [141,-268.6], n: 4, deg: 45, near: 1, color: '9a9389', layers: [[11.68,1.55],[14.238,0.04]] },
    {
      t: 'turned',
      at: [141,-268.6],
      n: 4,
      deg: 45,
      near: 2,
      color: '9a9389',
      layers: [[11.68,1.66],[13.104,1.24],[14.4,0.05]]
    },
    { t: 'boxes', near: 2, color: 'cfc9bb', at: [[145.11764705882354,5.341176470588234,-268.6,2.5,5.7,2.6,0]] },
    {
      t: 'turned',
      at: [145.11764705882354,-268.6],
      n: 4,
      deg: 45,
      near: 1,
      color: '9a9389',
      layers: [[11.021176470588234,1.55],[13.579176470588234,0.04]]
    },
    {
      t: 'turned',
      at: [145.11764705882354,-268.6],
      n: 4,
      deg: 45,
      near: 2,
      color: '9a9389',
      layers: [[11.021176470588234,1.66],[12.445176470588233,1.24],[13.741176470588234,0.05]]
    },
    { t: 'boxes', near: 2, color: 'cfc9bb', at: [[149.23529411764707,4.68235294117647,-268.6,2.5,5.7,2.6,0]] },
    {
      t: 'turned',
      at: [149.23529411764707,-268.6],
      n: 4,
      deg: 45,
      near: 1,
      color: '9a9389',
      layers: [[10.362352941176471,1.55],[12.920352941176471,0.04]]
    },
    {
      t: 'turned',
      at: [149.23529411764707,-268.6],
      n: 4,
      deg: 45,
      near: 2,
      color: '9a9389',
      layers: [[10.362352941176471,1.66],[11.786352941176471,1.24],[13.08235294117647,0.05]]
    },
    { t: 'boxes', near: 2, color: 'cfc9bb', at: [[153.3529411764706,4.023529411764706,-268.6,2.5,5.7,2.6,0]] },
    {
      t: 'turned',
      at: [153.3529411764706,-268.6],
      n: 4,
      deg: 45,
      near: 1,
      color: '9a9389',
      layers: [[9.703529411764706,1.55],[12.261529411764705,0.04]]
    },
    {
      t: 'turned',
      at: [153.3529411764706,-268.6],
      n: 4,
      deg: 45,
      near: 2,
      color: '9a9389',
      layers: [[9.703529411764706,1.66],[11.127529411764705,1.24],[12.423529411764706,0.05]]
    },
    { t: 'boxes', near: 2, color: 'cfc9bb', at: [[157.47058823529412,3.36470588235294,-268.6,2.5,5.7,2.6,0]] },
    {
      t: 'turned',
      at: [157.47058823529412,-268.6],
      n: 4,
      deg: 45,
      near: 1,
      color: '9a9389',
      layers: [[9.04470588235294,1.55],[11.60270588235294,0.04]]
    },
    {
      t: 'turned',
      at: [157.47058823529412,-268.6],
      n: 4,
      deg: 45,
      near: 2,
      color: '9a9389',
      layers: [[9.04470588235294,1.66],[10.468705882352939,1.24],[11.76470588235294,0.05]]
    },
    { t: 'boxes', near: 2, color: 'cfc9bb', at: [[161.58823529411765,2.7058823529411775,-268.6,2.5,5.7,2.6,0]] },
    {
      t: 'turned',
      at: [161.58823529411765,-268.6],
      n: 4,
      deg: 45,
      near: 1,
      color: '9a9389',
      layers: [[8.385882352941177,1.55],[10.943882352941177,0.04]]
    },
    {
      t: 'turned',
      at: [161.58823529411765,-268.6],
      n: 4,
      deg: 45,
      near: 2,
      color: '9a9389',
      layers: [[8.385882352941177,1.66],[9.809882352941177,1.24],[11.105882352941178,0.05]]
    },
    { t: 'boxes', near: 2, color: 'cfc9bb', at: [[165.70588235294116,2.0470588235294116,-268.6,2.5,5.7,2.6,0]] },
    {
      t: 'turned',
      at: [165.70588235294116,-268.6],
      n: 4,
      deg: 45,
      near: 1,
      color: '9a9389',
      layers: [[7.727058823529412,1.55],[10.285058823529411,0.04]]
    },
    {
      t: 'turned',
      at: [165.70588235294116,-268.6],
      n: 4,
      deg: 45,
      near: 2,
      color: '9a9389',
      layers: [[7.727058823529412,1.66],[9.15105882352941,1.24],[10.447058823529412,0.05]]
    },
    { t: 'boxes', near: 2, color: 'cfc9bb', at: [[169.8235294117647,1.3882352941176475,-268.6,2.5,5.7,2.6,0]] },
    {
      t: 'turned',
      at: [169.8235294117647,-268.6],
      n: 4,
      deg: 45,
      near: 1,
      color: '9a9389',
      layers: [[7.068235294117648,1.55],[9.626235294117649,0.04]]
    },
    {
      t: 'turned',
      at: [169.8235294117647,-268.6],
      n: 4,
      deg: 45,
      near: 2,
      color: '9a9389',
      layers: [[7.068235294117648,1.66],[8.492235294117648,1.24],[9.788235294117648,0.05]]
    },
    { t: 'boxes', near: 2, color: 'cfc9bb', at: [[173.94117647058823,0.7294117647058833,-268.6,2.5,5.7,2.6,0]] },
    {
      t: 'turned',
      at: [173.94117647058823,-268.6],
      n: 4,
      deg: 45,
      near: 1,
      color: '9a9389',
      layers: [[6.409411764705884,1.55],[8.967411764705883,0.04]]
    },
    {
      t: 'turned',
      at: [173.94117647058823,-268.6],
      n: 4,
      deg: 45,
      near: 2,
      color: '9a9389',
      layers: [[6.409411764705884,1.66],[7.833411764705883,1.24],[9.129411764705884,0.05]]
    },
    {
      t: 'boxes',
      near: 2,
      color: 'cfc9bb',
      at: [[108.11764705882354,5.847058823529412,-327.4470588235294,2.5,5.7,2.6,-1.2730300200567293]]
    },
    {
      t: 'turned',
      at: [108.11764705882354,-327.4470588235294],
      n: 4,
      deg: 43.72696997994327,
      near: 1,
      color: '9a9389',
      layers: [[11.527058823529412,1.55],[14.085058823529412,0.04]]
    },
    {
      t: 'turned',
      at: [108.11764705882354,-327.4470588235294],
      n: 4,
      deg: 43.72696997994327,
      near: 2,
      color: '9a9389',
      layers: [[11.527058823529412,1.66],[12.951058823529412,1.24],[14.247058823529413,0.05]]
    },
    {
      t: 'boxes',
      near: 2,
      color: 'cfc9bb',
      at: [[112.3529411764706,5.541176470588235,-327.5411764705882,2.5,5.7,2.6,-1.2730300200567293]]
    },
    {
      t: 'turned',
      at: [112.3529411764706,-327.5411764705882],
      n: 4,
      deg: 43.72696997994327,
      near: 1,
      color: '9a9389',
      layers: [[11.221176470588237,1.55],[13.779176470588236,0.04]]
    },
    {
      t: 'turned',
      at: [112.3529411764706,-327.5411764705882],
      n: 4,
      deg: 43.72696997994327,
      near: 2,
      color: '9a9389',
      layers: [[11.221176470588237,1.66],[12.645176470588236,1.24],[13.941176470588236,0.05]]
    },
    {
      t: 'boxes',
      near: 2,
      color: 'cfc9bb',
      at: [[116.58823529411765,5.235294117647058,-327.63529411764705,2.5,5.7,2.6,-1.2730300200567293]]
    },
    {
      t: 'turned',
      at: [116.58823529411765,-327.63529411764705],
      n: 4,
      deg: 43.72696997994327,
      near: 1,
      color: '9a9389',
      layers: [[10.915294117647058,1.55],[13.473294117647058,0.04]]
    },
    {
      t: 'turned',
      at: [116.58823529411765,-327.63529411764705],
      n: 4,
      deg: 43.72696997994327,
      near: 2,
      color: '9a9389',
      layers: [[10.915294117647058,1.66],[12.339294117647057,1.24],[13.635294117647058,0.05]]
    },
    {
      t: 'boxes',
      near: 2,
      color: 'cfc9bb',
      at: [[120.82352941176471,4.929411764705883,-327.72941176470584,2.5,5.7,2.6,-1.2730300200567293]]
    },
    {
      t: 'turned',
      at: [120.82352941176471,-327.72941176470584],
      n: 4,
      deg: 43.72696997994327,
      near: 1,
      color: '9a9389',
      layers: [[10.609411764705882,1.55],[13.167411764705882,0.04]]
    },
    {
      t: 'turned',
      at: [120.82352941176471,-327.72941176470584],
      n: 4,
      deg: 43.72696997994327,
      near: 2,
      color: '9a9389',
      layers: [[10.609411764705882,1.66],[12.033411764705882,1.24],[13.329411764705883,0.05]]
    },
    {
      t: 'boxes',
      near: 2,
      color: 'cfc9bb',
      at: [[125.05882352941177,4.623529411764705,-327.8235294117647,2.5,5.7,2.6,-1.2730300200567293]]
    },
    {
      t: 'turned',
      at: [125.05882352941177,-327.8235294117647],
      n: 4,
      deg: 43.72696997994327,
      near: 1,
      color: '9a9389',
      layers: [[10.303529411764707,1.55],[12.861529411764707,0.04]]
    },
    {
      t: 'turned',
      at: [125.05882352941177,-327.8235294117647],
      n: 4,
      deg: 43.72696997994327,
      near: 2,
      color: '9a9389',
      layers: [[10.303529411764707,1.66],[11.727529411764706,1.24],[13.023529411764706,0.05]]
    },
    {
      t: 'boxes',
      near: 2,
      color: 'cfc9bb',
      at: [[129.29411764705884,4.317647058823529,-327.9176470588235,2.5,5.7,2.6,-1.2730300200567293]]
    },
    {
      t: 'turned',
      at: [129.29411764705884,-327.9176470588235],
      n: 4,
      deg: 43.72696997994327,
      near: 1,
      color: '9a9389',
      layers: [[9.99764705882353,1.55],[12.55564705882353,0.04]]
    },
    {
      t: 'turned',
      at: [129.29411764705884,-327.9176470588235],
      n: 4,
      deg: 43.72696997994327,
      near: 2,
      color: '9a9389',
      layers: [[9.99764705882353,1.66],[11.42164705882353,1.24],[12.71764705882353,0.05]]
    },
    {
      t: 'boxes',
      near: 2,
      color: 'cfc9bb',
      at: [[133.52941176470588,4.011764705882353,-328.01176470588234,2.5,5.7,2.6,-1.2730300200567293]]
    },
    {
      t: 'turned',
      at: [133.52941176470588,-328.01176470588234],
      n: 4,
      deg: 43.72696997994327,
      near: 1,
      color: '9a9389',
      layers: [[9.691764705882353,1.55],[12.249764705882352,0.04]]
    },
    {
      t: 'turned',
      at: [133.52941176470588,-328.01176470588234],
      n: 4,
      deg: 43.72696997994327,
      near: 2,
      color: '9a9389',
      layers: [[9.691764705882353,1.66],[11.115764705882352,1.24],[12.411764705882353,0.05]]
    },
    {
      t: 'boxes',
      near: 2,
      color: 'cfc9bb',
      at: [[137.76470588235293,3.7058823529411766,-328.10588235294114,2.5,5.7,2.6,-1.2730300200567293]]
    },
    {
      t: 'turned',
      at: [137.76470588235293,-328.10588235294114],
      n: 4,
      deg: 43.72696997994327,
      near: 1,
      color: '9a9389',
      layers: [[9.385882352941177,1.55],[11.943882352941177,0.04]]
    },
    {
      t: 'turned',
      at: [137.76470588235293,-328.10588235294114],
      n: 4,
      deg: 43.72696997994327,
      near: 2,
      color: '9a9389',
      layers: [[9.385882352941177,1.66],[10.809882352941177,1.24],[12.105882352941176,0.05]]
    },
    { t: 'boxes', near: 2, color: 'cfc9bb', at: [[142,3.4000000000000004,-328.2,2.5,5.7,2.6,-1.2730300200567293]] },
    {
      t: 'turned',
      at: [142,-328.2],
      n: 4,
      deg: 43.72696997994327,
      near: 1,
      color: '9a9389',
      layers: [[9.080000000000002,1.55],[11.638000000000002,0.04]]
    },
    {
      t: 'turned',
      at: [142,-328.2],
      n: 4,
      deg: 43.72696997994327,
      near: 2,
      color: '9a9389',
      layers: [[9.080000000000002,1.66],[10.504000000000001,1.24],[11.8,0.05]]
    },
    {
      t: 'boxes',
      near: 2,
      color: 'cfc9bb',
      at: [[146.23529411764707,3.094117647058823,-328.29411764705884,2.5,5.7,2.6,-1.2730300200567293]]
    },
    {
      t: 'turned',
      at: [146.23529411764707,-328.29411764705884],
      n: 4,
      deg: 43.72696997994327,
      near: 1,
      color: '9a9389',
      layers: [[8.774117647058823,1.55],[11.332117647058823,0.04]]
    },
    {
      t: 'turned',
      at: [146.23529411764707,-328.29411764705884],
      n: 4,
      deg: 43.72696997994327,
      near: 2,
      color: '9a9389',
      layers: [[8.774117647058823,1.66],[10.198117647058822,1.24],[11.494117647058824,0.05]]
    },
    {
      t: 'boxes',
      near: 2,
      color: 'cfc9bb',
      at: [[150.47058823529412,2.788235294117647,-328.38823529411764,2.5,5.7,2.6,-1.2730300200567293]]
    },
    {
      t: 'turned',
      at: [150.47058823529412,-328.38823529411764],
      n: 4,
      deg: 43.72696997994327,
      near: 1,
      color: '9a9389',
      layers: [[8.468235294117648,1.55],[11.026235294117647,0.04]]
    },
    {
      t: 'turned',
      at: [150.47058823529412,-328.38823529411764],
      n: 4,
      deg: 43.72696997994327,
      near: 2,
      color: '9a9389',
      layers: [[8.468235294117648,1.66],[9.892235294117647,1.24],[11.188235294117646,0.05]]
    },
    {
      t: 'boxes',
      near: 2,
      color: 'cfc9bb',
      at: [[154.7058823529412,2.4823529411764707,-328.4823529411765,2.5,5.7,2.6,-1.2730300200567293]]
    },
    {
      t: 'turned',
      at: [154.7058823529412,-328.4823529411765],
      n: 4,
      deg: 43.72696997994327,
      near: 1,
      color: '9a9389',
      layers: [[8.162352941176472,1.55],[10.720352941176472,0.04]]
    },
    {
      t: 'turned',
      at: [154.7058823529412,-328.4823529411765],
      n: 4,
      deg: 43.72696997994327,
      near: 2,
      color: '9a9389',
      layers: [[8.162352941176472,1.66],[9.586352941176472,1.24],[10.882352941176471,0.05]]
    },
    {
      t: 'boxes',
      near: 2,
      color: 'cfc9bb',
      at: [[158.94117647058823,2.1764705882352935,-328.5764705882353,2.5,5.7,2.6,-1.2730300200567293]]
    },
    {
      t: 'turned',
      at: [158.94117647058823,-328.5764705882353],
      n: 4,
      deg: 43.72696997994327,
      near: 1,
      color: '9a9389',
      layers: [[7.856470588235294,1.55],[10.414470588235293,0.04]]
    },
    {
      t: 'turned',
      at: [158.94117647058823,-328.5764705882353],
      n: 4,
      deg: 43.72696997994327,
      near: 2,
      color: '9a9389',
      layers: [[7.856470588235294,1.66],[9.280470588235293,1.24],[10.576470588235294,0.05]]
    },
    {
      t: 'boxes',
      near: 2,
      color: 'cfc9bb',
      at: [[163.1764705882353,1.870588235294118,-328.67058823529413,2.5,5.7,2.6,-1.2730300200567293]]
    },
    {
      t: 'turned',
      at: [163.1764705882353,-328.67058823529413],
      n: 4,
      deg: 43.72696997994327,
      near: 1,
      color: '9a9389',
      layers: [[7.550588235294119,1.55],[10.108588235294118,0.04]]
    },
    {
      t: 'turned',
      at: [163.1764705882353,-328.67058823529413],
      n: 4,
      deg: 43.72696997994327,
      near: 2,
      color: '9a9389',
      layers: [[7.550588235294119,1.66],[8.974588235294117,1.24],[10.270588235294118,0.05]]
    },
    {
      t: 'boxes',
      near: 2,
      color: 'cfc9bb',
      at: [[167.41176470588235,1.564705882352941,-328.7647058823529,2.5,5.7,2.6,-1.2730300200567293]]
    },
    {
      t: 'turned',
      at: [167.41176470588235,-328.7647058823529],
      n: 4,
      deg: 43.72696997994327,
      near: 1,
      color: '9a9389',
      layers: [[7.2447058823529416,1.55],[9.802705882352942,0.04]]
    },
    {
      t: 'turned',
      at: [167.41176470588235,-328.7647058823529],
      n: 4,
      deg: 43.72696997994327,
      near: 2,
      color: '9a9389',
      layers: [[7.2447058823529416,1.66],[8.668705882352942,1.24],[9.964705882352941,0.05]]
    },
    {
      t: 'boxes',
      near: 2,
      color: 'cfc9bb',
      at: [[171.6470588235294,1.2588235294117647,-328.8588235294118,2.5,5.7,2.6,-1.2730300200567293]]
    },
    {
      t: 'turned',
      at: [171.6470588235294,-328.8588235294118],
      n: 4,
      deg: 43.72696997994327,
      near: 1,
      color: '9a9389',
      layers: [[6.938823529411765,1.55],[9.496823529411765,0.04]]
    },
    {
      t: 'turned',
      at: [171.6470588235294,-328.8588235294118],
      n: 4,
      deg: 43.72696997994327,
      near: 2,
      color: '9a9389',
      layers: [[6.938823529411765,1.66],[8.362823529411765,1.24],[9.658823529411766,0.05]]
    },
    {
      t: 'boxes',
      near: 2,
      color: 'cfc9bb',
      at: [[175.88235294117646,0.9529411764705884,-328.9529411764706,2.5,5.7,2.6,-1.2730300200567293]]
    },
    {
      t: 'turned',
      at: [175.88235294117646,-328.9529411764706],
      n: 4,
      deg: 43.72696997994327,
      near: 1,
      color: '9a9389',
      layers: [[6.632941176470589,1.55],[9.190941176470588,0.04]]
    },
    {
      t: 'turned',
      at: [175.88235294117646,-328.9529411764706],
      n: 4,
      deg: 43.72696997994327,
      near: 2,
      color: '9a9389',
      layers: [[6.632941176470589,1.66],[8.056941176470588,1.24],[9.352941176470589,0.05]]
    },
    { t: 'gate', at: [25.5,-38], y: 4.4, deg: 66, w: 9, h: 8.5, thick: 4, crenel: true, color: 'd9d5cb' },
    { t: 'gate', at: [139,-96], y: -13.5, deg: 78, w: 9, h: 9, thick: 4, crenel: true, color: 'd9d5cb' }
  ],
  bury: 0.93
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
