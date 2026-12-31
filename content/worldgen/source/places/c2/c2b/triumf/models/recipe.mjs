// TRIUMF: TRIUMF particle accelerator laboratory in Vancouver: pale grey flat-roofed blocks round a courtyard, a tall windowless shielded hall, a white liquid nitrogen tank and the blue TRIUMF sign.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'triumf',
  title: 'TRIUMF',
  anchor: [-123.2305688,49.24764],
  heading: -10.176,
  description: 'TRIUMF particle accelerator laboratory in Vancouver: pale grey flat-roofed blocks round a courtyard, a tall windowless shielded hall, a white liquid nitrogen tank and the blue TRIUMF sign.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[21.69,-22.62],[-20.33,-22.43],[-20.31,-21.45],[-23.29,-21.39],[-23.31,-16.83],[-21.55,-16.72],[-21.55,-14.54],[-26.67,-14.66],[-26.57,-9.7],[-23.4,-9.73],[-23.39,-8.73],[-21.2,-8.73],[-21.25,-7.36],[-23.43,-7.35],[-23.32,-3.57],[-21.14,-3.57],[-21.17,-1.2],[-23.35,-1.19],[-23.33,7.52],[-25.13,7.59],[-24.99,6.82],[-29.54,6.8],[-29.52,9.97],[-26.91,9.85],[-26.92,23.11],[13.33,22.81],[13.31,9.73],[12.12,9.72],[12.15,7.35],[16.5,7.34],[16.53,4.97],[21.69,4.91],[21.75,0.17],[30.28,0.11],[30.22,-10.6],[21.69,-10.54]],
      holes: [
        [[9.51,-9.96],[0.38,-9.81],[0.39,-8.82],[-14.48,-8.71],[-14.36,-2.75],[-15.73,-2.8],[-15.82,-1.23],[9.56,-1.43]]
      ]
    },
    {
      ring: [[29.57,-14.67],[31.32,-11.19],[32.38,-6.04],[32.16,0.64],[31.01,5.98],[28.9,9.96],[29.1,25.44],[50.31,25.29],[49.91,-24.29],[47.15,-24.38],[42.28,-27.05],[29.75,-26.71]]
    }
  ],
  parts: [],
  ground: {
    x: -33.6,
    z: -31.2,
    step: 6,
    nx: 16,
    h: [0,0.1,0.5,0.7,0.7,0.8,0.8,0.8,0.6,0.5,0.5,0.5,0.9,1.4,1.7,2.1,0.2,0.4,0.8,0.9,1,0.9,0.8,0.6,0.3,0.1,0.2,0.3,0.7,1,1.3,1.5,0.4,0.6,0.9,1,1.1,0.9,0.6,0.3,0,-0.2,-0.1,0,0.4,0.7,0.9,1,0.6,0.8,1,1,1.1,0.7,0.4,0,-0.3,-0.3,-0.3,-0.1,0.2,0.4,0.5,0.6,0.8,0.8,0.9,0.9,0.9,0.5,0.1,-0.2,-0.6,-0.5,-0.4,-0.2,0.1,0.2,0.2,0.3,0.8,0.8,0.7,0.7,0.6,0.2,-0.1,-0.4,-0.7,-0.6,-0.5,-0.3,-0.1,0,0,0,0.8,0.6,0.5,0.4,0.2,0,-0.3,-0.6,-0.9,-0.8,-0.7,-0.5,-0.3,-0.3,-0.2,-0.2,0.7,0.4,0.2,0.1,-0.1,-0.3,-0.6,-0.8,-0.9,-0.9,-0.8,-0.7,-0.6,-0.5,-0.5,-0.5,0.6,0.2,0,-0.2,-0.4,-0.6,-0.8,-1,-1,-1,-1,-0.9,-0.8,-0.8,-0.8,-0.7,0.4,0,-0.3,-0.5,-0.6,-0.8,-1,-1.1,-1.2,-1.3,-1.2,-1.2,-1.1,-1.1,-1,-1,0.2,-0.2,-0.5,-0.8,-0.9,-0.9,-1.1,-1.3,-1.4,-1.6,-1.5,-1.5,-1.4,-1.4,-1.3,-1.3,-0.1,-0.5,-0.8,-1,-1,-1.1,-1.3,-1.4,-1.6,-1.7,-1.7,-1.7,-1.6,-1.6,-1.6,-1.6,-0.4,-0.7,-1.1,-1.2,-1.3,-1.3,-1.4,-1.5,-1.7,-1.9,-1.9,-1.8,-1.8,-1.7,-1.7,-1.7]
  }
};

