// Bunun Cultural Museum: The museum of the Bunun people at Haiduan in the mountains of Taitung: a rough gray concrete building with deep open galleries on two upper floors and one high blank wall, an entrance porch of golden painted logs under a shingled gable, carved stone figures and an open timber shelter in front. No outline is mapped; the size is estimated from the photographs.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'bunun_cultural_museum',
  title: 'Bunun Cultural Museum',
  anchor: [121.175783,23.0979299],
  heading: -2.879793,
  description: 'The museum of the Bunun people at Haiduan in the mountains of Taitung: a rough gray concrete building with deep open galleries on two upper floors and one high blank wall, an entrance porch of golden painted logs under a shingled gable, carved stone figures and an open timber shelter in front. No outline is mapped; the size is estimated from the photographs.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -25.6,
    z: -13.2,
    step: 6,
    nx: 11,
    h: [0.8,1.3,1.9,1.9,1.7,1.5,1.1,0.6,0.1,-0.1,-0.3,0.7,1,1.3,1.1,0.9,0.7,0.2,-0.2,-0.7,-0.7,-0.8,0.6,0.8,0.8,0.5,0.2,-0.1,-0.6,-1.1,-1.3,-1.3,-1.2,0.4,0.6,0.3,-0.1,-0.5,-0.9,-1.2,-1.7,-1.8,-1.7,-1.6,0.4,0.4,-0.3,-0.8,-1.3,-1.6,-1.9,-2.2,-2,-1.8,-1.6,0.4,0.2,-0.4,-1.1,-1.7,-2,-2.4,-2.6,-2.2,-1.9,-1.6,0.4,0,-0.6,-1.3,-1.7,-1.9,-2.2,-2.3,-2,-1.8,-1.5,0.4,-0.1,-0.8,-1.4,-1.7,-1.8,-1.9,-1.9,-1.6,-1.4,-1.1]
  }
};

