// Auerbachs Keller: The Maedlerpassage building over the Auerbachs Keller vaults: a tall pale stone block with a slate mansard and a great round arch with two figures at the passage entrance.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'auerbachs_keller',
  title: 'Auerbachs Keller',
  anchor: [12.37577898,51.33938616],
  heading: -87.274,
  description: 'The Maedlerpassage building over the Auerbachs Keller vaults: a tall pale stone block with a slate mansard and a great round arch with two figures at the passage entrance.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-28.42,39.11],[-29.18,11.32],[-16.44,12.4],[-16.48,3.62],[-24.19,2.49],[-21.96,-5.64],[-16.31,-8.34],[4.78,-8.79],[48.18,-11.03],[49.48,-38.55],[0.55,-34.92],[0.23,-37.7],[-7.03,-37.36],[-7.11,-39.03],[-23.13,-37.89],[-22.78,-34.55],[-46.31,-30.63],[-49.45,36.74]]
    }
  ],
  parts: []
};

const design = {
  front: 8,
  ground: false,
  tone: { wall: 'cfc6b2', trim: 'e2dbca', base: 'a89e8c', roof: '5c6068', glass: '37434e', door: '2e2620' },
  mat: { wall: 'stone_limestone', roof: 'slate' },
  masses: [
    {
      of: 'plan',
      h: 19,
      floors: [5,4.6,3.4,3.4,3],
      base: { h: 0.8, out: 0.14 },
      courses: [1,2,4],
      cornice: 'classical',
      corniceScale: 1.2,
      pilasters: { bay: 6.8, w: 0.8, d: 0.25, edges: [8,17] },
      face: {
        style: 'classical',
        bay: 3.4,
        w: 2,
        h: 0.68,
        sillAt: 0.16,
        surround: 'flat',
        rows: { "0": { style: 'shop' }, "1": { h: 0.74, head: 'segment' }, "4": { h: 0.5, w: 1.4 } }
      },
      roof: { type: 'mansard', lower: 2.2, lowerRise: 3.4, upper: 12 }
    }
  ],
  parts: [
    {
      t: 'portal',
      edge: 8,
      u: 0.5,
      w: 11.5,
      h: 12.6,
      d: 1,
      rise: 1.2,
      doorW: 7.2,
      doorH: 11,
      head: 'round',
      color: 'c4baa4',
      roofColor: '8a8478'
    },
    {
      t: 'front',
      edge: 8,
      shape: [[0,1],[0.2,1],[0.24,0.78],[0.52,0.6],[0.62,0.22],[1,0.12]],
      w: 13,
      h: 5,
      thick: 0.6,
      out: 0.1,
      urns: true
    },
    { t: 'statue', at: [49.05,-18.7], y: 5.6, h: 2.6, pedestal: [0.9,0.8], color: '6a6a60' },
    { t: 'statue', at: [49.6,-30.9], y: 5.6, h: 2.6, pedestal: [0.9,0.8], color: '6a6a60' },
    { t: 'door', edge: 17, u: 0.5, w: 4, h: 4.6, head: 'round', surround: 'arch' },
    { t: 'dormers', edges: [8,17], bay: 6.8, w: 1.5, h: 1.8, in: 0.5, roof: 'round' }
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
