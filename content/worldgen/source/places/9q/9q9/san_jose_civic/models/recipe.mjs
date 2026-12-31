// San Jose Civic: A cream Mission Revival auditorium with red tile roofs, a five-arch loggia under a long iron balcony and an octagonal-topped bell tower at its east end.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'san_jose_civic',
  title: 'San Jose Civic',
  anchor: [-121.88988852,37.33074596],
  heading: -30.964,
  description: 'A cream Mission Revival auditorium with red tile roofs, a five-arch loggia under a long iron balcony and an octagonal-topped bell tower at its east end.',
  estimates: ["Outline and wall positions follow the mapped building and 7 of its mapped parts to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [
    { ring: [[-0.38,-30.66],[-0.34,-21.49],[-1.2,-21.46],[-1.08,-18.89],[34.67,-18.49],[34.75,-30.61]] },
    {
      ring: [[36.05,36.9],[38.82,34.13],[38.7,30.17],[35.93,27.4],[32.11,27.32],[29.34,30.09],[29.25,33.93],[32.23,36.82]]
    },
    {
      ring: [[39.85,9.82],[46.24,9.78],[46.16,16.37],[70.95,16.58],[71.07,5.3],[45.94,5.18],[45.95,-18.35],[46.48,-18.32],[46.6,-30.98],[40,-31.07]]
    },
    { ring: [[39.56,19.06],[40.09,34.33],[70.21,34.41],[70.42,19.3]] },
    { ring: [[46.15,19.14],[46.24,9.78],[39.85,9.82],[39.56,19.06]] },
    {
      ring: [[46.15,19.14],[70.42,19.3],[70.21,34.41],[40.09,34.33],[39.92,35.06],[38.05,37.26],[39.44,37.26],[39.36,36.93],[72.91,36.85],[72.99,16.41],[46.16,16.37]]
    },
    { ring: [[34.75,-30.61],[34.63,-23.49],[39.84,-23.41],[40,-37.98],[28.93,-37.99],[28.89,-30.54]] }
  ]
};

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'e0d3b4', trim: 'ece2c8', roof: 'a5533d', base: 'bba98a', glass: '33393e', door: '4a3226' },
  mat: { wall: 'stucco', roof: 'tile_ceramic', trim: 'plaster_lime' },
  masses: [
    {
      of: { ring: [[-5.8,31.4],[39.8,31.4],[39.8,-21],[-5.8,-21]] },
      h: 14.5,
      floors: 2,
      face: { style: 'arched', bay: 5.2, w: 1.5, h: 0.42 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 17, over: 0.5 }
    },
    {
      of: { ring: [[-6,37.6],[29.6,37.6],[29.6,31.4],[-6,31.4]] },
      h: 12,
      floors: [5.6,4.4,2],
      face: { bay: 3.5, w: 1.5, h: 0.62, surround: 'flat', rows: { "0": 'blank', "2": { w: 0.8, h: 0.5 } } },
      faces: { "2": 'blank' },
      courses: [1,2],
      cornice: 'classical',
      roof: { type: 'flat', parapet: 1 }
    },
    {
      of: 'part:0',
      h: 21,
      floors: 3,
      face: { style: 'slits', bay: 6 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 20, over: 0.5 }
    },
    {
      of: 'part:1',
      h: 18,
      floors: [6,4.4,3.8,3.8],
      face: { style: 'arched', bay: 2.4, w: 1, h: 0.55 },
      courses: [1,3],
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.9 }
    },
    {
      of: { ring: [[-72.6,30.8],[-37.9,30.8],[-37.9,-0.3],[-72.6,-0.3]] },
      h: 5.2,
      floors: 1,
      face: { style: 'arched', bay: 4, w: 1.8 },
      roof: { type: 'hip', pitch: 18, over: 0.4 }
    },
    {
      of: { ring: [[-37.9,36.9],[-6,36.9],[-6,-5],[-37.9,-5]] },
      h: 5.22,
      floors: 1,
      face: { style: 'arched', bay: 4, w: 1.8 },
      roof: { type: 'hip', pitch: 18, over: 0.4 }
    },
    {
      of: { ring: [[-12,-5],[-6,-5],[-6,-23.3],[-12,-23.3]] },
      h: 5.18,
      floors: 1,
      face: { style: 'arched', bay: 4, w: 1.8 },
      roof: { type: 'hip', pitch: 18, over: 0.4 }
    },
    {
      of: 'part:2',
      h: 5.4,
      floors: 1,
      face: { style: 'arched', bay: 4, w: 1.6 },
      roof: { type: 'hip', pitch: 20, over: 0.4 }
    },
    {
      of: 'part:3',
      h: 10.5,
      floors: 2,
      face: { style: 'arched', bay: 4.2, w: 1.5 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 22, over: 0.5 }
    },
    { of: 'part:4', h: 11, floors: 2, face: { style: 'arched', bay: 3, w: 1 }, roof: { type: 'hip', pitch: 24 } },
    {
      of: 'part:5',
      h: 6,
      floors: 1,
      face: { style: 'arched', bay: 3.4, w: 1.8 },
      roof: { type: 'shed', down: 90, pitch: 14 }
    },
    { of: 'part:6', h: 9, floors: 2, face: 'blank', roof: { type: 'hip', pitch: 20 } }
  ],
  parts: [
    { t: 'relief', mass: 1, edge: 0, x: 19.6, w: 23.4, y: 0.1, h: 4.8, d: 0.06, slot: 'glass', color: '3a2c22' },
    { t: 'gate', at: [4.199999999999999,38.1], w: 4.7, h: 5.5, thick: 0.7, arches: [{"w":3.7,"h":4.8}], color: 'e6dabc' },
    { t: 'gate', at: [8.899999999999999,38.1], w: 4.7, h: 5.5, thick: 0.7, arches: [{"w":3.7,"h":4.8}], color: 'e6dabc' },
    { t: 'gate', at: [13.6,38.1], w: 4.7, h: 5.5, thick: 0.7, arches: [{"w":3.7,"h":4.8}], color: 'e6dabc' },
    { t: 'gate', at: [18.3,38.1], w: 4.7, h: 5.5, thick: 0.7, arches: [{"w":3.7,"h":4.8}], color: 'e6dabc' },
    { t: 'gate', at: [23,38.1], w: 4.7, h: 5.5, thick: 0.7, arches: [{"w":3.7,"h":4.8}], color: 'e6dabc' },
    { t: 'balcony', mass: 1, edge: 0, x: 19.6, w: 27, depth: 1.3, y: 5.7, color: '5a4a3a' },
    { t: 'rose', mass: 1, edge: 0, x: 3, y: 9, r: 1, petals: 8 },
    {
      t: 'tower',
      at: [34,32.1],
      w: 8.4,
      n: 8,
      y: 18.9,
      h: 7.6,
      stages: [1],
      belfry: { n: 1, w: 1.7, h: 0.66, head: 'round' },
      cornice: 'classical',
      top: 'pyramid',
      topH: 6.6,
      topColor: '7d8274',
      finial: 'spire'
    },
    { t: 'balustrade', mass: 3, edges: 'all', y: 18, h: 0.9, kind: 'iron' },
    { t: 'flag', at: [8,36.6], y: 13, h: 4, color: 'b3352f' },
    { t: 'flag', at: [20,36.6], y: 13, h: 4, color: '2f4a86' }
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
