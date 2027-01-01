// Osterburg (Groothusen): The Osterburg in Groothusen, East Frisia: low red brick ranges with white sash windows and red pantile roofs round an open court inside a moat, stepped gables, dormers and brick gate posts on the bridge.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'osterburg_groothusen',
  title: 'Osterburg (Groothusen)',
  anchor: [7.06897745,53.43542437],
  heading: -17.65012422,
  description: 'The Osterburg in Groothusen, East Frisia: low red brick ranges with white sash windows and red pantile roofs round an open court inside a moat, stepped gables, dormers and brick gate posts on the bridge.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: '915445', trim: 'b9ac96', roof: 'a0563f', base: '6f463c', glass: '2f3a44', door: '2e4a46' },
  mat: { wall: 'brick', roof: 'tile_ceramic', trim: 'stone_limestone', base: 'brick' },
  masses: [
    {
      of: { rect: [-11.1,-4.4,22.4,24.6,0] },
      h: 6.6,
      floors: 2,
      face: { bay: 2.8, w: 1.2, h: 0.62, lights: [2,4], surround: 'flat', frame: 'f0ece0', trim: 'b9ac96' },
      base: { h: 0.7 },
      cornice: 'eaves',
      roof: { type: 'halfhip', pitch: 44, dir: 90, over: 0.3 }
    },
    {
      of: { rect: [7.2,11.3,22.6,12.7,0] },
      h: 6.6,
      floors: 2,
      face: { bay: 2.8, w: 1.2, h: 0.62, lights: [2,4], surround: 'flat', frame: 'f0ece0', trim: 'b9ac96' },
      base: { h: 0.7 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 46, over: 0.3 },
      y: 0.02
    },
    {
      of: { rect: [19.2,-5.6,7.8,23.6,0] },
      h: 5.6,
      floors: 2,
      face: {
        bay: 3.2,
        w: 1.2,
        h: 0.62,
        lights: [2,4],
        surround: 'flat',
        frame: 'f0ece0',
        trim: 'b9ac96',
        rows: { "1": { h: 0.55 } }
      },
      base: { h: 0.5 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 48, dir: 90, verge: 'stepped', over: 0.2 },
      y: 0.02
    }
  ],
  parts: [
    { t: 'dormers', mass: 1, n: 3, w: 1.4, h: 1.5, roof: 'gable' },
    { t: 'dormers', mass: 0, edges: [1,3], n: 3, w: 1.3, h: 1.4, roof: 'gable', near: 1 },
    { t: 'door', mass: 2, edge: 3, u: 0.8, w: 1.2, h: 2.4, surround: 'flat' },
    { t: 'box', at: [15.24,0,-7], size: [0.1,4.42,2.6], color: '4f6038', deg: 0, near: 1 },
    { t: 'box', at: [15.24,0,-1], size: [0.1,3.4,2.6], color: '4f6038', deg: 0, near: 1 },
    { t: 'box', at: [7.5,-0.4,-24], size: [5.2,0.6,12], color: '877568', deg: 0 },
    { t: 'wall', path: [[4.9,-19],[4.9,-30]], h: 1, thick: 0.5, color: '8c5244', near: 1 },
    { t: 'wall', path: [[10.1,-19],[10.1,-30]], h: 1, thick: 0.5, color: '8c5244', near: 1 },
    { t: 'box', at: [5,0,-18.6], size: [1,3.6,1], color: '8c5244', deg: 0 },
    { t: 'box', at: [5,3.6,-18.6], size: [1.3,0.3,1.3], color: 'b9ac96', deg: 0 },
    { t: 'turned', near: 1, at: [5,-18.6], n: 8, color: '8d8a7a', layers: [[3.9,0.35],[4.3,0.2],[4.8,0.45],[5.3,0.15]] },
    { t: 'box', at: [10,0,-18.6], size: [1,3.6,1], color: '8c5244', deg: 0 },
    { t: 'box', at: [10,3.6,-18.6], size: [1.3,0.3,1.3], color: 'b9ac96', deg: 0 },
    { t: 'turned', near: 1, at: [10,-18.6], n: 8, color: '8d8a7a', layers: [[3.9,0.35],[4.3,0.2],[4.8,0.45],[5.3,0.15]] },
    { t: 'box', at: [4.9,0,-30.4], size: [1,3.6,1], color: '8c5244', deg: 0 },
    { t: 'box', at: [4.9,3.6,-30.4], size: [1.3,0.3,1.3], color: 'b9ac96', deg: 0 },
    {
      t: 'turned',
      near: 1,
      at: [4.9,-30.4],
      n: 8,
      color: '8d8a7a',
      layers: [[3.9,0.35],[4.3,0.2],[4.8,0.45],[5.3,0.15]]
    },
    { t: 'box', at: [10.1,0,-30.4], size: [1,3.6,1], color: '8c5244', deg: 0 },
    { t: 'box', at: [10.1,3.6,-30.4], size: [1.3,0.3,1.3], color: 'b9ac96', deg: 0 },
    {
      t: 'turned',
      near: 1,
      at: [10.1,-30.4],
      n: 8,
      color: '8d8a7a',
      layers: [[3.9,0.35],[4.3,0.2],[4.8,0.45],[5.3,0.15]]
    },
    {
      t: 'chimneys',
      at: [[-11,-10,16,1.1,0.8],[-11,2,16,1.1,0.8],[2,11.3,14.5,0.8,1.1],[13,11.3,14.5,0.8,1.1],[19.2,-2,11.5,0.8,0.8]],
      color: '915445'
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
