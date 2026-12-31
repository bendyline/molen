// Paris Gibson Square Museum of Art: Great Falls former high school in Richardsonian Romanesque: rock-faced grey sandstone, a steep red roof with stone gables, round-arched windows, two tall white chimneys and a rounded bay on the north.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'paris_gibson_square_museum_of_art',
  title: 'Paris Gibson Square Museum of Art',
  anchor: [-111.28252581,47.50596047],
  heading: 0,
  description: 'Great Falls former high school in Richardsonian Romanesque: rock-faced grey sandstone, a steep red roof with stone gables, round-arched windows, two tall white chimneys and a rounded bay on the north.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 11,
  ground: false,
  tone: { wall: 'aba594', trim: 'c6c0ad', roof: 'c24a38', base: '8c8678', glass: '2f3a44', door: '4a3226' },
  mat: { wall: 'stone_granite', roof: 'metal_standing_seam' },
  masses: [
    {
      of: { rect: [0.05,1.1,43.1,23.8,0] },
      h: 12,
      floors: [3,4.5,4.5],
      face: {
        style: 'romanesque',
        bay: 3.6,
        w: 1.3,
        h: 0.62,
        sillAt: 0.2,
        rows: { "0": { head: 'flat', h: 0.5 }, "1": { head: 'flat' } }
      },
      base: { h: 1.6, out: 0.15 },
      courses: [1,2],
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 37, over: 0.4 }
    },
    {
      of: { rect: [-16.38,8.47,10.75,12.95,0] },
      h: 12,
      floors: [3,4.5,4.5],
      y: 0.02,
      face: { style: 'romanesque', bay: 3.3, w: 1.2, rows: { "0": { head: 'flat', h: 0.5 } } },
      base: { h: 1.6, out: 0.15 },
      courses: [1,2],
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 45, dir: 90, verge: 'coped' }
    },
    {
      of: { rect: [16.23,8.47,11.25,12.95,0] },
      h: 12,
      floors: [3,4.5,4.5],
      y: 0.02,
      face: { style: 'romanesque', bay: 3.3, w: 1.2, rows: { "0": { head: 'flat', h: 0.5 } } },
      base: { h: 1.6, out: 0.15 },
      courses: [1,2],
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 45, dir: 90, verge: 'coped' }
    },
    {
      of: { rect: [0,10.45,9.2,8.9,0] },
      h: 13,
      floors: [3.3,4.8,4.9],
      y: 0.02,
      face: { style: 'romanesque', bay: 2.8, w: 1.2 },
      base: { h: 1.6, out: 0.15 },
      courses: [1,2],
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 47, dir: 90, verge: 'coped' }
    },
    {
      of: { apse: [0.2,-10,5,180,8,0] },
      h: 12,
      floors: [3,4.5,4.5],
      y: 0.02,
      face: { style: 'romanesque', n: 1, w: 1 },
      base: { h: 1.6, out: 0.15 },
      courses: [1,2],
      cornice: 'corbel',
      roof: { type: 'cone', rise: 4 }
    }
  ],
  parts: [
    { t: 'door', mass: 3, edge: 2, w: 2.6, h: 3.6, head: 'round', steps: 3 },
    { t: 'chimneys', at: [[-11,-1,23,2.6,2.6,0],[11,-1,23,2.6,2.6,0]], color: 'e4e2da', pots: 0 },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'e0b828',
      faces: [[[8,0,21],[9.4,3,21],[8.6,3,21]],[[8.6,3,21],[11,5.6,21],[9.6,2.6,21]],[[9.4,3,21],[7,4.4,21],[8,2.4,21]]]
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
