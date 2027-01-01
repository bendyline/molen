// Ishiyama-dera: Ishiyama-dera above Lake Biwa: the main hall, two dark timber halls joined under broad hipped bark roofs, the front one on a stage of tall posts over the slope with a railed veranda; and on the ledge above it the two-storeyed pagoda of 1194, a square lower storey, a white plaster dome and a round upper storey under a wide square roof with a bronze spire.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'ishiyama_dera',
  title: 'Ishiyama-dera',
  anchor: [135.9056031,34.9604464],
  heading: 77,
  description: 'Ishiyama-dera above Lake Biwa: the main hall, two dark timber halls joined under broad hipped bark roofs, the front one on a stage of tall posts over the slope with a railed veranda; and on the ledge above it the two-storeyed pagoda of 1194, a square lower storey, a white plaster dome and a round upper storey under a wide square roof with a bronze spire.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -60.1,
    z: -51.2,
    step: 6,
    nx: 15,
    h: [4.8,4.1,3.5,2.7,1.8,0.9,-0.4,-1.7,-2.9,-4.2,-5.5,-6.6,-7.5,-8.4,-9.3,5.8,5.2,4.5,3.5,2.4,1.4,0.1,-1.1,-2.4,-3.7,-5,-6,-6.9,-7.8,-8.7,6.9,6.2,5.5,4.3,3.1,1.9,0.8,-0.4,-1.7,-3.1,-4.5,-5.4,-6.4,-7.3,-8.2,7.8,7.1,6.3,5,3.6,2.5,1.5,0.5,-0.9,-2.2,-3.6,-4.7,-5.7,-6.7,-7.6,8.6,7.8,6.9,5.9,4.7,3.6,2.4,1.3,0,-1.4,-2.7,-4,-5.2,-6.1,-7,9.4,8.4,7.7,7,6.1,4.7,3.5,2.2,0.8,-0.5,-1.9,-3.3,-4.6,-5.6,-6.5,10.2,9.3,8.7,8.1,7.3,5.9,4.5,3.1,1.7,0.3,-1.2,-2.8,-4.1,-5,-5.9,11.1,10.4,9.7,9.1,8.1,6.7,5.3,3.9,2.5,1.1,-0.6,-2.2,-3.5,-4.4,-5.3,11.9,11.4,10.8,10.1,8.9,7.6,6.2,4.6,3,1.5,-0.2,-1.8,-3,-3.9,-4.7,12.6,12,11.4,10.9,9.6,8.4,7,5.2,3.5,1.9,0.2,-1.4,-2.6,-3.6,-4.4,13.3,12.7,12.1,11.4,10.1,8.9,7.4,5.6,3.9,2.2,0.6,-1,-2.2,-3.4,-4.2,13.9,13.2,12.7,11.8,10.6,9.3,7.7,6,4.3,2.5,0.7,-0.8,-2,-3.2,-3.9,14.4,13.7,13,12,10.8,9.6,8,6.4,4.6,2.7,0.8,-0.6,-1.9,-3.1,-3.7,14.9,14.1,13.3,12.1,10.9,9.6,8,6.4,4.6,2.7,0.8,-0.5,-1.7,-2.9,-3.6]
  }
};

