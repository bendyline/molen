// Stephen Schott Stadium: A college ballpark: a tan and red-brick entrance pavilion with a glazed upper room and sign, curved stands behind home plate under tall netting, and light masts.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'stephen_schott_stadium',
  title: 'Stephen Schott Stadium',
  anchor: [-121.9313506,37.34830557],
  heading: 14.61,
  description: 'A college ballpark: a tan and red-brick entrance pavilion with a glazed upper room and sign, curved stands behind home plate under tall netting, and light masts.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-3.25,-52.29],[-1.99,-59.73],[-3.54,-60.06],[-2.85,-64.9],[-21.19,-67.48],[-22.16,-61.83],[-25.73,-62.37],[-26.7,-55.74]]
    },
    {
      ring: [[-55.53,-65.64],[-48.76,-66.92],[-40.74,-66.31],[-24.25,-63.25],[-23.23,-71.61],[-48.15,-74.93],[-56.3,-73.29]]
    },
    {
      ring: [[-69.58,-19.79],[-71.94,-36.35],[-71.21,-43.9],[-69.96,-51.33],[-66.46,-58.62],[-62.23,-62.17],[-57.31,-64.93],[-61.04,-74.51],[-65.5,-72.85],[-69.17,-69.93],[-71.2,-72.1],[-76.27,-67.1],[-74.24,-64.93],[-76.85,-61.8],[-78.41,-56.49],[-79.32,-37.36],[-76.82,-18.39]]
    },
    {
      ring: [[-55.12,21.57],[-58.06,-1.94],[-60.59,-1.28],[-63.07,-19.27],[-66.17,-18.96],[-65.41,-16.95],[-72.99,-15.95],[-68.48,22.12]]
    },
    { ring: [[50.41,27.43],[59.62,27.97],[63.99,-30.57],[54.2,-31.45]] }
  ],
  parts: []
};

