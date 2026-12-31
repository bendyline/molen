// Church-Mosque of Vefa (Molla Gürani Mosque): The Vefa Kilise Mosque (Molla Gurani) in Istanbul, a Byzantine church: walls striped in brick and pale stone, two rows of blind round arches on the narthex, ribbed domes on scalloped drums, tiled cross arms and a brick minaret.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'church_mosque_of_vefa',
  title: 'Church-Mosque of Vefa (Molla Gürani Mosque)',
  anchor: [28.96033199,41.0162598],
  heading: 20.22485943,
  description: 'The Vefa Kilise Mosque (Molla Gurani) in Istanbul, a Byzantine church: walls striped in brick and pale stone, two rows of blind round arches on the narthex, ribbed domes on scalloped drums, tiled cross arms and a brick minaret.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'a0705a', trim: 'cdbda2', roof: '9c5a40', base: '8e8478', glass: '2c4a42', door: '2f5a46' },
  mat: { wall: 'brick', roof: 'tile_ceramic', trim: 'stone_limestone', base: 'stone_limestone' },
  masses: [
    {
      of: { rect: [-9.9,-3,6,20,0] },
      h: 8.6,
      floors: [5,3.6],
      face: {
        style: 'arched',
        bay: 3.6,
        w: 2.2,
        h: 0.62,
        sillAt: 0.14,
        lights: [3,4],
        surround: 'arch',
        glass: '2c4a42',
        rows: { "1": { style: 'arched', w: 1.2, h: 0.5, sillAt: 0.2 } }
      },
      base: { h: 0.9 },
      courses: [1],
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.3 },
      y: 0.02
    },
    {
      of: { rect: [-2.9,-3,8,20,0] },
      h: 8,
      floors: [4.5,3.5],
      face: { style: 'arched', bay: 3.4, w: 1, h: 0.45, surround: 'arch' },
      base: { h: 0.9 },
      courses: [1],
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 20, dir: 90, over: 0.3 },
      y: 0.02
    },
    {
      of: { rect: [5.4,-2.4,13,10.6,0] },
      h: 9,
      floors: [5,4],
      face: {
        style: 'arched',
        bay: 3.6,
        w: 2.2,
        h: 0.62,
        sillAt: 0.14,
        lights: [3,4],
        surround: 'arch',
        glass: '2c4a42',
        rows: { "1": { style: 'arched', w: 1.2, h: 0.5, sillAt: 0.2 } }
      },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 26, dir: 0, over: 0.4, gableColor: 'a0705a' },
      y: 0.02
    },
    {
      of: { rect: [1.6,-2.4,7,17,0] },
      h: 9.4,
      floors: [5,4],
      face: { style: 'arched', bay: 3.4, w: 1, h: 0.45, surround: 'arch' },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 26, dir: 90, over: 0.4, gableColor: 'a0705a' },
      y: 0.02
    },
    {
      of: { rect: [-3,7.4,8,9.6,0] },
      h: 6.5,
      floors: 1,
      face: { style: 'arched', bay: 3.4, w: 1, h: 0.45, surround: 'arch' },
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 20 },
      y: 0.02
    }
  ],
  parts: [
    { t: 'bands', mass: 0, edges: 'all', ys: [1.6,2.5,3.4,6.4,7.3], h: 0.26, color: 'cdbda2', depth: 0.05 },
    { t: 'bands', mass: 2, edges: [0,1,2], ys: [1.6,3,6.6,8], h: 0.26, color: 'cdbda2', depth: 0.05 },
    {
      t: 'dome',
      at: [1.6,-2.4],
      y: 10.4,
      r: 3.7,
      drum: 3.4,
      rise: 2.59,
      n: 12,
      wins: 12,
      columns: 12,
      dome: '9aa0a2',
      roofSlot: 'wall',
      finial: 'spire',
      finialH: 0.8
    },
    {
      t: 'dome',
      at: [-9.9,-9.6],
      y: 8.9,
      r: 1.8,
      drum: 1.1,
      rise: 1.26,
      n: 8,
      wins: 8,
      columns: 8,
      dome: '9aa0a2',
      roofSlot: 'wall',
      finial: 'spire',
      finialH: 0.8
    },
    {
      t: 'dome',
      at: [-9.9,-3],
      y: 8.9,
      r: 2,
      drum: 1.8,
      rise: 1.4,
      n: 8,
      wins: 8,
      columns: 8,
      dome: '9aa0a2',
      roofSlot: 'wall',
      finial: 'spire',
      finialH: 0.8
    },
    {
      t: 'dome',
      at: [-9.9,3.6],
      y: 8.9,
      r: 1.8,
      drum: 1.1,
      rise: 1.26,
      n: 8,
      wins: 8,
      columns: 8,
      dome: '9aa0a2',
      roofSlot: 'wall',
      finial: 'spire',
      finialH: 0.8
    },
    { t: 'window', mass: 3, edge: 0, y: 4.4, w: 3.6, h: 3.6, head: 'round' },
    { t: 'window', mass: 3, edge: 2, y: 4.4, w: 3.6, h: 3.6, head: 'round' },
    { t: 'door', mass: 0, edge: 3, x: 4, w: 1.6, h: 3, steps: 5 },
    { t: 'minaret', at: [-5.6,9.4], r: 1.05, h: 21, balconies: 1, top: 'cone', topColor: '9aa0a2', color: 'a0705a' }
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
