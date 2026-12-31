// Seton Palace: Seton Castle, the battlemented house by Robert Adam that replaced Seton Palace in 1789 and was built from its stones: a compact three-storey block with round corner towers, two low wings, and a screen wall with one tall arch closing the forecourt. The palace itself is gone.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'seton_palace',
  title: 'Seton Palace',
  anchor: [-2.9353358,55.9652407],
  heading: 0.771268,
  description: 'Seton Castle, the battlemented house by Robert Adam that replaced Seton Palace in 1789 and was built from its stones: a compact three-storey block with round corner towers, two low wings, and a screen wall with one tall arch closing the forecourt. The palace itself is gone.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[9.02,6.44],[12.72,1.42],[13.84,-3.09],[9.54,-6.81],[-6.77,-6.34],[-13.09,-2.24],[-13.49,3.44],[-8.01,6.44]]
    }
  ],
  parts: [],
  ground: {
    x: -32.2,
    z: -11.2,
    step: 6,
    nx: 13,
    h: [0.8,0.5,0.2,-0.2,-0.5,-0.7,-0.8,-1,-1.1,-1.2,-1.3,-1.4,-1.6,1.1,0.9,0.5,0.2,-0.1,-0.4,-0.5,-0.6,-0.7,-0.8,-0.9,-1.1,-1.2,1.5,1.2,0.9,0.6,0.3,0.1,0,-0.2,-0.3,-0.5,-0.6,-0.7,-0.8,1.9,1.6,1.4,1.1,0.8,0.6,0.5,0.3,0.1,0,-0.1,-0.3,-0.4,2.2,2,1.8,1.5,1.3,1.1,0.9,0.7,0.6,0.5,0.3,0.1,0,2.6,2.5,2.3,2,1.8,1.6,1.5,1.3,1.1,0.9,0.8,0.6,0.5,3,2.9,2.7,2.5,2.3,2.2,2,1.8,1.7,1.5,1.3,1.2,1.1,3.4,3.3,3.2,3.1,2.9,2.7,2.5,2.4,2.2,2,1.9,1.7,1.6,3.7,3.7,3.7,3.5,3.4,3.3,3.1,2.9,2.7,2.6,2.4,2.2,2.1]
  }
};

