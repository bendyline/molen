// Walker Art Gallery: The Walker Art Gallery on William Brown Street: a sandstone front with a six-column Corinthian portico, pediment and seated figure above, two statues beside the steps, and the rounded library wing to the west.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'walker_art_gallery',
  title: 'Walker Art Gallery',
  anchor: [-2.98011637,53.41011072],
  heading: -0.909,
  description: 'The Walker Art Gallery on William Brown Street: a sandstone front with a six-column Corinthian portico, pediment and seated figure above, two statues beside the steps, and the rounded library wing to the west.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-47.08,38.25],[-47.29,40.2],[-32.36,41.5],[-32.06,33.86],[-28.77,39.25],[-21.54,44.16],[-10.89,45.76],[-2.11,42.34],[4.23,35.5],[6.48,28.6],[12.18,39.01],[27.63,30.71],[29.52,34.3],[34.37,31.53],[33.34,29.55],[42.68,24.54],[43.89,26.16],[48.56,23.56],[46.14,19.43],[61.39,11.67],[55.31,2.31],[50.64,4.73],[44.07,-7.3],[49.98,-9.88],[43.92,-20.66],[41.76,-19.26],[42.47,-18.36],[35.29,-14.91],[31.64,-20.85],[25.72,-17.56],[23.8,-20.26],[17.15,-16.45],[13.52,-23.1],[46.26,-22.58],[46.46,-45.36],[-21.02,-45.18],[-21.37,-34.32],[-16.56,-34.25],[-16.75,-22.51],[6.2,-21.6],[10.89,-14.24],[5.86,-11.29],[4.99,-12.55],[-5.97,-6.32],[9.78,21.88],[2.84,22.31],[-3.07,13.13],[0.37,9.27],[-7.05,5.42],[-7.98,7.89],[-8.86,7.52],[-8.71,-12.94],[-30.03,-15.42],[-28.38,-41.21],[-31.23,-40.36],[-52.77,-41.05],[-55.4,-43.23],[-62.2,37.12]]
    }
  ],
  parts: [],
  ground: {
    x: -66.2,
    z: -49.4,
    step: 6,
    nx: 23,
    h: [-3.6,-3.2,-2.7,-2.3,-1.8,-1.2,-0.7,-0.1,0.5,1,1.6,2.2,2.8,3.2,3.7,4.1,4.5,4.7,4.9,5.1,5.2,5.2,5.2,-3.9,-3.5,-3.1,-2.7,-2.2,-1.7,-1.1,-0.6,0,0.6,1.2,1.9,2.5,3.1,3.6,4,4.3,4.6,4.8,5,5.1,5.1,5.1,-4.1,-3.8,-3.4,-3.1,-2.7,-2.2,-1.6,-1,-0.5,0.2,0.8,1.6,2.3,2.9,3.4,3.8,4.2,4.4,4.6,4.8,4.9,5,5,-4.4,-4.1,-3.7,-3.4,-3,-2.5,-2,-1.4,-0.8,-0.2,0.5,1.3,2,2.5,3.1,3.5,3.9,4.2,4.4,4.6,4.7,4.8,4.8,-4.7,-4.4,-4,-3.7,-3.3,-2.8,-2.3,-1.8,-1.2,-0.5,0.2,0.9,1.7,2.2,2.8,3.2,3.6,3.9,4.1,4.3,4.4,4.5,4.6,-4.9,-4.6,-4.3,-3.9,-3.5,-3,-2.5,-2,-1.5,-0.8,-0.1,0.6,1.3,1.9,2.5,2.9,3.2,3.5,3.8,4,4.1,4.3,4.4,-5.1,-4.8,-4.4,-4.1,-3.7,-3.2,-2.7,-2.3,-1.8,-1.1,-0.4,0.4,1.1,1.6,2.2,2.6,2.9,3.2,3.4,3.6,3.8,4,4.1,-5.2,-4.8,-4.5,-4.1,-3.7,-3.3,-2.9,-2.4,-1.9,-1.2,-0.5,0.2,0.8,1.4,1.9,2.3,2.7,2.9,3.2,3.3,3.5,3.7,3.8,-5.2,-4.8,-4.5,-4.1,-3.8,-3.4,-3,-2.5,-2,-1.3,-0.6,0,0.6,1.2,1.7,2.1,2.4,2.7,2.9,3.1,3.2,3.4,3.6,-5.2,-4.8,-4.4,-4.1,-3.7,-3.4,-3,-2.5,-2,-1.4,-0.7,-0.1,0.5,1,1.5,1.9,2.2,2.4,2.6,2.8,3,3.2,3.4,-5.1,-4.7,-4.3,-4,-3.7,-3.3,-2.9,-2.5,-2,-1.4,-0.8,-0.2,0.4,0.9,1.4,1.7,1.9,2.1,2.3,2.6,2.8,2.9,3.1,-4.9,-4.6,-4.2,-3.9,-3.6,-3.2,-2.8,-2.4,-2,-1.4,-0.8,-0.3,0.3,0.8,1.2,1.5,1.7,2,2.2,2.3,2.5,2.7,2.9,-4.8,-4.5,-4.2,-3.8,-3.5,-3.2,-2.8,-2.4,-2,-1.4,-0.9,-0.4,0.2,0.6,1,1.3,1.5,1.8,2,2.1,2.3,2.5,2.7,-4.7,-4.4,-4.1,-3.7,-3.4,-3.1,-2.8,-2.4,-2,-1.5,-1,-0.5,0,0.4,0.8,1.1,1.4,1.5,1.7,2,2.2,2.3,2.5,-4.6,-4.3,-4,-3.7,-3.3,-3,-2.7,-2.3,-2,-1.5,-1,-0.6,-0.1,0.3,0.6,0.9,1.2,1.3,1.5,1.8,2,2.2,2.4,-4.5,-4.2,-3.9,-3.6,-3.3,-2.9,-2.6,-2.3,-2,-1.5,-1,-0.6,-0.2,0.1,0.4,0.7,0.9,1.2,1.4,1.5,1.8,2,2.2,-4.5,-4.2,-3.9,-3.6,-3.2,-2.9,-2.6,-2.3,-2,-1.5,-1.1,-0.7,-0.3,0,0.3,0.5,0.8,1,1.2,1.4,1.6,1.8,2.1,-4.5,-4.2,-3.9,-3.6,-3.2,-2.9,-2.6,-2.3,-2,-1.6,-1.3,-0.9,-0.5,-0.2,0.1,0.4,0.6,0.8,1.1,1.3,1.5,1.7,1.9]
  }
};

