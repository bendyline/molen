// North Dakota Museum of Art: Red brick former university gymnasium of 1907 with curved, stepped parapet gables, a carved stone name frieze over glass doors and tall windows.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'north_dakota_museum_of_art',
  title: 'North Dakota Museum of Art',
  anchor: [-97.07379118,47.91905024],
  heading: 0,
  description: 'Red brick former university gymnasium of 1907 with curved, stepped parapet gables, a carved stone name frieze over glass doors and tall windows.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '96503f', trim: 'cfc5ae', roof: '93503c', base: 'b7ae9a', glass: '34404a', door: '3a3632', wall2: 'e6e6e2' },
  mat: { wall: 'brick', roof: 'tile_flat', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [-0.10000000000000142,-0.6499999999999995,38,17.9,180] },
      h: 8,
      floors: 1,
      face: { style: 'arched', bay: 4.6, w: 2.2, h: 0.6, sillAt: 0.2, lights: [3,5], frame: 'e0dccf' },
      base: { h: 1.1, out: 0.1 },
      courses: true,
      cornice: 'simple',
      roof: { type: 'gable', pitch: 27, dir: 0, verge: 'coped', over: 0.3 }
    },
    {
      of: { rect: [-0.5499999999999998,0.10000000000000053,13.5,25.6,180] },
      h: 8,
      floors: 1,
      face: { style: 'arched', bay: 4.4, w: 1.9, h: 0.6, sillAt: 0.2, lights: [3,5] },
      faces: { "0": 'blank', "2": 'blank' },
      base: { h: 1.1, out: 0.1 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 30, dir: 90, verge: 'coped', over: 0.2 },
      y: 0.02
    }
  ],
  parts: [
    {
      t: 'front',
      mass: 1,
      edge: 0,
      shape: [[0,1],[0.07,0.99],[0.14,0.95],[0.14,0.86],[0.2,0.85],[0.2,0.77],[1,0.02]],
      h: 5,
      thick: 0.6,
      out: 0.08
    },
    {
      t: 'front',
      mass: 1,
      edge: 2,
      shape: [[0,1],[0.07,0.99],[0.14,0.95],[0.14,0.86],[0.2,0.85],[0.2,0.77],[1,0.02]],
      h: 5,
      thick: 0.6,
      out: 0.08
    },
    { t: 'box', at: [-0.55,0.15,-12.78], size: [4.6,2.9,0.08], slot: 'glass', bars: false },
    { t: 'box', at: [-2.85,0.15,-12.85], size: [0.1,2.9,0.08], color: 'dedcd4', slot: 'paint' },
    { t: 'box', at: [-1.7,0.15,-12.85], size: [0.1,2.9,0.08], color: 'dedcd4', slot: 'paint' },
    { t: 'box', at: [-0.55,0.15,-12.85], size: [0.1,2.9,0.08], color: 'dedcd4', slot: 'paint' },
    { t: 'box', at: [0.6,0.15,-12.85], size: [0.1,2.9,0.08], color: 'dedcd4', slot: 'paint' },
    { t: 'box', at: [1.75,0.15,-12.85], size: [0.1,2.9,0.08], color: 'dedcd4', slot: 'paint' },
    { t: 'box', at: [-0.55,2.35,-12.85], size: [4.6,0.09,0.09], color: 'dedcd4', slot: 'paint' },
    { t: 'box', at: [-0.55,3.05,-12.9], size: [8.4,1.75,0.3], color: 'c6bda6', slot: 'trim' },
    { t: 'sheet', faces: [[[-4.75,4.8,-13.04],[3.65,4.8,-13.04],[-0.55,5.55,-13.04]]], color: 'c6bda6', slot: 'trim' },
    {
      t: 'sign',
      at: [-0.55,-13.08],
      deg: 180,
      y: 3.35,
      h: 0.52,
      text: 'NORTH DAKOTA\nMUSEUM OF ART',
      color: '6d6759',
      w: 7.8
    },
    { t: 'window', at: [-0.55,-12.74], deg: 180, y: 6, w: 2.6, h: 1.9, head: 'round', lights: [3,2] },
    { t: 'box', at: [-0.55,11.1,-12.82], size: [0.9,0.9,0.14], color: 'cfc5ae', slot: 'trim' },
    { t: 'window', at: [-4.6,-12.74], deg: 180, y: 5.4, w: 1.2, h: 1.8 },
    { t: 'window', at: [3.5,-12.74], deg: 180, y: 5.4, w: 1.2, h: 1.8 },
    { t: 'steps', at: [-0.55,-13.6], deg: 180, n: 2, w: 6, h: 0.3, out: 0.9 },
    { t: 'box', at: [-0.2,11.5,0], size: [32,0.5,1.5], color: 'e2e2de', slot: 'roof' }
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
