// Dung Quất Refinery: Dung Quat refinery: a dense process unit of tall columns with ringed platforms and open steel frames, pipe racks, white storage tanks, a green-grey hall and a red and white flare stack.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'dung_quat_refinery',
  title: 'Dung Quất Refinery',
  anchor: [108.82972222,15.3525],
  heading: 0,
  description: 'Dung Quat refinery: a dense process unit of tall columns with ringed platforms and open steel frames, pipe racks, white storage tanks, a green-grey hall and a red and white flare stack.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'b9bcba', wall2: '6d8878', trim: '8a8a82', roof: '7e8a86', base: '7a766c', glass: '2c3840' },
  mat: { wall: 'metal_painted', wall2: 'metal_painted', roof: 'metal_standing_seam', trim: 'metal_painted' },
  masses: [
    {
      of: { ring: [[-12,16],[-44,16],[-44,32],[-12,32]] },
      h: 11,
      floors: 1,
      slot: 'wall2',
      face: { style: 'ribbon', h: 0.12 },
      roof: { type: 'gable', pitch: 14 }
    }
  ],
  parts: [
    { t: 'turned', at: [-14,-8], layers: [[0,2.6],[58,2.6],[59.82,0.78]], color: 'b9bcba', near: 0, n: 8 },
    { t: 'turned', at: [-14,-8], layers: [[8,3.7],[8.5,3.7]], color: '6c7072', near: 1, n: 12 },
    { t: 'turned', at: [-14,-8], layers: [[17,3.7],[17.5,3.7]], color: '6c7072', near: 1, n: 12 },
    { t: 'turned', at: [-14,-8], layers: [[26,3.7],[26.5,3.7]], color: '6c7072', near: 1, n: 12 },
    { t: 'turned', at: [-14,-8], layers: [[35,3.7],[35.5,3.7]], color: '6c7072', near: 1, n: 12 },
    { t: 'turned', at: [-14,-8], layers: [[44,3.7],[44.5,3.7]], color: '6c7072', near: 1, n: 12 },
    { t: 'turned', at: [-14,-8], layers: [[53,3.7],[53.5,3.7]], color: '6c7072', near: 1, n: 12 },
    { t: 'turned', at: [-3,-12], layers: [[0,2],[44,2],[45.4,0.6]], color: 'b9bcba', near: 0, n: 8 },
    { t: 'turned', at: [-3,-12], layers: [[8,3.1],[8.5,3.1]], color: '6c7072', near: 1, n: 12 },
    { t: 'turned', at: [-3,-12], layers: [[17,3.1],[17.5,3.1]], color: '6c7072', near: 1, n: 12 },
    { t: 'turned', at: [-3,-12], layers: [[26,3.1],[26.5,3.1]], color: '6c7072', near: 1, n: 12 },
    { t: 'turned', at: [-3,-12], layers: [[35,3.1],[35.5,3.1]], color: '6c7072', near: 1, n: 12 },
    { t: 'turned', at: [7,-6], layers: [[0,3],[36,3],[38.1,0.8999999999999999]], color: 'b9bcba', near: 0, n: 8 },
    { t: 'turned', at: [7,-6], layers: [[8,4.1],[8.5,4.1]], color: '6c7072', near: 1, n: 12 },
    { t: 'turned', at: [7,-6], layers: [[17,4.1],[17.5,4.1]], color: '6c7072', near: 1, n: 12 },
    { t: 'turned', at: [7,-6], layers: [[26,4.1],[26.5,4.1]], color: '6c7072', near: 1, n: 12 },
    { t: 'turned', at: [7,-6], layers: [[35,4.1],[35.5,4.1]], color: '6c7072', near: 1, n: 12 },
    { t: 'turned', at: [-25,-13], layers: [[0,1.6],[30,1.6],[31.12,0.48]], color: 'b9bcba', near: 0, n: 8 },
    { t: 'turned', at: [-25,-13], layers: [[8,2.7],[8.5,2.7]], color: '6c7072', near: 1, n: 12 },
    { t: 'turned', at: [-25,-13], layers: [[17,2.7],[17.5,2.7]], color: '6c7072', near: 1, n: 12 },
    { t: 'turned', at: [-25,-13], layers: [[26,2.7],[26.5,2.7]], color: '6c7072', near: 1, n: 12 },
    { t: 'box', at: [-8,6,-2], size: [14,0.35,8], color: '8a8a82', deg: 0, slot: 'trim' },
    { t: 'box', at: [-8,12,-2], size: [14,0.35,8], color: '8a8a82', deg: 0, slot: 'trim' },
    { t: 'box', at: [-8,18,-2], size: [14,0.35,8], color: '8a8a82', deg: 0, slot: 'trim' },
    { t: 'box', at: [-8,24,-2], size: [14,0.35,8], color: '8a8a82', deg: 0, slot: 'trim' },
    { t: 'box', at: [-8,30,-2], size: [14,0.35,8], color: '8a8a82', deg: 0, slot: 'trim' },
    { t: 'box', at: [-8,36,-2], size: [14,0.35,8], color: '8a8a82', deg: 0, slot: 'trim' },
    {
      t: 'rods',
      lines: [
        [[-15,0,-6],[-15,37.4,-6],0.3],
        [[-15,0,2],[-15,37.4,2],0.3],
        [[-8,0,-6],[-8,37.4,-6],0.3],
        [[-8,0,2],[-8,37.4,2],0.3],
        [[-1,0,-6],[-1,37.4,-6],0.3],
        [[-1,0,2],[-1,37.4,2],0.3]
      ],
      color: '77756c',
      near: 1
    },
    {
      t: 'rods',
      lines: [
        [[-15,0,-6],[-8,6,-6],0.14],
        [[-8,0,-6],[-1,6,-6],0.14],
        [[-15,0,2],[-8,6,2],0.14],
        [[-8,0,2],[-1,6,2],0.14],
        [[-15,6,-6],[-8,12,-6],0.14],
        [[-8,6,-6],[-1,12,-6],0.14],
        [[-15,6,2],[-8,12,2],0.14],
        [[-8,6,2],[-1,12,2],0.14],
        [[-15,12,-6],[-8,18,-6],0.14],
        [[-8,12,-6],[-1,18,-6],0.14],
        [[-15,12,2],[-8,18,2],0.14],
        [[-8,12,2],[-1,18,2],0.14],
        [[-15,18,-6],[-8,24,-6],0.14],
        [[-8,18,-6],[-1,24,-6],0.14],
        [[-15,18,2],[-8,24,2],0.14],
        [[-8,18,2],[-1,24,2],0.14],
        [[-15,24,-6],[-8,30,-6],0.14],
        [[-8,24,-6],[-1,30,-6],0.14],
        [[-15,24,2],[-8,30,2],0.14],
        [[-8,24,2],[-1,30,2],0.14],
        [[-15,30,-6],[-8,36,-6],0.14],
        [[-8,30,-6],[-1,36,-6],0.14],
        [[-15,30,2],[-8,36,2],0.14],
        [[-8,30,2],[-1,36,2],0.14]
      ],
      color: '77756c',
      near: 1
    },
    { t: 'box', at: [20,5,-10], size: [12,0.35,10], color: '8a8a82', deg: 0, slot: 'trim' },
    { t: 'box', at: [20,10,-10], size: [12,0.35,10], color: '8a8a82', deg: 0, slot: 'trim' },
    { t: 'box', at: [20,15,-10], size: [12,0.35,10], color: '8a8a82', deg: 0, slot: 'trim' },
    { t: 'box', at: [20,20,-10], size: [12,0.35,10], color: '8a8a82', deg: 0, slot: 'trim' },
    { t: 'box', at: [20,25,-10], size: [12,0.35,10], color: '8a8a82', deg: 0, slot: 'trim' },
    { t: 'box', at: [20,30,-10], size: [12,0.35,10], color: '8a8a82', deg: 0, slot: 'trim' },
    { t: 'box', at: [20,35,-10], size: [12,0.35,10], color: '8a8a82', deg: 0, slot: 'trim' },
    { t: 'box', at: [20,40,-10], size: [12,0.35,10], color: '8a8a82', deg: 0, slot: 'trim' },
    {
      t: 'rods',
      lines: [
        [[14,0,-15],[14,41.4,-15],0.3],
        [[14,0,-5],[14,41.4,-5],0.3],
        [[20,0,-15],[20,41.4,-15],0.3],
        [[20,0,-5],[20,41.4,-5],0.3],
        [[26,0,-15],[26,41.4,-15],0.3],
        [[26,0,-5],[26,41.4,-5],0.3]
      ],
      color: '77756c',
      near: 1
    },
    {
      t: 'rods',
      lines: [
        [[14,0,-15],[20,5,-15],0.14],
        [[20,0,-15],[26,5,-15],0.14],
        [[14,0,-5],[20,5,-5],0.14],
        [[20,0,-5],[26,5,-5],0.14],
        [[14,5,-15],[20,10,-15],0.14],
        [[20,5,-15],[26,10,-15],0.14],
        [[14,5,-5],[20,10,-5],0.14],
        [[20,5,-5],[26,10,-5],0.14],
        [[14,10,-15],[20,15,-15],0.14],
        [[20,10,-15],[26,15,-15],0.14],
        [[14,10,-5],[20,15,-5],0.14],
        [[20,10,-5],[26,15,-5],0.14],
        [[14,15,-15],[20,20,-15],0.14],
        [[20,15,-15],[26,20,-15],0.14],
        [[14,15,-5],[20,20,-5],0.14],
        [[20,15,-5],[26,20,-5],0.14],
        [[14,20,-15],[20,25,-15],0.14],
        [[20,20,-15],[26,25,-15],0.14],
        [[14,20,-5],[20,25,-5],0.14],
        [[20,20,-5],[26,25,-5],0.14],
        [[14,25,-15],[20,30,-15],0.14],
        [[20,25,-15],[26,30,-15],0.14],
        [[14,25,-5],[20,30,-5],0.14],
        [[20,25,-5],[26,30,-5],0.14],
        [[14,30,-15],[20,35,-15],0.14],
        [[20,30,-15],[26,35,-15],0.14],
        [[14,30,-5],[20,35,-5],0.14],
        [[20,30,-5],[26,35,-5],0.14],
        [[14,35,-15],[20,40,-15],0.14],
        [[20,35,-15],[26,40,-15],0.14],
        [[14,35,-5],[20,40,-5],0.14],
        [[20,35,-5],[26,40,-5],0.14]
      ],
      color: '77756c',
      near: 1
    },
    { t: 'box', at: [-30,6,-2], size: [12,0.35,8], color: '8a8a82', deg: 0, slot: 'trim' },
    { t: 'box', at: [-30,12,-2], size: [12,0.35,8], color: '8a8a82', deg: 0, slot: 'trim' },
    { t: 'box', at: [-30,18,-2], size: [12,0.35,8], color: '8a8a82', deg: 0, slot: 'trim' },
    {
      t: 'rods',
      lines: [
        [[-36,0,-6],[-36,19.4,-6],0.3],
        [[-36,0,2],[-36,19.4,2],0.3],
        [[-30,0,-6],[-30,19.4,-6],0.3],
        [[-30,0,2],[-30,19.4,2],0.3],
        [[-24,0,-6],[-24,19.4,-6],0.3],
        [[-24,0,2],[-24,19.4,2],0.3]
      ],
      color: '77756c',
      near: 1
    },
    {
      t: 'rods',
      lines: [
        [[-36,0,-6],[-30,6,-6],0.14],
        [[-30,0,-6],[-24,6,-6],0.14],
        [[-36,0,2],[-30,6,2],0.14],
        [[-30,0,2],[-24,6,2],0.14],
        [[-36,6,-6],[-30,12,-6],0.14],
        [[-30,6,-6],[-24,12,-6],0.14],
        [[-36,6,2],[-30,12,2],0.14],
        [[-30,6,2],[-24,12,2],0.14],
        [[-36,12,-6],[-30,18,-6],0.14],
        [[-30,12,-6],[-24,18,-6],0.14],
        [[-36,12,2],[-30,18,2],0.14],
        [[-30,12,2],[-24,18,2],0.14]
      ],
      color: '77756c',
      near: 1
    },
    { t: 'box', at: [20,5.4,-10], size: [8,3,6], color: 'a7a9a4', deg: 0 },
    { t: 'box', at: [20,20.4,-10], size: [7,3,5], color: 'a7a9a4', deg: 0 },
    { t: 'box', at: [-8,12.4,-2], size: [9,2.6,4], color: 'a7a9a4', deg: 0 },
    {
      t: 'rods',
      lines: [[[-40,7,6.8],[42,7,6.8],0.45],[[-40,7,8],[42,7,8],0.45],[[-40,7,9.2],[42,7,9.2],0.45]],
      color: 'c4c6c2',
      near: 1
    },
    {
      t: 'rods',
      lines: [
        [[-40,0,8],[-40,7,8],0.35],
        [[-31,0,8],[-31,7,8],0.35],
        [[-22,0,8],[-22,7,8],0.35],
        [[-13,0,8],[-13,7,8],0.35],
        [[-4,0,8],[-4,7,8],0.35],
        [[5,0,8],[5,7,8],0.35],
        [[14,0,8],[14,7,8],0.35],
        [[23,0,8],[23,7,8],0.35],
        [[32,0,8],[32,7,8],0.35],
        [[41,0,8],[41,7,8],0.35]
      ],
      color: '77756c',
      near: 1
    },
    { t: 'turned', at: [34,22], layers: [[0,9],[12,9],[13.62,4.5],[14.16,0.3]], color: 'e6e6e2', near: 0, n: 14 },
    { t: 'turned', at: [16,27], layers: [[0,7],[10,7],[11.26,3.5],[11.68,0.3]], color: 'e6e6e2', near: 0, n: 14 },
    { t: 'turned', at: [40,-22], layers: [[0,6.5],[11,6.5],[12.17,3.25],[12.56,0.3]], color: 'e6e6e2', near: 0, n: 14 },
    { t: 'turned', at: [0,25], layers: [[0,7],[7,7],[7,6.4],[2,6.4],[2,0.2]], color: '4f7eaa', near: 1, n: 20 },
    { t: 'turned', at: [36,-40], layers: [[0,1.6],[9,1.54]], color: 'e8e6e0', near: 0, n: 6 },
    { t: 'turned', at: [36,-40], layers: [[9,1.54],[18,1.4800000000000002]], color: 'b4382c', near: 0, n: 6 },
    { t: 'turned', at: [36,-40], layers: [[18,1.4800000000000002],[27,1.42]], color: 'e8e6e0', near: 0, n: 6 },
    { t: 'turned', at: [36,-40], layers: [[27,1.42],[36,1.36]], color: 'b4382c', near: 0, n: 6 },
    { t: 'turned', at: [36,-40], layers: [[36,1.36],[45,1.3]], color: 'e8e6e0', near: 0, n: 6 },
    { t: 'turned', at: [36,-40], layers: [[45,1.3],[54,1.2400000000000002]], color: 'b4382c', near: 0, n: 6 },
    {
      t: 'turned',
      at: [36,-40],
      layers: [[54,1.2400000000000002],[63,1.1800000000000002]],
      color: 'e8e6e0',
      near: 0,
      n: 6
    },
    {
      t: 'turned',
      at: [36,-40],
      layers: [[63,1.1800000000000002],[72,1.1199999999999999]],
      color: 'b4382c',
      near: 0,
      n: 6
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
