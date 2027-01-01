// Monterreal Castle: Monterreal Castle at Baiona: the long granite curtain wall with pointed merlons and the square Prince's Tower on the headland, and inside it the parador, a manor-like group of low granite and white wings with red tile roofs round four courts and a crenellated tower.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'monterreal_castle',
  title: 'Monterreal Castle',
  anchor: [-8.8503876,42.1258879],
  heading: 26,
  description: 'Monterreal Castle at Baiona: the long granite curtain wall with pointed merlons and the square Prince\'s Tower on the headland, and inside it the parador, a manor-like group of low granite and white wings with red tile roofs round four courts and a crenellated tower.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -155.7,
    z: -117,
    step: 13,
    nx: 25,
    h: [-10.5,-9.9,-9.6,-8.9,-8.1,-8,-8.7,-8.7,-8.4,-9.6,-12.1,-14.7,-18.5,-21.5,-23.6,-25.2,-25.1,-23.5,-23.7,-25,-24.5,-23.4,-24,-24.6,-25.1,-9.6,-8.9,-8.5,-8,-7.6,-7.6,-7.8,-8,-8,-8.7,-9.4,-10.2,-12.6,-15.3,-18.5,-21.8,-22.1,-20,-21.1,-24.2,-24.4,-24.6,-25.2,-25.3,-25.4,-9.4,-8.5,-7.8,-7.3,-6.8,-6.8,-6.9,-7,-7.4,-8.2,-8.7,-9.4,-10.3,-11.2,-13.2,-17.1,-17,-14.6,-16.2,-19.2,-21.6,-23.9,-25.9,-24.5,-22.5,-9.7,-8.6,-7.6,-6.9,-6.5,-6.3,-6.4,-6.4,-6.5,-7.2,-7.9,-9.1,-10.2,-10.1,-11,-12.9,-12.9,-11.6,-12,-13.7,-15.3,-18.8,-21.8,-21.1,-17,-10.1,-8.9,-7.8,-7,-6.3,-6,-6.1,-6,-6,-6.5,-7.2,-8.1,-9.3,-9.9,-10.6,-11.4,-11.4,-10.7,-11.2,-11.3,-11.2,-12.9,-15.9,-14.8,-11.9,-10.6,-9.3,-8.1,-7.1,-6.3,-5.9,-5.7,-5.3,-5.1,-5.8,-6.4,-7.1,-8.1,-9,-9.6,-10.1,-10.2,-10.3,-10.9,-10.8,-9.6,-10.1,-11.1,-9.8,-8.4,-11,-9.6,-8.4,-7.3,-6.5,-6.1,-5.6,-4.5,-3.9,-4.4,-5.1,-6.1,-7.4,-7.8,-8,-8.5,-8.9,-9.1,-9.3,-9.3,-9.1,-9.4,-9.1,-8,-7.2,-11.8,-10.3,-8.9,-7.9,-7.1,-6.7,-6,-4.6,-3.3,-2.6,-3,-4,-5.7,-6.7,-6.9,-7.3,-7.4,-7.3,-7.4,-7.5,-7.8,-8.1,-7.8,-7.2,-7.3,-12.8,-11.4,-10,-9,-8.1,-7.4,-6.8,-5.6,-3.9,-2.7,-1.5,-1.4,-2.8,-4.6,-5.3,-6.2,-6.3,-6,-5.9,-6,-6.3,-6.5,-6.3,-6.3,-6.6,-13.9,-12.7,-11.5,-10.4,-9.3,-8.3,-7.8,-6.8,-5.6,-4.3,-2.1,0.2,0,-0.9,-2.4,-4.2,-5.1,-4.8,-4.9,-5,-5.1,-5.2,-5.1,-5.3,-5.7,-14.4,-13.9,-13.1,-12,-10.8,-9.6,-8.7,-7.9,-7,-6.3,-4.2,-1.4,0.7,1.8,1.1,-1.1,-2.5,-3.3,-4,-4.3,-4,-4.1,-4.2,-4.4,-4.9,-15,-14.5,-14.2,-13.6,-12.5,-11.2,-10.1,-9.2,-8.3,-7.6,-6.3,-3.7,-0.3,2.2,2.8,1.9,0.5,-1.4,-2.9,-3.4,-3.2,-3.1,-3.4,-3.6,-4.2,-16.9,-15.5,-14.8,-15.1,-14.2,-12.9,-11.8,-10.6,-9.5,-8.6,-7.6,-5.4,-2.3,0.6,2.8,3.8,3,1.1,-1,-2.5,-2.7,-2.6,-2.8,-3.2,-3.7,-20.4,-16.9,-15.1,-15.8,-15.6,-14.6,-13.2,-11.9,-10.6,-9.3,-8,-6.3,-3.9,-1.3,1.7,3.5,4,3.2,1.1,-1,-1.8,-2.2,-2.5,-2.8,-3.4,-24.1,-19.7,-16.5,-15.9,-16.6,-15.9,-14.4,-12.9,-11.4,-9.9,-8.4,-6.8,-4.9,-2.7,-0.1,2.3,4.1,4.1,2.7,0.9,-0.5,-1.7,-2.4,-2.7,-3.3,-24.9,-22.1,-17.6,-16.3,-17.1,-16.7,-15.3,-13.5,-11.9,-10.3,-8.7,-7,-5.2,-3.6,-1.7,0.8,2.8,3.8,3.5,2.3,0.6,-1,-2,-2.5,-3.3]
  }
};

