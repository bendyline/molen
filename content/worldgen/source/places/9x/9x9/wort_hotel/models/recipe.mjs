// Wort Hotel: The Wort Hotel in Jackson: a two-storey Tudor Revival brick inn with a long steep shingle roof, two tall front gables with timbering, half-timbered ends and black entrance awnings.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'wort_hotel',
  title: 'Wort Hotel',
  anchor: [-110.76336041,43.47995958],
  heading: 90,
  description: 'The Wort Hotel in Jackson: a two-storey Tudor Revival brick inn with a long steep shingle roof, two tall front gables with timbering, half-timbered ends and black entrance awnings.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '9a5a45', trim: '4a372a', base: '6e5a4c', roof: '897a66', wall2: 'd9cfb8', glass: '2c3234', door: '2a201a' },
  mat: { wall: 'brick', wall2: 'stucco', roof: 'shingle_cedar', trim: 'wood_painted_lap' },
  masses: [
    {
      of: { ring: [[-28.6,20.3],[28.3,20.3],[28.3,0.2],[-28.6,0.2]] },
      h: 6.3,
      floors: 2,
      face: { bay: 3.6, w: 1.6, h: 0.55, lights: [3,2], surround: 'flat', trim: 'd9cfb8' },
      courses: [1],
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 34, dir: 0, over: 0.8, gableColor: 'd9cfb8' }
    },
    {
      of: { ring: [[-28.6,0.2],[28.3,0.2],[28.3,-20.9],[-28.6,-20.9]] },
      y: 0.02,
      h: 6.25,
      floors: 2,
      face: { bay: 3.6, w: 1.6, h: 0.55, lights: [3,2], surround: 'flat', trim: 'd9cfb8' },
      courses: [1],
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 27, dir: 0, over: 0.6, gableColor: 'd9cfb8' }
    },
    {
      of: { ring: [[-17.8,23.3],[-8.2,23.3],[-8.2,12],[-17.8,12]] },
      y: 0.02,
      h: 6.3,
      floors: 2,
      face: { bay: 3, w: 1.6, h: 0.55, lights: [3,2] },
      roof: { type: 'gable', pitch: 49, dir: 90, over: 0.5 }
    },
    {
      of: { ring: [[3.2,23.32],[12.8,23.32],[12.8,12],[3.2,12]] },
      y: 0.02,
      h: 6.3,
      floors: 2,
      face: { bay: 3, w: 1.6, h: 0.55, lights: [3,2] },
      roof: { type: 'gable', pitch: 49, dir: 90, over: 0.5 }
    },
    {
      of: { ring: [[-28.7,21],[-21.7,21],[-21.7,14],[-28.7,14]] },
      y: 3.2,
      h: 3.1,
      floors: 1,
      slot: 'wall2',
      face: { bay: 1.8, w: 0.9, h: 0.55, frame: '4a372a' },
      pilasters: { bay: 1.7, w: 0.22, d: 0.1, y: 0, under: 0, caps: false, color: '4a372a' },
      base: false,
      roof: { type: 'gable', pitch: 45, dir: 90, over: 0.4 }
    },
    {
      of: { ring: [[21.4,21.02],[28.4,21.02],[28.4,14],[21.4,14]] },
      y: 3.2,
      h: 3.1,
      floors: 1,
      slot: 'wall2',
      face: { bay: 1.8, w: 0.9, h: 0.55, frame: '4a372a' },
      pilasters: { bay: 1.7, w: 0.22, d: 0.1, y: 0, under: 0, caps: false, color: '4a372a' },
      base: false,
      roof: { type: 'gable', pitch: 45, dir: 90, over: 0.4 }
    }
  ],
  parts: [
    {
      t: 'rods',
      color: '3b2b20',
      lines: [
        [[-15.2,6.3,23.42],[-15.2,8.683333333333334,23.42],0.1],
        [[-13,6.3,23.42],[-13,10.7,23.42],0.1],
        [[-10.8,6.3,23.42],[-10.8,8.683333333333334,23.42],0.1],
        [[-17.4,6.35,23.42],[-8.6,6.35,23.42],0.14],
        [[-15.3,8.2,23.42],[-10.7,8.2,23.42],0.1],
        [[-17.7,6.3,23.42],[-13,11.6,23.42],0.18],
        [[-8.3,6.3,23.42],[-13,11.6,23.42],0.18],
        [[5.8,6.3,23.42],[5.8,8.683333333333334,23.42],0.1],
        [[8,6.3,23.42],[8,10.7,23.42],0.1],
        [[10.2,6.3,23.42],[10.2,8.683333333333334,23.42],0.1],
        [[3.5999999999999996,6.35,23.42],[12.4,6.35,23.42],0.14],
        [[5.7,8.2,23.42],[10.3,8.2,23.42],0.1],
        [[3.3,6.3,23.42],[8,11.6,23.42],0.18],
        [[12.7,6.3,23.42],[8,11.6,23.42],0.18]
      ]
    },
    { t: 'door', mass: 2, edge: 0, w: 2.4, h: 2.7, surround: 'flat' },
    { t: 'door', mass: 3, edge: 0, w: 2.4, h: 2.7, surround: 'flat' },
    { t: 'canopy', mass: 2, edge: 0, w: 4.6, depth: 1.8, y: 2.9, color: '1f1c1a' },
    { t: 'canopy', mass: 3, edge: 0, w: 4.6, depth: 1.8, y: 2.9, color: '1f1c1a' },
    { t: 'chimneys', at: [[-22,-4,14,1.4,1],[20,-4,14,1.4,1]], color: '8a4f3c' }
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
