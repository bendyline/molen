// Abergeldie Castle: Abergeldie Castle on Deeside: a tall pink harled tower house with a round stair tower carrying a white open belfry under an ogee cap, steep slate roofs with stepped gables and small corner turrets, and a lower wing.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'abergeldie_castle',
  title: 'Abergeldie Castle',
  anchor: [-3.17642872,57.04329102],
  heading: -32,
  description: 'Abergeldie Castle on Deeside: a tall pink harled tower house with a round stair tower carrying a white open belfry under an ogee cap, steep slate roofs with stepped gables and small corner turrets, and a lower wing.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 6,
  ground: false,
  tone: { wall: 'c29482', trim: 'c9b5a4', roof: '4a4c52', base: '9a7b6c', glass: '303a42', door: '4a3426', metal: '6a6d72' },
  mat: { wall: 'stucco', roof: 'slate' },
  masses: [
    {
      of: { rect: [4.2,0.6,9.4,8.6,0] },
      h: 12.4,
      floors: 4,
      face: {
        style: 'georgian',
        bay: 3.6,
        w: 0.85,
        h: 1.25,
        sillAt: 0.4,
        head: 'flat',
        surround: 'flat',
        lights: [2,3],
        frame: 'e8e6de',
        trim: 'c9b5a4'
      },
      base: { h: 0.5, out: 0.12 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 46, over: 0.15, dir: 0, verge: 'stepped', gableColor: 'c29482' }
    },
    {
      of: { rect: [-5.6,-0.9,10,6.2,0] },
      h: 8.6,
      floors: 3,
      y: 0.01,
      face: {
        style: 'georgian',
        bay: 3,
        w: 0.85,
        h: 1.25,
        sillAt: 0.4,
        head: 'flat',
        surround: 'flat',
        lights: [2,3],
        frame: 'e8e6de',
        trim: 'c9b5a4'
      },
      base: { h: 0.5, out: 0.1 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 42, over: 0.2, dir: 0, gableColor: 'c29482' }
    },
    {
      of: { circle: [-2.1,3.4,2.5,16,0] },
      h: 15.2,
      floors: 5,
      y: 0.02,
      face: {
        style: 'georgian',
        bay: 3.2,
        w: 0.6,
        h: 0.9,
        sillAt: 0.4,
        head: 'flat',
        surround: 'flat',
        lights: [2,3],
        frame: 'e8e6de',
        trim: 'c9b5a4'
      },
      base: { h: 0.5, out: 0.1 },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.35, coping: 'c9b5a4' }
    }
  ],
  parts: [
    { t: 'turned', at: [-2.1,3.4], n: 8, layers: [[15.3,1.7],[16.1,1.6]], color: 'e8e6de' },
    {
      t: 'rods',
      lines: [
        [[-2.1,16.1,4.7],[-2.1,18.1,4.7],0.13],
        [[-1.18,16.1,4.32],[-1.18,18.1,4.32],0.13],
        [[-0.8,16.1,3.4],[-0.8,18.1,3.4],0.13],
        [[-1.18,16.1,2.48],[-1.18,18.1,2.48],0.13],
        [[-2.1,16.1,2.1],[-2.1,18.1,2.1],0.13],
        [[-3.02,16.1,2.48],[-3.02,18.1,2.48],0.13],
        [[-3.4,16.1,3.4],[-3.4,18.1,3.4],0.13],
        [[-3.02,16.1,4.32],[-3.02,18.1,4.32],0.13]
      ],
      color: 'e8e6de',
      slot: 'paint'
    },
    {
      t: 'turned',
      at: [-2.1,3.4],
      n: 8,
      layers: [[18.05,1.7],[18.35,1.7],[18.7,1.5],[19.3,1.25],[19.8,0.6],[20.3,0.16]],
      color: '7d8a90'
    },
    { t: 'finial', at: [-2.1,3.4], y: 20.2, kind: 'vane', h: 1, color: '4a4c52' },
    { t: 'turret', mass: 0, corner: 0, w: 2, h: 3, y: 10, corbel: true },
    { t: 'turret', mass: 0, corner: 1, w: 2, h: 3, y: 10, corbel: true },
    { t: 'turret', mass: 0, corner: 2, w: 2, h: 3, y: 10, corbel: true },
    { t: 'door', mass: 1, edge: 0, u: 0.55, w: 1.2, h: 2.3 },
    { t: 'chimneys', at: [[8.4,0.6,18.3,0.9,1.8],[-10,-0.9,12.8,0.8,1.6]] }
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
