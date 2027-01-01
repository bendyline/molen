// Fort Pleasant: Fort Pleasant, the Isaac Van Meter house near Old Fields, West Virginia: a red brick two-storey house with a tall white portico of four columns and a pediment, a silver metal gable roof, paired chimneys at the gable ends and a lower rear wing.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fort_pleasant',
  title: 'Fort Pleasant',
  anchor: [-78.948131,39.1344696],
  heading: -1.965241,
  description: 'Fort Pleasant, the Isaac Van Meter house near Old Fields, West Virginia: a red brick two-storey house with a tall white portico of four columns and a pediment, a silver metal gable roof, paired chimneys at the gable ends and a lower rear wing.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '854c40', roof: 'c3c7c8', trim: 'eeebe4', base: '76524a', glass: '333d45', door: 'eeebe4' },
  mat: { wall: 'brick', roof: 'metal_standing_seam' },
  masses: [
    {
      of: { rect: [0,0,18,9,0] },
      h: 7.2,
      floors: 2,
      face: 'blank',
      base: { h: 0.6, out: 0.08 },
      cornice: 'simple',
      corniceColor: 'eeebe4',
      roof: { type: 'gable', pitch: 30, dir: 0, over: 0.35, gableColor: '854c40', verge: 'coped' }
    },
    {
      of: { rect: [-6.8,-11.6,6.6,14.6,0] },
      y: 0.02,
      h: 5.4,
      floors: 2,
      face: { style: 'georgian', bay: 2.8, w: 0.95, h: 0.52, frame: 'eeebe4', shutters: { color: '24272b', kind: 'louvre' } },
      cornice: 'simple',
      corniceColor: 'eeebe4',
      roof: { type: 'gable', pitch: 30, dir: 90, over: 0.35, gableColor: '854c40' }
    },
    {
      of: { rect: [-20.9,-7.4,21.8,5,0] },
      y: 0.04,
      h: 3.2,
      floors: 1,
      face: { style: 'cottage', bay: 3, w: 0.9, h: 0.5, frame: 'eeebe4', shutters: { color: '24272b', kind: 'louvre' } },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 32, dir: 0, over: 0.35, gableColor: '854c40' }
    }
  ],
  parts: [
    {
      t: 'window',
      at: [-7,4.5],
      deg: 0,
      y: 4.5,
      w: 1.1,
      h: 1.8,
      head: 'flat',
      surround: 'lintel',
      lights: [3,4],
      frame: 'eeebe4',
      trim: 'eeebe4'
    },
    {
      t: 'window',
      at: [-4.1,4.5],
      deg: 0,
      y: 4.5,
      w: 1.1,
      h: 1.8,
      head: 'flat',
      surround: 'lintel',
      lights: [3,4],
      frame: 'eeebe4',
      trim: 'eeebe4'
    },
    {
      t: 'window',
      at: [4.1,4.5],
      deg: 0,
      y: 4.5,
      w: 1.1,
      h: 1.8,
      head: 'flat',
      surround: 'lintel',
      lights: [3,4],
      frame: 'eeebe4',
      trim: 'eeebe4'
    },
    {
      t: 'window',
      at: [7,4.5],
      deg: 0,
      y: 4.5,
      w: 1.1,
      h: 1.8,
      head: 'flat',
      surround: 'lintel',
      lights: [3,4],
      frame: 'eeebe4',
      trim: 'eeebe4'
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: '26332d',
      at: [[-7.86,4.48,4.56,0.51,1.84,0.09,0],[-6.14,4.48,4.56,0.51,1.84,0.09,0],[-4.96,4.48,4.56,0.51,1.84,0.09,0],[-3.24,4.48,4.56,0.51,1.84,0.09,0],[3.24,4.48,4.56,0.51,1.84,0.09,0],[4.96,4.48,4.56,0.51,1.84,0.09,0],[6.14,4.48,4.56,0.51,1.84,0.09,0],[7.86,4.48,4.56,0.51,1.84,0.09,0]],
      near: 1
    },
    {
      t: 'window',
      at: [-7,4.5],
      deg: 0,
      y: 1.2,
      w: 1.1,
      h: 2,
      head: 'flat',
      surround: 'lintel',
      lights: [3,4],
      frame: 'eeebe4',
      trim: 'eeebe4'
    },
    {
      t: 'window',
      at: [-4.1,4.5],
      deg: 0,
      y: 1.2,
      w: 1.1,
      h: 2,
      head: 'flat',
      surround: 'lintel',
      lights: [3,4],
      frame: 'eeebe4',
      trim: 'eeebe4'
    },
    {
      t: 'window',
      at: [4.1,4.5],
      deg: 0,
      y: 1.2,
      w: 1.1,
      h: 2,
      head: 'flat',
      surround: 'lintel',
      lights: [3,4],
      frame: 'eeebe4',
      trim: 'eeebe4'
    },
    {
      t: 'window',
      at: [7,4.5],
      deg: 0,
      y: 1.2,
      w: 1.1,
      h: 2,
      head: 'flat',
      surround: 'lintel',
      lights: [3,4],
      frame: 'eeebe4',
      trim: 'eeebe4'
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: '26332d',
      at: [[-7.86,1.18,4.56,0.51,2.04,0.09,0],[-6.14,1.18,4.56,0.51,2.04,0.09,0],[-4.96,1.18,4.56,0.51,2.04,0.09,0],[-3.24,1.18,4.56,0.51,2.04,0.09,0],[3.24,1.18,4.56,0.51,2.04,0.09,0],[4.96,1.18,4.56,0.51,2.04,0.09,0],[6.14,1.18,4.56,0.51,2.04,0.09,0],[7.86,1.18,4.56,0.51,2.04,0.09,0]],
      near: 1
    },
    {
      t: 'window',
      at: [0,4.5],
      deg: 0,
      y: 4.4,
      w: 1.2,
      h: 1.95,
      head: 'flat',
      surround: 'lintel',
      lights: [3,4],
      frame: 'eeebe4',
      trim: 'eeebe4'
    },
    { t: 'door', at: [0,4.54], deg: 0, y: 0.55, w: 1.5, h: 2.8, color: 'eeebe4' },
    { t: 'portico', mass: 0, edge: 0, w: 5.2, depth: 2.3, h: 6.9, n: 4, r: 0.22, order: 'doric', ped: 1.4, y: 0.4 },
    {
      t: 'window',
      at: [9,2.3],
      deg: -90,
      y: 4.5,
      w: 1,
      h: 1.7,
      head: 'flat',
      surround: 'lintel',
      lights: [3,4],
      frame: 'eeebe4',
      trim: 'eeebe4'
    },
    {
      t: 'window',
      at: [9,-2.3],
      deg: -90,
      y: 4.5,
      w: 1,
      h: 1.7,
      head: 'flat',
      surround: 'lintel',
      lights: [3,4],
      frame: 'eeebe4',
      trim: 'eeebe4'
    },
    {
      t: 'window',
      at: [9,2.3],
      deg: -90,
      y: 1.2,
      w: 1,
      h: 1.9,
      head: 'flat',
      surround: 'lintel',
      lights: [3,4],
      frame: 'eeebe4',
      trim: 'eeebe4'
    },
    {
      t: 'window',
      at: [9,-2.3],
      deg: -90,
      y: 1.2,
      w: 1,
      h: 1.9,
      head: 'flat',
      surround: 'lintel',
      lights: [3,4],
      frame: 'eeebe4',
      trim: 'eeebe4'
    },
    {
      t: 'window',
      at: [-9,-2.3],
      deg: 90,
      y: 4.5,
      w: 1,
      h: 1.7,
      head: 'flat',
      surround: 'lintel',
      lights: [3,4],
      frame: 'eeebe4',
      trim: 'eeebe4'
    },
    {
      t: 'window',
      at: [-9,2.3],
      deg: 90,
      y: 4.5,
      w: 1,
      h: 1.7,
      head: 'flat',
      surround: 'lintel',
      lights: [3,4],
      frame: 'eeebe4',
      trim: 'eeebe4'
    },
    {
      t: 'window',
      at: [-9,-2.3],
      deg: 90,
      y: 1.2,
      w: 1,
      h: 1.9,
      head: 'flat',
      surround: 'lintel',
      lights: [3,4],
      frame: 'eeebe4',
      trim: 'eeebe4'
    },
    {
      t: 'window',
      at: [-9,2.3],
      deg: 90,
      y: 1.2,
      w: 1,
      h: 1.9,
      head: 'flat',
      surround: 'lintel',
      lights: [3,4],
      frame: 'eeebe4',
      trim: 'eeebe4'
    },
    {
      t: 'window',
      at: [6.5,-4.5],
      deg: 180,
      y: 4.5,
      w: 1,
      h: 1.7,
      head: 'flat',
      surround: 'lintel',
      lights: [3,4],
      frame: 'eeebe4',
      trim: 'eeebe4'
    },
    {
      t: 'window',
      at: [3,-4.5],
      deg: 180,
      y: 4.5,
      w: 1,
      h: 1.7,
      head: 'flat',
      surround: 'lintel',
      lights: [3,4],
      frame: 'eeebe4',
      trim: 'eeebe4'
    },
    {
      t: 'chimneys',
      at: [[-8.7,0.75,11.8,0.7,0.85,0],[-8.7,-0.75,11.8,0.7,0.85,0],[8.7,0.75,11.8,0.7,0.85,0],[8.7,-0.75,11.8,0.7,0.85,0],[-31.2,-7.4,5.8,0.8,0.7,0]],
      color: '7d4437',
      pots: false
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
