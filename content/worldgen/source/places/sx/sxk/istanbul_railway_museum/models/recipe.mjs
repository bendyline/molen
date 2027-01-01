// Istanbul Railway Museum: Sirkeci station, the former end of the Orient Express line, which contains the museum: a long pink and brick building with pointed arches, round colored windows and a raised central block between two clock towers.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'istanbul_railway_museum',
  title: 'Istanbul Railway Museum',
  anchor: [28.97703055,41.01525035],
  heading: -0.603,
  description: 'Sirkeci station, the former end of the Orient Express line, which contains the museum: a long pink and brick building with pointed arches, round colored windows and a raised central block between two clock towers.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -52.8,
    z: -19.4,
    step: 6,
    nx: 19,
    h: [0.9,0.6,0.3,0,-0.2,-0.4,-0.6,-0.7,-0.8,-0.8,-0.8,-0.7,-0.7,-0.6,-0.6,-0.6,-0.7,-0.7,-0.7,1.2,0.8,0.5,0.2,0,-0.1,-0.3,-0.5,-0.6,-0.6,-0.6,-0.5,-0.5,-0.4,-0.4,-0.4,-0.4,-0.4,-0.5,1.5,1.1,0.8,0.6,0.4,0.2,0,-0.2,-0.3,-0.3,-0.3,-0.3,-0.2,-0.2,-0.2,-0.2,-0.2,-0.2,-0.2,1.7,1.4,1.1,0.9,0.7,0.5,0.3,0.1,-0.1,-0.1,-0.1,0,0,0.1,0.1,0.1,0.1,0.1,0,2,1.6,1.3,1,0.8,0.7,0.5,0.3,0.2,0.2,0.2,0.2,0.3,0.3,0.3,0.3,0.3,0.3,0.2,2.2,1.8,1.5,1.2,1,0.8,0.7,0.6,0.4,0.4,0.4,0.4,0.5,0.5,0.5,0.5,0.5,0.5,0.4,2.5,2.1,1.8,1.5,1.3,1.2,1,0.9,0.8,0.8,0.7,0.7,0.7,0.7,0.7,0.7,0.7,0.7,0.6,2.8,2.4,2.1,1.8,1.7,1.5,1.4,1.3,1.2,1.1,1.1,1.1,1.1,1,1,0.9,0.9,0.9,0.9]
  }
};

