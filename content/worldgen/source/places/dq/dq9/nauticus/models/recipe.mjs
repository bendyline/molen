// Nauticus: Nauticus in Norfolk: a long grey metal-clad science center raised on round concrete piers, with a tall glazed gabled bay, its name on the wall, stepped roof superstructures and a radar mast like a ship.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'nauticus',
  title: 'Nauticus',
  anchor: [-76.2952227,36.84760908],
  heading: 23.148,
  description: 'Nauticus in Norfolk: a long grey metal-clad science center raised on round concrete piers, with a tall glazed gabled bay, its name on the wall, stepped roof superstructures and a radar mast like a ship.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-69.87,-30.74],[-73.98,-30.02],[-78.28,-27.92],[-77.78,-25.53],[-78.44,-23.43],[-79.98,-20.96],[-80.58,-16.28],[-79.92,-12.92],[-77.98,-9.6],[-77.89,-5.73],[-73.85,-3.57],[-70.46,-2.94],[18.27,-2.68],[18.98,3.26],[20.21,7.94],[22.09,12.33],[24.52,16.23],[26.81,19.14],[30.95,23.35],[34.65,25.93],[42.36,29.38],[50.52,30.83],[53.94,30.93],[80.65,-23.89],[80.72,-30.41]]
    }
  ],
  parts: []
};

const design = {
  front: 22,
  ground: false,
  tone: { wall: 'a9b0b2', trim: 'c4c9ca', roof: '8c9396', base: '9a9a92', glass: '33505a', door: '2a3438', wall2: '5a666e' },
  mat: { wall: 'metal_painted', wall2: 'metal_painted', roof: 'membrane', trim: 'concrete_panel', base: 'concrete_plain' },
  masses: [
    { of: 'plan', grow: -4, h: 6, floors: 1, face: { style: 'curtain', bay: 4 }, slot: 'wall2', roof: { type: 'none' } },
    {
      of: 'plan',
      y: 6,
      h: 11,
      floors: [5,5],
      face: { style: 'modern', bay: 6, w: 1.6, h: 0.3, sillAt: 0.4, rows: { "1": 'blank' } },
      base: false,
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [18,-13,60,26,0] },
      y: 17,
      h: 4.5,
      floors: 1,
      face: { style: 'modern', bay: 5, w: 2, h: 0.35 },
      roof: { type: 'hip', pitch: 28, top: 24, over: 0.2 }
    },
    { of: { rect: [-34,-17,46,22,0] }, y: 17, h: 3.4, floors: 1, face: 'blank', roof: { type: 'flat', parapet: 0.6 } },
    {
      of: { circle: [6,-14,9,8,22.5] },
      y: 22,
      h: 5,
      floors: 1,
      face: { style: 'ribbon', h: 0.45, sillAt: 0.3 },
      roof: { type: 'flat', parapet: 0.5 }
    }
  ],
  parts: [
    { t: 'column', at: [53.70065573770492,28.576065573770492], r: 2, h: 6, color: 'b6b7ae' },
    { t: 'column', at: [58.53344262295082,18.694098360655737], r: 2, h: 6, color: 'b6b7ae' },
    { t: 'column', at: [63.366229508196724,8.812131147540983], r: 2, h: 6, color: 'b6b7ae' },
    { t: 'column', at: [68.19901639344262,-1.0698360655737682], r: 2, h: 6, color: 'b6b7ae' },
    { t: 'relief', mass: 1, edge: 22, x: 11.5, w: 13, y: 0.1, h: 10.8, d: 0.25, slot: 'glass', color: '35606a' },
    { t: 'front', mass: 1, edge: 22, x: 11.5, w: 15, h: 4.5, shape: 'triangle', thick: 0.5, out: 0.4, color: '6a3a34' },
    { t: 'relief', mass: 1, edge: 22, x: 5, w: 0.35, y: 0.1, h: 10.8, d: 0.45, color: '6a3a34' },
    { t: 'relief', mass: 1, edge: 22, x: 9.3, w: 0.35, y: 0.1, h: 10.8, d: 0.45, color: '6a3a34' },
    { t: 'relief', mass: 1, edge: 22, x: 13.7, w: 0.35, y: 0.1, h: 10.8, d: 0.45, color: '6a3a34' },
    { t: 'relief', mass: 1, edge: 22, x: 18, w: 0.35, y: 0.1, h: 10.8, d: 0.45, color: '6a3a34' },
    { t: 'relief', mass: 1, edge: 22, x: 11.5, w: 14, y: 10.6, h: 0.7, d: 0.6, color: '6a3a34' },
    { t: 'relief', mass: 1, edge: 22, x: 30, w: 2.4, y: 6.2, h: 3.6, d: 0.25, slot: 'wall2', color: '3a4650' },
    { t: 'relief', mass: 1, edge: 22, x: 33.3, w: 2.4, y: 6.2, h: 3.6, d: 0.25, slot: 'wall2', color: '3a4650' },
    { t: 'relief', mass: 1, edge: 22, x: 36.6, w: 2.4, y: 6.2, h: 3.6, d: 0.25, slot: 'wall2', color: '3a4650' },
    { t: 'relief', mass: 1, edge: 22, x: 39.9, w: 2.4, y: 6.2, h: 3.6, d: 0.25, slot: 'wall2', color: '3a4650' },
    { t: 'relief', mass: 1, edge: 22, x: 43.2, w: 2.4, y: 6.2, h: 3.6, d: 0.25, slot: 'wall2', color: '3a4650' },
    { t: 'relief', mass: 1, edge: 22, x: 46.5, w: 2.4, y: 6.2, h: 3.6, d: 0.25, slot: 'wall2', color: '3a4650' },
    { t: 'relief', mass: 1, edge: 22, x: 49.8, w: 2.4, y: 6.2, h: 3.6, d: 0.25, slot: 'wall2', color: '3a4650' },
    {
      t: 'relief',
      mass: 1,
      edge: 22,
      x: 53.099999999999994,
      w: 2.4,
      y: 6.2,
      h: 3.6,
      d: 0.25,
      slot: 'wall2',
      color: '3a4650'
    },
    {
      t: 'rods',
      color: '7a8084',
      lines: [
        [[6,27,-14],[6,39,-14],0.5],
        [[2,33,-14],[10,33,-14],0.22],
        [[3,36,-14],[9,36,-14],0.18],
        [[6,39,-14],[6,43,-14],0.14],
        [[3,27,-11],[6,35,-14],0.2],
        [[9,27,-11],[6,35,-14],0.2]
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
