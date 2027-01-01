// Xiaotang Mountain Han Shrine: The Han dynasty stone shrine on Xiaotang Mountain stands inside a modern protective hall with red columns and a grey tile roof; a small white gatehouse with a red door and stone balustrades closes the court at the head of a flight of steps. The old stone shrine itself is not visible from outside.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'xiaotang_mountain_han_shrine',
  title: 'Xiaotang Mountain Han Shrine',
  anchor: [116.6014665,36.3987842],
  heading: 0,
  description: 'The Han dynasty stone shrine on Xiaotang Mountain stands inside a modern protective hall with red columns and a grey tile roof; a small white gatehouse with a red door and stone balustrades closes the court at the head of a flight of steps. The old stone shrine itself is not visible from outside.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -14.7,
    z: -17.7,
    step: 6,
    nx: 6,
    h: [-3.2,-2,-0.8,0.3,1.1,1.9,-2.9,-1.7,-0.5,0.6,1.4,2.2,-2.8,-1.7,-0.5,0.6,1.4,2.2,-2.8,-1.7,-0.5,0.6,1.4,2.2,-2.7,-1.8,-0.7,0.4,1.1,1.8,-2.7,-1.9,-1,0,0.5,1.1,-2.8,-2,-1.2,-0.5,-0.1,0.4,-3,-2.4,-1.8,-1.3,-0.8,-0.4]
  }
};

const design = {
  front: 0,
  eastern: 'cn',
  tone: {
    wall: 'd9d4c6',
    wall2: '93453a',
    trim: '93453a',
    roof: '6c6e6c',
    base: 'a39d90',
    glass: '3a2a24',
    door: '7c382e',
    gold: 'c8a550'
  },
  mat: { wall: 'plaster_lime', wall2: 'wood_painted_lap', roof: 'tile_ceramic', base: 'stone_granite' },
  masses: [
    {
      of: { rect: [0,-7,14.6,8.4,0] },
      h: 4.4,
      floors: 1,
      face: 'blank',
      base: { h: 0.6, out: 0.5, color: 'a39d90' },
      cornice: 'none',
      roof: { type: 'irimoya', pitch: 27, over: 1.3, gablet: 0.45, gableColor: '93453a' }
    },
    {
      of: { rect: [0,8.5,9,3.8,0] },
      y: 0.02,
      h: 3.6,
      floors: 1,
      face: 'blank',
      base: { h: 0.5, out: 0.2, color: 'a39d90' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 27, dir: 0, over: 0.9, gableColor: 'd9d4c6' }
    }
  ],
  parts: [
    { t: 'box', at: [-7.05,0.6,-2.6], size: [0.34,3.8,0.34], color: '93453a' },
    { t: 'box', at: [-4.5,0.6,-2.6], size: [0.34,3.8,0.34], color: '93453a' },
    { t: 'box', at: [-1.75,0.6,-2.6], size: [0.34,3.8,0.34], color: '93453a' },
    { t: 'box', at: [1.75,0.6,-2.6], size: [0.34,3.8,0.34], color: '93453a' },
    { t: 'box', at: [4.5,0.6,-2.6], size: [0.34,3.8,0.34], color: '93453a' },
    { t: 'box', at: [7.05,0.6,-2.6], size: [0.34,3.8,0.34], color: '93453a' },
    { t: 'box', at: [0,4,-2.66], size: [14.6,0.45,0.2], color: '93453a' },
    { t: 'box', at: [0,0.6,-2.78], size: [8.6,3.2,0.08], color: '7c382e' },
    { t: 'door', mass: 0, edge: 0, x: 6.5, w: 1.45, h: 2.9, color: '8a3a30' },
    { t: 'door', mass: 0, edge: 0, x: 8.1, w: 1.45, h: 2.9, color: '8a3a30' },
    { t: 'window', mass: 0, edge: 0, x: 4.199999999999999, y: 1.4, w: 2.1, h: 1.8, frame: '93453a', lights: [6,2] },
    { t: 'window', mass: 0, edge: 0, x: 10.4, y: 1.4, w: 2.1, h: 1.8, frame: '93453a', lights: [6,2] },
    { t: 'box', at: [0,4.05,-2.45], size: [3.2,0.75,0.14], color: '22201e', near: 1 },
    { t: 'box', at: [0,4.2,-2.36], size: [2.4,0.4,0.06], color: 'c8a550', near: 2 },
    { t: 'box', at: [-4.6,0,-11.95], size: [2.6,2.1,0.35], color: 'a39d90' },
    { t: 'box', at: [-2.2,0,-11.95], size: [0.8,1.6,0.35], color: 'a39d90' },
    { t: 'box', at: [-0.9,0,-11.95], size: [0.8,1.7,0.35], color: 'a39d90' },
    { t: 'box', at: [0.4,0,-11.95], size: [0.8,1.7,0.35], color: 'a39d90' },
    { t: 'box', at: [1.7,0,-11.95], size: [0.8,1.6,0.35], color: 'a39d90' },
    { t: 'box', at: [3.3,0,-11.95], size: [1.8,1.7,0.35], color: 'a39d90' },
    { t: 'box', at: [5.6,0,-11.95], size: [1.1,2.4,0.35], color: 'a39d90' },
    { t: 'door', mass: 1, edge: 0, w: 1.9, h: 2.7, color: '8a3a30' },
    { t: 'window', mass: 1, edge: 0, x: 1.5, y: 1.3, w: 1.5, h: 1.3, frame: '93453a', lights: [6,1] },
    { t: 'window', mass: 1, edge: 0, x: 7.5, y: 1.3, w: 1.5, h: 1.3, frame: '93453a', lights: [6,1] },
    { t: 'box', at: [-4.4,0.5,10.45], size: [0.24,3.05,0.2], color: '93453a' },
    { t: 'box', at: [-1.35,0.5,10.45], size: [0.24,3.05,0.2], color: '93453a' },
    { t: 'box', at: [1.35,0.5,10.45], size: [0.24,3.05,0.2], color: '93453a' },
    { t: 'box', at: [4.4,0.5,10.45], size: [0.24,3.05,0.2], color: '93453a' },
    { t: 'box', at: [0,2.85,10.52], size: [2.7,0.62,0.12], color: '22201e', near: 1 },
    { t: 'box', at: [0,2.98,10.6], size: [2,0.32,0.05], color: 'c8a550', near: 2 },
    { t: 'wall', path: [[-4.6,10],[-10.5,10]], h: 1.3, thick: 0.3, color: 'a39d90' },
    { t: 'box', at: [-4.75,0,10], size: [0.5,2.1,0.5], color: 'a39d90' },
    { t: 'wall', path: [[-10.5,10],[-10.5,-13.5]], h: 2, thick: 0.45, color: 'b2aa9a' },
    { t: 'wall', path: [[4.6,10],[10.5,10]], h: 1.3, thick: 0.3, color: 'a39d90' },
    { t: 'box', at: [4.75,0,10], size: [0.5,2.1,0.5], color: 'a39d90' },
    { t: 'wall', path: [[10.5,10],[10.5,-13.5]], h: 2, thick: 0.45, color: 'b2aa9a' },
    { t: 'wall', path: [[-10.5,-13.5],[10.5,-13.5]], h: 2.2, thick: 0.45, color: 'b2aa9a' },
    { t: 'steps', at: [0,12.4], deg: 0, w: 3.6, h: 1.2, n: 7, out: 1, color: 'a39d90' }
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
