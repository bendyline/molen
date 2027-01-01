// Quang Trung Museum: Museum of the Tay Son uprising in Binh Dinh: low halls with red tiled roofs, red columns and white upturned ridges round a taller middle hall, with the bronze statue of Emperor Quang Trung on a black block in front.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'quang_trung_museum',
  title: 'Quang Trung Museum',
  anchor: [108.9208858,13.9239233],
  heading: 0.006716,
  description: 'Museum of the Tay Son uprising in Binh Dinh: low halls with red tiled roofs, red columns and white upturned ridges round a taller middle hall, with the bronze statue of Emperor Quang Trung on a black block in front.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [{"ring":[[-22.89,20.28],[22.9,20.29],[22.89,-20.28],[-22.9,-20.29]]}],
  parts: [],
  ground: {
    x: -26.9,
    z: -24.3,
    step: 6,
    nx: 10,
    h: [-2.5,-2.2,-2.2,-2.2,-2.2,-2.2,-2.2,-2.2,-2.3,-2.5,-2.2,-1.9,-1.9,-1.9,-1.9,-1.9,-1.9,-1.9,-1.9,-1.9,-1.9,-1.5,-1.5,-1.4,-1.3,-1.3,-1.3,-1.3,-1.4,-1.5,-1.5,-1.2,-1,-0.9,-0.7,-0.7,-0.7,-0.7,-0.9,-1,-1.2,-0.9,-0.6,-0.3,0,0,0,0,-0.3,-0.6,-0.9,-0.6,-0.3,0.1,0.4,0.4,0.4,0.4,0.1,-0.2,-0.6,-0.3,0.1,0.4,0.8,0.8,0.8,0.8,0.5,0.1,-0.2,0.1,0.4,0.8,1.1,1.1,1.1,1.1,0.8,0.5,0.1,0.4,0.7,1,1.3,1.3,1.3,1.3,1,0.7,0.4,0.8,0.9,1.1,1.3,1.3,1.3,1.3,1.1,1,0.8,1.1,1.2,1.2,1.3,1.3,1.3,1.3,1.2,1.2,1,1.3,1.3,1.3,1.3,1.3,1.3,1.3,1.3,1.3,1,1.3,1.3,1.3,1.3,1.3,1.3,1.3,1.3,1.3,1,1.3,1.3,1.3,1.3,1.3,1.3,1.3,1.3,1.3]
  }
};

