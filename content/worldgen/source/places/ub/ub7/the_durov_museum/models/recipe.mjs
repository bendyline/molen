// The Durov Museum: One-storey house of red brick with stone dressings in the Art Nouveau taste: a big arched window under a curved gable, a steep silver tent roof with iron cresting at the corner, and a red door between two stone urns.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'the_durov_museum',
  title: 'The Durov Museum',
  anchor: [38.92255448,47.20876999],
  heading: -65.556,
  description: 'One-storey house of red brick with stone dressings in the Art Nouveau taste: a big arched window under a curved gable, a steep silver tent roof with iron cresting at the corner, and a red door between two stone urns.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: 'a85e42', wall2: 'a89a80', trim: 'bfae8c', roof: 'b4bcc2', base: '9c968a', glass: '39454e', door: '7a2830' },
  mat: { wall: 'brick', wall2: 'stucco', roof: 'metal_standing_seam', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [-0.4,0.1,14.6,15.2,0] },
      h: 5,
      floors: 1,
      face: 'blank',
      faces: { "1": { style: 'arched', bay: 3.6, w: 1.1 }, "3": { style: 'arched', bay: 3.6, w: 1.1 } },
      base: { h: 0.8, out: 0.12 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 27, over: 0.45 }
    },
    {
      of: { rect: [9.3,0.1,4.8,14.8,0] },
      h: 4,
      floors: 1,
      slot: 'wall2',
      face: { bay: 2.4, w: 1, h: 1.9, head: 'flat' },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 20, over: 0.3 },
      y: 0
    },
    {
      of: { rect: [-5.1,3.9,5.4,7.6,0] },
      y: 4.9,
      h: 0.5,
      floors: 1,
      face: 'blank',
      roof: { type: 'flared', rise: 6, over: 0.35, color: 'bcc4ca' }
    }
  ],
  parts: [
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 3.2,
      y: 1.3,
      w: 3,
      h: 3.2,
      head: 'round',
      surround: 'arch',
      lights: [4,4],
      frame: 'f2efe6',
      trim: 'bfae8c'
    },
    {
      t: 'front',
      mass: 0,
      edge: 0,
      x: 3.2,
      w: 5.6,
      h: 4.4,
      thick: 0.45,
      out: 0.15,
      shape: [[0,1],[0.18,0.95],[0.3,0.8],[0.32,0.52],[0.45,0.34],[0.7,0.24],[1,0.14]],
      holes: [{"x":0,"y":2,"w":0.7,"h":1.3,"head":"round"}]
    },
    {
      t: 'door',
      mass: 0,
      edge: 0,
      x: 8.3,
      y: 0.3,
      w: 1.5,
      h: 3.1,
      head: 'segment',
      surround: 'arch',
      color: '7a2830',
      steps: 2
    },
    { t: 'relief', mass: 0, edge: 0, x: 7.05, y: 0.1, w: 0.7, h: 1.7, d: 0.45, color: 'bfae8c', slot: 'trim' },
    {
      t: 'turned',
      at: [-0.6500000000000004,7.95],
      color: 'b06a45',
      layers: [[1.8,0.2],[2.15,0.42],[2.55,0.45],[2.95,0.22],[3.05,0.28]]
    },
    { t: 'relief', mass: 0, edge: 0, x: 9.55, y: 0.1, w: 0.7, h: 1.7, d: 0.45, color: 'bfae8c', slot: 'trim' },
    {
      t: 'turned',
      at: [1.8500000000000005,7.95],
      color: 'b06a45',
      layers: [[1.8,0.2],[2.15,0.42],[2.55,0.45],[2.95,0.22],[3.05,0.28]]
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 12.1,
      y: 1.4,
      w: 3.3,
      h: 2.5,
      lights: [5,3],
      surround: 'flat',
      frame: 'f4f2ea',
      head: 'flat'
    },
    {
      t: 'front',
      mass: 0,
      edge: 0,
      x: 12.1,
      w: 2.8,
      h: 2.2,
      thick: 0.45,
      out: 0.1,
      shape: [[0,0.85],[0.45,0.85],[0.5,1],[0.78,1],[0.8,0.6],[1,0.55]],
      holes: [{"x":0,"y":0.4,"w":0.6,"h":1,"head":"segment"}]
    },
    { t: 'relief', mass: 0, edge: 0, x: 0.3, y: 0.8, w: 0.5, h: 4, d: 0.14, color: 'bfae8c', slot: 'trim' },
    { t: 'relief', mass: 0, edge: 0, x: 5.9, y: 0.8, w: 0.5, h: 4, d: 0.14, color: 'bfae8c', slot: 'trim' },
    { t: 'relief', mass: 0, edge: 0, x: 10.3, y: 0.8, w: 0.5, h: 4, d: 0.14, color: 'bfae8c', slot: 'trim' },
    { t: 'relief', mass: 0, edge: 0, x: 14.3, y: 0.8, w: 0.5, h: 4, d: 0.14, color: 'bfae8c', slot: 'trim' },
    { t: 'finial', at: [-5.1,3.9], y: 11.3, kind: 'spire', h: 0.9 },
    {
      t: 'rods',
      color: '4a4f52',
      lines: [
        [[-5.9,11.4,3.9],[-4.3,11.4,3.9],0.06],
        [[-5.9,11,3.9],[-5.9,11.8,3.9],0.05],
        [[-4.3,11,3.9],[-4.3,11.8,3.9],0.05]
      ]
    },
    { t: 'box', at: [-11.4,0,7.4], size: [0.7,3.1,0.7], color: 'a85e42', slot: 'wall' },
    { t: 'box', at: [-8,0,7.4], size: [0.7,3.1,0.7], color: 'a85e42', slot: 'wall' },
    {
      t: 'rods',
      color: '7f8a92',
      lines: [
        [[-11,0,7.4],[-11,2.6,7.4],0.035],
        [[-10.71,0,7.4],[-10.71,2.8052120859954015,7.4],0.035],
        [[-10.42,0,7.4],[-10.42,2.9856725658119236,7.4],0.035],
        [[-10.13,0,7.4],[-10.13,3.119615242270663,7.4],0.035],
        [[-9.84,0,7.4],[-9.84,3.190884651807325,7.4],0.035],
        [[-9.55,0,7.4],[-9.55,3.190884651807325,7.4],0.035],
        [[-9.26,0,7.4],[-9.26,3.1196152422706636,7.4],0.035],
        [[-8.97,0,7.4],[-8.97,2.9856725658119236,7.4],0.035],
        [[-8.68,0,7.4],[-8.68,2.8052120859954015,7.4],0.035],
        [[-8.39,0,7.4],[-8.39,2.6,7.4],0.035],
        [[-11,0.3,7.4],[-8.4,0.3,7.4],0.05],
        [[-11,2.2,7.4],[-8.4,2.2,7.4],0.05]
      ]
    }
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
