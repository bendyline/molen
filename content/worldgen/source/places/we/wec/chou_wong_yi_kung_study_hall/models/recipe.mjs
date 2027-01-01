// Chou Wong Yi Kung Study Hall: Cantonese study hall in Kam Tin: a low white front with a recessed middle door framed in red, a red foot, a painted band under the eaves and a dark tiled gable roof with red scroll ornaments at both ends of the ridge.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'chou_wong_yi_kung_study_hall',
  title: 'Chou Wong Yi Kung Study Hall',
  anchor: [114.06328472,22.44538356],
  heading: -19.29,
  description: 'Cantonese study hall in Kam Tin: a low white front with a recessed middle door framed in red, a red foot, a painted band under the eaves and a dark tiled gable roof with red scroll ornaments at both ends of the ridge.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 1,
  eastern: 'cn',
  ground: false,
  tone: { wall: 'e4e2db', trim: 'd9d6cc', roof: '585655', base: 'a3332b', glass: '222426', door: '5a2f27' },
  mat: { wall: 'plaster_lime', roof: 'tile_ceramic' },
  masses: [
    {
      of: { rect: [-8.649999999999999,6,4.1,6.6,0] },
      h: 4.6,
      floors: 1,
      face: 'blank',
      color: 'e4e2db',
      base: { h: 0.75, out: 0.05, color: 'a3332b' },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0 }
    },
    {
      of: { rect: [-0.5,6,4.2,6.6,0] },
      h: 4.6,
      floors: 1,
      face: 'blank',
      color: 'e4e2db',
      base: { h: 0.75, out: 0.05, color: 'a3332b' },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0 }
    },
    {
      of: { rect: [-4.6,5.3,4,5.2,0] },
      y: 0.01,
      h: 4.6,
      floors: 1,
      face: 'blank',
      color: 'e4e2db',
      base: { h: 0.75, out: 0.05, color: 'a3332b' },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0 }
    },
    {
      of: { rect: [-4.55,6,12.3,6.6,0] },
      y: 4.6,
      h: 0.15,
      floors: 1,
      face: 'blank',
      color: 'e4e2db',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 27, dir: 0, over: 0.35 }
    },
    {
      of: { rect: [-4.55,-3.6,12.3,12.6,0] },
      y: 0.02,
      h: 4.4,
      floors: 1,
      face: 'blank',
      color: 'e4e2db',
      base: { h: 0.75, out: 0.05, color: 'a3332b' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 27, dir: 0, over: 0.3 }
    },
    {
      of: { rect: [6.3,-3.5,9.3,12.8,0] },
      y: 0.03,
      h: 3.7,
      floors: 1,
      face: { bay: 3.6, w: 1.1, h: 1.2, sillAt: 0.3, lights: [2,2], surround: 'flat' },
      color: 'a08f7c',
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.3 }
    }
  ],
  parts: [
    { t: 'box', slot: 'trim', color: 'a3332b', at: [-4.6,0,7.92], size: [2.5,3.9,0.1] },
    { t: 'box', slot: 'glass', color: '2b1b16', at: [-4.6,0,7.99], size: [1.7,2.75,0.06], bars: false },
    { t: 'sign', at: [-4.6,8.02], deg: 0, text: ' ', h: 0.45, y: 3.15, w: 1.9, board: '7c231f', color: 'd9b05a' },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'd2a84e',
      at: [[-5.35,3.2,8.06,0.2,0.24,0.04],[-4.975,3.2,8.06,0.2,0.24,0.04],[-4.6,3.2,8.06,0.2,0.24,0.04],[-4.225,3.2,8.06,0.2,0.24,0.04],[-3.8499999999999996,3.2,8.06,0.2,0.24,0.04]],
      near: 2
    },
    {
      t: 'rods',
      color: '8d9092',
      lines: [
        [[-6,0,8.7],[-6,2.5,8.7],0.03],
        [[-5.72,0,8.7],[-5.72,2.5,8.7],0.03],
        [[-5.4399999999999995,0,8.7],[-5.4399999999999995,2.5,8.7],0.03],
        [[-5.16,0,8.7],[-5.16,2.5,8.7],0.03],
        [[-4.88,0,8.7],[-4.88,2.5,8.7],0.03],
        [[-4.6,0,8.7],[-4.6,2.5,8.7],0.03],
        [[-4.32,0,8.7],[-4.32,2.5,8.7],0.03],
        [[-4.04,0,8.7],[-4.04,2.5,8.7],0.03],
        [[-3.76,0,8.7],[-3.76,2.5,8.7],0.03],
        [[-3.4799999999999995,0,8.7],[-3.4799999999999995,2.5,8.7],0.03],
        [[-3.1999999999999997,0,8.7],[-3.1999999999999997,2.5,8.7],0.03],
        [[-6,2.5,8.7],[-3.2,2.5,8.7],0.04],
        [[-6,1.2,8.7],[-3.2,1.2,8.7],0.03]
      ],
      near: 1
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: '3f4a48',
      at: [[-8.65,3.85,9.33,3.9,0.55,0.06],[-0.5,3.85,9.33,3.9,0.55,0.06],[-4.6,4.2,7.93,3.9,0.35,0.06]],
      near: 1
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'cfd6cf',
      at: [[-10,3.97,9.38,0.55,0.3,0.04],[-9.1,3.97,9.38,0.55,0.3,0.04],[-8.2,3.97,9.38,0.55,0.3,0.04],[-7.3,3.97,9.38,0.55,0.3,0.04],[-1.85,3.97,9.38,0.55,0.3,0.04],[-0.95,3.97,9.38,0.55,0.3,0.04],[-0.05,3.97,9.38,0.55,0.3,0.04],[0.85,3.97,9.38,0.55,0.3,0.04]],
      near: 2
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'ad3a2c',
      at: [[-9.7,6.45,6,1.5,0.3,0.3],[-10.149999999999999,6.7,6,0.6,0.45,0.28],[-9.5,6.7,6,0.45,0.22,0.26]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'ad3a2c',
      at: [[0.6,6.45,6,1.5,0.3,0.3],[1.05,6.7,6,0.6,0.45,0.28],[0.39999999999999997,6.7,6,0.45,0.22,0.26]]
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
