// St. Mary's Church, Rostock: St Mary’s Church in Rostock: a massive dark brick basilica with very tall narrow windows between buttresses, high steep roofs crossing at a long transept, a slim crossing spire, and a broad square west block with a tiled roof and a spired lantern.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'st_mary_s_church_rostock',
  title: 'St. Mary\'s Church, Rostock',
  anchor: [12.1387838,54.0895021],
  heading: 83,
  description: 'St Mary’s Church in Rostock: a massive dark brick basilica with very tall narrow windows between buttresses, high steep roofs crossing at a long transept, a slim crossing spire, and a broad square west block with a tiled roof and a spired lantern.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -28.5,
    z: -44.6,
    step: 6,
    nx: 12,
    h: [-1.9,-1.8,-1.6,-1.4,-1.2,-0.9,-0.7,-0.3,0,0.3,0.7,1.1,-1.8,-1.7,-1.5,-1.3,-1,-0.8,-0.5,-0.2,0.1,0.5,0.9,1.3,-1.7,-1.6,-1.4,-1.2,-0.9,-0.6,-0.3,0,0.3,0.7,1.1,1.5,-1.6,-1.5,-1.3,-1.1,-0.8,-0.5,-0.1,0.2,0.5,0.9,1.3,1.6,-1.5,-1.4,-1.2,-0.9,-0.7,-0.3,0,0.3,0.7,1.1,1.4,1.8,-1.4,-1.2,-1,-0.8,-0.5,-0.2,0.1,0.4,0.8,1.2,1.6,2,-1.3,-1,-0.8,-0.6,-0.4,-0.1,0.2,0.5,0.9,1.3,1.7,2.1,-1.1,-0.9,-0.7,-0.5,-0.2,0,0.3,0.7,1,1.4,1.8,2.3,-0.9,-0.7,-0.5,-0.3,-0.1,0.1,0.5,0.8,1.1,1.5,2,2.4,-0.7,-0.6,-0.4,-0.2,0,0.3,0.6,0.9,1.2,1.6,2.1,2.6,-0.6,-0.4,-0.2,0,0.1,0.4,0.7,1.1,1.4,1.9,2.3,2.8,-0.4,-0.3,-0.1,0.1,0.3,0.6,0.9,1.2,1.6,2.1,2.5,2.9,-0.3,-0.1,0,0.3,0.5,0.8,1.1,1.4,1.7,2.2,2.7,3.1,-0.2,0,0.2,0.4,0.7,0.9,1.2,1.5,1.9,2.3,2.8,3.2,0,0.2,0.4,0.6,0.9,1.1,1.3,1.7,2,2.4,2.8,3.2,0.2,0.4,0.6,0.8,1,1.2,1.5,1.7,2.1,2.5,2.8,3.2]
  }
};

const design = {
  tone: { wall: '9c6a50', trim: 'b89a7e', roof: '514a4a', base: '7a5a46', glass: '2c3036', door: '4a3020' },
  mat: { wall: 'brick', roof: 'tile_flat', trim: 'brick' },
  masses: [
    {
      of: { rect: [-1.3999999999999986,11.7,42,31.4,0] },
      h: 17,
      floors: 1,
      face: { style: 'lancet', bay: 4.6, w: 2.2, h: 0.82, surround: 'arch', trim: 'c9b9a0', lights: [2,4] },
      base: { h: 1.2, out: 0.3 },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 22, color: '514a4a' }
    },
    {
      of: { rect: [-2.1500000000000004,2.3000000000000007,16.3,50.6,0] },
      h: 31,
      floors: [18,13],
      face: {
        style: 'lancet',
        bay: 4.6,
        w: 2.2,
        h: 0.82,
        surround: 'arch',
        trim: 'c9b9a0',
        lights: [2,4],
        rows: { "0": 'blank' }
      },
      cornice: 'corbel',
      roof: {
        type: 'gable',
        pitch: 52,
        dir: 90,
        over: 0.25,
        color: '514a4a',
        gableColor: '9c6a50',
        maxGable: 24,
        verge: 'coped'
      },
      y: 0.02
    },
    {
      of: { rect: [3.700000000000001,3.9999999999999996,55.8,15.399999999999999,0] },
      h: 30,
      floors: 1,
      face: { style: 'lancet', bay: 5, w: 2.8, h: 0.82, surround: 'arch', trim: 'c9b9a0', lights: [2,4] },
      base: { h: 1.2, out: 0.3 },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 52, dir: 0, over: 0.25, color: '514a4a', gableColor: '9c6a50', maxGable: 24, verge: 'coped' },
      y: 0.02
    },
    {
      of: { ring: [[-19.3,-4],[-19.3,-24],[-16,-31],[-9,-36.5],[-2,-39],[6,-37],[13,-32],[17.6,-24],[17.6,-4]] },
      h: 16,
      floors: 1,
      face: { style: 'lancet', bay: 4.6, w: 2.2, h: 0.82, surround: 'arch', trim: 'c9b9a0', lights: [2,4] },
      base: { h: 1.2, out: 0.3 },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 28, color: '514a4a' },
      y: 0.02
    },
    {
      of: { apse: [-2.2,-23,8.2,270,5,0.1] },
      h: 31,
      floors: [18,13],
      face: {
        style: 'lancet',
        bay: 4.6,
        w: 2.2,
        h: 0.82,
        surround: 'arch',
        trim: 'c9b9a0',
        lights: [2,4],
        rows: { "0": 'blank' }
      },
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 52, color: '514a4a' },
      y: 0.02
    },
    {
      of: { rect: [-2.0999999999999996,33.8,33.2,12.999999999999996,0] },
      h: 46,
      floors: [14,12,10,10],
      face: {
        style: 'arched',
        bay: 3.6,
        w: 1.6,
        h: 0.74,
        surround: 'arch',
        trim: 'c9b9a0',
        rows: { "0": { style: 'arched', h: 0.4 } }
      },
      courses: [1,2,3],
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 28, color: 'a4503a' },
      y: 0.02
    },
    {
      of: { rect: [-2.3000000000000003,33.6,12.2,8,0] },
      y: 46,
      h: 14,
      floors: 2,
      face: { style: 'arched', bay: 2.8, w: 1.3 },
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 55, color: 'a4503a' }
    }
  ],
  parts: [
    {
      t: 'turned',
      at: [-2.2,33.6],
      n: 8,
      slot: 'trim',
      color: '4f7a68',
      layers: [[66,3],[72,2.6],[72.3,3.3],[75,2],[76,1.4],[78,1.6],[86,0.1]]
    },
    { t: 'finial', at: [-2.2,86,33.6], h: 2.2, kind: 'vane' },
    { t: 'turned', at: [-2.2,4], n: 8, slot: 'trim', color: '454b4c', layers: [[40,2],[55,1.8],[55.3,2.4],[70,0.08]] },
    { t: 'buttresses', mass: 3, edges: 'all', bay: 5, w: 1, d: 1.6, h: 16 },
    { t: 'buttresses', mass: 0, edges: [1,3], bay: 4.6, w: 1, d: 1.4, h: 17 },
    { t: 'buttresses', mass: 4, edges: 'all', bay: 5, w: 0.9, d: 1.2, h: 30 },
    { t: 'window', mass: 2, edge: 1, y: 9, w: 7, h: 17, head: 'pointed' },
    { t: 'window', mass: 2, edge: 3, y: 9, w: 7, h: 17, head: 'pointed' },
    { t: 'door', mass: 5, edge: 0, w: 3, h: 5, head: 'pointed', surround: 'arch' }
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
