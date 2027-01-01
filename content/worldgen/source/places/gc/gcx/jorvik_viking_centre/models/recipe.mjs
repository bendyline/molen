// Jorvik Viking Centre: The Coppergate Centre over the Jorvik Viking Centre in York: warm red brick with rows of round brick arches, small upper windows under gabled slate roofs, and the white Jorvik entrance hood with red banners.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'jorvik_viking_centre',
  title: 'Jorvik Viking Centre',
  anchor: [-1.07968623,53.95742409],
  heading: 56.31,
  description: 'The Coppergate Centre over the Jorvik Viking Centre in York: warm red brick with rows of round brick arches, small upper windows under gabled slate roofs, and the white Jorvik entrance hood with red banners.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-40.74,-31.01],[-36.3,3.2],[-72.02,5.78],[-73.97,2.38],[-60.42,-4.65],[-63.11,-11.07],[-87.61,0.04],[-76.01,23.18],[-12.58,21.77],[-9.41,24.3],[-2.11,15.87],[33.32,9.92],[37.07,12.21],[40.87,34.39],[38.88,37.07],[44.04,40.72],[46.04,38.04],[50.47,37.41],[51.01,40.09],[54.66,42.52],[65.14,41.06],[67.04,38.53],[71.42,41.45],[77.81,40.43],[80.83,36.53],[79.95,28.98],[87.21,19.03],[86.34,9.58],[62.17,-7.37],[51.84,-15.94],[49.11,-39.09],[47.69,-41.72],[34.54,-39.72],[34.1,-42.55]]
    }
  ],
  parts: []
};

const design = {
  front: 10,
  tone: { wall: 'a0624c', trim: 'b4563c', roof: '5c6068', base: '7a5a4c', glass: '333b42', door: '8a3a2a' },
  mat: { wall: 'brick', roof: 'slate', trim: 'brick' },
  masses: [
    {
      of: 'plan',
      h: 11.2,
      floors: [4.6,3.3,3.3],
      face: {
        style: 'classical',
        bay: 3.8,
        w: 1.5,
        h: 0.5,
        lights: [2,2],
        surround: 'lintel',
        trim: 'c9b8a0',
        frame: 'e4ddd0',
        rows: {
          "0": {
            style: 'arched',
            head: 'round',
            bay: 3.8,
            w: 2.8,
            h: 0.82,
            sillAt: 0,
            glass: '2f3436',
            frame: '3c3430',
            surround: 'arch',
            trim: 'b4563c'
          }
        }
      },
      base: { h: 0.5 },
      courses: [1],
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 34, over: 0.4, top: 3.6 }
    }
  ],
  parts: [
    { t: 'gable', edge: 33, u: 0.12, w: 6.4, h: 2.8, rise: 2.8, out: 0.35, window: true },
    { t: 'gable', edge: 33, u: 0.38, w: 6.4, h: 2.8, rise: 2.8, out: 0.35, window: true },
    { t: 'gable', edge: 33, u: 0.64, w: 6.4, h: 2.8, rise: 2.8, out: 0.35, window: true },
    { t: 'gable', edge: 33, u: 0.88, w: 6.4, h: 2.8, rise: 2.8, out: 0.35, window: true },
    { t: 'gable', edge: 7, u: 0.2, w: 6.4, h: 2.8, rise: 2.8, out: 0.35, window: true },
    { t: 'gable', edge: 7, u: 0.55, w: 6.4, h: 2.8, rise: 2.8, out: 0.35, window: true },
    { t: 'gable', edge: 7, u: 0.85, w: 6.4, h: 2.8, rise: 2.8, out: 0.35, window: true },
    { t: 'gable', edge: 10, u: 0.2, w: 6.4, h: 2.8, rise: 2.8, out: 0.35, window: true },
    { t: 'gable', edge: 27, u: 0.5, w: 6.4, h: 2.8, rise: 2.8, out: 0.35, window: true },
    { t: 'gable', edge: 29, u: 0.5, w: 6.4, h: 2.8, rise: 2.8, out: 0.35, window: true },
    { t: 'gable', edge: 1, u: 0.5, w: 6.4, h: 2.8, rise: 2.8, out: 0.35, window: true },
    { t: 'canopy', edge: 10, u: 0.55, w: 5.2, depth: 1.8, y: 2.9, thick: 1.4, color: 'f2efe8' },
    { t: 'relief', edge: 10, u: 0.55, w: 3.2, y: 4.3, h: 2.2, d: 0.35, color: 'f2efe8', slot: 'trim' },
    { t: 'relief', edge: 10, u: 0.55, w: 1.8, y: 4.6, h: 1.4, d: 0.48, color: 'a8322a', slot: 'trim' },
    { t: 'relief', edge: 10, u: 0.32, w: 1.1, y: 4.4, h: 2.8, d: 0.45, color: 'c23028', slot: 'trim' },
    { t: 'relief', edge: 10, u: 0.78, w: 1.1, y: 4.4, h: 2.8, d: 0.45, color: 'c23028', slot: 'trim' }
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
