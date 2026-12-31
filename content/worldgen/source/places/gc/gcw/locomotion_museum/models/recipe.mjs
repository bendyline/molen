// Locomotion Museum: Locomotion, the National Railway Museum at Shildon: a very long steel display shed under a low curved metal roof, with glazed ends where the tracks come in and locomotives standing outside.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'locomotion_museum',
  title: 'Locomotion Museum',
  anchor: [-1.62998418,54.62405037],
  heading: 25.408,
  description: 'Locomotion, the National Railway Museum at Shildon: a very long steel display shed under a low curved metal roof, with glazed ends where the tracks come in and locomotives standing outside.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: '5c6670', roof: 'a4a8aa', base: '6e6e6a', trim: 'c4c8ca', glass: '3a5466', door: '33404a' },
  mat: { wall: 'metal_painted', roof: 'metal_standing_seam' },
  masses: [
    {
      of: { rect: [0.29999999999999716,0,160.6,45,0] },
      h: 6.2,
      floors: 1,
      face: { style: 'modern', bay: 4.6, w: 3.6, h: 1.5, sillAt: 0.42, frame: '3c444c', lights: [3,1], edge: 2 },
      faces: {
        "1": { style: 'curtain', bay: 2.4 },
        "2": { style: 'modern', bay: 9, w: 2, h: 1.5, sillAt: 0.42, frame: '3c444c', lights: [3,1], edge: 2 },
        "3": { style: 'curtain', bay: 2.4 }
      },
      base: { h: 0.5, out: 0.05 },
      cornice: 'band',
      corniceColor: 'c4c8ca',
      roof: { type: 'barrel', rise: 4.6, dir: 0, over: 0.5, color: 'a4a8aa' }
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 0, u: 0.2, w: 4, h: 3, lights: [4,1], color: '2e3a44', surround: 'none' },
    { t: 'canopy', mass: 0, edge: 0, u: 0.2, w: 9, depth: 3, y: 3.5 },
    { t: 'sign', mass: 0, edge: 0, u: 0.2, y: 4.3, h: 1.1, text: 'LOCOMOTION', color: 'f0f0ec', board: '2a3038' },
    { t: 'box', at: [-90,0.75,-2], size: [9,0.35,2.5], color: '2c2c2c' },
    { t: 'box', at: [-88.6,1.1,-2], size: [5.6,1.9,1.9], color: '2c5a3a' },
    { t: 'box', at: [-92.9,1.1,-2], size: [2.8,2.9,2.5], color: '2c5a3a' },
    { t: 'box', at: [-92.9,4,-2], size: [3,0.2,2.7], color: '2a2c2e' },
    { t: 'box', at: [-85.4,0.7,-2], size: [0.2,0.9,2.6], color: 'b02a22' },
    {
      t: 'rods',
      lines: [
        [[-93,0.55,-3.17],[-93,0.55,-2.9299999999999997],0.55],
        [[-93,0.55,-1.0699999999999998],[-93,0.55,-0.83],0.55],
        [[-91,0.55,-3.17],[-91,0.55,-2.9299999999999997],0.55],
        [[-91,0.55,-1.0699999999999998],[-91,0.55,-0.83],0.55],
        [[-89,0.55,-3.17],[-89,0.55,-2.9299999999999997],0.55],
        [[-89,0.55,-1.0699999999999998],[-89,0.55,-0.83],0.55],
        [[-87,0.55,-3.17],[-87,0.55,-2.9299999999999997],0.55],
        [[-87,0.55,-1.0699999999999998],[-87,0.55,-0.83],0.55]
      ],
      color: '26221e'
    },
    { t: 'rods', lines: [[[-87,2.9,-2],[-87,4,-2],0.28]], color: '222222' },
    { t: 'box', at: [-92,0.75,10], size: [9,0.35,2.5], color: '2c2c2c' },
    { t: 'box', at: [-90.6,1.1,10], size: [5.6,1.9,1.9], color: 'd8b020' },
    { t: 'box', at: [-94.9,1.1,10], size: [2.8,2.9,2.5], color: '2a2a2a' },
    { t: 'box', at: [-94.9,4,10], size: [3,0.2,2.7], color: '2a2c2e' },
    { t: 'box', at: [-87.4,0.7,10], size: [0.2,0.9,2.6], color: 'b02a22' },
    {
      t: 'rods',
      lines: [
        [[-95,0.55,8.83],[-95,0.55,9.069999999999999],0.55],
        [[-95,0.55,10.930000000000001],[-95,0.55,11.17],0.55],
        [[-93,0.55,8.83],[-93,0.55,9.069999999999999],0.55],
        [[-93,0.55,10.930000000000001],[-93,0.55,11.17],0.55],
        [[-91,0.55,8.83],[-91,0.55,9.069999999999999],0.55],
        [[-91,0.55,10.930000000000001],[-91,0.55,11.17],0.55],
        [[-89,0.55,8.83],[-89,0.55,9.069999999999999],0.55],
        [[-89,0.55,10.930000000000001],[-89,0.55,11.17],0.55]
      ],
      color: '26221e'
    },
    { t: 'rods', lines: [[[-89,2.9,10],[-89,4,10],0.28]], color: '222222' }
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
