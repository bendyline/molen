// Cartmel Priory: Cartmel Priory: a grey stone cross church with battlemented walls, low slate roofs, a great traceried east window and the odd crossing tower whose upper belfry is set diagonally on the lower stage.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'cartmel_priory',
  title: 'Cartmel Priory',
  anchor: [-2.95235196,54.20119986],
  heading: 85.23635831,
  description: 'Cartmel Priory: a grey stone cross church with battlemented walls, low slate roofs, a great traceried east window and the odd crossing tower whose upper belfry is set diagonally on the lower stage.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: '858176', trim: '9d988a', roof: '6a6c6e', base: '6e6a61', glass: '2a3036', door: '43382c' },
  mat: { wall: 'stone_drywall', roof: 'slate', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [1.8,15.4,9.6,21.6,0] },
      h: 12.4,
      floors: 1,
      face: { style: 'gothic', bay: 4.6, w: 1.4, h: 0.24, sillAt: 0.68, lights: [3,3] },
      roof: { type: 'gable', pitch: 31, over: 0.15, verge: 'coped', dir: 90 }
    },
    {
      of: { rect: [-4.9,16,4.2,20.6,0] },
      h: 6.6,
      floors: 1,
      face: { style: 'gothic', bay: 4.6, w: 2.2, h: 0.66, sillAt: 0.18, lights: [3,3] },
      base: { h: 0.7, out: 0.14 },
      roof: { type: 'shed', rise: 2.8, down: 180, over: 0.3 }
    },
    {
      of: { rect: [8.6,16,4.4,20.6,0] },
      h: 6.6,
      floors: 1,
      face: { style: 'gothic', bay: 4.6, w: 2.2, h: 0.66, sillAt: 0.18, lights: [3,3] },
      base: { h: 0.7, out: 0.14 },
      roof: { type: 'shed', rise: 2.8, down: 0, over: 0.3 }
    },
    {
      of: { rect: [1.8,-16.3,9.6,19.8,0] },
      h: 12.4,
      floors: 1,
      face: { style: 'gothic', bay: 4.8, w: 1.6, h: 0.26, sillAt: 0.66, lights: [3,3] },
      faces: { "2": 'blank' },
      roof: { type: 'gable', pitch: 31, over: 0.15, verge: 'coped', dir: 90 }
    },
    {
      of: { rect: [-5,-15,4.2,17.4,0] },
      h: 6.6,
      floors: 1,
      face: { style: 'gothic', bay: 4.6, w: 2.2, h: 0.66, sillAt: 0.18, lights: [3,3] },
      base: { h: 0.7, out: 0.14 },
      roof: { type: 'shed', rise: 2.8, down: 180, over: 0.3 }
    },
    {
      of: { rect: [10.8,-15.5,8.4,20.4,0] },
      h: 6.6,
      floors: 1,
      face: { style: 'gothic', bay: 4.6, w: 2.2, h: 0.66, sillAt: 0.18, lights: [3,3] },
      base: { h: 0.7, out: 0.14 },
      roof: { type: 'gable', pitch: 27, over: 0.35, dir: 90, verge: 'coped' }
    },
    {
      of: { rect: [0,-0.6,39.4,11.4,0] },
      h: 13,
      floors: 1,
      face: { style: 'gothic', bay: 6, w: 2.8, h: 0.54, sillAt: 0.18, lights: [3,3] },
      base: { h: 0.7, out: 0.14 },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 31, over: 0.15, verge: 'coped', dir: 0 }
    },
    {
      of: { rect: [1.8,-0.6,10.4,10.4,0] },
      y: 13,
      h: 9,
      floors: 1,
      face: { style: 'gothic', bay: 3, w: 1, h: 0.45, sillAt: 0.3, n: 2 },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.7, crenel: { w: 0.7, gap: 0.6, h: 0.7 } }
    },
    {
      of: { rect: [1.8,-0.6,7.3,7.3,45] },
      y: 22,
      h: 8.2,
      floors: 1,
      color: '8a867a',
      face: 'blank',
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.7, gap: 0.6, h: 0.7 } }
    },
    {
      of: { rect: [14.6,9.4,4,4.4,0] },
      h: 3.2,
      floors: 1,
      face: 'blank',
      roof: { type: 'gable', pitch: 42, over: 0.35, dir: 0 }
    }
  ],
  parts: [
    { t: 'window', mass: 3, edge: 2, y: 2.4, w: 7.4, h: 10, head: 'pointed' },
    { t: 'window', mass: 0, edge: 0, y: 4, w: 4.4, h: 7.6, head: 'pointed' },
    { t: 'door', mass: 0, edge: 0, w: 2.2, h: 3.2, head: 'round' },
    { t: 'door', mass: 9, edge: 1, w: 1.5, h: 2.5, head: 'pointed' },
    { t: 'window', mass: 8, edge: 0, y: 2.2, w: 3.2, h: 4.4, head: 'round' },
    { t: 'window', mass: 8, edge: 1, y: 2.2, w: 3.2, h: 4.4, head: 'round' },
    { t: 'window', mass: 8, edge: 2, y: 2.2, w: 3.2, h: 4.4, head: 'round' },
    { t: 'window', mass: 8, edge: 3, y: 2.2, w: 3.2, h: 4.4, head: 'round' },
    {
      t: 'turned',
      at: [6.7,-0.6],
      layers: [[22,0.35],[31.4,0.35],[31.5,0.42],[31.9,0.42]],
      n: 4,
      color: '9d988a',
      near: 1
    },
    { t: 'turned', at: [6.7,-0.6], layers: [[31.9,0.35],[33.6,0.05]], n: 4, color: '9d988a', near: 1 },
    {
      t: 'turned',
      at: [1.8000000000000003,4.300000000000001],
      layers: [[22,0.35],[31.4,0.35],[31.5,0.42],[31.9,0.42]],
      n: 4,
      color: '9d988a',
      near: 1
    },
    {
      t: 'turned',
      at: [1.8000000000000003,4.300000000000001],
      layers: [[31.9,0.35],[33.6,0.05]],
      n: 4,
      color: '9d988a',
      near: 1
    },
    {
      t: 'turned',
      at: [-3.1000000000000005,-0.5999999999999994],
      layers: [[22,0.35],[31.4,0.35],[31.5,0.42],[31.9,0.42]],
      n: 4,
      color: '9d988a',
      near: 1
    },
    {
      t: 'turned',
      at: [-3.1000000000000005,-0.5999999999999994],
      layers: [[31.9,0.35],[33.6,0.05]],
      n: 4,
      color: '9d988a',
      near: 1
    },
    {
      t: 'turned',
      at: [1.7999999999999992,-5.5],
      layers: [[22,0.35],[31.4,0.35],[31.5,0.42],[31.9,0.42]],
      n: 4,
      color: '9d988a',
      near: 1
    },
    { t: 'turned', at: [1.7999999999999992,-5.5], layers: [[31.9,0.35],[33.6,0.05]], n: 4, color: '9d988a', near: 1 },
    {
      t: 'turned',
      at: [-19.4,-6],
      layers: [[0,0.7],[15.2,0.7],[15.299999999999999,0.84],[15.7,0.84]],
      n: 4,
      color: '858176',
      near: 1
    },
    { t: 'turned', at: [-19.4,-6], layers: [[15.7,0.7],[17.8,0.05]], n: 4, color: '9d988a', near: 1 },
    {
      t: 'turned',
      at: [-19.4,4.800000000000001],
      layers: [[0,0.7],[15.2,0.7],[15.299999999999999,0.84],[15.7,0.84]],
      n: 4,
      color: '858176',
      near: 1
    },
    { t: 'turned', at: [-19.4,4.800000000000001], layers: [[15.7,0.7],[17.8,0.05]], n: 4, color: '9d988a', near: 1 },
    {
      t: 'turned',
      at: [19.4,-6],
      layers: [[0,0.7],[15.2,0.7],[15.299999999999999,0.84],[15.7,0.84]],
      n: 4,
      color: '858176',
      near: 1
    },
    { t: 'turned', at: [19.4,-6], layers: [[15.7,0.7],[17.8,0.05]], n: 4, color: '9d988a', near: 1 },
    {
      t: 'turned',
      at: [19.4,4.800000000000001],
      layers: [[0,0.7],[15.2,0.7],[15.299999999999999,0.84],[15.7,0.84]],
      n: 4,
      color: '858176',
      near: 1
    },
    { t: 'turned', at: [19.4,4.800000000000001], layers: [[15.7,0.7],[17.8,0.05]], n: 4, color: '9d988a', near: 1 },
    {
      t: 'turned',
      at: [-2.9000000000000004,-26],
      layers: [[0,0.7],[15.2,0.7],[15.299999999999999,0.84],[15.7,0.84]],
      n: 4,
      color: '858176',
      near: 1
    },
    { t: 'turned', at: [-2.9000000000000004,-26], layers: [[15.7,0.7],[17.8,0.05]], n: 4, color: '9d988a', near: 1 },
    {
      t: 'turned',
      at: [6.5,-26],
      layers: [[0,0.7],[15.2,0.7],[15.299999999999999,0.84],[15.7,0.84]],
      n: 4,
      color: '858176',
      near: 1
    },
    { t: 'turned', at: [6.5,-26], layers: [[15.7,0.7],[17.8,0.05]], n: 4, color: '9d988a', near: 1 },
    { t: 'box', at: [-2.9,12.3,5.7], size: [0.4,0.9,0.7], color: '9d988a', deg: 0, near: 1 },
    { t: 'box', at: [-2.9,12.3,7.1], size: [0.4,0.9,0.7], color: '9d988a', deg: 0, near: 1 },
    { t: 'box', at: [-2.9,12.3,8.5], size: [0.4,0.9,0.7], color: '9d988a', deg: 0, near: 1 },
    { t: 'box', at: [-2.9,12.3,9.899999999999999], size: [0.4,0.9,0.7], color: '9d988a', deg: 0, near: 1 },
    { t: 'box', at: [-2.9,12.3,11.3], size: [0.4,0.9,0.7], color: '9d988a', deg: 0, near: 1 },
    { t: 'box', at: [-2.9,12.3,12.7], size: [0.4,0.9,0.7], color: '9d988a', deg: 0, near: 1 },
    { t: 'box', at: [-2.9,12.3,14.099999999999998], size: [0.4,0.9,0.7], color: '9d988a', deg: 0, near: 1 },
    { t: 'box', at: [-2.9,12.3,15.5], size: [0.4,0.9,0.7], color: '9d988a', deg: 0, near: 1 },
    { t: 'box', at: [-2.9,12.3,16.9], size: [0.4,0.9,0.7], color: '9d988a', deg: 0, near: 1 },
    { t: 'box', at: [-2.9,12.3,18.3], size: [0.4,0.9,0.7], color: '9d988a', deg: 0, near: 1 },
    { t: 'box', at: [-2.9,12.3,19.7], size: [0.4,0.9,0.7], color: '9d988a', deg: 0, near: 1 },
    { t: 'box', at: [-2.9,12.3,21.099999999999998], size: [0.4,0.9,0.7], color: '9d988a', deg: 0, near: 1 },
    { t: 'box', at: [-2.9,12.3,22.499999999999996], size: [0.4,0.9,0.7], color: '9d988a', deg: 0, near: 1 },
    { t: 'box', at: [-2.9,12.3,23.9], size: [0.4,0.9,0.7], color: '9d988a', deg: 0, near: 1 },
    { t: 'box', at: [-2.9,12.3,25.299999999999997], size: [0.4,0.9,0.7], color: '9d988a', deg: 0, near: 1 },
    { t: 'box', at: [-2.9,12.3,-25.3], size: [0.4,0.9,0.7], color: '9d988a', deg: 0, near: 1 },
    { t: 'box', at: [-2.9,12.3,-23.900000000000002], size: [0.4,0.9,0.7], color: '9d988a', deg: 0, near: 1 },
    { t: 'box', at: [-2.9,12.3,-22.5], size: [0.4,0.9,0.7], color: '9d988a', deg: 0, near: 1 },
    { t: 'box', at: [-2.9,12.3,-21.1], size: [0.4,0.9,0.7], color: '9d988a', deg: 0, near: 1 },
    { t: 'box', at: [-2.9,12.3,-19.700000000000003], size: [0.4,0.9,0.7], color: '9d988a', deg: 0, near: 1 },
    { t: 'box', at: [-2.9,12.3,-18.3], size: [0.4,0.9,0.7], color: '9d988a', deg: 0, near: 1 },
    { t: 'box', at: [-2.9,12.3,-16.900000000000002], size: [0.4,0.9,0.7], color: '9d988a', deg: 0, near: 1 },
    { t: 'box', at: [-2.9,12.3,-15.500000000000002], size: [0.4,0.9,0.7], color: '9d988a', deg: 0, near: 1 },
    { t: 'box', at: [-2.9,12.3,-14.100000000000001], size: [0.4,0.9,0.7], color: '9d988a', deg: 0, near: 1 },
    { t: 'box', at: [-2.9,12.3,-12.700000000000001], size: [0.4,0.9,0.7], color: '9d988a', deg: 0, near: 1 },
    { t: 'box', at: [-2.9,12.3,-11.3], size: [0.4,0.9,0.7], color: '9d988a', deg: 0, near: 1 },
    { t: 'box', at: [-2.9,12.3,-9.900000000000002], size: [0.4,0.9,0.7], color: '9d988a', deg: 0, near: 1 },
    { t: 'box', at: [-2.9,12.3,-8.500000000000004], size: [0.4,0.9,0.7], color: '9d988a', deg: 0, near: 1 },
    { t: 'box', at: [-2.9,12.3,-7.100000000000001], size: [0.4,0.9,0.7], color: '9d988a', deg: 0, near: 1 },
    { t: 'box', at: [6.5,12.3,5.7], size: [0.4,0.9,0.7], color: '9d988a', deg: 0, near: 1 },
    { t: 'box', at: [6.5,12.3,7.1], size: [0.4,0.9,0.7], color: '9d988a', deg: 0, near: 1 },
    { t: 'box', at: [6.5,12.3,8.5], size: [0.4,0.9,0.7], color: '9d988a', deg: 0, near: 1 },
    { t: 'box', at: [6.5,12.3,9.899999999999999], size: [0.4,0.9,0.7], color: '9d988a', deg: 0, near: 1 },
    { t: 'box', at: [6.5,12.3,11.3], size: [0.4,0.9,0.7], color: '9d988a', deg: 0, near: 1 },
    { t: 'box', at: [6.5,12.3,12.7], size: [0.4,0.9,0.7], color: '9d988a', deg: 0, near: 1 },
    { t: 'box', at: [6.5,12.3,14.099999999999998], size: [0.4,0.9,0.7], color: '9d988a', deg: 0, near: 1 },
    { t: 'box', at: [6.5,12.3,15.5], size: [0.4,0.9,0.7], color: '9d988a', deg: 0, near: 1 },
    { t: 'box', at: [6.5,12.3,16.9], size: [0.4,0.9,0.7], color: '9d988a', deg: 0, near: 1 },
    { t: 'box', at: [6.5,12.3,18.3], size: [0.4,0.9,0.7], color: '9d988a', deg: 0, near: 1 },
    { t: 'box', at: [6.5,12.3,19.7], size: [0.4,0.9,0.7], color: '9d988a', deg: 0, near: 1 },
    { t: 'box', at: [6.5,12.3,21.099999999999998], size: [0.4,0.9,0.7], color: '9d988a', deg: 0, near: 1 },
    { t: 'box', at: [6.5,12.3,22.499999999999996], size: [0.4,0.9,0.7], color: '9d988a', deg: 0, near: 1 },
    { t: 'box', at: [6.5,12.3,23.9], size: [0.4,0.9,0.7], color: '9d988a', deg: 0, near: 1 },
    { t: 'box', at: [6.5,12.3,25.299999999999997], size: [0.4,0.9,0.7], color: '9d988a', deg: 0, near: 1 },
    { t: 'box', at: [6.5,12.3,-25.3], size: [0.4,0.9,0.7], color: '9d988a', deg: 0, near: 1 },
    { t: 'box', at: [6.5,12.3,-23.900000000000002], size: [0.4,0.9,0.7], color: '9d988a', deg: 0, near: 1 },
    { t: 'box', at: [6.5,12.3,-22.5], size: [0.4,0.9,0.7], color: '9d988a', deg: 0, near: 1 },
    { t: 'box', at: [6.5,12.3,-21.1], size: [0.4,0.9,0.7], color: '9d988a', deg: 0, near: 1 },
    { t: 'box', at: [6.5,12.3,-19.700000000000003], size: [0.4,0.9,0.7], color: '9d988a', deg: 0, near: 1 },
    { t: 'box', at: [6.5,12.3,-18.3], size: [0.4,0.9,0.7], color: '9d988a', deg: 0, near: 1 },
    { t: 'box', at: [6.5,12.3,-16.900000000000002], size: [0.4,0.9,0.7], color: '9d988a', deg: 0, near: 1 },
    { t: 'box', at: [6.5,12.3,-15.500000000000002], size: [0.4,0.9,0.7], color: '9d988a', deg: 0, near: 1 },
    { t: 'box', at: [6.5,12.3,-14.100000000000001], size: [0.4,0.9,0.7], color: '9d988a', deg: 0, near: 1 },
    { t: 'box', at: [6.5,12.3,-12.700000000000001], size: [0.4,0.9,0.7], color: '9d988a', deg: 0, near: 1 },
    { t: 'box', at: [6.5,12.3,-11.3], size: [0.4,0.9,0.7], color: '9d988a', deg: 0, near: 1 },
    { t: 'box', at: [6.5,12.3,-9.900000000000002], size: [0.4,0.9,0.7], color: '9d988a', deg: 0, near: 1 },
    { t: 'box', at: [6.5,12.3,-8.500000000000004], size: [0.4,0.9,0.7], color: '9d988a', deg: 0, near: 1 },
    { t: 'box', at: [6.5,12.3,-7.100000000000001], size: [0.4,0.9,0.7], color: '9d988a', deg: 0, near: 1 },
    { t: 'clock', mass: 7, edge: 1, y: 4.6, r: 1.1 },
    { t: 'buttresses', mass: 6, edges: [1,3], n: 2, w: 1, d: 0.9, h: 12.4 }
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
