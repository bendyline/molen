// Rhodes Hall: Rhodes Hall on Peachtree Street in Atlanta: a Romanesque mansion of rough gray granite with a tall square battlemented tower, a turret with a red conical cap, red tile roofs and an open porch of round arches.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'rhodes_hall',
  title: 'Rhodes Hall',
  anchor: [-84.3883425,33.79594308],
  heading: 0,
  description: 'Rhodes Hall on Peachtree Street in Atlanta: a Romanesque mansion of rough gray granite with a tall square battlemented tower, a turret with a red conical cap, red tile roofs and an open porch of round arches.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 1,
  tone: { wall: 'a8a39a', trim: 'b9b3a8', roof: '9c4f3e', base: '8d877e', glass: '2d353c', door: '4a3222' },
  mat: { wall: 'stone_drywall', roof: 'tile_ceramic', trim: 'stone_granite', base: 'stone_granite' },
  masses: [
    {
      of: { rect: [-2.25,-5.25,17.5,14.5,0] },
      h: 9,
      floors: 2,
      face: { style: 'arched', bay: 3.4, w: 1.3, h: 0.55, surround: 'arch', frame: 'e6e2d8' },
      base: { h: 1.2, out: 0.15 },
      courses: [1],
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 40, over: 0.2 }
    },
    {
      of: { rect: [-1.5,4.25,17,6.5,0] },
      y: 0.02,
      h: 8.6,
      floors: 2,
      face: { style: 'arched', bay: 3.2, w: 1.2, h: 0.55, surround: 'arch', frame: 'e6e2d8' },
      base: { h: 1.2, out: 0.15 },
      courses: [1],
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 38, over: 0.2 }
    },
    {
      of: { rect: [-13.75,-3.5,5.5,11.2,0] },
      y: 0.04,
      h: 7.4,
      floors: 2,
      face: { style: 'arched', bay: 2.8, w: 1.1, h: 0.55, frame: 'e6e2d8' },
      base: { h: 1.2, out: 0.1 },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 32 }
    },
    {
      of: { rect: [-3.75,10.25,8.7,5.5,0] },
      y: 0.06,
      h: 6.4,
      floors: 2,
      face: { style: 'arched', bay: 2.9, w: 1.1, h: 0.55, frame: 'e6e2d8' },
      base: { h: 1.2, out: 0.1 },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.7, gap: 0.6, h: 0.5 } }
    },
    {
      of: { rect: [10.85,-6.800000000000001,8.7,11.5,0] },
      y: 0.08,
      h: 1,
      floors: 1,
      face: 'blank',
      slot: 'base',
      cornice: 'none',
      base: false,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [11.15,-6.8,9.3,12.4,0] },
      y: 4.9,
      h: 0.7,
      floors: 1,
      face: 'blank',
      cornice: 'corbel',
      base: false,
      roof: { type: 'flat', parapet: 0.7, crenel: { w: 0.55, gap: 0.45, h: 0.35 } }
    },
    { of: { rect: [11.05,-6.9,9.1,12.2,0] }, y: 1, h: 3.9, floors: 1, hidden: true }
  ],
  parts: [
    { t: 'arcade', mass: 6, edge: 1, depth: 0, thick: 0.9, h: 3.9, bay: 4.06, w: 2.9, open: 3.3, roof: 0 },
    { t: 'arcade', mass: 6, edge: 2, depth: 0, thick: 0.9, h: 3.9, bay: 4.5, w: 3, open: 3.3, roof: 0 },
    { t: 'steps', mass: 4, edge: 1, w: 3.4, n: 5, h: 1, out: 0.4 },
    { t: 'door', mass: 0, edge: 1, u: 0.45, y: 1, w: 1.8, h: 3, head: 'round' },
    {
      t: 'tower',
      at: [8.6,2.2],
      w: 6,
      d: 6,
      y: 0.02,
      h: 17.4,
      stages: [1,1,1,0.9],
      shrink: 1,
      belfry: { n: 2, w: 0.9, h: 0.6 },
      top: 'crenel'
    },
    {
      t: 'tower',
      at: [4.6,6.6],
      r: 2.9,
      n: 'round',
      h: 10.4,
      stages: [1,1,1],
      belfry: { n: 8, w: 0.7, h: 0.55 },
      top: 'cone',
      topH: 3.6,
      topColor: '9c4f3e'
    },
    {
      t: 'tower',
      at: [6,-11.6],
      r: 2.1,
      n: 'round',
      h: 12.4,
      stages: [1.6,1,1],
      belfry: { n: 6, w: 0.6, h: 0.55 },
      top: 'cone',
      topH: 4,
      topColor: '9c4f3e',
      finial: 'cross'
    },
    { t: 'gable', mass: 0, edge: 1, u: 0.35, w: 4.6, h: 4.2, out: 0.3, window: true },
    { t: 'chimneys', at: [[-6,-8,15,1.4,0.9],[1,-3,15.2,1.4,0.9],[-7,4.2,13.8,1.1,0.8]], color: 'a09a90' }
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
