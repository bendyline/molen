// King Yin Lei: King Yin Lei in Hong Kong, a Chinese Renaissance mansion of the 1930s: red brick wings round a courtyard with green glazed roofs, a two-storey loggia with sandstone-colored columns on the garden front and a small pavilion with upturned eaves on top.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'king_yin_lei',
  title: 'King Yin Lei',
  anchor: [114.18081071,22.26675839],
  heading: 0,
  description: 'King Yin Lei in Hong Kong, a Chinese Renaissance mansion of the 1930s: red brick wings round a courtyard with green glazed roofs, a two-storey loggia with sandstone-colored columns on the garden front and a small pavilion with upturned eaves on top.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  ground: false,
  tone: { wall: 'b3705a', wall2: 'b3705a', trim: 'cda98a', roof: '3d6e55', base: 'cfc6b4', glass: '3a4347', door: '4a382c' },
  mat: { wall: 'brick', wall2: 'brick', trim: 'plaster_lime', roof: 'tile_glazed', base: 'stone_granite' },
  masses: [
    {
      of: { rect: [11.19,-6.75,18.8,6.8,7.3] },
      h: 9.2,
      floors: [4.8,4.4],
      face: {
        style: 'georgian',
        bay: 3.7,
        w: 1.25,
        h: 0.52,
        sillAt: 0.2,
        surround: 'flat',
        trim: 'e2dccb',
        lights: [2,3],
        frame: '3a3f3c'
      },
      base: { h: 0.5 },
      cornice: 'none',
      roof: { type: 'none' }
    },
    {
      of: { rect: [-0.44,-9.65,5,10.4,7.3] },
      y: 0.02,
      h: 9.2,
      floors: [4.8,4.4],
      face: {
        style: 'georgian',
        bay: 4.6,
        w: 1.5,
        h: 0.52,
        sillAt: 0.2,
        surround: 'flat',
        trim: 'e2dccb',
        lights: [2,3],
        frame: '3a3f3c'
      },
      base: { h: 0.5 },
      cornice: 'none',
      roof: { type: 'none' }
    },
    {
      of: { rect: [23.17,-6.62,5,10.4,7.3] },
      y: 0.02,
      h: 9.2,
      floors: [4.8,4.4],
      face: {
        style: 'georgian',
        bay: 4.6,
        w: 1.5,
        h: 0.52,
        sillAt: 0.2,
        surround: 'flat',
        trim: 'e2dccb',
        lights: [2,3],
        frame: '3a3f3c'
      },
      base: { h: 0.5 },
      cornice: 'none',
      roof: { type: 'none' }
    },
    {
      of: { rect: [11.37,-8.14,21,9.8,7.3] },
      y: 9.2,
      h: 0.4,
      floors: 1,
      face: 'blank',
      slot: 'trim',
      color: 'dfe2da',
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 27, over: 1.2, trim: 'd6cdb2', color: '3d6e55' }
    },
    {
      of: { rect: [-0.49,-9.25,5.4,11.2,7.3] },
      y: 9.2,
      h: 0.45,
      floors: 1,
      face: 'blank',
      slot: 'trim',
      color: 'dfe2da',
      base: false,
      cornice: 'none',
      roof: {
        type: 'irimoya',
        pitch: 30,
        lift: 0.8,
        over: 1.25,
        gablet: 0.5,
        gableColor: 'c9b99d',
        trim: 'd6cdb2',
        color: '3d6e55',
        dir: 97.3
      }
    },
    {
      of: { rect: [23.12,-6.23,5.4,11.2,7.3] },
      y: 9.2,
      h: 0.45,
      floors: 1,
      face: 'blank',
      slot: 'trim',
      color: 'dfe2da',
      base: false,
      cornice: 'none',
      roof: {
        type: 'irimoya',
        pitch: 30,
        lift: 0.8,
        over: 1.25,
        gablet: 0.5,
        gableColor: 'c9b99d',
        trim: 'd6cdb2',
        color: '3d6e55',
        dir: 97.3
      }
    },
    {
      of: { rect: [11.34,-7.94,7,5.2,7.3] },
      y: 9.4,
      h: 3.7,
      floors: 1,
      face: 'blank',
      faces: {
        "0": {
          style: 'georgian',
          bay: 1.5,
          w: 1,
          h: 0.4,
          sillAt: 0.42,
          surround: 'flat',
          trim: 'e2dccb',
          lights: [2,3],
          frame: '3a3f3c',
          n: 3
        },
        "2": {
          style: 'georgian',
          bay: 1.9,
          w: 1.2,
          h: 0.4,
          sillAt: 0.42,
          surround: 'flat',
          trim: 'e2dccb',
          lights: [2,3],
          frame: '3a3f3c',
          n: 3
        }
      },
      base: false,
      cornice: 'none',
      roof: {
        type: 'irimoya',
        pitch: 34,
        lift: 1.1,
        over: 1.5,
        gablet: 0.5,
        gableColor: 'c9b99d',
        trim: 'd6cdb2',
        color: '3d6e55',
        dir: 7.3
      }
    },
    {
      of: { rect: [-1.64,2.9,6,14.8,7.3] },
      y: 0.02,
      h: 7.4,
      floors: [3.9,3.5],
      face: {
        style: 'georgian',
        bay: 3.2,
        w: 1.1,
        h: 0.52,
        sillAt: 0.2,
        surround: 'flat',
        trim: 'e2dccb',
        lights: [2,3],
        frame: '3a3f3c'
      },
      faces: { "0": 'blank' },
      base: { h: 0.5 },
      cornice: 'none',
      roof: {
        type: 'irimoya',
        pitch: 30,
        lift: 0.6,
        over: 1,
        gablet: 0.5,
        gableColor: 'c9b99d',
        trim: 'd6cdb2',
        color: '3d6e55',
        dir: 97.3
      }
    },
    {
      of: { rect: [21.17,5.82,6,14.8,7.3] },
      y: 0.02,
      h: 7.4,
      floors: [3.9,3.5],
      face: {
        style: 'georgian',
        bay: 3.2,
        w: 1.1,
        h: 0.52,
        sillAt: 0.2,
        surround: 'flat',
        trim: 'e2dccb',
        lights: [2,3],
        frame: '3a3f3c'
      },
      faces: { "0": 'blank' },
      base: { h: 0.5 },
      cornice: 'none',
      roof: {
        type: 'irimoya',
        pitch: 30,
        lift: 0.6,
        over: 1,
        gablet: 0.5,
        gableColor: 'c9b99d',
        trim: 'd6cdb2',
        color: '3d6e55',
        dir: 97.3
      }
    },
    {
      of: { rect: [8.95,10.71,16.8,2.6,7.3] },
      y: 0.02,
      h: 3.8,
      floors: 1,
      face: 'blank',
      base: { h: 0.5 },
      cornice: 'none',
      roof: { type: 'hip', pitch: 32, over: 0.9, trim: 'd6cdb2', color: '3d6e55' }
    },
    {
      of: { ring: [[-26.7,9.1],[-21.2,14.4],[-14,8.3],[-4.6,9.4],[-3.6,0],[-7.4,-1.1],[-14.8,-2.2]] },
      y: 0.02,
      h: 4.4,
      floors: 1,
      face: {
        style: 'georgian',
        bay: 3.2,
        w: 1.1,
        h: 0.52,
        sillAt: 0.2,
        surround: 'flat',
        trim: 'e2dccb',
        lights: [2,3],
        frame: '3a3f3c'
      },
      base: { h: 0.5 },
      cornice: 'none',
      roof: { type: 'hip', pitch: 22, max: 2.1, over: 0.8, trim: 'd6cdb2', color: '3d6e55' }
    },
    {
      of: { rect: [11.19,-6.75,18.8,6.8,7.3] },
      y: 4.85,
      h: 4.3,
      hidden: true,
      floors: 1,
      face: 'blank',
      roof: { type: 'none' }
    }
  ],
  parts: [
    {
      t: 'colonnade',
      mass: 0,
      edge: 2,
      depth: 2.9,
      y: 0.02,
      h: 4,
      n: 5,
      r: 0.27,
      beam: 0.3,
      order: 'doric',
      color: 'cda98a',
      roof: 0
    },
    {
      t: 'colonnade',
      mass: 11,
      edge: 2,
      depth: 2.7,
      y: 0,
      h: 3.65,
      n: 5,
      r: 0.22,
      beam: 0.3,
      order: 'doric',
      color: 'cda98a',
      roof: 0
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'dfe2da',
      at: [[11.81,4.35,-11.61,18.9,0.5,3.1,7.3],[11.97,8.62,-12.82,18.9,0.58,0.3,7.3]]
    },
    { t: 'boxes', slot: 'trim', color: 'c9947a', at: [[11.97,4.85,-12.88,18.6,0.95,0.14,7.3]] },
    {
      t: 'sheet',
      slot: 'roof',
      color: '3d6e55',
      faces: [
        [[2.47,4.8,-14.26],[21.52,4.8,-11.83],[22.58,4.1,-13.05],[1.75,4.1,-15.72]],
        [[2.47,4.8,-14.26],[1.75,4.1,-15.72],[1.58,4.1,-14.38]],
        [[21.52,4.8,-11.83],[22.58,4.1,-13.05],[22.41,4.1,-11.71]]
      ]
    },
    {
      t: 'colonnade',
      mass: 0,
      edge: 0,
      depth: 2.2,
      y: 0.02,
      h: 4,
      n: 6,
      r: 0.22,
      beam: 0.3,
      order: 'doric',
      color: 'cda98a',
      roof: 0,
      near: 1
    },
    {
      t: 'colonnade',
      mass: 11,
      edge: 0,
      depth: 2,
      y: 0,
      h: 2.9,
      n: 6,
      r: 0.2,
      beam: 0.3,
      order: 'doric',
      color: 'cda98a',
      rise: 0.9,
      roofColor: '3d6e55'
    },
    { t: 'boxes', slot: 'trim', color: 'c9947a', at: [[10.48,4.4,-1.19,18,0.95,0.14,7.3]] },
    { t: 'boxes', slot: 'trim', color: 'cda98a', at: [[10.62,4.1,-2.28,18,0.35,2.3,7.3]] },
    { t: 'door', mass: 0, edge: 2, w: 2, h: 3.1, surround: 'flat', trim: 'cda98a', color: '4a382c', steps: 2 },
    { t: 'rose', mass: 9, edge: 0, y: 1.95, r: 1.2, petals: 8, trim: 'dfe2da' },
    { t: 'door', mass: 9, edge: 0, x: 3.4, w: 1.2, h: 2.2, surround: 'flat', color: '4a382c' },
    { t: 'rose', near: 1, mass: 7, edge: 0, y: 5.4, r: 0.72, petals: 4, trim: 'e2dccb' },
    { t: 'window', near: 1, mass: 7, edge: 0, y: 1.3, w: 1.2, h: 1.7, head: 'flat' },
    { t: 'rose', near: 1, mass: 8, edge: 0, y: 5.4, r: 0.72, petals: 4, trim: 'e2dccb' },
    { t: 'window', near: 1, mass: 8, edge: 0, y: 1.3, w: 1.2, h: 1.7, head: 'flat' },
    { t: 'ridge', at: [11.34,-7.94], deg: 7.3, w: 5.4, y: 15.15, h: 0.3, tail: 0.6, color: '4a7f64' },
    { t: 'finial', at: [11.34,15.35,-7.94], h: 0.9, kind: 'ball', color: '4a7f64' },
    { t: 'chimneys', from: 4, at: [[-10.3,-0.33,8.6,1.2,1.2,7.3]], color: 'a5634f', pots: 0 }
  ],
  eastern: 'cn',
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
