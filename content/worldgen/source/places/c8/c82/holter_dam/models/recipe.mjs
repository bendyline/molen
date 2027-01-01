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
    h: [12.5,8.9,5.4,5.3,5.3,5.5,5.3,5.4,5.4,5.3,5.2,5.2,5,4.9,5.1,4.9,4.8,4.8,4.6,4.5,4.4,4.5,4.4,4.4,4.2,4.1,4,3.8,3.8,3.9,3.7,3.6,3.6,3.4,3.2,3.4,2.9,2.6,2.7,2.5,2.4,2.4,2.3,2.3,2.3,2.7,3.5,3.6,3.6,4.1,3.8,3.8,3.8,4.3,5.2,6.2,10.9,13.1,14.4,12.5,10.2,3.3,2.6,2.8,2.9,2.7,2.6,2.6,2.5,2.4,2.7,2.4,2.3,2.2,2.1,1.9,1.9,1.9,1.7,1.8,1.6,1.4,1.4,1.2,1.1,1.1,1,0.9,0.8,0.7,0.5,0.5,0.4,0.3,0.3,-0.1,-0.6,-14,-14.1,-14.1,-12.4,-11.5,-6.5,-6.2,-5.8,-5.8,-5.8,-5.8,-5.8,-5.8,-5.8,-5.8,-5.8,-5.8,-5.8,-5.8,13.3,17.4,8.6,-5.8,-5.8,-5.8,-7.4,-9,-9,-9,-9,-9.1,-9.2,-9.4,-9.4,-9.5,-9.6,-9.7,-9.8,-10,-10.1,-10.2,-10.3,-10.4,-10.4,-10.7,-10.8,-10.8,-11.1,-11.1,-11.1,-11.3,-11.5,-11.5,-11.9,-11.9,-12,-12.2,-12.4,-12.8,-14,-14.1,-14.1,-12.4,-11.5,-7.3,-6.2,-5.8,-5.8,-5.8,-5.8,-5.8,-5.8,-5.8,-5.8,-5.8,-5.8,-5.8,-5.8,16.5,21.2,7.5,5.1,5.4,-2.5,-2.5,-2.6,-2.6,-2.5,-2.6,-2.6,-2.7,-3,-3,-3.2,-3.2,-3.2,-3.4,-3.6,-3.7,-3.9,-4.1,-3.9,-4.1,-4.4,-4.4,-4.6,-4.9,-5,-5,-5.2,-5.3,-5.4,-5.7,-5.8,-6,-6.1,-6.3,-6.7,-7.1,-7.4,-7.5,-8.6,-10.3,-4.8,-2.1,-0.3,1.2,1.6,2,1.9,2.1,2.4,2.9,3.7,8.7,10.4,14.6,19.3,22.5,6.3,4.2,3.1,1.5,-5,-5.2,-5.2,-5.3,-5.4,-5.4,-5.6,-5.6,-5.7,-5.8,-6,-6.1,-6.3,-6.6,-6.4,-6.6,-6.8,-6.9,-7.1,-7.4,-7.5,-7.5,-7.8,-7.7,-7.9,-8.2,-8.3,-8.5,-8.8,-8.9,-8.9,-9.2,-9.4,-9.8,-10.3,-10.6,-10.4,-3,-11.1,-4.3,-3.8,-3.4,-2.8,-3.1,-2.5,-1.9,-2.2,-1.5,-0.7,2.7,8.3,10.2,15.6,19.2,22.1,6,3.8,2.3,0.2,-2.4,-7.8,-8,-8,-8,-8.1,-8,-8.3,-8.4,-8.5,-8.9,-8.9,-9,-9.2,-9.3,-9.4,-9.8,-9.9,-10,-10.3,-10.2,-10.3,-10.7,-10.8,-11,-11.3,-11.5,-11.5,-11.7,-11.9,-12,-12.2,-12.7,-13,-13.1,-13.6,-13.6,-11.1,-10.7,-4.3,-4.2,-4.4,-4.5,-4.4,-4.3,-4.4,-4.3,-3,-1,3.8,7.8,11.1,15.8,18.6,21.2,7.4,4,2.5,-0.6,-3.2,-4.9,-10.6,-10.5,-10.5,-10.8,-10.9,-11,-11.2,-11.3,-11.3,-11.6,-11.7,-11.8,-12.2,-12.3,-12.5,-12.6,-12.7,-12.8,-13.2,-13.4,-13.5,-13.9,-13.9,-14,-14.3,-14.5,-14.7,-15,-15.2,-15.3,-15.7,-16,-16.2,-16.8,-15.1,-12.4,-12.2,-6.9,-4,-4.8,-4.7,-4.5,-4.5,-4.6,-4.4,-2.5,-0.4,4.8,7,11.6,15.5,17.9,20.5]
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
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
