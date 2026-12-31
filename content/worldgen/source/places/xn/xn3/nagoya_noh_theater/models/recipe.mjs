// Nagoya Noh Theater: A Noh theatre in front of Nagoya Castle, opened in 1997. Low halls with dark timber walls and silver-gray tiled roofs are grouped round two small courtyards; the gabled entrance hall steps forward to the plaza.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'nagoya_noh_theater',
  title: 'Nagoya Noh Theater',
  anchor: [136.8964371,35.1823705],
  heading: 0.094249,
  description: 'A Noh theatre in front of Nagoya Castle, opened in 1997. Low halls with dark timber walls and silver-gray tiled roofs are grouped round two small courtyards; the gabled entrance hall steps forward to the plaza.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -47.1,
    z: -49.8,
    step: 6,
    nx: 17,
    h: [2.7,3.1,3.4,3.4,3.4,3.5,3.5,3.6,3.9,4.3,4.5,4.2,3.9,3.6,3.1,2.6,1.8,2.7,2.9,3.1,3.1,3.2,3.2,3.2,3.3,3.6,4,4.2,3.9,3.6,3.2,2.9,2.5,1.7,2.6,2.7,2.7,2.8,2.8,2.8,2.9,2.9,3.1,3.4,3.5,3.3,3.1,2.8,2.5,2.1,1.4,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.6,2.6,2.7,2.8,2.8,2.7,2.4,2.1,1.6,0.9,2.5,2.5,2.5,2.5,2.5,2.4,2.2,2.1,2.2,2.2,2.2,2.2,2.2,1.9,1.5,1.1,0.4,2.5,2.5,2.5,2.5,2.5,2.2,1.9,1.7,1.8,1.8,1.7,1.5,1.4,1.1,0.7,0.3,-0.2,2.3,2.2,2.1,2.1,2.1,1.8,1.5,1.3,1.3,1.4,1.2,0.9,0.6,0.3,-0.1,-0.4,-0.9,2.1,1.8,1.6,1.4,1.3,1.2,1.1,0.9,0.7,0.6,0.5,0.3,0.1,-0.3,-0.6,-1,-1.3,1.9,1.5,1.2,0.8,0.5,0.6,0.6,0.4,0.1,-0.1,-0.2,-0.2,-0.3,-0.7,-1.1,-1.3,-1.4,1.7,1.5,1.2,0.8,0.5,0.4,0.3,0.1,-0.2,-0.5,-0.5,-0.5,-0.7,-1.1,-1.5,-1.6,-1.6,1.5,1.5,1.1,0.8,0.4,0.1,-0.1,-0.3,-0.4,-0.5,-0.5,-0.5,-0.7,-1.1,-1.5,-1.6,-1.6,1.3,1.2,0.9,0.6,0.2,-0.1,-0.5,-0.5,-0.5,-0.5,-0.5,-0.5,-0.8,-1.2,-1.6,-1.6,-1.6,1,0.8,0.5,0.1,-0.1,-0.3,-0.5,-0.5,-0.5,-0.5,-0.5,-0.5,-0.8,-1.2,-1.6,-1.5,-1.5,0.8,0.4,0.1,-0.3,-0.4,-0.5,-0.5,-0.5,-0.5,-0.5,-0.5,-0.5,-0.8,-1.3,-1.5,-1.3,-1.2,0.7,0.5,0.2,-0.1,-0.3,-0.4,-0.5,-0.5,-0.5,-0.5,-0.5,-0.5,-0.9,-1.3,-1.5,-1.1,-0.8,0.6,0.5,0.4,0.3,0,-0.3,-0.5,-0.5,-0.5,-0.5,-0.5,-0.5,-0.6,-0.8,-0.8,-0.6,-0.3,0.5,0.5,0.5,0.5,0.2,-0.2,-0.5,-0.5,-0.5,-0.5,-0.5,-0.5,-0.3,-0.1,0,0,0.1,0.5,0.5,0.5,0.5,0.3,0.1,-0.1,-0.2,-0.2,-0.2,-0.1,-0.1,0.2,0.5,0.6,0.6,0.6]
  }
};

