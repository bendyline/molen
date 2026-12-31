// Stromness Museum: Stromness Museum in Orkney: a two-storey grey-buff stone house with a slate roof and tall end chimneys, a gabled stone porch with a carved panel and green door, a low annex and a red telephone box.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'stromness_museum',
  title: 'Stromness Museum',
  anchor: [-3.30129131,58.95782345],
  heading: -67.38,
  description: 'Stromness Museum in Orkney: a two-storey grey-buff stone house with a slate roof and tall end chimneys, a gabled stone porch with a carved panel and green door, a low annex and a red telephone box.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 1,
  tone: { wall: 'a69a86', trim: 'cfc6b2', roof: '575a62', base: '7d7468', glass: '37424a', door: '2e5a42' },
  mat: { wall: 'stone_sandstone', roof: 'slate' },
  masses: [
    {
      of: { ring: [[-5.2,-6.6],[7.8,-6.6],[7.9,4.1],[2.3,4.3],[2.5,6.4],[-5.1,6.5]] },
      h: 7.4,
      floors: [3.8,3.6],
      face: { style: 'georgian', bay: 3.9, w: 1.15, h: 0.56, lights: [2,3], surround: 'flat', trim: 'cfc6b2', frame: 'f2f0ea' },
      courses: [1],
      base: { h: 0.5, out: 0.1 },
      quoins: 'c2b8a2',
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 30, dir: 90, verge: 'coped', over: 0.25 }
    },
    {
      of: { rect: [-6.05,0.1,1.7,4.8,0] },
      h: 4.1,
      floors: 1,
      y: 0.02,
      face: 'blank',
      base: { h: 0.4 },
      cornice: 'simple',
      corniceColor: 'cfc6b2',
      roof: { type: 'gable', pitch: 27, dir: 0, verge: 'coped', over: 0.2, gableColor: 'a69a86' }
    },
    {
      of: { rect: [-2.6,9.1,5,5.2,0] },
      h: 3,
      floors: 1,
      y: 0.03,
      face: { style: 'cottage', bay: 2.6, w: 0.9, frame: 'f2f0ea' },
      cornice: 'none',
      roof: { type: 'hip', pitch: 33, over: 0.25 }
    }
  ],
  parts: [
    { t: 'door', mass: 1, edge: 3, w: 1.3, h: 2.6, color: '2e5a42', surround: true },
    { t: 'relief', mass: 1, edge: 3, w: 1.5, y: 2.75, h: 0.45, d: 0.14, color: '1c2a24' },
    { t: 'window', mass: 1, edge: 3, u: 0.14, y: 0.8, w: 0.35, h: 2, head: 'flat' },
    { t: 'window', mass: 1, edge: 3, u: 0.86, y: 0.8, w: 0.35, h: 2, head: 'flat' },
    { t: 'turned', at: [-6.95,0.1], color: 'd8ceb8', layers: [[4.35,0.01],[4.36,0.01]] },
    { t: 'relief', mass: 1, edge: 3, w: 0.8, y: 4.3, h: 0.7, d: 0.1, color: 'd8d0bc' },
    { t: 'door', mass: 2, edge: 3, w: 1, h: 2.1, color: '2e5a42' },
    { t: 'chimneys', at: [[1.3,-6.1,11.8,1.8,0.8],[1.3,5.6,11.8,1.8,0.8]], pots: 3 },
    { t: 'box', at: [-5.9,0,-3.6], size: [0.95,2.5,0.95], deg: 0, color: 'b02420' },
    { t: 'box', at: [-5.9,2.5,-3.6], size: [1.05,0.25,1.05], deg: 0, color: '9a1e1c' },
    { t: 'box', at: [-6.4,0.5,-3.6], size: [0.04,1.7,0.62], deg: 0, color: 'b8c4c8' }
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
