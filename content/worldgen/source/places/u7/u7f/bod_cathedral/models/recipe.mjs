// Bodø Cathedral: Bodø Cathedral: a post-war concrete basilica with a tall cream nave wall pierced by narrow slit windows, two stepped green lean-to roofs below it, and a detached open white belfry with a slim green spire.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'bod_cathedral',
  title: 'Bodø Cathedral',
  anchor: [14.3815185,67.282418],
  heading: 65,
  description: 'Bodø Cathedral: a post-war concrete basilica with a tall cream nave wall pierced by narrow slit windows, two stepped green lean-to roofs below it, and a detached open white belfry with a slim green spire.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'cdc4ac', trim: 'ded7c4', roof: '6f9480', base: '9d978a', glass: '343f47', door: '7a3d2c' },
  mat: { wall: 'concrete_plain', roof: 'metal_copper', trim: 'concrete_plain' },
  masses: [
    {
      of: { rect: [0,-3.6,11.4,51.6,0] },
      h: 16.4,
      floors: [10.4,6],
      face: { style: 'modern', bay: 3, w: 0.62, h: 0.62, sillAt: 0.22, lights: [1,2], surround: 'none', rows: { "0": 'blank' } },
      faces: { "0": 'blank', "2": 'blank' },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 17, over: 0.55, dir: 90, maxGable: 20 }
    },
    {
      of: { rect: [6.7,0.8,2.2,43,0] },
      h: 8.4,
      floors: 1,
      face: { style: 'modern', bay: 3.6, w: 1, h: 0.36, lights: [1,1], surround: 'flat' },
      cornice: 'none',
      roof: { type: 'shed', rise: 1.5, down: 0, over: 0.45 }
    },
    {
      of: { rect: [-6.7,0.8,2.2,43,0] },
      h: 8.4,
      floors: 1,
      face: { style: 'modern', bay: 3.6, w: 1, h: 0.36, lights: [1,1], surround: 'flat' },
      cornice: 'none',
      roof: { type: 'shed', rise: 1.5, down: 180, over: 0.45 }
    },
    {
      of: { rect: [9.1,0.8,2.8,43,0] },
      h: 4.1,
      floors: 1,
      face: { style: 'modern', bay: 3.6, w: 1, h: 0.34, lights: [1,1], surround: 'flat' },
      cornice: 'none',
      roof: { type: 'shed', rise: 1.7, down: 0, over: 0.45 }
    },
    {
      of: { rect: [-9.1,0.8,2.8,43,0] },
      h: 4.1,
      floors: 1,
      face: { style: 'modern', bay: 3.6, w: 1, h: 0.34, lights: [1,1], surround: 'flat' },
      cornice: 'none',
      roof: { type: 'shed', rise: 1.7, down: 180, over: 0.45 }
    },
    {
      of: { rect: [16.6,-23.3,23.6,11,0] },
      h: 5.6,
      floors: 1,
      face: { style: 'modern', bay: 3.2, w: 1.2, h: 0.4, lights: [1,1], surround: 'flat' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 28, over: 0.4, dir: 0 }
    },
    { of: { rect: [-11.6,33,1,1,0] }, h: 0.4, hidden: true }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 0, w: 3, h: 3.6, hood: true },
    { t: 'window', mass: 0, edge: 0, x: 2.7, y: 5.4, w: 1.2, h: 7, head: 'round' },
    { t: 'window', mass: 0, edge: 0, x: 5.7, y: 5.4, w: 1.2, h: 8.6, head: 'round' },
    { t: 'window', mass: 0, edge: 0, x: 8.7, y: 5.4, w: 1.2, h: 7, head: 'round' },
    { t: 'door', mass: 3, edge: 1, u: 0.72, w: 1.5, h: 2.5 },
    {
      t: 'rods',
      color: 'e2ddd0',
      lines: [
        [[-14.35,0,30.25],[-13.299999999999999,24,31.3],0.4590000000000001],
        [[-8.85,0,30.25],[-9.9,24,31.3],0.4590000000000001],
        [[-8.85,0,35.75],[-9.9,24,34.7],0.4590000000000001],
        [[-14.35,0,35.75],[-13.299999999999999,24,34.7],0.4590000000000001],
        [[-11.6,0,30.25],[-11.6,24,31.3],0.27],
        [[-8.85,0,33],[-9.9,24,33],0.27],
        [[-11.6,0,35.75],[-11.6,24,34.7],0.27],
        [[-14.35,0,33],[-13.299999999999999,24,33],0.27]
      ]
    },
    { t: 'box', at: [-11.6,4.4,33], size: [5.665,0.34,5.665], color: 'dcd6c8', deg: 0 },
    { t: 'box', at: [-11.6,9.2,33], size: [5.245,0.34,5.245], color: 'dcd6c8', deg: 0 },
    { t: 'box', at: [-11.6,14,33], size: [4.825,0.34,4.825], color: 'dcd6c8', deg: 0 },
    { t: 'box', at: [-11.6,18.8,33], size: [4.405,0.34,4.405], color: 'dcd6c8', deg: 0 },
    { t: 'box', at: [-11.6,23.8,33], size: [4.5,0.8,4.5], color: 'e2ddd0', deg: 0 },
    { t: 'turned', at: [-13.549999999999999,31.05], layers: [[24.6,0.22],[26.6,0.04]], n: 4, color: 'dcd6c8' },
    { t: 'turned', at: [-13.549999999999999,34.95], layers: [[24.6,0.22],[26.6,0.04]], n: 4, color: 'dcd6c8' },
    { t: 'turned', at: [-9.65,31.05], layers: [[24.6,0.22],[26.6,0.04]], n: 4, color: 'dcd6c8' },
    { t: 'turned', at: [-9.65,34.95], layers: [[24.6,0.22],[26.6,0.04]], n: 4, color: 'dcd6c8' },
    { t: 'turned', at: [-11.6,33], layers: [[24.6,1.6],[27,1.15],[40,0.12]], n: 8, color: '5f8a76' },
    {
      t: 'rods',
      color: '4c5a52',
      lines: [
        [[-11.6,39.6,33],[-11.6,43,33],0.09],
        [[-12.35,41.8,33],[-10.85,41.8,33],0.08],
        [[-11.6,41.8,32.25],[-11.6,41.8,33.75],0.08]
      ]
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
