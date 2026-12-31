// Pioneer Woman: Bronze monument of 1930 in Ponca City: a woman in a long dress and sunbonnet, 17 feet tall, walks hand in hand with her young son on a stepped base of rough pale limestone.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'pioneer_woman',
  title: 'Pioneer Woman',
  anchor: [-97.0659503,36.7100539],
  heading: 2,
  description: 'Bronze monument of 1930 in Ponca City: a woman in a long dress and sunbonnet, 17 feet tall, walks hand in hand with her young son on a stepped base of rough pale limestone.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'e2d3ae', trim: '4d4c48', base: 'd8c8a2', roof: 'e2d3ae', metal: '4d4c48' },
  mat: { wall: 'stone_limestone', trim: 'metal_bronze_cast', base: 'stone_limestone', roof: 'stone_limestone' },
  masses: [
    { of: { rect: [0,0,13.6,10.6,0] }, h: 0.4, floors: 1, face: 'blank', base: false, roof: { type: 'flat' } },
    { of: { rect: [0,0,14.6,11.4,0] }, y: 0.4, h: 1, floors: 1, face: 'blank', roof: { type: 'flat' } },
    { of: { rect: [0,0,10.9,8.2,0] }, y: 1.4, h: 0.85, floors: 1, face: 'blank', roof: { type: 'flat' } },
    { of: { rect: [0,0,7.1,5.6,0] }, y: 2.25, h: 0.76, floors: 1, face: 'blank', roof: { type: 'flat' } },
    { of: { rect: [0,0,3.8,3.2,0] }, y: 3.01, h: 0.76, floors: 1, face: 'blank', roof: { type: 'flat' } }
  ],
  parts: [
    { t: 'box', near: 2, at: [-4.6,0.42000000000000004,0], size: [0.05,0.94,11.5], color: 'b09f7a', slot: 'wall' },
    { t: 'box', near: 2, at: [-2.3,0.42000000000000004,0], size: [0.05,0.94,11.5], color: 'b09f7a', slot: 'wall' },
    { t: 'box', near: 2, at: [0,0.42000000000000004,0], size: [0.05,0.94,11.5], color: 'b09f7a', slot: 'wall' },
    { t: 'box', near: 2, at: [2.3,0.42000000000000004,0], size: [0.05,0.94,11.5], color: 'b09f7a', slot: 'wall' },
    { t: 'box', near: 2, at: [4.6,0.42000000000000004,0], size: [0.05,0.94,11.5], color: 'b09f7a', slot: 'wall' },
    { t: 'box', near: 2, at: [-3.6,1.42,0], size: [0.05,0.79,8.3], color: 'b09f7a', slot: 'wall' },
    { t: 'box', near: 2, at: [3.6,1.42,0], size: [0.05,0.79,8.3], color: 'b09f7a', slot: 'wall' },
    { t: 'box', near: 2, at: [-1.9,2.27,0], size: [0.05,0.7,5.699999999999999], color: 'b09f7a', slot: 'wall' },
    { t: 'box', near: 2, at: [1.9,2.27,0], size: [0.05,0.7,5.699999999999999], color: 'b09f7a', slot: 'wall' },
    { t: 'box', at: [0,4.05,-0.05], size: [2.7,0.22,1.9], color: '363730', slot: 'trim' },
    { t: 'sign', at: [0,1.63], y: 3.22, text: 'PIONEER WOMAN', h: 0.3, color: '8a7a58', w: 3 },
    {
      t: 'statue',
      at: [-0.45,0],
      y: 4.27,
      h: 5.15,
      pedestal: [0,0],
      color: '45463e',
      wear: 'dress',
      hair: 'bun',
      detail: 3,
      deg: 0,
      arms: [[[0.17,0.63,0],[0.19,0.51,0.04],[0.2,0.47,0.05]],[[0.21,0.64,0.01],[0.19,0.55,0.11],[0.14,0.55,0.13]]],
      add: [
        { ball: [0,0.95,-0.02], r: [0.072,0.075,0.085], k: 0.008, color: '363730' },
        {
          limb: [[-0.05,0.875,0.04,0.02],[-0.07,0.945,0.065,0.026],[-0.045,0.995,0.085,0.026],[0,1.01,0.092,0.026],[0.045,0.995,0.085,0.026],[0.07,0.945,0.065,0.026],[0.05,0.875,0.04,0.02]],
          k: 0.012,
          color: '363730'
        },
        { limb: [[0,0.9,-0.06,0.04],[0,0.82,-0.07,0.025]], k: 0.02, color: '363730' },
        { ball: [-0.19,0.55,0.1], r: [0.07,0.06,0.07], k: 0.02, color: '4d4e44' },
        { limb: [[-0.21,0.6,0.06,0.035],[-0.19,0.52,0.12,0.045],[-0.17,0.44,0.11,0.02]], k: 0.025, color: '4d4e44' },
        {
          skirt: [0,0.02],
          y: [0.01,0.56],
          low: [0.21,0.17],
          top: [0.085,0.07],
          folds: 9,
          depth: 0.12,
          k: 0.02,
          color: '45463e'
        }
      ]
    },
    {
      t: 'statue',
      at: [0.95,0.1],
      y: 4.27,
      h: 3.5,
      pedestal: [0,0],
      color: '45463e',
      wear: 'suit',
      hair: 'curls',
      detail: 2.4,
      deg: 0,
      pose: 'walk',
      arms: [[[0.19,0.64,0.04],[0.14,0.66,0.15],[0.09,0.68,0.17]],[[0.18,0.65,0],[0.17,0.69,0.03],[0.16,0.72,0.04]]],
      add: [{"ball":[0.08,0.65,0.17],"r":[0.05,0.07,0.04],"k":0.006,"color":"55564a"}]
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