const design = {
  deg: -0.3,
  tone: { wall: 'd39a82', wall2: 'a95a46', trim: 'e2d6be', roof: '6d7278', base: 'b9ad98', glass: '4a4a50', door: '5a3d30' },
  mat: { wall: 'stucco', wall2: 'brick', trim: 'stone_limestone', roof: 'metal_standing_seam', base: 'stone_granite' },
  masses: [
    {
      of: { rect: [-0.3,-0.4,95,18.8,-0.3] },
      h: 9,
      floors: [6.2,2.8],
      face: {
        style: 'islamic',
        bay: 4.7,
        w: 2.5,
        h: 0.72,
        sillAt: 0.06,
        lights: [2,3],
        surround: 'arch',
        trim: 'e2d6be',
        glass: '4a4a50',
        frame: '6a4b3d',
        rows: { "1": null }
      },
      base: { h: 1, color: 'b9ad98' },
      cornice: 'classical',
      cornicecolor: 'e2d6be',
      courses: [1],
      roof: { type: 'hip', pitch: 20, over: 0.7 }
    },
    {
      of: { rect: [-0.2,-1.4,25,21,-0.3] },
      h: 14.2,
      floors: [7,7],
      slot: 'wall',
      face: {
        style: 'islamic',
        bay: 6.6,
        w: 3,
        h: 0.72,
        sillAt: 0.06,
        lights: [2,3],
        surround: 'arch',
        trim: 'e2d6be',
        glass: '4a4a50',
        frame: '6a4b3d',
        rows: { "1": { style: 'arched', bay: 3.3, w: 1.3, h: 0.5, sillAt: 0.2, surround: 'arch', trim: 'e2d6be' } }
      },
      base: { h: 1, color: 'b9ad98' },
      cornice: 'classical',
      cornicecolor: 'e2d6be',
      courses: [1],
      quoins: 'e2d6be',
      roof: { type: 'mansard', lower: 2.6, lowerRise: 3.4, upper: 18 }
    },
    {
      of: { rect: [-42.6,-0.2,11,21.2,-0.3] },
      h: 11.6,
      floors: [6.4,5],
      face: {
        style: 'islamic',
        bay: 5,
        w: 2.5,
        h: 0.72,
        sillAt: 0.06,
        lights: [2,3],
        surround: 'arch',
        trim: 'e2d6be',
        glass: '4a4a50',
        frame: '6a4b3d',
        rows: { "1": { style: 'arched', bay: 2.5, w: 1.2, h: 0.56, surround: 'arch', trim: 'e2d6be' } }
      },
      base: { h: 1, color: 'b9ad98' },
      cornice: 'classical',
      cornicecolor: 'e2d6be',
      courses: [1],
      quoins: 'e2d6be',
      roof: { type: 'hip', pitch: 30, over: 0.6 }
    },
    {
      of: { rect: [42.4,-0.6,11,20.4,-0.3] },
      h: 11.6,
      floors: [6.4,5],
      face: {
        style: 'islamic',
        bay: 5,
        w: 2.5,
        h: 0.72,
        sillAt: 0.06,
        lights: [2,3],
        surround: 'arch',
        trim: 'e2d6be',
        glass: '4a4a50',
        frame: '6a4b3d',
        rows: { "1": { style: 'arched', bay: 2.5, w: 1.2, h: 0.56, surround: 'arch', trim: 'e2d6be' } }
      },
      base: { h: 1, color: 'b9ad98' },
      cornice: 'classical',
      cornicecolor: 'e2d6be',
      courses: [1],
      quoins: 'e2d6be',
      roof: { type: 'hip', pitch: 30, over: 0.6 }
    },
    {
      of: { rect: [-0.2,-11.8,9.4,3.4,-0.3] },
      h: 12.4,
      floors: 1,
      face: 'blank',
      slot: 'trim',
      color: 'e2d6be',
      base: { h: 1 },
      cornice: 'classical',
      roof: { type: 'flat', parapet: 1 }
    }
  ],
  parts: [
    {
      t: 'door',
      mass: 4,
      edge: 2,
      w: 5.4,
      h: 8.4,
      head: 'round',
      lights: [4,3],
      surround: 'arch',
      color: '5a3d30',
      steps: 3
    },
    { t: 'front', mass: 4, edge: 2, shape: 'arch', w: 7, h: 2.6, thick: 0.6, color: 'e2d6be' },
    {
      t: 'tower',
      at: [-6.6,-12.6],
      w: 2.9,
      h: 19.4,
      deg: -0.3,
      stages: [2,1.6,1],
      face: { bay: 99, n: 1, w: 0.7, h: 0.36, head: 'round' },
      belfry: { n: 1, w: 1.1, h: 0.62, head: 'round' },
      clock: { r: 0.85 },
      cornice: 'classical',
      color: 'e2d6be',
      slot: 'trim',
      top: 'dome',
      topH: 2.8,
      topColor: '6d7278',
      finial: 'spire',
      finialH: 1.6
    },
    {
      t: 'tower',
      at: [6.2,-12.6],
      w: 2.9,
      h: 19.4,
      deg: -0.3,
      stages: [2,1.6,1],
      face: { bay: 99, n: 1, w: 0.7, h: 0.36, head: 'round' },
      belfry: { n: 1, w: 1.1, h: 0.62, head: 'round' },
      clock: { r: 0.85 },
      cornice: 'classical',
      color: 'e2d6be',
      slot: 'trim',
      top: 'dome',
      topH: 2.8,
      topColor: '6d7278',
      finial: 'spire',
      finialH: 1.6
    },
    { t: 'rose', mass: 0, edge: 2, x: 9.35, y: 7.6, r: 0.85, petals: 8, color: 'e2d6be', near: 1 },
    { t: 'rose', mass: 0, edge: 2, x: 14.05, y: 7.6, r: 0.85, petals: 8, color: 'e2d6be', near: 1 },
    { t: 'rose', mass: 0, edge: 2, x: 18.75, y: 7.6, r: 0.85, petals: 8, color: 'e2d6be', near: 1 },
    { t: 'rose', mass: 0, edge: 2, x: 23.450000000000003, y: 7.6, r: 0.85, petals: 8, color: 'e2d6be', near: 1 },
    { t: 'rose', mass: 0, edge: 2, x: 28.15, y: 7.6, r: 0.85, petals: 8, color: 'e2d6be', near: 1 },
    { t: 'rose', mass: 0, edge: 2, x: 32.85, y: 7.6, r: 0.85, petals: 8, color: 'e2d6be', near: 1 },
    { t: 'rose', mass: 0, edge: 2, x: 63.15, y: 7.6, r: 0.85, petals: 8, color: 'e2d6be', near: 1 },
    { t: 'rose', mass: 0, edge: 2, x: 67.85, y: 7.6, r: 0.85, petals: 8, color: 'e2d6be', near: 1 },
    { t: 'rose', mass: 0, edge: 2, x: 72.55, y: 7.6, r: 0.85, petals: 8, color: 'e2d6be', near: 1 },
    { t: 'rose', mass: 0, edge: 2, x: 77.25, y: 7.6, r: 0.85, petals: 8, color: 'e2d6be', near: 1 },
    { t: 'rose', mass: 0, edge: 2, x: 81.95, y: 7.6, r: 0.85, petals: 8, color: 'e2d6be', near: 1 },
    { t: 'rose', mass: 0, edge: 2, x: 86.65, y: 7.6, r: 0.85, petals: 8, color: 'e2d6be', near: 1 },
    { t: 'rose', mass: 0, edge: 0, x: 9.35, y: 7.6, r: 0.85, petals: 8, color: 'e2d6be', near: 1 },
    { t: 'rose', mass: 0, edge: 0, x: 14.05, y: 7.6, r: 0.85, petals: 8, color: 'e2d6be', near: 1 },
    { t: 'rose', mass: 0, edge: 0, x: 18.75, y: 7.6, r: 0.85, petals: 8, color: 'e2d6be', near: 1 },
    { t: 'rose', mass: 0, edge: 0, x: 23.450000000000003, y: 7.6, r: 0.85, petals: 8, color: 'e2d6be', near: 1 },
    { t: 'rose', mass: 0, edge: 0, x: 28.15, y: 7.6, r: 0.85, petals: 8, color: 'e2d6be', near: 1 },
    { t: 'rose', mass: 0, edge: 0, x: 32.85, y: 7.6, r: 0.85, petals: 8, color: 'e2d6be', near: 1 },
    { t: 'rose', mass: 0, edge: 0, x: 63.15, y: 7.6, r: 0.85, petals: 8, color: 'e2d6be', near: 1 },
    { t: 'rose', mass: 0, edge: 0, x: 67.85, y: 7.6, r: 0.85, petals: 8, color: 'e2d6be', near: 1 },
    { t: 'rose', mass: 0, edge: 0, x: 72.55, y: 7.6, r: 0.85, petals: 8, color: 'e2d6be', near: 1 },
    { t: 'rose', mass: 0, edge: 0, x: 77.25, y: 7.6, r: 0.85, petals: 8, color: 'e2d6be', near: 1 },
    { t: 'rose', mass: 0, edge: 0, x: 81.95, y: 7.6, r: 0.85, petals: 8, color: 'e2d6be', near: 1 },
    { t: 'rose', mass: 0, edge: 0, x: 86.65, y: 7.6, r: 0.85, petals: 8, color: 'e2d6be', near: 1 },
    { t: 'bands', mass: 0, ys: [1.9,3.1,4.3,5.5], h: 0.34, out: 0.035, slot: 'wall2', color: 'a95a46', near: 1 },
    {
      t: 'bands',
      mass: 1,
      ys: [2,3.4,4.8,8.2,9.6,11,12.4],
      h: 0.36,
      out: 0.035,
      slot: 'wall2',
      color: 'a95a46',
      near: 1
    },
    { t: 'bands', mass: 2, ys: [1.9,3.3,4.7,8,9.4], h: 0.34, out: 0.035, slot: 'wall2', color: 'a95a46', near: 1 },
    { t: 'bands', mass: 3, ys: [1.9,3.3,4.7,8,9.4], h: 0.34, out: 0.035, slot: 'wall2', color: 'a95a46', near: 1 },
    { t: 'canopy', mass: 0, edge: 0, w: 88, depth: 5, y: 4.9, thick: 0.25, color: '8d8f8c', posts: 12, near: 1 }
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
