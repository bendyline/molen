// Rockingham Castle: Rockingham Castle above the Welland valley: long two-storey ranges of golden-brown ironstone with stone-tile gables and mullioned windows, a square battlemented tower on the garden front with a red flag, and the twin round drum towers of the gatehouse.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'rockingham_castle',
  title: 'Rockingham Castle',
  anchor: [-0.72414761,52.51299432],
  heading: -90,
  description: 'Rockingham Castle above the Welland valley: long two-storey ranges of golden-brown ironstone with stone-tile gables and mullioned windows, a square battlemented tower on the garden front with a red flag, and the twin round drum towers of the gatehouse.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 2,
  tone: { wall: 'ab9470', trim: 'c2ae8a', roof: '625a52', base: '8d7a5e', glass: '2e383e', door: '3c2e22' },
  mat: { wall: 'stone_sandstone', roof: 'slate' },
  masses: [
    {
      of: { rect: [-16.5,-23.6,51,9.6,0] },
      h: 7,
      floors: 2,
      face: { style: 'tudor', bay: 4.2, w: 1.9, h: 0.5, head: 'flat', lights: [4,2], surround: 'hood', frame: 'd2c6a8' },
      base: { h: 0.6, out: 0.1 },
      courses: [1],
      cornice: 'simple',
      roof: { type: 'gable', pitch: 44, dir: 0, over: 0.25, verge: 'coped', gableColor: 'ab9470' }
    },
    {
      of: { rect: [-36,-3.5,11.6,31,0] },
      y: 0.02,
      h: 6.8,
      floors: 2,
      face: { style: 'tudor', bay: 4, w: 1.6, h: 0.46, head: 'flat', lights: [3,2], frame: 'd2c6a8' },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 42, dir: 90, over: 0.25, gableColor: 'ab9470' }
    },
    {
      of: { rect: [-16.5,13,51,16.5,0] },
      y: 0.04,
      h: 7.2,
      floors: 2,
      face: { style: 'tudor', bay: 4.4, w: 1.8, h: 0.5, head: 'flat', lights: [4,2], surround: 'hood', frame: 'd2c6a8' },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 40, dir: 0, over: 0.25, verge: 'coped', gableColor: 'ab9470', maxGable: 18 }
    },
    {
      of: { rect: [-2,-9,10,28,0] },
      y: 0.06,
      h: 7,
      floors: 2,
      face: { style: 'tudor', bay: 4, w: 1.6, h: 0.46, head: 'flat', lights: [3,2], frame: 'd2c6a8' },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 42, dir: 90, over: 0.25 }
    },
    {
      of: { rect: [24,-25.6,10,8,0] },
      y: 0.02,
      h: 7.4,
      floors: 2,
      face: { style: 'tudor', bay: 4, w: 1.6, h: 0.5, head: 'flat', lights: [3,2], surround: 'hood', frame: 'd2c6a8' },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 45, dir: 0, over: 0.2, verge: 'coped', gableColor: 'ab9470' }
    },
    {
      of: { rect: [15,-27,9.4,10.4,0] },
      y: 0.03,
      h: 13,
      floors: 3,
      face: { style: 'tudor', n: 1, w: 3, h: 0.52, head: 'flat', lights: [6,3], surround: 'hood', frame: 'd2c6a8' },
      base: { h: 0.9, out: 0.15 },
      courses: true,
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 0.9, gap: 0.8, h: 0.9 } }
    },
    {
      of: { rect: [41.4,16.8,19.4,8.6,0] },
      y: 0.02,
      h: 4.6,
      floors: 1,
      face: { style: 'tudor', bay: 3.8, w: 1.4, h: 0.45, lights: [3,2], frame: 'd2c6a8' },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 42, dir: 0, over: 0.2, gableColor: 'ab9470' }
    },
    {
      of: { rect: [15.3,23.5,7,9,0] },
      y: 0.02,
      h: 8,
      floors: 2,
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.8, gap: 0.7, h: 0.7 } }
    },
    {
      of: { rect: [29,23.5,8,9,0] },
      y: 0.02,
      h: 8,
      floors: 2,
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.8, gap: 0.7, h: 0.7 } }
    },
    {
      of: { circle: [16.6,28,4.4,16,0] },
      y: 0.02,
      h: 9.6,
      floors: 2,
      face: { style: 'slits', n: 1, w: 0.35, h: 0.4, edge: 0.02 },
      base: { h: 1.4, out: 0.35 },
      courses: [1],
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 0.8, gap: 0.7, h: 0.8 } }
    },
    {
      of: { circle: [28.4,28,4.4,16,0] },
      y: 0.02,
      h: 9.6,
      floors: 2,
      face: { style: 'slits', n: 1, w: 0.35, h: 0.4, edge: 0.02 },
      base: { h: 1.4, out: 0.35 },
      courses: [1],
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 0.8, gap: 0.7, h: 0.8 } }
    },
    {
      of: { rect: [22.5,27,5,2,0] },
      y: 4.8,
      h: 2.6,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.7, crenel: { w: 0.7, gap: 0.6, h: 0.6 } }
    }
  ],
  parts: [
    { t: 'gable', mass: 0, edge: 2, x: 43, w: 6, h: 3.8, out: 0.4, window: { w: 1.8, h: 1.2 } },
    { t: 'gable', mass: 0, edge: 2, x: 29, w: 6, h: 3.8, out: 0.4, window: { w: 1.8, h: 1.2 } },
    { t: 'gable', mass: 0, edge: 2, x: 14, w: 6, h: 3.8, out: 0.4, window: { w: 1.8, h: 1.2 } },
    { t: 'gable', mass: 0, edge: 2, x: 3, w: 6, h: 3.8, out: 0.4, window: { w: 1.8, h: 1.2 } },
    { t: 'box', at: [11.6,13.6,-30.6], size: [1.6,2.6,1.6], color: 'ab9470' },
    { t: 'flag', at: [15,-27], y: 13, h: 7, color: 'a8322e' },
    { t: 'door', mass: 0, edge: 2, x: 14, w: 1.8, h: 3, head: 'pointed', surround: 'arch' },
    {
      t: 'chimneys',
      at: [[-38,-23.6,14,1.6,0.9],[-27,-23.6,14.4,1.6,0.9],[-12,-23.6,14.4,1.6,0.9],[1,-23.6,14.4,1.6,0.9],[-36,4,13,0.9,1.4],[-20,13,15,1.6,0.9],[-4,13,15,1.6,0.9],[-2,-6,14,0.9,1.4]],
      pots: true,
      color: 'a08c6c'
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
