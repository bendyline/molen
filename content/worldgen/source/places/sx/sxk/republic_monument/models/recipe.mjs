// Republic Monument: Republic Monument on Taksim Square by Pietro Canonica, 1928: an 11 meter pier of pink and grey-green marble with a deep round arch to the north and the south, each with a bronze group, and a bronze soldier on each narrow side. Only a close view of the bronze group was at hand; the shape of the pier and the base are from general knowledge and its proportions are estimates.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'republic_monument',
  title: 'Republic Monument',
  anchor: [28.98511909,41.0369979],
  heading: 0,
  description: 'Republic Monument on Taksim Square by Pietro Canonica, 1928: an 11 meter pier of pink and grey-green marble with a deep round arch to the north and the south, each with a bronze group, and a bronze soldier on each narrow side. Only a close view of the bronze group was at hand; the shape of the pier and the base are from general knowledge and its proportions are estimates.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: 'c08f7c', trim: '8f988c', base: 'b9b4aa', roof: '8f988c', metal: '51605a' },
  mat: { wall: 'stone_marble', trim: 'stone_marble', base: 'stone_granite', roof: 'stone_marble' },
  masses: [
    {
      of: { rect: [0,0,4.6,3.6,0] },
      h: 9.4,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'classical',
      corniceScale: 0.55,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0,0,7.6,2.2,0] },
      h: 5.6,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'simple',
      corniceScale: 0.5,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0,0,4,3,0] },
      y: 9.4,
      h: 1.15,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'simple',
      corniceScale: 0.4,
      roof: { type: 'hip', pitch: 14 }
    }
  ],
  parts: [
    {
      t: 'turned',
      at: [0,0],
      slot: 'base',
      layers: [[0,8.2],[0.22,8.2],[0.22,7.4],[0.44,7.4],[0.44,6.6],[0.66,6.6],[0.66,0.1]]
    },
    { t: 'prism', of: { rect: [0,0,5.4,6.6,0] }, y: 0.6, h: 2.1, slot: 'base', color: '8f988c' },
    { t: 'prism', of: { rect: [0,0,10.4,2.9,0] }, y: 0.6, h: 1.7, slot: 'base', color: '8f988c' },
    { near: 1, t: 'prism', of: { rect: [0,0,5.8,7,0] }, y: 0.6, h: 0.35, slot: 'base', color: 'b9b4aa' },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: '8f988c',
      faces: [
        [[-1.4,6.7,1.93],[-1.9,6.7,1.93],[-1.52,7.84,1.93],[-1.12,7.54,1.93]],
        [[-1.12,7.54,1.93],[-1.52,7.84,1.93],[-1.14,8.22,1.93],[-0.84,7.82,1.93]],
        [[-0.84,7.82,1.93],[-1.14,8.22,1.93],[-0.76,8.441,1.93],[-0.56,7.983,1.93]],
        [[-0.56,7.983,1.93],[-0.76,8.441,1.93],[-0.38,8.562,1.93],[-0.28,8.072,1.93]],
        [[-0.28,8.072,1.93],[-0.38,8.562,1.93],[0,8.6,1.93],[0,8.1,1.93]],
        [[0,8.1,1.93],[0,8.6,1.93],[0.38,8.562,1.93],[0.28,8.072,1.93]],
        [[0.28,8.072,1.93],[0.38,8.562,1.93],[0.76,8.441,1.93],[0.56,7.983,1.93]],
        [[0.56,7.983,1.93],[0.76,8.441,1.93],[1.14,8.22,1.93],[0.84,7.82,1.93]],
        [[0.84,7.82,1.93],[1.14,8.22,1.93],[1.52,7.84,1.93],[1.12,7.54,1.93]],
        [[1.12,7.54,1.93],[1.52,7.84,1.93],[1.9,6.7,1.93],[1.4,6.7,1.93]],
        [[-1.4,2,1.93],[-1.9,2,1.93],[-1.9,6.7,1.93],[-1.4,6.7,1.93]],
        [[1.4,2,1.93],[1.9,2,1.93],[1.9,6.7,1.93],[1.4,6.7,1.93]]
      ]
    },
    {
      t: 'sheet',
      slot: 'wall',
      color: 'a8715f',
      faces: [
        [[-1.4,2,1.88],[1.4,2,1.88],[1.4,6.7,1.88],[0.933,7.743,1.88],[0.467,8.02,1.88],[0,8.1,1.88],[-0.467,8.02,1.88],[-0.933,7.743,1.88],[-1.4,6.7,1.88]]
      ]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: '8f988c',
      faces: [
        [[-2.3,2,1.95],[-1.85,2,1.95],[-1.85,2.4,1.95],[-2.3,2.4,1.95]],
        [[1.85,2,1.95],[2.3,2,1.95],[2.3,2.4,1.95],[1.85,2.4,1.95]],
        [[-2.3,6.5,1.95],[-1.95,6.5,1.95],[-1.95,6.8,1.95],[-2.3,6.8,1.95]],
        [[1.95,6.5,1.95],[2.3,6.5,1.95],[2.3,6.8,1.95],[1.95,6.8,1.95]]
      ]
    },
    {
      near: 2,
      t: 'sheet',
      slot: 'wall',
      color: 'b5806d',
      faces: [[[-1.2,8.75,1.95],[1.2,8.75,1.95],[1.2,9.15,1.95],[-1.2,9.15,1.95]]]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: '8f988c',
      faces: [
        [[1.4,6.7,-1.93],[1.9,6.7,-1.93],[1.52,7.84,-1.93],[1.12,7.54,-1.93]],
        [[1.12,7.54,-1.93],[1.52,7.84,-1.93],[1.14,8.22,-1.93],[0.84,7.82,-1.93]],
        [[0.84,7.82,-1.93],[1.14,8.22,-1.93],[0.76,8.441,-1.93],[0.56,7.983,-1.93]],
        [[0.56,7.983,-1.93],[0.76,8.441,-1.93],[0.38,8.562,-1.93],[0.28,8.072,-1.93]],
        [[0.28,8.072,-1.93],[0.38,8.562,-1.93],[0,8.6,-1.93],[0,8.1,-1.93]],
        [[0,8.1,-1.93],[0,8.6,-1.93],[-0.38,8.562,-1.93],[-0.28,8.072,-1.93]],
        [[-0.28,8.072,-1.93],[-0.38,8.562,-1.93],[-0.76,8.441,-1.93],[-0.56,7.983,-1.93]],
        [[-0.56,7.983,-1.93],[-0.76,8.441,-1.93],[-1.14,8.22,-1.93],[-0.84,7.82,-1.93]],
        [[-0.84,7.82,-1.93],[-1.14,8.22,-1.93],[-1.52,7.84,-1.93],[-1.12,7.54,-1.93]],
        [[-1.12,7.54,-1.93],[-1.52,7.84,-1.93],[-1.9,6.7,-1.93],[-1.4,6.7,-1.93]],
        [[1.4,2,-1.93],[1.9,2,-1.93],[1.9,6.7,-1.93],[1.4,6.7,-1.93]],
        [[-1.4,2,-1.93],[-1.9,2,-1.93],[-1.9,6.7,-1.93],[-1.4,6.7,-1.93]]
      ]
    },
    {
      t: 'sheet',
      slot: 'wall',
      color: 'a8715f',
      faces: [
        [[1.4,2,-1.88],[-1.4,2,-1.88],[-1.4,6.7,-1.88],[-0.933,7.743,-1.88],[-0.467,8.02,-1.88],[0,8.1,-1.88],[0.467,8.02,-1.88],[0.933,7.743,-1.88],[1.4,6.7,-1.88]]
      ]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: '8f988c',
      faces: [
        [[2.3,2,-1.95],[1.85,2,-1.95],[1.85,2.4,-1.95],[2.3,2.4,-1.95]],
        [[-1.85,2,-1.95],[-2.3,2,-1.95],[-2.3,2.4,-1.95],[-1.85,2.4,-1.95]],
        [[2.3,6.5,-1.95],[1.95,6.5,-1.95],[1.95,6.8,-1.95],[2.3,6.8,-1.95]],
        [[-1.95,6.5,-1.95],[-2.3,6.5,-1.95],[-2.3,6.8,-1.95],[-1.95,6.8,-1.95]]
      ]
    },
    {
      near: 2,
      t: 'sheet',
      slot: 'wall',
      color: 'b5806d',
      faces: [[[1.2,8.75,-1.95],[-1.2,8.75,-1.95],[-1.2,9.15,-1.95],[1.2,9.15,-1.95]]]
    },
    {
      t: 'statue',
      at: [0,2.65],
      y: 2.7,
      h: 2.6,
      deg: -15,
      color: '51605a',
      slot: 'trim',
      pedestal: [0.8,0],
      wear: 'coat',
      hair: 'short',
      arms: ["down","bent"],
      pose: 'walk',
      detail: 1.5
    },
    {
      near: 1,
      t: 'statue',
      at: [-0.95,2.45],
      y: 2.7,
      h: 2.4,
      deg: 10,
      color: '51605a',
      slot: 'trim',
      pedestal: [0.8,0],
      wear: 'coat',
      hat: 'cap',
      arms: 'chest',
      detail: 1
    },
    {
      near: 1,
      t: 'statue',
      at: [0.95,2.45],
      y: 2.7,
      h: 2.4,
      deg: 0,
      color: '51605a',
      slot: 'trim',
      pedestal: [0.8,0],
      wear: 'suit',
      hair: 'short',
      arms: 'down',
      detail: 1
    },
    {
      near: 1,
      t: 'statue',
      at: [-1.75,2.4],
      y: 2.7,
      h: 2.2,
      deg: -10,
      color: '51605a',
      slot: 'trim',
      pedestal: [0.8,0],
      wear: 'coat',
      hat: 'cap',
      arms: ["chest","down"],
      cape: true,
      detail: 1
    },
    {
      near: 1,
      t: 'statue',
      at: [1.75,2.4],
      y: 2.7,
      h: 2.2,
      deg: 15,
      color: '51605a',
      slot: 'trim',
      pedestal: [0.8,0],
      wear: 'dress',
      hat: 'veil',
      arms: 'chest',
      detail: 1
    },
    {
      near: 2,
      t: 'statue',
      at: [-0.5,2.1],
      y: 3.5,
      h: 2.2,
      deg: 5,
      color: '51605a',
      slot: 'trim',
      pedestal: [0.8,0],
      wear: 'coat',
      hat: 'cap',
      arms: ["bent","down"],
      detail: 1
    },
    {
      near: 2,
      t: 'statue',
      at: [0.5,2.1],
      y: 3.5,
      h: 2.2,
      deg: -5,
      color: '51605a',
      slot: 'trim',
      pedestal: [0.8,0],
      wear: 'coat',
      hair: 'short',
      arms: 'hip',
      detail: 1
    },
    {
      near: 2,
      t: 'statue',
      at: [-1.35,2.05],
      y: 3.4,
      h: 2.1,
      deg: -15,
      color: '51605a',
      slot: 'trim',
      pedestal: [0.8,0],
      wear: 'coat',
      hat: 'cap',
      arms: 'down',
      beard: true,
      detail: 1
    },
    {
      near: 2,
      t: 'statue',
      at: [1.35,2.05],
      y: 3.4,
      h: 2.1,
      deg: 10,
      color: '51605a',
      slot: 'trim',
      pedestal: [0.8,0],
      wear: 'dress',
      hat: 'veil',
      arms: 'pray',
      detail: 1
    },
    {
      t: 'statue',
      at: [0,-2.65],
      y: 2.7,
      h: 2.9,
      deg: 190,
      color: '51605a',
      slot: 'trim',
      pedestal: [0.8,0],
      wear: 'coat',
      hair: 'short',
      arms: ["chest","down"],
      pose: 'walk',
      detail: 1.5
    },
    {
      near: 1,
      t: 'statue',
      at: [1.05,-2.4],
      y: 2.7,
      h: 2.3,
      deg: 180,
      color: '51605a',
      slot: 'trim',
      pedestal: [0.8,0],
      wear: 'coat',
      hat: 'cap',
      arms: 'chest',
      detail: 1
    },
    {
      near: 1,
      t: 'statue',
      at: [-1.05,-2.4],
      y: 2.7,
      h: 2.3,
      deg: 170,
      color: '51605a',
      slot: 'trim',
      pedestal: [0.8,0],
      wear: 'suit',
      hair: 'short',
      arms: 'down',
      detail: 1
    },
    {
      near: 1,
      t: 'statue',
      at: [1.8,-2.35],
      y: 2.7,
      h: 2.1,
      deg: 195,
      color: '51605a',
      slot: 'trim',
      pedestal: [0.8,0],
      wear: 'coat',
      hat: 'cap',
      arms: ["chest","down"],
      cape: true,
      detail: 1
    },
    {
      near: 1,
      t: 'statue',
      at: [-1.8,-2.35],
      y: 2.7,
      h: 2.1,
      deg: 185,
      color: '51605a',
      slot: 'trim',
      pedestal: [0.8,0],
      wear: 'dress',
      hat: 'veil',
      arms: 'chest',
      detail: 1
    },
    {
      near: 2,
      t: 'statue',
      at: [0.55,-2.1],
      y: 3.5,
      h: 2.1,
      deg: 175,
      color: '51605a',
      slot: 'trim',
      pedestal: [0.8,0],
      wear: 'coat',
      hat: 'cap',
      arms: ["bent","down"],
      detail: 1
    },
    {
      near: 2,
      t: 'statue',
      at: [-0.55,-2.1],
      y: 3.5,
      h: 2.1,
      deg: 165,
      color: '51605a',
      slot: 'trim',
      pedestal: [0.8,0],
      wear: 'coat',
      hair: 'short',
      arms: 'hip',
      detail: 1
    },
    {
      near: 1,
      t: 'statue',
      at: [-4.55,0],
      y: 2.3,
      h: 2.8,
      deg: 90,
      color: '51605a',
      slot: 'trim',
      pedestal: [0.8,0],
      wear: 'coat',
      hat: 'cap',
      cape: true,
      arms: ["staff","down"],
      hold: ["flag"],
      detail: 1.5
    },
    { near: 1, t: 'rods', color: '4a4f49', lines: [[[-4.65,2.4,0.45],[-4.5,7,0.6],0.05]] },
    {
      near: 1,
      t: 'sheet',
      slot: 'wall',
      color: 'a8715f',
      faces: [
        [[-2.35,6.4,-0.65],[-2.35,6.4,0.65],[-2.35,7.2,0.65],[-2.35,7.63,0.488],[-2.35,7.763,0.325],[-2.35,7.829,0.163],[-2.35,7.85,0],[-2.35,7.829,-0.162],[-2.35,7.763,-0.325],[-2.35,7.63,-0.487],[-2.35,7.2,-0.65]]
      ]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: '8f988c',
      faces: [
        [[-2.38,7.2,-0.65],[-2.38,7.2,-0.85],[-2.38,7.762,-0.637],[-2.38,7.63,-0.487]],
        [[-2.38,7.63,-0.487],[-2.38,7.762,-0.637],[-2.38,7.936,-0.425],[-2.38,7.763,-0.325]],
        [[-2.38,7.763,-0.325],[-2.38,7.936,-0.425],[-2.38,8.023,-0.212],[-2.38,7.829,-0.162]],
        [[-2.38,7.829,-0.162],[-2.38,8.023,-0.212],[-2.38,8.05,0],[-2.38,7.85,0]],
        [[-2.38,7.85,0],[-2.38,8.05,0],[-2.38,8.023,0.213],[-2.38,7.829,0.163]],
        [[-2.38,7.829,0.163],[-2.38,8.023,0.213],[-2.38,7.936,0.425],[-2.38,7.763,0.325]],
        [[-2.38,7.763,0.325],[-2.38,7.936,0.425],[-2.38,7.762,0.638],[-2.38,7.63,0.488]],
        [[-2.38,7.63,0.488],[-2.38,7.762,0.638],[-2.38,7.2,0.85],[-2.38,7.2,0.65]],
        [[-2.38,6.4,-0.65],[-2.38,6.4,-0.85],[-2.38,7.2,-0.85],[-2.38,7.2,-0.65]],
        [[-2.38,6.4,0.65],[-2.38,6.4,0.85],[-2.38,7.2,0.85],[-2.38,7.2,0.65]]
      ]
    },
    {
      near: 1,
      t: 'statue',
      at: [4.55,0],
      y: 2.3,
      h: 2.8,
      deg: 270,
      color: '51605a',
      slot: 'trim',
      pedestal: [0.8,0],
      wear: 'coat',
      hat: 'cap',
      cape: true,
      arms: ["staff","down"],
      hold: ["flag"],
      detail: 1.5
    },
    { near: 1, t: 'rods', color: '4a4f49', lines: [[[4.65,2.4,-0.45],[4.5,7,-0.6],0.05]] },
    {
      near: 1,
      t: 'sheet',
      slot: 'wall',
      color: 'a8715f',
      faces: [
        [[2.35,6.4,0.65],[2.35,6.4,-0.65],[2.35,7.2,-0.65],[2.35,7.63,-0.488],[2.35,7.763,-0.325],[2.35,7.829,-0.163],[2.35,7.85,0],[2.35,7.829,0.162],[2.35,7.763,0.325],[2.35,7.63,0.487],[2.35,7.2,0.65]]
      ]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: '8f988c',
      faces: [
        [[2.38,7.2,0.65],[2.38,7.2,0.85],[2.38,7.762,0.637],[2.38,7.63,0.487]],
        [[2.38,7.63,0.487],[2.38,7.762,0.637],[2.38,7.936,0.425],[2.38,7.763,0.325]],
        [[2.38,7.763,0.325],[2.38,7.936,0.425],[2.38,8.023,0.212],[2.38,7.829,0.162]],
        [[2.38,7.829,0.162],[2.38,8.023,0.212],[2.38,8.05,0],[2.38,7.85,0]],
        [[2.38,7.85,0],[2.38,8.05,0],[2.38,8.023,-0.213],[2.38,7.829,-0.163]],
        [[2.38,7.829,-0.163],[2.38,8.023,-0.213],[2.38,7.936,-0.425],[2.38,7.763,-0.325]],
        [[2.38,7.763,-0.325],[2.38,7.936,-0.425],[2.38,7.762,-0.638],[2.38,7.63,-0.488]],
        [[2.38,7.63,-0.488],[2.38,7.762,-0.638],[2.38,7.2,-0.85],[2.38,7.2,-0.65]],
        [[2.38,6.4,0.65],[2.38,6.4,0.85],[2.38,7.2,0.85],[2.38,7.2,0.65]],
        [[2.38,6.4,-0.65],[2.38,6.4,-0.85],[2.38,7.2,-0.85],[2.38,7.2,-0.65]]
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
