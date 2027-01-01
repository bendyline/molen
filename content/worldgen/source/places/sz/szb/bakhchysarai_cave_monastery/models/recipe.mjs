// Bakhchysarai Cave Monastery: Cave monastery on a limestone cliff: a white gate chapel with a small golden dome stands on a ledge at the head of a long stair, white walls close the cave church in the cliff behind it, and low white houses stand below at the lane. The cliff face itself is part of the model, because the terrain shows only a slope here.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'bakhchysarai_cave_monastery',
  title: 'Bakhchysarai Cave Monastery',
  anchor: [33.909813,44.74455396],
  heading: 141,
  description: 'Cave monastery on a limestone cliff: a white gate chapel with a small golden dome stands on a ledge at the head of a long stair, white walls close the cave church in the cliff behind it, and low white houses stand below at the lane. The cliff face itself is part of the model, because the terrain shows only a slope here.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  bury: 6,
  tone: { wall: 'efece4', trim: 'f5f2ea', roof: '8b8f92', base: 'a99b84', glass: '35424a', door: '4a6b5e', gold: 'd2a23f' },
  mat: { wall: 'plaster_lime', trim: 'plaster_lime', roof: 'metal_painted', base: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [-5.2,3.6,6,6.4,0] },
      y: 0,
      h: 4.9,
      floors: 1,
      face: 'blank',
      faces: {
        "2": { style: 'arched', n: 1, w: 2.5, h: 0.72, sillAt: 0.02, lights: [2,3], glass: '4a6b5e', sill: false },
        "3": { style: 'arched', n: 1, w: 1.3, h: 0.42, sillAt: 0.24, lights: [2,3] }
      },
      cornice: 'classical',
      corniceScale: 0.5,
      roof: { type: 'hip', pitch: 16, over: 0.35 }
    },
    {
      of: { rect: [-13.4,-1.5,6.6,25,0] },
      y: -9.4,
      h: 5.6,
      floors: 1,
      face: { bay: 3.4, w: 1, h: 0.42, sillAt: 0.36, lights: [2,3], surround: 'flat' },
      cornice: 'eaves',
      roof: { type: 'shed', down: 180, pitch: 14, over: 0.4 }
    },
    {
      of: { rect: [-12.8,17.6,5.4,13,0] },
      y: -9.4,
      h: 4.6,
      floors: 1,
      face: { bay: 3.2, w: 1, h: 0.44, sillAt: 0.34, lights: [2,3], surround: 'flat' },
      cornice: 'eaves',
      roof: { type: 'shed', down: 180, pitch: 12, over: 0.35 }
    },
    {
      of: { rect: [-3.6,15.2,8,17,0] },
      y: -9.4,
      h: 9.7,
      floors: 1,
      slot: 'base',
      color: 'b3a58c',
      face: 'blank',
      roof: { type: 'flat', slot: 'trim', color: 'cfc8b8' }
    },
    {
      of: { rect: [-0.6,16.6,4,14,0] },
      y: 0.3,
      h: 5.2,
      floors: 1,
      face: 'blank',
      faces: { "3": { style: 'arched', bay: 3.4, w: 1.4, h: 0.5, sillAt: 0.26, lights: [2,3] } },
      cornice: 'simple',
      roof: { type: 'shed', down: 180, pitch: 12, over: 0.3 }
    },
    {
      of: { rect: [-6,3.6,9.4,8.4,0] },
      y: -9.4,
      h: 9.36,
      floors: 1,
      color: 'e6e0d4',
      face: 'blank',
      roof: { type: 'flat', slot: 'trim', color: 'cfc8b8' }
    }
  ],
  parts: [
    {
      t: 'rock',
      at: [33.5,2],
      w: 66,
      d: 96,
      h: 33.5,
      y: -9,
      shape: [[0,0.985],[0.2,0.95],[0.4,0.94],[0.6,0.97],[0.8,1.015],[1,0.93]],
      rough: 0.035,
      seed: 4,
      color: 'a8997e',
      top: '8f9168'
    },
    {
      t: 'rock',
      at: [-3,-8],
      w: 9,
      d: 16,
      h: 9,
      y: -9.4,
      shape: [[0,1],[0.35,0.92],[0.7,0.8],[1,0.55]],
      rough: 0.08,
      seed: 9,
      color: 'b3a48a'
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'cfc8b8',
      at: [[-7.6,-9.4,-26.6,4.4,0.55,1.22,0],[-7.6,-9.4,-25.400000000000002,4.4,0.97,1.22,0],[-7.6,-9.4,-24.200000000000003,4.4,1.3900000000000001,1.22,0],[-7.6,-9.4,-23,4.4,1.81,1.22,0],[-7.6,-9.4,-21.8,4.4,2.23,1.22,0],[-7.6,-9.4,-20.6,4.4,2.6500000000000004,1.22,0],[-7.6,-9.4,-19.400000000000002,4.4,3.0700000000000003,1.22,0],[-7.6,-9.4,-18.200000000000003,4.4,3.49,1.22,0],[-7.6,-9.4,-17,4.4,3.91,1.22,0],[-7.6,-9.4,-15.800000000000002,4.4,4.33,1.22,0],[-7.6,-9.4,-14.600000000000001,4.4,4.75,1.22,0],[-7.6,-9.4,-13.400000000000002,4.4,5.17,1.22,0],[-7.6,-9.4,-12.200000000000003,4.4,5.59,1.22,0],[-7.6,-9.4,-11.000000000000002,4.4,6.01,1.22,0],[-7.6,-9.4,-9.8,4.4,6.43,1.22,0],[-7.6,-9.4,-8.600000000000001,4.4,6.85,1.22,0],[-7.6,-9.4,-7.400000000000002,4.4,7.27,1.22,0],[-7.6,-9.4,-6.200000000000003,4.4,7.6899999999999995,1.22,0],[-7.6,-9.4,-5.0000000000000036,4.4,8.11,1.22,0],[-7.6,-9.4,-3.8000000000000007,4.4,8.53,1.22,0],[-7.6,-9.4,-2.6000000000000014,4.4,8.950000000000001,1.22,0],[-7.6,-9.4,-1.4000000000000021,4.4,9.370000000000001,1.22,0]]
    },
    {
      t: 'sheet',
      slot: 'wall',
      color: 'f1eee6',
      faces: [
        [[-9.95,-10.5,-27.6],[-9.95,-10.5,0.2],[-9.95,1.1,0.2],[-9.95,0.9,-1],[-9.95,-7.9,-27.6]],
        [[-9.569999999999999,-10.5,-27.6],[-9.569999999999999,-10.5,0.2],[-9.569999999999999,1.1,0.2],[-9.569999999999999,0.9,-1],[-9.569999999999999,-7.9,-27.6]],
        [[-9.95,0.9,-1],[-9.569999999999999,0.9,-1],[-9.569999999999999,-7.9,-27.6],[-9.95,-7.9,-27.6]]
      ]
    },
    {
      t: 'sheet',
      slot: 'wall',
      color: 'f1eee6',
      faces: [
        [[-5.2,-10.5,-27.6],[-5.2,-10.5,0.2],[-5.2,1.1,0.2],[-5.2,0.9,-1],[-5.2,-7.9,-27.6]],
        [[-4.82,-10.5,-27.6],[-4.82,-10.5,0.2],[-4.82,1.1,0.2],[-4.82,0.9,-1],[-4.82,-7.9,-27.6]],
        [[-5.2,0.9,-1],[-4.82,0.9,-1],[-4.82,-7.9,-27.6],[-5.2,-7.9,-27.6]]
      ]
    },
    { t: 'balustrade', mass: 3, edge: 3, y: 9.72, d: -0.3, kind: 'stone', color: 'f1eee6' },
    { t: 'boxes', slot: 'wall', color: 'f1eee6', at: [[-10.55,-0.05,3.6,0.34,1.05,8.2,0]] },
    { t: 'gable', mass: 0, edge: 2, w: 4.4, h: 0.25, rise: 1.5 },
    { t: 'gable', mass: 0, edge: 3, w: 3.6, h: 0.2, rise: 1.2 },
    {
      t: 'tower',
      at: [-5.2,3.6],
      y: 5.2,
      w: 3.3,
      h: 4,
      stages: 1,
      belfry: { n: 1, w: 1.5, h: 0.62, sillAt: 0.2, glass: '3a3f42' },
      cornice: 'classical',
      top: 'pyramid',
      topH: 0.9,
      topColor: 'e9e4d8',
      topSlot: 'trim',
      finial: false
    },
    {
      t: 'dome',
      at: [-5.2,3.6],
      y: 9.9,
      r: 0.85,
      drum: 0.9,
      rise: 1.35,
      shape: 'onion',
      wins: 0,
      dome: 'd2a23f',
      color: 'efece4',
      finial: 'cross',
      finialH: 1.5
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
