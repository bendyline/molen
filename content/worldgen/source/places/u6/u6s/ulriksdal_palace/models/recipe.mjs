// Ulriksdal Palace: Ulriksdal Palace: yellow plastered ranges with white corners and dark roofs round a court open to the avenue, the two wings ending in taller pavilions with small attic storeys, a central pedimented bay and a clock lantern on the roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'ulriksdal_palace',
  title: 'Ulriksdal Palace',
  anchor: [18.0165034,59.3903676],
  heading: 74,
  description: 'Ulriksdal Palace: yellow plastered ranges with white corners and dark roofs round a court open to the avenue, the two wings ending in taller pavilions with small attic storeys, a central pedimented bay and a clock lantern on the roof.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -43.1,
    z: -32,
    step: 6,
    nx: 16,
    h: [-2,-1.3,-0.6,-0.5,-1.9,-2.8,-2.5,-2.3,-2,-1.6,-1.3,-1,-0.7,-0.5,-0.3,0.4,-3.8,-3.1,-2.3,-1.9,-2.4,-2.6,-2.3,-1.9,-1.6,-1.2,-0.8,-0.4,-0.1,0.2,0.4,1.4,-3.7,-3.6,-3.5,-3.2,-2.7,-2.4,-2,-1.6,-1.1,-0.7,-0.2,0.1,0.5,0.8,1.1,1.5,-3.3,-3.2,-3,-2.8,-2.4,-2,-1.6,-1.2,-0.7,-0.2,0.3,0.7,1,1.4,1.8,2,-2.7,-2.6,-2.5,-2.3,-2,-1.6,-1.2,-0.7,-0.2,0.3,0.8,1.2,1.6,2,2.3,2.6,-2.1,-2.1,-2,-1.7,-1.4,-1.1,-0.7,-0.3,0.3,0.8,1.2,1.7,2.1,2.5,2.8,3.1,-1.5,-1.5,-1.3,-1.1,-0.8,-0.5,-0.2,0.2,0.7,1.2,1.7,2.1,2.5,2.8,3.1,3.4,-0.8,-0.8,-0.7,-0.5,-0.2,0.1,0.4,0.7,1.2,1.6,2.1,2.5,2.8,3.1,3.4,3.7,-0.2,-0.2,-0.1,0.1,0.3,0.6,0.9,1.2,1.6,2,2.4,2.8,3.1,3.4,3.7,3.9,0.3,0.4,0.5,0.6,0.9,1.1,1.4,1.6,2,2.3,2.7,3,3.3,3.6,3.9,4.1,0.9,1,1.1,1.2,1.4,1.6,1.8,2.1,2.4,2.7,2.9,3.2,3.5,3.7,3.9,4.1,1.6,1.6,1.7,1.8,1.9,2.1,2.2,2.5,2.7,2.9,3.2,3.4,3.6,3.8,4,4.2]
  }
};

