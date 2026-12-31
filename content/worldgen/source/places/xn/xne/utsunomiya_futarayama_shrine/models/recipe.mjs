// Utsunomiya Futarayama Shrine: Futarayama Shrine on its wooded hill in Utsunomiya: a dark timber worship hall with a broad green-gray copper hip-and-gable roof and a lower front eave hung with a sacred rope, side corridors, and the main sanctuary behind with crossed beams and logs on its ridge; stone lion dogs and a lantern in front.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'utsunomiya_futarayama_shrine',
  title: 'Utsunomiya Futarayama Shrine',
  anchor: [139.88573773,36.56257344],
  heading: 175.91438322,
  description: 'Futarayama Shrine on its wooded hill in Utsunomiya: a dark timber worship hall with a broad green-gray copper hip-and-gable roof and a lower front eave hung with a sacred rope, side corridors, and the main sanctuary behind with crossed beams and logs on its ridge; stone lion dogs and a lantern in front.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  eastern: 'jp',
  ground: false,
  tone: { wall: '4e3c2e', trim: '3a2c22', roof: '748a84', base: '9c968a', glass: '2a241e', door: '35281e' },
  mat: { wall: 'wood_vertical', roof: 'metal_copper', trim: 'wood_vertical', base: 'stone_granite' },
  masses: [
    {
      of: { rect: [-4.8,-9,15.4,12,0] },
      y: 1.2,
      h: 4.4,
      floors: 1,
      face: { style: 'shoji', bay: 2.8, w: 2, h: 0.6, frame: '3a2c22' },
      pilasters: { bay: 2.8, w: 0.3, d: 0.15, color: '3a2c22' },
      cornice: 'none',
      base: false,
      roof: { type: 'irimoya', pitch: 36, dir: 0, over: 1.8, lift: 0.7, gableColor: '4e3c2e', color: '748a84', cap: '5e6a66' }
    },
    {
      of: { rect: [-4.8,-15.6,13,1.6,0] },
      y: 1.2,
      h: 2.9,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      base: false,
      roof: { type: 'flared', pitch: 14, over: 1.4, lift: 0.35, color: '6f817c' }
    },
    {
      of: { rect: [8.7,-13.8,11.4,4.8,0] },
      y: 0.6,
      h: 3.4,
      floors: 1,
      face: { style: 'shoji', bay: 2.8, w: 2, h: 0.6, frame: '3a2c22' },
      cornice: 'none',
      base: false,
      roof: { type: 'gable', pitch: 30, dir: 0, over: 0.9, color: '748a84', gableColor: '4e3c2e' }
    },
    {
      of: { rect: [-4.3,2.4,6,10.8,0] },
      y: 0.8,
      h: 3.4,
      floors: 1,
      face: { style: 'shoji', bay: 2.8, w: 2, h: 0.6, frame: '3a2c22' },
      cornice: 'none',
      base: false,
      roof: { type: 'gable', pitch: 34, dir: 90, over: 0.9, color: '748a84', gableColor: '4e3c2e' }
    },
    {
      of: { rect: [-4.6,12,8.4,7,0] },
      y: 2,
      h: 3.6,
      floors: 1,
      face: { style: 'shoji', bay: 2.8, w: 2, h: 0.6, frame: '3a2c22' },
      cornice: 'none',
      base: false,
      roof: { type: 'gable', pitch: 42, dir: 0, over: 1.5, color: '748a84', gableColor: '4e3c2e', verge: 'board' }
    }
  ],
  parts: [
    { t: 'box', at: [-4.8,0,-9], size: [17.4,1.2,14.6], color: '9c968a' },
    { t: 'box', at: [-4.6,0,12], size: [11,2,9.6], color: '9c968a' },
    { t: 'box', at: [8.7,0,-13.8], size: [11.4,0.6,5.6], color: '9c968a' },
    { t: 'balustrade', mass: 4, y: 0, h: 0.8, color: '3a2c22', near: 1 },
    {
      t: 'boxes',
      at: [[-4.8,0,-16.55,4,1.2,0.4],[-4.8,0,-16.95,4,0.8999999999999999,0.4],[-4.8,0,-17.35,4,0.6,0.4],[-4.8,0,-17.75,4,0.30000000000000004,0.4]],
      color: 'a8a296'
    },
    {
      t: 'rods',
      color: 'cdb478',
      lines: [
        [[-9,4.2,-17.4],[-6.6,3.75,-17.5],0.13],
        [[-6.6,3.75,-17.5],[-3,3.75,-17.5],0.16],
        [[-3,3.75,-17.5],[-0.6,4.2,-17.4],0.13]
      ]
    },
    {
      t: 'boxes',
      at: [[-7.4,3,-17.55,0.18,0.7,0.03],[-4.8,3,-17.55,0.18,0.7,0.03],[-2.2,3,-17.55,0.18,0.7,0.03]],
      color: 'f0ece2',
      near: 2
    },
    {
      t: 'rods',
      color: 'c0a860',
      lines: [
        [[-4.6499999999999995,8.4,8.399999999999999],[-4.6499999999999995,9.9,10],0.09],
        [[-4.6499999999999995,8.4,10],[-4.6499999999999995,9.9,8.399999999999999],0.09],
        [[-4.55,8.4,8.419999999999998],[-4.55,9.9,10],0.09],
        [[-4.55,8.4,10],[-4.55,9.9,8.399999999999999],0.09]
      ]
    },
    {
      t: 'rods',
      color: 'c0a860',
      lines: [
        [[-4.6499999999999995,8.4,14],[-4.6499999999999995,9.9,15.600000000000001],0.09],
        [[-4.6499999999999995,8.4,15.600000000000001],[-4.6499999999999995,9.9,14],0.09],
        [[-4.55,8.4,14.02],[-4.55,9.9,15.600000000000001],0.09],
        [[-4.55,8.4,15.600000000000001],[-4.55,9.9,14],0.09]
      ]
    },
    {
      t: 'rods',
      color: 'b89a5e',
      lines: [
        [[-5.4,8.6,10.3],[-3.8,8.6,10.3],0.18],
        [[-5.4,8.6,11.4],[-3.8,8.6,11.4],0.18],
        [[-5.4,8.6,12.5],[-3.8,8.6,12.5],0.18],
        [[-5.4,8.6,13.6],[-3.8,8.6,13.6],0.18]
      ]
    },
    {
      t: 'statue',
      kind: 'lion',
      at: [-9.4,-21],
      deg: 180,
      h: 1.3,
      pedestal: [1.4,1.6],
      color: 'b4b0a4',
      stone: '8c877c'
    },
    {
      t: 'statue',
      kind: 'lion',
      at: [-0.2,-21],
      deg: 180,
      h: 1.3,
      pedestal: [1.4,1.6],
      color: 'b4b0a4',
      stone: '8c877c'
    },
    {
      t: 'turned',
      at: [0.6,-20],
      layers: [[0,0.4],[0.3,0.14],[2.1,0.12],[2.2,0.36],[2.8,0.34],[2.9,0.55],[3.4,0.05]],
      color: '6e6a62'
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
