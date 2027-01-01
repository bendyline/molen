// Wingfield Castle: Wingfield Castle: a dark flint south front standing in its moat, with a gatehouse between two tall octagonal battlemented towers, crenellated curtain walls to octagonal corner towers, and a tile-roofed house range behind the western side.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'wingfield_castle',
  title: 'Wingfield Castle',
  anchor: [1.2614735,52.347909],
  heading: 345,
  description: 'Wingfield Castle: a dark flint south front standing in its moat, with a gatehouse between two tall octagonal battlemented towers, crenellated curtain walls to octagonal corner towers, and a tile-roofed house range behind the western side.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: '7f7b74', trim: 'c4bba6', base: '6a665e', roof: '8a5444', wall2: 'c9a86a', glass: '33383c', door: '4a3424' },
  mat: { wall: 'stone_drywall', wall2: 'plaster_lime', roof: 'tile_ceramic', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [0.1,0,7.4,8.4,0] },
      h: 12,
      floors: 2,
      face: 'blank',
      cornice: 'band',
      roof: { type: 'flat', parapet: 1, crenel: { w: 0.9, gap: 0.6, h: 0.6 } },
      color: '7f7b74'
    },
    {
      of: { rect: [-15.4,2.2,21,2,0] },
      h: 8.4,
      floors: 2,
      face: { style: 'tudor', bay: 5, w: 1.1, h: 0.4, surround: 'hood', rows: { "0": 'blank' } },
      roof: { type: 'flat', parapet: 1, crenel: { w: 0.9, gap: 0.6, h: 0.6 } }
    },
    {
      of: { rect: [14.6,2.2,19.4,2,0] },
      h: 8.4,
      floors: 2,
      face: { style: 'tudor', bay: 5, w: 1.1, h: 0.4, surround: 'hood', rows: { "0": 'blank' } },
      roof: { type: 'flat', parapet: 1, crenel: { w: 0.9, gap: 0.6, h: 0.6 } }
    },
    {
      of: { rect: [-27,-16,9,30,1] },
      h: 6.6,
      floors: 2,
      slot: 'wall2',
      face: { style: 'tudor', bay: 3.8, w: 1.6, h: 0.44, lights: [3,2] },
      roof: { type: 'gable', pitch: 46, dir: 90, over: 0.3 }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [-4.6,4.2],
      r: 2.6,
      n: 8,
      h: 18,
      stages: [1.3,1,1,0.8],
      shrink: 1,
      belfry: { n: 1, w: 0.5, h: 0.4 },
      top: 'crenel',
      quoins: 'c4bba6'
    },
    {
      t: 'tower',
      at: [5.1,4.2],
      r: 2.6,
      n: 8,
      h: 18,
      stages: [1.3,1,1,0.8],
      shrink: 1,
      belfry: { n: 1, w: 0.5, h: 0.4 },
      top: 'crenel',
      quoins: 'c4bba6'
    },
    {
      t: 'tower',
      at: [-4.1,-4.6],
      r: 1.7,
      n: 8,
      h: 14,
      stages: [1.3,1,1,0.8],
      shrink: 1,
      belfry: { n: 1, w: 0.5, h: 0.4 },
      top: 'crenel',
      quoins: 'c4bba6'
    },
    {
      t: 'tower',
      at: [4,-4.6],
      r: 1.7,
      n: 8,
      h: 14,
      stages: [1.3,1,1,0.8],
      shrink: 1,
      belfry: { n: 1, w: 0.5, h: 0.4 },
      top: 'crenel',
      quoins: 'c4bba6'
    },
    {
      t: 'tower',
      at: [-27.6,1.6],
      r: 3,
      n: 8,
      h: 13.6,
      stages: [1.3,1,1,0.8],
      shrink: 1,
      belfry: { n: 1, w: 0.5, h: 0.4 },
      top: 'crenel',
      quoins: 'c4bba6'
    },
    {
      t: 'tower',
      at: [25.2,0.2],
      r: 3,
      n: 8,
      h: 13.6,
      stages: [1.3,1,1,0.8],
      shrink: 1,
      belfry: { n: 1, w: 0.5, h: 0.4 },
      top: 'crenel',
      quoins: 'c4bba6'
    },
    { t: 'door', mass: 0, edge: 0, x: 4, w: 2.8, h: 4.2, head: 'pointed', surround: 'arch' },
    { t: 'window', mass: 0, edge: 0, y: 6.4, w: 1.8, h: 2.6, head: 'pointed' },
    { t: 'box', at: [0.1,9.9,4.3], size: [3.4,0.35,0.4], color: 'c4bba6', deg: 0 },
    { t: 'box', at: [0.1,5.6,4.3], size: [3.4,0.3,0.4], color: 'c4bba6', deg: 0 },
    { t: 'chimneys', at: [[-27,-8,13,1.2,1.2],[-27,-20,13,1.2,1.2],[-27,-28,12.5,1.2,1.2]], pots: 2 }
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
