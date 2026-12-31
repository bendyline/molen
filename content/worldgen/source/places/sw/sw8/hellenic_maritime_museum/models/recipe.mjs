// Hellenic Maritime Museum: The Hellenic Maritime Museum at Freattyda in Piraeus: a low curved white building with bands of glass blocks, bent round a forecourt where the conning tower of the submarine Papanikolis stands with anchors and guns.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'hellenic_maritime_museum',
  title: 'Hellenic Maritime Museum',
  anchor: [23.64603889,37.93270523],
  heading: -56.31,
  description: 'The Hellenic Maritime Museum at Freattyda in Piraeus: a low curved white building with bands of glass blocks, bent round a forecourt where the conning tower of the submarine Papanikolis stands with anchors and guns.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-45.88,21.74],[-46.26,16.9],[-45.94,11.87],[-44.83,7.17],[-43.07,2.6],[-40.85,-1.71],[-37.98,-5.89],[-34.58,-9.29],[-30.72,-12.43],[-26.48,-14.97],[-22.04,-16.8],[-17.2,-18.04],[-12.51,-18.63],[-7.41,-18.63],[-2.64,-17.84],[2.01,-16.41],[6.51,-14.33],[10.76,-11.77],[14.54,-8.64],[48.89,31.86],[58.95,23.17],[35.83,-3.87],[38.71,-6.35],[25.51,-20.19],[22.9,-18.18],[17.8,-22.42],[12.25,-26.08],[6.31,-28.63],[-0.09,-30.59],[-6.69,-31.56],[-13.28,-31.7],[-19.75,-30.78],[-26.35,-29.21],[-32.29,-26.66],[-37.91,-23.2],[-43.14,-19.15],[-47.84,-14.32],[-51.62,-8.96],[-54.82,-3.15],[-57.25,2.99],[-58.55,9.53],[-59.2,16.19],[-58.81,22.71],[-57.57,29.24],[-44.96,26.5]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 18,
  tone: { wall: 'd8d4c8', trim: 'e8e6de', roof: 'a29e94', base: '9a968a', glass: '5a7c8a', door: '2c4050' },
  mat: { wall: 'stucco', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 6.8,
      floors: [3.6,3.2],
      face: {
        bay: 4.8,
        w: 2.2,
        h: 0.5,
        lights: [3,2],
        surround: 'none',
        rows: { "1": { style: 'ribbon', h: 0.3, sillAt: 0.5 } }
      },
      base: { h: 0.7, out: 0.12 },
      courses: [1],
      cornice: 'band',
      corniceColor: 'e8e6de',
      corniceScale: 1.5,
      roof: { type: 'flat', parapet: 0.5 }
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 18, u: 0.5, w: 3.4, h: 3.2 },
    {
      t: 'sign',
      mass: 0,
      edge: 18,
      u: 0.5,
      text: 'HELLENIC MARITIME MUSEUM',
      h: 0.7,
      y: 3.7,
      w: 18,
      color: '24405a',
      board: 'e8e6de'
    },
    { t: 'box', at: [-24,0,5], size: [10,0.6,5], color: 'a49e90' },
    {
      t: 'prism',
      of: { ring: [[-28.2,5],[-26.8,3.8],[-21,3.8],[-19.8,5],[-21,6.2],[-26.8,6.2]] },
      y: 0.6,
      h: 3,
      color: '4c585e'
    },
    { t: 'box', at: [-24,3.6,5], size: [3.6,1.4,1.9], color: '4c585e' },
    {
      t: 'rods',
      color: '2e363a',
      lines: [
        [[-24.6,5,5],[-24.6,8.6,5],0.14],
        [[-23.2,5,5],[-23.2,7.8,5],0.11],
        [[-27.4,3.6,5],[-25.8,5.8,5],0.06],
        [[-20.4,3.6,5],[-22.2,5.4,5],0.06]
      ]
    },
    {
      t: 'rods',
      color: '26282a',
      lines: [
        [[-12,0.3,12],[-12,2.8,12],0.2],
        [[-13.4,0.7,12],[-12,0.3,12],0.18],
        [[-10.6,0.7,12],[-12,0.3,12],0.18],
        [[-13,2.3,12],[-11,2.3,12],0.12]
      ]
    },
    { t: 'flag', at: [-4,14], h: 9, color: '2a5a9c' }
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