const design = {
  front: 0,
  tone: { wall: 'bda98a', trim: 'cdbd9f', roof: '5f646a', base: '9d8c72', glass: '3a434a', door: '4a3a2c' },
  mat: { wall: 'stone_sandstone', trim: 'stone_sandstone', roof: 'slate', base: 'stone_sandstone' },
  masses: [
    {
      of: 'plan',
      h: 11,
      floors: [3.4,4.2,3.2],
      face: { style: 'georgian', bay: 3.3, w: 1.15, h: 0.54, surround: 'flat', trim: 'cdbd9f' },
      base: { h: 0.9 },
      courses: [1,2],
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.5, crenel: { w: 1.1, gap: 0.8, h: 0.8 } }
    },
    {
      of: { rect: [0.4,0,8.6,13.7,0] },
      h: 13.8,
      floors: [3.4,4.2,3.2,2.6],
      face: { style: 'georgian', bay: 2.8, w: 1.2, h: 0.54, surround: 'flat', trim: 'cdbd9f' },
      base: { h: 0.9, out: 0.14 },
      courses: [1,2,3],
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.5, crenel: { w: 1.1, gap: 0.8, h: 0.8 } }
    },
    {
      of: { ring: [[-27.9,6.7],[-28,14],[-18.9,14.3],[-19,24.1],[-13,24.1],[-12.7,7]] },
      h: 5.8,
      floors: 2,
      face: { style: 'georgian', bay: 3.1, w: 1, h: 0.5, lights: [2,3], surround: 'none' },
      base: { h: 0.5 },
      cornice: 'band',
      roof: { type: 'hip', pitch: 27, over: 0.1 }
    },
    {
      of: { ring: [[29.9,14.9],[29.9,6.3],[13.6,6],[13.5,24.1],[21.6,24.1],[21.7,14.8]] },
      h: 5.8,
      floors: 2,
      face: { style: 'georgian', bay: 3.1, w: 1, h: 0.5, lights: [2,3], surround: 'none' },
      base: { h: 0.5 },
      cornice: 'band',
      roof: { type: 'hip', pitch: 27, over: 0.1 }
    },
    {
      of: { ring: [[-27.4,24],[-27.5,31.3],[-13.3,31.6],[-13.1,24]] },
      h: 7.4,
      floors: 2,
      face: { style: 'georgian', bay: 3.4, w: 1.1, h: 0.5, surround: 'flat', trim: 'cdbd9f' },
      base: { h: 0.5 },
      courses: true,
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.4, crenel: { w: 0.9, gap: 0.7, h: 0.7 } }
    },
    {
      of: { ring: [[13.5,24],[13.4,31.9],[27.9,31.8],[21.6,24]] },
      h: 7.4,
      floors: 2,
      face: { style: 'georgian', bay: 3.4, w: 1.1, h: 0.5, surround: 'flat', trim: 'cdbd9f' },
      base: { h: 0.5 },
      courses: true,
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.4, crenel: { w: 0.9, gap: 0.7, h: 0.7 } }
    },
    {
      of: { circle: [-9.3,4.1,3,16,11.25] },
      y: 0.02,
      h: 12.6,
      floors: [3.4,4.2,5],
      face: { style: 'slits', bay: 3.2, w: 0.75, h: 0.42, sillAt: 0.3 },
      courses: true,
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.45, crenel: { w: 0.9, gap: 0.7, h: 0.75 } }
    },
    {
      of: { circle: [10,3.9,3,16,11.25] },
      y: 0.02,
      h: 12.6,
      floors: [3.4,4.2,5],
      face: { style: 'slits', bay: 3.2, w: 0.75, h: 0.42, sillAt: 0.3 },
      courses: true,
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.45, crenel: { w: 0.9, gap: 0.7, h: 0.75 } }
    },
    {
      of: { circle: [-9.3,-4,3,16,11.25] },
      y: 0.02,
      h: 12.6,
      floors: [3.4,4.2,5],
      face: { style: 'slits', bay: 3.2, w: 0.75, h: 0.42, sillAt: 0.3 },
      courses: true,
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.45, crenel: { w: 0.9, gap: 0.7, h: 0.75 } }
    },
    {
      of: { circle: [10.2,-4.3,3,16,11.25] },
      y: 0.02,
      h: 12.6,
      floors: [3.4,4.2,5],
      face: { style: 'slits', bay: 3.2, w: 0.75, h: 0.42, sillAt: 0.3 },
      courses: true,
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.45, crenel: { w: 0.9, gap: 0.7, h: 0.75 } }
    }
  ],
  parts: [
    { t: 'door', mass: 1, edge: 1, w: 1.9, h: 3, head: 'round', steps: 3, surround: 'flat' },
    { t: 'wall', path: [[-13.2,30.6],[-3.1,30.7]], h: 3.9, thick: 0.8 },
    { t: 'wall', path: [[3.6,30.8],[13.5,30.9]], h: 3.9, thick: 0.8 },
    {
      t: 'gate',
      at: [0.25,30.75],
      deg: 0,
      w: 6.9,
      h: 6.4,
      thick: 1.3,
      arches: [{"w":3.4,"h":4.9}],
      cornice: 'corbel',
      crenel: { w: 0.8, gap: 0.6, h: 0.7, t: 0.4 }
    },
    { t: 'boxes', at: [[-3.1,0,30.75,1.5,5.2,2],[-3.1,5.2,30.75,1.15,1.9,1.6],[-3.1,7.1,30.75,0.8,1.1,1.1]] },
    { t: 'boxes', at: [[3.6,0,30.75,1.5,5.2,2],[3.6,5.2,30.75,1.15,1.9,1.6],[3.6,7.1,30.75,0.8,1.1,1.1]] },
    { near: 1, t: 'chimneys', at: [[-10.6,0,13,1.6,0.8]], color: 'b3a084' },
    { near: 1, t: 'chimneys', at: [[-3,-3.4,16.5,1.6,0.8]], color: 'b3a084' },
    { near: 1, t: 'chimneys', at: [[3.6,-3.4,16.5,1.6,0.8]], color: 'b3a084' }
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
