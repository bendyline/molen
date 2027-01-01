// Kemper Museum of Contemporary Art: The Kemper Museum in Kansas City (Gunnar Birkerts): low pale concrete walls with narrow slit windows under sharp, folded wedges of silver metal roof that spread from the centre, with a deep eave over the entrance.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'kemper_museum_of_contemporary_art',
  title: 'Kemper Museum of Contemporary Art',
  anchor: [-94.58504157,39.04631486],
  heading: -88.363,
  description: 'The Kemper Museum in Kansas City (Gunnar Birkerts): low pale concrete walls with narrow slit windows under sharp, folded wedges of silver metal roof that spread from the centre, with a deep eave over the entrance.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[7.93,-23.57],[-0.03,-18.24],[-6.41,-22.46],[-10.36,-22.34],[-13.07,-27.84],[-31.36,-26.61],[-40.94,-29.13],[-12.68,1.84],[-10.15,1.31],[-10.32,3.41],[-14.71,12.12],[-11.33,16.65],[-2.35,14.54],[3,14.85],[3.52,16.93],[6.76,16.6],[29.02,24.55],[40.39,32.58],[34.08,6.54],[28.22,4.39],[28.61,1.59],[27.66,1.16],[40.18,-7.32],[40.43,-22.87],[35.32,-23.19],[35.29,-32.23],[0.72,-32.63]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 15,
  tone: { wall: 'c9c7c0', trim: 'b4b9bd', roof: 'aab1b7', base: 'a8a69f', glass: '2f3a44', door: '3a3f44' },
  mat: { wall: 'concrete_plain', roof: 'metal_standing_seam' },
  masses: [
    {
      of: 'plan',
      h: 5.6,
      floors: 1,
      face: { style: 'slits', bay: 4.4, w: 0.5, h: 0.62 },
      faces: {
        "6": { style: 'slits', bay: 1.3, w: 0.45, h: 0.66, edge: 9 },
        "9": { style: 'curtain' },
        "15": { style: 'slits', bay: 1.3, w: 0.45, h: 0.66, edge: 4 },
        "25": { style: 'slits', bay: 3, w: 0.6 }
      },
      base: false,
      cornice: 'none',
      roof: { type: 'flat', color: '979da3' }
    }
  ],
  parts: [
    {
      t: 'sheet',
      slot: 'roof',
      faces: [
        [[-41,5.7,-29.1],[-37,7.4,-27],[-1,14.5,-7],[-12.7,5.7,1.8]],
        [[-37,7.4,-27],[-13.1,5.7,-27.8],[0,5.7,-18.2],[-1,14.5,-7]],
        [[-41,5.7,-29.1],[-13.1,5.7,-27.8],[-37,7.4,-27]]
      ]
    },
    {
      t: 'sheet',
      slot: 'roof',
      color: 'b9c0c5',
      faces: [
        [[3,13,1],[38,8,29.5],[29,5.7,24.6],[6.8,5.7,16.6]],
        [[3,13,1],[34.1,5.7,6.5],[40.4,5.7,32.6],[38,8,29.5]],
        [[29,5.7,24.6],[38,8,29.5],[40.4,5.7,32.6]],
        [[3,13,1],[28.2,5.7,3.5],[34.1,5.7,6.5]],
        [[3,13,1],[6.8,5.7,16.6],[-1,5.7,3]]
      ]
    },
    {
      t: 'sheet',
      slot: 'roof',
      color: 'a2a9b0',
      faces: [
        [[1,5.7,-10],[40.4,5.7,-7.3],[34,11.4,-17],[6,11.4,-17]],
        [[34,11.4,-17],[40.4,5.7,-22.9],[35.3,5.7,-32.2],[0.7,5.7,-32.6],[6,11.4,-17]],
        [[40.4,5.7,-7.3],[40.4,5.7,-22.9],[34,11.4,-17]],
        [[6,11.4,-17],[0.7,5.7,-32.6],[1,5.7,-10]]
      ]
    },
    {
      t: 'sheet',
      slot: 'glass',
      color: '3b4a5a',
      faces: [[[9,8.05,-11.4],[31,8.05,-11.4],[30,10.6,-14.9],[10,10.6,-14.9]]]
    },
    {
      t: 'sheet',
      slot: 'roof',
      color: 'c3cacf',
      faces: [
        [[-10.4,5.7,-22.3],[-1,17,-7],[3,13,1]],
        [[-1,17,-7],[6,11.4,-17],[3,13,1]],
        [[-10.4,5.7,-22.3],[0,5.7,-18.2],[6,11.4,-17],[-1,17,-7]],
        [[-12.7,5.7,1.8],[-1,17,-7],[3,13,1],[-1,5.7,3]],
        [[-12.7,5.7,1.8],[-10.4,5.7,-22.3],[-1,17,-7]]
      ]
    },
    {
      t: 'sheet',
      slot: 'roof',
      color: 'b0b6bc',
      faces: [[[-12.7,5.7,1.8],[-1,5.7,3],[-2.4,5.2,19],[-17,5.2,13]],[[-1,5.7,3],[6.8,5.7,16.6],[-2.4,5.2,19]]]
    },
    { t: 'rods', color: 'e8e8e4', lines: [[[-14.5,0,13],[-14.5,5.2,13],0.14],[[-4,0,17],[-4,5.2,17],0.14]] }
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
