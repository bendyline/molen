// Hotel De Anza: Hotel De Anza in San Jose, United States. Tall ivory hotel above dark orange plinth, slender vertical windows and raised center parapet.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'hotel_de_anza',
  title: 'Hotel De Anza',
  anchor: [-121.89506801,37.334407],
  heading: 58.57,
  description: 'Hotel De Anza in San Jose, United States. Tall ivory hotel above dark orange plinth, slender vertical windows and raised center parapet.',
  estimates: ["Outline and wall positions follow the mapped building and 6 of its mapped parts to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[3.89,19.01],[3.67,16.65],[19.22,16.69],[19.37,7.33],[22.67,7.4],[22.65,-4.86],[19.35,-4.93],[19.44,-14.62],[9.02,-14.87],[8.92,-18.82],[4.24,-18.89],[4.2,-14.74],[-22.17,-15.28],[-22.35,5.48],[-14.03,5.55],[-14.31,18.74]]
    }
  ],
  parts: [
    { ring: [[19.22,16.69],[19.37,7.33],[8.83,7.28],[8.87,3.13],[3.85,3.13],[3.67,16.65]] },
    { ring: [[14.69,-7.78],[14.67,-5],[19.35,-4.93],[19.44,-14.62],[4.2,-14.74],[3.95,-7.94]] },
    { ring: [[3.85,3.13],[8.87,3.13],[8.83,7.28],[19.37,7.33],[19.35,-4.93],[14.67,-5],[14.69,-7.78],[3.95,-7.94]] },
    { ring: [[-14.31,18.74],[3.89,19.01],[3.9,-6.03],[-6.53,-6.28],[-6.58,5.65],[-14.03,5.55]] },
    { ring: [[-9.3,-6.3],[-9.18,-15.14],[-22.17,-15.28],[-22.35,5.48],[-6.58,5.65],[-6.53,-6.28]] },
    { ring: [[3.9,-6.03],[4.2,-14.74],[-9.31,-14.93],[-9.3,-6.3]] }
  ]
};

const design = {
  front: 2,
  tone: { wall: 'e8d9c4', trim: 'f0e6d6', roof: '8b857a', base: 'a8523a', glass: '36444f', wall2: 'a8523a', door: '4a2f22' },
  mat: { wall: 'stucco', wall2: 'stucco', roof: 'membrane' },
  masses: [
    {
      of: 'part:0',
      h: 30.9,
      floors: [5.4,2.85,2.85,2.85,2.85,2.85,2.85,2.85,2.85,2.85],
      face: { bay: 2.7, w: 1.3, h: 0.58, lights: [2,2], surround: 'none', sill: false },
      pilasters: { bay: 2.7, w: 0.62, d: 0.34, y: 5.6, color: 'f0e6d6', caps: false, under: -0.7 },
      roof: { type: 'flat', parapet: 0.9 }
    },
    {
      of: 'part:1',
      h: 31.2,
      floors: [5.4,2.85,2.85,2.85,2.85,2.85,2.85,2.85,2.85,2.85],
      face: { bay: 2.7, w: 1.3, h: 0.58, lights: [2,2], surround: 'none', sill: false },
      pilasters: { bay: 2.7, w: 0.62, d: 0.34, y: 5.6, color: 'f0e6d6', caps: false, under: -0.7 },
      roof: { type: 'flat', parapet: 0.9 }
    },
    {
      of: 'part:2',
      h: 33.4,
      floors: [5.4,2.85,2.85,2.85,2.85,2.85,2.85,2.85,2.85,2.85,2.4],
      face: { bay: 2.7, w: 1.3, h: 0.58, lights: [2,2], surround: 'none', sill: false },
      pilasters: { bay: 2.7, w: 0.62, d: 0.42, y: 5.6, color: 'f0e6d6', caps: false, under: -1.4 },
      roof: { type: 'flat', parapet: 1.4 }
    },
    {
      of: 'part:3',
      h: 9,
      floors: 2,
      face: { style: 'arched', bay: 4.4, w: 2 },
      slot: 'wall2',
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: 'part:4',
      h: 8.3,
      floors: 2,
      face: { style: 'arched', bay: 4.4, w: 2 },
      slot: 'wall2',
      roof: { type: 'flat', parapet: 0.6 }
    },
    { of: 'part:5', h: 15.1, floors: 4, face: 'modern', roof: { type: 'flat', parapet: 0.6 } },
    {
      of: 'plan',
      grow: 0.12,
      h: 5.5,
      floors: 1,
      slot: 'wall2',
      face: { style: 'arched', bay: 3.6, w: 2.2, h: 0.66, lights: [2,3] },
      cornice: 'band',
      roof: { type: 'none' }
    }
  ],
  parts: [
    { t: 'canopy', mass: 6, edge: 4, w: 9, depth: 2.4, y: 3.6, color: 'd8cdb8' },
    {
      t: 'rods',
      color: '5a4038',
      lines: [
        [[11,34.6,-5],[11,38.65,-5],0.12],
        [[8.6,34.6,-5],[11,37.3,-5],0.08],
        [[11,34.6,-2.5],[11,39.525,-2.5],0.12],
        [[8.6,34.6,-2.5],[11,38.05,-2.5],0.08],
        [[11,34.6,0],[11,40.4,0],0.12],
        [[8.6,34.6,0],[11,38.8,0],0.08],
        [[11,34.6,2.5],[11,39.525,2.5],0.12],
        [[8.6,34.6,2.5],[11,38.05,2.5],0.08],
        [[11,34.6,5],[11,38.65,5],0.12],
        [[8.6,34.6,5],[11,37.3,5],0.08],
        [[11,36.6,-5],[11,36.6,5],0.08],
        [[11,38.4,-5],[11,38.4,5],0.08],
        [[11,34.6,-5],[11,38.4,-2.5],0.06],
        [[11,34.6,-2.5],[11,38.4,0],0.06],
        [[11,34.6,0],[11,38.4,2.5],0.06],
        [[11,34.6,2.5],[11,38.4,5],0.06]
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
