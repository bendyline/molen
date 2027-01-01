// St Edmundsbury Cathedral: St Edmundsbury Cathedral in Bury St Edmunds: a pale limestone Gothic church with the tall square Millennium Tower, its pierced parapet and corner pinnacles, over the crossing.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'st_edmundsbury_cathedral',
  title: 'St Edmundsbury Cathedral',
  anchor: [0.7170631,52.2439339],
  heading: 79,
  description: 'St Edmundsbury Cathedral in Bury St Edmunds: a pale limestone Gothic church with the tall square Millennium Tower, its pierced parapet and corner pinnacles, over the crossing.',
  estimates: ["Outline and wall positions follow the mapped building and 5 of its mapped parts to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [
    { ring: [[-1.12,-38.87],[-11.3,-39.17],[-11.44,-36.58],[-13.76,-21.77],[-1.32,-21.58]] },
    { ring: [[15.89,-14.32],[15.98,-32.94],[8.88,-32.82],[8.65,-14.42]] },
    { ring: [[-1.32,-14.87],[-1.32,-21.58],[-7.62,-21.69],[-7.84,-14.84]] },
    {
      ring: [[-7.62,-21.69],[-13.76,-21.77],[-15.05,-15.12],[-13.26,-14.77],[-13.59,-4.41],[-12.12,-4.31],[-12.36,25.62],[-13.63,27.43],[-16.61,27.4],[-16.55,30.96],[-8.2,31.1]]
    },
    { ring: [[-8.2,31.1],[-16.55,30.96],[-16.66,38.2],[-8.27,38.15]] }
  ]
};

