// Hereford Museum and Art Gallery: Hereford Museum and Art Gallery on Broad Street, a Victorian Gothic front of tawny and dark stone: a pointed arcade on the pavement, two storeys of arched windows and a row of small gables, with a tall chimney at one side.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'hereford_museum_and_art_gallery',
  title: 'Hereford Museum and Art Gallery',
  anchor: [-2.71771995,52.05475336],
  heading: -10.305,
  description: 'Hereford Museum and Art Gallery on Broad Street, a Victorian Gothic front of tawny and dark stone: a pointed arcade on the pavement, two storeys of arched windows and a row of small gables, with a tall chimney at one side.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 1,
  tone: { wall: 'a98c64', wall2: '8e5a46', trim: 'c6b28c', roof: '4d5258', base: '736250', glass: '2b343c', door: '33261c' },
  mat: { wall: 'stone_sandstone', wall2: 'brick', roof: 'slate' },
  masses: [
    {
      of: {
        ring: [[-23.91,5.73],[-4.9,5.83],[-4.86,3.59],[9.65,3.81],[9.66,5.86],[18,5.86],[18,-5.4],[11.57,-5.73],[-23.83,-6.02]]
      },
      h: 9,
      floors: 2,
      slot: 'wall2',
      face: { style: 'victorian', bay: 3.6, w: 1.2 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 36 }
    },
    {
      of: { rect: [21.1,0.2,6.4,11.2,0] },
      y: 0.02,
      h: 14.2,
      floors: [5,4.8,4.4],
      face: 'blank',
      faces: {
        "1": {
          style: 'gothic',
          bay: 2.6,
          w: 1.7,
          h: 0.66,
          lights: [2,3],
          head: 'pointed',
          surround: 'arch',
          trim: 'c6b28c',
          frame: 'd8d0bc',
          edge: 0.2,
          rows: { "0": 'blank', "2": { bay: 1.3, w: 0.8, h: 0.62, lights: [1,2] } }
        }
      },
      base: { h: 0.4, out: 0.1 },
      courses: true,
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 45, dir: 0, over: 0.2 }
    }
  ],
  parts: [
    {
      t: 'arcade',
      mass: 1,
      edge: 1,
      depth: 0.5,
      h: 4.8,
      bay: 2.8,
      w: 2.2,
      open: 4.2,
      head: 'pointed',
      thick: 0.4,
      color: 'a98c64',
      roof: 0
    },
    { t: 'window', mass: 1, edge: 1, x: 2.8, y: 0.5, w: 1.9, h: 3.3, head: 'pointed', frame: '4a3a2c', lights: [3,3] },
    { t: 'window', mass: 1, edge: 1, x: 5.6, y: 0.5, w: 1.9, h: 3.3, head: 'pointed', frame: '4a3a2c', lights: [3,3] },
    {
      t: 'window',
      mass: 1,
      edge: 1,
      x: 8.399999999999999,
      y: 0.5,
      w: 1.9,
      h: 3.3,
      head: 'pointed',
      frame: '4a3a2c',
      lights: [3,3]
    },
    { t: 'balcony', mass: 1, edge: 1, w: 8, depth: 0.6, y: 5.1 },
    { t: 'bands', mass: 1, edges: [1], ys: [5.6], h: 0.22, out: 0.08, color: '5d4c42' },
    { t: 'bands', mass: 1, edges: [1], ys: [8.2], h: 0.22, out: 0.08, color: '5d4c42' },
    { t: 'bands', mass: 1, edges: [1], ys: [11.4], h: 0.22, out: 0.08, color: '5d4c42' },
    { t: 'gable', mass: 1, edge: 1, u: 0.14, w: 2.3, h: 1.4, rise: 1.7, out: 0.12, window: true },
    { t: 'gable', mass: 1, edge: 1, u: 0.38, w: 2.3, h: 1.4, rise: 1.7, out: 0.12, window: true },
    { t: 'gable', mass: 1, edge: 1, u: 0.62, w: 2.3, h: 1.4, rise: 1.7, out: 0.12, window: true },
    { t: 'gable', mass: 1, edge: 1, u: 0.86, w: 2.3, h: 1.4, rise: 1.7, out: 0.12, window: true },
    { t: 'chimneys', at: [[23.4,4.7,22,0.9,1.2],[19,-4.6,19,1.2,0.9]], color: '8e5a46' }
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