const design = {
  front: 16,
  tone: { wall: 'b59f7c', trim: 'd0bd98', roof: '65676c', base: '968262', glass: '333c44', door: '35291f' },
  mat: { wall: 'stone_sandstone', roof: 'slate' },
  masses: [
    {
      of: 'plan',
      h: 13.5,
      floors: [6,7.5],
      face: { style: 'classical', bay: 5, w: 1.5, h: 0.55, rows: { "1": 'blank' } },
      base: { h: 2, out: 0.2 },
      courses: [1],
      cornice: 'classical',
      pilasters: { bay: 5, w: 0.8, d: 0.25, edges: [0,1,2,8,9,10,11,39,40,71,72,73] },
      roof: { type: 'flat', parapet: 1.6 }
    }
  ],
  parts: [
    {
      t: 'portico',
      mass: 0,
      edge: 16,
      u: 0.5,
      w: 16.6,
      depth: 4.6,
      h: 10.6,
      n: 6,
      order: 'corinthian',
      ped: 3.2,
      steps: 12
    },
    { t: 'door', mass: 0, edge: 16, w: 3, h: 5, y: 2, steps: 0 },
    { t: 'statue', at: [21.5,37.6], y: 17.4, h: 3.4, pedestal: [1.6,1.4] },
    { t: 'statue', near: 1, at: [15.2,45], y: 0, h: 2.4, pedestal: [2,2] },
    { t: 'statue', near: 1, at: [30.6,36.8], y: 0, h: 2.4, pedestal: [2,2] },
    { t: 'relief', near: 1, mass: 0, edge: 15, y: 9, w: 6, h: 2.6, d: 0.2, color: 'cab690' },
    { t: 'relief', near: 1, mass: 0, edge: 24, y: 9, w: 6, h: 2.6, d: 0.2, color: 'cab690' },
    { t: 'relief', near: 1, mass: 0, edge: 25, y: 9, w: 6, h: 2.6, d: 0.2, color: 'cab690' },
    {
      t: 'colonnade',
      near: 1,
      mass: 0,
      edges: [5,6,7,8,9,10,11],
      depth: 1.2,
      h: 8,
      bay: 4,
      r: 0.45,
      y: 3,
      order: 'corinthian',
      roof: 0
    },
    { t: 'boxes', slot: 'glass', at: [[36,14.8,-34,14,1.2,10],[-35,14.8,10,12,1.4,34]] }
  ],
  bury: 0.99
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
