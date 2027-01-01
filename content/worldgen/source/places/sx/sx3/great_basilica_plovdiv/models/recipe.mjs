// Great Basilica, Plovdiv: The Bishop Basilica of Philippopolis: the long modern glass and steel museum hall that now covers the early Christian basilica and its mosaics, with a thin flat roof standing out on slim posts.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'great_basilica_plovdiv',
  title: 'Great Basilica, Plovdiv',
  anchor: [24.75269433,42.14411501],
  heading: 75.37912601,
  description: 'The Bishop Basilica of Philippopolis: the long modern glass and steel museum hall that now covers the early Christian basilica and its mosaics, with a thin flat roof standing out on slim posts.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    { ring: [[12.14,40.07],[12.05,-40.25],[-11.8,-40.07],[-12.46,-22.63],[-12.13,29.63],[0.44,29.7],[0.49,40.01]] }
  ],
  parts: []
};

const design = {
  front: 0,
  tone: { wall: 'c3c9c8', trim: 'e4e6e4', roof: 'a9adad', base: '8e8a80', glass: '6d8794', door: '2c3438' },
  mat: { wall: 'metal_painted', roof: 'membrane', trim: 'metal_painted' },
  masses: [
    { of: 'plan', h: 1.2, floors: 1, face: 'blank', slot: 'base', roof: { type: 'flat' } },
    {
      of: 'plan',
      grow: -0.5,
      y: 1.2,
      h: 8.4,
      floors: [3.6,4.8],
      face: { style: 'curtain', bay: 2.4, frame: 'e4e6e4', rows: { "1": { style: 'curtain', bay: 1.2, frame: 'e4e6e4' } } },
      cornice: 'band',
      corniceColor: 'e4e6e4',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0,-4,17,52,0] },
      y: 9.6,
      h: 2.2,
      floors: 1,
      face: { style: 'curtain', bay: 2.4, frame: 'e4e6e4' },
      roof: { type: 'flat', parapet: 0.2, coping: 'e4e6e4' }
    }
  ],
  parts: [
    { t: 'bands', mass: 1, ys: [8.4], h: 0.45, d: 1.4, color: 'd9dbd8' },
    { t: 'fins', mass: 1, edges: [0,3], bay: 4.8, w: 0.22, depth: 0.9, y: 0, h: 8.4, color: 'e4e6e4' },
    { t: 'door', mass: 1, edge: 0, w: 4, h: 3, color: '2c3438' },
    { t: 'sign', mass: 1, edge: 0, x: 60, y: 3.9, h: 0.9, text: 'BISHOP\'S BASILICA OF PHILIPPOPOLIS', color: '3a4246' }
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
