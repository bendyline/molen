// Kiautschou Governor's Hall: The German Governor's office building of 1906: a long golden granite front with arched loggia windows on a rusticated base, a higher middle bay and end pavilions under steep red mansard roofs.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'kiautschou_governor_s_hall',
  title: 'Kiautschou Governor\'s Hall',
  anchor: [120.3194346,36.0646213],
  heading: -0.244782,
  description: 'The German Governor\'s office building of 1906: a long golden granite front with arched loggia windows on a rusticated base, a higher middle bay and end pavilions under steep red mansard roofs.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-42.01,20.56],[-7.7,20.45],[-7.77,24.2],[3.94,24.26],[6.63,24.08],[6.69,20.34],[41.99,20.23],[42,-20.57],[28.83,-20.52],[29.12,-11.39],[33.1,-11.38],[33.09,2.55],[29.12,2.55],[29.05,8.29],[4.94,8.34],[5.06,2.84],[-4.42,2.71],[-4.25,8.39],[-26.38,8.44],[-26.26,2.94],[-31,2.89],[-31.06,-10.28],[-26.31,-10.23],[-26.31,-20.17],[-42.01,-20.23]]
    }
  ],
  parts: [],
  ground: {
    x: -46.6,
    z: -25.1,
    step: 6,
    nx: 17,
    h: [2,2.4,2.9,3.1,3,2.9,2.5,2,1.6,1.4,1.3,1.1,0.7,0.2,-0.2,-0.7,-1.1,1.8,2.1,2.4,2.7,2.6,2.5,2.2,1.8,1.3,1.1,1,0.9,0.4,0,-0.5,-1,-1.5,1.2,1.7,1.9,2.2,2.2,2,1.8,1.3,1,0.7,0.6,0.5,0.1,-0.3,-0.8,-1.3,-1.8,0.6,1.1,1.3,1.5,1.4,1.2,1.1,0.8,0.5,0.3,0.2,0.1,-0.2,-0.6,-1.1,-1.6,-2.1,-0.3,0.3,0.5,0.6,0.7,0.5,0.3,0.1,0,0,-0.1,-0.2,-0.4,-0.9,-1.4,-1.9,-2.4,-1.3,-0.7,-0.4,-0.2,-0.1,-0.2,-0.2,-0.2,-0.3,-0.4,-0.5,-0.6,-0.7,-1.2,-1.7,-2.1,-2.5,-2.3,-1.8,-1.5,-1.2,-0.9,-0.8,-0.7,-0.6,-0.6,-0.7,-0.8,-0.9,-1,-1.5,-2,-2.4,-2.7,-3.6,-3.1,-2.7,-2.3,-1.9,-1.5,-1.3,-1,-1,-1.1,-1.2,-1.3,-1.4,-1.8,-2.3,-2.8,-2.9,-4.9,-4.5,-3.9,-3.3,-2.6,-2.1,-1.8,-1.5,-1.4,-1.5,-1.6,-1.7,-1.8,-2.1,-2.6,-3,-3.2,-5.8,-5.2,-4.5,-3.9,-3.2,-2.6,-2.3,-2,-1.8,-1.9,-2,-2.1,-2.2,-2.4,-2.8,-3.3,-3.6,-6.4,-5.7,-5.1,-4.5,-3.8,-3.1,-2.8,-2.5,-2.2,-2.3,-2.4,-2.5,-2.6,-2.7,-3.1,-3.6,-4.1]
  }
};

const design = {
  front: 0,
  tone: { wall: 'c6ab7c', trim: 'd8c59c', roof: '9b4032', base: '9d8a68', glass: '34393f', door: '4a3020' },
  mat: { wall: 'stone_granite', roof: 'tile_flat', base: 'stone_ashlar' },
  masses: [
    {
      of: 'plan',
      h: 14.4,
      floors: [5,5,4],
      face: {
        style: 'arched',
        bay: 3.4,
        w: 1.9,
        h: 0.72,
        rows: { "0": { head: 'flat', w: 1.4, h: 0.55 }, "2": { head: 'flat', w: 1.2, h: 0.55 } }
      },
      base: { h: 2.2, out: 0.25 },
      courses: [1,2],
      cornice: 'classical',
      roof: { type: 'mansard', lower: 2.2, lowerRise: 3.6, upper: 16 }
    },
    {
      of: { rect: [0.1,14.4,16,20,0] },
      h: 17,
      floors: [6,5,5],
      face: { style: 'arched', bay: 2.6, w: 1.2, h: 0.62, rows: { "1": { head: 'flat', h: 0.7 } } },
      faces: { "0": { style: 'georgian', bay: 1.9, w: 1.1, h: 0.66, rows: { "0": 'blank' } } },
      courses: [1,2],
      cornice: 'classical',
      pilasters: { bay: 4, w: 0.8, d: 0.3, edges: [0] },
      roof: { type: 'mansard', lower: 2.6, lowerRise: 5, upper: 10, deck: true }
    },
    {
      of: { rect: [-36.3,8,11.4,24.6,0] },
      h: 15.4,
      y: 0.02,
      floors: [5,5,4],
      face: { style: 'arched', bay: 3, w: 1.5, h: 0.66 },
      courses: [1,2],
      cornice: 'classical',
      roof: { type: 'mansard', lower: 2.2, lowerRise: 4.4, upper: 14 }
    },
    {
      of: { rect: [36.3,8,11.4,24.6,0] },
      h: 15.4,
      y: 0.02,
      floors: [5,5,4],
      face: { style: 'arched', bay: 3, w: 1.5, h: 0.66 },
      courses: [1,2],
      cornice: 'classical',
      roof: { type: 'mansard', lower: 2.2, lowerRise: 4.4, upper: 14 }
    }
  ],
  parts: [
    { t: 'portal', mass: 1, edge: 0, w: 7.4, h: 5.8, d: 1.4, doorW: 4, doorH: 4.6, head: 'round' },
    { t: 'steps', mass: 1, edge: 0, w: 10, n: 9, h: 1.4, out: 1.5 },
    { t: 'front', mass: 1, edge: 0, shape: 'arch', w: 6, h: 2, thick: 0.6, finial: 'ball' },
    { t: 'dormers', mass: 0, edges: [0,5], bay: 5, w: 1.6, h: 1.2, roof: 'round', in: 0.3 },
    { t: 'flag', at: [0,22,14.4], h: 7, color: 'c23a2e' }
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