const design = {
  front: 3,
  ground: false,
  tone: { wall: 'c9a98a', trim: 'b9b7b0', roof: '8d8a84', base: 'a5968a', glass: '3a5566', door: '333a40', wall2: '9a5242' },
  mat: { wall: 'stone_ashlar', roof: 'membrane', wall2: 'brick' },
  masses: [
    {
      of: 'plan',
      h: 5,
      floors: 1,
      face: { style: 'modern', bay: 3.6, w: 1.3, h: 0.55 },
      faces: { "3": 'blank' },
      base: { h: 0.7, out: 0.08 },
      cornice: 'modern',
      corniceColor: 'b9b7b0',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { rect: [-12,-63.4,8,7,-9] },
      y: 0.02,
      h: 8.2,
      floors: [5,3.2],
      face: { style: 'curtain', bay: 1.6, rows: { "0": 'blank' } },
      cornice: 'modern',
      corniceScale: 1.6,
      corniceColor: 'b9b7b0',
      roof: { type: 'flat', parapet: 0.3 }
    },
    { of: 'plan:1', h: 3.4, floors: 1, face: 'modern', roof: { type: 'flat', parapet: 0.4 } },
    { of: 'plan:2', h: 3.4, floors: 1, face: 'modern', roof: { type: 'flat', parapet: 0.9 } },
    { of: 'plan:3', h: 3, floors: 1, face: 'modern', roof: { type: 'flat', parapet: 0.5 } },
    { of: 'plan:4', h: 3, floors: 1, face: 'blank', color: '2f4a3c', roof: { type: 'flat' } },
    { of: { rect: [40,44,12,1.4,-45] }, y: 3, h: 5, floors: 1, face: 'blank', color: '6a2a28', roof: { type: 'flat' } }
  ],
  parts: [
    {
      t: 'relief',
      mass: 0,
      edge: 3,
      x: -0.6999999999999993,
      w: 1.1,
      y: 0,
      h: 5.4,
      d: 0.35,
      color: '9a5242',
      slot: 'wall2'
    },
    {
      t: 'relief',
      mass: 0,
      edge: 3,
      x: 2.9000000000000004,
      w: 1.1,
      y: 0,
      h: 5.4,
      d: 0.35,
      color: '9a5242',
      slot: 'wall2'
    },
    {
      t: 'relief',
      mass: 0,
      edge: 3,
      x: 6.500000000000001,
      w: 1.1,
      y: 0,
      h: 5.4,
      d: 0.35,
      color: '9a5242',
      slot: 'wall2'
    },
    {
      t: 'relief',
      mass: 0,
      edge: 3,
      x: 12.100000000000001,
      w: 1.1,
      y: 0,
      h: 5.4,
      d: 0.35,
      color: '9a5242',
      slot: 'wall2'
    },
    {
      t: 'relief',
      mass: 0,
      edge: 3,
      x: 15.700000000000001,
      w: 1.1,
      y: 0,
      h: 5.4,
      d: 0.35,
      color: '9a5242',
      slot: 'wall2'
    },
    { t: 'relief', mass: 0, edge: 3, x: 19.3, w: 1.1, y: 0, h: 5.4, d: 0.35, color: '9a5242', slot: 'wall2' },
    { t: 'door', mass: 1, edge: 3, w: 3.4, h: 3.3 },
    { t: 'relief', mass: 1, edge: 3, w: 6.4, y: 3.7, h: 1, d: 0.45, color: 'e8e4d8', slot: 'trim' },
    { t: 'relief', mass: 1, edge: 3, w: 5.2, y: 3.98, h: 0.42, d: 0.55, color: '8a1f2a', slot: 'trim' },
    { t: 'canopy', mass: 1, edge: 3, w: 8, depth: 1.8, y: 3.4, color: 'b9b7b0' },
    { t: 'wall', thick: 0.4, h: 2.4, color: '2f4a3c', path: [[52,30],[42,42],[26,52],[6,58],[-18,56],[-42,46],[-56,26]] },
    {
      t: 'rods',
      color: '50555a',
      lines: [
        [[38,0,42],[38,3,42],0.25],
        [[42,0,46],[42,3,46],0.25],
        [[-55,0,-18],[-55,13,-18],0.14],
        [[-55,0,-42],[-55,13,-42],0.14],
        [[-50,0,-57],[-50,13,-57],0.14],
        [[-40,0,-64],[-40,13,-64],0.14],
        [[-26,0,-62],[-26,13,-62],0.14],
        [[-4,0,-58],[-4,13,-58],0.14],
        [[-55,13,-18],[-55,13,-42],0.03],
        [[-55,9.5,-18],[-55,9.5,-42],0.03],
        [[-55,6,-18],[-55,6,-42],0.03],
        [[-55,13,-42],[-50,13,-57],0.03],
        [[-55,9.5,-42],[-50,9.5,-57],0.03],
        [[-55,6,-42],[-50,6,-57],0.03],
        [[-50,13,-57],[-40,13,-64],0.03],
        [[-50,9.5,-57],[-40,9.5,-64],0.03],
        [[-50,6,-57],[-40,6,-64],0.03],
        [[-40,13,-64],[-26,13,-62],0.03],
        [[-40,9.5,-64],[-26,9.5,-62],0.03],
        [[-40,6,-64],[-26,6,-62],0.03],
        [[-26,13,-62],[-4,13,-58],0.03],
        [[-26,9.5,-62],[-4,9.5,-58],0.03],
        [[-26,6,-62],[-4,6,-58],0.03]
      ]
    },
    { t: 'rods', color: '8d949a', lines: [[[-70,0,-60],[-70,22,-60],0.22]] },
    { t: 'boxes', slot: 'trim', color: 'c9ced2', at: [[-70,22,-60,3.2,1.2,0.6]] },
    { t: 'rods', color: '8d949a', lines: [[[-74,0,26],[-74,22,26],0.22]] },
    { t: 'boxes', slot: 'trim', color: 'c9ced2', at: [[-74,22,26,3.2,1.2,0.6]] },
    { t: 'rods', color: '8d949a', lines: [[[46,0,-48],[46,22,-48],0.22]] },
    { t: 'boxes', slot: 'trim', color: 'c9ced2', at: [[46,22,-48,3.2,1.2,0.6]] },
    { t: 'rods', color: '8d949a', lines: [[[58,0,40],[58,22,40],0.22]] },
    { t: 'boxes', slot: 'trim', color: 'c9ced2', at: [[58,22,40,3.2,1.2,0.6]] },
    { t: 'rods', color: '8d949a', lines: [[[4,0,66],[4,22,66],0.22]] },
    { t: 'boxes', slot: 'trim', color: 'c9ced2', at: [[4,22,66,3.2,1.2,0.6]] }
  ],
  bury: 0.93
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
