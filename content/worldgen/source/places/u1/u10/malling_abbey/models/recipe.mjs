// Malling Abbey: Malling Abbey at West Malling: the broken Norman west tower of the abbey church with tiers of round arches, ragstone ranges with red tile roofs round the cloister, and the gatehouse arch.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'malling_abbey',
  title: 'Malling Abbey',
  anchor: [0.4122079,51.2932165],
  heading: 15,
  description: 'Malling Abbey at West Malling: the broken Norman west tower of the abbey church with tiers of round arches, ragstone ranges with red tile roofs round the cloister, and the gatehouse arch.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -42.3,
    z: -29.9,
    step: 6,
    nx: 15,
    h: [1.2,1.1,0.9,0.8,0.7,0.5,0.3,0.2,0,-0.2,-0.4,-0.6,-0.8,-1,-1.2,1.3,1.1,1,0.8,0.6,0.5,0.3,0.1,0,-0.2,-0.4,-0.6,-0.8,-1,-1.1,1.3,1.1,1,0.8,0.6,0.4,0.3,0.1,-0.1,-0.2,-0.4,-0.6,-0.8,-0.9,-1.1,1.3,1.1,0.9,0.7,0.6,0.4,0.2,0.1,-0.1,-0.3,-0.4,-0.6,-0.7,-0.8,-0.9,1.2,1.1,0.9,0.7,0.5,0.4,0.2,0,-0.1,-0.3,-0.5,-0.6,-0.7,-0.8,-0.8,1.3,1.1,0.9,0.7,0.5,0.3,0.2,0,-0.2,-0.3,-0.5,-0.6,-0.7,-0.7,-0.7,1.3,1.1,0.9,0.6,0.5,0.3,0.1,0,-0.2,-0.3,-0.5,-0.6,-0.7,-0.7,-0.6,1.3,1.1,0.8,0.6,0.4,0.3,0.1,-0.1,-0.2,-0.3,-0.4,-0.6,-0.6,-0.6,-0.5,1.3,1.1,0.8,0.6,0.4,0.2,0.1,-0.1,-0.2,-0.3,-0.4,-0.5,-0.5,-0.4,-0.3,1.3,1.1,0.8,0.6,0.4,0.2,0.1,-0.1,-0.2,-0.2,-0.3,-0.4,-0.4,-0.3,-0.1,1.3,1,0.8,0.6,0.3,0.2,0,-0.1,-0.2,-0.2,-0.3,-0.3,-0.3,-0.1,0.1,1.3,1,0.8,0.5,0.3,0.2,0,-0.1,-0.1,-0.2,-0.2,-0.2,-0.1,0.1,0.3]
  }
};

const design = {
  tone: { wall: '8c8474', trim: 'b3a88e', roof: '8e4e3a', base: '726a5c', glass: '343c42', door: '4a3428' },
  mat: { wall: 'stone_drywall', roof: 'tile_flat', trim: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [-5,-20,40,11,0] },
      h: 7.4,
      floors: 2,
      face: { style: 'lancet', bay: 4.2, w: 0.9, h: 0.6 },
      faces: { "3": 'blank' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 45, dir: 0, over: 0.3, verge: 'coped' }
    },
    {
      of: { rect: [27,-5,11,40,0] },
      h: 6.6,
      floors: 2,
      face: { style: 'cottage', bay: 3.6, w: 1.1, h: 0.45 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 44, over: 0.35 }
    },
    {
      of: { rect: [20,21,25,12,0] },
      h: 6,
      floors: 2,
      face: { style: 'cottage', bay: 3.6, w: 1.1, h: 0.45 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 44, over: 0.35 }
    },
    {
      of: { rect: [-24,-4,8,8,0] },
      h: 4.2,
      floors: 1,
      face: { style: 'cottage', bay: 3, w: 1, h: 0.45 },
      roof: { type: 'hip', pitch: 44, over: 0.3 }
    }
  ],
  parts: [
    {
      t: 'wall',
      path: [[-34.5,-15.5],[-25.5,-15.5]],
      h: 18,
      thick: 1.4,
      ragged: 0.16,
      step: 1.4,
      holes: [
        { edge: 0, at: 4.5, n: 3, bay: 2.4, sill: 3, h: 2.4, w: 1, head: 'round' },
        { edge: 0, at: 4.5, n: 3, bay: 2.4, sill: 8, h: 2.2, w: 1, head: 'round' },
        { edge: 0, at: 4.5, n: 3, bay: 2.4, sill: 12.5, h: 2, w: 1, head: 'round' }
      ]
    },
    {
      t: 'wall',
      path: [[-25.5,-24.5],[-34.5,-24.5]],
      h: 20,
      thick: 1.4,
      ragged: 0.16,
      step: 1.4,
      holes: [
        { edge: 0, at: 4.5, n: 3, bay: 2.4, sill: 3, h: 2.4, w: 1, head: 'round' },
        { edge: 0, at: 4.5, n: 3, bay: 2.4, sill: 8, h: 2.2, w: 1, head: 'round' },
        { edge: 0, at: 4.5, n: 3, bay: 2.4, sill: 12.5, h: 2, w: 1, head: 'round' }
      ]
    },
    {
      t: 'wall',
      path: [[-34.5,-23.8],[-34.5,-16.2]],
      h: 19,
      thick: 1.4,
      ragged: 0.16,
      step: 1.4,
      holes: [
        { edge: 0, at: 3.8, n: 1, sill: 0, h: 4.6, w: 2.8, head: 'round' },
        { edge: 0, at: 3.8, n: 3, bay: 2, sill: 8, h: 2.4, w: 0.9, head: 'round' }
      ]
    },
    { t: 'wall', path: [[-25.5,-16.2],[-25.5,-23.8]], h: 14, thick: 1.4, ragged: 0.16, step: 1.4, holes: [] },
    { t: 'turned', at: [-34.7,-15.3], slot: 'wall', n: 8, layers: [[0,1.25],[20.5,1.05],[20.8,0.4]] },
    { t: 'turned', at: [-34.7,-24.7], slot: 'wall', n: 8, layers: [[0,1.25],[22,1.05],[22.3,0.4]] },
    { t: 'turned', at: [-25.3,-24.7], slot: 'wall', n: 8, layers: [[0,1.25],[17,1.05],[17.3,0.4]] },
    { t: 'turned', at: [-25.3,-15.3], slot: 'wall', n: 8, layers: [[0,1.25],[19,1.05],[19.3,0.4]] },
    { t: 'gable', mass: 1, edge: 1, w: 8, h: 1.6, rise: 3.6, window: { w: 1.2, h: 1.3, y: 0.4 } },
    { t: 'door', mass: 1, edge: 1, w: 3.2, h: 3.8, head: 'pointed', color: '3a2a20' },
    { t: 'door', mass: 1, edge: 1, x: 15, w: 1.1, h: 2.2, head: 'pointed' },
    { t: 'wall', path: [[-38,-12],[-38,4],[8,5],[8,27]], h: 2.6, thick: 0.6 }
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
