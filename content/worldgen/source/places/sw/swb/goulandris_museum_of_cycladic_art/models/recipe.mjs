// Museum of Cycladic Art: Modern Athens museum block: a gridded dark glass front framed in pale marble, with a projecting marble entrance and steps.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'goulandris_museum_of_cycladic_art',
  title: 'Museum of Cycladic Art',
  anchor: [23.74231337,37.97570792],
  heading: 9.866,
  description: 'Modern Athens museum block: a gridded dark glass front framed in pale marble, with a projecting marble entrance and steps.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-5.56,10.57],[-5.55,13.44],[6.37,13.28],[6.39,10.64],[12.82,10.48],[12.69,-8.12],[0.81,-7.73],[0.87,-10.14],[-1.73,-9.92],[-1.75,-12.79],[-13.67,-12.63],[-13.46,10.51]]
    }
  ],
  parts: []
};

const design = {
  front: 10,
  ground: false,
  tone: { wall: 'd9d4c8', trim: 'e4e0d6', roof: '9a968e', base: 'b8b2a6', glass: '3a5058', door: '2a2e30' },
  mat: { wall: 'stone_marble', roof: 'membrane', trim: 'stone_marble', base: 'stone_marble' },
  masses: [
    {
      of: 'plan',
      h: 19.6,
      floors: [4.6,3,3,3,3,3],
      face: { style: 'modern', bay: 3, w: 1.4, h: 0.55 },
      faces: { "10": 'blank' },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.9 }
    }
  ],
  parts: [
    {
      t: 'window',
      edge: 10,
      u: 0.5,
      y: 5.2,
      w: 19,
      h: 13.6,
      head: 'flat',
      surround: 'flat',
      lights: [10,8],
      sill: false,
      frame: 'c8ccca',
      trim: 'e4e0d6'
    },
    {
      t: 'rods',
      color: 'c8ccca',
      lines: [
        [[-13.78,5.2,-8.7],[-13.78,18.8,-8.7],0.09],
        [[-13.78,5.2,-6.549999999999999],[-13.78,18.8,-6.549999999999999],0.09],
        [[-13.78,5.2,-4.3999999999999995],[-13.78,18.8,-4.3999999999999995],0.09],
        [[-13.78,5.2,-2.25],[-13.78,18.8,-2.25],0.09],
        [[-13.78,5.2,-0.09999999999999964],[-13.78,18.8,-0.09999999999999964],0.09],
        [[-13.78,5.2,2.0500000000000007],[-13.78,18.8,2.0500000000000007],0.09],
        [[-13.78,5.2,4.199999999999999],[-13.78,18.8,4.199999999999999],0.09],
        [[-13.78,5.2,6.35],[-13.78,18.8,6.35],0.09],
        [[-13.78,5.2,8.5],[-13.78,18.8,8.5],0.09],
        [[-13.8,8.6,-8.7],[-13.8,8.6,8.5],0.08],
        [[-13.8,12,-8.7],[-13.8,12,8.5],0.08],
        [[-13.8,15.4,-8.7],[-13.8,15.4,8.5],0.08]
      ]
    },
    { t: 'canopy', edge: 10, u: 0.5, w: 10.5, depth: 2.6, y: 3.7, thick: 1.5, color: 'e4e0d6' },
    {
      t: 'boxes',
      at: [[-14.95,0,-5.6,2.6,3.75,1,0],[-14.95,0,3.5999999999999996,2.6,3.75,1,0]],
      color: 'e4e0d6',
      slot: 'trim'
    },
    { t: 'door', edge: 10, u: 0.5, y: 0.8, w: 4.2, h: 2.7, lights: [3,1], surround: 'none' },
    { t: 'steps', edge: 10, n: 5, w: 7.5, h: 0.8, out: 2.2 },
    { t: 'sign', at: [-16.23,-0.25], deg: 90, y: 4.3, h: 0.46, text: 'MUSEUM OF CYCLADIC ART', color: '5a5448', w: 9.6 }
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
