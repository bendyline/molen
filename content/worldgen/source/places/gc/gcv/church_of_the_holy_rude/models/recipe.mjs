// Church of the Holy Rude: Stirling’s Church of the Holy Rude: a grey stone church with a square west tower with battlements and a small pyramid-roofed cap house, a low nave with lean-to aisles and a taller choir ending in a polygonal apse.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'church_of_the_holy_rude',
  title: 'Church of the Holy Rude',
  anchor: [-3.944539,56.12081097],
  heading: 90,
  description: 'Stirling’s Church of the Holy Rude: a grey stone church with a square west tower with battlements and a small pyramid-roofed cap house, a low nave with lean-to aisles and a taller choir ending in a polygonal apse.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -17.2,
    z: -36.9,
    step: 6,
    nx: 7,
    h: [-1.8,-1.9,-2,-2,-2,-2.1,-2.1,-1.5,-1.5,-1.5,-1.5,-1.6,-1.7,-1.7,-1.1,-1.1,-1.1,-1.1,-1.2,-1.2,-1.3,-0.8,-0.8,-0.8,-0.8,-0.8,-0.8,-0.9,-0.5,-0.5,-0.5,-0.5,-0.5,-0.6,-0.6,-0.1,-0.1,-0.1,-0.2,-0.3,-0.4,-0.5,0.1,0.1,0,0,-0.1,-0.3,-0.4,0.4,0.3,0.2,0.1,0,-0.2,-0.5,0.5,0.4,0.3,0.1,-0.1,-0.4,-0.7,0.5,0.4,0.2,-0.1,-0.4,-0.6,-1,0.4,0.2,-0.1,-0.4,-0.7,-1.1,-1.6,0.1,-0.2,-0.5,-0.9,-1.3,-1.8,-2.3,-0.3,-0.7,-1.1,-1.6,-2.1,-2.6,-3.2,-1,-1.4,-1.9,-2.4,-3,-3.6,-4.2]
  }
};

