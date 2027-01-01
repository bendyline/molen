// Sarehole Mill: The brick water mill at Sarehole in Birmingham: a tall gabled mill block with a white weatherboarded hoist over the cobbled yard, low tiled wings on two sides and a tall square chimney by the mill pool.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'sarehole_mill',
  title: 'Sarehole Mill',
  anchor: [-1.8560132,52.4343501],
  heading: 82.875,
  description: 'The brick water mill at Sarehole in Birmingham: a tall gabled mill block with a white weatherboarded hoist over the cobbled yard, low tiled wings on two sides and a tall square chimney by the mill pool.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 9,
  ground: false,
  tone: { wall: '96533e', wall2: 'dedad0', trim: 'e4e0d4', roof: '7e4a3a', base: '6c4234', glass: '333c42', door: '5e4432' },
  mat: { wall: 'brick', wall2: 'wood_painted_lap', roof: 'tile_ceramic' },
  masses: [
    {
      of: { rect: [-2.6,2.8,9.2,5.6,0] },
      h: 8,
      floors: 3,
      face: { style: 'cottage', bay: 2.8, w: 1.2, h: 0.42 },
      base: { h: 0.3 },
      roof: { type: 'gable', pitch: 42, dir: 0, over: 0.3 }
    },
    {
      of: { rect: [8.55,2.45,13.1,5.5,0] },
      y: 0.02,
      h: 4,
      floors: 1,
      face: { style: 'cottage', bay: 3.3, w: 1.2 },
      roof: { type: 'gable', pitch: 40, over: 0.3 }
    },
    {
      of: { rect: [-11.2,-0.3999999999999999,8.200000000000001,15.399999999999999,0] },
      h: 4.4,
      floors: 1,
      face: { style: 'cottage', bay: 3.6, w: 1.1 },
      faces: { "1": 'blank' },
      roof: { type: 'gable', pitch: 38, dir: 90, over: 0.3 }
    }
  ],
  parts: [
    { t: 'boxes', slot: 'wall2', color: 'dedad0', at: [[-3.6,6.4,-0.85,2.8,2.7,1.7]] },
    {
      t: 'sheet',
      slot: 'roof',
      color: '6a463c',
      faces: [
        [[-5.25,9.05,-1.9],[-3.6,10.2,-1.9],[-3.6,10.2,0.4],[-5.25,9.05,0.4]],
        [[-3.6,10.2,-1.9],[-1.95,9.05,-1.9],[-1.95,9.05,0.4],[-3.6,10.2,0.4]],
        [[-5,9.1,-1.72],[-2.2,9.1,-1.72],[-3.6,10.1,-1.72]]
      ]
    },
    { t: 'rods', color: '2e2a28', lines: [[[-4.8,5.1,0],[-4.8,6.4,-1.5],0.09],[[-2.4,5.1,0],[-2.4,6.4,-1.5],0.09]] },
    { t: 'boxes', slot: 'trim', color: 'e4e0d4', at: [[-3.6,3.3,-0.08,1.1,2.1,0.14]] },
    { t: 'door', mass: 0, edge: 2, u: 0.5, w: 1.2, h: 2.2 },
    { t: 'door', mass: 2, edge: 1, u: 0.7, w: 3.2, h: 2.9 },
    { t: 'turned', slot: 'wall', at: [-8.6,8.2], n: 4, deg: 45, color: 'a57258', layers: [[0,1.7],[3,1.6]] },
    {
      t: 'turned',
      slot: 'wall',
      at: [-8.6,8.2],
      n: 8,
      color: 'a87860',
      layers: [[3,1.15],[19,0.72],[19.05,0.92],[19.7,0.92],[19.75,0.72],[20.4,0.72]]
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
