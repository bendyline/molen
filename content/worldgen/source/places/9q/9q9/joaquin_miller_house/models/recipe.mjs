// Joaquin Miller House: Small white board cabin of three joined parts: a low flat-topped wing, a steep gabled room with an arched window, and a little gabled porch house, on a rubble stone bank.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'joaquin_miller_house',
  title: 'Joaquin Miller House',
  anchor: [-122.19301294,37.81067449],
  heading: 40.601,
  description: 'Small white board cabin of three joined parts: a low flat-topped wing, a steep gabled room with an arched window, and a little gabled porch house, on a rubble stone bank.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: 'e4e2da', trim: 'f2f0e8', roof: '4c463e', base: '7a756a', glass: '39434a', door: 'd8d5cb' },
  mat: { wall: 'wood_painted_lap', roof: 'shingle_cedar', base: 'stone_drywall' },
  masses: [
    {
      of: { rect: [-2.55,-0.1,4.7,5.6,0] },
      h: 3.3,
      floors: 1,
      face: { bay: 2.2, w: 0.65, h: 0.42, sillAt: 0.36, lights: [2,3], surround: 'flat' },
      faces: { "2": 'blank' },
      base: { h: 0.5 },
      cornice: 'simple',
      corniceScale: 1.3,
      roof: { type: 'flat', parapet: 0.12 }
    },
    {
      of: { rect: [1.25,0.1,2.9,6.1,0] },
      h: 3.2,
      floors: 1,
      face: { style: 'arched', bay: 1.4, n: 1, w: 0.6, h: 0.55, lights: [2,3] },
      base: { h: 0.5 },
      roof: { type: 'gable', pitch: 53, dir: 90, over: 0.25, verge: 'board', trim: 'f2f0e8' }
    },
    {
      of: { rect: [3.9,-0.5,2.3,4.4,0] },
      h: 2.5,
      floors: 1,
      face: 'blank',
      base: { h: 0.4 },
      roof: { type: 'gable', pitch: 45, dir: 90, over: 0.2, verge: 'board', trim: 'f2f0e8' },
      y: 0.02
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 0, u: 0.2, y: 0.5, w: 0.9, h: 2.2, surround: 'flat' },
    { t: 'door', mass: 1, edge: 0, u: 0.72, y: 0.5, w: 0.8, h: 2, hood: 'pediment' },
    { t: 'door', mass: 2, edge: 0, y: 0.3, w: 1.1, h: 1.9 },
    { t: 'box', at: [2.9,0,3.8], size: [3.2,0.5,1.5], color: 'd8d5cb', deg: 0 },
    { t: 'steps', mass: 1, edge: 0, u: 0.8, n: 3, w: 1.2, h: 0.5, out: 1.8 },
    {
      t: 'rods',
      color: 'f2f0e8',
      lines: [
        [[1.4,0.3,4.5],[1.4,1.5,4.5],0.05],
        [[2.4,0.3,4.5],[2.4,1.5,4.5],0.05],
        [[3.4,0.3,4.5],[3.4,1.5,4.5],0.05],
        [[4.4,0.3,4.5],[4.4,1.5,4.5],0.05],
        [[1.4,1.45,4.5],[4.4,1.45,4.5],0.05],
        [[4.4,1.45,4.5],[4.4,1.45,3.1],0.05],
        [[4.4,0,3.1],[4.4,2.5,3.1],0.06]
      ]
    },
    { t: 'wall', path: [[-5.2,4.2],[-2.4,4.8],[0.8,4.7]], h: 0.55, thick: 0.5, color: '7a756a', slot: 'base' }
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
