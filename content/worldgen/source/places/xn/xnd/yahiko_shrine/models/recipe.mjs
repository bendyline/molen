// Yahiko Shrine: Iyahiko (Yahiko) Shrine at the foot of Mount Yahiko: a timber worship hall with a large dark copper hip-and-gable roof, a triangular gable and a humped porch roof with gold fittings toward the court, and the sanctuary behind with crossed beams on its ridge.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'yahiko_shrine',
  title: 'Yahiko Shrine',
  anchor: [138.8259811,37.7066193],
  heading: 28,
  description: 'Iyahiko (Yahiko) Shrine at the foot of Mount Yahiko: a timber worship hall with a large dark copper hip-and-gable roof, a triangular gable and a humped porch roof with gold fittings toward the court, and the sanctuary behind with crossed beams on its ridge.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 1,
  eastern: 'jp',
  ground: false,
  tone: { wall: '7a6048', trim: '463628', roof: '4c5a54', base: '9a9488', glass: '2c251e', door: '3c2e22' },
  mat: { wall: 'wood_vertical', roof: 'metal_copper', trim: 'wood_vertical', base: 'stone_granite' },
  masses: [
    {
      of: { rect: [8.4,-6.6,16,19,0] },
      y: 1.1,
      h: 4.8,
      floors: 1,
      face: { style: 'shoji', bay: 3.2, w: 2.3, h: 0.6, frame: '463628' },
      pilasters: { bay: 3.2, w: 0.35, d: 0.18, color: '463628' },
      cornice: 'none',
      base: false,
      roof: { type: 'irimoya', pitch: 36, dir: 90, over: 2.2, lift: 0.9, gableColor: '463628', cap: '3c4642' }
    },
    {
      of: { rect: [13.8,-6.6,5,6.4,0] },
      y: 6.3,
      h: 0.3,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      base: false,
      roof: { type: 'gable', pitch: 40, dir: 0, over: 0.6, gableColor: '463628', verge: 'board' }
    },
    {
      of: { rect: [-3.8,-6.6,9,9,0] },
      y: 1.1,
      h: 3.6,
      floors: 1,
      face: { style: 'shoji', bay: 3.2, w: 2.3, h: 0.6, frame: '463628' },
      cornice: 'none',
      base: false,
      roof: { type: 'gable', pitch: 34, dir: 0, over: 1, gableColor: '463628' }
    },
    {
      of: { rect: [-12.6,-6.5,8.6,8.4,0] },
      y: 2.2,
      h: 3.8,
      floors: 1,
      face: { style: 'shoji', bay: 3.2, w: 2.3, h: 0.6, frame: '463628' },
      pilasters: { bay: 3.2, w: 0.35, d: 0.18, color: '463628' },
      cornice: 'none',
      base: false,
      roof: { type: 'gable', pitch: 44, dir: 90, over: 1.6, gableColor: '463628', verge: 'board' }
    },
    {
      of: { rect: [-5.4,9.8,9.4,13,0] },
      y: 0.8,
      h: 3,
      floors: 1,
      face: { style: 'shoji', bay: 3.2, w: 2.3, h: 0.6, frame: '463628' },
      pilasters: { bay: 3.2, w: 0.35, d: 0.18, color: '463628' },
      cornice: 'none',
      base: false,
      roof: { type: 'gable', pitch: 32, dir: 90, over: 1.2, gableColor: '463628' }
    }
  ],
  parts: [
    { t: 'box', at: [8.4,0,-6.6], size: [19,1.1,21.4], color: '9a9488' },
    { t: 'box', at: [-12.6,0,-6.5], size: [10.6,2.2,10.4], color: '9a9488' },
    { t: 'box', at: [-5.4,0,9.8], size: [10.4,0.8,14], color: '9a9488' },
    {
      t: 'karahafu',
      mass: 0,
      edge: 1,
      w: 8,
      depth: 3.6,
      y: 3.6,
      rise: 1.2,
      color: '4c5a54',
      trim: 'b89a50',
      wood: '7a6048',
      posts: 0.24
    },
    { t: 'door', mass: 0, edge: 1, w: 3.4, h: 3, color: '2a2018' },
    {
      t: 'boxes',
      at: [[18.1,0,-6.6,0.45,1.1,6],[18.55,0,-6.6,0.45,0.8300000000000001,6],[19,0,-6.6,0.45,0.56,6],[19.450000000000003,0,-6.6,0.45,0.29000000000000004,6]],
      color: 'a8a296'
    },
    { t: 'balustrade', mass: 3, y: 0, h: 0.8, color: 'a0402e', near: 1 },
    {
      t: 'rods',
      color: 'b89a50',
      lines: [
        [[-12.65,9.9,-10.8],[-12.65,11.4,-9.2],0.09],
        [[-12.65,9.9,-9.2],[-12.65,11.4,-10.8],0.09],
        [[-12.549999999999999,9.9,-10.780000000000001],[-12.549999999999999,11.4,-9.2],0.09],
        [[-12.549999999999999,9.9,-9.2],[-12.549999999999999,11.4,-10.8],0.09]
      ]
    },
    {
      t: 'rods',
      color: 'b89a50',
      lines: [
        [[-12.65,9.9,-3.8],[-12.65,11.4,-2.2],0.09],
        [[-12.65,9.9,-2.2],[-12.65,11.4,-3.8],0.09],
        [[-12.549999999999999,9.9,-3.78],[-12.549999999999999,11.4,-2.2],0.09],
        [[-12.549999999999999,9.9,-2.2],[-12.549999999999999,11.4,-3.8],0.09]
      ]
    },
    {
      t: 'rods',
      color: 'b89a50',
      near: 1,
      lines: [
        [[-13.4,10.2,-8.2],[-11.8,10.2,-8.2],0.17],
        [[-13.4,10.2,-6.8],[-11.8,10.2,-6.8],0.17],
        [[-13.4,10.2,-5.4],[-11.8,10.2,-5.4],0.17],
        [[-13.4,10.2,-4],[-11.8,10.2,-4],0.17]
      ]
    },
    {
      t: 'turned',
      at: [20.4,-12],
      layers: [[0,0.5],[0.3,0.16],[1.8,0.14],[1.9,0.42],[2.5,0.4],[2.6,0.62],[3,0.05]],
      color: '8c877c'
    },
    {
      t: 'turned',
      at: [20.4,-1.2],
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
