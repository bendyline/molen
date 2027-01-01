// Amon Carter Museum of American Art: The Amon Carter Museum in Fort Worth: a pale shell-limestone portico of five tall arched bays on tapered piers before a dark glass wall, raised on a terrace, with a darker granite wing behind.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'amon_carter_museum_of_american_art',
  title: 'Amon Carter Museum of American Art',
  anchor: [-97.36896999,32.74774043],
  heading: -26.03,
  description: 'The Amon Carter Museum in Fort Worth: a pale shell-limestone portico of five tall arched bays on tapered piers before a dark glass wall, raised on a terrace, with a darker granite wing behind.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-61.72,-17.19],[17.84,23.63],[25.01,9.52],[30.99,12.72],[28.9,17.01],[44.03,24.95],[61.9,-9.35],[46.22,-17.29],[43.79,-12.89],[37.92,-15.76],[43,-25.02],[-5.52,-24.68],[-7.52,-22.3],[-37.05,-21.91],[-43.25,-24.66],[-44.47,-22.17],[-58.63,-23.5]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  tone: { wall: 'd9cbb0', wall2: '8a6f5e', trim: 'e6dcc4', roof: '9a958a', base: 'b5a98f', glass: '1e2a33', door: '222a30' },
  mat: { wall: 'stone_limestone', wall2: 'stone_granite', roof: 'membrane', trim: 'stone_limestone' },
  masses: [
    {
      of: 'plan',
      h: 9,
      floors: 2,
      slot: 'wall2',
      face: { style: 'slits', bay: 7, w: 1, h: 0.4 },
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { ring: [[44.2215,25.015749999999997],[62.1215,-9.18425],[50.382,-15.319],[32.482,18.881]] },
      h: 11.4,
      floors: 1,
      face: 'blank',
      faces: { "0": { style: 'curtain', bay: 1.9 } },
      roof: { type: 'flat', parapet: 0.3, coping: 'e6dcc4' },
      y: 0.02
    },
    {
      of: { rect: [-5,-11,50,18,0] },
      h: 13,
      floors: 1,
      face: 'blank',
      slot: 'wall2',
      roof: { type: 'flat', parapet: 0.5 },
      y: 0.02
    }
  ],
  parts: [
    {
      t: 'arcade',
      mass: 1,
      edge: 0,
      depth: 4,
      h: 11.6,
      bay: 7.74,
      w: 6.7,
      open: 9.9,
      head: 'segment',
      thick: 0.7,
      color: 'd9cbb0',
      roofColor: 'e6dcc4'
    },
    {
      t: 'sheet',
      color: 'cfc2a6',
      faces: [[[50.202,1.05,28.141],[68.102,1.05,-6.059000000000001],[62.0772,1.05,-9.2074],[44.1772,1.05,24.9926]]]
    },
    { t: 'wall', path: [[50.202,28.141],[68.102,-6.059000000000001]], h: 1, thick: 0.8, color: 'c4b89e' },
    { t: 'boxes', color: '2b2b2d', at: [[66,0,20,1,3.6,3,28]] }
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
