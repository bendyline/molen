// Beecher Bible and Rifle Church: Beecher Bible and Rifle Church at Wabaunsee: a small gabled church of rough limestone with white eaves, tall sash windows, a half-round window in the gable, a white clapboard entry porch and a square white louvred belfry on the roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'beecher_bible_and_rifle_church',
  title: 'Beecher Bible and Rifle Church',
  anchor: [-96.345834,39.143887],
  heading: 0,
  description: 'Beecher Bible and Rifle Church at Wabaunsee: a small gabled church of rough limestone with white eaves, tall sash windows, a half-round window in the gable, a white clapboard entry porch and a square white louvred belfry on the roof.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  ground: false,
  tone: { wall: '9b9078', wall2: 'e6e3da', roof: '5b5752', trim: 'e6e3da', base: '807762', glass: '39404a', door: 'd8d5cc' },
  mat: { wall: 'stone_drywall', wall2: 'wood_painted_lap', roof: 'shingle_asphalt', base: 'stone_limestone' },
  masses: [
    {
      of: { rect: [-0.5,0,10.8,14.6,0] },
      h: 5.6,
      floors: 1,
      face: { style: 'georgian', bay: 3.6, w: 1.15, h: 3.1, sillAt: 0.2, frame: 'eeebe2', surround: 'lintel', lights: [3,4] },
      faces: { "2": 'blank' },
      base: { h: 0.4, out: 0.08 },
      cornice: 'simple',
      corniceColor: 'e6e3da',
      roof: { type: 'gable', pitch: 33, dir: 90, over: 0.45, gableColor: '9b9078', verge: 'board' }
    },
    {
      of: { rect: [-0.3,-8.4,4.8,2.4,0] },
      y: 0.02,
      h: 3.1,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      base: false,
      cornice: 'simple',
      roof: { type: 'gable', pitch: 32, dir: 90, over: 0.25, gableColor: 'e6e3da' }
    }
  ],
  parts: [
    { t: 'door', mass: 1, edge: 2, u: 0.66, w: 1.05, h: 2.3, head: 'flat' },
    { t: 'window', mass: 1, edge: 2, u: 0.28, y: 0.9, w: 0.8, h: 1.6, frame: 'eeebe2', head: 'flat' },
    { t: 'window', mass: 0, edge: 2, u: 0.15, y: 1.3, w: 1.2, h: 3.2, head: 'flat', frame: 'eeebe2', lights: [3,4] },
    { t: 'window', mass: 0, edge: 2, u: 0.85, y: 1.3, w: 1.2, h: 3.2, head: 'flat', frame: 'eeebe2', lights: [3,4] },
    { t: 'window', mass: 0, edge: 2, u: 0.5, y: 6.6, w: 1.5, h: 0.85, head: 'round', frame: 'eeebe2' },
    { t: 'box', at: [-0.5,8,-5.4], size: [2.7,2,2.7], color: '45403a' },
    { t: 'box', at: [-0.5,10,-5.4], size: [2.6,2.6,2.6], color: 'e6e3da' },
    { t: 'box', at: [-0.5,12.6,-5.4], size: [3,0.22,3], color: 'e6e3da' },
    { t: 'box', at: [-0.5,10.5,-6.72], size: [0.9,1.5,0.05], color: '4a463f' },
    { t: 'box', at: [-0.5,10.5,-4.08], size: [0.9,1.5,0.05], color: '4a463f' },
    { t: 'box', at: [-1.82,10.5,-5.4], size: [0.05,1.5,0.9], color: '4a463f' },
    { t: 'box', at: [0.82,10.5,-5.4], size: [0.05,1.5,0.9], color: '4a463f' },
    { t: 'prism', of: { rect: [-0.5,-5.4,3,3,0] }, y: 12.82, h: 0.8, inset: 1.35, color: '5b5752' },
    { t: 'chimneys', at: [[-3.4,1.5,9.6,0.7,0.7]] }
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
