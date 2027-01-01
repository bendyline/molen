// The Cobweb Palace: Abe Warner’s Cobweb Palace on the North Beach waterfront: a long weathered two-storey plank building with a flat roof and bracketed cornice, a row of sash windows upstairs, a wide open doorway, paned shop windows and plank doors below, on a boardwalk, with a board fence beside it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'the_cobweb_palace',
  title: 'The Cobweb Palace',
  anchor: [-122.413668,37.809141],
  heading: 25,
  description: 'Abe Warner’s Cobweb Palace on the North Beach waterfront: a long weathered two-storey plank building with a flat roof and bracketed cornice, a row of sash windows upstairs, a wide open doorway, paned shop windows and plank doors below, on a boardwalk, with a board fence beside it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '76695a', trim: '9a8d78', roof: '5a544c', door: '5e5040', glass: '2a2d2c', base: '5b5146' },
  mat: { wall: 'wood_painted_lap', roof: 'membrane', trim: 'wood_vertical' },
  masses: [
    {
      of: { rect: [0,0,17,9,0] },
      h: 7.6,
      floors: [3.6,4],
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.25 }
    }
  ],
  parts: [
    {
      t: 'window',
      at: [-6.2,4.56],
      deg: 0,
      y: 4.55,
      w: 1.15,
      h: 1.85,
      head: 'flat',
      lights: [2,3],
      frame: '9a8d78',
      surround: true
    },
    {
      t: 'window',
      at: [-3.6,4.56],
      deg: 0,
      y: 4.55,
      w: 1.15,
      h: 1.85,
      head: 'flat',
      lights: [2,3],
      frame: '9a8d78',
      surround: true
    },
    {
      t: 'window',
      at: [-1,4.56],
      deg: 0,
      y: 4.55,
      w: 1.15,
      h: 1.85,
      head: 'flat',
      lights: [2,3],
      frame: '9a8d78',
      surround: true
    },
    {
      t: 'window',
      at: [1.4,4.56],
      deg: 0,
      y: 4.55,
      w: 1.15,
      h: 1.85,
      head: 'flat',
      lights: [2,3],
      frame: '9a8d78',
      surround: true
    },
    {
      t: 'window',
      at: [3.6,4.56],
      deg: 0,
      y: 4.55,
      w: 1.15,
      h: 1.85,
      head: 'flat',
      lights: [2,3],
      frame: '9a8d78',
      surround: true
    },
    {
      t: 'window',
      at: [5.2,4.56],
      deg: 0,
      y: 4.55,
      w: 1.15,
      h: 1.85,
      head: 'flat',
      lights: [2,3],
      frame: '9a8d78',
      surround: true
    },
    {
      t: 'window',
      at: [6.8,4.56],
      deg: 0,
      y: 4.55,
      w: 1.15,
      h: 1.85,
      head: 'flat',
      lights: [2,3],
      frame: '9a8d78',
      surround: true
    },
    { t: 'window', mass: 0, edge: 3, x: 1.1, y: 4.55, w: 1, h: 1.7, lights: [2,3], head: 'flat' },
    { t: 'window', mass: 0, edge: 3, x: 4.6, y: 4.55, w: 1, h: 1.7, lights: [2,3], head: 'flat' },
    { t: 'window', mass: 0, edge: 3, x: 7.6, y: 4.55, w: 1, h: 1.7, lights: [2,3], head: 'flat' },
    { t: 'window', at: [-6,-4.55], deg: 180, y: 4.6, w: 1.1, h: 1.7, head: 'flat', lights: [2,3], frame: '9a8d78' },
    { t: 'window', at: [-2,-4.55], deg: 180, y: 4.6, w: 1.1, h: 1.7, head: 'flat', lights: [2,3], frame: '9a8d78' },
    { t: 'window', at: [2,-4.55], deg: 180, y: 4.6, w: 1.1, h: 1.7, head: 'flat', lights: [2,3], frame: '9a8d78' },
    { t: 'window', at: [6,-4.55], deg: 180, y: 4.6, w: 1.1, h: 1.7, head: 'flat', lights: [2,3], frame: '9a8d78' },
    { t: 'window', mass: 0, edge: 1, x: 2.5, y: 4.55, w: 1, h: 1.7, lights: [2,3], head: 'flat' },
    { t: 'window', mass: 0, edge: 1, x: 6.5, y: 4.55, w: 1, h: 1.7, lights: [2,3], head: 'flat' },
    { t: 'box', at: [-6,0.3,4.5], size: [2.9,2.75,0.08], color: '14100c', deg: 0 },
    { t: 'window', at: [-2.55,4.56], deg: 0, y: 0.55, w: 2.7, h: 2.3, head: 'flat', lights: [4,4], frame: '9a8d78' },
    { t: 'door', at: [0.3,4.55], deg: 0, w: 1.1, h: 2.9, color: '15110d' },
    { t: 'window', at: [1.8,4.56], deg: 0, y: 0.55, w: 1.5, h: 2.3, head: 'flat', lights: [4,4], frame: '9a8d78' },
    { t: 'window', at: [3.9,4.56], deg: 0, y: 0.55, w: 1.7, h: 2.3, head: 'flat', lights: [4,4], frame: '9a8d78' },
    { t: 'window', at: [5.75,4.56], deg: 0, y: 0.55, w: 1.3, h: 2.3, head: 'flat', lights: [4,4], frame: '9a8d78' },
    { t: 'door', at: [7.45,4.55], deg: 0, w: 1, h: 2.8, color: '2a2119' },
    { t: 'box', at: [0,3.45,4.72], size: [17.3,0.22,0.45], color: '8a7a66', deg: 0 },
    { t: 'box', at: [0,7.55,4.82], size: [17.8,0.3,0.75], color: '8a7a66', deg: 0 },
    { t: 'box', at: [0,7.85,4.75], size: [17.6,0.14,0.55], color: '4e463c', deg: 0 },
    { t: 'box', at: [-8.4,7.25,4.68], size: [0.14,0.3,0.36], color: '4e463c', deg: 0, near: 2 },
    { t: 'box', at: [-7.4670000000000005,7.25,4.68], size: [0.14,0.3,0.36], color: '4e463c', deg: 0, near: 2 },
    { t: 'box', at: [-6.534000000000001,7.25,4.68], size: [0.14,0.3,0.36], color: '4e463c', deg: 0, near: 2 },
    { t: 'box', at: [-5.601,7.25,4.68], size: [0.14,0.3,0.36], color: '4e463c', deg: 0, near: 2 },
    { t: 'box', at: [-4.668,7.25,4.68], size: [0.14,0.3,0.36], color: '4e463c', deg: 0, near: 2 },
    { t: 'box', at: [-3.7350000000000003,7.25,4.68], size: [0.14,0.3,0.36], color: '4e463c', deg: 0, near: 2 },
    { t: 'box', at: [-2.8019999999999996,7.25,4.68], size: [0.14,0.3,0.36], color: '4e463c', deg: 0, near: 2 },
    { t: 'box', at: [-1.8689999999999998,7.25,4.68], size: [0.14,0.3,0.36], color: '4e463c', deg: 0, near: 2 },
    { t: 'box', at: [-0.9359999999999999,7.25,4.68], size: [0.14,0.3,0.36], color: '4e463c', deg: 0, near: 2 },
    { t: 'box', at: [-0.0030000000000001137,7.25,4.68], size: [0.14,0.3,0.36], color: '4e463c', deg: 0, near: 2 },
    { t: 'box', at: [0.9299999999999997,7.25,4.68], size: [0.14,0.3,0.36], color: '4e463c', deg: 0, near: 2 },
    { t: 'box', at: [1.8629999999999995,7.25,4.68], size: [0.14,0.3,0.36], color: '4e463c', deg: 0, near: 2 },
    { t: 'box', at: [2.796000000000001,7.25,4.68], size: [0.14,0.3,0.36], color: '4e463c', deg: 0, near: 2 },
    { t: 'box', at: [3.729000000000001,7.25,4.68], size: [0.14,0.3,0.36], color: '4e463c', deg: 0, near: 2 },
    { t: 'box', at: [4.662000000000001,7.25,4.68], size: [0.14,0.3,0.36], color: '4e463c', deg: 0, near: 2 },
    { t: 'box', at: [5.595000000000001,7.25,4.68], size: [0.14,0.3,0.36], color: '4e463c', deg: 0, near: 2 },
    { t: 'box', at: [6.5280000000000005,7.25,4.68], size: [0.14,0.3,0.36], color: '4e463c', deg: 0, near: 2 },
    { t: 'box', at: [7.461,7.25,4.68], size: [0.14,0.3,0.36], color: '4e463c', deg: 0, near: 2 },
    { t: 'box', at: [8.394,7.25,4.68], size: [0.14,0.3,0.36], color: '4e463c', deg: 0, near: 2 },
    { t: 'box', at: [-8.4,0,4.58], size: [0.18,3.4,0.16], color: '8a7a66', deg: 0, near: 1 },
    { t: 'box', at: [-6.300000000000001,0,4.58], size: [0.18,3.4,0.16], color: '8a7a66', deg: 0, near: 1 },
    { t: 'box', at: [-4.2,0,4.58], size: [0.18,3.4,0.16], color: '8a7a66', deg: 0, near: 1 },
    { t: 'box', at: [-2.0999999999999996,0,4.58], size: [0.18,3.4,0.16], color: '8a7a66', deg: 0, near: 1 },
    { t: 'box', at: [0,0,4.58], size: [0.18,3.4,0.16], color: '8a7a66', deg: 0, near: 1 },
    { t: 'box', at: [2.0999999999999996,0,4.58], size: [0.18,3.4,0.16], color: '8a7a66', deg: 0, near: 1 },
    { t: 'box', at: [4.200000000000001,0,4.58], size: [0.18,3.4,0.16], color: '8a7a66', deg: 0, near: 1 },
    { t: 'box', at: [6.300000000000001,0,4.58], size: [0.18,3.4,0.16], color: '8a7a66', deg: 0, near: 1 },
    { t: 'box', at: [8.4,0,4.58], size: [0.18,3.4,0.16], color: '8a7a66', deg: 0, near: 1 },
    { t: 'wall', path: [[8.6,4.2],[14.5,4.2]], h: 3.1, thick: 0.2, color: '80725f', ragged: 0.08 },
    { t: 'box', at: [-1.5,0,6.1], size: [21,0.22,3], color: '8d7d66', deg: 0 },
    { t: 'rods', color: '453b30', lines: [[[7.6,7.7,3],[8.2,10.4,3],0.08]] }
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
