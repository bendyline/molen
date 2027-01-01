// Nørre Vosborg: Noerre Vosborg, a moated manor west of Holstebro: whitewashed ranges with orange tile roofs round a cobbled court, the tall two-storey main wing with stepped gables and pointed gable windows, low side wings and a small turret with a dark cap.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'n_rre_vosborg',
  title: 'Nørre Vosborg',
  anchor: [8.32911058,56.32668066],
  heading: 19.026,
  description: 'Noerre Vosborg, a moated manor west of Holstebro: whitewashed ranges with orange tile roofs round a cobbled court, the tall two-storey main wing with stepped gables and pointed gable windows, low side wings and a small turret with a dark cap.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  ground: false,
  tone: { wall: 'e7e5dd', trim: 'f2f0ea', roof: 'b0603e', base: '8c8a84', glass: '3a4248', door: '4a4438' },
  mat: { wall: 'plaster_lime', roof: 'tile_flat' },
  masses: [
    {
      of: { rect: [20,5,10.1,28.4,0] },
      h: 7,
      floors: 2,
      face: { style: 'georgian', bay: 2.8, w: 1.15, h: 0.6, lights: [2,3], frame: 'e4ded0' },
      faces: { "0": { style: 'lancet', bay: 2, w: 0.85, h: 0.66 } },
      base: { h: 0.5 },
      courses: [1],
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 47, dir: 90, verge: 'stepped', over: 0.35 }
    },
    {
      of: { rect: [-0.7,14.8,32.4,8.8,0] },
      h: 5.4,
      floors: [3,2.4],
      face: { style: 'georgian', bay: 2.8, w: 1.1, h: 0.55, lights: [2,3] },
      base: { h: 0.4 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 46, verge: 'stepped', over: 0.35 }
    },
    {
      of: { rect: [-20.5,0.4,7,27.4,0] },
      h: 3.6,
      floors: 1,
      face: { style: 'georgian', bay: 2.7, w: 1, h: 0.52, lights: [2,3] },
      base: { h: 0.4 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 45, over: 0.4 }
    },
    {
      of: { rect: [-3,-15.1,30.4,8.4,0] },
      h: 3.6,
      floors: 1,
      face: { style: 'georgian', bay: 2.7, w: 1, h: 0.52, lights: [2,3] },
      base: { h: 0.4 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 45, over: 0.4 }
    }
  ],
  parts: [
    {
      t: 'chimneys',
      at: [[20,-3,13.4,0.9,0.9],[20,12,13.4,0.9,0.9],[-8,14.8,11.4,0.9,0.8],[-20.5,-6,7.6,0.9,0.8],[2,-15,8,0.9,0.8]]
    },
    {
      t: 'tower',
      at: [-19,13],
      w: 3.2,
      n: 8,
      h: 10.2,
      stages: [1],
      belfry: { n: 1, w: 0.7, h: 0.45 },
      top: 'onion',
      topH: 2.4,
      topColor: '4a5250',
      finial: 'spire'
    },
    { t: 'bay', mass: 0, edge: 0, w: 3.6, depth: 1.2, y: 0, h: 3.6, floors: 1, shape: 'cant', roof: 'flat' },
    { t: 'door', mass: 0, edge: 1, w: 1.9, h: 2.9, head: 'round', surround: 'arch' },
    { t: 'steps', mass: 0, edge: 1, w: 3, n: 4, h: 0.5, out: 1 },
    { t: 'door', mass: 3, edge: 0, u: 0.3, w: 1.5, h: 2.4, head: 'round' },
    { t: 'door', mass: 3, edge: 0, u: 0.7, w: 1.5, h: 2.4 },
    { t: 'door', mass: 1, edge: 2, w: 1.6, h: 2.5, head: 'round' },
    { t: 'dormers', mass: 0, edges: [1], n: 2, w: 1, h: 1, roof: 'gable' }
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
