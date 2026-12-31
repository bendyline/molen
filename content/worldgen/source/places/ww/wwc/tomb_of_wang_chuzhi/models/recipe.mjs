// Tomb of Wang Chuzhi: The painted marble guardian from the tomb of Wang Chuzhi (924): an armoured warrior resting both hands on a sword, red scarves at his sides, a phoenix above his shoulder and a crouching beast underfoot.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'tomb_of_wang_chuzhi',
  title: 'Tomb of Wang Chuzhi',
  anchor: [114.57229,38.80874],
  heading: 0,
  description: 'The painted marble guardian from the tomb of Wang Chuzhi (924): an armoured warrior resting both hands on a sword, red scarves at his sides, a phoenix above his shoulder and a crouching beast underfoot.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  masses: [],
  parts: [
    { t: 'box', at: [0,0,0], size: [1.36,0.22,0.56], color: '35312b', slot: 'trim' },
    { t: 'box', at: [0,0.22,-0.06], size: [1.14,2.24,0.2], color: 'b7a789', slot: 'trim' },
    { t: 'box', at: [0,0.24,0.05], size: [1.04,2.18,0.03], color: 'a89677', slot: 'trim' },
    {
      t: 'statue',
      at: [0,0.14],
      y: 0.5,
      h: 1.52,
      pedestal: [0,0],
      wear: 'armor',
      hat: 'helmet',
      beard: 'short',
      hairColor: '3a3028',
      cloth: '9a8a76',
      skin: 'd2a58a',
      hatColor: 'b8964e',
      shoes: '4a4038',
      detail: 1.6,
      arms: [[[0.24,0.62,0.06],[0.09,0.6,0.17],[0.02,0.6,0.18]],[[0.24,0.6,0.06],[0.09,0.55,0.17],[0.02,0.55,0.18]]]
    },
    {
      t: 'sculpt',
      at: [0,0.16],
      y: 0.5,
      h: 1.52,
      tall: 1,
      detail: 1.5,
      shapes: [
        { limb: [[0,0.66,0.2,0.012],[0,0.56,0.21,0.014]], k: 0.004, color: '5a4630' },
        { limb: [[-0.05,0.56,0.21,0.012],[0.05,0.56,0.21,0.012]], k: 0.004, color: 'b8964e' },
        { limb: [[0,0.55,0.21,0.017],[0,0.08,0.2,0.012]], k: 0.004, color: 'b8964e' },
        { limb: [[-0.14,0.5,0.08,0.02],[0,0.47,0.12,0.022],[0.14,0.5,0.08,0.02]], k: 0.012, color: 'b0604a' },
        { limb: [[-0.06,0.47,0.12,0.016],[-0.1,0.26,0.13,0.024]], k: 0.012, color: 'b0604a' },
        {
          limb: [[0.13,0.8,0.02,0.022],[0.27,0.72,0.03,0.024],[0.25,0.54,0.05,0.022],[0.3,0.4,0.04,0.012]],
          k: 0.012,
          color: 'b0604a'
        },
        { limb: [[-0.13,0.8,0.02,0.022],[-0.27,0.7,0.03,0.022],[-0.22,0.56,0.05,0.012]], k: 0.012, color: 'b0604a' },
        { ball: [0.12,0.775,0.03], r: [0.05,0.028,0.05], k: 0.008, color: '9a8250' },
        { ball: [-0.12,0.775,0.03], r: [0.05,0.028,0.05], k: 0.008, color: '9a8250' },
        { ball: [0,0.71,0.075], r: [0.035,0.03,0.015], k: 0.008, color: '9a8250' },
        {
          skirt: [0,0.02],
          y: [0.27,0.52],
          low: [0.16,0.1],
          top: [0.12,0.09],
          folds: 12,
          depth: 0.08,
          color: '9a8a76',
          k: 0.008
        },
        {
          skirt: [0,0.02],
          y: [0.2,0.3],
          low: [0.17,0.11],
          top: [0.155,0.1],
          folds: 9,
          depth: 0.14,
          color: 'b0604a',
          k: 0.006
        },
        { limb: [[-0.04,1.06,-0.05,0.03],[-0.16,1.02,-0.06,0.022],[-0.22,0.93,-0.06,0.006]], k: 0.012, color: 'b0604a' },
        { limb: [[-0.06,1.09,-0.05,0.025],[-0.2,1.11,-0.06,0.018],[-0.27,1.03,-0.06,0.005]], k: 0.012, color: '8e8a76' },
        { limb: [[0.02,1.06,-0.05,0.028],[0.14,1.03,-0.06,0.018],[0.2,0.95,-0.06,0.005]], k: 0.012, color: 'b0604a' },
        { ball: [-0.06,1.07,-0.06], r: [0.085,0.055,0.035], k: 0.008, color: 'a4705a' },
        { limb: [[-0.01,1.08,-0.05,0.03],[0.05,1.14,-0.04,0.02],[0.07,1.19,-0.03,0.022]], k: 0.008, color: 'a4705a' },
        { limb: [[0.08,1.19,-0.03,0.014],[0.13,1.175,-0.02,0.004]], k: 0.004, color: '9a8250' },
        { ball: [0.11,1.07,-0.07], r: [0.13,0.05,0.012], turn: [0,0,0.75], color: '8e8a76', k: 0.004 },
        { ball: [0.15,1.02,-0.072], r: [0.11,0.035,0.012], turn: [0,0,0.4], color: 'b0604a', k: 0.004 },
        { ball: [-0.18,1.14,-0.07], r: [0.12,0.04,0.012], turn: [0,0,-0.55], color: '8e8a76', k: 0.004 },
        { ball: [-0.21,1.07,-0.072], r: [0.13,0.04,0.012], turn: [0,0,-0.05], color: 'b0604a', k: 0.004 },
        { ball: [-0.18,0.99,-0.07], r: [0.12,0.035,0.012], turn: [0,0,0.5], color: '8e8a76', k: 0.004 }
      ]
    },
    {
      t: 'sculpt',
      at: [0,0.14],
      y: 0.22,
      h: 0.36,
      tall: 0.36,
      detail: 1.2,
      color: '9a6e50',
      shapes: [
        { ball: [0,0.13,0], r: [0.34,0.11,0.14] },
        { ball: [0.24,0.21,0.06], r: [0.13,0.12,0.11], k: 0.02 },
        { ball: [0.2,0.2,0.16], r: [0.04,0.03,0.02], color: '3a2c22', k: 0.004 },
        { ball: [0.3,0.2,0.16], r: [0.03,0.03,0.02], color: '3a2c22', k: 0.004 },
        { limb: [[-0.26,0.14,0,0.05],[-0.4,0.28,0,0.04],[-0.3,0.34,0,0.02]], k: 0.02 },
        { limb: [[0.14,0.12,0.08,0.05],[0.12,0.02,0.16,0.04]], k: 0.02 },
        { limb: [[-0.16,0.12,0.08,0.05],[-0.2,0.02,0.16,0.04]], k: 0.02 }
      ]
    }
  ],
  ground: false,
  tone: { wall: 'b7a789', trim: 'b7a789', base: '35312b' },
  mat: { wall: 'stone_marble', trim: 'stone_marble', base: 'stone_granite' },
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
