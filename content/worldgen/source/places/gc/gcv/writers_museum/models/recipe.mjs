// Writers' Museum: The Writers Museum in Lady Stair's House, Edinburgh: a tall narrow 17th century house of brown-grey stone with an octagonal stair tower and its domed cap, the door at its foot, crow-stepped gables and tall chimneys.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'writers_museum',
  title: 'Writers\' Museum',
  anchor: [-3.19374733,55.94969416],
  heading: 71.565,
  description: 'The Writers Museum in Lady Stair\'s House, Edinburgh: a tall narrow 17th century house of brown-grey stone with an octagonal stair tower and its domed cap, the door at its foot, crow-stepped gables and tall chimneys.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 7,
  tone: { wall: '9c8767', trim: 'bcab8a', roof: '555b63', base: '857259', glass: '2f3a42', door: '3a2a1e' },
  mat: { wall: 'stone_sandstone', roof: 'slate' },
  masses: [
    {
      of: { ring: [[-8.16,2.34],[-2.39,2.5],[-2.49,3.87],[5.91,4.03],[6.07,2.5],[8.03,2.44],[7.98,-3.2],[-7.57,-3.63]] },
      h: 11.4,
      floors: 4,
      face: { style: 'georgian', bay: 2.5, w: 0.9, h: 0.5, lights: [2,3], surround: 'flat', trim: 'bcab8a', frame: 'd8d2c2' },
      base: { h: 0.4, out: 0.08 },
      courses: [1],
      cornice: 'simple',
      roof: { type: 'gable', pitch: 45, dir: 0, verge: 'stepped', over: 0.15 }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [5.2,-3.6],
      w: 4.2,
      n: 8,
      h: 15,
      stages: [3.4,1],
      shrink: 1,
      belfry: { n: 1, w: 0.7, h: 0.45 },
      cornice: 'corbel',
      top: 'bell',
      topH: 2.6,
      topColor: '555b63',
      finial: 'vane'
    },
    { t: 'door', mass: 0, edge: 6, x: 3.6, w: 0.01, h: 0.01, y: -1 },
    { t: 'box', at: [5.2,0,-5.75], size: [1.5,2.6,0.18], color: 'bcab8a' },
    { t: 'box', at: [5.2,0,-5.86], size: [1.05,2.2,0.12], color: '2a1e16' },
    { t: 'turned', at: [7.4,-4.4], color: '9c8767', layers: [[9.4,0.25],[10.4,1],[11.5,1],[11.65,0.5]] },
    { t: 'front', mass: 0, edge: 6, x: 9.4, shape: 'stepped', w: 4.8, h: 3.4, thick: 0.5 },
    { t: 'window', mass: 0, edge: 6, x: 9.4, y: 11.8, w: 0.8, h: 1.2, head: 'flat' },
    { t: 'chimneys', at: [[-6.8,0,18.4,1,2.2],[1.4,-0.2,18.2,1.8,0.8],[7.2,0,17.4,0.9,1.8]], color: '8d7a5e' }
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
