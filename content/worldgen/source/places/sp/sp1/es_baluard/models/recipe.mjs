// Es Baluard: Es Baluard, the museum of modern art of Palma, built inside the Sant Pere bastion of the sea walls: rough sandstone ramparts on three sides, a plain white concrete museum with a long glazed front on the inner square, and a terrace toward the sea with Santiago Calatrava's stack of dark cubes.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'es_baluard',
  title: 'Es Baluard',
  anchor: [2.64110889,39.57014248],
  heading: -53.036,
  description: 'Es Baluard, the museum of modern art of Palma, built inside the Sant Pere bastion of the sea walls: rough sandstone ramparts on three sides, a plain white concrete museum with a long glazed front on the inner square, and a terrace toward the sea with Santiago Calatrava\'s stack of dark cubes.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[51.16,22.64],[79.37,21.85],[78.89,11.27],[36.1,21.01],[34.85,11.3],[33.41,6.32],[70.36,-0.46],[65.02,-26.68],[58.06,-26.35],[-62.76,-27.31],[-68.38,-23.66],[-45.7,47.42],[-27.34,44.26],[-23.49,63.55],[12.38,41.16]]
    },
    {
      ring: [[-28.52,-4.39],[-11.13,26.01],[-0.41,18.81],[37.26,-1.18],[51.65,-7.7],[57.6,-5.54],[62.85,-7.76],[58.06,-26.35],[-62.95,-26.02],[-50.86,-9.19],[-31.11,-8.2]]
    }
  ],
  parts: []
};

