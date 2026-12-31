// Hikawa Shrine (Saitama): The worship hall of Hikawa Shrine in Omiya: a dark timber hall under a very large grey-green copper hip-and-gable roof, with an entrance porch roof on the front, low wings and red-framed roofed corridors.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'hikawa_shrine_saitama',
  title: 'Hikawa Shrine (Saitama)',
  anchor: [139.62975502,35.91670709],
  heading: -26.56505118,
  description: 'The worship hall of Hikawa Shrine in Omiya: a dark timber hall under a very large grey-green copper hip-and-gable roof, with an entrance porch roof on the front, low wings and red-framed roofed corridors.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    { ring: [[-3.72,-14.08],[-3.61,-7.81],[3.96,-7.81],[3.85,-14.08]] },
    { ring: [[19.75,1.17],[19.65,-1.86],[8.94,-1.53],[8.83,1.39]] }
  ],
  parts: []
};

const design = {
  front: 5,
  ground: false,
  tone: { wall: '4c372c', trim: '33251d', roof: '6c7a76', base: 'a8a498', glass: '6a5a46', door: '2a2019', gold: 'b9974e' },
  mat: { wall: 'wood_vertical', roof: 'metal_copper', base: 'stone_granite' },
  masses: [
    {
      of: { rect: [0,-1.2,16.4,12.4,0] },
      h: 4.6,
      floors: 1,
      face: { style: 'shoji', bay: 2.4, w: 1.9, h: 0.62, sillAt: 0.14, frame: '33251d', glass: '6a5a46' },
      base: { h: 1, out: 0.5 },
      pilasters: { bay: 2.4, w: 0.3, d: 0.16, color: '33251d' },
      cornice: 'none',
      roof: { type: 'irimoya', rise: 6.6, over: 2.2, lift: 0.8, gablet: 0.62, dir: 0, trim: '2f3a36', gableColor: '33251d' }
    },
    {
      of: { rect: [-10.2,-4.9,4.2,5.8,0] },
      h: 3.6,
      floors: 1,
      face: { style: 'shoji', bay: 2.4, w: 1.9, h: 0.62, sillAt: 0.14, frame: '33251d', glass: '6a5a46' },
      base: { h: 1 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 32, over: 0.9, dir: 0 }
    },
    {
      of: { rect: [10.2,-4.9,4.2,5.8,0] },
      h: 3.6,
      floors: 1,
      face: { style: 'shoji', bay: 2.4, w: 1.9, h: 0.62, sillAt: 0.14, frame: '33251d', glass: '6a5a46' },
      base: { h: 1 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 32, over: 0.9, dir: 0 }
    },
    {
      of: 'plan',
      h: 3,
      floors: 1,
      color: 'd8d2c4',
      face: { style: 'shoji', bay: 1.8, w: 1.1, h: 0.45, sillAt: 0.35, frame: '9c4432', glass: '5a6a58' },
      pilasters: { bay: 1.8, w: 0.24, d: 0.14, color: '9c4432' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 28, over: 0.8, verge: 'board', trim: '9c4432' }
    },
    {
      of: 'plan:1',
      h: 3,
      floors: 1,
      color: 'd8d2c4',
      face: { style: 'shoji', bay: 1.8, w: 1.1, h: 0.45, sillAt: 0.35, frame: '9c4432', glass: '5a6a58' },
      pilasters: { bay: 1.8, w: 0.24, d: 0.14, color: '9c4432' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 28, over: 0.8, verge: 'board', trim: '9c4432' }
    }
  ],
  parts: [
    {
      t: 'sheet',
      color: '6c7a76',
      faces: [[[-5,4.1,9.6],[0,7.2,9],[0,7.2,4.6],[-5,4.6,5.2]],[[0,7.2,9],[5,4.1,9.6],[5,4.6,5.2],[0,7.2,4.6]]],
      slot: 'roof'
    },
    { t: 'sheet', color: '33251d', faces: [[[-4,4.25,9.05],[4,4.25,9.05],[0,6.75,8.9]]], slot: 'trim' },
    { t: 'rods', color: 'b9974e', lines: [[[-5,4.15,9.65],[0,7.25,9.05],0.12],[[5,4.15,9.65],[0,7.25,9.05],0.12]] },
    {
      t: 'rods',
      color: '33251d',
      lines: [
        [[-3.6,0,8.6],[-3.6,4.6,8.6],0.2],
        [[-1.6,0,8.6],[-1.6,4.6,8.6],0.2],
        [[1.6,0,8.6],[1.6,4.6,8.6],0.2],
        [[3.6,0,8.6],[3.6,4.6,8.6],0.2]
      ]
    },
    { t: 'box', at: [0,4.1,8.6], size: [8.2,0.4,0.4], color: '33251d', deg: 0 },
    { t: 'steps', mass: 0, edge: 0, n: 5, w: 11, h: 1, out: 4.2 },
    { t: 'door', mass: 0, edge: 0, y: 1, w: 4, h: 2.9, color: '1e1712' },
    { t: 'box', at: [0,12.1,-1.2], size: [9,0.5,0.7], color: '3e4a46', deg: 0 },
    { t: 'rods', color: '8a7a4a', lines: [[[-4.3,12,-2],[-4.3,13.8,-0.2],0.12],[[-4.3,12,-0.4],[-4.3,13.8,-2.2],0.12]] },
    { t: 'rods', color: '8a7a4a', lines: [[[4.3,12,-2],[4.3,13.8,-0.2],0.12],[[4.3,12,-0.4],[4.3,13.8,-2.2],0.12]] }
  ],
  eastern: 'jp',
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
