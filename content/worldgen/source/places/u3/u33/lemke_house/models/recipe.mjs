// Lemke House: Lemke House by Mies van der Rohe (1933) in Berlin: a one-storey L-shaped house of red-orange brick with a flat roof and floor-high glass walls opening to the garden terrace.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'lemke_house',
  title: 'Lemke House',
  anchor: [13.4907791,52.549296],
  heading: -0.318539,
  description: 'Lemke House by Mies van der Rohe (1933) in Berlin: a one-storey L-shaped house of red-orange brick with a flat roof and floor-high glass walls opening to the garden terrace.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-0.14,-2.15],[-0.11,5.48],[-0.91,5.36],[-0.86,10.13],[7,10.21],[7.09,-2.24],[4.05,-2.2],[4.08,-9.66],[-8.55,-9.7],[-8.52,-2.07]]
    }
  ],
  parts: []
};

const design = {
  tone: { wall: 'b47a5a', trim: '6c706e', base: '8a6450', roof: '8c8c86', glass: '8fa4a8' },
  mat: { wall: 'brick' },
  front: 0,
  masses: [
    {
      of: 'plan',
      h: 3.25,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.18, coping: true }
    }
  ],
  parts: [
    { t: 'box', at: [-0.13,0.12,1.65], size: [7.1,2.55,0.04], slot: 'glass', deg: 90, bars: false },
    { t: 'box', at: [-3.875,0.12,-2.07], size: [7.05,2.55,0.04], slot: 'glass', deg: 0, bars: false },
    {
      t: 'boxes',
      color: 'd5d6cf',
      at: [[-0.18,0.08,-1.9,0.09,2.65,0.06,90],[-0.18,0.08,-1.012,0.05,2.65,0.06,90],[-0.18,0.08,-0.125,0.05,2.65,0.06,90],[-0.18,0.08,0.762,0.05,2.65,0.06,90],[-0.18,0.08,1.65,0.09,2.65,0.06,90],[-0.18,0.08,2.538,0.05,2.65,0.06,90],[-0.18,0.08,3.425,0.05,2.65,0.06,90],[-0.18,0.08,4.313,0.05,2.65,0.06,90],[-0.18,0.08,5.2,0.09,2.65,0.06,90],[-0.18,0.08,1.65,7.1,0.05,0.07,90],[-0.18,0.9,1.65,7.1,0.05,0.07,90],[-0.18,1.75,1.65,7.1,0.05,0.07,90],[-0.18,2.67,1.65,7.1,0.05,0.07,90],[-7.4,0.08,-2.02,0.09,2.65,0.06,0],[-6.393,0.08,-2.02,0.05,2.65,0.06,0],[-5.386,0.08,-2.02,0.05,2.65,0.06,0],[-4.379,0.08,-2.02,0.05,2.65,0.06,0],[-3.371,0.08,-2.02,0.09,2.65,0.06,0],[-2.364,0.08,-2.02,0.05,2.65,0.06,0],[-1.357,0.08,-2.02,0.05,2.65,0.06,0],[-0.35,0.08,-2.02,0.05,2.65,0.06,0],[-3.875,0.08,-2.02,7.05,0.05,0.07,0],[-3.875,0.9,-2.02,7.05,0.05,0.07,0],[-3.875,1.75,-2.02,7.05,0.05,0.07,0],[-3.875,2.67,-2.02,7.05,0.05,0.07,0]]
    },
    { t: 'box', at: [-0.17,0.15,4.6], size: [0.03,2.45,0.9], color: 'e6e4da', deg: 0, near: 1 },
    { t: 'door', at: [4.12,-6], deg: -90, w: 1.1, h: 2.3, color: '4a3b30', near: 1 },
    { t: 'window', at: [-5.8,-9.74], deg: 180, y: 1.1, w: 2.4, h: 1.2, lights: [3,1], head: 'flat', near: 1 },
    { t: 'window', at: [-1,-9.74], deg: 180, y: 1.1, w: 1.4, h: 1.2, lights: [3,1], head: 'flat', near: 1 },
    { t: 'window', at: [7.14,2], deg: -90, y: 1.1, w: 1.6, h: 1.2, lights: [3,1], head: 'flat', near: 1 },
    { t: 'window', at: [7.14,7], deg: -90, y: 1.1, w: 1.6, h: 1.2, lights: [3,1], head: 'flat', near: 1 },
    { t: 'box', at: [-4.3,0,1.6], size: [8,0.08,6.8], color: 'a39a8c', deg: 0 }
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
