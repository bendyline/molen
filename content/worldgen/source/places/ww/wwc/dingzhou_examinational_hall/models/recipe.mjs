// Dingzhou Examinational Hall: Dingzhou Examination Hall, a Qing county examination hall of 1738: a wide timber hall whose roofs step up from both sides to a tall middle nave, with a small two-storey pavilion with a balcony in the middle of the south front.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'dingzhou_examinational_hall',
  title: 'Dingzhou Examinational Hall',
  anchor: [115.00132688,38.51396199],
  heading: -80.218,
  description: 'Dingzhou Examination Hall, a Qing county examination hall of 1738: a wide timber hall whose roofs step up from both sides to a tall middle nave, with a small two-storey pavilion with a balcony in the middle of the south front.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 3,
  deg: -1.6,
  ground: false,
  tone: {
    wall: '6d5a49',
    wall2: '8d877b',
    trim: '6a5342',
    roof: '8b8273',
    base: '968e81',
    glass: '35322e',
    door: '2b2420',
    gold: 'd9a02c'
  },
  mat: { wall: 'wood_vertical', wall2: 'brick', trim: 'wood_vertical', roof: 'tile_ceramic', base: 'brick' },
  masses: [
    {
      of: { rect: [-0.4,0,31.6,31.2,-1.6] },
      h: 0.8,
      floors: 1,
      slot: 'base',
      color: 'base',
      face: 'blank',
      base: false,
      roof: { type: 'flat', color: 'a59c8e' }
    },
    {
      of: { rect: [-0.4,0,28.6,28.8,-1.6] },
      y: 0.8,
      h: 3.3,
      floors: 1,
      face: { style: 'shoji', bay: 3.1, w: 2.5, h: 0.62, sillAt: 0.28, lights: [6,3], frame: '6b5847', glass: '3c3a36' },
      faces: {
        "0": { style: 'shoji', bay: 4.4, w: 1.8, h: 0.36, sillAt: 0.5, lights: [5,2], frame: '6b5847' },
        "2": { style: 'shoji', bay: 4.4, w: 1.8, h: 0.36, sillAt: 0.5, lights: [5,2], frame: '6b5847' }
      },
      slot: 'wall2',
      base: false,
      roof: { type: 'hip', pitch: 21, top: 2.3, lift: 0.7, over: 1.4, trim: '5b4838' }
    },
    {
      of: { rect: [-0.6,0.01,28.4,16.2,-1.6] },
      y: 0.8,
      h: 6,
      floors: [3.4,2.6],
      face: {
        style: 'shoji',
        bay: 3.1,
        w: 2.5,
        h: 0.62,
        sillAt: 0.28,
        lights: [6,3],
        frame: '6b5847',
        glass: '3c3a36',
        rows: { "1": { h: 0.42, sillAt: 0.24, lights: [8,1] } }
      },
      base: false,
      roof: { type: 'hip', pitch: 24, top: 1.7, lift: 0.8, over: 1.4, trim: '5b4838' }
    },
    {
      of: { rect: [0,-0.01,27.4,8.4,-1.6] },
      y: 0.8,
      h: 7.3,
      floors: [5.9,1.4],
      face: 'blank',
      faces: {
        "0": { rows: { "0": 'blank' }, bay: 3.1, w: 2.6, h: 0.5, lights: [8,1], surround: 'none', frame: '6b5847' },
        "2": { rows: { "0": 'blank' }, bay: 3.1, w: 2.6, h: 0.5, lights: [8,1], surround: 'none', frame: '6b5847' }
      },
      base: false,
      roof: { type: 'gable', pitch: 27, dir: -1.6, over: 0.8, trim: '5b4838' }
    },
    {
      of: { rect: [-14.29,0.39,5.2,6.4,-1.6] },
      y: 0.8,
      h: 7.6,
      floors: [4,3.6],
      face: { style: 'shoji', bay: 2, w: 1.7, h: 0.7, sillAt: 0.12, lights: [6,3], frame: '6b5847', glass: '3c3a36' },
      base: false,
      roof: { type: 'flared', rise: 2.8, lift: 1.2, over: 1.9, trim: '5b4838', caps: false }
    }
  ],
  parts: [
    {
      t: 'colonnade',
      mass: 4,
      edge: 3,
      depth: 1.6,
      h: 3.2,
      n: 3,
      r: 0.17,
      beam: 0.5,
      order: 'doric',
      color: '5a4738',
      roof: 0
    },
    { t: 'balcony', mass: 4, edge: 3, w: 6.6, depth: 1.8, y: 4, color: '7a4a3a', rail: '8d5342' },
    {
      t: 'colonnade',
      mass: 4,
      edge: 3,
      depth: 1.6,
      y: 0,
      h: 7,
      n: 1,
      inset: 0.3,
      r: 0.15,
      beam: 0.45,
      order: 'doric',
      color: '5a4738',
      roof: 0
    },
    {
      t: 'colonnade',
      mass: 2,
      edge: 3,
      depth: 1.1,
      h: 5.1,
      n: 4,
      inset: 0.3,
      r: 0.16,
      beam: 0.4,
      order: 'doric',
      color: '5a4738',
      roof: 0
    },
    {
      t: 'colonnade',
      mass: 1,
      edge: 3,
      depth: 1,
      h: 2.7,
      n: 8,
      inset: 0.3,
      r: 0.14,
      beam: 0.3,
      order: 'doric',
      color: '5a4738',
      roof: 0
    },
    { t: 'door', mass: 4, edge: 3, w: 1.9, h: 2.8, surround: 'flat', trim: '5a4738' },
    { t: 'box', at: [-18.49,6.7,0.51], size: [0.16,0.8,2.3], slot: 'trim', color: '35606f' },
    { t: 'box', at: [-18.55,6.88,0.51], size: [0.14,0.42,1.7], slot: 'trim', color: 'd8b45a' },
    {
      t: 'statue',
      at: [-17.69,0.48],
      y: 4.85,
      h: 1.6,
      pedestal: [0.7,0.5],
      color: 'e0a92e',
      stone: '8d5342',
      base: '8d5342',
      deg: -90
    },
    { t: 'finial', at: [-14.29,11.1,0.39], h: 1.1, kind: 'spire', color: '8b8273' },
    { t: 'steps', mass: 0, edge: 3, n: 5, w: 7, h: 0.8, out: 0.5 }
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