const design = {
  front: 6,
  tone: { wall: '3b3733', wall2: 'e6e1d6', roof: 'a3aaae', trim: '4a433d', base: '8f8c86', glass: '23282b', door: '2e2723' },
  mat: { wall: 'wood_vertical', wall2: 'plaster_lime', roof: 'tile_ceramic', trim: 'wood_plain', base: 'stone_granite' },
  masses: [
    {
      of: {
        ring: [[-41.9,10.9],[-37.9,10.9],[-37.9,15.2],[-22.1,15.2],[-22.1,11],[6.6,11],[6.6,-2.9],[8.8,-2.9],[8.8,-38.4],[-13.4,-38.4],[-13.4,-44.6],[-27.9,-44.6],[-27.9,-36.2],[-37.8,-36.2],[-37.8,-6.7],[-41.9,-6.7]]
      },
      h: 4,
      floors: 1,
      face: { style: 'shoji', bay: 3, w: 2.2, h: 0.56, sillAt: 0.16, lights: [8,1], glass: '1f2325', frame: '4a433d' },
      base: { h: 0.5, out: 0.1 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 17, top: 1.6, over: 1.2 }
    },
    {
      of: { rect: [-14,-18.25,39,29.5,0] },
      y: 4,
      h: 5.6,
      floors: 1,
      face: 'blank',
      cornice: 'eaves',
      roof: { type: 'irimoya', dir: 0, rise: 6.4, over: 1.5, lift: 0.15, gablet: 0.6, gableColor: '57504a' }
    },
    {
      of: { rect: [-0.7999999999999998,16.925,16.799999999999997,22.85,0] },
      h: 4.6,
      floors: 1,
      face: { style: 'shoji', bay: 3, w: 2.2, h: 0.56, sillAt: 0.16, lights: [8,1], glass: '1f2325', frame: '4a433d' },
      base: { h: 0.5, out: 0.1 },
      cornice: 'eaves',
      roof: { type: 'gable', dir: 90, pitch: 22, over: 1.5, verge: 'board', gableColor: '2f2b28', maxGable: 24 }
    },
    {
      of: { rect: [15.825,31.5,16.450000000000003,25,0] },
      h: 4.4,
      floors: 1,
      face: { style: 'shoji', bay: 3, w: 2.2, h: 0.56, sillAt: 0.16, lights: [8,1], glass: '1f2325', frame: '4a433d' },
      base: { h: 0.5, out: 0.1 },
      cornice: 'eaves',
      roof: { type: 'gable', dir: 90, pitch: 22, over: 1.4, verge: 'board', gableColor: '2f2b28', maxGable: 24 }
    },
    {
      of: { rect: [30.85,16.25,16.3,39.099999999999994,0] },
      h: 5,
      floors: 1,
      face: { style: 'shoji', bay: 3, w: 2.2, h: 0.56, sillAt: 0.16, lights: [8,1], glass: '1f2325', frame: '4a433d' },
      base: { h: 0.5, out: 0.1 },
      cornice: 'eaves',
      roof: { type: 'gable', dir: 90, pitch: 22, over: 1.3, verge: 'board', gableColor: '2f2b28', maxGable: 24 }
    },
    {
      of: { rect: [-30,5.1,15.799999999999997,20.2,0] },
      h: 4.4,
      floors: 1,
      face: { style: 'shoji', bay: 3, w: 2.2, h: 0.56, sillAt: 0.16, lights: [8,1], glass: '1f2325', frame: '4a433d' },
      base: { h: 0.5, out: 0.1 },
      cornice: 'eaves',
      roof: { type: 'gable', dir: 90, pitch: 22, over: 1.4, verge: 'board', gableColor: '2f2b28', maxGable: 24 }
    },
    {
      of: { rect: [21.15,-25.45,24.7,25.9,0] },
      h: 5,
      floors: 1,
      face: { style: 'shoji', bay: 3, w: 2.2, h: 0.56, sillAt: 0.16, lights: [8,1], glass: '1f2325', frame: '4a433d' },
      base: { h: 0.5, out: 0.1 },
      cornice: 'eaves',
      roof: { type: 'irimoya', dir: 0, rise: 5, over: 1.3, lift: 0.1, gablet: 0.6, gableColor: '57504a' }
    },
    {
      of: { rect: [28.05,-11.5,12.100000000000001,26.799999999999997,0] },
      h: 4,
      floors: 1,
      face: { style: 'shoji', bay: 3, w: 2.2, h: 0.56, sillAt: 0.16, lights: [8,1], glass: '1f2325', frame: '4a433d' },
      base: { h: 0.5, out: 0.1 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 17, top: 1.6, over: 0.9 }
    },
    {
      of: { rect: [22.1,-3.5999999999999996,7.800000000000001,11,0] },
      h: 3.8,
      floors: 1,
      face: { style: 'shoji', bay: 3, w: 2.2, h: 0.56, sillAt: 0.16, lights: [8,1], glass: '1f2325', frame: '4a433d' },
      base: { h: 0.5, out: 0.1 },
      cornice: 'eaves',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [12.7,-0.5,12.6,4.8,0] },
      h: 3.8,
      floors: 1,
      face: { style: 'shoji', bay: 3, w: 2.2, h: 0.56, sillAt: 0.16, lights: [8,1], glass: '1f2325', frame: '4a433d' },
      base: { h: 0.5, out: 0.1 },
      cornice: 'eaves',
      roof: { type: 'gable', dir: 0, pitch: 17, over: 0.6 }
    },
    {
      of: { rect: [19.05,15.35,9.9,11.3,0] },
      h: 3.8,
      floors: 1,
      face: { style: 'shoji', bay: 3, w: 2.2, h: 0.56, sillAt: 0.16, lights: [8,1], glass: '1f2325', frame: '4a433d' },
      base: { h: 0.5, out: 0.1 },
      cornice: 'eaves',
      roof: { type: 'gable', dir: 90, pitch: 17, over: 0.6 }
    },
    {
      of: { rect: [8.850000000000001,4.3,4.9,6.6,0] },
      h: 3.8,
      floors: 1,
      face: { style: 'shoji', bay: 3, w: 2.2, h: 0.56, sillAt: 0.16, lights: [8,1], glass: '1f2325', frame: '4a433d' },
      base: { h: 0.5, out: 0.1 },
      cornice: 'eaves',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    {
      t: 'canopy',
      mass: 2,
      edge: 0,
      w: 8,
      depth: 3.4,
      y: 3.2,
      thick: 0.3,
      posts: 4,
      color: '4a433d',
      postColor: '3b3733'
    },
    { t: 'door', mass: 2, edge: 0, w: 4.4, h: 2.8, lights: [4,2], surround: 'flat', trim: '4a433d', color: '4a5458' },
    { t: 'fins', mass: 1, edges: [0,1,2,3], bay: 2.4, w: 0.22, d: 0.1, color: '57504a' }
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
