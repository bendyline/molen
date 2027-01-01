// Fort São Tiago da Barra: Fort São Tiago da Barra, the 1629 fort that guarded the entrance to the Inner Harbour of Macau, now with the white tile-roofed Pousada de São Tiago built on top: a high ivy-grown stone wall toward the road, terraces above it, arcaded white wings and the small chapel of Saint James.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fort_sao_tiago_da_barra',
  title: 'Fort São Tiago da Barra',
  anchor: [113.5307,22.1826886],
  heading: 84,
  description: 'Fort São Tiago da Barra, the 1629 fort that guarded the entrance to the Inner Harbour of Macau, now with the white tile-roofed Pousada de São Tiago built on top: a high ivy-grown stone wall toward the road, terraces above it, arcaded white wings and the small chapel of Saint James.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-7.24,18.65],[6.85,24.85],[37.02,15.51],[35.93,7.34],[20.85,7.97],[13.05,5.49],[12.8,-5.38],[41.15,-13.24],[40.74,-25.24],[-25.47,-14.13],[-40.39,14.06],[-15.33,18.91],[-15.91,24.41],[-7.44,25.85]]
    }
  ],
  parts: [],
  ground: {
    x: -44.5,
    z: -29.5,
    step: 6,
    nx: 16,
    h: [6.2,7,7.8,8.5,8.9,9.4,9.7,9.3,8.9,8.3,6.5,4.7,2.8,0.9,-1,-2.9,2.9,3.8,4.7,5.5,6.2,6.8,7.3,7,6.7,6.1,4.5,2.9,1.2,-0.6,-2.4,-4.1,-0.3,0.6,1.6,2.6,3.5,4.3,4.9,4.7,4.6,4,2.6,1.2,-0.3,-1.8,-3.4,-4.9,-1.6,-0.8,0.1,0.9,1.7,2.5,2.9,2.8,2.6,2,0.7,-0.5,-1.8,-3,-4.4,-5.7,-2.8,-2,-1.2,-0.4,0.4,1.2,1.5,1.4,1.2,0.6,-0.4,-1.5,-2.6,-3.8,-5,-6.3,-4,-3.3,-2.5,-1.7,-0.9,0,0.2,0,-0.2,-0.8,-1.5,-2.4,-3.4,-4.4,-5.5,-6.5,-3.7,-3.3,-2.8,-2.3,-1.7,-1.1,-1.1,-1.3,-1.6,-2,-2.6,-3.2,-4,-5,-6,-6.8,-3.5,-3.3,-3.1,-2.8,-2.4,-2,-2.1,-2.4,-2.6,-3,-3.5,-4,-4.6,-5.4,-6.2,-6.9,-3.4,-3.4,-3.4,-3.3,-3.2,-3,-3.2,-3.4,-3.6,-3.9,-4.3,-4.7,-5.2,-5.7,-6.3,-6.8,-3.2,-3.5,-3.7,-3.7,-3.8,-3.8,-3.9,-4.1,-4.3,-4.7,-5.1,-5.4,-5.7,-6,-6.3,-6.8,-3.1,-3.6,-4,-4.2,-4.4,-4.5,-4.4,-4.3,-4.4,-4.7,-5.1,-5.5,-5.9,-6.3,-6.6,-7]
  }
};