const design = {
  front: 10,
  tone: { wall: 'd2a75c', trim: 'ece3cc', roof: '4e5054', base: 'a79c88', glass: '35404a', door: '4a3424' },
  mat: { wall: 'plaster_lime', roof: 'metal_standing_seam', trim: 'plaster_lime', base: 'stone_granite' },
  masses: [
    {
      of: { rect: [0,-20,54.4,14.6,0] },
      h: 12.6,
      floors: 3,
      face: { bay: 3.5, w: 1.35, h: 0.62, lights: [2,3], surround: 'flat', trim: 'ece3cc', frame: '5a5448' },
      base: { h: 0.9 },
      cornice: 'classical',
      corniceScale: 0.7,
      quoins: 'ece3cc',
      roof: { type: 'hip', pitch: 34, over: 0.4 }
    },
    {
      of: { rect: [-21,-2.5,11.4,26,0] },
      h: 10.6,
      floors: 3,
      face: { bay: 3.5, w: 1.35, h: 0.62, lights: [2,3], surround: 'flat', trim: 'ece3cc', frame: '5a5448' },
      base: { h: 0.9 },
      cornice: 'classical',
      corniceScale: 0.7,
      quoins: 'ece3cc',
      roof: { type: 'hip', pitch: 30, over: 0.4 }
    },
    {
      of: { rect: [20,-0.8,13,29,0] },
      h: 10.6,
      floors: 3,
      face: { bay: 3.5, w: 1.35, h: 0.62, lights: [2,3], surround: 'flat', trim: 'ece3cc', frame: '5a5448' },
      base: { h: 0.9 },
      cornice: 'classical',
      corniceScale: 0.7,
      quoins: 'ece3cc',
      roof: { type: 'hip', pitch: 30, over: 0.4 }
    },
    {
      of: { rect: [32,-23,11.4,8,0] },
      h: 9,
      floors: 2,
      face: { bay: 3.5, w: 1.35, h: 0.62, lights: [2,3], surround: 'flat', trim: 'ece3cc', frame: '5a5448' },
      base: { h: 0.9 },
      cornice: 'classical',
      corniceScale: 0.7,
      quoins: 'ece3cc',
      roof: { type: 'hip', pitch: 30, over: 0.4 }
    },
    {
      of: { rect: [-32.8,-24.6,11.4,5.6,0] },
      h: 9,
      floors: 2,
      face: { bay: 3.5, w: 1.35, h: 0.62, lights: [2,3], surround: 'flat', trim: 'ece3cc', frame: '5a5448' },
      base: { h: 0.9 },
      cornice: 'classical',
      corniceScale: 0.7,
      quoins: 'ece3cc',
      roof: { type: 'hip', pitch: 30, over: 0.4 }
    },
    {
      of: { rect: [-20.8,18.6,14.6,17.6,0] },
      h: 13.6,
      floors: 3,
      face: { bay: 3.5, w: 1.35, h: 0.62, lights: [2,3], surround: 'flat', trim: 'ece3cc', frame: '5a5448' },
      base: { h: 0.9 },
      cornice: 'classical',
      corniceScale: 0.7,
      quoins: 'ece3cc',
      roof: { type: 'mansard', lower: 1.8, lowerRise: 2, deck: true, over: 0.35 },
      y: 0.02
    },
    {
      of: { rect: [-20.8,20,7.6,7,0] },
      y: 13.4,
      h: 4.4,
      floors: 1,
      face: { bay: 2.3, w: 1, h: 0.62, lights: [2,3], surround: 'flat', trim: 'ece3cc', frame: '5a5448' },
      cornice: 'classical',
      corniceScale: 0.6,
      roof: { type: 'hip', pitch: 24, over: 0.35 }
    },
    {
      of: { rect: [19.6,18.6,14.6,17.6,0] },
      h: 13.6,
      floors: 3,
      face: { bay: 3.5, w: 1.35, h: 0.62, lights: [2,3], surround: 'flat', trim: 'ece3cc', frame: '5a5448' },
      base: { h: 0.9 },
      cornice: 'classical',
      corniceScale: 0.7,
      quoins: 'ece3cc',
      roof: { type: 'mansard', lower: 1.8, lowerRise: 2, deck: true, over: 0.35 },
      y: 0.02
    },
    {
      of: { rect: [19.6,20,7.6,7,0] },
      y: 13.4,
      h: 4.4,
      floors: 1,
      face: { bay: 2.3, w: 1, h: 0.62, lights: [2,3], surround: 'flat', trim: 'ece3cc', frame: '5a5448' },
      cornice: 'classical',
      corniceScale: 0.6,
      roof: { type: 'hip', pitch: 24, over: 0.35 }
    }
  ],
  parts: [
    {
      t: 'front',
      mass: 0,
      edge: 0,
      shape: 'triangle',
      w: 12,
      h: 3.4,
      thick: 0.6,
      holes: [{"x":0,"y":1.3,"w":1.1,"h":1.1,"head":"round"}]
    },
    { t: 'relief', mass: 0, edge: 0, w: 12.4, y: 12, h: 0.55, d: 0.35, color: 'ece3cc' },
    { t: 'door', mass: 0, edge: 0, w: 2.2, h: 3.6, head: 'round', hood: 'pediment', steps: 3 },
    {
      t: 'cupola',
      at: [0,-19],
      y: 16.6,
      r: 2.1,
      n: 8,
      drum: 3.6,
      wins: 0,
      rise: 2.4,
      shape: 'bell',
      color: '3f4348',
      lantern: 2.2,
      lanternR: 0.9,
      dome: '43464a',
      finial: 'spire',
      finialH: 4
    },
    { t: 'clock', at: [0,-16.98], deg: 0, edge: 0, y: 18.6, r: 0.75 },
    { t: 'dormers', mass: 0, edge: 2, bay: 7, w: 1.4, h: 1.3, roof: 'hip' },
    {
      t: 'chimneys',
      at: [[-20,-20,18.6,1.6,1],[-10,-20,19,1.6,1],[10,-20,19,1.6,1],[20,-20,18.6,1.6,1],[-21,-3,14.6,1,1.4],[20,-3,14.6,1,1.4]],
      color: 'c9a058'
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
