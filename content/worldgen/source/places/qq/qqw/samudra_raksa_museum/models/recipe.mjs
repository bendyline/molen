// Samudra Raksa Museum: The Samudra Raksa ship museum beside Borobudur: a large white hall under broad dark tiled Javanese roofs with a steep crown, entered under a gabled pavilion with black posts and a glazed front.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'samudra_raksa_museum',
  title: 'Samudra Raksa Museum',
  anchor: [110.20336958,-7.60476265],
  heading: -90,
  description: 'The Samudra Raksa ship museum beside Borobudur: a large white hall under broad dark tiled Javanese roofs with a steep crown, entered under a gabled pavilion with black posts and a glazed front.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 0,
  tone: { wall: 'e4ded0', trim: '2e2622', roof: '453c38', base: '6f6a64', glass: '3c4a4e', door: '2e2622' },
  mat: { wall: 'plaster_lime', roof: 'tile_ceramic' },
  masses: [
    {
      of: { rect: [13.3,0.2,39.4,33.4,0] },
      h: 5.6,
      floors: 1,
      face: { style: 'modern', bay: 4.4, w: 2.4, h: 0.5, frame: '2e2622' },
      base: { h: 0.7, out: 0.2 },
      cornice: 'none',
      roof: { type: 'hip', pitch: 27, over: 1.6 }
    },
    {
      of: { rect: [13.3,0.2,18,12,0] },
      y: 9,
      h: 2.4,
      floors: 1,
      face: { style: 'ribbon', h: 0.5, frame: '2e2622' },
      color: '3a2e28',
      base: false,
      cornice: 'none',
      roof: { type: 'irimoya', pitch: 38, over: 1.4, gablet: 0.55, dir: 0, gableColor: '3a2e28' }
    },
    {
      of: { rect: [-20,-8.9,27.2,14.8,0] },
      y: 0.02,
      h: 4.6,
      floors: 1,
      face: 'blank',
      faces: {
        "1": { style: 'modern', bay: 3.6, w: 2, h: 0.5, frame: '2e2622' },
        "3": { style: 'curtain', bay: 2.4, h: 0.7, frame: '2e2622' }
      },
      base: { h: 0.5, out: 0.1 },
      cornice: 'none',
      roof: { type: 'irimoya', pitch: 30, over: 1.8, gablet: 0.62, dir: 0, gableColor: '4a362a', verge: 'board' }
    }
  ],
  parts: [
    { t: 'bands', mass: 2, ys: [3.3], h: 0.35, out: 0.08, color: '2e2622' },
    {
      t: 'window',
      mass: 2,
      edge: 3,
      u: 0.19594594594594597,
      y: 3.75,
      w: 3.2,
      h: 0.75,
      head: 'flat',
      frame: '2e2622',
      lights: [6,1]
    },
    { t: 'window', mass: 2, edge: 3, u: 0.5, y: 3.75, w: 3.2, h: 0.75, head: 'flat', frame: '2e2622', lights: [6,1] },
    {
      t: 'window',
      mass: 2,
      edge: 3,
      u: 0.8040540540540541,
      y: 3.75,
      w: 3.2,
      h: 0.75,
      head: 'flat',
      frame: '2e2622',
      lights: [6,1]
    },
    { t: 'box', at: [-33.95,0,-15.6], size: [0.55,3.4,0.55], color: '1f1b1a' },
    { t: 'box', at: [-33.95,0,-11.5], size: [0.55,3.4,0.55], color: '1f1b1a' },
    { t: 'box', at: [-33.95,0,-6.3], size: [0.55,3.4,0.55], color: '1f1b1a' },
    { t: 'box', at: [-33.95,0,-2.2], size: [0.55,3.4,0.55], color: '1f1b1a' },
    {
      t: 'sign',
      mass: 2,
      edge: 3,
      text: 'MUSEUM SAMUDRARAKSA',
      h: 0.55,
      y: 2.85,
      w: 10,
      color: 'e0b0a0',
      board: '5a2a26'
    },
    { t: 'door', mass: 2, edge: 3, w: 2.6, h: 2.6, color: '33424a' },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'b8a070',
      faces: [
        [[-30.84,7.1,-8.3],[-30.84,7.4,-8.38],[-30.84,7.62,-8.6],[-30.84,7.7,-8.9],[-30.84,7.62,-9.2],[-30.84,7.4,-9.42],[-30.84,7.1,-9.5],[-30.84,6.8,-9.42],[-30.84,6.58,-9.2],[-30.84,6.5,-8.9],[-30.84,6.58,-8.6],[-30.84,6.8,-8.38]]
      ]
    },
    { t: 'steps', mass: 2, edge: 3, w: 9, n: 3, h: 0.5, out: 2.2 }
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
