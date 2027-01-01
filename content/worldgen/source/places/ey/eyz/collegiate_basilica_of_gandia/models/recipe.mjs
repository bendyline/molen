// Collegiate Basilica of Gandia: La Seu of Gandia: an ochre Gothic church with a flat terraced roof, tall square buttresses, a polygonal apse with pointed windows, the Apostles doorway at the other end and a slender belfry with a clock, octagonal stages and a small dome.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'collegiate_basilica_of_gandia',
  title: 'Collegiate Basilica of Gandia',
  anchor: [-0.18027827,38.96704066],
  heading: 102.87500156,
  description: 'La Seu of Gandia: an ochre Gothic church with a flat terraced roof, tall square buttresses, a polygonal apse with pointed windows, the Apostles doorway at the other end and a slender belfry with a clock, octagonal stages and a small dome.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'c3ac86', trim: 'd6c5a0', roof: 'a8714f', base: 'a89473', glass: '343a40', door: '5a3f2a' },
  mat: { wall: 'stone_sandstone', roof: 'tile_ceramic', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [3.6,8,23.4,39.6,0] },
      h: 19,
      floors: 1,
      face: 'blank',
      faces: {
        "1": { style: 'gothic', bay: 6.6, w: 1.1, h: 0.2, sillAt: 0.66 },
        "3": { style: 'gothic', bay: 6.6, w: 1.1, h: 0.2, sillAt: 0.66 }
      },
      base: { h: 1, out: 0.2 },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 1 }
    },
    {
      of: { ring: [[-4.6,-11.8],[15.6,-11.8],[15.8,-20],[11,-27.6],[0,-27.6],[-4.8,-20]] },
      h: 16.2,
      floors: 1,
      face: { style: 'gothic', bay: 7, w: 1.9, h: 0.46, sillAt: 0.42, lights: [2,3] },
      base: { h: 1, out: 0.2 },
      cornice: 'band',
      roof: { type: 'hip', pitch: 16, over: 0.25 }
    },
    {
      of: { rect: [-10.6,-12,10.4,17,0] },
      h: 11,
      floors: 1,
      face: { style: 'gothic', bay: 6, w: 1.2, h: 0.3, sillAt: 0.42, lights: [2,3] },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.7 }
    },
    {
      of: { rect: [14.4,-22.6,4.6,10,0] },
      h: 5.6,
      floors: 2,
      face: { style: 'mill', bay: 2.8, w: 0.9 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 24, over: 0.35 }
    },
    {
      of: { rect: [-10.4,-21.5,6.4,6.4,0] },
      h: 22.4,
      floors: 1,
      color: 'cdb98f',
      face: 'blank',
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.8 }
    }
  ],
  parts: [
    { t: 'buttresses', mass: 0, edges: [1,3], n: 5, w: 1.7, d: 1.5, h: 21.2 },
    { t: 'buttresses', mass: 0, edges: [0], n: 2, w: 2.2, d: 2, h: 21.6 },
    { t: 'buttresses', mass: 1, edges: [1,2,3,4,5], n: 1, w: 0.9, d: 1, h: 14 },
    { t: 'door', mass: 0, edge: 0, w: 3.6, h: 6.2, head: 'pointed', hood: 'pediment', steps: 2 },
    { t: 'rose', mass: 0, edge: 0, x: 6.1, y: 7.4, r: 1, petals: 6 },
    { t: 'rose', mass: 0, edge: 0, x: 17.299999999999997, y: 7.4, r: 1, petals: 6 },
    {
      t: 'tower',
      at: [-10.4,-21.5],
      w: 5.6,
      d: 5.6,
      y: 22.4,
      h: 9,
      stages: [1],
      belfry: { n: 1, w: 1.8, h: 0.66 },
      color: 'd6c5a0',
      top: 'flat'
    },
    {
      t: 'turned',
      at: [-13,-24.1],
      layers: [[31.4,0.35],[32.6,0.35],[32.7,0.42],[33.1,0.42]],
      n: 8,
      color: 'd6c5a0',
      near: 1
    },
    { t: 'turned', at: [-13,-24.1], layers: [[33.1,0.35],[34.8,0.05]], n: 8, color: 'd6c5a0', near: 1 },
    {
      t: 'turned',
      at: [-7.800000000000001,-24.1],
      layers: [[31.4,0.35],[32.6,0.35],[32.7,0.42],[33.1,0.42]],
      n: 8,
      color: 'd6c5a0',
      near: 1
    },
    { t: 'turned', at: [-7.800000000000001,-24.1], layers: [[33.1,0.35],[34.8,0.05]], n: 8, color: 'd6c5a0', near: 1 },
    {
      t: 'turned',
      at: [-7.800000000000001,-18.9],
      layers: [[31.4,0.35],[32.6,0.35],[32.7,0.42],[33.1,0.42]],
      n: 8,
      color: 'd6c5a0',
      near: 1
    },
    { t: 'turned', at: [-7.800000000000001,-18.9], layers: [[33.1,0.35],[34.8,0.05]], n: 8, color: 'd6c5a0', near: 1 },
    {
      t: 'turned',
      at: [-13,-18.9],
      layers: [[31.4,0.35],[32.6,0.35],[32.7,0.42],[33.1,0.42]],
      n: 8,
      color: 'd6c5a0',
      near: 1
    },
    { t: 'turned', at: [-13,-18.9], layers: [[33.1,0.35],[34.8,0.05]], n: 8, color: 'd6c5a0', near: 1 },
    {
      t: 'tower',
      at: [-10.4,-21.5],
      n: 8,
      r: 2.45,
      y: 31.4,
      h: 5.8,
      stages: [1],
      belfry: false,
      clock: { r: 1.15 },
      color: 'd6c5a0',
      top: 'flat'
    },
    {
      t: 'turned',
      at: [-10.4,-21.5],
      layers: [[37.2,2.9],[37.7,2.9],[37.7,1.7],[40.2,1.7],[40.5,2.1],[40.8,2.1]],
      n: 8,
      color: 'd6c5a0'
    },
    {
      t: 'turned',
      at: [-10.4,-21.5],
      layers: [[40.8,1.85],[42,1.6],[42.9,0.9],[43.3,0.35],[44.6,0.3]],
      n: 8,
      color: '8c6f58'
    },
    {
      t: 'rods',
      color: '45413c',
      lines: [[[-10.4,44.4,-21.5],[-10.4,46.6,-21.5],0.12],[[-11.016,45.896,-21.5],[-9.784,45.896,-21.5],0.11]]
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
