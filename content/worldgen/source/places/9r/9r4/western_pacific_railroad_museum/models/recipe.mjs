// Western Pacific Railroad Museum: The former Western Pacific diesel shop at Portola, a long white metal shed with tall many-paned windows, with the collection on the tracks beside it: the orange and silver streamlined diesel, a red caboose and a black rotary snowplow.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'western_pacific_railroad_museum',
  title: 'Western Pacific Railroad Museum',
  anchor: [-120.47624966,39.80387375],
  heading: -29.249,
  description: 'The former Western Pacific diesel shop at Portola, a long white metal shed with tall many-paned windows, with the collection on the tracks beside it: the orange and silver streamlined diesel, a red caboose and a black rotary snowplow.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-35.33,12.11],[35.52,12.35],[35.56,-12.6],[-35.41,-12.64]]}], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'd6d9d6', trim: '9a9c9a', roof: '8d9296', base: '75736c', glass: '3a4650', door: '50565a' },
  mat: { wall: 'metal_painted', roof: 'metal_standing_seam' },
  masses: [
    {
      of: 'plan',
      h: 8.4,
      floors: 1,
      face: {
        style: 'modern',
        bay: 3.6,
        w: 2.4,
        h: 0.55,
        sillAt: 0.28,
        lights: [4,5],
        surround: 'flat',
        frame: 'd6d8d6',
        trim: '9a9c9a',
        glass: '3a4650'
      },
      base: { h: 0.5 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 17, dir: 0, over: 0.4, maxGable: 30, gableColor: 'd6d9d6' }
    }
  ],
  parts: [
    { t: 'door', edge: 3, w: 5, h: 5.6, color: '50565a' },
    { t: 'turned', at: [-22,0], n: 8, color: 'b4b8ba', layers: [[11.6,0.6],[13.2,0.6],[13.4,1],[13.9,0.05]] },
    { t: 'turned', at: [-8,0], n: 8, color: 'b4b8ba', layers: [[11.6,0.6],[13.2,0.6],[13.4,1],[13.9,0.05]] },
    { t: 'turned', at: [8,0], n: 8, color: 'b4b8ba', layers: [[11.6,0.6],[13.2,0.6],[13.4,1],[13.9,0.05]] },
    { t: 'turned', at: [22,0], n: 8, color: 'b4b8ba', layers: [[11.6,0.6],[13.2,0.6],[13.4,1],[13.9,0.05]] },
    { t: 'box', at: [-24,0,19], size: [15,0.15,1.7], color: '3a3430', deg: 0, near: 1 },
    { t: 'box', at: [-29.1,0.15,19], size: [3,0.85,2.4], color: '222224', deg: 0 },
    { t: 'box', at: [-18.9,0.15,19], size: [3,0.85,2.4], color: '222224', deg: 0 },
    { t: 'box', at: [-23.4,1.1,19], size: [13.6,0.9,3], color: 'aeb4b8', deg: 0 },
    { t: 'box', at: [-23,2,19], size: [12.8,2.1,2.96], color: 'd4652c', deg: 0 },
    { t: 'box', at: [-22.8,4.1,19], size: [12.4,0.45,2.4], color: '9aa0a4', deg: 0 },
    { t: 'box', at: [-30.6,1.1,19], size: [1.6,2.2,2.7], color: 'd4652c', deg: 0 },
    { t: 'box', at: [-30,3.3,19], size: [1.8,0.9,2.5], color: 'd4652c', deg: 0 },
    { t: 'box', at: [-31.6,1.1,19], size: [0.6,1.5,2.3], color: 'aeb4b8', deg: 0 },
    { t: 'box', at: [-30.95,3.45,19], size: [0.08,0.55,2.1], deg: 0, near: 1, slot: 'glass' },
    { t: 'box', at: [-31.45,2.6,19], size: [0.1,0.5,0.5], color: 'f4f0e0', deg: 0, near: 1 },
    { t: 'box', at: [-31.47,1.9,19], size: [0.08,0.5,2.2], color: 'eeeae0', deg: 0, near: 1 },
    { t: 'box', at: [-23,2.45,20.5], size: [12.8,0.14,0.04], color: 'eeeae0', deg: 0, near: 1 },
    { t: 'box', at: [-26,3,20.5], size: [0.6,0.6,0.04], deg: 0, near: 1, slot: 'glass' },
    { t: 'box', at: [-24,3,20.5], size: [0.6,0.6,0.04], deg: 0, near: 1, slot: 'glass' },
    { t: 'box', at: [-22,3,20.5], size: [0.6,0.6,0.04], deg: 0, near: 1, slot: 'glass' },
    { t: 'box', at: [-20,3,20.5], size: [0.6,0.6,0.04], deg: 0, near: 1, slot: 'glass' },
    { t: 'box', at: [-18,3,20.5], size: [0.6,0.6,0.04], deg: 0, near: 1, slot: 'glass' },
    { t: 'box', at: [2,0,26], size: [10,0.15,1.7], color: '3a3430', deg: 0, near: 1 },
    { t: 'box', at: [-1.4000000000000004,0.15,26], size: [3,0.85,2.4], color: '222224', deg: 0 },
    { t: 'box', at: [5.4,0.15,26], size: [3,0.85,2.4], color: '222224', deg: 0 },
    { t: 'box', at: [2,1,26], size: [9,2.5,2.9], color: 'a83428', deg: 0 },
    { t: 'box', at: [2,3.5,26], size: [9.3,0.25,3.1], color: '6a3a34', deg: 0 },
    { t: 'box', at: [1.4,3.75,26], size: [2.6,1,2.6], color: 'a83428', deg: 0 },
    { t: 'box', at: [1.4,4.75,26], size: [2.9,0.18,2.8], color: '6a3a34', deg: 0 },
    { t: 'box', at: [-1,2.1,27.47], size: [0.8,0.8,0.05], deg: 0, near: 1, slot: 'glass' },
    { t: 'box', at: [1,2.1,27.47], size: [0.8,0.8,0.05], deg: 0, near: 1, slot: 'glass' },
    { t: 'box', at: [3,2.1,27.47], size: [0.8,0.8,0.05], deg: 0, near: 1, slot: 'glass' },
    { t: 'box', at: [5,2.1,27.47], size: [0.8,0.8,0.05], deg: 0, near: 1, slot: 'glass' },
    { t: 'box', at: [2,1,26], size: [10.4,0.15,3], color: 'e8e4da', deg: 0 },
    { t: 'box', at: [22,0,19], size: [9,0.15,1.7], color: '3a3430', deg: 0, near: 1 },
    { t: 'box', at: [18.94,0.15,19], size: [3,0.85,2.4], color: '222224', deg: 0 },
    { t: 'box', at: [25.06,0.15,19], size: [3,0.85,2.4], color: '222224', deg: 0 },
    { t: 'box', at: [22.5,1,19], size: [9,3.2,3.1], color: '26262a', deg: 0 },
    { t: 'box', at: [22.5,4.2,19], size: [8.6,0.4,2.4], color: '34343a', deg: 0 },
    { t: 'box', at: [17.6,0.7,19], size: [0.9,3.8,3.7], color: '2e2c2c', deg: 0 },
    { t: 'rods', color: 'c85a24', lines: [[[17.05,2.6,19],[17.14,2.6,19],1.55]] },
    {
      t: 'rods',
      near: 1,
      color: '2a1a14',
      lines: [
        [[16.98,2.6,19],[16.98,2.6,20.5],0.09],
        [[16.98,2.6,19],[16.98,3.899038105676658,19.75],0.09],
        [[16.98,2.6,19],[16.98,3.899038105676658,18.25],0.09],
        [[16.98,2.6,19],[16.98,2.6,17.5],0.09],
        [[16.98,2.6,19],[16.98,1.3009618943233423,18.25],0.09],
        [[16.98,2.6,19],[16.98,1.300961894323342,19.75],0.09]
      ]
    },
    { t: 'box', at: [16,0,31.5], size: [15,0.15,1.7], color: '3a3430', deg: 0, near: 1 },
    { t: 'box', at: [10.899999999999999,0.15,31.5], size: [3,0.85,2.4], color: '222224', deg: 0 },
    { t: 'box', at: [21.1,0.15,31.5], size: [3,0.85,2.4], color: '222224', deg: 0 },
    { t: 'box', at: [16.6,1.1,31.5], size: [13.6,0.9,3], color: 'aeb4b8', deg: 0 },
    { t: 'box', at: [17,2,31.5], size: [12.8,2.1,2.96], color: 'd4652c', deg: 0 },
    { t: 'box', at: [17.2,4.1,31.5], size: [12.4,0.45,2.4], color: '9aa0a4', deg: 0 },
    { t: 'box', at: [9.4,1.1,31.5], size: [1.6,2.2,2.7], color: 'd4652c', deg: 0 },
    { t: 'box', at: [10,3.3,31.5], size: [1.8,0.9,2.5], color: 'd4652c', deg: 0 },
    { t: 'box', at: [8.4,1.1,31.5], size: [0.6,1.5,2.3], color: 'aeb4b8', deg: 0 },
    { t: 'box', at: [9.05,3.45,31.5], size: [0.08,0.55,2.1], deg: 0, near: 1, slot: 'glass' },
    { t: 'box', at: [8.55,2.6,31.5], size: [0.1,0.5,0.5], color: 'f4f0e0', deg: 0, near: 1 },
    { t: 'box', at: [8.530000000000001,1.9,31.5], size: [0.08,0.5,2.2], color: 'eeeae0', deg: 0, near: 1 },
    { t: 'box', at: [17,2.45,33], size: [12.8,0.14,0.04], color: 'eeeae0', deg: 0, near: 1 },
    { t: 'box', at: [14,3,33], size: [0.6,0.6,0.04], deg: 0, near: 1, slot: 'glass' },
    { t: 'box', at: [16,3,33], size: [0.6,0.6,0.04], deg: 0, near: 1, slot: 'glass' },
    { t: 'box', at: [18,3,33], size: [0.6,0.6,0.04], deg: 0, near: 1, slot: 'glass' },
    { t: 'box', at: [20,3,33], size: [0.6,0.6,0.04], deg: 0, near: 1, slot: 'glass' },
    { t: 'box', at: [22,3,33], size: [0.6,0.6,0.04], deg: 0, near: 1, slot: 'glass' }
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