const design = {
  front: 0,
  tone: { wall: '8d8476', roof: '565c64', trim: 'a39b8c', base: '6f685e', glass: '232a30', door: '4a3a2c' },
  mat: { wall: 'stone_sandstone', roof: 'slate' },
  masses: [
    {
      y: 0,
      cornice: 'none',
      base: false,
      floors: 1,
      of: { rect: [0.9,11.5,9.6,27,0] },
      h: 11.5,
      roof: { type: 'gable', pitch: 48, dir: 90, over: 0.25, verge: 'coped' },
      face: {
        style: 'gothic',
        bay: 4,
        w: 1.4,
        h: 0.22,
        sillAt: 0.72,
        lights: [2,1],
        trim: 'a39b8c',
        frame: '48423a',
        head: 'round'
      }
    },
    {
      y: 0.02,
      cornice: 'none',
      base: false,
      floors: 1,
      of: { rect: [-6.5,11.8,5.2,25.2,0] },
      h: 6,
      roof: { type: 'shed', down: 180, pitch: 26, over: 0.15 },
      face: { style: 'gothic', bay: 4.6, w: 2.4, h: 0.6, sillAt: 0.22, lights: [3,2], trim: 'a39b8c', frame: '48423a' }
    },
    {
      y: 0.02,
      cornice: 'none',
      base: false,
      floors: 1,
      of: { rect: [8.1,12.1,4.8,25.8,0] },
      h: 6,
      roof: { type: 'shed', down: 0, pitch: 26, over: 0.15 },
      face: { style: 'gothic', bay: 4.6, w: 2.4, h: 0.6, sillAt: 0.22, lights: [3,2], trim: 'a39b8c', frame: '48423a' }
    },
    {
      y: 0.02,
      cornice: 'none',
      base: false,
      floors: 1,
      of: { rect: [1.9,-14,12,24,0] },
      h: 16,
      roof: { type: 'gable', pitch: 45, dir: 90, over: 0.25, verge: 'coped' },
      face: {
        style: 'gothic',
        bay: 4,
        w: 2,
        h: 0.24,
        sillAt: 0.66,
        lights: [3,1],
        trim: 'a39b8c',
        frame: '48423a',
        head: 'pointed'
      }
    },
    {
      y: 0.02,
      cornice: 'none',
      base: false,
      floors: 1,
      of: { rect: [-5.9,-17.3,3.6,17.4,0] },
      h: 9,
      roof: { type: 'shed', down: 180, pitch: 22, over: 0.15 },
      face: { style: 'gothic', bay: 4.6, w: 2.4, h: 0.6, sillAt: 0.22, lights: [3,2], trim: 'a39b8c', frame: '48423a' }
    },
    {
      y: 0.02,
      cornice: 'none',
      base: false,
      floors: 1,
      of: { rect: [9.9,-16.8,4,16,0] },
      h: 9,
      roof: { type: 'shed', down: 0, pitch: 22, over: 0.15 },
      face: { style: 'gothic', bay: 4.6, w: 2.4, h: 0.6, sillAt: 0.22, lights: [3,2], trim: 'a39b8c', frame: '48423a' }
    },
    {
      y: 0.02,
      cornice: 'none',
      base: false,
      floors: 1,
      of: { apse: [1.9,-26,6,-90,6,0.3] },
      h: 15.5,
      face: { style: 'gothic', bay: 4.5, w: 2.2, h: 0.55, sillAt: 0.3, lights: [3,3], trim: 'a39b8c', frame: '48423a' },
      roof: { type: 'hip', pitch: 30, over: 0.2 }
    },
    {
      y: 0.02,
      cornice: 'none',
      base: false,
      floors: 1,
      of: { rect: [-8.5,-5,9.2,8,0] },
      h: 10,
      roof: { type: 'gable', pitch: 48, dir: 0, over: 0.25, verge: 'coped' },
      color: '8f7d72',
      face: 'blank'
    },
    {
      y: 0.02,
      cornice: 'none',
      base: false,
      floors: 1,
      of: { rect: [10.2,-5,9,8,0] },
      h: 10,
      roof: { type: 'gable', pitch: 48, dir: 0, over: 0.25, verge: 'coped' },
      color: '8f7d72',
      face: 'blank'
    },
    {
      y: 27,
      cornice: 'none',
      base: false,
      floors: 1,
      of: { rect: [4,26.3,3,3,0] },
      h: 4.2,
      face: 'blank',
      roof: { type: 'pyramid', rise: 3, over: 0.15 }
    }
  ],
  parts: [
    { t: 'window', mass: 7, edge: 3, y: 3.4, w: 2.6, h: 5.4, head: 'pointed', lights: [3,2], trim: 'a39b8c' },
    { t: 'window', mass: 8, edge: 1, y: 3.4, w: 2.6, h: 5.4, head: 'pointed', lights: [3,2], trim: 'a39b8c' },
    { t: 'buttresses', mass: 1, edges: [3], bay: 4.6, w: 0.8, d: 1, h: 5.8, pinnacle: 2 },
    { t: 'buttresses', mass: 2, edges: [1], bay: 4.6, w: 0.8, d: 1, h: 5.8, pinnacle: 2 },
    { t: 'buttresses', mass: 4, edges: [3], bay: 4.6, w: 0.9, d: 1.2, h: 9, pinnacle: 2.4 },
    { t: 'buttresses', mass: 5, edges: [1], bay: 4.6, w: 0.9, d: 1.2, h: 9, pinnacle: 2.4 },
    { t: 'buttresses', mass: 6, edges: 'all', n: 1, w: 0.8, d: 0.9, h: 14, pinnacle: 1.6 },
    {
      t: 'tower',
      at: [1.5,27.6],
      w: 8.6,
      d: 7.6,
      h: 27.5,
      stages: [1.4,1,1],
      belfry: { n: 1, w: 1.5, h: 0.6, head: 'pointed' },
      top: 'crenel',
      quoins: true
    },
    { t: 'window', at: [1.5,31.45], y: 6, w: 3.2, h: 6, head: 'pointed', lights: [3,2], deg: 0 },
    { t: 'door', at: [1.5,31.45], w: 2, h: 3.4, head: 'pointed', deg: 0 }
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
