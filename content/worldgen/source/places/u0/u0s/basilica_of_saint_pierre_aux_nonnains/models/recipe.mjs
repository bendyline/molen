// Basilica of Saint-Pierre-aux-Nonnains: Very old stone basilica: a tall plain nave with a row of small round-headed windows under a low tiled gable, a lean-to aisle, and the ruined cloister colonnade with a round arch in front.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'basilica_of_saint_pierre_aux_nonnains',
  title: 'Basilica of Saint-Pierre-aux-Nonnains',
  anchor: [6.16932589,49.11507184],
  heading: 115.64100582,
  description: 'Very old stone basilica: a tall plain nave with a row of small round-headed windows under a low tiled gable, a lean-to aisle, and the ruined cloister colonnade with a round arch in front.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -14.5,
    z: -18.8,
    step: 6,
    nx: 7,
    h: [0,0.3,0.6,0.9,1.2,1.4,1.6,-0.2,0.1,0.5,0.8,1,1.2,1.5,-0.4,-0.1,0.2,0.5,0.8,1,1.2,-0.7,-0.4,-0.1,0.2,0.5,0.7,0.9,-1.1,-0.8,-0.5,-0.2,0.1,0.4,0.6,-1.4,-1.2,-0.9,-0.7,-0.3,-0.1,0.1,-1.8,-1.6,-1.4,-1.1,-0.9,-0.6,-0.4,-2.3,-2.1,-1.8,-1.6,-1.3,-1.1,-0.9]
  }
};

const design = {
  tone: {
    wall: 'b7a184',
    trim: 'cdbc9e',
    roof: '8a5c4a',
    roof2: '8a5c4a',
    base: '8c7d68',
    glass: '3a3c40',
    door: '4a3526',
    wall2: 'a58c70'
  },
  mat: { wall: 'stone_limestone', roof: 'tile_flat' },
  masses: [
    {
      of: { rect: [-3,-1,14,27,-0.6] },
      h: 15.5,
      floors: 1,
      faces: {
        "0": { style: 'arched', bay: 2.2, w: 0.8, h: 1.6, sillAt: 0.5161290322580645 },
        "1": { style: 'arched', bay: 2.7, w: 1.1, h: 2.5, sillAt: 0.7225806451612903 },
        "2": { style: 'arched', bay: 2.2, w: 0.8, h: 1.6, sillAt: 0.5161290322580645 },
        "3": { style: 'arched', bay: 2.7, w: 1.1, h: 2.5, sillAt: 0.7225806451612903 }
      },
      base: { h: 0.8, out: 0.15 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 24, dir: 90, over: 0.4, gableColor: 'b7a184' }
    },
    {
      of: { rect: [7,-1,6,26.6,-0.6] },
      h: 7.4,
      floors: 1,
      face: 'blank',
      faces: { "0": { style: 'arched', bay: 5, w: 2.6, h: 0.55 }, "2": { style: 'arched', bay: 5, w: 2.6, h: 0.55 } },
      base: { h: 0.8, out: 0.15 },
      cornice: 'simple',
      roof: { type: 'shed', pitch: 27, down: 0 }
    }
  ],
  parts: [
    { t: 'window', mass: 0, edge: 2, u: 0.35, y: 0, w: 3, h: 4.4, head: 'round', glass: '3a2c20' },
    { t: 'bands', near: 1, mass: 0, ys: [2.4], h: 0.3, out: 0.03, color: '9a6f58' },
    { t: 'bands', near: 1, mass: 0, ys: [5.2], h: 0.3, out: 0.03, color: '9a6f58' },
    { t: 'bands', near: 1, mass: 0, ys: [8.2], h: 0.3, out: 0.03, color: '9a6f58' },
    { t: 'bands', near: 1, mass: 0, ys: [10.6], h: 0.3, out: 0.03, color: '9a6f58' },
    { t: 'wall', path: [[14.5,-12],[14.5,9]], h: 1.5, thick: 1, color: '9b8a70' },
    { t: 'column', at: [14.5,-12], y: 1.5, h: 3, r: 0.22, order: 'doric', color: 'c6a97c' },
    { t: 'column', at: [14.5,-10.25], y: 1.5, h: 3, r: 0.22, order: 'doric', color: 'c6a97c' },
    { t: 'column', at: [14.5,-8.5], y: 1.5, h: 3, r: 0.22, order: 'doric', color: 'c6a97c' },
    { t: 'column', at: [14.5,-6.75], y: 1.5, h: 3, r: 0.22, order: 'doric', color: 'c6a97c' },
    { t: 'column', at: [14.5,-5], y: 1.5, h: 3, r: 0.22, order: 'doric', color: 'c6a97c' },
    { t: 'column', at: [14.5,-3.25], y: 1.5, h: 3, r: 0.22, order: 'doric', color: 'c6a97c' },
    { t: 'column', at: [14.5,-1.5], y: 1.5, h: 3, r: 0.22, order: 'doric', color: 'c6a97c' },
    { t: 'column', at: [14.5,0.25], y: 1.5, h: 3, r: 0.22, order: 'doric', color: 'c6a97c' },
    { t: 'column', at: [14.5,2], y: 1.5, h: 3, r: 0.22, order: 'doric', color: 'c6a97c' },
    { t: 'column', at: [14.5,3.75], y: 1.5, h: 3, r: 0.22, order: 'doric', color: 'c6a97c' },
    { t: 'column', at: [14.5,5.5], y: 1.5, h: 3, r: 0.22, order: 'doric', color: 'c6a97c' },
    { t: 'column', at: [14.5,7.25], y: 1.5, h: 3, r: 0.22, order: 'doric', color: 'c6a97c' },
    { t: 'column', at: [14.5,9], y: 1.5, h: 3, r: 0.22, order: 'doric', color: 'c6a97c' },
    { t: 'box', at: [14.5,4.5,-1.5], size: [0.8,0.45,22], color: 'b09870' },
    { t: 'gate', at: [14.5,12.3], deg: 90, w: 6.6, h: 6, thick: 0.9, arches: [{"x":0,"w":4,"h":4.8}], color: 'b7a184' }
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
