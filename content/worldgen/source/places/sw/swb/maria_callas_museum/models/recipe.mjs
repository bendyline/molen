// Maria Callas Museum: The Maria Callas Museum in Athens: a bright yellow neoclassical corner house with white trim, deep white balconies and a tall black banner with CALLAS and the singer in white.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'maria_callas_museum',
  title: 'Maria Callas Museum',
  anchor: [23.73081709,37.97552246],
  heading: 0,
  description: 'The Maria Callas Museum in Athens: a bright yellow neoclassical corner house with white trim, deep white balconies and a tall black banner with CALLAS and the singer in white.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-8.91,4.59],[6.15,6.94],[8.27,-6.24],[-8.21,-6.47]]}], parts: [] };

const design = {
  front: 0,
  tone: { wall: 'edc74e', trim: 'f6f3ea', roof: '9a948a', base: 'c9a640', glass: '39444c', door: '4a3b2c' },
  mat: { wall: 'stucco', roof: 'membrane', trim: 'stucco' },
  masses: [
    {
      of: 'plan',
      h: 13.6,
      floors: [4.2,3.2,3.2,3],
      face: {
        style: 'classical',
        bay: 3,
        w: 1.3,
        h: 0.66,
        sillAt: 0.14,
        lights: [2,3],
        surround: 'flat',
        trim: 'f6f3ea',
        frame: 'f6f3ea',
        rows: { "0": { style: 'shop', bay: 3.6, w: 2.4, frame: 'f6f3ea' } }
      },
      base: { h: 0.5 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.4,
      roof: { type: 'flat', parapet: 0.8 }
    }
  ],
  parts: [
    { t: 'balcony', edge: 0, u: 0.3, w: 7.4, depth: 1.2, y: 7.4, color: 'f6f3ea' },
    { t: 'balcony', edge: 0, u: 0.3, w: 7.4, depth: 1.2, y: 10.6, color: 'f6f3ea' },
    { t: 'box', at: [3.95,4.6,6.9], size: [4,8.2,0.14], color: '141414', deg: 8.7 },
    { t: 'box', at: [3.93,5.4,7.02], size: [1.7,2,0.08], color: 'cfcac2', deg: 8.7 },
    { t: 'box', at: [3.93,7.4,7.02], size: [0.8,1,0.08], color: 'e2ddd4', deg: 8.7 },
    {
      t: 'rods',
      color: 'f4f2ec',
      lines: [
        [[2.5905,11.35,6.897],[2.22,11.35,6.84],0.06],
        [[2.22,11.35,6.84],[2.22,10.6,6.84],0.06],
        [[2.22,10.6,6.84],[2.5905,10.6,6.897],0.06],
        [[2.7757500000000004,10.6,6.9254999999999995],[2.9610000000000003,11.35,6.954],0.06],
        [[2.9610000000000003,11.35,6.954],[3.14625,10.6,6.9825],0.06],
        [[2.8591125,10.88125,6.938325],[3.0628875000000004,10.88125,6.969675],0.06],
        [[3.3315,11.35,7.011],[3.3315,10.6,7.011],0.06],
        [[3.3315,10.6,7.011],[3.66495,10.6,7.0623],0.06],
        [[3.88725,11.35,7.0965],[3.88725,10.6,7.0965],0.06],
        [[3.88725,10.6,7.0965],[4.2207,10.6,7.1478],0.06],
        [[4.443,10.6,7.1819999999999995],[4.6282499999999995,11.35,7.2105],0.06],
        [[4.6282499999999995,11.35,7.2105],[4.8135,10.6,7.239],0.06],
        [[4.5263625,10.88125,7.194825],[4.7301375,10.88125,7.226175],0.06],
        [[5.36925,11.35,7.3245],[4.99875,11.35,7.2675],0.06],
        [[4.99875,11.35,7.2675],[4.99875,10.975,7.2675],0.06],
        [[4.99875,10.975,7.2675],[5.36925,10.975,7.3245],0.06],
        [[5.36925,10.975,7.3245],[5.36925,10.6,7.3245],0.06],
        [[5.36925,10.6,7.3245],[4.99875,10.6,7.2675],0.06]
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
