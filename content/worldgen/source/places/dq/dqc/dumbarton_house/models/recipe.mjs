// Dumbarton House: Dumbarton House in Georgetown: a Federal red brick house with a gray metal hip roof, a central pediment over an arched window, a white porch on four columns, two bowed bays at the back and lower brick wings on both sides.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'dumbarton_house',
  title: 'Dumbarton House',
  anchor: [-77.05577008,38.91085551],
  heading: 0,
  description: 'Dumbarton House in Georgetown: a Federal red brick house with a gray metal hip roof, a central pediment over an arched window, a white porch on four columns, two bowed bays at the back and lower brick wings on both sides.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 1,
  tone: { wall: '98564a', trim: 'e6e2d6', roof: '7f8a8c', base: 'aaa294', glass: '2d3740', door: 'e6e2d6' },
  mat: { wall: 'brick', roof: 'metal_standing_seam', trim: 'stone_limestone' },
  masses: [
    {
      of: {
        ring: [[-16.6,-6.4],[-16.6,6.6],[2.6,5.9],[2.6,-2.7],[-0.4,-2.7],[-0.6,-6.6],[-2.7,-8],[-5,-8.3],[-6.4,-7.6],[-7.4,-6.4],[-10.2,-6.4],[-11.8,-8],[-13.9,-8.3],[-15.5,-7.6],[-16.2,-6.4]]
      },
      h: 8.6,
      floors: [4.5,4.1],
      face: { style: 'georgian', bay: 3.5, w: 1.3, h: 0.66, lights: [3,4], surround: 'lintel', frame: 'eeeade', edge: 0.6 },
      faces: {
        "1": {
          style: 'georgian',
          n: 5,
          w: 1.35,
          h: 0.66,
          lights: [3,4],
          surround: 'lintel',
          frame: 'eeeade',
          skip: [2],
          edge: 0.5
        }
      },
      base: { h: 0.9, out: 0.1 },
      courses: [1],
      cornice: 'classical',
      corniceColor: 'e6e2d6',
      dentils: true,
      roof: { type: 'hip', pitch: 27, over: 0.4 }
    },
    {
      of: { rect: [-21.2,2.3,9.2,8.2,0] },
      h: 5.2,
      floors: 1,
      face: { style: 'georgian', bay: 3.6, w: 1.2, h: 0.52, frame: 'eeeade' },
      base: { h: 0.6, out: 0.08 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 28, dir: 0, over: 0.3 }
    },
    {
      of: { rect: [5.8,0.7,6.6,9.6,0] },
      h: 4.8,
      floors: 1,
      face: { style: 'arched', n: 1, w: 1.4, h: 0.65, frame: 'eeeade', surround: 'arch' },
      base: { h: 0.6, out: 0.08 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 24, dir: 0, over: 0.25 }
    },
    {
      of: { rect: [17.6,0.3,17,12.8,0] },
      h: 6.4,
      floors: 2,
      face: { style: 'georgian', bay: 3.8, w: 1.15, h: 0.58, frame: 'eeeade', surround: 'lintel' },
      base: { h: 0.7, out: 0.08 },
      cornice: 'eaves',
      corniceColor: 'e6e2d6',
      roof: { type: 'gable', pitch: 30, dir: 0, over: 0.35 }
    }
  ],
  parts: [
    { t: 'gable', mass: 0, edge: 1, x: 8.1, w: 7.4, h: 0.1, rise: 2.2, out: 0.25, trim: 'e6e2d6' },
    { t: 'rose', mass: 0, edge: 1, x: 8.1, y: 9.45, r: 0.5, petals: 8, trim: 'eeeade' },
    {
      t: 'window',
      edge: 1,
      x: 8.1,
      y: 5.2,
      w: 1.7,
      h: 2.9,
      head: 'round',
      surround: 'arch',
      frame: 'eeeade',
      lights: [4,5]
    },
    { t: 'door', edge: 1, x: 8.1, y: 0.9, w: 2.1, h: 3, head: 'round', surround: 'arch', color: 'eeeade', lights: [2,3] },
    { t: 'box', at: [-8.6,0,7.9], size: [4.8,0.9,3], color: 'aaa294' },
    { t: 'column', at: [-10.6,8.8], y: 0.9, h: 3.4, r: 0.17, color: 'f0ede3' },
    { t: 'column', at: [-9.85,8.8], y: 0.9, h: 3.4, r: 0.17, color: 'f0ede3' },
    { t: 'column', at: [-7.35,8.8], y: 0.9, h: 3.4, r: 0.17, color: 'f0ede3' },
    { t: 'column', at: [-6.6,8.8], y: 0.9, h: 3.4, r: 0.17, color: 'f0ede3' },
    { t: 'box', at: [-8.6,4.3,7.85], size: [4.9,0.55,2.9], color: 'ece8dd' },
    { t: 'box', at: [-8.6,4.85,7.9], size: [5.2,0.16,3.1], color: 'e6e2d6' },
    { t: 'steps', edge: 1, x: 8.1, w: 3, n: 5, h: 0.9, out: 0.32 },
    { t: 'box', at: [-8.6,0,9.8], size: [3.2,0.6,0.5], color: 'a09688' },
    { t: 'box', at: [-8.6,0,10.3], size: [3.2,0.3,0.5], color: 'a09688' },
    { t: 'chimneys', at: [[-15.2,0,13.4,0.9,1.5],[1.2,0,13.4,0.9,1.5]], color: '8a4c42' }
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
