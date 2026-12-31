// Loretto Chapel: The Loretto Chapel in Santa Fe (1878), a small Gothic Revival chapel of tan sandstone: a steep front with a rose window over a gabled portal, corner buttresses with pinnacles, a statue on the gable and a white open flèche on the roof. It is known for the spiral stair inside.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'loretto_chapel',
  title: 'Loretto Chapel',
  anchor: [-105.9375123,35.6856274],
  heading: 90,
  description: 'The Loretto Chapel in Santa Fe (1878), a small Gothic Revival chapel of tan sandstone: a steep front with a rose window over a gabled portal, corner buttresses with pinnacles, a statue on the gable and a white open flèche on the roof. It is known for the spiral stair inside.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: {
    wall: 'c0a176',
    wall2: 'cdb48c',
    trim: 'cdb48c',
    roof: '7d5a4a',
    roof2: 'e9e6dd',
    base: 'a88b64',
    glass: '34424e',
    door: '7a4a2a',
    gold: '8a8578',
    metal: '8a8578'
  },
  mat: {
    wall: 'stone_sandstone',
    wall2: 'stone_sandstone',
    trim: 'stone_sandstone',
    roof: 'slate',
    roof2: 'metal_painted',
    base: 'stone_sandstone'
  },
  masses: [
    {
      of: { rect: [0.65,5.9,10.6,22.2,-0.5] },
      h: 13.2,
      floors: 1,
      face: { style: 'lancet', n: 5, bay: 4.3, w: 1.5, h: 0.56, sillAt: 0.26, lights: [2,6] },
      faces: { "0": 'blank', "2": 'blank' },
      base: { h: 1.2, out: 0.25 },
      cornice: 'none',
      roof: { type: 'gable', dir: 89.5, pitch: 58, verge: 'coped' }
    },
    {
      of: { ring: [[5.6,-5],[2.8,-10],[-2.2,-10],[-4.4,-5]] },
      h: 11.6,
      floors: 1,
      face: { style: 'lancet', n: 1, bay: 9, w: 1.3, h: 0.54, sillAt: 0.28, lights: [2,5] },
      base: { h: 1.2, out: 0.25 },
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 54 }
    },
    {
      of: { ring: [[2.2,-9.8],[2.2,-14.8],[1.5,-16.6],[-1.2,-16.6],[-2.1,-14.8],[-1.9,-9.8]] },
      h: 5.4,
      floors: 1,
      face: { style: 'lancet', n: 1, bay: 9, w: 0.8, h: 0.5 },
      base: { h: 1 },
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 44 }
    }
  ],
  parts: [
    {
      near: 1,
      t: 'rods',
      slot: 'wall2',
      color: 'd6c09a',
      lines: [
        [[3.247,12.9,17.038],[3.17,13.82,17.038],0.17],
        [[3.17,13.82,17.038],[2.929,14.74,17.041],0.17],
        [[2.929,14.74,17.041],[2.5020000000000002,15.66,17.044],0.17],
        [[2.5020000000000002,15.66,17.044],[1.8290000000000002,16.58,17.05],0.17],
        [[1.8290000000000002,16.58,17.05],[0.747,17.5,17.060000000000002],0.17],
        [[0.747,17.5,17.060000000000002],[-0.33399999999999996,16.58,17.069000000000003],0.17],
        [[-0.33399999999999996,16.58,17.069000000000003],[-1.0070000000000001,15.66,17.075000000000003],0.17],
        [[-1.0070000000000001,15.66,17.075000000000003],[-1.435,14.74,17.079],0.17],
        [[-1.435,14.74,17.079],[-1.6750000000000003,13.82,17.081],0.17],
        [[-1.6750000000000003,13.82,17.081],[-1.7530000000000001,12.9,17.081],0.17],
        [[-1.7530000000000001,7,17.081],[-1.7530000000000001,12.9,17.081],0.17],
        [[3.247,7,17.038],[3.247,12.9,17.038],0.17]
      ]
    },
    {
      near: 2,
      t: 'rods',
      slot: 'wall2',
      color: 'd6c09a',
      lines: [
        [[-2.9330000000000003,12.2,17.072000000000003],[-2.9330000000000003,13.2,17.072000000000003],0.09],
        [[-2.9330000000000003,13.2,17.072000000000003],[-3.353,13.95,17.075000000000003],0.09],
        [[-3.353,13.95,17.075000000000003],[-3.773,13.2,17.079],0.09],
        [[-3.773,13.2,17.079],[-3.773,12.2,17.079],0.09],
        [[-1.8330000000000002,13.9,17.062],[-1.8330000000000002,14.9,17.062],0.09],
        [[-1.8330000000000002,14.9,17.062],[-2.253,15.65,17.066000000000003],0.09],
        [[-2.253,15.65,17.066000000000003],[-2.673,14.9,17.069000000000003],0.09],
        [[-2.673,14.9,17.069000000000003],[-2.673,13.9,17.069000000000003],0.09],
        [[-0.733,15.600000000000001,17.052],[-0.733,16.6,17.052],0.09],
        [[-0.733,16.6,17.052],[-1.153,17.35,17.056],0.09],
        [[-1.153,17.35,17.056],[-1.573,16.6,17.060000000000002],0.09],
        [[-1.573,16.6,17.060000000000002],[-1.573,15.600000000000001,17.060000000000002],0.09],
        [[4.4270000000000005,12.2,17.006999999999998],[4.4270000000000005,13.2,17.006999999999998],0.09],
        [[4.4270000000000005,13.2,17.006999999999998],[4.847,13.95,17.003999999999998],0.09],
        [[4.847,13.95,17.003999999999998],[5.267,13.2,17],0.09],
        [[5.267,13.2,17],[5.267,12.2,17],0.09],
        [[3.327,13.9,17.017000000000003],[3.327,14.9,17.017000000000003],0.09],
        [[3.327,14.9,17.017000000000003],[3.747,15.65,17.012999999999998],0.09],
        [[3.747,15.65,17.012999999999998],[4.167,14.9,17.009999999999998],0.09],
        [[4.167,14.9,17.009999999999998],[4.167,13.9,17.009999999999998],0.09],
        [[2.227,15.600000000000001,17.027],[2.227,16.6,17.027],0.09],
        [[2.227,16.6,17.027],[2.6470000000000002,17.35,17.023],0.09],
        [[2.6470000000000002,17.35,17.023],[3.0669999999999997,16.6,17.019],0.09],
        [[3.0669999999999997,16.6,17.019],[3.0669999999999997,15.600000000000001,17.019],0.09]
      ]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'glass',
      color: '34424e',
      faces: [
        [[1.175,6.6,17.876],[1.094,6.846869805962839,17.877000000000002],[0.884,6.999443736843964,17.878],[0.625,6.999443736843964,17.881],[0.41500000000000004,6.846869805962839,17.883000000000003],[0.335,6.6,17.883000000000003],[0.41500000000000004,6.353130194037161,17.883000000000003],[0.625,6.200556263156035,17.881],[0.884,6.200556263156035,17.878],[1.094,6.353130194037161,17.877000000000002]]
      ]
    },
    { t: 'rose', mass: 0, edge: 0, y: 13.3, r: 1.75, petals: 12, trim: 'd6c09a' },
    { t: 'rose', mass: 0, edge: 0, y: 18.4, r: 0.8, petals: 6, trim: 'd6c09a' },
    {
      near: 2,
      t: 'window',
      mass: 0,
      edge: 0,
      x: 4.199999999999999,
      y: 10,
      w: 0.7,
      h: 1.3,
      head: 'pointed',
      lights: [1,1],
      trim: 'd6c09a'
    },
    {
      near: 2,
      t: 'window',
      mass: 0,
      edge: 0,
      x: 5.3,
      y: 10,
      w: 0.7,
      h: 1.3,
      head: 'pointed',
      lights: [1,1],
      trim: 'd6c09a'
    },
    {
      near: 2,
      t: 'window',
      mass: 0,
      edge: 0,
      x: 6.4,
      y: 10,
      w: 0.7,
      h: 1.3,
      head: 'pointed',
      lights: [1,1],
      trim: 'd6c09a'
    },
    {
      t: 'portal',
      mass: 0,
      edge: 0,
      w: 3.7,
      h: 5.2,
      d: 0.9,
      rise: 5,
      slot: 'wall2',
      color: 'cdb48c',
      doorW: 2,
      doorH: 4.8,
      head: 'pointed',
      color2: '7a4a2a',
      roofColor: 'cdb48c'
    },
    {
      t: 'turned',
      near: 1,
      at: [-1.399,17.518],
      slot: 'wall2',
      color: 'cdb48c',
      n: 8,
      layers: [[0,0.34],[7.4,0.3],[7.5,0.42],[8.8,0.3],[11,0.04]]
    },
    {
      t: 'turned',
      near: 1,
      at: [2.901,17.481],
      slot: 'wall2',
      color: 'cdb48c',
      n: 8,
      layers: [[0,0.34],[7.4,0.3],[7.5,0.42],[8.8,0.3],[11,0.04]]
    },
    {
      t: 'prism',
      of: { rect: [-4.0009999999999994,17.291,1.5,1.6,-0.5] },
      h: 12.6,
      inset: 0.16,
      slot: 'wall',
      top: 'cdb48c'
    },
    { t: 'prism', of: { rect: [-5.013,15.85,1.7,1.5,-0.5] }, h: 12.6, inset: 0.16, slot: 'wall', top: 'cdb48c' },
    {
      t: 'prism',
      of: { rect: [5.4990000000000006,17.208,1.5,1.6,-0.5] },
      h: 12.6,
      inset: 0.16,
      slot: 'wall',
      top: 'cdb48c'
    },
    {
      t: 'prism',
      of: { rect: [6.486000000000001,15.749,1.7,1.5,-0.5] },
      h: 12.6,
      inset: 0.16,
      slot: 'wall',
      top: 'cdb48c'
    },
    {
      t: 'turned',
      at: [-4.3549999999999995,16.844],
      slot: 'wall2',
      color: 'cdb48c',
      n: 8,
      layers: [[12,0.62],[15.2,0.5],[15.4,0.66],[19.4,0.05]]
    },
    {
      t: 'turned',
      at: [5.845000000000001,16.755000000000003],
      slot: 'wall2',
      color: 'cdb48c',
      n: 8,
      layers: [[12,0.62],[15.2,0.5],[15.4,0.66],[19.4,0.05]]
    },
    { t: 'buttresses', mass: 0, edges: [1,3], bay: 4.3, w: 0.8, d: 0.9, h: 11.4 },
    {
      near: 1,
      t: 'turned',
      at: [-5.175,-2.648999999999999],
      slot: 'wall2',
      color: 'cdb48c',
      n: 6,
      layers: [[11,0.3],[13.8,0.26],[14,0.38],[16.2,0.04]]
    },
    {
      near: 1,
      t: 'turned',
      at: [-5.137,1.6500000000000004],
      slot: 'wall2',
      color: 'cdb48c',
      n: 6,
      layers: [[11,0.3],[13.8,0.26],[14,0.38],[16.2,0.04]]
    },
    {
      near: 1,
      t: 'turned',
      at: [-5.1,5.95],
      slot: 'wall2',
      color: 'cdb48c',
      n: 6,
      layers: [[11,0.3],[13.8,0.26],[14,0.38],[16.2,0.04]]
    },
    {
      near: 1,
      t: 'turned',
      at: [-5.061999999999999,10.25],
      slot: 'wall2',
      color: 'cdb48c',
      n: 6,
      layers: [[11,0.3],[13.8,0.26],[14,0.38],[16.2,0.04]]
    },
    {
      near: 1,
      t: 'turned',
      at: [6.325,-2.75],
      slot: 'wall2',
      color: 'cdb48c',
      n: 6,
      layers: [[11,0.3],[13.8,0.26],[14,0.38],[16.2,0.04]]
    },
    {
      near: 1,
      t: 'turned',
      at: [6.362,1.5500000000000007],
      slot: 'wall2',
      color: 'cdb48c',
      n: 6,
      layers: [[11,0.3],[13.8,0.26],[14,0.38],[16.2,0.04]]
    },
    {
      near: 1,
      t: 'turned',
      at: [6.4,5.8500000000000005],
      slot: 'wall2',
      color: 'cdb48c',
      n: 6,
      layers: [[11,0.3],[13.8,0.26],[14,0.38],[16.2,0.04]]
    },
    {
      near: 1,
      t: 'turned',
      at: [6.437,10.15],
      slot: 'wall2',
      color: 'cdb48c',
      n: 6,
      layers: [[11,0.3],[13.8,0.26],[14,0.38],[16.2,0.04]]
    },
    { t: 'statue', at: [0.75,16.6], y: 21.2, h: 2.5, pedestal: [0.7,1.8], color: '8a8578', stone: 'cdb48c' },
    {
      t: 'turned',
      at: [0.55,-1.6],
      slot: 'roof2',
      color: 'e9e6dd',
      n: 8,
      layers: [[19.4,1.05],[22,1.05],[22.1,1.2],[22.4,1.2]]
    },
    {
      t: 'cupola',
      at: [0.55,-1.6],
      y: 22.3,
      r: 0.95,
      n: 8,
      columns: 8,
      wins: 8,
      drum: 2.6,
      rise: 4.6,
      shape: 'cone',
      color: 'e9e6dd',
      dome: 'dcd9d0',
      roofSlot: 'roof2',
      finial: 'cross',
      finialH: 1.5
    },
    {
      near: 1,
      t: 'turned',
      at: [-0.29999999999999993,-2.45],
      slot: 'roof2',
      color: 'e9e6dd',
      n: 4,
      layers: [[22,0.16],[25,0.14],[26.8,0.02]]
    },
    {
      near: 1,
      t: 'turned',
      at: [1.4,-2.45],
      slot: 'roof2',
      color: 'e9e6dd',
      n: 4,
      layers: [[22,0.16],[25,0.14],[26.8,0.02]]
    },
    {
      near: 1,
      t: 'turned',
      at: [1.4,-0.7500000000000001],
      slot: 'roof2',
      color: 'e9e6dd',
      n: 4,
      layers: [[22,0.16],[25,0.14],[26.8,0.02]]
    },
    {
      near: 1,
      t: 'turned',
      at: [-0.29999999999999993,-0.7500000000000001],
      slot: 'roof2',
      color: 'e9e6dd',
      n: 4,
      layers: [[22,0.16],[25,0.14],[26.8,0.02]]
    },
    { near: 1, t: 'finial', at: [0.55,20.9,-5.1], h: 1.8, kind: 'cross', color: '8a8578' }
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
