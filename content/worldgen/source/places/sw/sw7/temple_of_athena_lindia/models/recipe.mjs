// Temple of Athena Lindia: The small Doric temple of Athena on the acropolis of Lindos, as partly re-erected: four columns at the front above broad steps, a corner of the entablature, the cella wall that climbs in steps toward it and three columns at the back edge of the rock.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'temple_of_athena_lindia',
  title: 'Temple of Athena Lindia',
  anchor: [28.0884423,36.0910153],
  heading: 121,
  description: 'The small Doric temple of Athena on the acropolis of Lindos, as partly re-erected: four columns at the front above broad steps, a corner of the entablature, the cella wall that climbs in steps toward it and three columns at the back edge of the rock.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'd0b88f', trim: 'd8c29a', base: 'b7a582' },
  mat: { wall: 'stone_sandstone', trim: 'stone_sandstone', base: 'stone_limestone' },
  masses: [
    {
      of: { rect: [0,0,8.6,22,0] },
      h: 0.35,
      floors: 1,
      face: 'blank',
      slot: 'base',
      color: 'bca888',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    {
      t: 'boxes',
      slot: 'base',
      color: 'bfa97c',
      at: [[0,0,11.9,9.6,0.16,2],[0,0.16,11.6,9.1,0.19,1.5],[0,0.35,0,7.9,0.24,21.4]]
    },
    { t: 'column', at: [-3.15,9.9], y: 0.59, h: 6.2, r: 0.43, order: 'doric', color: 'd3b985' },
    { t: 'column', at: [-1.05,9.9], y: 0.59, h: 6.2, r: 0.43, order: 'doric', color: 'd3b985' },
    { t: 'column', at: [1.05,9.9], y: 0.59, h: 6.2, r: 0.43, order: 'doric', color: 'd3b985' },
    { t: 'column', at: [3.15,9.9], y: 0.59, h: 6.2, r: 0.43, order: 'doric', color: 'd3b985' },
    { t: 'column', at: [-1.05,-9.9], y: 0.59, h: 6, r: 0.43, order: 'doric', color: 'd3b985' },
    { t: 'column', at: [1.05,-9.9], y: 0.59, h: 6, r: 0.43, order: 'doric', color: 'd3b985' },
    { t: 'column', at: [3.15,-9.9], y: 0.59, h: 6, r: 0.43, order: 'doric', color: 'd3b985' },
    {
      t: 'boxes',
      slot: 'wall',
      color: 'dcc697',
      at: [[-2.1,6.79,9.9,3.1,0.6,0.9],[-3.25,6.79,7.7,0.85,0.6,3.6],[-2.6,7.39,9.9,2,0.5,0.9],[-3.25,7.39,8.7,0.85,0.5,2.2],[-3.1,7.89,9.9,0.9,0.32,0.85]]
    },
    {
      t: 'boxes',
      slot: 'wall',
      color: 'd3b985',
      at: [[-3.3,0.59,6.3,0.85,6.2,1.42],[-3.3,0.59,4.9,0.85,6.2,1.42],[-3.3,0.59,3.5,0.85,5.6,1.42],[-3.3,0.59,2.1000000000000005,0.85,5,1.42],[-3.3,0.59,0.7000000000000002,0.85,4.4,1.42],[-3.3,0.59,-0.7000000000000002,0.85,3.8,1.42],[-3.3,0.59,-2.0999999999999988,0.85,3.2,1.42],[-3.3,0.59,-3.499999999999999,0.85,2.6,1.42],[-3.3,0.59,-4.8999999999999995,0.85,2,1.42],[-3.3,0.59,-6.3,0.85,1.5,1.42]]
    },
    {
      t: 'boxes',
      slot: 'wall',
      color: 'dcc697',
      at: [[-2.35,0.59,6.45,1.1,5.6,0.8],[1.9,0.59,6.45,2.4,2.2,0.8],[2.6,2.79,6.45,1.1,0.6,0.8]]
    },
    {
      t: 'boxes',
      slot: 'paint',
      color: '5b4a33',
      near: 1,
      at: [[-3.3,5.79,4.9,0.88,0.22,0.24],[-3.3,3.38,4.9,0.88,0.2,0.22],[-3.3,5.1899999999999995,3.5,0.88,0.22,0.24],[-3.3,3.11,3.5,0.88,0.2,0.22],[-3.3,4.59,2.1000000000000005,0.88,0.22,0.24],[-3.3,2.84,2.1000000000000005,0.88,0.2,0.22],[-3.3,3.99,0.7000000000000002,0.88,0.22,0.24],[-3.3,2.5700000000000003,0.7000000000000002,0.88,0.2,0.22],[-3.3,3.3899999999999997,-0.7000000000000002,0.88,0.22,0.24],[-3.3,2.3,-0.7000000000000002,0.88,0.2,0.22]]
    },
    {
      t: 'wall',
      path: [[3.35,6.6],[3.35,-2.2],[3.35,-7]],
      h: [3.4,3.1,1.8],
      thick: 0.85,
      ragged: 0.16,
      step: 1.4,
      color: 'd3b985'
    },
    { t: 'wall', path: [[3.3,-7],[-3.2,-7]], h: [1.9,1.2], thick: 0.8, ragged: 0.25, step: 1.3, color: 'bfa97c' },
    { t: 'boxes', slot: 'base', color: 'b8b0a0', near: 1, at: [[4.9,0,13.6,1.3,0.75,1,20],[2.4,0,14,1.1,0.6,0.8,-15]] }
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
