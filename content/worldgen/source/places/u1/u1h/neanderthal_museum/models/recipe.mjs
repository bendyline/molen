// Neanderthal Museum: The Neanderthal Museum in Erkrath: a windowless oval drum of blue-green profiled glass, ringed by pale horizontal joints where the spiral ramp inside turns.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'neanderthal_museum',
  title: 'Neanderthal Museum',
  anchor: [6.95107282,51.22677199],
  heading: 45,
  description: 'The Neanderthal Museum in Erkrath: a windowless oval drum of blue-green profiled glass, ringed by pale horizontal joints where the spiral ramp inside turns.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-15.7,-5.72],[-18.09,-4.92],[-22.06,-2.55],[-24.3,0.23],[-24.7,1.94],[-27.34,2.48],[-27.34,7.5],[-8.17,9.75],[1.34,9.49],[5.98,8.83],[10.73,7.76],[11.26,9.88],[20.51,6.71],[19.86,4.72],[22.37,3.27],[25.28,1.15],[27.27,-1.09],[27.65,-2.81],[27.53,-4.26],[27,-5.59],[25.81,-7.04],[22.24,-9.03],[17.87,-9.95],[8.75,-9.02],[3.59,-9.69],[-0.64,-9.42],[-8.04,-6.78]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 6,
  tone: { wall: '4f8177', trim: 'c2ccc9', roof: '8a908e', base: '6a706e', glass: '4f7f78', door: '33423f' },
  mat: { wall: 'metal_painted', roof: 'membrane', trim: 'metal_painted' },
  masses: [
    {
      of: 'plan',
      h: 12,
      floors: 1,
      face: 'blank',
      base: { h: 0.4, out: 0.05 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.3, coping: 'c2ccc9' }
    }
  ],
  parts: [
    { t: 'bands', mass: 0, ys: [4.2,7.9,11.6], h: 0.28, out: 0.12, color: 'c6d0cd' },
    { t: 'fins', near: 1, mass: 0, edges: 'all', bay: 1.1, w: 0.12, depth: 0.09, y: 0.5, h: 11.3, color: '6f9e93' },
    { t: 'door', mass: 0, edge: 6, u: 0.7, w: 3.2, h: 3, color: '33423f' },
    { t: 'canopy', mass: 0, edge: 6, u: 0.7, w: 5, depth: 2.2, y: 3.2, thick: 0.25, color: 'c2ccc9' },
    { t: 'sign', mass: 0, edge: 6, u: 0.35, text: 'NEANDERTHAL MUSEUM', h: 0.8, y: 2.4, w: 13, color: 'e8efec' }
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