const design = {
  front: 1,
  tone: { wall: 'f1eee6', wall2: '71873f', trim: 'f4f1ea', roof: 'b8674a', base: '8b8170', glass: '3c4348', door: '4a3428' },
  mat: { wall: 'stucco', wall2: 'shingle_cedar', trim: 'plaster_lime', roof: 'tile_ceramic', base: 'stone_drywall' },
  masses: [
    {
      of: 'plan',
      h: 5,
      floors: 1,
      slot: 'base',
      color: '8b8170',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.95, coping: 'b5a88f', color: 'b7a283' }
    },
    {
      of: { rect: [8.5,-15,61,9.6,-9.5] },
      y: 4.9,
      h: 7.2,
      floors: 2,
      face: {
        style: 'arched',
        bay: 4.4,
        w: 3,
        h: 0.7,
        sillAt: 0.12,
        lights: [3,2],
        surround: 'arch',
        frame: '4a4238',
        trim: 'f6f3ec'
      },
      faces: { "2": { style: 'cottage', bay: 4.4, w: 1.1 } },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 21, over: 0.6, trim: 'e8e2d4' }
    },
    {
      of: { rect: [-22.6,2.6,17.6,11.6,-28] },
      y: 4.9,
      h: 4,
      floors: 1,
      face: {
        style: 'arched',
        bay: 4.4,
        w: 3,
        h: 0.7,
        sillAt: 0.12,
        lights: [3,2],
        surround: 'arch',
        frame: '4a4238',
        trim: 'f6f3ec'
      },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 20, over: 0.6, trim: 'e8e2d4' }
    },
    {
      of: { rect: [26,11.2,19.4,6.8,-4] },
      y: 4.9,
      h: 3.8,
      floors: 1,
      face: {
        style: 'arched',
        bay: 4.4,
        w: 3,
        h: 0.7,
        sillAt: 0.12,
        lights: [3,2],
        surround: 'arch',
        frame: '4a4238',
        trim: 'f6f3ec'
      },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 22, over: 0.5, trim: 'e8e2d4' }
    },
    {
      of: { rect: [1.4,3.4,5.6,9.4,0] },
      y: 4.9,
      h: 4.8,
      floors: 1,
      face: { style: 'arched', bay: 4, w: 1, h: 0.42 },
      faces: { "0": 'blank' },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 32, dir: 90, over: 0.2, verge: 'none' }
    },
    {
      of: { ring: [[-15.9,24.3],[-7.5,25.7],[-7.2,16.4],[-15.3,16.7]] },
      grow: -0.6,
      h: 7.7,
      floors: [4.9,2.8],
      face: { style: 'arched', bay: 3.6, w: 1.4, h: 0.6, rows: { "0": 'blank' } },
      roof: { type: 'hip', pitch: 20, over: 0.4, trim: 'e8e2d4' }
    }
  ],
  parts: [
    { t: 'relief', mass: 0, edge: 10, x: 4.6, w: 8.4, y: -8, h: 12.2, d: 0.16, slot: 'wall2', color: '71873f' },
    { t: 'relief', mass: 0, edge: 10, x: 14.4, w: 10.4, y: -8, h: 13.5, d: 0.2, slot: 'wall2', color: '71873f' },
    { t: 'relief', mass: 0, edge: 10, x: 21.8, w: 4, y: -8, h: 11.6, d: 0.16, slot: 'wall2', color: '71873f' },
    { t: 'relief', mass: 0, edge: 1, x: 4.6, w: 8.6, y: -8, h: 13.4, d: 0.2, slot: 'wall2', color: '71873f' },
    { t: 'relief', mass: 0, edge: 1, x: 13.4, w: 8.2, y: -8, h: 12.4, d: 0.16, slot: 'wall2', color: '71873f' },
    { t: 'relief', mass: 0, edge: 1, x: 21, w: 6.6, y: -8, h: 13.2, d: 0.2, slot: 'wall2', color: '71873f' },
    { t: 'relief', mass: 0, edge: 1, x: 28, w: 5.6, y: -8, h: 11.4, d: 0.16, slot: 'wall2', color: '71873f' },
    { t: 'relief', mass: 0, edge: 0, x: 3.6, w: 6.4, y: -8, h: 12.6, d: 0.16, slot: 'wall2', color: '71873f' },
    { t: 'relief', mass: 0, edge: 0, x: 11.2, w: 7.8, y: -8, h: 13.3, d: 0.2, slot: 'wall2', color: '71873f' },
    { t: 'relief', mass: 0, edge: 12, x: 4.2, w: 7.6, y: -8, h: 12.8, d: 0.16, slot: 'wall2', color: '71873f' },
    { t: 'relief', mass: 0, edge: 2, x: 3.8, w: 7, y: -8, h: 12.2, d: 0.16, slot: 'wall2', color: '71873f' },
    {
      t: 'front',
      mass: 4,
      edge: 0,
      w: 5.8,
      h: 3.2,
      y: 4.6,
      thick: 0.45,
      shape: 'baroque',
      finial: 'cross',
      finialH: 1.2,
      holes: [{"x":0,"y":1.4,"w":0.8,"h":1.1}]
    },
    { t: 'door', mass: 4, edge: 0, w: 1.5, h: 2.7, surround: 'arch', head: 'round', color: '4a3428' },
    {
      t: 'colonnade',
      mass: 1,
      edge: 0,
      y: 0.1,
      h: 2.8,
      depth: 2.6,
      bay: 4.4,
      r: 0.22,
      order: 'square',
      color: 'f4f1ea',
      rise: 0.6,
      roofColor: 'b8674a'
    },
    {
      t: 'gate',
      at: [-34.6,9.2],
      y: 4.98,
      deg: -28,
      w: 4.4,
      h: 3,
      thick: 4.4,
      arches: [{"u":0.5,"w":3.2,"h":2.5,"head":"segment"}],
      color: 'f1eee6',
      roof: { type: 'hip', pitch: 24, over: 0.35, color: 'd9d4c8' }
    },
    { t: 'door', mass: 0, edge: 13, w: 2.2, h: 3, y: -4.6, head: 'round', surround: 'arch', color: '2d2723' },
    { t: 'chimneys', from: 10, at: [[-10,-12.6,15.4,1,1],[24,-18,15.4,1,1]], color: 'f1eee6', pots: 0 }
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
