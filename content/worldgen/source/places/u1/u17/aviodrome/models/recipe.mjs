// Aviodrome: The Aviodrome aviation museum at Lelystad Airport: a very large curved-roof hangar, a tall dark grey entrance front with AVIODROME in white and red and white chequered panels, a glazed doorway and lower side halls.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'aviodrome',
  title: 'Aviodrome',
  anchor: [5.52979196,52.45718448],
  heading: 47.726,
  description: 'The Aviodrome aviation museum at Lelystad Airport: a very large curved-roof hangar, a tall dark grey entrance front with AVIODROME in white and red and white chequered panels, a glazed doorway and lower side halls.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 5,
  ground: false,
  tone: { wall: '565e66', wall2: 'b9bfc2', trim: 'c9cdd0', roof: 'a9b0b5', base: '6a6e72', glass: '3a4a55', door: '2e3236' },
  mat: { wall: 'metal_painted', wall2: 'metal_painted', roof: 'metal_standing_seam' },
  masses: [
    {
      of: { rect: [-33,-3.3000000000000007,72.4,78.6,0] },
      h: 8,
      floors: 2,
      face: { style: 'ribbon', h: 0.32 },
      roof: { type: 'barrel', rise: 9, dir: 0, over: 0.3 }
    },
    {
      of: { rect: [-23.200000000000003,40.9,90.4,9.799999999999997,0] },
      h: 11,
      floors: 1,
      face: 'blank',
      roof: { type: 'flat', parapet: 0.4, coping: 'c9cdd0' }
    },
    {
      of: { rect: [30.5,-19.7,54.599999999999994,43.800000000000004,0] },
      h: 7.5,
      floors: 2,
      slot: 'wall2',
      face: { style: 'ribbon', h: 0.3 },
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { rect: [63.4,-16.3,11.200000000000003,21.4,0] },
      h: 6,
      floors: 1,
      slot: 'wall2',
      face: { style: 'ribbon', h: 0.3 },
      roof: { type: 'flat', parapet: 0.3 },
      y: 0.02
    },
    { of: { rect: [12.299999999999999,16.25,18.2,28.1,0] }, h: 0.2, hidden: true }
  ],
  parts: [
    { t: 'box', at: [-14,0,45.86], size: [12,4.2,0.08], slot: 'glass' },
    {
      t: 'boxes',
      color: 'c9cdd0',
      at: [[-14,4.2,46.6,13,0.3,1.8,0],[-20,0,45.95,0.18,4.2,0.12,0],[-17,0,45.95,0.18,4.2,0.12,0],[-14,0,45.95,0.18,4.2,0.12,0],[-11,0,45.95,0.18,4.2,0.12,0],[-8,0,45.95,0.18,4.2,0.12,0]]
    },
    {
      t: 'boxes',
      color: 'b5382f',
      at: [[-6.4,1.9,45.86,2,1.8,0.1,0],[-4.4,0.1,45.86,2,1.8,0.1,0],[-2.4000000000000004,1.9,45.86,2,1.8,0.1,0],[-0.40000000000000036,0.1,45.86,2,1.8,0.1,0],[1.5999999999999996,1.9,45.86,2,1.8,0.1,0],[3.5999999999999996,0.1,45.86,2,1.8,0.1,0],[5.6,1.9,45.86,2,1.8,0.1,0],[7.6,0.1,45.86,2,1.8,0.1,0],[9.6,1.9,45.86,2,1.8,0.1,0],[11.6,0.1,45.86,2,1.8,0.1,0],[13.6,1.9,45.86,2,1.8,0.1,0],[15.6,0.1,45.86,2,1.8,0.1,0],[17.6,1.9,45.86,2,1.8,0.1,0],[19.6,0.1,45.86,2,1.8,0.1,0]]
    },
    {
      t: 'boxes',
      color: 'e9e6de',
      at: [[-6.4,0.1,45.86,2,1.8,0.1,0],[-4.4,1.9,45.86,2,1.8,0.1,0],[-2.4000000000000004,0.1,45.86,2,1.8,0.1,0],[-0.40000000000000036,1.9,45.86,2,1.8,0.1,0],[1.5999999999999996,0.1,45.86,2,1.8,0.1,0],[3.5999999999999996,1.9,45.86,2,1.8,0.1,0],[5.6,0.1,45.86,2,1.8,0.1,0],[7.6,1.9,45.86,2,1.8,0.1,0],[9.6,0.1,45.86,2,1.8,0.1,0],[11.6,1.9,45.86,2,1.8,0.1,0],[13.6,0.1,45.86,2,1.8,0.1,0],[15.6,1.9,45.86,2,1.8,0.1,0],[17.6,0.1,45.86,2,1.8,0.1,0],[19.6,1.9,45.86,2,1.8,0.1,0]]
    },
    { t: 'sign', text: 'AVIODROME', at: [7,45.9], y: 6.4, h: 2.4, w: 26, color: 'f2f2ee' },
    { t: 'sign', text: 'NATIONAAL LUCHTVAART-THEMAPARK', at: [7,45.9], y: 9.4, h: 0.8, w: 26, color: 'f2f2ee' },
    {
      t: 'statue',
      at: [-9.5,46.1],
      y: 7.4,
      h: 2.8,
      pose: 'walk',
      arms: ["out","raise"],
      color: 'f2f2ee',
      pedestal: [0,0]
    },
    { t: 'boxes', slot: 'glass', bars: false, at: [[-69.3,1.2,-3,0.12,6.2,60,0]] },
    {
      t: 'boxes',
      color: 'c9cdd0',
      at: [[-69.4,0,-33,0.14,8,0.25,0],[-69.4,0,-28,0.14,8,0.25,0],[-69.4,0,-23,0.14,8,0.25,0],[-69.4,0,-18,0.14,8,0.25,0],[-69.4,0,-13,0.14,8,0.25,0],[-69.4,0,-8,0.14,8,0.25,0],[-69.4,0,-3,0.14,8,0.25,0],[-69.4,0,2,0.14,8,0.25,0],[-69.4,0,7,0.14,8,0.25,0],[-69.4,0,12,0.14,8,0.25,0],[-69.4,0,17,0.14,8,0.25,0],[-69.4,0,22,0.14,8,0.25,0],[-69.4,0,27,0.14,8,0.25,0]]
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
