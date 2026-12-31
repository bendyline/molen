// Fukuchiyama Castle: Keep of the castle Akechi Mitsuhide founded in 1579, rebuilt in 1986 after old drawings: dark boarded storeys with a white band under each eave stand on a high base of rough field stones, two white gables face the yard, and a small lookout storey sits on top. A lower second keep is joined to it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fukuchiyama_castle',
  title: 'Fukuchiyama Castle',
  anchor: [135.129614,35.2968877],
  heading: 164,
  description: 'Keep of the castle Akechi Mitsuhide founded in 1579, rebuilt in 1986 after old drawings: dark boarded storeys with a white band under each eave stand on a high base of rough field stones, two white gables face the yard, and a small lookout storey sits on top. A lower second keep is joined to it.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -16.1,
    z: -17.9,
    step: 6,
    nx: 7,
    h: [-5.8,-4.5,-4,-3.5,-3.2,-3.4,-3.6,-4.6,-3.5,-3,-2.5,-2.4,-2.7,-2.9,-3.5,-2.5,-1.8,-1.2,-1.6,-2,-2.3,-2.5,-1.3,-0.5,0,-0.8,-1.5,-2.1,-2.2,-1,0.1,0.4,-0.3,-1.1,-1.9,-1.8,-0.7,0.4,0.2,-0.5,-1.3,-2.1,-2,-0.7,0.7,0,-0.8,-1.6,-2.5]
  }
};

