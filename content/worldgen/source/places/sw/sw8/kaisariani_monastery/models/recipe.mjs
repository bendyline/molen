// Kaisariani Monastery: Kaisariani Monastery on Mount Hymettus: a small Byzantine church of rough stone with crossed tiled roofs, a tiled dome on an eight-sided drum, an apse, a domed side chapel and an arched window over the door, inside a court of low stone ranges with tiled roofs.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'kaisariani_monastery',
  title: 'Kaisariani Monastery',
  anchor: [23.7982388,37.9607546],
  heading: 0.170784,
  description: 'Kaisariani Monastery on Mount Hymettus: a small Byzantine church of rough stone with crossed tiled roofs, a tiled dome on an eight-sided drum, an apse, a domed side chapel and an arched window over the door, inside a court of low stone ranges with tiled roofs.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -32.6,
    z: -24.6,
    step: 6,
    nx: 11,
    h: [-4.2,-4,-3.8,-3.5,-3.2,-2.9,-2.6,-2.3,-1.9,-1.6,-1.1,-3.4,-3.3,-3.1,-2.8,-2.6,-2.2,-1.8,-1.5,-1.1,-0.7,-0.2,-2.7,-2.6,-2.4,-2.2,-1.9,-1.5,-1,-0.7,-0.3,0.1,0.7,-1.9,-1.9,-1.8,-1.6,-1.3,-0.8,-0.4,0.1,0.6,1,1.6,-1.2,-1.2,-1.1,-1,-0.7,-0.3,0.2,0.7,1.2,1.7,2.3,-0.4,-0.4,-0.4,-0.4,-0.1,0.3,0.8,1.4,1.9,2.5,3,0.4,0.4,0.4,0.5,0.8,1.1,1.5,2.1,2.6,3.1,3.7,1.1,1.1,1.2,1.3,1.6,1.9,2.3,2.7,3.2,3.8,4.4,1.7,1.8,1.8,2,2.3,2.6,3,3.4,3.9,4.4,5,2.3,2.4,2.5,2.6,2.9,3.2,3.5,3.9,4.4,5,5.6]
  }
};

const design = {
  front: 0,
  tone: { wall: 'ab9c84', trim: 'c2b59c', roof: 'a8644a', base: '8a7f6c', glass: '2e2826', door: '5a2a20', gold: 'c9a33c' },
  mat: { wall: 'stone_drywall', roof: 'tile_ceramic', trim: 'stone_limestone', base: 'stone_drywall' },
  masses: [
    {
      of: { rect: [0,-2.2,7.4,7.8,0] },
      h: 4.6,
      floors: 1,
      face: 'blank',
      cornice: 'eaves',
      base: false,
      roof: { type: 'gable', rise: 1.6, over: 0.35, verge: 'coped', dir: 0, gableColor: 'ab9c84' }
    },
    {
      of: { rect: [0,-2.2,3.6,9.2,0] },
      h: 5.6,
      y: 0.02,
      floors: 1,
      face: 'blank',
      cornice: 'eaves',
      base: false,
      roof: { type: 'gable', rise: 1.2, over: 0.35, verge: 'coped', dir: 90, gableColor: 'ab9c84' }
    },
    {
      of: { circle: [0,-2.2,2.05,8,22.5] },
      y: 5.6,
      h: 3.1,
      floors: 1,
      face: { style: 'arched', bay: 1.5, w: 0.55, h: 0.55, n: 1, edge: 0.2, glass: '2a2622', frame: '8a6a4a', trim: 'b7644a' },
      cornice: 'corbel',
      base: false,
      roof: { type: 'pyramid', rise: 1.25, over: 0.3 }
    },
    {
      of: { rect: [0,4.6,6.6,4.6,0] },
      h: 3.5,
      floors: 1,
      face: 'blank',
      cornice: 'eaves',
      base: false,
      roof: { type: 'gable', rise: 1.3, over: 0.35, verge: 'coped', dir: 90, gableColor: 'ab9c84' }
    },
    {
      of: { apse: [3.7,-2.2,1.7,0,6] },
      h: 3.4,
      floors: 1,
      face: 'blank',
      cornice: 'eaves',
      base: false,
      roof: { type: 'cone', rise: 1.1, over: 0.2 }
    },
    {
      of: { rect: [1,17.5,33,7.4,0] },
      h: 4.4,
      floors: 2,
      face: { style: 'arched', bay: 3.4, w: 0.8, h: 0.4, glass: '2c2824', frame: '6a5440' },
      cornice: 'eaves',
      base: false,
      roof: { type: 'hip', pitch: 24, over: 0.3 }
    },
    {
      of: { rect: [-20.5,10,7,20,0] },
      h: 4.2,
      floors: 2,
      face: { style: 'arched', bay: 3.4, w: 0.8, h: 0.4, glass: '2c2824', frame: '6a5440' },
      cornice: 'eaves',
      base: false,
      roof: { type: 'hip', pitch: 24, over: 0.3 }
    },
    {
      of: { rect: [-24.5,-13,7,14,0] },
      h: 3.8,
      floors: 2,
      face: { style: 'arched', bay: 3.4, w: 0.8, h: 0.4, glass: '2c2824', frame: '6a5440' },
      cornice: 'eaves',
      base: false,
      roof: { type: 'hip', pitch: 24, over: 0.3 }
    }
  ],
  parts: [
    { t: 'box', at: [-3.34,0,4.6], size: [1.7,2.5,0.1], color: 'c9bda4', deg: 90, near: 1 },
    { t: 'box', at: [-3.41,0,4.6], size: [1.15,2.2,0.06], color: '2a201a', deg: 90, near: 1 },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'b7644a',
      faces: [
        [[-3.36,2.6,3.67],[-3.36,2.6,5.53],[-3.36,2.8500000000000005,5.53],[-3.36,3.205895592099534,5.459],[-3.36,3.5076093065034897,5.258],[-3.36,3.709207965235497,4.956],[-3.36,3.7800000000000002,4.6],[-3.36,3.709207965235497,4.244],[-3.36,3.5076093065034897,3.942],[-3.36,3.2058955920995342,3.741],[-3.36,2.8500000000000005,3.67]]
      ],
      near: 1
    },
    {
      t: 'sheet',
      slot: 'glass',
      color: '2c333b',
      faces: [
        [[-3.41,2.75,3.85],[-3.41,2.75,5.35],[-3.41,2.85,5.35],[-3.41,3.1370125742738173,5.293],[-3.41,3.3803300858899106,5.13],[-3.41,3.542909649383465,4.887],[-3.41,3.6,4.6],[-3.41,3.542909649383465,4.313],[-3.41,3.380330085889911,4.07],[-3.41,3.1370125742738173,3.907],[-3.41,2.85,3.85]]
      ],
      near: 1
    },
    { t: 'box', at: [0,9.9,-2.2], size: [0.14,0.8,0.14], color: '5a4a3a', deg: 0, near: 1 },
    { t: 'box', at: [0,10.396,-2.2], size: [0.44000000000000006,0.14,0.14], color: '5a4a3a', deg: 0, near: 1 },
    { t: 'turned', at: [-7.2,2.9], layers: [[0,0.5],[2.5,0.34],[9,0.55],[11.5,0.05]], color: '3f4d33', n: 6 },
    {
      t: 'turned',
      at: [-7.2,6.199999999999999],
      layers: [[0,0.5],[2.5,0.34],[9,0.55],[11.5,0.05]],
      color: '3f4d33',
      n: 6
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