const design = {
  deg: 26.9,
  front: 0,
  tone: { wall: 'b3a68e', wall2: 'e4dccb', trim: 'bfb39b', roof: 'b0654a', base: '9d917c', glass: '3b444a', door: '5a3f2b' },
  mat: { wall: 'stone_granite', wall2: 'stucco', trim: 'stone_granite', roof: 'tile_ceramic', base: 'stone_granite' },
  masses: [
    {
      of: { rect: [-43.31,-8.8,57.6,13.7,26.9] },
      h: 8.4,
      floors: 2,
      face: {
        style: 'georgian',
        bay: 3.8,
        w: 1.25,
        h: 0.5,
        lights: [2,3],
        surround: 'flat',
        rows: { "0": { style: 'arched', bay: 3.8, w: 2.1, h: 0.66, lights: [2,2] } }
      },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 23, over: 0.55 }
    },
    {
      of: { rect: [-30.37,-29.54,45.7,18,26.9] },
      h: 8.4,
      floors: 2,
      face: { style: 'georgian', bay: 3.8, w: 1.25, h: 0.5, lights: [2,3], surround: 'flat' },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 23, over: 0.55 }
    },
    {
      of: { rect: [-50.93,-24.72,13.2,22,26.9] },
      h: 8.3,
      floors: 2,
      face: { style: 'georgian', bay: 3.8, w: 1.25, h: 0.5, lights: [2,3], surround: 'flat' },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 23, over: 0.55 }
    },
    {
      of: { rect: [-18.06,-8.71,12.5,24.8,26.9] },
      h: 9.4,
      floors: 2,
      face: { style: 'georgian', bay: 3.8, w: 1.25, h: 0.5, lights: [2,3], surround: 'flat' },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 23, over: 0.55 }
    },
    {
      of: { rect: [-73.3,-23.17,19.7,22.6,26.9] },
      h: 7.2,
      floors: 2,
      face: { style: 'georgian', bay: 3.8, w: 1.25, h: 0.5, lights: [2,3], surround: 'flat' },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 23, over: 0.55 },
      slot: 'wall2'
    },
    {
      of: { rect: [-41.74,-50.33,15,24,26.9] },
      h: 9.6,
      floors: 2,
      face: { style: 'georgian', bay: 3.8, w: 1.25, h: 0.5, lights: [2,3], surround: 'flat' },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 23, over: 0.55 }
    },
    {
      of: { rect: [4.52,-15.54,34,18.2,26.9] },
      h: 9.8,
      floors: 3,
      face: { style: 'georgian', bay: 3.8, w: 1.25, h: 0.5, lights: [2,3], surround: 'flat' },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 23, over: 0.55 }
    },
    {
      of: { rect: [0.97,9.35,37.8,9.8,26.9] },
      h: 8.6,
      floors: 2,
      face: {
        style: 'georgian',
        bay: 3.8,
        w: 1.25,
        h: 0.5,
        lights: [2,3],
        surround: 'flat',
        rows: { "0": { style: 'arched', bay: 3.8, w: 2.1, h: 0.66, lights: [2,2] } }
      },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 23, over: 0.55 }
    },
    {
      of: { rect: [13.52,8.38,14.3,62.7,26.9] },
      h: 10.4,
      floors: 3,
      face: { style: 'georgian', bay: 3.8, w: 1.25, h: 0.5, lights: [2,3], surround: 'flat' },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 23, over: 0.55 }
    },
    {
      of: { rect: [43.48,-1.49,36.2,17.8,26.9] },
      h: 10.2,
      floors: 3,
      face: { style: 'georgian', bay: 3.8, w: 1.25, h: 0.5, lights: [2,3], surround: 'flat' },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 23, over: 0.55 }
    },
    {
      of: { rect: [40.8,27.88,22.6,50,26.9] },
      h: 10.5,
      floors: 3,
      face: { style: 'georgian', bay: 3.8, w: 1.25, h: 0.5, lights: [2,3], surround: 'flat' },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 23, over: 0.55 },
      slot: 'wall2'
    },
    {
      of: { rect: [56.9,-1.97,12.9,15,26.9] },
      h: 9.4,
      floors: 3,
      face: { style: 'georgian', bay: 3.8, w: 1.25, h: 0.5, lights: [2,3], surround: 'flat' },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 23, over: 0.55 }
    },
    {
      of: { rect: [12.86,37.64,33,9.9,26.9] },
      h: 8.2,
      floors: 2,
      face: { style: 'georgian', bay: 3.8, w: 1.25, h: 0.5, lights: [2,3], surround: 'flat' },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 23, over: 0.55 },
      slot: 'wall2'
    },
    {
      of: { rect: [22.25,22.45,20,13.7,26.9] },
      h: 8.3,
      floors: 2,
      face: { style: 'georgian', bay: 3.8, w: 1.25, h: 0.5, lights: [2,3], surround: 'flat' },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 23, over: 0.55 }
    },
    {
      of: { rect: [63.87,47.82,45.2,17.5,26.9] },
      h: 7.8,
      floors: 2,
      face: {
        style: 'georgian',
        bay: 3.8,
        w: 1.25,
        h: 0.5,
        lights: [2,3],
        surround: 'flat',
        rows: { "0": { style: 'arched', bay: 3.8, w: 2.1, h: 0.66, lights: [2,2] } }
      },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 23, over: 0.55 }
    },
    {
      of: { rect: [65.8,42.69,28,11.4,26.9] },
      h: 9,
      floors: 2,
      face: { style: 'georgian', bay: 3.8, w: 1.25, h: 0.5, lights: [2,3], surround: 'flat' },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 23, over: 0.55 },
      slot: 'wall2'
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [57.25,14.47],
      w: 10,
      h: 17,
      stages: [1.2,1],
      shrink: 1,
      faces: [{"style":"georgian","bay":3.6,"w":1.25,"h":0.3,"lights":[2,3],"surround":"flat","n":2}],
      belfry: { style: 'arched', n: 2, bay: 3.6, w: 1.3, h: 0.36, surround: 'arch', lights: [2,2] },
      cornice: 'corbel',
      top: 'crenel',
      deck: '9d917c',
      parapet: 1.4,
      crenel: { w: 0.95, gap: 0.75, h: 1.2, t: 0.6, style: 'pointed' }
    },
    { t: 'arcade', mass: 13, edge: 3, depth: 0, h: 0.1, near: 9 },
    { t: 'portal', mass: 10, edge: 1, u: 0.55, w: 4.6, h: 5.6, d: 0.7, doorW: 2.4, doorH: 3.6, rise: 0, head: 'round' },
    {
      t: 'chimneys',
      at: [[-58.48,-17.34,13.4,1.3,0.9,26.9],[-35.75,-4.68,13.4,1.3,0.9,26.9],[-29.79,-29.69,13.4,1.3,0.9,26.9],[2.78,-16.53,13.4,1.3,0.9,26.9],[36.26,-5.15,13.4,1.3,0.9,26.9],[3.41,28.64,13.4,1.3,0.9,26.9],[39.16,33.32,13.4,1.3,0.9,26.9],[65.46,47.79,13.4,1.3,0.9,26.9]],
      color: 'cfc6b2'
    },
    {
      t: 'wall',
      path: [[1.5,48],[-28,30],[-47,17],[-101,-8.5],[-137,-15.5],[-150.5,-47.5],[-148,-67],[-133.5,-88]],
      thick: 2.2,
      h: 3.6,
      crenel: { w: 0.95, gap: 0.75, h: 1.25, t: 0.6, style: 'pointed' }
    },
    {
      t: 'wall',
      path: [[-119.5,-108.5],[-114,-111.8],[-89.5,-103.6],[-70,-85.6],[-14,-74.4],[2.2,-62.4],[76,-20.4],[92.4,-10.6],[141.5,-6.6]],
      thick: 2.2,
      h: 3.6,
      crenel: { w: 0.95, gap: 0.75, h: 1.25, t: 0.6, style: 'pointed' }
    },
    {
      t: 'tower',
      at: [-127,-100.4],
      w: 9,
      d: 8.6,
      h: 12.5,
      deg: 37,
      stages: [1.3,1],
      shrink: 0.985,
      faces: [{"style":"slits","n":1,"bay":99,"w":0.35,"h":0.3}],
      belfry: { n: 1, bay: 99, w: 1, h: 0.32, head: 'round', surround: 'arch', lights: [1,2] },
      cornice: 'corbel',
      top: 'crenel',
      deck: '9d917c',
      parapet: 1.5,
      crenel: { w: 0.95, gap: 0.75, h: 1.25, t: 0.6, style: 'pointed' }
    }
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
