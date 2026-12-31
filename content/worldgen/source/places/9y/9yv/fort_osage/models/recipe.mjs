// Fort Osage: Fort Osage on its bluff over the Missouri, rebuilt in grey logs: square blockhouses with an overhanging upper floor and low shingled roofs, a palisade of pointed logs, barracks along the walls, a two-storey officers' house with a double porch, and the large trading house with dormers outside the wall. The buildings stand on their mapped outlines; the line of the palisade between them is inferred.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fort_osage',
  title: 'Fort Osage',
  anchor: [-94.192117,39.1878074],
  heading: 0,
  description: 'Fort Osage on its bluff over the Missouri, rebuilt in grey logs: square blockhouses with an overhanging upper floor and low shingled roofs, a palisade of pointed logs, barracks along the walls, a two-storey officers\' house with a double porch, and the large trading house with dormers outside the wall. The buildings stand on their mapped outlines; the line of the palisade between them is inferred.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -38,
    z: -69.1,
    step: 6,
    nx: 10,
    h: [-7.1,-6,-4.5,-3,-2.2,-2,-1.9,-4,-6,-8.4,-6.4,-5.3,-3.8,-2.3,-1.5,-1.2,-1.1,-3.2,-5.3,-7.8,-5.7,-4.6,-3.2,-1.9,-1.3,-1.3,-1.4,-3.6,-5.7,-8.2,-5,-3.8,-2.7,-1.6,-1.3,-1.7,-2.2,-4.4,-6.6,-9,-4.4,-3.1,-2.3,-1.4,-1.3,-2.1,-2.8,-5.1,-7.4,-9.8,-3.9,-2.6,-1.9,-1.2,-1.4,-2.4,-3.4,-5.7,-8,-10.4,-3.4,-2.2,-1.6,-1.1,-1.4,-2.7,-4,-6.3,-8.6,-10.9,-2.8,-1.7,-1.2,-0.7,-1,-2.2,-3.5,-5.8,-8.1,-10.4,-2.2,-1.2,-0.7,-0.2,-0.5,-1.6,-2.7,-5,-7.3,-9.7,-1.6,-0.7,-0.2,0.2,-0.1,-0.9,-1.9,-4.1,-6.4,-8.7,-1,-0.2,0.2,0.6,0.5,-0.2,-0.8,-2.9,-5,-7.4,-0.3,0.2,0.6,1,1,0.6,0.2,-1.7,-3.6,-6.1,0.3,0.6,0.9,1.3,1.3,1.2,1,-0.9,-2.7,-5.2,1,1.1,1.3,1.5,1.7,1.7,1.6,-0.1,-1.8,-4.4,1.5,1.4,1.6,1.8,2,2,2.1,0.3,-1.4,-4.1,1.8,1.7,1.9,2.1,2.2,2.2,2.1,0.1,-1.8,-4.7,2.1,1.9,2.2,2.4,2.5,2.4,2.2,0,-2.2,-5.3,2.1,2.1,2.3,2.5,2.4,1.9,1.4,-1.2,-3.8,-7,2.2,2.2,2.4,2.6,2.3,1.5,0.6,-2.4,-5.4,-8.7,2.3,2.3,2.4,2.5,1.9,0.7,-0.5,-3.8,-7.1,-10.4,2.4,2.4,2.3,2.1,1.2,-0.4,-2,-5.4,-8.8,-12.1,2.5,2.6,2.1,1.7,0.5,-1.5,-3.5,-7,-10.5,-13.7]
  }
};