const design = {
  front: 13,
  ground: false,
  bury: 7,
  tone: { wall: 'b8976a', wall2: 'dcd7cb', trim: 'c4ad86', roof: 'cfc7b7', base: 'a98960', glass: '3a474d', door: '4d3a2c' },
  mat: {
    wall: 'stone_sandstone_raw',
    wall2: 'concrete_panel',
    roof: 'gravel',
    trim: 'stone_sandstone',
    base: 'stone_sandstone_raw'
  },
  masses: [
    { of: 'plan', h: 2.6, floors: 1, face: 'blank', base: false, roof: { type: 'flat', color: 'cfc5b2' } },
    {
      of: 'plan:1',
      y: 2.6,
      h: 6.4,
      floors: [4.1,2.3],
      slot: 'wall2',
      face: 'blank',
      faces: {
        "0": { style: 'curtain', h: 0.86, sillAt: 0.03, mullion: 3.4, edge: 11, glass: '2f3b40', rows: { "1": 'blank' } },
        "2": { style: 'curtain', h: 0.88, sillAt: 0.02, mullion: 5, edge: 8, glass: '2f3b40', rows: { "1": 'blank' } }
      },
      base: false,
      roof: { type: 'flat', parapet: 0.9, color: 'c9c5ba', coping: 'dcd7cb' }
    },
    {
      of: { ring: [[78.5,11.8],[78.9,21.6],[51.2,22.2],[44,24.6],[40.6,20.2]] },
      y: 0.05,
      h: 10.6,
      floors: 1,
      face: 'blank',
      roof: { type: 'flat', parapet: 0.8, color: 'b59a72' }
    },
    {
      of: { ring: [[-62.4,-26.9],[-59,-20.6],[57.2,-21],[60,-9.6],[38.4,-0.8],[40.4,4.6],[69.9,-0.8],[64.6,-26.3]] },
      y: 0.04,
      h: 11.4,
      floors: 1,
      face: 'blank',
      roof: { type: 'flat', parapet: 0.9, color: 'b9a27c' }
    },
    {
      of: {
        ring: [[-62.6,-26.1],[-51.2,-8.6],[-31.5,-7.5],[-28.9,-3.6],[-24.5,4],[-24,3.6],[-27,-4],[-30,-10],[-50,-11],[-60,-26]]
      },
      y: 0.03,
      h: 8.2,
      floors: 1,
      face: 'blank',
      roof: { type: 'flat', color: 'b59a72' }
    },
    {
      of: { ring: [[-30,-18.6],[30,-18.8],[30,-9],[-14,-8.6]] },
      y: 9,
      h: 3.2,
      floors: 1,
      slot: 'wall2',
      face: { style: 'ribbon', h: 0.4, sillAt: 0.3 },
      base: false,
      roof: { type: 'flat', parapet: 0.3, color: 'd9d5ca' }
    },
    {
      of: { ring: [[-22.5,2],[-16.5,13],[-3,8.5],[-9,-2]] },
      y: 9,
      h: 2.4,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      base: false,
      roof: { type: 'flat', parapet: 0.3, color: '8fa3aa' }
    }
  ],
  parts: [
    { t: 'wall', path: [[-61.6,-26.6],[-67.6,-23.3],[-45.4,46.6]], thick: 0.9, y: 0.05, h: 3.7, color: 'b8976a' },
    { t: 'wall', path: [[-45,46.8],[-27.9,43.8],[-23.2,62.6]], thick: 1.4, y: 0.05, h: 7.2, color: 'b08f62' },
    { t: 'wall', path: [[-22.6,62.2],[12.2,40.6],[36,27.5]], thick: 0.9, y: 0.05, h: 3.7, color: 'b8976a' },
    {
      t: 'gate',
      at: [37.6,13.2],
      w: 15.4,
      h: 8.4,
      thick: 2.6,
      deg: -80,
      y: 2.6,
      arches: [{"w":3.6,"h":5}],
      color: 'b58f62'
    },
    { t: 'relief', mass: 2, edge: 4, x: 8, w: 4.2, y: 2.6, h: 5.6, d: 0.12, color: '7c6242' },
    { t: 'relief', mass: 2, edge: 4, x: 14.5, w: 4.2, y: 2.6, h: 5.6, d: 0.12, color: '7c6242' },
    { t: 'relief', mass: 2, edge: 4, x: 21, w: 4.2, y: 2.6, h: 5.6, d: 0.12, color: '7c6242' },
    { t: 'relief', mass: 3, edge: 5, x: 12, w: 5, y: 2.6, h: 5.4, d: 0.12, color: '7c6242' },
    { t: 'relief', mass: 3, edge: 5, x: 20, w: 5, y: 2.6, h: 5.4, d: 0.12, color: '7c6242' },
    { t: 'box', at: [30.6,2.6,24.6], size: [9,2.6,0.5], deg: -28, slot: 'wall2', color: 'e6e2d8' },
    { t: 'box', at: [29.4,2.6,6.4], size: [7,5.4,6], deg: -28, slot: 'wall2', color: 'd4cfc2' },
    {
      t: 'boxes',
      slot: 'wall2',
      color: 'e2ded4',
      at: [[-2,9.02,3,3,1.6,3,-28],[6,9.02,-1.5,3,1.6,3,-28],[14,9.02,-5.6,3,1.6,3,-28],[40,9.02,-14.5,6,2.6,4.5,0],[-42,9.02,-17.6,7,2.6,4.5,0]]
    },
    { t: 'box', at: [-33.7,2.6,33.5], size: [13,0.7,1.6], deg: 28, slot: 'base', color: '3d4043' },
    {
      t: 'boxes',
      slot: 'base',
      color: '2f3336',
      deg: 28,
      at: [[-33.4,3.3,33.5,2.2,2.2,2.2],[-34.6,5.9,32.9,2.2,2.2,2.2],[-33.4,8.5,33.5,2.2,2.2,2.2],[-32.2,11.1,34.1,2.2,2.2,2.2],[-31,13.7,34.7,2.2,2.2,2.2],[-29.8,16.3,35.3,2.2,2.2,2.2]]
    },
    { t: 'rods', color: '3d4043', lines: [[[-35.8,3,32.3],[-30.4,18.6,35],0.12],[[-32.6,3,33.9],[-35.2,8,32.6],0.12]] }
  ]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