const design = {
  tone: { wall: '7a4630', roof: '6f757c', trim: 'ece8de', base: 'a3957d', glass: '2b2320', door: '3a2a20' },
  mat: { wall: 'wood_weatherboard', roof: 'tile_ceramic', trim: 'stucco', base: 'stone_drywall' },
  masses: [
    {
      of: { rect: [2.9,-7.7,11.4,10,0] },
      y: 4.2,
      h: 3.6,
      floors: 1,
      color: '7a4630',
      face: {
        style: 'shoji',
        bay: 4.4,
        w: 1.6,
        h: 0.24,
        sillAt: 0.24,
        lights: [5,1],
        glass: '2b2320',
        frame: '5a3322',
        surround: 'none'
      },
      base: false,
      cornice: 'none',
      roof: { over: 1.15, lift: 0.34, color: '6f757c', trim: 'ece8de', gableColor: 'ece8de', type: 'hip', rise: 3, top: 1.05 }
    },
    {
      of: { rect: [2.9,-7.7,10.9,9.5,0] },
      y: 7.75,
      h: 3,
      floors: 1,
      color: '7a4630',
      face: {
        style: 'shoji',
        bay: 4.4,
        w: 1.6,
        h: 0.24,
        sillAt: 0.24,
        lights: [5,1],
        glass: '2b2320',
        frame: '5a3322',
        surround: 'none'
      },
      base: false,
      cornice: 'none',
      roof: {
        over: 1.05,
        lift: 0.34,
        color: '6f757c',
        trim: 'ece8de',
        gableColor: 'ece8de',
        type: 'irimoya',
        rise: 4.6,
        gablet: 0.8,
        dir: 0
      }
    },
    {
      of: { rect: [6.6,1,10.6,8.2,0] },
      y: 4.2,
      h: 3.6,
      floors: 1,
      color: '7a4630',
      face: {
        style: 'shoji',
        bay: 4.4,
        w: 1.6,
        h: 0.24,
        sillAt: 0.24,
        lights: [5,1],
        glass: '2b2320',
        frame: '5a3322',
        surround: 'none'
      },
      base: false,
      cornice: 'none',
      roof: { over: 1.15, lift: 0.34, color: '6f757c', trim: 'ece8de', gableColor: 'ece8de', type: 'hip', rise: 3, top: 1.05 }
    },
    {
      of: { rect: [6.4,1,10.1,7.7,0] },
      y: 7.75,
      h: 3,
      floors: 1,
      color: '7a4630',
      face: {
        style: 'shoji',
        bay: 4.4,
        w: 1.6,
        h: 0.24,
        sillAt: 0.24,
        lights: [5,1],
        glass: '2b2320',
        frame: '5a3322',
        surround: 'none'
      },
      base: false,
      cornice: 'none',
      roof: {
        over: 1.05,
        lift: 0.34,
        color: '6f757c',
        trim: 'ece8de',
        gableColor: 'ece8de',
        type: 'irimoya',
        rise: 3.1,
        gablet: 0.78,
        dir: 0
      }
    },
    {
      of: { rect: [2.4,-5.2,6,6.4,0] },
      y: 10.8,
      h: 2.7,
      floors: 1,
      color: 'ece8de',
      slot: 'trim',
      face: {
        style: 'shoji',
        bay: 2.6,
        w: 0.9,
        h: 0.4,
        sillAt: 0.3,
        lights: [4,1],
        glass: '2b2320',
        frame: '5a3322',
        surround: 'none'
      },
      base: false,
      cornice: 'none',
      roof: { over: 0.9, lift: 0.34, color: '6f757c', trim: 'ece8de', gableColor: 'ece8de', type: 'hip', rise: 2.4, top: 1 }
    },
    {
      of: { rect: [2.4,-5.2,4.4,5,0] },
      y: 13.9,
      h: 2.2,
      floors: 1,
      color: 'ece8de',
      slot: 'trim',
      face: {
        style: 'shoji',
        bay: 1.7,
        w: 1.15,
        h: 0.62,
        sillAt: 0.18,
        lights: [4,1],
        glass: '2b2320',
        frame: '4a2c1e',
        surround: 'none'
      },
      base: false,
      cornice: 'none',
      roof: {
        over: 1.3,
        lift: 0.55,
        color: '6f757c',
        trim: 'ece8de',
        gableColor: 'ece8de',
        type: 'irimoya',
        rise: 2.3,
        gablet: 0.6,
        dir: 90
      }
    },
    {
      of: { rect: [-5.8,6.2,10.2,12,1.5] },
      y: 3.2,
      h: 3.4,
      floors: 1,
      color: '7a4630',
      face: {
        style: 'shoji',
        bay: 4.4,
        w: 1.6,
        h: 0.24,
        sillAt: 0.24,
        lights: [5,1],
        glass: '2b2320',
        frame: '5a3322',
        surround: 'none'
      },
      base: false,
      cornice: 'none',
      roof: { over: 1.05, lift: 0.34, color: '6f757c', trim: 'ece8de', gableColor: 'ece8de', type: 'hip', rise: 3, top: 1 }
    },
    {
      of: { rect: [-5.8,6.2,9.4,11.2,1.5] },
      y: 6.55,
      h: 2.75,
      floors: 1,
      color: '7a4630',
      face: {
        style: 'shoji',
        bay: 4.4,
        w: 1.6,
        h: 0.24,
        sillAt: 0.24,
        lights: [5,1],
        glass: '2b2320',
        frame: '5a3322',
        surround: 'none'
      },
      base: false,
      cornice: 'none',
      roof: {
        over: 1.05,
        lift: 0.34,
        color: '6f757c',
        trim: 'ece8de',
        gableColor: 'ece8de',
        type: 'irimoya',
        rise: 3.7,
        gablet: 0.6,
        dir: 90
      }
    },
    {
      of: { ring: [[-7,-6.9],[-1.6,-6.9],[-1.6,1.4],[-8.4,0.8]] },
      y: 3.9,
      h: 3.2,
      floors: 1,
      color: '7a4630',
      face: {
        style: 'shoji',
        bay: 4.4,
        w: 1.6,
        h: 0.24,
        sillAt: 0.24,
        lights: [5,1],
        glass: '2b2320',
        frame: '5a3322',
        surround: 'none'
      },
      base: false,
      cornice: 'none',
      roof: { over: 1.1, lift: 0.34, color: '6f757c', trim: 'ece8de', gableColor: 'ece8de', type: 'hip', rise: 2.4 }
    }
  ],
  parts: [
    { t: 'prism', slot: 'base', color: 'a3957d', of: { rect: [2.9,-7.7,13.4,12,0] }, h: 4.2, inset: 0.95 },
    { t: 'prism', slot: 'base', color: 'a3957d', of: { rect: [6.6,1,12.6,10.2,0] }, h: 4.19, inset: 0.95 },
    { t: 'prism', slot: 'base', color: 'a3957d', of: { rect: [-5.8,6.2,11.8,13.6,1.5] }, h: 3.2, inset: 0.75 },
    {
      t: 'prism',
      slot: 'base',
      color: 'a3957d',
      of: { ring: [[-8.4,-7.7],[-1.6,-7.7],[-1.6,1.4],[-9.4,0.8]] },
      h: 3.9,
      inset: 0.6
    },
    { t: 'bands', mass: 0, edges: [0,1,2,3], ys: [2], h: 1.4, out: 0.09, color: 'ece8de', slot: 'trim' },
    { t: 'bands', mass: 1, edges: [0,1,2,3], ys: [1.5], h: 1.3, out: 0.09, color: 'ece8de', slot: 'trim' },
    { t: 'bands', mass: 2, edges: [0,1,2,3], ys: [2], h: 1.4, out: 0.09, color: 'ece8de', slot: 'trim' },
    { t: 'bands', mass: 3, edges: [0,1,2,3], ys: [1.5], h: 1.3, out: 0.09, color: 'ece8de', slot: 'trim' },
    { t: 'bands', mass: 6, edges: [0,1,2,3], ys: [1.85], h: 1.4, out: 0.09, color: 'ece8de', slot: 'trim' },
    { t: 'bands', mass: 7, edges: [0,1,2,3], ys: [1.3], h: 1.3, out: 0.09, color: 'ece8de', slot: 'trim' },
    { t: 'bands', mass: 8, edges: [0,1,2,3], ys: [1.8], h: 1.2, out: 0.09, color: 'ece8de', slot: 'trim' },
    { t: 'fins', mass: 0, edges: [0,1,2,3], near: 2, bay: 2.2, w: 0.24, d: 0.12, y: 0, h: 2, color: '5e3423' },
    { t: 'fins', mass: 1, edges: [0,1,2,3], near: 2, bay: 2.2, w: 0.24, d: 0.12, y: 0, h: 1.5, color: '5e3423' },
    { t: 'fins', mass: 2, edges: [0,1,2,3], near: 2, bay: 2.2, w: 0.24, d: 0.12, y: 0, h: 2, color: '5e3423' },
    { t: 'fins', mass: 3, edges: [0,1,2,3], near: 2, bay: 2.2, w: 0.24, d: 0.12, y: 0, h: 1.5, color: '5e3423' },
    { t: 'fins', mass: 6, edges: [0,1,2,3], near: 2, bay: 2.2, w: 0.24, d: 0.12, y: 0, h: 2, color: '5e3423' },
    { t: 'fins', mass: 7, edges: [0,1,2,3], near: 2, bay: 2.2, w: 0.24, d: 0.12, y: 0, h: 1.5, color: '5e3423' },
    {
      t: 'boxes',
      near: 1,
      slot: 'trim',
      color: '5a3424',
      at: [[7.46,11.7,-7.7,0.16,2.9,0.26,0],[7.46,12.3,-7.7,0.16,0.24,4.4,0],[10.64,11.5,1,0.16,1.7,0.22,0],[10.64,11.9,1,0.16,0.2,2.8,0]]
    },
    { t: 'boxes', near: 2, slot: 'glass', color: '2b2320', at: [[7.48,11.6,-6.3,0.12,0.62,1.3,0]] },
    {
      t: 'rods',
      near: 2,
      color: '4a2c1e',
      lines: [
        [[5.1,13.950000000000001,-8.2],[5.1,13.950000000000001,-2.2],0.06],
        [[-0.3,13.950000000000001,-8.2],[-0.3,13.950000000000001,-2.2],0.06],
        [[-0.3,13.950000000000001,-8.2],[5.1,13.950000000000001,-8.2],0.06],
        [[-0.3,13.950000000000001,-2.2],[5.1,13.950000000000001,-2.2],0.06],
        [[5.1,14.35,-8.2],[5.1,14.35,-2.2],0.06],
        [[-0.3,14.35,-8.2],[-0.3,14.35,-2.2],0.06],
        [[-0.3,14.35,-8.2],[5.1,14.35,-8.2],0.06],
        [[-0.3,14.35,-2.2],[5.1,14.35,-2.2],0.06]
      ]
    },
    {
      t: 'turned',
      at: [2.4,-7.3],
      near: 1,
      slot: 'roof',
      color: '565c63',
      n: 5,
      layers: [[17.95,0.26],[18.45,0.3],[18.8,0.16],[19.35,0.05]]
    },
    {
      t: 'turned',
      at: [2.4,-3.1],
      near: 1,
      slot: 'roof',
      color: '565c63',
      n: 5,
      layers: [[17.95,0.26],[18.45,0.3],[18.8,0.16],[19.35,0.05]]
    },
    {
      t: 'turned',
      at: [7.2,-7.7],
      near: 1,
      slot: 'roof',
      color: '565c63',
      n: 5,
      layers: [[14.950000000000001,0.26],[15.450000000000001,0.3],[15.8,0.16],[16.35,0.05]]
    },
    {
      t: 'turned',
      at: [10.4,1],
      near: 1,
      slot: 'roof',
      color: '565c63',
      n: 5,
      layers: [[13.450000000000001,0.26],[13.950000000000001,0.3],[14.3,0.16],[14.850000000000001,0.05]]
    },
    {
      t: 'turned',
      at: [-5.7,3],
      near: 1,
      slot: 'roof',
      color: '565c63',
      n: 5,
      layers: [[12.05,0.26],[12.55,0.3],[12.9,0.16],[13.450000000000001,0.05]]
    },
    {
      t: 'turned',
      at: [-5.9,9.4],
      near: 1,
      slot: 'roof',
      color: '565c63',
      n: 5,
      layers: [[12.05,0.26],[12.55,0.3],[12.9,0.16],[13.450000000000001,0.05]]
    },
    { t: 'door', mass: 8, edge: 3, w: 2, h: 2.4, steps: 0, hood: false, near: 2 }
  ],
  eastern: 'jp',
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
