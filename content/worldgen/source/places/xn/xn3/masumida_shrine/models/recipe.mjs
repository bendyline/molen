// Masumida Shrine: The two-storey tower gate of Masumida Shrine in Ichinomiya: an open passage between heavy dark timber columns, a railed balcony, an upper storey crowded with brackets and gold fittings, and a wide dark roof with upswept corners, with low roofed wings to either side.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'masumida_shrine',
  title: 'Masumida Shrine',
  anchor: [136.80186739,35.30692508],
  heading: 0,
  description: 'The two-storey tower gate of Masumida Shrine in Ichinomiya: an open passage between heavy dark timber columns, a railed balcony, an upper storey crowded with brackets and gold fittings, and a wide dark roof with upswept corners, with low roofed wings to either side.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    { ring: [[8.56,3.78],[19.29,4.27],[19.53,-2.31],[8.81,-2.8]] },
    { ring: [[-8.98,2.81],[-8.49,-3.77],[-19.21,-4.26],[-19.7,2.32]] }
  ],
  parts: []
};

const design = {
  front: 3,
  ground: false,
  tone: { wall: '5a3a2c', trim: '3a2a22', roof: '4e5258', base: 'aaa69a', glass: '54483a', door: '2a2019', gold: 'b9974e' },
  mat: { wall: 'wood_vertical', roof: 'metal_copper', base: 'stone_granite' },
  masses: [
    {
      of: { rect: [0,0.2,12.6,6.6,0] },
      y: 7.2,
      h: 3.4,
      floors: 1,
      face: { style: 'shoji', bay: 2.1, w: 1.2, h: 0.55, frame: 'b9974e', glass: '2f241c' },
      pilasters: { bay: 4.2, w: 0.3, d: 0.16, color: '3a2a22' },
      cornice: 'none',
      base: false,
      roof: { type: 'irimoya', rise: 4.6, over: 3.4, lift: 1, gablet: 0.7, trim: '3a2a22', gableColor: '5a3a2c' }
    },
    {
      of: 'plan',
      h: 3.4,
      floors: 1,
      face: { style: 'shoji', bay: 2.2, w: 1.5, h: 0.6, frame: '3a2a22', glass: '6b5c4a' },
      pilasters: { bay: 2.2, w: 0.26, d: 0.14, color: '3a2a22' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 30, over: 1, verge: 'board', trim: '3a2a22' }
    },
    {
      of: 'plan:1',
      h: 3.4,
      floors: 1,
      face: { style: 'shoji', bay: 2.2, w: 1.5, h: 0.6, frame: '3a2a22', glass: '6b5c4a' },
      pilasters: { bay: 2.2, w: 0.26, d: 0.14, color: '3a2a22' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 30, over: 1, verge: 'board', trim: '3a2a22' }
    }
  ],
  parts: [
    {
      t: 'rods',
      color: '5a3a2c',
      lines: [
        [[-6,0,-3.6],[-6,5.6,-3.6],0.36],
        [[-6,0,0.2],[-6,5.6,0.2],0.36],
        [[-6,0,4],[-6,5.6,4],0.36],
        [[-2.3,0,-3.6],[-2.3,5.6,-3.6],0.36],
        [[-2.3,0,0.2],[-2.3,5.6,0.2],0.36],
        [[-2.3,0,4],[-2.3,5.6,4],0.36],
        [[2.3,0,-3.6],[2.3,5.6,-3.6],0.36],
        [[2.3,0,0.2],[2.3,5.6,0.2],0.36],
        [[2.3,0,4],[2.3,5.6,4],0.36],
        [[6,0,-3.6],[6,5.6,-3.6],0.36],
        [[6,0,0.2],[6,5.6,0.2],0.36],
        [[6,0,4],[6,5.6,4],0.36]
      ]
    },
    { t: 'box', at: [-6,0,-3.6], size: [0.95,0.35,0.95], color: 'aaa69a', deg: 0 },
    { t: 'box', at: [-6,0,0.2], size: [0.95,0.35,0.95], color: 'aaa69a', deg: 0 },
    { t: 'box', at: [-6,0,4], size: [0.95,0.35,0.95], color: 'aaa69a', deg: 0 },
    { t: 'box', at: [-2.3,0,-3.6], size: [0.95,0.35,0.95], color: 'aaa69a', deg: 0 },
    { t: 'box', at: [-2.3,0,0.2], size: [0.95,0.35,0.95], color: 'aaa69a', deg: 0 },
    { t: 'box', at: [-2.3,0,4], size: [0.95,0.35,0.95], color: 'aaa69a', deg: 0 },
    { t: 'box', at: [2.3,0,-3.6], size: [0.95,0.35,0.95], color: 'aaa69a', deg: 0 },
    { t: 'box', at: [2.3,0,0.2], size: [0.95,0.35,0.95], color: 'aaa69a', deg: 0 },
    { t: 'box', at: [2.3,0,4], size: [0.95,0.35,0.95], color: 'aaa69a', deg: 0 },
    { t: 'box', at: [6,0,-3.6], size: [0.95,0.35,0.95], color: 'aaa69a', deg: 0 },
    { t: 'box', at: [6,0,0.2], size: [0.95,0.35,0.95], color: 'aaa69a', deg: 0 },
    { t: 'box', at: [6,0,4], size: [0.95,0.35,0.95], color: 'aaa69a', deg: 0 },
    { t: 'box', at: [0,4.3,0.2], size: [13.6,0.5,8.4], color: '3a2a22', deg: 0 },
    { t: 'box', at: [0,5.55,0.2], size: [14.2,0.55,8.6], color: '5a3a2c', deg: 0 },
    { t: 'box', at: [0,6.1,0.2], size: [13,0.5,7.2], color: 'd9d4c6', deg: 0 },
    { t: 'box', at: [0,6.6,0.2], size: [15.4,0.6,9.4], color: '3a2a22', deg: 0 },
    { t: 'box', at: [0,8.1,-4.4], size: [15.4,0.16,0.14], color: '5a3a2c', deg: 0 },
    { t: 'box', at: [0,8.1,4.8], size: [15.4,0.16,0.14], color: '5a3a2c', deg: 0 },
    { t: 'box', at: [-7.65,8.1,0.2], size: [0.14,0.16,9.34], color: '5a3a2c', deg: 0 },
    { t: 'box', at: [7.65,8.1,0.2], size: [0.14,0.16,9.34], color: '5a3a2c', deg: 0 },
    { t: 'box', at: [-7.65,7.2,-4.4], size: [0.14,0.9,0.14], color: '5a3a2c', deg: 0, near: 1 },
    { t: 'box', at: [-7.65,7.2,4.8], size: [0.14,0.9,0.14], color: '5a3a2c', deg: 0, near: 1 },
    { t: 'box', at: [-6.375,7.2,-4.4], size: [0.14,0.9,0.14], color: '5a3a2c', deg: 0, near: 1 },
    { t: 'box', at: [-6.375,7.2,4.8], size: [0.14,0.9,0.14], color: '5a3a2c', deg: 0, near: 1 },
    { t: 'box', at: [-5.1000000000000005,7.2,-4.4], size: [0.14,0.9,0.14], color: '5a3a2c', deg: 0, near: 1 },
    { t: 'box', at: [-5.1000000000000005,7.2,4.8], size: [0.14,0.9,0.14], color: '5a3a2c', deg: 0, near: 1 },
    { t: 'box', at: [-3.8250000000000006,7.2,-4.4], size: [0.14,0.9,0.14], color: '5a3a2c', deg: 0, near: 1 },
    { t: 'box', at: [-3.8250000000000006,7.2,4.8], size: [0.14,0.9,0.14], color: '5a3a2c', deg: 0, near: 1 },
    { t: 'box', at: [-2.5500000000000007,7.2,-4.4], size: [0.14,0.9,0.14], color: '5a3a2c', deg: 0, near: 1 },
    { t: 'box', at: [-2.5500000000000007,7.2,4.8], size: [0.14,0.9,0.14], color: '5a3a2c', deg: 0, near: 1 },
    { t: 'box', at: [-1.2750000000000004,7.2,-4.4], size: [0.14,0.9,0.14], color: '5a3a2c', deg: 0, near: 1 },
    { t: 'box', at: [-1.2750000000000004,7.2,4.8], size: [0.14,0.9,0.14], color: '5a3a2c', deg: 0, near: 1 },
    { t: 'box', at: [-8.881784197001252e-16,7.2,-4.4], size: [0.14,0.9,0.14], color: '5a3a2c', deg: 0, near: 1 },
    { t: 'box', at: [-8.881784197001252e-16,7.2,4.8], size: [0.14,0.9,0.14], color: '5a3a2c', deg: 0, near: 1 },
    { t: 'box', at: [1.2749999999999986,7.2,-4.4], size: [0.14,0.9,0.14], color: '5a3a2c', deg: 0, near: 1 },
    { t: 'box', at: [1.2749999999999986,7.2,4.8], size: [0.14,0.9,0.14], color: '5a3a2c', deg: 0, near: 1 },
    { t: 'box', at: [2.549999999999999,7.2,-4.4], size: [0.14,0.9,0.14], color: '5a3a2c', deg: 0, near: 1 },
    { t: 'box', at: [2.549999999999999,7.2,4.8], size: [0.14,0.9,0.14], color: '5a3a2c', deg: 0, near: 1 },
    { t: 'box', at: [3.8249999999999993,7.2,-4.4], size: [0.14,0.9,0.14], color: '5a3a2c', deg: 0, near: 1 },
    { t: 'box', at: [3.8249999999999993,7.2,4.8], size: [0.14,0.9,0.14], color: '5a3a2c', deg: 0, near: 1 },
    { t: 'box', at: [5.1,7.2,-4.4], size: [0.14,0.9,0.14], color: '5a3a2c', deg: 0, near: 1 },
    { t: 'box', at: [5.1,7.2,4.8], size: [0.14,0.9,0.14], color: '5a3a2c', deg: 0, near: 1 },
    { t: 'box', at: [6.374999999999998,7.2,-4.4], size: [0.14,0.9,0.14], color: '5a3a2c', deg: 0, near: 1 },
    { t: 'box', at: [6.374999999999998,7.2,4.8], size: [0.14,0.9,0.14], color: '5a3a2c', deg: 0, near: 1 },
    { t: 'box', at: [7.649999999999999,7.2,-4.4], size: [0.14,0.9,0.14], color: '5a3a2c', deg: 0, near: 1 },
    { t: 'box', at: [7.649999999999999,7.2,4.8], size: [0.14,0.9,0.14], color: '5a3a2c', deg: 0, near: 1 },
    { t: 'box', at: [-6.25,9.9,3.9], size: [0.55,0.7,1.4], color: '3a2a22', deg: 0, near: 1 },
    { t: 'box', at: [-6.25,10.1,4.65], size: [0.34,0.3,0.14], color: 'd9d4c6', deg: 0, near: 1 },
    { t: 'box', at: [-6.25,5,4.6], size: [0.4,0.5,0.6], color: '3a2a22', deg: 0, near: 2 },
    { t: 'box', at: [-5,9.9,3.9], size: [0.55,0.7,1.4], color: '3a2a22', deg: 0, near: 1 },
    { t: 'box', at: [-5,10.1,4.65], size: [0.34,0.3,0.14], color: 'd9d4c6', deg: 0, near: 1 },
    { t: 'box', at: [-5,5,4.6], size: [0.4,0.5,0.6], color: '3a2a22', deg: 0, near: 2 },
    { t: 'box', at: [-3.75,9.9,3.9], size: [0.55,0.7,1.4], color: '3a2a22', deg: 0, near: 1 },
    { t: 'box', at: [-3.75,10.1,4.65], size: [0.34,0.3,0.14], color: 'd9d4c6', deg: 0, near: 1 },
    { t: 'box', at: [-3.75,5,4.6], size: [0.4,0.5,0.6], color: '3a2a22', deg: 0, near: 2 },
    { t: 'box', at: [-2.5,9.9,3.9], size: [0.55,0.7,1.4], color: '3a2a22', deg: 0, near: 1 },
    { t: 'box', at: [-2.5,10.1,4.65], size: [0.34,0.3,0.14], color: 'd9d4c6', deg: 0, near: 1 },
    { t: 'box', at: [-2.5,5,4.6], size: [0.4,0.5,0.6], color: '3a2a22', deg: 0, near: 2 },
    { t: 'box', at: [-1.25,9.9,3.9], size: [0.55,0.7,1.4], color: '3a2a22', deg: 0, near: 1 },
    { t: 'box', at: [-1.25,10.1,4.65], size: [0.34,0.3,0.14], color: 'd9d4c6', deg: 0, near: 1 },
    { t: 'box', at: [-1.25,5,4.6], size: [0.4,0.5,0.6], color: '3a2a22', deg: 0, near: 2 },
    { t: 'box', at: [0,9.9,3.9], size: [0.55,0.7,1.4], color: '3a2a22', deg: 0, near: 1 },
    { t: 'box', at: [0,10.1,4.65], size: [0.34,0.3,0.14], color: 'd9d4c6', deg: 0, near: 1 },
    { t: 'box', at: [0,5,4.6], size: [0.4,0.5,0.6], color: '3a2a22', deg: 0, near: 2 },
    { t: 'box', at: [1.25,9.9,3.9], size: [0.55,0.7,1.4], color: '3a2a22', deg: 0, near: 1 },
    { t: 'box', at: [1.25,10.1,4.65], size: [0.34,0.3,0.14], color: 'd9d4c6', deg: 0, near: 1 },
    { t: 'box', at: [1.25,5,4.6], size: [0.4,0.5,0.6], color: '3a2a22', deg: 0, near: 2 },
    { t: 'box', at: [2.5,9.9,3.9], size: [0.55,0.7,1.4], color: '3a2a22', deg: 0, near: 1 },
    { t: 'box', at: [2.5,10.1,4.65], size: [0.34,0.3,0.14], color: 'd9d4c6', deg: 0, near: 1 },
    { t: 'box', at: [2.5,5,4.6], size: [0.4,0.5,0.6], color: '3a2a22', deg: 0, near: 2 },
    { t: 'box', at: [3.75,9.9,3.9], size: [0.55,0.7,1.4], color: '3a2a22', deg: 0, near: 1 },
    { t: 'box', at: [3.75,10.1,4.65], size: [0.34,0.3,0.14], color: 'd9d4c6', deg: 0, near: 1 },
    { t: 'box', at: [3.75,5,4.6], size: [0.4,0.5,0.6], color: '3a2a22', deg: 0, near: 2 },
    { t: 'box', at: [5,9.9,3.9], size: [0.55,0.7,1.4], color: '3a2a22', deg: 0, near: 1 },
    { t: 'box', at: [5,10.1,4.65], size: [0.34,0.3,0.14], color: 'd9d4c6', deg: 0, near: 1 },
    { t: 'box', at: [5,5,4.6], size: [0.4,0.5,0.6], color: '3a2a22', deg: 0, near: 2 },
    { t: 'box', at: [6.25,9.9,3.9], size: [0.55,0.7,1.4], color: '3a2a22', deg: 0, near: 1 },
    { t: 'box', at: [6.25,10.1,4.65], size: [0.34,0.3,0.14], color: 'd9d4c6', deg: 0, near: 1 },
    { t: 'box', at: [6.25,5,4.6], size: [0.4,0.5,0.6], color: '3a2a22', deg: 0, near: 2 },
    { t: 'box', at: [0,9.1,3.62], size: [1.1,1.5,0.16], color: 'b9974e', deg: 0 },
    { t: 'box', at: [-4.4,15,0.2], size: [0.5,0.7,0.9], color: 'b9974e', deg: 0 },
    { t: 'box', at: [4.4,15,0.2], size: [0.5,0.7,0.9], color: 'b9974e', deg: 0 }
  ],
  eastern: 'jp',
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
