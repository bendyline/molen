// Lauren Rogers Museum of Art: The Lauren Rogers Museum of Art in Laurel: a red brick museum with a central pavilion under a low gray-green slate hip roof, fronted by a tall colonnade of slender pale columns, between lower flat-parapeted brick wings.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'lauren_rogers_museum_of_art',
  title: 'Lauren Rogers Museum of Art',
  anchor: [-89.1307102,31.6965456],
  heading: 0,
  description: 'The Lauren Rogers Museum of Art in Laurel: a red brick museum with a central pavilion under a low gray-green slate hip roof, fronted by a tall colonnade of slender pale columns, between lower flat-parapeted brick wings.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 0,
  tone: { wall: '96604c', trim: 'd8cfbb', roof: '6f8079', base: 'bcb19c', glass: '2b343c', door: '3a2a22' },
  mat: { wall: 'brick', roof: 'slate', base: 'stone_limestone', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [0,0,17.6,11,270] },
      h: 7.4,
      floors: 1,
      face: { style: 'georgian', n: 2, w: 1.3, h: 0.46, sillAt: 0.18, surround: 'lintel', frame: 'e6dfcc' },
      faces: {
        "0": {
          style: 'georgian',
          n: 5,
          w: 1.35,
          h: 0.46,
          sillAt: 0.2,
          lights: [2,3],
          surround: 'lintel',
          frame: 'e6dfcc',
          skip: [2],
          edge: 0.5
        }
      },
      base: { h: 0.6, out: 0.1 },
      quoins: 'c6b9a0',
      cornice: 'classical',
      corniceScale: 1.4,
      roof: { type: 'hip', pitch: 26, over: 0.4 }
    },
    {
      of: { rect: [0.7,-13.9,10.4,9.6,270] },
      h: 5.4,
      floors: 1,
      face: { style: 'georgian', bay: 3.2, w: 1.15, h: 0.5, sillAt: 0.22, surround: 'lintel', frame: 'e6dfcc' },
      base: { h: 0.6, out: 0.1 },
      quoins: 'c6b9a0',
      courses: true,
      cornice: 'band',
      corniceColor: 'd8cfbb',
      roof: { type: 'flat', parapet: 0.8, coping: true }
    },
    {
      of: { rect: [0.7,13.9,10.4,9.6,270] },
      h: 5.4,
      floors: 1,
      face: { style: 'georgian', bay: 3.2, w: 1.15, h: 0.5, sillAt: 0.22, surround: 'lintel', frame: 'e6dfcc' },
      base: { h: 0.6, out: 0.1 },
      quoins: 'c6b9a0',
      courses: true,
      cornice: 'band',
      corniceColor: 'd8cfbb',
      roof: { type: 'flat', parapet: 0.8, coping: true }
    },
    {
      of: { rect: [13,0,24,15,270] },
      y: 0.02,
      h: 6,
      floors: 1,
      face: { style: 'georgian', bay: 4.5, w: 1.2, h: 0.46, surround: 'lintel' },
      base: { h: 0.6, out: 0.1 },
      cornice: 'band',
      corniceColor: 'd8cfbb',
      roof: { type: 'gable', pitch: 22, dir: 90, over: 0.3 }
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 0, w: 1.7, h: 3.3, hood: 'pediment', surround: 'arch' },
    { t: 'column', at: [-8.2,-8.3], y: 0.35, h: 5.9, r: 0.24, color: 'e9e3d2' },
    { t: 'column', at: [-8.2,-7.2], y: 0.35, h: 5.9, r: 0.24, color: 'e9e3d2' },
    { t: 'column', at: [-8.2,-4.4], y: 0.35, h: 5.9, r: 0.24, color: 'e9e3d2' },
    { t: 'column', at: [-8.2,-3.3], y: 0.35, h: 5.9, r: 0.24, color: 'e9e3d2' },
    { t: 'column', at: [-8.2,-1.75], y: 0.35, h: 5.9, r: 0.24, color: 'e9e3d2' },
    { t: 'column', at: [-8.2,1.75], y: 0.35, h: 5.9, r: 0.24, color: 'e9e3d2' },
    { t: 'column', at: [-8.2,3.3], y: 0.35, h: 5.9, r: 0.24, color: 'e9e3d2' },
    { t: 'column', at: [-8.2,4.4], y: 0.35, h: 5.9, r: 0.24, color: 'e9e3d2' },
    { t: 'column', at: [-8.2,7.2], y: 0.35, h: 5.9, r: 0.24, color: 'e9e3d2' },
    { t: 'column', at: [-8.2,8.3], y: 0.35, h: 5.9, r: 0.24, color: 'e9e3d2' },
    { t: 'box', at: [-7,0,0], size: [3.4,0.35,18.2], color: 'bcb19c' },
    { t: 'box', at: [-6.9,6.2,0], size: [3.6,1.2,17.8], color: 'dbd3bf' },
    { t: 'box', at: [-6.95,7.4,0], size: [4.1,0.24,18.3], color: 'e3dcc9' },
    { t: 'box', at: [-19,0,0], size: [20,0.08,2.2], color: 'bdb5a6' },
    { t: 'chimneys', at: [[10,6,10.5,0.8,1]], color: '96604c' }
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
