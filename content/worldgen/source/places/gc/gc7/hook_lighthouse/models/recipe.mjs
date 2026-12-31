// Hook Lighthouse: Hook Lighthouse in County Wexford: the massive medieval round tower painted in broad white and black bands, with a narrower white upper turret, red gallery and white lantern, beside white keepers’ houses with dark roofs behind a white wall.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'hook_lighthouse',
  title: 'Hook Lighthouse',
  anchor: [-6.92945963,52.12376558],
  heading: 0,
  description: 'Hook Lighthouse in County Wexford: the massive medieval round tower painted in broad white and black bands, with a narrower white upper turret, red gallery and white lantern, beside white keepers’ houses with dark roofs behind a white wall.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -28.2,
    z: -58.8,
    step: 6,
    nx: 15,
    h: [0.3,0.6,0.7,0.9,0.9,1,1,1,1,1,1,1,1,1,1.1,0.3,0.5,0.7,0.8,0.8,0.8,0.8,0.8,0.8,0.8,0.8,0.8,0.8,0.9,0.9,0.2,0.4,0.6,0.7,0.7,0.7,0.7,0.7,0.7,0.7,0.7,0.7,0.7,0.7,0.8,0.1,0.4,0.5,0.6,0.6,0.6,0.6,0.5,0.5,0.5,0.5,0.5,0.5,0.6,0.8,0.1,0.3,0.4,0.6,0.5,0.5,0.4,0.4,0.4,0.4,0.4,0.4,0.4,0.5,0.8,0,0.2,0.4,0.5,0.4,0.4,0.3,0.3,0.3,0.2,0.3,0.3,0.3,0.5,0.8,-0.1,0.1,0.3,0.4,0.3,0.2,0.2,0.2,0.1,0.3,0.8,1.1,0.9,0.8,0.9,-0.1,0,0.2,0.3,0.2,0.2,0.1,0,0,0.4,1.7,2.3,1.8,1.4,1.1,-0.2,0,0.1,0.2,0.2,0.1,0,-0.1,-0.1,0.4,2,2.7,2.1,1.6,0.9,-0.2,0,0.1,0.2,0.1,0,-0.1,-0.1,-0.1,0.4,1.9,2.7,2.1,1.4,0.5,-0.2,0,0.1,0.1,0,0,-0.1,-0.2,-0.2,0.3,1.9,2.6,1.9,1.1,0.3,-0.2,0,0,0,0,0,-0.1,-0.2,-0.2,0.3,1.9,2.5,1.6,0.8,0.2,1.2,1.5,1.5,1.5,1.5,1.5,1.4,1.3,1.1,1.2,2,2.2,1.4,0.6,-0.1,3,3.4,3.4,3.4,3.4,3.4,3.4,3.3,2.8,2.5,2.1,1.7,1.2,0.5,-0.5,2.8,3,3.3,3.4,3.4,3.4,3.2,2.9,2.6,2.3,1.8,1.2,0.5,-0.2,-1.1]
  }
};

const design = {
  tone: { wall: 'f0efea', trim: 'e8e7e1', roof: '3b3d42', base: 'b4b0a6', glass: '34424b', door: '8e2f28' },
  mat: { wall: 'plaster_lime', trim: 'plaster_lime', roof: 'slate', base: 'stone_limestone' },
  masses: [
    {
      of: { ring: [[20.3,-15.7],[23.6,-25.7],[36.6,-21.4],[29.5,-12.2]] },
      h: 5.4,
      floors: 2,
      color: 'f0efea',
      face: { style: 'cottage', bay: 3, w: 0.95, h: 0.48, lights: [2,2], surround: 'flat', trim: 'd8d4ca' },
      base: { h: 0.35 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 38, over: 0.3, color: '3b3d42', maxGable: 20 }
    },
    {
      of: { ring: [[23.6,-25.7],[29.2,-42.8],[38.6,-39.7],[33,-22.6]] },
      h: 3.2,
      floors: 1,
      color: 'f0efea',
      face: { style: 'cottage', bay: 3, w: 0.95, h: 0.48, lights: [2,2], surround: 'flat', trim: 'd8d4ca' },
      base: { h: 0.35 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 30, over: 0.3, color: '3b3d42', maxGable: 20 }
    },
    {
      of: { ring: [[29.2,-42.8],[32.8,-54.4],[45.6,-50.3],[40.4,-39.1]] },
      h: 5.4,
      floors: 2,
      color: 'f0efea',
      face: { style: 'cottage', bay: 3, w: 0.95, h: 0.48, lights: [2,2], surround: 'flat', trim: 'd8d4ca' },
      base: { h: 0.35 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 38, over: 0.3, color: '3b3d42', maxGable: 20 }
    },
    {
      of: { ring: [[-10.8,3.4],[-2.8,7.8],[-6.5,14.6],[-14.5,10.2]] },
      h: 5.6,
      floors: 2,
      face: { style: 'ribbon', h: 0.4 },
      base: { h: 0.4 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { ring: [[-14.2,-15.5],[-10.5,-13.5],[-13.6,-7.8],[-17.4,-9.8]] },
      h: 2.8,
      floors: 1,
      color: 'f0efea',
      face: { style: 'cottage', bay: 3, w: 0.95, h: 0.48, lights: [2,2], surround: 'flat', trim: 'd8d4ca' },
      base: { h: 0.35 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 28, over: 0.3, color: 'b0402f', maxGable: 20 }
    }
  ],
  parts: [
    {
      t: 'beacon',
      at: [0,0.3],
      h: 23.6,
      r: 6.6,
      top: 6.05,
      curve: 0,
      color: 'f0efea',
      marks: [[5.9,11.8,"23252a"],[17.7,23.6,"23252a"]],
      door: { deg: 90, w: 1.2, h: 2.3 },
      windows: { n: 4, deg: [255,75], from: 3, to: 20, w: 0.5, h: 0.8, frame: false },
      gallery: { out: 0.25, style: 'plain', color: 'e8e7e1' },
      lantern: false
    },
    {
      t: 'beacon',
      at: [0,0.3],
      y: 23.6,
      h: 5.4,
      r: 3.1,
      top: 3,
      curve: 0,
      color: 'f0efea',
      door: { deg: 270, w: 0.9, h: 1.9 },
      windows: { n: 1, deg: [250,320,70], from: 2.4, to: 3.4, w: 0.5, h: 0.8 },
      gallery: { out: 0.75, style: 'corbel', color: 'b73527', deck: 'b73527' },
      lantern: { r: 1.95, h: 2.5, sill: 0.9, n: 12, color: 'ecebe6', roof: 'ecebe6', top: 'dome', rise: 1.5, vane: true }
    },
    {
      t: 'chimneys',
      at: [[24,-18,9.6,1.3,0.8,-18],[31,-24,9.6,1.3,0.8,-18],[34,-42,9.6,1.3,0.8,-18],[42,-51,9.6,1.3,0.8,-18]],
      color: 'f0efea',
      potColor: '3a3330'
    },
    {
      t: 'wall',
      path: [[-24,-14],[-19,8],[-10,20],[8,17],[15,3],[18,-13]],
      h: 1.8,
      thick: 0.45,
      color: 'eceae4',
      slot: 'trim'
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