const design = {
  front: 0,
  tone: {
    wall: 'e8dcc6',
    wall2: 'd9cdb6',
    roof: 'a5503b',
    trim: 'eee9de',
    base: '9c948a',
    glass: '3a3f42',
    door: '6a3226',
    metal: '9a7a4c',
    gold: 'c79a3b'
  },
  mat: { wall: 'stucco', wall2: 'stucco', roof: 'tile_ceramic', trim: 'plaster_lime', base: 'stone_ashlar' },
  masses: [
    {
      of: 'plan',
      h: 0.9,
      floors: 1,
      slot: 'base',
      color: 'base',
      face: 'blank',
      base: false,
      roof: { type: 'flat', slot: 'wall2', color: 'c9bfae' }
    },
    {
      of: { rect: [0,11.6,42.6,12.6,0] },
      y: 0.9,
      h: 3.6,
      floors: 1,
      face: { style: 'georgian', bay: 4.4, w: 1.9, h: 0.56, lights: [4,3], surround: 'flat', trim: 'a8402f' },
      roof: { type: 'flared', rise: 1.5, top: 0.9, over: 1.5, lift: 0.5, trim: 'eee9de' }
    },
    {
      of: { rect: [0,11.6,39,9.4,0] },
      y: 5.2,
      h: 1.1,
      floors: 1,
      face: 'blank',
      roof: { type: 'flared', rise: 3.6, over: 1.7, lift: 1, trim: 'eee9de', crest: 'eee9de' }
    },
    {
      of: { rect: [0,-13,42.6,11,0] },
      y: 0.9,
      h: 4.4,
      floors: 1,
      face: { style: 'georgian', bay: 4.4, w: 1.9, h: 0.5, lights: [4,3], surround: 'flat', trim: 'a8402f' },
      roof: { type: 'flared', rise: 3.4, over: 1.6, lift: 0.8, trim: 'eee9de', crest: 'eee9de' }
    },
    {
      of: { rect: [-16.6,-0.6,9.4,16,0] },
      y: 0.9,
      h: 4,
      floors: 1,
      face: { style: 'georgian', bay: 4.4, w: 1.9, h: 0.5, lights: [4,3], surround: 'flat', trim: 'a8402f' },
      roof: { type: 'flared', rise: 2.8, over: 1, lift: 0.3, dir: 90, trim: 'eee9de' }
    },
    {
      of: { rect: [16.6,-0.6,9.4,16,0] },
      y: 0.9,
      h: 4,
      floors: 1,
      face: { style: 'georgian', bay: 4.4, w: 1.9, h: 0.5, lights: [4,3], surround: 'flat', trim: 'a8402f' },
      roof: { type: 'flared', rise: 2.8, over: 1, lift: 0.3, dir: 90, trim: 'eee9de' }
    },
    {
      of: { rect: [0,6.6,13.6,24,0] },
      y: 0.9,
      h: 6.8,
      floors: 1,
      face: 'blank',
      roof: { type: 'flared', rise: 1.4, top: 0.8, over: 1.7, lift: 0.7, trim: 'eee9de' }
    },
    {
      of: { rect: [0,6.6,10.6,20,0] },
      y: 8.4,
      h: 1.7,
      floors: 1,
      face: { style: 'ribbon', h: 0.5, sillAt: 0.3 },
      roof: {
        type: 'irimoya',
        dir: 0,
        rise: 4.6,
        over: 1.9,
        lift: 1.3,
        gablet: 0.4,
        trim: 'eee9de',
        gableColor: 'e8dcc6',
        crest: 'eee9de'
      }
    }
  ],
  parts: [
    {
      t: 'colonnade',
      mass: 1,
      edge: 0,
      depth: 2,
      h: 3.1,
      y: 0,
      bay: 3.9,
      r: 0.22,
      order: 'doric',
      color: 'a8402f',
      beam: 0.4,
      beamColor: 'a8402f',
      roof: 0
    },
    {
      t: 'colonnade',
      mass: 6,
      edge: 0,
      depth: 1.5,
      h: 5.7,
      y: 0,
      n: 3,
      r: 0.3,
      order: 'doric',
      color: 'a8402f',
      beam: 0.6,
      beamColor: 'a8402f',
      roof: 0
    },
    { t: 'relief', mass: 6, edge: 0, y: 0.05, w: 7.4, h: 4.6, d: 0.08, slot: 'glass', color: '3a302a' },
    { t: 'steps', mass: 0, edge: 0, n: 5, w: 12, h: 0.9, out: 0.4 },
    {
      t: 'sheet',
      near: 1,
      slot: 'trim',
      color: 'eee9de',
      faces: [[[-14.1,9.8,11.6],[-15.6,9.8,11.6],[-16.2,10.9,11.6],[-15.4,10.6,11.6]]]
    },
    {
      t: 'sheet',
      near: 1,
      slot: 'trim',
      color: 'eee9de',
      faces: [[[14.1,9.8,11.6],[15.6,9.8,11.6],[16.2,10.9,11.6],[15.4,10.6,11.6]]]
    },
    { t: 'boxes', slot: 'trim', color: '2b2d30', at: [[2,0,44,6.2,0.9,6.2],[2,0.9,44,5,0.8,5],[2,1.7,44,3.9,5,3.9]] },
    { t: 'box', at: [2,4.1,45.98], size: [1.7,1.7,0.1], color: 'c79a3b', slot: 'trim' },
    { t: 'boxes', slot: 'trim', color: '8a6d44', at: [[1.4,6.65,44.1,0.75,1.7,1.2],[2.65,6.65,44.2,0.75,1.7,1.2]] },
    {
      t: 'turned',
      at: [2,44],
      slot: 'trim',
      color: '9a7a4c',
      layers: [[7.5,1.35,0.85],[8.6,1.25,0.8],[9.7,0.95,0.66],[9.95,0.98,0.7],[10.2,0.95,0.66],[11.1,1.15,0.74],[11.7,1.25,0.66],[12,0.95,0.5],[12.2,0.42,0.38]]
    },
    { t: 'sheet', slot: 'trim', color: 'ab8a58', faces: [[[1.5,7.2,45],[2.5,7.2,45],[2.45,9.8,44.75],[1.55,9.8,44.75]]] },
    {
      t: 'turned',
      at: [2,44.05],
      slot: 'trim',
      color: 'a58454',
      layers: [[12.1,0.32],[12.35,0.42],[12.75,0.46],[13.05,0.4],[13.1,0.5],[13.3,0.46],[13.5,0.2]]
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: '86693f',
      faces: [
        [[0.9,11.9,43.7],[3.1,11.9,43.7],[3.9,7.3,43.1],[0.1,7.3,43.1]],
        [[0.1,7.3,43.1],[3.9,7.3,43.1],[3.1,11.9,43.7],[0.9,11.9,43.7]],
        [[0.9,11.9,43.7],[0.1,7.3,43.1],[0.35,7.4,44],[1,11.7,44.2]],
        [[1,11.7,44.2],[0.35,7.4,44],[0.1,7.3,43.1],[0.9,11.9,43.7]],
        [[3.1,11.9,43.7],[3,11.7,44.2],[3.65,7.4,44],[3.9,7.3,43.1]],
        [[3.9,7.3,43.1],[3.65,7.4,44],[3,11.7,44.2],[3.1,11.9,43.7]]
      ]
    },
    {
      t: 'rods',
      color: '9a7a4c',
      lines: [
        [[0.95,11.65,44],[0.1,10.7,44.5],0.3],
        [[0.1,10.7,44.5],[-0.05,12.1,45],0.24],
        [[-0.05,12.05,45],[-0.05,12.75,45.1],0.2],
        [[3.05,11.65,44],[3.75,10.4,44.3],0.3],
        [[3.75,10.45,44.3],[3.3,9.8,45.1],0.24],
        [[3.2,10.2,45.3],[4.3,7.7,43.9],0.1]
      ]
    }
  ],
  eastern: 'vn',
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
