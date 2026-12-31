// Chilean National Museum of Natural History: Neoclassical palace of 1875 in Quinta Normal: two storeys of arched windows in cream stucco, a central front of giant Corinthian columns under a high attic, and courtyards flanking a tall central hall.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'chilean_national_museum_of_natural_history',
  title: 'Chilean National Museum of Natural History',
  anchor: [-70.68173933,-33.44203002],
  heading: -4.764,
  description: 'Neoclassical palace of 1875 in Quinta Normal: two storeys of arched windows in cream stucco, a central front of giant Corinthian columns under a high attic, and courtyards flanking a tall central hall.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[46.85,32.99],[46.75,-37.78],[10.41,-36.81],[10.46,-43.31],[-11.04,-43.35],[-11.06,-37.1],[-46.98,-38.09],[-46.98,-26.09],[-45.47,-26.22],[-46.94,33.42],[-10.58,32.19],[-10.57,43.94],[10.69,43.97],[10.66,32.22]],
      holes: [
        [[10.5,22.2],[31.5,22.2],[31.61,17.96],[35.84,18.06],[34.83,-26.78],[10.25,-25.83]],
        [[-31.42,-26.79],[-31.57,-22.06],[-36.05,-22.18],[-36.11,17.56],[-31.36,17.47],[-31.27,22.47],[-9.9,21],[-9.76,-25.74]]
      ]
    }
  ],
  parts: []
};

const design = {
  front: 2,
  ground: false,
  tone: { wall: 'ddd3bc', trim: 'eee8da', roof: '8e8a82', base: 'b0a58e', glass: '38424a', door: '4a3626' },
  mat: { wall: 'stucco', roof: 'metal_standing_seam' },
  masses: [
    {
      of: 'plan',
      h: 12.4,
      floors: 2,
      face: { style: 'arched', bay: 3.9, w: 1.7, h: 0.62, surround: 'arch' },
      base: { h: 1.4, out: 0.18 },
      courses: [1],
      cornice: 'classical',
      pilasters: { bay: 7.8, w: 0.7, d: 0.18 },
      roof: { type: 'flat', parapet: 1.1 }
    },
    {
      of: { rect: [-0.3,-39.8,21.8,9.6,0] },
      h: 16.4,
      floors: [5.8,5.8,4],
      y: 0.02,
      face: { style: 'arched', bay: 3.6, w: 1.6, rows: { "2": 'blank' } },
      faces: { "0": 'blank' },
      base: { h: 1.4, out: 0.18 },
      courses: [1,2],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 12, over: 0.2 }
    },
    {
      of: { rect: [0,-2.4,19,64.8,0] },
      y: 12.4,
      h: 3.4,
      floors: 1,
      face: { style: 'arched', bay: 4, w: 2 },
      base: false,
      cornice: 'eaves',
      roof: { type: 'barrel', rise: 3.4, dir: 90 }
    }
  ],
  parts: [
    { t: 'column', at: [-8.8,-46.4], y: 1.8, h: 10.2, r: 0.62, order: 'corinthian', slot: 'trim' },
    { t: 'column', at: [-5.340000000000001,-46.4], y: 1.8, h: 10.2, r: 0.62, order: 'corinthian', slot: 'trim' },
    { t: 'column', at: [-1.8800000000000008,-46.4], y: 1.8, h: 10.2, r: 0.62, order: 'corinthian', slot: 'trim' },
    { t: 'column', at: [1.5799999999999983,-46.4], y: 1.8, h: 10.2, r: 0.62, order: 'corinthian', slot: 'trim' },
    { t: 'column', at: [5.039999999999999,-46.4], y: 1.8, h: 10.2, r: 0.62, order: 'corinthian', slot: 'trim' },
    { t: 'column', at: [8.5,-46.4], y: 1.8, h: 10.2, r: 0.62, order: 'corinthian', slot: 'trim' },
    { t: 'box', at: [-0.2,12,-45.6], size: [20.4,1.5,2.6], slot: 'trim' },
    { t: 'box', at: [-0.2,0,-46.6], size: [21,1.8,4], slot: 'base' },
    { t: 'boxes', slot: 'base', at: [[-0.2,0,-49,13,1.2,0.9,0],[-0.2,0,-49.9,13,0.6,0.9,0]] },
    { t: 'door', mass: 1, edge: 0, w: 2.6, h: 4.4, y: 1.8, head: 'round' },
    { t: 'statue', at: [0,-68], h: 3, pedestal: [2.2,3], color: '47534a' }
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