const design = {
  front: 15,
  ground: false,
  tone: { wall: 'd3c4a0', trim: 'e2d6b6', roof: '6b7077', base: 'a89c80', glass: '343b42', door: '4a3423' },
  mat: { wall: 'stone_limestone', roof: 'metal_standing_seam', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [3.8,17,10.6,42.4,0] },
      h: 17,
      floors: [9,8],
      face: {
        style: 'gothic',
        bay: 4.2,
        w: 2,
        h: 0.68,
        trim: 'e2d6b6',
        glass: '343b42',
        lights: [3,3],
        rows: { "0": 'blank', "1": { style: 'gothic', w: 2.2, h: 0.65 } }
      },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 34, dir: 90, verge: 'coped' }
    },
    {
      of: { rect: [3.8,17,23.8,42,0] },
      h: 9,
      floors: 1,
      face: { style: 'gothic', bay: 4.6, w: 2.4, h: 0.68, trim: 'e2d6b6', glass: '343b42', lights: [3,3] },
      base: { h: 1 },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1, crenel: { w: 0.7, gap: 0.6, h: 0.5 } }
    },
    {
      of: { rect: [3.9,-9.4,24,10,0] },
      h: 17,
      floors: 1,
      face: { style: 'gothic', bay: 4.6, w: 3.4, h: 0.72, trim: 'e2d6b6', glass: '343b42', lights: [3,3] },
      base: { h: 1 },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 40, verge: 'coped' }
    },
    {
      of: { rect: [3.8,-25.6,10.4,22.6,0] },
      h: 18,
      floors: [9,9],
      face: {
        style: 'gothic',
        bay: 4.2,
        w: 2.4,
        h: 0.68,
        trim: 'e2d6b6',
        glass: '343b42',
        lights: [3,3],
        rows: { "1": { w: 2, h: 0.6 } }
      },
      faces: { "2": { style: 'gothic', bay: 4.6, w: 2, h: 0.8, trim: 'e2d6b6', glass: '343b42', lights: [3,3], n: 3 } },
      base: { h: 1 },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 42, dir: 90, verge: 'coped' }
    },
    {
      of: 'part:0',
      h: 7,
      floors: 1,
      face: { style: 'gothic', bay: 4.6, w: 2.4, h: 0.68, trim: 'e2d6b6', glass: '343b42', lights: [3,3] },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1, crenel: { w: 0.7, gap: 0.6, h: 0.5 } }
    },
    {
      of: 'part:1',
      h: 9,
      floors: 1,
      face: { style: 'gothic', bay: 4.6, w: 2.4, h: 0.68, trim: 'e2d6b6', glass: '343b42', lights: [3,3] },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1, crenel: { w: 0.7, gap: 0.6, h: 0.5 } }
    },
    {
      of: 'part:2',
      h: 10,
      floors: 1,
      face: { style: 'gothic', bay: 4.6, w: 2.4, h: 0.68, trim: 'e2d6b6', glass: '343b42', lights: [3,3] },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1, crenel: { w: 0.7, gap: 0.6, h: 0.5 } }
    },
    {
      of: 'part:3',
      h: 4,
      floors: 1,
      face: { style: 'gothic', bay: 4.6, w: 2.4, h: 0.6, trim: 'e2d6b6', glass: '343b42', lights: [3,3] },
      roof: { type: 'flat' }
    },
    {
      of: 'part:4',
      h: 7,
      floors: 1,
      face: { style: 'gothic', bay: 4.6, w: 2.4, h: 0.68, trim: 'e2d6b6', glass: '343b42', lights: [3,3] },
      roof: { type: 'gable', pitch: 34 }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [3.8,-9.4],
      y: 16,
      w: 10.6,
      h: 25,
      stages: [9,16],
      shrink: 1,
      deg: 0,
      faces: { "0": { style: 'gothic', bay: 4, w: 1.6, h: 0.6, trim: 'e2d6b6' } },
      belfry: { n: 2, w: 2.2, h: 0.74, head: 'pointed' },
      buttress: false,
      cornice: 'corbel',
      top: 'crenel',
      crenel: { w: 0.7, gap: 0.5, h: 1.8 },
      parapet: 2.4
    },
    {
      t: 'tower',
      at: [-1.5,-14.7],
      y: 16,
      w: 1.6,
      n: 8,
      h: 29,
      stages: [9,16,4],
      belfry: false,
      top: 'spire',
      topH: 6.4,
      topColor: 'e2d6b6',
      topSlot: 'wall',
      finial: 'ball'
    },
    {
      t: 'tower',
      at: [9.1,-14.7],
      y: 16,
      w: 1.6,
      n: 8,
      h: 29,
      stages: [9,16,4],
      belfry: false,
      top: 'spire',
      topH: 6.4,
      topColor: 'e2d6b6',
      topSlot: 'wall',
      finial: 'ball'
    },
    {
      t: 'tower',
      at: [-1.5,-4.1000000000000005],
      y: 16,
      w: 1.6,
      n: 8,
      h: 29,
      stages: [9,16,4],
      belfry: false,
      top: 'spire',
      topH: 6.4,
      topColor: 'e2d6b6',
      topSlot: 'wall',
      finial: 'ball'
    },
    {
      t: 'tower',
      at: [9.1,-4.1000000000000005],
      y: 16,
      w: 1.6,
      n: 8,
      h: 29,
      stages: [9,16,4],
      belfry: false,
      top: 'spire',
      topH: 6.4,
      topColor: 'e2d6b6',
      topSlot: 'wall',
      finial: 'ball'
    },
    {
      t: 'tower',
      at: [-1.5,-9.4],
      y: 41,
      w: 0.8,
      n: 8,
      h: 2.6,
      stages: 1,
      belfry: false,
      top: 'spire',
      topH: 2.6,
      topColor: 'e2d6b6',
      topSlot: 'wall',
      finial: false,
      near: 1
    },
    {
      t: 'tower',
      at: [9.1,-9.4],
      y: 41,
      w: 0.8,
      n: 8,
      h: 2.6,
      stages: 1,
      belfry: false,
      top: 'spire',
      topH: 2.6,
      topColor: 'e2d6b6',
      topSlot: 'wall',
      finial: false,
      near: 1
    },
    {
      t: 'tower',
      at: [3.8,-14.7],
      y: 41,
      w: 0.8,
      n: 8,
      h: 2.6,
      stages: 1,
      belfry: false,
      top: 'spire',
      topH: 2.6,
      topColor: 'e2d6b6',
      topSlot: 'wall',
      finial: false,
      near: 1
    },
    {
      t: 'tower',
      at: [3.8,-4.1000000000000005],
      y: 41,
      w: 0.8,
      n: 8,
      h: 2.6,
      stages: 1,
      belfry: false,
      top: 'spire',
      topH: 2.6,
      topColor: 'e2d6b6',
      topSlot: 'wall',
      finial: false,
      near: 1
    },
    { t: 'window', mass: 0, edge: 0, y: 8.4, w: 6.4, h: 7.6, lights: [5,5], head: 'pointed' },
    { t: 'door', mass: 1, edge: 0, w: 3, h: 4.6, head: 'pointed' },
    { t: 'buttresses', mass: 1, edges: [1,3], bay: 4.2, w: 0.8, d: 1, h: 9, pinnacle: 1.8 },
    { t: 'buttresses', mass: 3, edges: [1,3], bay: 4.2, w: 0.7, d: 0.9, h: 17, pinnacle: 2 },
    { t: 'buttresses', mass: 2, edges: [1,3], n: 1, w: 1.2, d: 1.1, h: 18, pinnacle: 2.4 }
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
