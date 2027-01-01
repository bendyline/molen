// Philbrook Museum of Art: The Philbrook Museum: a long rose-stucco Italian Renaissance villa with low red tile roofs, and the public entrance with its octagonal rotunda, great arched window and three small canopies.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'philbrook_museum_of_art',
  title: 'Philbrook Museum of Art',
  anchor: [-95.96991748,36.12377478],
  heading: -86.82,
  description: 'The Philbrook Museum: a long rose-stucco Italian Renaissance villa with low red tile roofs, and the public entrance with its octagonal rotunda, great arched window and three small canopies.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-18.61,-33.37],[-18.44,-30.24],[-41.89,-30.63],[-41.72,-27.5],[-58.83,-26.79],[-59.05,-30.88],[-68.2,-30.37],[-67.95,-25.8],[-73.01,-25.52],[-72.79,-17.32],[-67.73,-17.36],[-67.7,-12.53],[-58.53,-12.79],[-58.77,-17.14],[-41.38,-17.13],[-40.01,-5.61],[-28.67,-5.76],[-28.49,-2.39],[-22.47,-2.73],[-22.65,-6.09],[-10.6,-6.52],[-9.82,-14.3],[-5.25,-14.55],[-5.22,-18.42],[2.49,-18.85],[2.62,-12.08],[13.55,-2.31],[11.36,1.92],[15.27,2.67],[10.61,22.98],[6.7,22.22],[5.7,25.9],[16.36,35.22],[29.01,6.49],[65.51,15.58],[72.94,-15.99],[59.97,-18.9],[59.77,-31.2],[40.06,-29.39],[39.55,-34.19],[30.4,-33.92],[30.64,-29.59],[25.73,-35.11],[15.85,-34.8],[12.79,-29.07],[11.32,-33.59],[2.18,-33.08],[2.25,-27.53],[-10.34,-28.04],[-10.66,-33.81]]
    }
  ],
  parts: []
};

const design = {
  front: 2,
  ground: false,
  tone: { wall: 'd4a98c', trim: 'e3d2b8', roof: 'a85a42', base: 'b39a84', glass: '2c3438', door: '33302c' },
  mat: { wall: 'stucco', roof: 'tile_ceramic', trim: 'stone_limestone' },
  masses: [
    {
      of: 'plan',
      h: 7.4,
      floors: 2,
      face: { bay: 4.4, w: 1.3, h: 0.55, surround: 'flat', trim: 'e3d2b8', shutters: { color: '2f5240', kind: 'louvre' } },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 18, over: 0.5, top: 9.6 }
    },
    {
      of: { circle: [32,-12,10.5,8,22.5] },
      y: 0.02,
      h: 14.2,
      floors: [8,5.6],
      face: { bay: 3.4, w: 1, h: 0.4, rows: { "0": 'blank' }, shutters: { color: '2f5240', kind: 'louvre' } },
      cornice: 'classical',
      roof: { type: 'hip', pitch: 17, color: 'b5ab9a' }
    },
    {
      of: { ring: [[25,-16],[39,-16],[39,-36.2],[25,-36.2]] },
      y: 0.02,
      h: 12,
      floors: 1,
      face: 'blank',
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.8 }
    }
  ],
  parts: [
    { t: 'window', mass: 2, edge: 2, y: 5, w: 4.6, h: 5.8, head: 'round', surround: 'arch', lights: [4,5] },
    { t: 'door', mass: 2, edge: 2, x: 2.8, w: 1.7, h: 3 },
    { t: 'door', mass: 2, edge: 2, x: 7, w: 1.7, h: 3 },
    { t: 'door', mass: 2, edge: 2, x: 11.2, w: 1.7, h: 3 },
    {
      t: 'portico',
      mass: 2,
      edge: 2,
      x: 2.8,
      w: 3.6,
      depth: 1.8,
      h: 3.4,
      n: 2,
      r: 0.08,
      order: 'square',
      ped: 1.3,
      roofColor: '4d4a44'
    },
    {
      t: 'portico',
      mass: 2,
      edge: 2,
      x: 7,
      w: 3.6,
      depth: 1.8,
      h: 3.4,
      n: 2,
      r: 0.08,
      order: 'square',
      ped: 1.3,
      roofColor: '4d4a44'
    },
    {
      t: 'portico',
      mass: 2,
      edge: 2,
      x: 11.2,
      w: 3.6,
      depth: 1.8,
      h: 3.4,
      n: 2,
      r: 0.08,
      order: 'square',
      ped: 1.3,
      roofColor: '4d4a44'
    },
    { t: 'turned', at: [32,-12], color: '55564e', layers: [[17.1,2.4],[18.1,2.4],[18.3,0.2]] }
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
