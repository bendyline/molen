// Terreiro do Bate Folha: A whitewashed house of worship with a gabled front bearing a golden sunburst, the name in blue letters, the date 1916 and a painted flower garland.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'terreiro_do_bate_folha',
  title: 'Terreiro do Bate Folha',
  anchor: [-38.46324753,-12.93616384],
  heading: 6,
  description: 'A whitewashed house of worship with a gabled front bearing a golden sunburst, the name in blue letters, the date 1916 and a painted flower garland.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'e8e6df', trim: 'f4f2ec', roof: 'a5604a', base: '9aa49a', glass: '2f3a3a', door: '3f6a58', gold: 'c9a040' },
  mat: { wall: 'plaster_lime', roof: 'tile_ceramic' },
  masses: [
    {
      of: { rect: [0,-4,9.5,14,0] },
      h: 4.2,
      floors: 1,
      face: { style: 'cottage', bay: 3.2, w: 1.2, h: 0.5 },
      faces: { "0": 'blank' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 28, dir: 90, over: 0.45 }
    }
  ],
  parts: [
    { t: 'door', edge: 0, w: 1.7, h: 2.3, color: '3f6a58' },
    { t: 'box', at: [-3,1,3.05], size: [1.4,1.4,0.08], color: 'b8c4be', deg: 0 },
    { t: 'box', at: [-3,1.12,3.11], size: [1.1,1.16,0.05], color: '2f3a3a', deg: 0 },
    { t: 'box', at: [3,1,3.05], size: [1.4,1.4,0.08], color: 'b8c4be', deg: 0 },
    { t: 'box', at: [3,1.12,3.11], size: [1.1,1.16,0.05], color: '2f3a3a', deg: 0 },
    { t: 'box', at: [0,3.35,3.08], size: [6.2,0.42,0.06], color: '3a6680', deg: 0 },
    { t: 'turned', at: [0,3.1], layers: [[2.55,0.1],[2.62,0.2],[3,0.2],[3.08,0.1]], n: 10, color: 'e0d9c4' },
    {
      t: 'rods',
      color: '4f7a44',
      lines: [
        [[-3.2,3.05,3.12],[-1.6,2.65,3.12],0.09],
        [[-1.6,2.65,3.12],[-0.3,2.8,3.12],0.09],
        [[0.3,2.8,3.12],[1.6,2.65,3.12],0.09],
        [[1.6,2.65,3.12],[3.2,3.05,3.12],0.09]
      ]
    },
    { t: 'box', at: [-2.8,2.944,3.2], size: [0.24,0.24,0.06], color: 'd8b43a', deg: 0 },
    { t: 'box', at: [-1.9,2.746,3.2], size: [0.24,0.24,0.06], color: 'd8b43a', deg: 0 },
    { t: 'box', at: [-0.9,2.68,3.2], size: [0.24,0.24,0.06], color: 'd8b43a', deg: 0 },
    { t: 'box', at: [0.9,2.68,3.2], size: [0.24,0.24,0.06], color: 'd8b43a', deg: 0 },
    { t: 'box', at: [1.9,2.746,3.2], size: [0.24,0.24,0.06], color: 'd8b43a', deg: 0 },
    { t: 'box', at: [2.8,2.944,3.2], size: [0.24,0.24,0.06], color: 'd8b43a', deg: 0 },
    {
      t: 'rods',
      color: 'c9a040',
      lines: [
        [[0,4.85,3.12],[1,4.85,3.12],0.05],
        [[0,4.85,3.12],[0.6467156727579007,5.117878402655562,3.12],0.05],
        [[0,4.85,3.12],[0.7071067811865476,5.5571067811865476,3.12],0.05],
        [[0,4.85,3.12],[0.26787840265556284,5.4967156727579,3.12],0.05],
        [[0,4.85,3.12],[6.123233995736766e-17,5.85,3.12],0.05],
        [[0,4.85,3.12],[-0.2678784026555628,5.4967156727579,3.12],0.05],
        [[0,4.85,3.12],[-0.7071067811865475,5.5571067811865476,3.12],0.05],
        [[0,4.85,3.12],[-0.6467156727579007,5.117878402655562,3.12],0.05],
        [[0,4.85,3.12],[-1,4.85,3.12],0.05],
        [[0,4.85,3.12],[-0.6467156727579008,4.582121597344437,3.12],0.05],
        [[0,4.85,3.12],[-0.7071067811865477,4.142893218813452,3.12],0.05],
        [[0,4.85,3.12],[-0.26787840265556323,4.203284327242099,3.12],0.05],
        [[0,4.85,3.12],[-1.8369701987210297e-16,3.8499999999999996,3.12],0.05],
        [[0,4.85,3.12],[0.267878402655563,4.203284327242099,3.12],0.05],
        [[0,4.85,3.12],[0.7071067811865474,4.142893218813452,3.12],0.05],
        [[0,4.85,3.12],[0.6467156727579005,4.582121597344436,3.12],0.05]
      ]
    },
    { t: 'box', at: [0,4.55,3.14], size: [0.6,0.6,0.08], color: 'e8c65a', deg: 0 },
    { t: 'column', at: [-4.4,6], h: 3.6, r: 0.14, color: '6a4a32' },
    { t: 'column', at: [4.4,6], h: 3.6, r: 0.14, color: '6a4a32' },
    {
      t: 'rods',
      color: '6a4a32',
      lines: [[[-4.6,3.65,6],[4.6,3.65,6],0.12],[[-4.4,4.05,3.05],[-4.4,3.65,6],0.1],[[4.4,4.05,3.05],[4.4,3.65,6],0.1]]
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
