// Cherry Mansion: A white-painted brick house on the river bluff with a two-tier columned gallery, a front porch with balcony, a railed roof deck and tall chimneys.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'cherry_mansion',
  title: 'Cherry Mansion',
  anchor: [-88.25687458,35.22560754],
  heading: 5.711,
  description: 'A white-painted brick house on the river bluff with a two-tier columned gallery, a front porch with balcony, a railed roof deck and tall chimneys.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-7.84,5.59],[-8.01,8.79],[2.54,8.96],[2.48,5.78],[11.34,6.12],[11.58,-3.7],[1.26,-3.89],[1.33,-8.07],[-7.01,-8.22],[-7.14,-4.53],[-11.31,-4.61],[-11.52,5.46]]
    }
  ],
  parts: [],
  ground: {
    x: -19.2,
    z: -12.8,
    step: 6,
    nx: 7,
    h: [-5.5,-4.3,-3,-1.6,-0.1,1.1,1.9,-5.2,-3.8,-2.4,-0.9,0.6,1.8,2.5,-5,-3.5,-2,-0.4,1.2,2.6,3.2,-4.9,-3.3,-1.6,0,1.6,2.9,3.6,-5,-3.5,-2,-0.5,1.1,2.6,3.4,-5.1,-3.7,-2.4,-0.9,0.7,2.2,3.1,-5.1,-4,-2.8,-1.5,0,1.5,2.4]
  }
};

const design = {
  front: 1,
  tone: { wall: 'eeebe2', trim: 'f4f2ea', roof: '565450', base: '8d8578', glass: '333d45', door: '3a3028', wall2: '8d8578' },
  mat: { wall: 'brick', roof: 'shingle_asphalt', wall2: 'stone_ashlar' },
  masses: [
    {
      of: 'plan',
      h: 7.2,
      floors: 2,
      face: { style: 'georgian', bay: 3, w: 1.05, h: 0.6, surround: 'none', shutters: { color: '24272b', kind: 'louvre' } },
      base: { h: 0.8, out: 0.08 },
      cornice: 'classical',
      roof: { type: 'hip', pitch: 33, over: 0.45, top: 10.2 }
    },
    {
      of: { rect: [-12.7,6.9,4.4,3.6,0] },
      h: 2.6,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.3 }
    },
    { of: { rect: [-12.7,0.4,2.6,9.4,0] }, h: 0.8, floors: 1, slot: 'wall2', face: 'blank', roof: { type: 'flat' } },
    {
      of: { rect: [-12.7,0.4,3,10,0] },
      y: 7.2,
      h: 0.45,
      floors: 1,
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-0.5,0.7,12,3.4,0] },
      y: 10.1,
      h: 0.3,
      floors: 1,
      face: 'blank',
      slot: 'trim',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    {
      t: 'boxes',
      slot: 'trim',
      at: [[-13.9,0.8,-3.9,0.42,6.4,0.42],[-13.9,0.8,-1.0299999999999998,0.42,6.4,0.42],[-13.9,0.8,1.8400000000000003,0.42,6.4,0.42],[-13.9,0.8,4.709999999999999,0.42,6.4,0.42]]
    },
    { t: 'boxes', slot: 'trim', at: [[-12.6,3.9,0.4,2.8,0.22,9.6]] },
    {
      t: 'rods',
      near: 1,
      color: 'f4f2ea',
      lines: [
        [[-14,4.95,-4.4],[-14,4.95,5.2],0.06],
        [[-14,4.2,-4.4],[-14,4.2,5.2],0.06],
        [[-14,8.55,-4.4],[-14,8.55,5.2],0.06],
        [[-14,7.75,-4.4],[-14,7.75,5.2],0.06],
        [[-14,4.1,-4.4],[-14,4.949999999999999,-4.4],0.04],
        [[-14,7.7,-4.4],[-14,8.55,-4.4],0.04],
        [[-14,4.1,-3.6000000000000005],[-14,4.949999999999999,-3.6000000000000005],0.04],
        [[-14,7.7,-3.6000000000000005],[-14,8.55,-3.6000000000000005],0.04],
        [[-14,4.1,-2.8000000000000003],[-14,4.949999999999999,-2.8000000000000003],0.04],
        [[-14,7.7,-2.8000000000000003],[-14,8.55,-2.8000000000000003],0.04],
        [[-14,4.1,-2],[-14,4.949999999999999,-2],0.04],
        [[-14,7.7,-2],[-14,8.55,-2],0.04],
        [[-14,4.1,-1.2000000000000002],[-14,4.949999999999999,-1.2000000000000002],0.04],
        [[-14,7.7,-1.2000000000000002],[-14,8.55,-1.2000000000000002],0.04],
        [[-14,4.1,-0.40000000000000036],[-14,4.949999999999999,-0.40000000000000036],0.04],
        [[-14,7.7,-0.40000000000000036],[-14,8.55,-0.40000000000000036],0.04],
        [[-14,4.1,0.40000000000000036],[-14,4.949999999999999,0.40000000000000036],0.04],
        [[-14,7.7,0.40000000000000036],[-14,8.55,0.40000000000000036],0.04],
        [[-14,4.1,1.2000000000000002],[-14,4.949999999999999,1.2000000000000002],0.04],
        [[-14,7.7,1.2000000000000002],[-14,8.55,1.2000000000000002],0.04],
        [[-14,4.1,2],[-14,4.949999999999999,2],0.04],
        [[-14,7.7,2],[-14,8.55,2],0.04],
        [[-14,4.1,2.8],[-14,4.949999999999999,2.8],0.04],
        [[-14,7.7,2.8],[-14,8.55,2.8],0.04],
        [[-14,4.1,3.5999999999999996],[-14,4.949999999999999,3.5999999999999996],0.04],
        [[-14,7.7,3.5999999999999996],[-14,8.55,3.5999999999999996],0.04],
        [[-14,4.1,4.4],[-14,4.949999999999999,4.4],0.04],
        [[-14,7.7,4.4],[-14,8.55,4.4],0.04],
        [[-14,4.1,5.200000000000001],[-14,4.949999999999999,5.200000000000001],0.04],
        [[-14,7.7,5.200000000000001],[-14,8.55,5.200000000000001],0.04]
      ]
    },
    {
      t: 'colonnade',
      mass: 0,
      edges: [1],
      depth: 2.4,
      h: 3.1,
      bay: 2.65,
      r: 0.16,
      order: 'square',
      rise: 0.15,
      y: 0.8,
      roofColor: '8d8a84'
    },
    { t: 'balustrade', mass: 0, edges: [1], kind: 'iron', y: 4.15, h: 0.95, d: 2.3, color: 'f4f2ea' },
    { t: 'door', mass: 0, edge: 1, y: 0.8, w: 1.4, h: 2.5, head: 'round' },
    { t: 'door', mass: 0, edge: 10, y: 0.8, w: 1.4, h: 2.5, head: 'round' },
    { t: 'steps', mass: 0, edge: 1, n: 5, w: 2.6, h: 0.74, out: 3.8 },
    { t: 'dormers', mass: 0, edge: 1, n: 1, w: 1.9, h: 1.5, roof: 'round' },
    { t: 'balustrade', mass: 4, edges: 'all', kind: 'iron', y: 0.3, h: 0.95, color: 'f4f2ea' },
    { t: 'chimneys', at: [[-3,-6.6,13,1.6,0.9],[10.6,1.2,13,0.9,1.6],[-8.6,1,12.6,0.9,1.4]] }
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
