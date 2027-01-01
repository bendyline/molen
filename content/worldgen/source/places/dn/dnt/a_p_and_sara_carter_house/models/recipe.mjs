// A. P. and Sara Carter House: White farmhouse under the hill with a dark roof, a front gable wing at the left, a wide dormer with three windows, a porch on white posts and a red brick chimney.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'a_p_and_sara_carter_house',
  title: 'A. P. and Sara Carter House',
  anchor: [-82.410242,36.6688222],
  heading: -2.653,
  description: 'White farmhouse under the hill with a dark roof, a front gable wing at the left, a wide dormer with three windows, a porch on white posts and a red brick chimney.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: 'e9e8e2', trim: 'f4f3ee', roof: '4a4648', base: '8a5a4a', glass: '30343a', door: '5a3a2a' },
  mat: { wall: 'wood_painted_lap', roof: 'metal_standing_seam', base: 'brick' },
  masses: [
    {
      of: { rect: [1.5,-1,13,7.6,0] },
      h: 3.7,
      floors: 1,
      face: { style: 'cottage', bay: 2.6, w: 1, h: 0.55, sillAt: 0.22, frame: 'f2f0ea', trim: 'f2f0ea' },
      base: { h: 0.6, out: 0.08 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 40, over: 0.45, gableColor: 'e9e8e2' }
    },
    {
      of: { rect: [-7.6,0.4,5.6,8,0] },
      y: 0.02,
      h: 3.4,
      floors: 1,
      face: { style: 'cottage', bay: 2.6, w: 1, h: 0.55, sillAt: 0.22, frame: 'f2f0ea', trim: 'f2f0ea' },
      base: { h: 0.6, out: 0.08 },
      roof: { type: 'gable', pitch: 42, over: 0.35, dir: 90, gableColor: 'e9e8e2' }
    },
    {
      of: { rect: [-1.4,-0.4,5.4,6.8,0] },
      y: 3,
      h: 2.2,
      floors: 1,
      face: { style: 'cottage', bay: 2.6, w: 1, h: 0.55, sillAt: 0.22, frame: 'f2f0ea', trim: 'f2f0ea' },
      roof: { type: 'gable', pitch: 42, over: 0.35, dir: 90, gableColor: 'e9e8e2' }
    },
    {
      of: { rect: [4.4,-0.2,4.6,4.6,0] },
      y: 4.1,
      h: 1.9,
      floors: 1,
      face: { style: 'cottage', n: 3, w: 0.95, h: 0.6, sillAt: 0.2, frame: 'f2f0ea' },
      roof: { type: 'shed', pitch: 14, down: 90, over: 0.35 }
    }
  ],
  parts: [
    {
      t: 'veranda',
      mass: 0,
      edge: 0,
      x: 8.7,
      w: 8.6,
      depth: 2.4,
      h: 2.9,
      bay: 2.3,
      beam: 0.25,
      rise: 0.55,
      rail: true,
      color: 'f4f3ee'
    },
    { t: 'veranda', mass: 0, edge: 1, depth: 2.2, h: 2.9, bay: 2.3, beam: 0.25, rise: 0.55, color: 'f4f3ee' },
    { t: 'door', mass: 0, edge: 0, u: 0.55, w: 1.1, h: 2.3, y: 0.3 },
    { t: 'chimneys', at: [[0.6,-1.4,8.6,0.8,0.8],[7,-1,6.8,0.7,0.7]], color: '8a4a3a' }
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
