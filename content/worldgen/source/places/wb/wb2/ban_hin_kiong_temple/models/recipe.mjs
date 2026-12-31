// Ban Hin Kiong Temple: Red and gold Chinese temple in Manado: a hall with two tiers of dark red up-swept roofs and dragons on the ridges behind a free-standing gateway with yellow posts and its own curved roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'ban_hin_kiong_temple',
  title: 'Ban Hin Kiong Temple',
  anchor: [124.8448436,1.4938844],
  heading: 0,
  description: 'Red and gold Chinese temple in Manado: a hall with two tiers of dark red up-swept roofs and dragons on the ridges behind a free-standing gateway with yellow posts and its own curved roof.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -15.3,
    z: -11.2,
    step: 6,
    nx: 7,
    h: [-1.1,-1.1,-1.1,-1.1,-1.1,-1.1,-1.1,-0.8,-0.7,-0.6,-0.6,-0.6,-0.7,-0.8,-0.4,-0.2,0,0.1,-0.1,-0.3,-0.5,0,0.3,0.6,0.7,0.4,0.2,-0.1,0.3,0.6,0.9,1,0.8,0.5,0.2]
  }
};

const design = {
  front: 1,
  tone: { wall: 'a83228', trim: 'd8a838', roof: '7d2e28', base: '9a8f82', glass: '241512', door: '3a1a14', wall2: 'e0c48a' },
  mat: { wall: 'plaster_lime', roof: 'tile_glazed' },
  masses: [
    {
      of: { rect: [-5.2,-0.3,11,11.4,0] },
      h: 5,
      face: 'blank',
      faces: { "1": { style: 'shoji', bay: 2.2, w: 1.5 } },
      base: { h: 0.7, out: 0.25 },
      cornice: 'none',
      roof: { type: 'hip', pitch: 18, over: 0.5 }
    },
    {
      of: { rect: [-6,-0.3,8,8,0] },
      y: 5.4,
      h: 2.3,
      face: { style: 'shoji', bay: 1.5, w: 0.9, h: 0.6 },
      base: false,
      cornice: 'none',
      roof: { type: 'flared', rise: 2.7, over: 1.3 }
    },
    {
      of: { rect: [1.4,-0.3,3.2,12.2,0] },
      y: 4.6,
      h: 0.4,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flared', rise: 1.8, over: 0.8 }
    }
  ],
  parts: [
    { t: 'colonnade', mass: 0, edges: [1], depth: 3, h: 4.6, bay: 2.5, r: 0.22, roof: 0 },
    { t: 'door', mass: 0, edge: 1, w: 2.4, h: 3.2 },
    { t: 'ridge', at: [1.4,-0.3], deg: 90, w: 12, y: 6.7, h: 0.45, tail: 1.6, color: 'd8a838' },
    { t: 'ridge', at: [-6,-0.3], w: 5.4, y: 10.3, h: 0.45, tail: 1.5, color: 'd8a838' },
    {
      t: 'sculpt',
      at: [1.4,-3.2],
      y: 7.1,
      h: 1.7,
      tall: 1.7,
      near: 1,
      shapes: [
        {
          limb: [[0,0.1,-1.4,0.08],[0,0.55,-0.8,0.17],[0,0.2,-0.1,0.2],[0,0.6,0.5,0.22],[0,1.05,0.9,0.17],[0,0.95,1.35,0.1]],
          color: '3f8f6a'
        },
        { limb: [[0,1.1,0.8,0.09],[0,1.6,0.55,0.03]], color: 'd9b23c' }
      ]
    },
    {
      t: 'sculpt',
      at: [1.4,2.6],
      y: 7.1,
      h: 1.7,
      tall: 1.7,
      near: 1,
      shapes: [
        {
          limb: [[0,0.1,1.4,0.08],[0,0.55,0.8,0.17],[0,0.2,0.1,0.2],[0,0.6,-0.5,0.22],[0,1.05,-0.9,0.17],[0,0.95,-1.35,0.1]],
          color: '3f8f6a'
        },
        { limb: [[0,1.1,-0.8,0.09],[0,1.6,-0.55,0.03]], color: 'd9b23c' }
      ]
    },
    { t: 'turned', at: [1.4,-0.3], layers: [[7.1,0.25],[7.6,0.55],[8,0.15]], n: 8, color: 'd8a838' },
    { t: 'box', at: [10,0,-3.9], size: [0.55,5,0.55], color: 'd9a12c' },
    { t: 'box', at: [10,0,-3.9], size: [0.75,1.2,0.75], color: 'a83228' },
    { t: 'box', at: [10,0,3.3], size: [0.55,5,0.55], color: 'd9a12c' },
    { t: 'box', at: [10,0,3.3], size: [0.75,1.2,0.75], color: 'a83228' },
    { t: 'box', at: [10,4.4,-0.3], size: [0.5,0.9,8.2], color: '8e2a22' },
    {
      t: 'sheet',
      faces: [
        [[12,5.3,-5.4],[10,6.5,-4.8],[10,6.5,4.2],[12,5.3,4.8]],
        [[8,5.3,4.8],[10,6.5,4.2],[10,6.5,-4.8],[8,5.3,-5.4]]
      ],
      slot: 'roof'
    },
    { t: 'ridge', at: [10,-0.3], deg: 90, w: 9.2, y: 6.5, h: 0.35, tail: 1.4, color: 'd8a838' },
    { t: 'turned', at: [5.4,-4.6], layers: [[0,0.8],[0.8,0.8],[0.8,0.65],[2.6,0.65]], n: 6, color: 'a83228' },
    { t: 'turned', at: [5.4,-4.6], layers: [[2.6,1.05],[3.4,0.3],[3.9,0.05]], n: 6, color: 'd8a838' },
    { t: 'turned', at: [5.4,4], layers: [[0,0.8],[0.8,0.8],[0.8,0.65],[2.6,0.65]], n: 6, color: 'a83228' },
    { t: 'turned', at: [5.4,4], layers: [[2.6,1.05],[3.4,0.3],[3.9,0.05]], n: 6, color: 'd8a838' },
    { t: 'turned', near: 1, at: [2.4,-2.6], layers: [[3.3,0.1],[3.5,0.35],[3.9,0.35],[4.1,0.1]], n: 8, color: 'c8281e' },
    { t: 'turned', near: 1, at: [2.4,2], layers: [[3.3,0.1],[3.5,0.35],[3.9,0.35],[4.1,0.1]], n: 8, color: 'c8281e' }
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
