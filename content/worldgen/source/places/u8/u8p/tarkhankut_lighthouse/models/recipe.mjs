// Tarkhankut Lighthouse: Tarkhankut Lighthouse on the western cape of Crimea: a tall white tapering many-sided stone tower with a column of framed windows, a red door, and a white lantern with iron rails, among low white station buildings by the shore.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'tarkhankut_lighthouse',
  title: 'Tarkhankut Lighthouse',
  anchor: [32.49426892,45.34692648],
  heading: 0,
  description: 'Tarkhankut Lighthouse on the western cape of Crimea: a tall white tapering many-sided stone tower with a column of framed windows, a red door, and a white lantern with iron rails, among low white station buildings by the shore.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -41.8,
    z: -41.1,
    step: 6,
    nx: 16,
    h: [-2,-1.9,-1.9,-1.7,-1.3,-1,-0.9,-0.9,-0.9,-0.9,-0.9,-0.9,-0.9,-0.9,-0.9,-0.9,-2,-1.9,-1.6,-1.3,-1.1,-0.9,-0.9,-0.9,-0.9,-0.9,-0.9,-0.9,-0.9,-0.9,-0.9,-0.9,-1.9,-1.7,-1.3,-0.9,-0.9,-0.8,-0.8,-0.8,-0.8,-0.8,-0.8,-0.8,-0.8,-0.8,-0.8,-0.8,-1.6,-1.3,-1.1,-0.9,-0.7,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,-1.3,-0.9,-0.9,-0.9,-0.5,-0.1,0,0,0,0,0,0,0,0,0,0,-1.3,-0.8,-0.7,-0.5,-0.3,0,0,0,0,0,0,0,0,0,0,0,-1.3,-0.8,-0.4,-0.1,-0.1,0,0,0,0,0,0,0,0,0,0,0,-1.6,-1.1,-0.7,-0.3,-0.1,0,0,0,0.1,0.3,0.4,0.4,0.3,0.2,0,0,-2,-1.7,-1.2,-0.7,-0.3,0,0,0,0.2,0.6,0.8,0.8,0.8,0.4,0,0,-2.2,-2,-1.4,-0.9,-0.6,-0.2,-0.1,0,0.3,0.8,1.1,1.1,1,0.5,0,0,-2.3,-2,-1.4,-0.9,-0.8,-0.6,-0.4,-0.1,0.3,0.8,1.1,1.1,1,0.5,0,0,-2.3,-2.1,-1.5,-1,-1,-1,-0.7,-0.2,0.2,0.7,1,1,1,0.5,0,0]
  }
};

const design = {
  tone: { wall: 'efede6', trim: 'e8e6de', roof: '6a6660', base: '2b2b2a', glass: '303c45', door: '9c4a3c' },
  mat: { wall: 'plaster_lime', trim: 'stone_limestone', roof: 'metal_standing_seam', base: 'stone_granite' },
  masses: [
    {
      of: { ring: [[-1.6,8.5],[-4.3,14.2],[4.1,18.4],[7,12.5]] },
      h: 3,
      floors: 1,
      color: 'e8e5dc',
      face: { style: 'cottage', bay: 3, w: 0.95, h: 0.48, lights: [2,2], surround: 'flat', trim: 'd8d4ca' },
      base: { h: 0.35 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 34, over: 0.3, color: '4c4a46', maxGable: 20 }
    },
    {
      of: { ring: [[34.9,-12.5],[12.1,12.1],[17.7,17.3],[40.6,-7.2]] },
      h: 3.4,
      floors: 1,
      color: 'ebe9e2',
      face: { style: 'cottage', bay: 3, w: 0.95, h: 0.48, lights: [2,2], surround: 'flat', trim: 'd8d4ca' },
      base: { h: 0.35 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 22, over: 0.3, color: '8a8880' }
    },
    {
      of: { ring: [[-4.7,-22.1],[0.1,-17.5],[14.4,-32.2],[9.5,-36.8]] },
      h: 3.2,
      floors: 1,
      color: 'e8e5dc',
      face: { style: 'cottage', bay: 3, w: 0.95, h: 0.48, lights: [2,2], surround: 'flat', trim: 'd8d4ca' },
      base: { h: 0.3 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { ring: [[-37.2,-10.2],[-26.8,1.8],[-22.8,-1.6],[-33.3,-13.5]] },
      h: 3,
      floors: 1,
      color: 'e8e5dc',
      face: { style: 'cottage', bay: 3, w: 0.95, h: 0.48, lights: [2,2], surround: 'flat', trim: 'd8d4ca' },
      base: { h: 0.35 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 26, over: 0.3, color: '8a5142' }
    }
  ],
  parts: [
    {
      t: 'beacon',
      at: [0,0],
      h: 28,
      r: 4.7,
      top: 2.55,
      n: 12,
      color: 'efede6',
      marks: [[0,1.2,"2b2b2a"]],
      door: { deg: 0, w: 1.6, h: 3, color: '9c4a3c' },
      windows: { n: 5, deg: [0,90], from: 6, to: 25, w: 0.75, h: 1.2, frame: 'd6d2c6' },
      gallery: { out: 0.7, style: 'corbel', color: '55585c' },
      lantern: { r: 1.9, h: 2.9, sill: 0.6, n: 12, color: 'd8d8d2', roof: 'b9bcb8', top: 'dome', rise: 0.95, vane: true }
    },
    {
      t: 'turned',
      at: [0,0],
      n: 12,
      slot: 'trim',
      color: 'e6e3da',
      layers: [[3.6,4.3999999999999995],[3.62,4.6],[3.85,4.6],[3.87,4.3999999999999995]]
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
