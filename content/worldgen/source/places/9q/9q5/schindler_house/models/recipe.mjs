// Schindler House: The Schindler House of 1922 in West Hollywood: a low flat house of tilted concrete wall slabs with narrow slits between them, redwood frames with sliding glass toward the gardens, a band of clerestory windows, and open timber sleeping baskets on the roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'schindler_house',
  title: 'Schindler House',
  anchor: [-118.3722,34.08642576],
  heading: -90,
  description: 'The Schindler House of 1922 in West Hollywood: a low flat house of tilted concrete wall slabs with narrow slits between them, redwood frames with sliding glass toward the gardens, a band of clerestory windows, and open timber sleeping baskets on the roof.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    { ring: [[-2.36,-7.46],[-2.36,0.45],[-9.28,0.7],[-9.28,7.13],[3.82,6.88],[3.58,-1.52],[9.26,-1.52],[9.26,-7.46]] }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 1,
  tone: { wall: 'b4aa98', trim: '523a2c', roof: '8c877e', base: '8a8272', glass: '4e5a58', door: '523a2c' },
  mat: { wall: 'concrete_plain', roof: 'membrane', trim: 'wood_painted_lap' },
  masses: [
    {
      of: 'plan',
      h: 2.55,
      floors: 1,
      face: { style: 'slits', bay: 1.25, w: 0.09, h: 0.9, sillAt: 0.03, frame: '3a3430' },
      faces: {
        "0": { style: 'curtain', bay: 1.2, h: 0.9, sillAt: 0.03, frame: '523a2c', trim: '523a2c', glass: '4e5a58' },
        "1": { style: 'curtain', bay: 1.2, h: 0.9, sillAt: 0.03, frame: '523a2c', trim: '523a2c', glass: '4e5a58' },
        "4": { style: 'curtain', bay: 1.2, h: 0.9, sillAt: 0.03, frame: '523a2c', trim: '523a2c', glass: '4e5a58' },
        "5": { style: 'curtain', bay: 1.2, h: 0.9, sillAt: 0.03, frame: '523a2c', trim: '523a2c', glass: '4e5a58' }
      },
      cornice: 'none',
      base: { h: 0.15, color: '8a8272' },
      roof: { type: 'flat', parapet: 0 }
    },
    {
      of: 'plan',
      grow: -0.04,
      y: 2.55,
      h: 0.65,
      floors: 1,
      color: '523a2c',
      face: { style: 'ribbon', h: 0.72, sillAt: 0.1, frame: '523a2c', glass: '6a7470' },
      cornice: 'none',
      base: false,
      roof: { type: 'flat', parapet: 0 }
    }
  ],
  parts: [
    { t: 'box', at: [3.3000000000000003,3.2,-4.55], size: [13.2,0.26,7.1], color: '523a2c' },
    { t: 'box', at: [3.3000000000000003,3.46,-4.55], size: [13,0.08,6.8999999999999995], color: '8c877e' },
    { t: 'box', at: [0.7999999999999998,3.21,3], size: [7,0.24,9], color: '523a2c' },
    { t: 'box', at: [0.7999999999999998,3.45,3.25], size: [6.8,0.08,8.3], color: '8c877e' },
    { t: 'box', at: [-6.300000000000001,2.8,3.75], size: [7.2,0.26,7.9], color: '523a2c' },
    { t: 'box', at: [-6.300000000000001,3.06,3.75], size: [7,0.08,7.7], color: '8c877e' },
    { t: 'box', at: [-2.5,2.45,0.19999999999999996], size: [1.7999999999999998,0.18,2.4], color: '523a2c' },
    { t: 'box', at: [3.9,2.45,2.2], size: [1.7999999999999998,0.18,9.2], color: '523a2c' },
    {
      t: 'rods',
      color: '523a2c',
      lines: [
        [[-0.30000000000000004,3.54,-5.800000000000001],[-0.30000000000000004,5.640000000000001,-5.800000000000001],0.07],
        [[-0.30000000000000004,3.54,-3.0000000000000004],[-0.30000000000000004,5.640000000000001,-3.0000000000000004],0.07],
        [[-0.30000000000000004,5.640000000000001,-6.1000000000000005],[-0.30000000000000004,5.640000000000001,-2.7],0.07]
      ]
    },
    {
      t: 'rods',
      color: '523a2c',
      lines: [
        [[0.7,3.54,-5.800000000000001],[0.7,5.640000000000001,-5.800000000000001],0.07],
        [[0.7,3.54,-3.0000000000000004],[0.7,5.640000000000001,-3.0000000000000004],0.07],
        [[0.7,5.640000000000001,-6.1000000000000005],[0.7,5.640000000000001,-2.7],0.07]
      ]
    },
    {
      t: 'rods',
      color: '523a2c',
      lines: [
        [[1.7,3.54,-5.800000000000001],[1.7,5.640000000000001,-5.800000000000001],0.07],
        [[1.7,3.54,-3.0000000000000004],[1.7,5.640000000000001,-3.0000000000000004],0.07],
        [[1.7,5.640000000000001,-6.1000000000000005],[1.7,5.640000000000001,-2.7],0.07]
      ]
    },
    {
      t: 'rods',
      color: '523a2c',
      lines: [
        [[2.7,3.54,-5.800000000000001],[2.7,5.640000000000001,-5.800000000000001],0.07],
        [[2.7,3.54,-3.0000000000000004],[2.7,5.640000000000001,-3.0000000000000004],0.07],
        [[2.7,5.640000000000001,-6.1000000000000005],[2.7,5.640000000000001,-2.7],0.07]
      ]
    },
    {
      t: 'rods',
      color: '523a2c',
      lines: [
        [[-0.30000000000000004,5.640000000000001,-5.800000000000001],[2.7,5.640000000000001,-5.800000000000001],0.07],
        [[-0.30000000000000004,5.640000000000001,-3.0000000000000004],[2.7,5.640000000000001,-3.0000000000000004],0.07]
      ]
    },
    { t: 'box', at: [1.2,5.720000000000001,-4.4], size: [2.4,0.08,2.4], color: 'e4dfd0' },
    { t: 'box', at: [1.2,3.54,-5.800000000000001], size: [3.1,0.9,0.08], color: 'e4dfd0' },
    { t: 'prism', of: { rect: [-6,7.05,2.8000000000000007,1.0999999999999996,0] }, h: 4.4, inset: 0.18, slot: 'wall' },
    { t: 'prism', of: { rect: [8.675,-4.5,1.549999999999999,2.1999999999999997,0] }, h: 4.6, inset: 0.15, slot: 'wall' }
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
