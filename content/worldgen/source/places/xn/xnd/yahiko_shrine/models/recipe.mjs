// Yahiko Shrine: Yahiko (Iyahiko) Shrine at the foot of Mount Yahiko: a long timber worship hall whose dark hip-and-gable roof turns its gable and a humped porch toward the paved court, a side hall, and the main sanctuary behind it inside a roofed wall.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'yahiko_shrine',
  title: 'Yahiko Shrine',
  anchor: [138.8259811,37.7066193],
  heading: 28,
  description: 'Yahiko (Iyahiko) Shrine at the foot of Mount Yahiko: a long timber worship hall whose dark hip-and-gable roof turns its gable and a humped porch toward the paved court, a side hall, and the main sanctuary behind it inside a roofed wall.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 1,
  eastern: 'jp',
  ground: false,
  tone: { wall: '7b5d42', trim: '4a3a2c', roof: '5d6a62', base: '9f9a8e', glass: '2c251e', door: '3c2e22' },
  mat: { wall: 'wood_vertical', roof: 'metal_copper', trim: 'wood_vertical', base: 'stone_granite' },
  masses: [
    {
      of: { ring: [[-12.4,1.6],[16.6,1.6],[16.6,-14.4],[-12.4,-14.4]] },
      y: 1.1,
      h: 4.8,
      floors: 1,
      face: { style: 'shoji', bay: 2.4, w: 1.9, h: 0.62, sillAt: 0.12, frame: '4a3a2c', glass: '2c251e' },
      cornice: 'none',
      base: false,
      roof: { type: 'irimoya', pitch: 33, dir: 0, over: 2.2, lift: 0.7, gableColor: '4a3a2c', cap: '3c4642' }
    },
    {
      of: { ring: [[13.4,-3],[19.2,-3],[19.2,-9.8],[13.4,-9.8]] },
      y: 1.1,
      h: 4.9,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      base: false,
      roof: { type: 'gable', pitch: 35, dir: 0, over: 0.9, gableColor: '4a3a2c', verge: 'board' }
    },
    {
      of: { ring: [[-9.9,15.6],[-1.1,15.6],[-1.1,3.4],[-9.9,3.4]] },
      y: 0.8,
      h: 3.2,
      floors: 1,
      face: { style: 'shoji', bay: 2.4, w: 1.9, h: 0.62, sillAt: 0.12, frame: '4a3a2c', glass: '2c251e' },
      cornice: 'none',
      base: false,
      roof: { type: 'gable', pitch: 32, dir: 90, over: 1.2, gableColor: '4a3a2c', verge: 'board' }
    },
    {
      of: { ring: [[-29.2,-3],[-21.6,-3],[-21.6,-10],[-29.2,-10]] },
      y: 2,
      h: 3.9,
      floors: 1,
      face: { style: 'shoji', bay: 2.4, w: 1.9, h: 0.62, sillAt: 0.12, frame: '4a3a2c', glass: '2c251e' },
      cornice: 'none',
      base: false,
      roof: { type: 'gable', pitch: 42, dir: 90, over: 1.6, gableColor: '4a3a2c', verge: 'board' }
    },
    {
      of: { ring: [[-34,-13.4],[-15,-13.4],[-15,-15.4],[-34,-15.4]] },
      h: 2.9,
      face: 'blank',
      cornice: 'none',
      base: false,
      roof: { type: 'gable', pitch: 28, dir: 0, over: 0.6, gableColor: '4a3a2c', verge: 'board' }
    },
    {
      of: { ring: [[-34,2.2],[-15,2.2],[-15,0.2],[-34,0.2]] },
      h: 2.9,
      face: 'blank',
      cornice: 'none',
      base: false,
      roof: { type: 'gable', pitch: 28, dir: 0, over: 0.6, gableColor: '4a3a2c', verge: 'board' }
    },
    {
      of: { ring: [[-35,0.2],[-33,0.2],[-33,-13.4],[-35,-13.4]] },
      h: 2.9,
      face: 'blank',
      cornice: 'none',
      base: false,
      roof: { type: 'gable', pitch: 28, dir: 90, over: 0.6, gableColor: '4a3a2c', verge: 'board' }
    }
  ],
  parts: [
    {
      t: 'boxes',
      slot: 'base',
      color: '9f9a8e',
      at: [[2.4,0,-6.4,32,1.1,19,0],[-5.5,0,9.6,10.4,0.8,13.8,0],[-25.4,0,-6.5,10,2,9.4,0]]
    },
    { t: 'boxes', slot: 'base', color: 'c9c5ba', at: [[23.6,0,-7,6.4,0.18,17,0]] },
    {
      t: 'karahafu',
      mass: 1,
      edge: 1,
      w: 6.4,
      depth: 2.6,
      y: 3.4,
      rise: 1.1,
      color: '5d6a62',
      trim: 'c9a24a',
      wood: '7b5d42',
      posts: 0.24
    },
    { t: 'door', mass: 1, edge: 1, w: 3.4, h: 3, color: '2a2018' },
    {
      t: 'boxes',
      at: [[19.4,0,-6.4,0.45,1.1,7,0],[19.85,0,-6.4,0.45,0.83,7,0],[20.3,0,-6.4,0.45,0.56,7,0],[20.75,0,-6.4,0.45,0.29,7,0]],
      slot: 'base',
      color: 'a8a296'
    },
    {
      t: 'rods',
      color: 'c9a24a',
      near: 1,
      lines: [
        [[-25.45,9.2,-11.5],[-25.45,10.7,-9.9],0.09],
        [[-25.45,9.2,-9.9],[-25.45,10.7,-11.5],0.09],
        [[-25.349999999999998,9.2,-11.5],[-25.349999999999998,10.7,-9.9],0.09],
        [[-25.349999999999998,9.2,-9.9],[-25.349999999999998,10.7,-11.5],0.09]
      ]
    },
    {
      t: 'rods',
      color: 'c9a24a',
      near: 1,
      lines: [
        [[-25.45,9.2,-3.1],[-25.45,10.7,-1.5],0.09],
        [[-25.45,9.2,-1.5],[-25.45,10.7,-3.1],0.09],
        [[-25.349999999999998,9.2,-3.1],[-25.349999999999998,10.7,-1.5],0.09],
        [[-25.349999999999998,9.2,-1.5],[-25.349999999999998,10.7,-3.1],0.09]
      ]
    },
    {
      t: 'rods',
      color: 'c9a24a',
      near: 1,
      lines: [
        [[-26.2,9.6,-8.6],[-24.6,9.6,-8.6],0.17],
        [[-26.2,9.6,-7.2],[-24.6,9.6,-7.2],0.17],
        [[-26.2,9.6,-5.8],[-24.6,9.6,-5.8],0.17],
        [[-26.2,9.6,-4.4],[-24.6,9.6,-4.4],0.17]
      ]
    },
    { t: 'balustrade', mass: 3, y: 0, h: 0.8, color: '8c3f2e', near: 1 },
    {
      t: 'turned',
      at: [22.4,-13],
      n: 8,
      near: 1,
      slot: 'base',
      layers: [[0,0.5],[0.3,0.16],[1.8,0.14],[1.9,0.42],[2.5,0.4],[2.6,0.62],[3,0.05]],
      color: '8c877c'
    },
    {
      t: 'turned',
      at: [22.4,0.2],
      n: 8,
      near: 1,
      slot: 'base',
      layers: [[0,0.5],[0.3,0.16],[1.8,0.14],[1.9,0.42],[2.5,0.4],[2.6,0.62],[3,0.05]],
      color: '8c877c'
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