const design = {
  front: 24,
  tone: { wall: 'cfcdc4', trim: 'dddbd3', roof: '75756f', base: '8c8a82', glass: '374248', wall2: 'b6b6ae' },
  mat: { wall: 'concrete_panel', wall2: 'metal_painted', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 8.4,
      floors: 2,
      face: { style: 'ribbon', h: 0.36, sillAt: 0.38 },
      base: { h: 0.6 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.7 }
    },
    { of: 'plan:1', h: 15, floors: 1, slot: 'wall2', face: 'blank', cornice: 'band', roof: { type: 'flat', parapet: 1 } },
    {
      of: { rect: [4,-15,30,12,0] },
      y: 8.4,
      h: 3.6,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      roof: { type: 'flat', parapet: 0.4 }
    }
  ],
  parts: [
    {
      t: 'turned',
      at: [20,17],
      n: 12,
      color: 'eeeee8',
      layers: [[0,0.4],[1.4,0.4],[1.4,1.7],[12,1.7],[12.8,0.9],[12.8,0.05]]
    },
    { t: 'box', at: [-12,9.2,-15], size: [4,1.8,3], color: '9a9a94', deg: 0 },
    { t: 'box', at: [-6,9.2,16], size: [5,1.6,4], color: '9a9a94', deg: 0 },
    { t: 'box', at: [-18,9.2,12], size: [4,2.2,3], color: 'a6a69e', deg: 0 },
    { t: 'box', at: [-12,0.9,30], size: [8.4,3.2,0.3], color: '1f3f8c', deg: 0 },
    { t: 'box', at: [-15.3,0,30], size: [0.3,0.9,0.3], color: '55585c', deg: 0 },
    { t: 'box', at: [-8.7,0,30], size: [0.3,0.9,0.3], color: '55585c', deg: 0 },
    {
      t: 'rods',
      color: 'f0f0f0',
      lines: [
        [[-13.1,3.0999999999999996,30.25],[-12.5,3.0999999999999996,30.25],0.084],
        [[-12.799999999999999,3.0999999999999996,30.25],[-12.799999999999999,1.9,30.25],0.084],
        [[-12.2,1.9,30.25],[-12.2,3.0999999999999996,30.25],0.084],
        [[-12.2,3.0999999999999996,30.25],[-11.6,3.0999999999999996,30.25],0.084],
        [[-11.6,3.0999999999999996,30.25],[-11.6,2.5,30.25],0.084],
        [[-11.6,2.5,30.25],[-12.2,2.5,30.25],0.084],
        [[-11.99,2.5,30.25],[-11.6,1.9,30.25],0.084],
        [[-11,1.9,30.25],[-11,3.0999999999999996,30.25],0.084]
      ]
    },
    {
      t: 'rods',
      color: 'f0f0f0',
      lines: [
        [[-10,3.1,30.25],[-10,1.9,30.25],0.084],
        [[-10,1.9,30.25],[-9.4,1.9,30.25],0.084],
        [[-9.4,1.9,30.25],[-9.4,3.1,30.25],0.084],
        [[-9,1.9,30.25],[-9,3.1,30.25],0.084],
        [[-9,3.1,30.25],[-8.65,2.4,30.25],0.084],
        [[-8.65,2.4,30.25],[-8.3,3.1,30.25],0.084],
        [[-8.3,3.1,30.25],[-8.3,1.9,30.25],0.084],
        [[-7.95,1.9,30.25],[-7.95,3.1,30.25],0.084],
        [[-7.95,3.1,30.25],[-7.9,3.1,30.25],0.084],
        [[-7.95,2.55,30.25],[-7.9,2.55,30.25],0.084]
      ]
    },
    { t: 'turned', at: [-14.9,30.3], n: 8, color: 'f0f0f0', layers: [[2.2,0.05],[2.5,0.6],[2.8,0.05]] },
    { t: 'door', edge: 24, w: 3, h: 2.8 }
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
