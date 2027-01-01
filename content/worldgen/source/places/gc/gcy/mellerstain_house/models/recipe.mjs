// Mellerstain House: The Adam family’s Mellerstain: a long warm sandstone house with a tall battlemented centre, battlemented towers either side and two lower hipped wings reaching forward round the gravel forecourt.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'mellerstain_house',
  title: 'Mellerstain House',
  anchor: [-2.5613059,55.644372],
  heading: 141,
  description: 'The Adam family’s Mellerstain: a long warm sandstone house with a tall battlemented centre, battlemented towers either side and two lower hipped wings reaching forward round the gravel forecourt.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 36,
  tone: { wall: 'ab9069', trim: 'd6c6a4', roof: '666a70', base: '8c7758', glass: '2e353c', door: '46342a' },
  mat: { wall: 'stone_sandstone', roof: 'slate' },
  masses: [
    {
      of: { rect: [23.8,-18,61.4,18,0] },
      h: 12.6,
      y: 0,
      floors: 3,
      face: { style: 'georgian', bay: 3.3, w: 1.15, h: 0.62, trim: 'd8c8a6', frame: 'ece8dc', surround: 'flat' },
      courses: [1],
      cornice: 'band',
      corniceColor: 'c8b492',
      roof: { type: 'flat', parapet: 1, crenel: { w: 0.9, gap: 0.7, h: 0.7 }, coping: 'c2ac88' }
    },
    {
      of: { rect: [22,-13.6,14,20,0] },
      h: 19.4,
      y: 0.02,
      floors: [4.5,4.5,4,3.4],
      face: { style: 'georgian', bay: 3.3, w: 1.15, h: 0.62, trim: 'd8c8a6', frame: 'ece8dc', surround: 'flat' },
      courses: [1],
      cornice: 'band',
      corniceColor: 'c8b492',
      roof: { type: 'flat', parapet: 1, crenel: { w: 0.9, gap: 0.7, h: 0.7 }, coping: 'c2ac88' }
    },
    {
      of: { rect: [-1,-16,13,23,0] },
      h: 16,
      y: 0.03,
      floors: 4,
      face: { style: 'georgian', bay: 3.3, w: 1.15, h: 0.62, trim: 'd8c8a6', frame: 'ece8dc', surround: 'flat' },
      courses: [1],
      cornice: 'band',
      corniceColor: 'c8b492',
      roof: { type: 'flat', parapet: 1, crenel: { w: 0.9, gap: 0.7, h: 0.7 }, coping: 'c2ac88' }
    },
    {
      of: { rect: [44,-16,13,23,0] },
      h: 16,
      y: 0.04,
      floors: 4,
      face: { style: 'georgian', bay: 3.3, w: 1.15, h: 0.62, trim: 'd8c8a6', frame: 'ece8dc', surround: 'flat' },
      courses: [1],
      cornice: 'band',
      corniceColor: 'c8b492',
      roof: { type: 'flat', parapet: 1, crenel: { w: 0.9, gap: 0.7, h: 0.7 }, coping: 'c2ac88' }
    },
    {
      of: { rect: [61.5,4.6,22,36,0] },
      h: 8.6,
      y: 0.05,
      floors: 2,
      face: { style: 'georgian', bay: 3.3, w: 1.15, h: 0.62, trim: 'd8c8a6', frame: 'ece8dc', surround: 'flat' },
      courses: [1],
      cornice: 'classical',
      corniceColor: 'c8b492',
      roof: { type: 'hip', pitch: 27, over: 0.4 }
    },
    {
      of: { rect: [-11.5,8,21,28,0] },
      h: 8.6,
      y: 0.06,
      floors: 2,
      face: { style: 'georgian', bay: 3.3, w: 1.15, h: 0.62, trim: 'd8c8a6', frame: 'ece8dc', surround: 'flat' },
      courses: [1],
      cornice: 'classical',
      corniceColor: 'c8b492',
      roof: { type: 'hip', pitch: 27, over: 0.4 }
    },
    {
      of: { rect: [-47.5,6,51,8,0] },
      h: 4.6,
      y: 0.07,
      floors: 1,
      face: { style: 'georgian', bay: 3.3, w: 1.15, h: 0.62, trim: 'd8c8a6', frame: 'ece8dc', surround: 'flat' },
      courses: [1],
      cornice: 'eaves',
      corniceColor: 'c8b492',
      roof: { type: 'hip', pitch: 27, over: 0.4 }
    },
    {
      of: { rect: [-66,14,14,24,0] },
      h: 5.4,
      y: 0.08,
      floors: 1,
      face: { style: 'georgian', bay: 3.3, w: 1.15, h: 0.62, trim: 'd8c8a6', frame: 'ece8dc', surround: 'flat' },
      courses: [1],
      cornice: 'eaves',
      corniceColor: 'c8b492',
      roof: { type: 'hip', pitch: 27, over: 0.4 }
    }
  ],
  parts: [
    { t: 'door', mass: 1, edge: 0, w: 2.4, h: 3.8, steps: 4, hood: 'pediment', color: '46342a' },
    { t: 'boxes', slot: 'wall', at: [[15.6,0,-3.8000000000000003,1.3,20.6,1.3]] },
    { t: 'boxes', slot: 'wall', at: [[28.4,0,-3.8000000000000003,1.3,20.6,1.3]] },
    { t: 'boxes', slot: 'wall', at: [[-7,0,-4.6,1.3,17.2,1.3]] },
    { t: 'boxes', slot: 'wall', at: [[5,0,-4.6,1.3,17.2,1.3]] },
    { t: 'boxes', slot: 'wall', at: [[38,0,-4.6,1.3,17.2,1.3]] },
    { t: 'boxes', slot: 'wall', at: [[50,0,-4.6,1.3,17.2,1.3]] },
    {
      t: 'chimneys',
      at: [[10,-18,16.5,2.6,1],[34,-18,16.5,2.6,1],[61.5,-4,14.6,2.2,0.9],[61.5,14,14.6,2.2,0.9],[-11.5,0,14.6,2.2,0.9],[-11.5,16,14.6,2.2,0.9]]
    },
    { t: 'flag', at: [22,-13.6], y: 19.4, h: 6 }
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
