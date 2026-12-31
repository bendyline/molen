// Holter Dam: Holter: a straight, brown-stained concrete wall under a long walk on closely spaced pale piers, water pouring from the eastern bays and a tall pale powerhouse with rows of big windows at the west end. Bay count and powerhouse height are estimated.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'holter_dam',
  title: 'Holter Dam',
  anchor: [-112.00506949,46.99121751],
  heading: 131,
  description: 'Holter: a straight, brown-stained concrete wall under a long walk on closely spaced pale piers, water pouring from the eastern bays and a tall pale powerhouse with rows of big windows at the west end. Bay count and powerhouse height are estimated.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -191.8,
    z: -17,
    step: 7,
    nx: 59,
    h: [11.9,11.4,11.4,11.3,11.4,11.6,10.7,10.6,10.9,10.9,11.3,11.2,11.3,11.4,11.6,11.4,11.4,11.7,11.4,11.7,10.8,10,10.3,9.9,10.5,11.2,10.6,11.1,11.1,11.1,11.3,11.3,11.3,11.4,11.1,9.7,9.7,9.4,8.7,10,9.9,10.4,11.4,11.1,11.5,11.6,11.2,11.3,11.2,11.3,11.2,11,10.8,10.8,11,10.8,11,11.7,12.5,11.7,11,10.7,10.7,10.8,9.5,8.5,8.4,7.9,8.1,8.9,8.5,8.8,9.7,9.1,9.7,9.5,9.4,10.4,8.9,8,7.6,6.7,6.8,7.4,7.8,7.8,8.2,8.2,8.4,8.9,8,8.5,7.8,6,5.8,4.3,3.6,3.9,4.5,6.2,7,8.6,9.6,10,10.2,9.9,10,9.9,10,10.1,9.6,9.6,9.7,9.8,10,10.7,11.5,12.5,11.2,10.1,9.5,9.4,8.1,6.8,5.3,-12,-15.3,-18.2,-20.7,-22.3,-23.4,-23.9,-24.1,-24.1,-24,-24,-24,-24.1,-24.1,-24,-24,-24,-24.1,-24.1,-24.1,-24.1,-24,-23.9,-23.8,-23.7,-23.7,-23.6,-23.7,-23.3,-22.5,-21.6,-19.5,-17.2,-14.5,-11.8,-9.5,-7.7,-6.5,-6.3,-6.3,-6.3,-5.6,-3.9,-0.5,3.3,6.7,8.2,8.4,9.3,10.2,11.2,12.8,10.1,9,7.3,3.3,-0.7,-4.5,-8.1,-12,-15.3,-18.1,-20.7,-22.3,-23.4,-23.9,-24.1,-24.1,-24,-24,-24,-24.1,-24.1,-24,-24,-24,-24.1,-24.1,-24.1,-24.1,-24,-23.9,-23.8,-23.7,-23.7,-23.6,-23.7,-23.3,-22.6,-21.6,-19.6,-17.2,-14.6,-11.9,-9.5,-7.7,-6.5,-6.3,-6.3,-6.3,-5.6,-4,-0.5,3.2,6.1,6.6,7.7,8.6,9.8,11.3,12.9,9.8,7.6,6.1,3.3,-0.6,-4.5,-8.1,-11.9,-15.2,-18.1,-20.7,-22.3,-23.4,-23.9,-24.1,-24.1,-24,-24,-24,-24.1,-24.1,-24,-24,-24,-24.1,-24.1,-24.1,-24.1,-24,-23.9,-23.8,-23.7,-23.7,-23.6,-23.7,-23.3,-22.6,-21.6,-19.6,-17.2,-14.6,-11.9,-9.5,-7.7,-6.5,-6.3,-6.3,-6.3,-5.6,-4,-0.5,3.2,4.6,6,7,8.3,9.9,11.4,13.2,9.6,6.9,4.5,2.1,-0.6,-4.5,-8.1,-11.9,-15.2,-18.1,-20.7,-22.3,-23.4,-23.9,-24.1,-24.1,-24,-24,-24,-24.1,-24.1,-24,-24,-24,-24.1,-24.1,-24.1,-24.1,-24,-23.9,-23.8,-23.7,-23.7,-23.6,-23.7,-23.4,-22.6,-21.6,-19.6,-17.3,-14.6,-11.9,-9.5,-7.7,-6.6,-6.3,-6.3,-6.3,-5.6,-4.1,-0.6,2.3,3.9,5.4,7,8.6,10.2,12,13.9,9.5,6.7,3,-0.2,-2.8,-5.1,-8,-11.8,-15.2,-18,-20.7,-22.2,-23.4,-23.9,-24.1,-24.1,-24,-24,-24,-24.1,-24.1,-24,-24,-24,-24.1,-24.1,-24.1,-24.1,-24,-23.9,-23.8,-23.7,-23.7,-23.6,-23.7,-23.4,-22.6,-21.6,-19.6,-17.3,-14.6,-12,-9.6,-7.7,-6.6,-6.3,-6.3,-6.3,-5.6,-4.1,-0.6,1.5,3.4,5.4,7.3,9,11,12.9,14.7]
  }
};

const design = {
  masses: [
    {
      h: 33,
      floors: [3,2,2,2],
      color: 'aaa69a',
      face: { style: 'modern', bay: 6, w: 3.6, h: 0.62, lights: [3,3] },
      base: false,
      roof: { type: 'flat', parapet: 1.2, color: '6d6c66' },
      cornice: 'band',
      corniceColor: 'bcb8ac',
      of: { ring: [[40.4,0.7],[40.7,16.3],[104.5,16.5],[104.9,0.2]] }
    }
  ],
  parts: [
    {
      t: 'dam',
      type: 'gravity',
      path: [[-187.7,-2.5],[203.2,-7.1]],
      down: [22.9,178.8],
      y: 14,
      h: 40,
      walk: 9,
      batter: 0.55,
      color: '716555',
      road: 'a19d92',
      block: 9,
      parapet: { h: 1.2, t: 0.25, color: '55585a' },
      spill: [
        {
          at: 58,
          w: 66,
          bays: 6,
          gate: 5,
          pier: 2,
          color: '7a6e5e',
          pierColor: 'a7a498',
          gates: false,
          chute: false,
          flow: 'b4c0be',
          rise: 0.3
        },
        {
          at: 238,
          w: 294,
          bays: 18,
          gate: 4.2,
          pier: 2.2,
          color: '716555',
          pierColor: 'a7a498',
          gateColor: '3c4244',
          chute: false,
          rise: 0.3
        }
      ]
    }
  ],
  bury: 2.5
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
