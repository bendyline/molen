// Vanbrugh Castle: Vanbrugh Castle on Maze Hill, Greenwich: the architect's own mock-medieval house of dark yellow-brown London brick, with square battlemented towers, a round turret under a green conical cap and a lower wing with red tiled roofs.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'vanbrugh_castle',
  title: 'Vanbrugh Castle',
  anchor: [0.00475673,51.48029551],
  heading: 63.43494882,
  description: 'Vanbrugh Castle on Maze Hill, Greenwich: the architect\'s own mock-medieval house of dark yellow-brown London brick, with square battlemented towers, a round turret under a green conical cap and a lower wing with red tiled roofs.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -28.9,
    z: -15.9,
    step: 6,
    nx: 11,
    h: [-1.4,-0.8,-0.4,0,0.2,0.3,0.4,0.4,0.4,0.5,0.5,-1.5,-0.9,-0.4,0,0.1,0.3,0.3,0.3,0.3,0.3,0.4,-1.6,-1,-0.5,-0.2,0,0.2,0.2,0.2,0.2,0.2,0.3,-1.8,-1.2,-0.7,-0.4,-0.2,-0.1,0,0,0,0.1,0.2,-2.1,-1.5,-1,-0.7,-0.5,-0.3,-0.2,-0.2,-0.2,-0.1,0,-2.5,-1.8,-1.3,-1,-0.8,-0.6,-0.5,-0.5,-0.4,-0.3,-0.2,-2.8,-2.2,-1.8,-1.4,-1.2,-1,-0.9,-0.7,-0.6,-0.4,-0.3]
  }
};

const design = {
  tone: { wall: '7a654a', trim: 'a0906e', roof: '5f6266', roof2: '9a5640', base: '665440', glass: '333c46', door: '3c2c22' },
  mat: { wall: 'brick', trim: 'stone_sandstone', roof: 'membrane', roof2: 'tile_ceramic', base: 'brick' },
  masses: [
    {
      of: { ring: [[-16,-9],[-8.3,-8],[-8,0],[-9.6,2],[-10.6,10.8],[-15.6,10.6],[-17,4],[-15,-2]] },
      h: 11.2,
      floors: 3,
      face: { style: 'arched', bay: 3.2, w: 1.15, h: 0.58, lights: [2,3], surround: 'hood', frame: 'e8e2d4' },
      courses: true,
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1.1, crenel: { w: 0.8, gap: 0.6, h: 0.7 } }
    },
    {
      of: { ring: [[-8.3,-8],[2.4,-7.4],[2.4,-1.4],[-8,-0.8]] },
      h: 9,
      floors: 3,
      face: { style: 'arched', bay: 3.2, w: 1.15, h: 0.58, lights: [2,3], surround: 'hood', frame: 'e8e2d4' },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 0.8, gap: 0.6, h: 0.6 } }
    },
    {
      of: { ring: [[2.4,-11.4],[12.4,-9.8],[11.8,-5.8],[11.2,0],[0.8,-1.7],[2.4,-7.4]] },
      h: 9.6,
      floors: 3,
      color: '706450',
      face: { style: 'arched', bay: 3.2, w: 1.15, h: 0.58, lights: [2,3], surround: 'hood', frame: 'e8e2d4' },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 34, over: 0.35, slot: 'roof2' }
    },
    {
      of: { ring: [[11.4,-5.8],[24.6,-3.8],[23.1,6.2],[18.1,5.4],[18.4,2.6],[16.4,2.2],[16.6,0.1],[11.2,0]] },
      h: 8,
      floors: 2,
      color: '766048',
      face: { style: 'arched', bay: 3.2, w: 1.15, h: 0.58, lights: [2,3], surround: 'hood', frame: 'e8e2d4' },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 32, over: 0.35, slot: 'roof2' }
    },
    {
      of: { ring: [[-24.4,7.7],[-23.7,6.3],[-17.3,5.4],[-10.8,6.6],[-12.3,11.4],[-20,11],[-23.7,9.6]] },
      h: 5.4,
      floors: 2,
      face: { style: 'arched', bay: 3.2, w: 1.15, h: 0.58, lights: [2,3], surround: 'hood', frame: 'e8e2d4' },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.7 }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [-10.7,10.3],
      w: 3.2,
      h: 16.2,
      stages: [1,1,1,1],
      shrink: 1,
      belfry: { n: 1, w: 0.7, h: 0.55, surround: 'none' },
      top: 'crenel',
      y: 0.02,
      deg: 8
    },
    {
      t: 'tower',
      at: [-9.8,0.5],
      w: 3.2,
      h: 17.4,
      stages: [1,1,1,1],
      shrink: 1,
      belfry: { n: 1, w: 0.7, h: 0.55, surround: 'none' },
      top: 'crenel',
      y: 0.02,
      deg: 8
    },
    { t: 'rods', color: '4a4a46', lines: [[[-9.8,17.4,0.5],[-9.8,20.6,0.5],0.07],[[-10.4,20,0.5],[-9.2,20,0.5],0.05]] },
    {
      t: 'tower',
      at: [-13.4,-9.6],
      w: 3,
      h: 14.6,
      stages: [1,1,1,1],
      shrink: 1,
      belfry: { n: 1, w: 0.7, h: 0.55, surround: 'none' },
      top: 'crenel',
      y: 0.02,
      deg: 8
    },
    {
      t: 'tower',
      at: [-9.3,5.3],
      r: 2.1,
      n: 'round',
      h: 16.2,
      stages: [1,1,1,1],
      shrink: 1,
      belfry: { n: 1, w: 0.6, h: 0.55, surround: 'none' },
      top: 'cone',
      topH: 4.4,
      topColor: '6f9e8a',
      finial: 'vane',
      finialH: 1.6,
      y: 0.02
    },
    {
      t: 'tower',
      at: [-17.4,3.4],
      r: 1.3,
      n: 8,
      h: 13.4,
      stages: [1,1,1],
      shrink: 1,
      belfry: false,
      top: 'crenel',
      y: 0.02
    },
    {
      t: 'chimneys',
      at: [[-14.5,-5,15.4,1.1,1.8,8],[-13.5,2,15.2,1.6,1,8],[-4,-4.4,12.6,1.8,0.9,6],[7,-5,14,1.6,0.9,6],[19,0,12,1.4,0.9,6]],
      color: '7a654a',
      pots: true
    },
    { t: 'door', mass: 0, edge: 3, w: 1.6, h: 2.8, head: 'round', surround: 'flat' }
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
