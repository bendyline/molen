// Läckö Castle: Läckö Castle on Lake Vänern: tall whitewashed wings round courtyards, with round towers carrying dark red bulb-shaped caps; a round gate tower faces the approach.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'l_ck_castle',
  title: 'Läckö Castle',
  anchor: [13.2196026,58.6751437],
  heading: 25,
  description: 'Läckö Castle on Lake Vänern: tall whitewashed wings round courtyards, with round towers carrying dark red bulb-shaped caps; a round gate tower faces the approach.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 5,
  ground: false,
  tone: { wall: 'ece9df', trim: 'f4f1e8', roof: '8e3f33', base: 'bdb6a6', glass: '3a3538', door: '4a3226' },
  mat: { wall: 'plaster_lime', roof: 'tile_ceramic', trim: 'plaster_lime' },
  masses: [
    {
      of: { rect: [-6,-37.5,48,20,0] },
      h: 21,
      floors: [5,4,4,4,4],
      face: { bay: 4.2, w: 1.1, h: 0.42, surround: 'none', sill: false, trim: '7a4030', glass: '3a3538', lights: [2,3] },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 42, over: 0.4 }
    },
    {
      of: { rect: [-20,-7,9,42,0] },
      h: 15,
      floors: [4,4,3.5,3.5],
      face: { bay: 4.2, w: 1.1, h: 0.42, surround: 'none', sill: false, trim: '7a4030', glass: '3a3538', lights: [2,3] },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 42, over: 0.4 }
    },
    {
      of: { rect: [12,-10,13,38,0] },
      h: 17,
      floors: [4,4,4.5,4.5],
      face: { bay: 4.2, w: 1.1, h: 0.42, surround: 'none', sill: false, trim: '7a4030', glass: '3a3538', lights: [2,3] },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 42, over: 0.4 }
    },
    {
      of: { rect: [-20,26,11.5,30,0] },
      h: 13,
      floors: [4,3,3,3],
      face: { bay: 4.2, w: 1.1, h: 0.42, surround: 'none', sill: false, trim: '7a4030', glass: '3a3538', lights: [2,3] },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 42, over: 0.4 }
    },
    {
      of: { rect: [7,24,10,30,0] },
      h: 13,
      floors: [4,3,3,3],
      face: { bay: 4.2, w: 1.1, h: 0.42, surround: 'none', sill: false, trim: '7a4030', glass: '3a3538', lights: [2,3] },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 42, over: 0.4 }
    },
    {
      of: { rect: [-5,7,32,13,0] },
      h: 16,
      floors: [4,4,4,4],
      face: { bay: 4.2, w: 1.1, h: 0.42, surround: 'none', sill: false, trim: '7a4030', glass: '3a3538', lights: [2,3] },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 42, over: 0.4 }
    },
    {
      of: { rect: [-7,40,30,8,0] },
      h: 12,
      floors: [4.5,3.5,4],
      face: { bay: 4.2, w: 1.1, h: 0.42, surround: 'none', sill: false, trim: '7a4030', glass: '3a3538', lights: [2,3] },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 42, over: 0.4 }
    },
    {
      of: { rect: [24,15,16,16,0] },
      h: 10,
      floors: [4,3,3],
      face: { bay: 4.2, w: 1.1, h: 0.42, surround: 'none', sill: false, trim: '7a4030', glass: '3a3538', lights: [2,3] },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 42, over: 0.4 }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [-8,42],
      r: 5.6,
      n: 8,
      h: 30,
      stages: 4,
      shrink: 0.985,
      belfry: false,
      face: { bay: 4.2, w: 0.9, h: 0.42, surround: 'none', sill: false, trim: '7a4030', glass: '3a3538', lights: [2,3], n: 1 },
      top: 'none',
      cornice: 'simple',
      y: 0.02
    },
    {
      t: 'tower',
      at: [-23.5,40],
      r: 4,
      n: 8,
      h: 24,
      stages: 4,
      shrink: 0.985,
      belfry: false,
      face: { bay: 4.2, w: 0.9, h: 0.42, surround: 'none', sill: false, trim: '7a4030', glass: '3a3538', lights: [2,3], n: 1 },
      top: 'none',
      cornice: 'simple',
      y: 0.02
    },
    {
      t: 'tower',
      at: [10,41],
      r: 4,
      n: 8,
      h: 23,
      stages: 4,
      shrink: 0.985,
      belfry: false,
      face: { bay: 4.2, w: 0.9, h: 0.42, surround: 'none', sill: false, trim: '7a4030', glass: '3a3538', lights: [2,3], n: 1 },
      top: 'none',
      cornice: 'simple',
      y: 0.02
    },
    {
      t: 'tower',
      at: [-28,-42],
      r: 4.6,
      n: 8,
      h: 27,
      stages: 4,
      shrink: 0.985,
      belfry: false,
      face: { bay: 4.2, w: 0.9, h: 0.42, surround: 'none', sill: false, trim: '7a4030', glass: '3a3538', lights: [2,3], n: 1 },
      top: 'none',
      cornice: 'simple',
      y: 0.02
    },
    {
      t: 'tower',
      at: [18,-40],
      r: 4.6,
      n: 8,
      h: 26,
      stages: 4,
      shrink: 0.985,
      belfry: false,
      face: { bay: 4.2, w: 0.9, h: 0.42, surround: 'none', sill: false, trim: '7a4030', glass: '3a3538', lights: [2,3], n: 1 },
      top: 'none',
      cornice: 'simple',
      y: 0.02
    },
    {
      t: 'tower',
      at: [-8,42],
      y: 29.95,
      w: 12.32,
      n: 8,
      h: 0.4,
      stages: 1,
      belfry: false,
      top: 'onion',
      topH: 7,
      topColor: '8e3f33',
      finial: false,
      cornice: 'simple'
    },
    {
      t: 'tower',
      at: [-23.5,40],
      y: 23.95,
      w: 8.8,
      n: 8,
      h: 0.4,
      stages: 1,
      belfry: false,
      top: 'onion',
      topH: 5,
      topColor: '8e3f33',
      finial: false,
      cornice: 'simple'
    },
    {
      t: 'tower',
      at: [10,41],
      y: 22.95,
      w: 8.8,
      n: 8,
      h: 0.4,
      stages: 1,
      belfry: false,
      top: 'onion',
      topH: 5,
      topColor: '8e3f33',
      finial: false,
      cornice: 'simple'
    },
    {
      t: 'tower',
      at: [-28,-42],
      y: 26.95,
      w: 10.12,
      n: 8,
      h: 0.4,
      stages: 1,
      belfry: false,
      top: 'onion',
      topH: 5.75,
      topColor: '8e3f33',
      finial: false,
      cornice: 'simple'
    },
    {
      t: 'tower',
      at: [18,-40],
      y: 25.95,
      w: 10.12,
      n: 8,
      h: 0.4,
      stages: 1,
      belfry: false,
      top: 'onion',
      topH: 5.75,
      topColor: '8e3f33',
      finial: false,
      cornice: 'simple'
    },
    {
      t: 'dome',
      at: [-8,42],
      y: 36.72,
      r: 1.904,
      n: 8,
      drum: 1.8199999999999998,
      rise: 3.08,
      shape: 'onion',
      dome: '8e3f33',
      color: 'ece9df',
      wins: 0,
      finial: 'spire',
      finialH: 3.3800000000000003,
      near: 1
    },
    {
      t: 'dome',
      at: [-23.5,40],
      y: 28.8,
      r: 1.36,
      n: 8,
      drum: 1.4,
      rise: 2.2,
      shape: 'onion',
      dome: '8e3f33',
      color: 'ece9df',
      wins: 0,
      finial: 'spire',
      finialH: 2.6,
      near: 1
    },
    {
      t: 'dome',
      at: [10,41],
      y: 27.8,
      r: 1.36,
      n: 8,
      drum: 1.4,
      rise: 2.2,
      shape: 'onion',
      dome: '8e3f33',
      color: 'ece9df',
      wins: 0,
      finial: 'spire',
      finialH: 2.6,
      near: 1
    },
    {
      t: 'dome',
      at: [-28,-42],
      y: 32.519999999999996,
      r: 1.564,
      n: 8,
      drum: 1.4,
      rise: 2.53,
      shape: 'onion',
      dome: '8e3f33',
      color: 'ece9df',
      wins: 0,
      finial: 'spire',
      finialH: 2.6,
      near: 1
    },
    {
      t: 'dome',
      at: [18,-40],
      y: 31.52,
      r: 1.564,
      n: 8,
      drum: 1.4,
      rise: 2.53,
      shape: 'onion',
      dome: '8e3f33',
      color: 'ece9df',
      wins: 0,
      finial: 'spire',
      finialH: 2.6,
      near: 1
    },
    { t: 'door', mass: 6, edge: 0, x: 14, w: 2.8, h: 4, head: 'round', color: '1f1a18', near: 1 },
    {
      t: 'portal',
      mass: 6,
      edge: 0,
      x: 14,
      w: 4.6,
      h: 5,
      d: 5.2,
      doorW: 2.6,
      doorH: 3.8,
      head: 'round',
      rise: 0.3,
      roofColor: 'ece9df',
      near: 1
    },
    {
      t: 'chimneys',
      at: [[-18,-36,31,1.6,1.2],[0,-39,31,1.6,1.2],[8,-35,31,1.6,1.2],[-20,0,24,1.4,1]],
      color: 'ece9df',
      near: 1
    }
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
