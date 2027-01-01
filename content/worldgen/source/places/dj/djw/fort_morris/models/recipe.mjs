// Fort Morris: Fort Morris above the Medway River: the surviving grassed earth banks of an irregular four sided fort round a bare parade, with the state marker and an iron gun.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fort_morris',
  title: 'Fort Morris',
  anchor: [-81.28119,31.76791],
  heading: 9,
  description: 'Fort Morris above the Medway River: the surviving grassed earth banks of an irregular four sided fort round a bare parade, with the state marker and an iron gun.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: '8a8552', roof2: '8a8552', trim: 'a9a69c', base: '8d8a80', door: '4a3a2a', glass: '222' },
  mat: { wall: 'gravel', roof2: 'gravel' },
  masses: [{"of":{"rect":[0,0,1,1,0]},"h":0.5,"hidden":true}],
  parts: [
    {
      t: 'rampart',
      path: [[-6,35],[-36,31],[-31,-33],[38,-38],[33,27],[6,33]],
      h: 2.6,
      batter: 0.9,
      walk: 0.8,
      slope: 3.3800000000000003,
      parapet: { t: 1.2, h: 0.35 },
      color: '8a8552',
      top: '8a8552',
      closed: false
    },
    { t: 'rods', color: 'cfcdc6', lines: [[[-6,0,-26],[-6,1.7,-26],0.07]] },
    { t: 'box', at: [-6,1.6,-26], size: [1.25,1.15,0.08], color: '6f7a70', deg: 0 },
    { t: 'sign', at: [-6,-25.9], deg: 0, y: 2.15, h: 0.13, text: 'FORT MORRIS', color: 'd8c48a' },
    { t: 'box', at: [5,0,36], size: [1.6,0.6,1], color: 'a9a69c', deg: 0 },
    { t: 'box', at: [5,0.6,36], size: [0.9,0.3,0.5], color: '5a3c34', deg: 0 },
    { t: 'rods', color: '1f1f1c', lines: [[[4.3,1.1,36],[6.2,1.15,36],0.17],[[4.3,1.1,36],[4.96,1.12,36],0.23]] }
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
