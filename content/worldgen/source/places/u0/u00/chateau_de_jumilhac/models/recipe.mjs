// Château de Jumilhac: A Perigord chateau famous for its crowded skyline of steep dark slate roofs: a tall main house with round towers and pepper-pot turrets behind a walled terrace with a gate, between two wings ending in square pavilions.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'chateau_de_jumilhac',
  title: 'Château de Jumilhac',
  anchor: [1.0600641,45.4929033],
  heading: 150,
  description: 'A Perigord chateau famous for its crowded skyline of steep dark slate roofs: a tall main house with round towers and pepper-pot turrets behind a walled terrace with a gate, between two wings ending in square pavilions.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'b3a284', wall2: 'a4947a', trim: 'd2c4a6', roof: '41454e', base: '93866f', glass: '2e363e', door: '4a3424' },
  mat: { wall: 'stone_limestone', wall2: 'stone_drywall', roof: 'slate', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [24,-12,14,12,0] },
      h: 16.5,
      floors: 4,
      face: { style: 'cottage', bay: 3.6, w: 1.1, h: 0.5, surround: 'flat' },
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 62, over: 0.3 }
    },
    {
      of: { rect: [24.5,1,13,14,0] },
      h: 14.5,
      floors: 4,
      face: { style: 'cottage', bay: 3.3, w: 1.1, h: 0.5, surround: 'flat' },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 58, dir: 90, over: 0.25 },
      y: 0.02
    },
    {
      of: { rect: [24.5,14,13,12,0] },
      h: 16,
      floors: 4,
      face: { style: 'cottage', bay: 3.6, w: 1.1, h: 0.5, surround: 'flat' },
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 63, over: 0.3 },
      y: 0.04
    },
    {
      of: { rect: [25,25.5,13,11,0] },
      h: 13,
      floors: 3,
      face: { style: 'cottage', bay: 3.3, w: 1.1, h: 0.5, surround: 'flat' },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 55, dir: 90, over: 0.25 },
      y: 0.02
    },
    {
      of: { ring: [[-13,-22.4],[11,-20.6],[18,-19],[17,-11],[-13,-12.6]] },
      h: 8,
      floors: 2,
      face: { style: 'cottage', bay: 3.6, w: 1, h: 0.5 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 46, over: 0.35 },
      y: 0.02
    },
    {
      of: { rect: [-0.5,33.4,35,6.8,0] },
      h: 8,
      floors: 2,
      face: { style: 'cottage', bay: 3.6, w: 1, h: 0.5 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 46, dir: 0, over: 0.35 },
      y: 0.02
    },
    {
      of: { rect: [-20.2,-17.6,13.8,13.6,2] },
      h: 11.6,
      floors: 3,
      face: { style: 'cottage', bay: 4, w: 1.1, h: 0.48, surround: 'flat' },
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 50, over: 0.4 },
      y: 0.02
    },
    {
      of: { rect: [-25.6,31.2,15.2,16,0] },
      h: 11.6,
      floors: 3,
      face: { style: 'cottage', bay: 4, w: 1.1, h: 0.48, surround: 'flat' },
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 50, over: 0.4 },
      y: 0.02
    },
    {
      of: { rect: [-28,7,2.6,32,-2] },
      h: 6.6,
      floors: 1,
      face: 'blank',
      slot: 'wall2',
      cornice: 'band',
      roof: { type: 'flat' },
      y: 0.02
    },
    {
      of: { circle: [18.3,-17.5,3.1,16,0] },
      h: 21,
      floors: 5,
      face: { style: 'cottage', bay: 5, w: 0.7, h: 0.4 },
      cornice: 'corbel',
      roof: { type: 'cone', rise: 8, finial: 'spire' },
      y: 0.02
    },
    {
      of: { circle: [18,8,2.8,16,0] },
      h: 19,
      floors: 5,
      face: { style: 'cottage', bay: 5, w: 0.7, h: 0.4 },
      cornice: 'corbel',
      roof: { type: 'cone', rise: 7.2, finial: 'spire' },
      y: 0.02
    },
    {
      of: { circle: [18.6,30,3,16,0] },
      h: 18,
      floors: 5,
      face: { style: 'cottage', bay: 5, w: 0.7, h: 0.4 },
      cornice: 'corbel',
      roof: { type: 'cone', rise: 7.6, finial: 'spire' },
      y: 0.02
    },
    {
      of: { circle: [30.5,-17.5,2.7,16,0] },
      h: 19,
      floors: 5,
      face: { style: 'cottage', bay: 5, w: 0.7, h: 0.4 },
      cornice: 'corbel',
      roof: { type: 'cone', rise: 7, finial: 'spire' },
      y: 0.02
    },
    {
      of: { circle: [30.5,20,2.5,16,0] },
      h: 18,
      floors: 5,
      face: { style: 'cottage', bay: 5, w: 0.7, h: 0.4 },
      cornice: 'corbel',
      roof: { type: 'cone', rise: 6.5, finial: 'spire' },
      y: 0.02
    },
    {
      of: { circle: [18.2,-4.5,1.7,12,0] },
      y: 11,
      h: 8.5,
      floors: 2,
      face: { style: 'slits', bay: 3, w: 0.4, h: 0.9 },
      cornice: 'corbel',
      roof: { type: 'cone', rise: 5.779999999999999, finial: 'spire' },
      near: 1
    },
    {
      of: { circle: [18.2,14,1.6,12,0] },
      y: 11,
      h: 7.5,
      floors: 2,
      face: { style: 'slits', bay: 3, w: 0.4, h: 0.9 },
      cornice: 'corbel',
      roof: { type: 'cone', rise: 5.44, finial: 'spire' },
      near: 1
    },
    {
      of: { circle: [17.6,-10,1.3,12,0] },
      y: 11,
      h: 8,
      floors: 2,
      face: { style: 'slits', bay: 3, w: 0.4, h: 0.9 },
      cornice: 'corbel',
      roof: { type: 'cone', rise: 4.42, finial: 'spire' },
      near: 1
    },
    {
      of: { circle: [24,6,1.8,12,0] },
      y: 14,
      h: 13,
      floors: 3,
      face: { style: 'slits', bay: 3, w: 0.4, h: 0.9 },
      cornice: 'corbel',
      roof: { type: 'dome', rise: 1.7, finial: 'spire' },
      near: 1
    }
  ],
  parts: [
    { t: 'balustrade', mass: 8, edges: 'all', kind: 'stone', y: 6.6, near: 1 },
    { t: 'door', at: [-29.65,7], deg: 90, w: 3.2, h: 4.4, head: 'round', surround: 'arch', color: '4a3424' },
    { t: 'dormers', mass: 0, n: 2, w: 1.5, h: 2.2, roof: 'gable', in: 0.2 },
    { t: 'dormers', mass: 1, n: 2, w: 1.5, h: 2.2, roof: 'gable', in: 0.2 },
    { t: 'dormers', mass: 2, n: 2, w: 1.5, h: 2.2, roof: 'gable', in: 0.2 },
    {
      t: 'chimneys',
      at: [[24,-6,27,1.6,1,0],[27,7,26,1.6,1,0],[24,20,27,1.6,1,0],[25,29,22,1.4,1,0],[-20,-21,19,1.6,1,0],[-25,28,19,1.6,1,0]],
      pots: 2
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
