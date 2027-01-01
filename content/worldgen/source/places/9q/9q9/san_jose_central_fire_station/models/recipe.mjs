// San Jose Central Fire Station: The old central fire station of San Jose, a low cream Moderne block: large ground-floor windows between flat piers, a gray-green band holding a long row of small upper windows, and a white parapet edged in red.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'san_jose_central_fire_station',
  title: 'San Jose Central Fire Station',
  anchor: [-121.89476152,37.33840415],
  heading: -31.329,
  description: 'The old central fire station of San Jose, a low cream Moderne block: large ground-floor windows between flat piers, a gray-green band holding a long row of small upper windows, and a white parapet edged in red.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-14.83,-7.62],[-7.38,-7.53],[-7.51,6.84],[-14.96,6.75],[-14.86,10.7],[-19.22,10.55],[-19.28,13.84],[18.82,14.26],[19.09,-14.49],[-7.54,-14.58],[-7.55,-11.81],[-14.67,-11.98]]
    }
  ],
  parts: []
};

const design = {
  front: 6,
  ground: false,
  tone: { wall: 'd8d2c0', trim: 'e4e0d2', roof: '8a877e', base: '8f6a55', glass: '3a474d', door: '7a2a24' },
  mat: { wall: 'stucco', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 5.4,
      floors: 1,
      face: { bay: 3.9, w: 2.9, h: 0.7, lights: [4,3], surround: 'flat', trim: '9aa08e', frame: '6a706a' },
      base: { h: 0.7, out: 0.1 },
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: 'plan',
      grow: -0.04,
      y: 5.4,
      h: 2.3,
      floors: 1,
      color: '9aa08e',
      face: { bay: 2.3, w: 1.1, h: 0.66, lights: [2,2], surround: 'none', frame: '4a504e', sill: false },
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: 'plan',
      y: 7.7,
      h: 1.5,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.5, coping: '9c3f34' }
    }
  ],
  parts: [
    { t: 'bands', ys: [5.15], h: 0.3, out: 0.18, color: 'e4e0d2' },
    { t: 'box', at: [19.15,0,3], size: [0.55,5.2,0.55], color: 'e4e0d2' },
    { t: 'box', at: [19.15,0,6.6], size: [0.55,5.2,0.55], color: 'e4e0d2' },
    { t: 'box', at: [19.15,0,10.2], size: [0.55,5.2,0.55], color: 'e4e0d2' },
    { t: 'box', at: [19.15,0,13.8], size: [0.55,5.2,0.55], color: 'e4e0d2' },
    { t: 'rods', color: 'c8ccce', lines: [[[21,0,14],[21,15,14],0.09]] }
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