const design = {
  front: 2,
  eastern: 'jp',
  bury: 5,
  stack: false,
  tone: { wall: '6a5240', wall2: 'd6cfbd', trim: '48382c', roof: '5e4c3e', base: '8e8a80', glass: '2a241e', door: '3a2c22' },
  mat: { wall: 'wood_vertical', wall2: 'plaster_lime', roof: 'shingle_cedar', base: 'stone_granite' },
  masses: [
    {
      of: { rect: [-10.4,0.5,12.6,24.4,0] },
      y: 1.6,
      h: 5.4,
      floors: 1,
      face: { style: 'shoji', bay: 3.4, w: 2.5, h: 0.64, sillAt: 0.08, frame: '48382c' },
      base: { h: 0.4, out: 0.2 },
      cornice: 'none',
      roof: { type: 'flared', pitch: 33, over: 2.2 }
    },
    {
      of: { rect: [7.6,0.35,13.4,31.2,0] },
      y: 1.62,
      h: 4.7,
      floors: 1,
      face: { style: 'shoji', bay: 3.4, w: 2.5, h: 0.64, sillAt: 0.08, frame: '48382c' },
      base: false,
      cornice: 'none',
      roof: { type: 'flared', pitch: 31, over: 2.4 }
    },
    {
      of: { rect: [-1.8,0.4,7.4,13,0] },
      y: 1.61,
      h: 5,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 31, dir: 0, over: 0.4 }
    },
    {
      of: { rect: [8.4,0.35,18.4,35.4,0] },
      y: 1.18,
      h: 0.42,
      floors: 1,
      slot: 'trim',
      color: '7a6048',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', color: '7a6048' }
    },
    {
      of: { rect: [-10.4,0.5,13.4,25.2,0] },
      h: 1.6,
      floors: 1,
      slot: 'base',
      face: 'blank',
      base: false,
      roof: { type: 'flat', color: '8e8a80' }
    },
    {
      of: { rect: [-50.7,-41.7,9.4,9.4,0] },
      y: 11.6,
      h: 3.9,
      floors: 1,
      slot: 'base',
      face: 'blank',
      base: false,
      roof: { type: 'flat', color: '7a6048' }
    },
    {
      of: { rect: [-50.7,-41.7,5.9,5.9,0] },
      y: 15.5,
      h: 3.7,
      floors: 1,
      face: { style: 'shoji', bay: 1.9, w: 1.35, h: 0.72, sillAt: 0.04, frame: '48382c', glass: '5b4636' },
      base: false,
      cornice: 'none',
      roof: { type: 'flared', pitch: 27, over: 2.5, lift: 0.55 }
    },
    {
      of: { rect: [-50.7,-41.7,4.3,4.3,0] },
      y: 24.1,
      h: 0.5,
      floors: 1,
      slot: 'trim',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flared', pitch: 32, over: 2.9, lift: 0.8 }
    }
  ],
  parts: [
    { t: 'turned', near: 1, at: [0.2,-16.6], n: 8, slot: 'trim', color: '48382c', layers: [[-7.4,0.2],[1.2,0.2]] },
    { t: 'turned', near: 1, at: [0.2,-12.4], n: 8, slot: 'trim', color: '48382c', layers: [[-7.4,0.2],[1.2,0.2]] },
    { t: 'turned', near: 1, at: [0.2,-8.2], n: 8, slot: 'trim', color: '48382c', layers: [[-7.4,0.2],[1.2,0.2]] },
    { t: 'turned', near: 1, at: [0.2,-4], n: 8, slot: 'trim', color: '48382c', layers: [[-7.4,0.2],[1.2,0.2]] },
    { t: 'turned', near: 1, at: [0.2,0.35], n: 8, slot: 'trim', color: '48382c', layers: [[-7.4,0.2],[1.2,0.2]] },
    { t: 'turned', near: 1, at: [0.2,4.7], n: 8, slot: 'trim', color: '48382c', layers: [[-7.4,0.2],[1.2,0.2]] },
    { t: 'turned', near: 1, at: [0.2,8.9], n: 8, slot: 'trim', color: '48382c', layers: [[-7.4,0.2],[1.2,0.2]] },
    { t: 'turned', near: 1, at: [0.2,13.1], n: 8, slot: 'trim', color: '48382c', layers: [[-7.4,0.2],[1.2,0.2]] },
    { t: 'turned', near: 1, at: [0.2,17.3], n: 8, slot: 'trim', color: '48382c', layers: [[-7.4,0.2],[1.2,0.2]] },
    { t: 'turned', near: 1, at: [5.6,-16.6], n: 8, slot: 'trim', color: '48382c', layers: [[-7.4,0.2],[1.2,0.2]] },
    { t: 'turned', near: 1, at: [5.6,-12.4], n: 8, slot: 'trim', color: '48382c', layers: [[-7.4,0.2],[1.2,0.2]] },
    { t: 'turned', near: 1, at: [5.6,-8.2], n: 8, slot: 'trim', color: '48382c', layers: [[-7.4,0.2],[1.2,0.2]] },
    { t: 'turned', near: 1, at: [5.6,-4], n: 8, slot: 'trim', color: '48382c', layers: [[-7.4,0.2],[1.2,0.2]] },
    { t: 'turned', near: 1, at: [5.6,0.35], n: 8, slot: 'trim', color: '48382c', layers: [[-7.4,0.2],[1.2,0.2]] },
    { t: 'turned', near: 1, at: [5.6,4.7], n: 8, slot: 'trim', color: '48382c', layers: [[-7.4,0.2],[1.2,0.2]] },
    { t: 'turned', near: 1, at: [5.6,8.9], n: 8, slot: 'trim', color: '48382c', layers: [[-7.4,0.2],[1.2,0.2]] },
    { t: 'turned', near: 1, at: [5.6,13.1], n: 8, slot: 'trim', color: '48382c', layers: [[-7.4,0.2],[1.2,0.2]] },
    { t: 'turned', near: 1, at: [5.6,17.3], n: 8, slot: 'trim', color: '48382c', layers: [[-7.4,0.2],[1.2,0.2]] },
    { t: 'turned', near: 1, at: [11.2,-16.6], n: 8, slot: 'trim', color: '48382c', layers: [[-7.4,0.2],[1.2,0.2]] },
    { t: 'turned', near: 1, at: [11.2,-12.4], n: 8, slot: 'trim', color: '48382c', layers: [[-7.4,0.2],[1.2,0.2]] },
    { t: 'turned', near: 1, at: [11.2,-8.2], n: 8, slot: 'trim', color: '48382c', layers: [[-7.4,0.2],[1.2,0.2]] },
    { t: 'turned', near: 1, at: [11.2,-4], n: 8, slot: 'trim', color: '48382c', layers: [[-7.4,0.2],[1.2,0.2]] },
    { t: 'turned', near: 1, at: [11.2,0.35], n: 8, slot: 'trim', color: '48382c', layers: [[-7.4,0.2],[1.2,0.2]] },
    { t: 'turned', near: 1, at: [11.2,4.7], n: 8, slot: 'trim', color: '48382c', layers: [[-7.4,0.2],[1.2,0.2]] },
    { t: 'turned', near: 1, at: [11.2,8.9], n: 8, slot: 'trim', color: '48382c', layers: [[-7.4,0.2],[1.2,0.2]] },
    { t: 'turned', near: 1, at: [11.2,13.1], n: 8, slot: 'trim', color: '48382c', layers: [[-7.4,0.2],[1.2,0.2]] },
    { t: 'turned', near: 1, at: [11.2,17.3], n: 8, slot: 'trim', color: '48382c', layers: [[-7.4,0.2],[1.2,0.2]] },
    { t: 'turned', near: 1, at: [17,-16.6], n: 8, slot: 'trim', color: '48382c', layers: [[-7.4,0.2],[1.2,0.2]] },
    { t: 'turned', near: 1, at: [17,-12.4], n: 8, slot: 'trim', color: '48382c', layers: [[-7.4,0.2],[1.2,0.2]] },
    { t: 'turned', near: 1, at: [17,-8.2], n: 8, slot: 'trim', color: '48382c', layers: [[-7.4,0.2],[1.2,0.2]] },
    { t: 'turned', near: 1, at: [17,-4], n: 8, slot: 'trim', color: '48382c', layers: [[-7.4,0.2],[1.2,0.2]] },
    { t: 'turned', near: 1, at: [17,0.35], n: 8, slot: 'trim', color: '48382c', layers: [[-7.4,0.2],[1.2,0.2]] },
    { t: 'turned', near: 1, at: [17,4.7], n: 8, slot: 'trim', color: '48382c', layers: [[-7.4,0.2],[1.2,0.2]] },
    { t: 'turned', near: 1, at: [17,8.9], n: 8, slot: 'trim', color: '48382c', layers: [[-7.4,0.2],[1.2,0.2]] },
    { t: 'turned', near: 1, at: [17,13.1], n: 8, slot: 'trim', color: '48382c', layers: [[-7.4,0.2],[1.2,0.2]] },
    { t: 'turned', near: 1, at: [17,17.3], n: 8, slot: 'trim', color: '48382c', layers: [[-7.4,0.2],[1.2,0.2]] },
    { t: 'box', at: [12.4,-7.4,0.35], size: [9,8.6,33], slot: 'trim', color: '3a2f27', far: 0 },
    { t: 'box', at: [17,-0.7,0.35], size: [0.16,0.24,34], slot: 'trim', color: '48382c', near: 1 },
    { t: 'box', at: [11.2,-0.7,0.35], size: [0.16,0.24,34], slot: 'trim', color: '48382c', near: 2 },
    { t: 'box', at: [17,-2.7,0.35], size: [0.16,0.24,34], slot: 'trim', color: '48382c', near: 1 },
    { t: 'box', at: [11.2,-2.7,0.35], size: [0.16,0.24,34], slot: 'trim', color: '48382c', near: 2 },
    { t: 'box', at: [11.2,-1.7,-16.6], size: [11.8,0.22,0.16], slot: 'trim', color: '48382c', near: 2 },
    { t: 'box', at: [11.2,-3.7,-16.6], size: [11.8,0.22,0.16], slot: 'trim', color: '48382c', near: 2 },
    { t: 'box', at: [11.2,-1.7,-12.4], size: [11.8,0.22,0.16], slot: 'trim', color: '48382c', near: 2 },
    { t: 'box', at: [11.2,-3.7,-12.4], size: [11.8,0.22,0.16], slot: 'trim', color: '48382c', near: 2 },
    { t: 'box', at: [11.2,-1.7,-8.2], size: [11.8,0.22,0.16], slot: 'trim', color: '48382c', near: 2 },
    { t: 'box', at: [11.2,-3.7,-8.2], size: [11.8,0.22,0.16], slot: 'trim', color: '48382c', near: 2 },
    { t: 'box', at: [11.2,-1.7,-4], size: [11.8,0.22,0.16], slot: 'trim', color: '48382c', near: 2 },
    { t: 'box', at: [11.2,-3.7,-4], size: [11.8,0.22,0.16], slot: 'trim', color: '48382c', near: 2 },
    { t: 'box', at: [11.2,-1.7,0.35], size: [11.8,0.22,0.16], slot: 'trim', color: '48382c', near: 2 },
    { t: 'box', at: [11.2,-3.7,0.35], size: [11.8,0.22,0.16], slot: 'trim', color: '48382c', near: 2 },
    { t: 'box', at: [11.2,-1.7,4.7], size: [11.8,0.22,0.16], slot: 'trim', color: '48382c', near: 2 },
    { t: 'box', at: [11.2,-3.7,4.7], size: [11.8,0.22,0.16], slot: 'trim', color: '48382c', near: 2 },
    { t: 'box', at: [11.2,-1.7,8.9], size: [11.8,0.22,0.16], slot: 'trim', color: '48382c', near: 2 },
    { t: 'box', at: [11.2,-3.7,8.9], size: [11.8,0.22,0.16], slot: 'trim', color: '48382c', near: 2 },
    { t: 'box', at: [11.2,-1.7,13.1], size: [11.8,0.22,0.16], slot: 'trim', color: '48382c', near: 2 },
    { t: 'box', at: [11.2,-3.7,13.1], size: [11.8,0.22,0.16], slot: 'trim', color: '48382c', near: 2 },
    { t: 'box', at: [11.2,-1.7,17.3], size: [11.8,0.22,0.16], slot: 'trim', color: '48382c', near: 2 },
    { t: 'box', at: [11.2,-3.7,17.3], size: [11.8,0.22,0.16], slot: 'trim', color: '48382c', near: 2 },
    { t: 'balustrade', mass: 3, edges: [0,1,2], y: 0.42, h: 1, kind: 'wood', color: '6b4a36' },
    { t: 'steps', at: [-10.4,-12.4], deg: 180, w: 4, h: 1.6, n: 7, out: 0.6, color: '8e8a80' },
    { t: 'balustrade', mass: 5, edges: 'all', y: 3.9, h: 0.75, kind: 'wood', color: '6b4a36', near: 1 },
    {
      t: 'boxes',
      slot: 'base',
      color: '8e8a80',
      near: 1,
      at: [[-50.7,14,-36.75,2.2,1.25,0.4],[-50.7,14,-36.39,2.2,0.95,0.4],[-50.7,14,-36.03,2.2,0.65,0.4]]
    },
    {
      t: 'turned',
      at: [-50.7,-41.7],
      n: 20,
      slot: 'wall2',
      color: 'e9e5da',
      layers: [[20.8,2.75],[21.3,2.7],[21.75,2.35],[22,1.8]]
    },
    {
      t: 'turned',
      at: [-50.7,-41.7],
      n: 16,
      slot: 'trim',
      color: '6a4c38',
      layers: [[22,2.2],[22.15,2.2],[22.2,1.75],[23.7,1.75],[23.799999999999997,2.3],[24.2,2.7]]
    },
    {
      t: 'turned',
      at: [-50.7,-41.7],
      n: 8,
      slot: 'metal',
      color: '5f5a4c',
      layers: [[25.9,0.5],[26.9,0.5],[26.95,0.22],[27.2,0.4],[27.299999999999997,0.09],[32.8,0.05]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-50.7,-41.7],
      n: 10,
      slot: 'metal',
      color: '6b6656',
      layers: [[27.7,0.08],[27.72,0.42],[27.82,0.42],[27.84,0.08]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-50.7,-41.7],
      n: 10,
      slot: 'metal',
      color: '6b6656',
      layers: [[28.14,0.08],[28.16,0.4],[28.26,0.4],[28.28,0.08]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-50.7,-41.7],
      n: 10,
      slot: 'metal',
      color: '6b6656',
      layers: [[28.58,0.08],[28.6,0.38],[28.7,0.38],[28.72,0.08]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-50.7,-41.7],
      n: 10,
      slot: 'metal',
      color: '6b6656',
      layers: [[29.02,0.08],[29.04,0.35],[29.14,0.35],[29.16,0.08]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-50.7,-41.7],
      n: 10,
      slot: 'metal',
      color: '6b6656',
      layers: [[29.46,0.08],[29.48,0.33],[29.58,0.33],[29.6,0.08]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-50.7,-41.7],
      n: 10,
      slot: 'metal',
      color: '6b6656',
      layers: [[29.9,0.08],[29.92,0.31],[30.02,0.31],[30.04,0.08]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-50.7,-41.7],
      n: 10,
      slot: 'metal',
      color: '6b6656',
      layers: [[30.34,0.08],[30.36,0.29],[30.46,0.29],[30.48,0.08]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-50.7,-41.7],
      n: 10,
      slot: 'metal',
      color: '6b6656',
      layers: [[30.78,0.08],[30.8,0.27],[30.9,0.27],[30.92,0.08]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-50.7,-41.7],
      n: 10,
      slot: 'metal',
      color: '6b6656',
      layers: [[31.22,0.08],[31.24,0.24],[31.34,0.24],[31.36,0.08]]
    }
  ]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