const design = {
  front: 0,
  tone: {
    wall: '8f877b',
    wall2: '857d71',
    trim: '8d8478',
    roof: '7a7368',
    base: '9b927f',
    glass: '2c2a27',
    door: '4a4037',
    metal: '5a5249'
  },
  mat: { wall: 'wood_log', wall2: 'wood_vertical', trim: 'wood_vertical', roof: 'shingle_cedar', base: 'stone_drywall' },
  masses: [
    {
      of: { rect: [0,-0.1,5.4,11.5,0] },
      h: 5.6,
      floors: 2,
      face: { style: 'cottage', bay: 3.4, w: 0.9, h: 0.34, lights: [2,2], surround: 'none', glass: '2c2a27', frame: '5e564b' },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 32, over: 0.4 }
    },
    {
      of: { rect: [-4.4,-24.6,9,15.8,-2] },
      h: 5.4,
      floors: 2,
      face: { style: 'cottage', bay: 3.4, w: 0.9, h: 0.34, lights: [2,2], surround: 'none', glass: '2c2a27', frame: '5e564b' },
      base: { h: 1, out: 0.1 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 38, over: 0.5 }
    },
    {
      of: { rect: [-2.2,20.4,7.4,8.6,9] },
      h: 2.8,
      floors: 1,
      face: { style: 'slits', bay: 2.6, w: 0.35, h: 0.14, sillAt: 0.52, glass: '1f1c19' },
      base: false,
      cornice: 'none',
      roof: { type: 'none' }
    },
    {
      of: { rect: [-2.2,20.4,8.5,9.7,9] },
      y: 2.8,
      h: 2.7,
      floors: 1,
      face: { style: 'slits', bay: 2.2, w: 0.4, h: 0.18, sillAt: 0.45, glass: '1f1c19' },
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 27, over: 0.45 }
    },
    {
      of: { rect: [5.1,12.2,7.8,6.9,9] },
      h: 2.8,
      floors: 1,
      face: { style: 'slits', bay: 2.6, w: 0.35, h: 0.14, sillAt: 0.52, glass: '1f1c19' },
      base: false,
      cornice: 'none',
      roof: { type: 'none' }
    },
    {
      of: { rect: [5.1,12.2,8.9,8,9] },
      y: 2.8,
      h: 2.7,
      floors: 1,
      face: { style: 'slits', bay: 2.2, w: 0.4, h: 0.18, sillAt: 0.45, glass: '1f1c19' },
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 27, over: 0.45 }
    },
    {
      of: { rect: [-6.5,46.8,6.6,6.5,9] },
      h: 2.8,
      floors: 1,
      face: { style: 'slits', bay: 2.6, w: 0.35, h: 0.14, sillAt: 0.52, glass: '1f1c19' },
      base: false,
      cornice: 'none',
      roof: { type: 'none' }
    },
    {
      of: { rect: [-6.5,46.8,7.699999999999999,7.6,9] },
      y: 2.8,
      h: 2.7,
      floors: 1,
      face: { style: 'slits', bay: 2.2, w: 0.4, h: 0.18, sillAt: 0.45, glass: '1f1c19' },
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 27, over: 0.45 }
    },
    {
      of: { rect: [-26.9,40.7,6.1,6,-30] },
      h: 2.8,
      floors: 1,
      face: { style: 'slits', bay: 2.6, w: 0.35, h: 0.14, sillAt: 0.52, glass: '1f1c19' },
      base: false,
      cornice: 'none',
      roof: { type: 'none' }
    },
    {
      of: { rect: [-26.9,40.7,7.199999999999999,7.1,-30] },
      y: 2.8,
      h: 2.7,
      floors: 1,
      face: { style: 'slits', bay: 2.2, w: 0.4, h: 0.18, sillAt: 0.45, glass: '1f1c19' },
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 27, over: 0.45 }
    },
    {
      of: { rect: [-18.9,4.2,6,5.8,-33] },
      h: 2.8,
      floors: 1,
      face: { style: 'slits', bay: 2.6, w: 0.35, h: 0.14, sillAt: 0.52, glass: '1f1c19' },
      base: false,
      cornice: 'none',
      roof: { type: 'none' }
    },
    {
      of: { rect: [-18.9,4.2,7.1,6.9,-33] },
      y: 2.8,
      h: 2.7,
      floors: 1,
      face: { style: 'slits', bay: 2.2, w: 0.4, h: 0.18, sillAt: 0.45, glass: '1f1c19' },
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 27, over: 0.45 }
    },
    {
      of: { rect: [-1.6,-59.5,6,5.9,-44] },
      h: 2.8,
      floors: 1,
      face: { style: 'slits', bay: 2.6, w: 0.35, h: 0.14, sillAt: 0.52, glass: '1f1c19' },
      base: false,
      cornice: 'none',
      roof: { type: 'none' }
    },
    {
      of: { rect: [-1.6,-59.5,7.1,7,-44] },
      y: 2.8,
      h: 2.7,
      floors: 1,
      face: { style: 'slits', bay: 2.2, w: 0.4, h: 0.18, sillAt: 0.45, glass: '1f1c19' },
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 27, over: 0.45 }
    },
    {
      of: { ring: [[-25.8,36.6],[-32.8,16],[-29.4,13.7],[-26.6,17.6],[-21.6,35.2]] },
      h: 2.9,
      floors: 1,
      face: { style: 'cottage', bay: 3.4, w: 0.9, h: 0.34, lights: [2,2], surround: 'none', glass: '2c2a27', frame: '5e564b' },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 30, over: 0.35 }
    },
    {
      of: { ring: [[-29.3,13.6],[-20.5,7.9],[-18.2,11.1],[-26.5,16.6]] },
      h: 2.9,
      floors: 1,
      face: { style: 'cottage', bay: 3.4, w: 0.9, h: 0.34, lights: [2,2], surround: 'none', glass: '2c2a27', frame: '5e564b' },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 30, over: 0.35 }
    }
  ],
  parts: [
    {
      t: 'rods',
      near: 1,
      slot: 'trim',
      color: '8d8478',
      lines: [
        [[-4.75,-0.6,-5.6],[-4.75,5.2,-5.6],0.11],
        [[-4.75,-0.6,-2.8],[-4.75,5.2,-2.8],0.11],
        [[-4.75,-0.6,0],[-4.75,5.2,0],0.11],
        [[-4.75,-0.6,2.8],[-4.75,5.2,2.8],0.11],
        [[-4.75,-0.6,5.4],[-4.75,5.2,5.4],0.11],
        [[-4.75,5.1,-5.7],[-4.75,5.1,5.5],0.12],
        [[-4.75,3.75,-5.6],[-4.75,3.75,5.4],0.05],
        [[-4.75,3.35,-5.6],[-4.75,3.35,5.4],0.04]
      ]
    },
    { t: 'boxes', near: 1, slot: 'trim', at: [[-3.8,2.62,-0.1,2.1,0.2,11.3,0]] },
    {
      t: 'sheet',
      near: 1,
      slot: 'roof',
      faces: [[[-2.75,5.75,-5.95],[-2.75,5.75,5.75],[-5.05,5.2,5.75],[-5.05,5.2,-5.95]]]
    },
    { t: 'veranda', near: 1, mass: 1, edge: 3, depth: 2.4, h: 2.7, bay: 3, r: 0.12, order: 'square', rise: 0.7 },
    { t: 'dormers', near: 1, mass: 1, edge: 1, n: 3, w: 1.3, h: 1.3, in: 1 },
    { t: 'dormers', near: 1, mass: 1, edge: 3, n: 3, w: 1.3, h: 1.3, in: 1 },
    {
      t: 'chimneys',
      slot: 'base',
      at: [[0,-6.2,9.2,1.7,1.1,0],[-4.7,-32.9,11,2,1.2,-2],[-4.1,-16.3,11,2,1.2,-2],[-5.4,23.8,7.8,1.2,1,9]]
    },
    {
      t: 'wall',
      slot: 'wall2',
      path: [[-16.2,1.4],[-5.6,-8.4],[6.4,-7.6],[9.8,8]],
      h: 3.8,
      thick: 0.4,
      crenel: { w: 0.9, gap: 0.2, h: 0.45, t: 0.3, style: 'pointed' }
    },
    {
      t: 'wall',
      slot: 'wall2',
      path: [[7.4,16.6],[2.6,25.6],[-2.8,43]],
      h: 3.8,
      thick: 0.4,
      crenel: { w: 0.9, gap: 0.2, h: 0.45, t: 0.3, style: 'pointed' }
    },
    { t: 'wall', slot: 'wall2', path: [[-10.4,46.2],[-13.6,45.4]], h: 3.8, thick: 0.4 },
    {
      t: 'wall',
      slot: 'wall2',
      path: [[-18.2,44.2],[-23.4,42.6]],
      h: 3.8,
      thick: 0.4,
      crenel: { w: 0.9, gap: 0.2, h: 0.45, t: 0.3, style: 'pointed' }
    },
    {
      t: 'wall',
      slot: 'wall2',
      path: [[-29.6,37.6],[-33.8,16],[-23.2,6.6]],
      h: 3.8,
      thick: 0.4,
      crenel: { w: 0.9, gap: 0.2, h: 0.45, t: 0.3, style: 'pointed' }
    },
    {
      t: 'rods',
      near: 1,
      slot: 'wall2',
      color: '8d8478',
      lines: [
        [[-13.6,0,45.4],[-13.6,5,45.4],0.2],
        [[-18.2,0,44.2],[-18.2,5,44.2],0.2],
        [[-13.2,4.7,45.5],[-18.6,4.7,44.1],0.2]
      ]
    },
    { t: 'door', near: 1, mass: 2, edge: 3, w: 1.1, h: 2.1, color: '2f2a25' },
    { t: 'door', near: 1, mass: 4, edge: 0, w: 1.1, h: 2.1, color: '2f2a25' },
    { t: 'flag', at: [-10,28], h: 16, color: 'b04038' }
  ],
  bury: 0.97
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
