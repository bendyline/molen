// Jackson Ferry Shot Tower: Jackson Ferry Shot Tower above the New River in Virginia: a square tower of rough brown limestone narrowing toward the top, with a wooden gallery loft on one face under a dark shingled hip roof and a stone chimney.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'jackson_ferry_shot_tower',
  title: 'Jackson Ferry Shot Tower',
  anchor: [-80.8703249,36.8701886],
  heading: 81.87,
  description: 'Jackson Ferry Shot Tower above the New River in Virginia: a square tower of rough brown limestone narrowing toward the top, with a wooden gallery loft on one face under a dark shingled hip roof and a stone chimney.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: true,
  tone: { wall: '9a805c', base: '87704f', roof: '4d4339', trim: 'a48f6b', door: '3f3225', glass: '201c17' },
  mat: { wall: 'stone_drywall', roof: 'shingle_cedar' },
  masses: [{"of":{"rect":[0,0,1,1,0]},"h":0.5,"hidden":true}],
  parts: [
    { t: 'prism', of: { rect: [-0.1,-0.05,7,6.1] }, y: -1.6, h: 20.1, inset: 0.55, color: '9a805c' },
    { t: 'box', at: [-3.5,15.6,0], size: [1.15,0.22,3.9], color: '6b533a', deg: 0 },
    { t: 'box', at: [-4.029999999999999,16.85,0], size: [0.1,0.12,3.9], color: '6b533a', deg: 0 },
    { t: 'box', at: [-3.5,18.15,0], size: [1.15,0.2,3.9], color: '6b533a', deg: 0 },
    { t: 'box', at: [-4.029999999999999,15.8,-1.85], size: [0.16,2.4,0.16], color: '6b533a', deg: 0 },
    { t: 'box', at: [-4.029999999999999,15.8,-0.65], size: [0.16,2.4,0.16], color: '6b533a', deg: 0 },
    { t: 'box', at: [-4.029999999999999,15.8,0.65], size: [0.16,2.4,0.16], color: '6b533a', deg: 0 },
    { t: 'box', at: [-4.029999999999999,15.8,1.85], size: [0.16,2.4,0.16], color: '6b533a', deg: 0 },
    { t: 'box', at: [-4.029999999999999,15.82,-1.7], size: [0.05,1.05,0.05], color: '7c6448', deg: 0, near: 2 },
    { t: 'box', at: [-4.029999999999999,15.82,-1.42], size: [0.05,1.05,0.05], color: '7c6448', deg: 0, near: 2 },
    { t: 'box', at: [-4.029999999999999,15.82,-1.14], size: [0.05,1.05,0.05], color: '7c6448', deg: 0, near: 2 },
    { t: 'box', at: [-4.029999999999999,15.82,-0.86], size: [0.05,1.05,0.05], color: '7c6448', deg: 0, near: 2 },
    { t: 'box', at: [-4.029999999999999,15.82,-0.58], size: [0.05,1.05,0.05], color: '7c6448', deg: 0, near: 2 },
    { t: 'box', at: [-4.029999999999999,15.82,-0.3], size: [0.05,1.05,0.05], color: '7c6448', deg: 0, near: 2 },
    { t: 'box', at: [-4.029999999999999,15.82,-0.02], size: [0.05,1.05,0.05], color: '7c6448', deg: 0, near: 2 },
    { t: 'box', at: [-4.029999999999999,15.82,0.26], size: [0.05,1.05,0.05], color: '7c6448', deg: 0, near: 2 },
    { t: 'box', at: [-4.029999999999999,15.82,0.54], size: [0.05,1.05,0.05], color: '7c6448', deg: 0, near: 2 },
    { t: 'box', at: [-4.029999999999999,15.82,0.82], size: [0.05,1.05,0.05], color: '7c6448', deg: 0, near: 2 },
    { t: 'box', at: [-4.029999999999999,15.82,1.1], size: [0.05,1.05,0.05], color: '7c6448', deg: 0, near: 2 },
    { t: 'box', at: [-4.029999999999999,15.82,1.38], size: [0.05,1.05,0.05], color: '7c6448', deg: 0, near: 2 },
    { t: 'box', at: [-4.029999999999999,15.82,1.66], size: [0.05,1.05,0.05], color: '7c6448', deg: 0, near: 2 },
    { t: 'rods', lines: [[[-3,14.6,-1.5],[-3.9499999999999997,15.65,-1.5],0.1]], color: '6b533a' },
    { t: 'rods', lines: [[[-3,14.6,1.5],[-3.9499999999999997,15.65,1.5],0.1]], color: '6b533a' },
    { t: 'box', at: [-3.07,15.85,0], size: [0.14,2.25,3.2], color: '2a2119', deg: 0 },
    { t: 'box', at: [-3.11,15.8,-1.75], size: [0.16,2.4,0.5], color: '6b533a', deg: 0 },
    { t: 'box', at: [-3.11,15.8,1.75], size: [0.16,2.4,0.5], color: '6b533a', deg: 0 },
    { t: 'window', at: [2.9699999999999998,0], deg: -90, y: 16.6, w: 0.7, h: 1 },
    { t: 'door', at: [-0.1,2.95], deg: 0, w: 1.1, h: 2.1, head: 'round', surround: 'arch' },
    {
      t: 'sheet',
      slot: 'roof',
      color: '4d4339',
      faces: [
        [[-4.3,18.5,-3.0999999999999996],[-0.6,20.4,0],[0.1,20.4,0],[3.3,18.5,-3.0999999999999996]],
        [[3.3,18.5,-3.0999999999999996],[0.1,20.4,0],[3.3,18.5,3]],
        [[3.3,18.5,3],[0.1,20.4,0],[-0.6,20.4,0],[-4.3,18.5,3]],
        [[-4.3,18.5,3],[-0.6,20.4,0],[-4.3,18.5,-3.0999999999999996]]
      ]
    },
    { t: 'box', at: [-0.1,18.36,0], size: [6.3999999999999995,0.18,5.5], color: '6b533a', deg: 0 },
    { t: 'box', at: [2.3499999999999996,18.5,-1.9499999999999997], size: [0.75,2.5,0.75], color: '9a805c', deg: 0 },
    {
      t: 'rods',
      near: 2,
      color: '6f604c',
      lines: [
        [[-3.4,0,-3.6],[-3.4,1.15,-3.6],0.09],
        [[-3.3,0,-5.1],[-3.3,1.15,-5.1],0.09],
        [[-3.1999999999999997,0,-6.6],[-3.1999999999999997,1.15,-6.6],0.09],
        [[-3.4,0.55,-3.6],[-3.2,0.55,-6.6],0.06],
        [[-3.4,1,-3.6],[-3.2,1,-6.6],0.06],
        [[-3.4,0,3.6],[-3.4,1.15,3.6],0.09],
        [[-3.3,0,5.1],[-3.3,1.15,5.1],0.09],
        [[-3.1999999999999997,0,6.6],[-3.1999999999999997,1.15,6.6],0.09],
        [[-3.4,0.55,3.6],[-3.2,0.55,6.6],0.06],
        [[-3.4,1,3.6],[-3.2,1,6.6],0.06]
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