const design = {
  tone: {
    wall: 'a09a8d',
    wall2: '8d877a',
    trim: 'b08a3a',
    roof: '8b8679',
    roof2: '7c6a55',
    base: '6d6a64',
    glass: '39393a',
    door: '6b3a2d'
  },
  mat: {
    wall: 'concrete_plain',
    wall2: 'concrete_plain',
    trim: 'wood_log',
    roof: 'concrete_plain',
    roof2: 'shingle_cedar',
    base: 'stone_drywall'
  },
  masses: [
    {
      of: { rect: [-5,-2.4,22,13,0] },
      h: 10.6,
      floors: 3,
      face: { style: 'curtain', bay: 3.6, h: 0.72, sillAt: 0.1, frame: '6a675f' },
      faces: { "2": { style: 'modern', bay: 3.6, w: 1.6, h: 0.4 }, "3": { style: 'modern', bay: 3.6, w: 1.6, h: 0.4 } },
      cornice: 'none',
      roof: { type: 'shed', rise: 1.5, down: 180, over: 0.1 }
    },
    {
      of: { rect: [10.4,-0.6,9.4,17,0] },
      h: 9.6,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.5, coping: '8d877a' }
    },
    {
      of: { rect: [8.6,-3.6,8,10,0] },
      y: 9.4,
      h: 2.7,
      floors: 1,
      face: { style: 'slits', bay: 3, w: 1.8, h: 0.2, sillAt: 0.5 },
      cornice: 'none',
      roof: { type: 'shed', rise: 0.9, down: 0, over: 0.2 }
    },
    {
      of: { rect: [-18.4,-4,6,9,0] },
      h: 6.6,
      floors: 2,
      face: { style: 'modern', bay: 3, w: 1.6, h: 0.4 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.5 }
    }
  ],
  parts: [
    {
      t: 'boxes',
      slot: 'wall',
      color: 'aaa497',
      at: [[-5,3.5,5.6,22.6,0.4,4.6,0],[-5,7,5.6,22.6,0.4,4.6,0],[-5,10.5,5.7,22.8,0.35,4.9,0],[-5,3.9,7.7,22.6,0.85,0.22,0],[-5,7.4,7.7,22.6,0.85,0.22,0],[-5,9.5,7.9,22.8,1.05,0.24,0]]
    },
    {
      t: 'boxes',
      slot: 'wall2',
      color: '948e81',
      at: [[-15.8,0,7.4,0.5,9.6,0.5,0],[-12.233,0,7.4,0.5,9.6,0.5,0],[-8.667,0,7.4,0.5,9.6,0.5,0],[-5.1,0,7.4,0.5,9.6,0.5,0],[-1.533,0,7.4,0.5,9.6,0.5,0],[2.033,0,7.4,0.5,9.6,0.5,0],[5.6,0,7.4,0.5,9.6,0.5,0]]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'base',
      color: '75706a',
      faces: [
        [[-15.6,9.72,8.09],[-14.5,9.72,8.09],[-15.049999999999999,10.35,8.09]],
        [[-14.129,9.72,8.09],[-13.029,9.72,8.09],[-13.578999999999999,10.35,8.09]],
        [[-12.657,9.72,8.09],[-11.557,9.72,8.09],[-12.107,10.35,8.09]],
        [[-11.186,9.72,8.09],[-10.086,9.72,8.09],[-10.636,10.35,8.09]],
        [[-9.714,9.72,8.09],[-8.614,9.72,8.09],[-9.164,10.35,8.09]],
        [[-8.243,9.72,8.09],[-7.143000000000001,9.72,8.09],[-7.6930000000000005,10.35,8.09]],
        [[-6.771,9.72,8.09],[-5.670999999999999,9.72,8.09],[-6.221,10.35,8.09]],
        [[-5.3,9.72,8.09],[-4.199999999999999,9.72,8.09],[-4.75,10.35,8.09]],
        [[-3.829,9.72,8.09],[-2.729,9.72,8.09],[-3.279,10.35,8.09]],
        [[-2.357,9.72,8.09],[-1.2570000000000001,9.72,8.09],[-1.8070000000000002,10.35,8.09]],
        [[-0.886,9.72,8.09],[0.21400000000000008,9.72,8.09],[-0.33599999999999997,10.35,8.09]],
        [[0.586,9.72,8.09],[1.686,9.72,8.09],[1.1360000000000001,10.35,8.09]],
        [[2.057,9.72,8.09],[3.157,9.72,8.09],[2.607,10.35,8.09]],
        [[3.529,9.72,8.09],[4.629,9.72,8.09],[4.079,10.35,8.09]],
        [[5,9.72,8.09],[6.1,9.72,8.09],[5.55,10.35,8.09]]
      ]
    },
    { t: 'boxes', slot: 'trim', color: '8a4636', at: [[5.1,0.3,7.86,1.7,3,0.16,0],[5.1,4.8,7.86,1.7,2.1,0.16,0]] },
    { t: 'relief', mass: 1, edge: 1, x: 5.4, y: 0.05, w: 4.2, h: 3.4, d: 0.08, slot: 'glass', color: '33383d' },
    { t: 'relief', mass: 1, edge: 1, x: 11, y: 2.2, w: 1.7, h: 3.6, d: 0.08, slot: 'roof2', color: 'e9e6dd' },
    { t: 'relief', mass: 1, edge: 1, x: 13.1, y: 2.2, w: 1.7, h: 3.6, d: 0.08, slot: 'roof2', color: '8fb7b4' },
    { t: 'relief', mass: 1, edge: 1, x: 15.2, y: 2.2, w: 1.7, h: 3.6, d: 0.08, slot: 'roof2', color: 'b8402f' },
    {
      t: 'sheet',
      slot: 'roof2',
      color: '86745e',
      faces: [
        [[-7.4,3.3,20.2],[-7.4,3.3,7.6],[-3,5.4,7.6],[-3,5.4,20.2]],
        [[-3,5.4,20.2],[-3,5.4,7.6],[1.4,3.3,7.6],[1.4,3.3,20.2]]
      ]
    },
    {
      t: 'rods',
      slot: 'trim',
      color: 'c39a3c',
      lines: [
        [[-6.4,0,8.8],[-6.4,3.6,8.8],0.27],
        [[0.4,0,8.8],[0.4,3.6,8.8],0.27],
        [[-6.4,0,12.4],[-6.4,3.6,12.4],0.27],
        [[0.4,0,12.4],[0.4,3.6,12.4],0.27],
        [[-6.4,0,16],[-6.4,3.6,16],0.27],
        [[0.4,0,16],[0.4,3.6,16],0.27],
        [[-6.4,0,19.6],[-6.4,3.6,19.6],0.27],
        [[0.4,0,19.6],[0.4,3.6,19.6],0.27],
        [[-7.5,3.2,20.2],[-3,5.35,20.2],0.22],
        [[1.5,3.2,20.2],[-3,5.35,20.2],0.22],
        [[-6.6,3.45,19.7],[0.6,3.45,19.7],0.17]
      ]
    },
    {
      near: 1,
      t: 'rods',
      slot: 'trim',
      color: 'b98f38',
      lines: [
        [[-3,3.5,19.7],[-3,5.2,19.7],0.13],
        [[-6.4,3.45,19.6],[-6.4,3.45,8.4],0.14],
        [[0.4,3.45,19.6],[0.4,3.45,8.4],0.14],
        [[-6.4,2.3,19.6],[-5.300000000000001,3.4,19.6],0.1],
        [[0.4,2.3,19.6],[-0.7000000000000001,3.4,19.6],0.1]
      ]
    },
    {
      t: 'boxes',
      slot: 'base',
      color: 'a39d90',
      at: [[-3,0,14,9.6,0.22,13,0],[-12,0,11,7,0.5,5,0],[-12,0,10,7,0.95,3,0]]
    },
    { t: 'boxes', slot: 'base', color: '7c7870', at: [[17,0,19,4,0.9,2.6,-20],[12.6,0,16,2.6,1.1,2.2,10]] },
    { t: 'boxes', slot: 'wall', color: 'b9b6ae', at: [[17,0.9,19,1.9,4.2,0.6,-20]] },
    { t: 'statue', at: [12.6,16], y: 1.05, h: 2.6, pedestal: [1,0.5], stone: '8f8b82', color: 'a3a098' },
    { near: 1, t: 'statue', at: [17.15,19.6], y: 0.9, h: 3.2, pedestal: [0.7,0.4], stone: 'b9b6ae', color: 'a3a098' },
    {
      t: 'sheet',
      slot: 'roof2',
      color: '7a6a57',
      faces: [
        [[20.6,2.7,16.9],[28.6,2.7,16.9],[28.6,4.1,14.4],[20.6,4.1,14.4]],
        [[28.6,2.7,11.9],[20.6,2.7,11.9],[20.6,4.1,14.4],[28.6,4.1,14.4]]
      ]
    },
    {
      t: 'rods',
      slot: 'trim',
      color: '5f4c3b',
      lines: [
        [[21.4,0,12.6],[21.4,2.95,12.6],0.13],
        [[21.4,0,16.2],[21.4,2.95,16.2],0.13],
        [[24.6,0,12.6],[24.6,2.95,12.6],0.13],
        [[24.6,0,16.2],[24.6,2.95,16.2],0.13],
        [[27.8,0,12.6],[27.8,2.95,12.6],0.13],
        [[27.8,0,16.2],[27.8,2.95,16.2],0.13]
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
