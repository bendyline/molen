// The Casements: A rambling cream clapboard winter house with maroon window awnings, a raised centre storey under hipped roofs and a white porte-cochere with a balustrade on top.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'the_casements',
  title: 'The Casements',
  anchor: [-81.04674347,29.28844154],
  heading: 68.199,
  description: 'A rambling cream clapboard winter house with maroon window awnings, a raised centre storey under hipped roofs and a white porte-cochere with a balustrade on top.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-3.05,14.76],[-3.2,17.23],[3.96,17.57],[3.96,14.76],[18.61,15.29],[18.95,-0.28],[12.28,-0.43],[12.52,-7.34],[4.05,-7.92],[3.24,-17.79],[-19.06,-17.45],[-19.15,-8.79],[-12.48,-8.64],[-12.72,-5.94],[-12.24,13.89]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 2,
  tone: { wall: 'e6dfca', trim: 'f5f2e8', roof: '6b625a', base: '9c9484', glass: '343e44', door: '4a3428' },
  mat: { wall: 'wood_painted_lap', roof: 'shingle_asphalt' },
  masses: [
    {
      of: 'plan',
      h: 7,
      floors: 2,
      face: { style: 'cottage', bay: 3.2, w: 1.7, h: 0.55 },
      base: { h: 0.6, out: 0.05 },
      courses: [1],
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 22, over: 0.7 }
    },
    {
      of: { rect: [1,5.5,9,9,0] },
      y: 6,
      h: 5,
      floors: 1,
      face: { style: 'ribbon', h: 0.45, sillAt: 0.35 },
      base: false,
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 24, over: 0.8 }
    },
    {
      of: { circle: [0,-4,3.4,8,22.5] },
      y: 8,
      h: 3.4,
      face: { style: 'cottage', bay: 2, w: 1 },
      base: false,
      cornice: 'eaves',
      roof: { type: 'spire', rise: 2.4, finial: 'ball' }
    }
  ],
  parts: [
    { t: 'portico', edge: 3, u: 0.82, w: 9, depth: 7, h: 4.2, n: 2, r: 0.22, order: 'square', ped: 0, rail: true },
    {
      t: 'sheet',
      color: '6e3440',
      faces: [
        [[-10.65,3.1,15.350000000000001],[-10.65,2.5,16.150000000000002],[-8.35,2.5,16.150000000000002],[-8.35,3.1,15.350000000000001]],
        [[-10.65,6.3,15.350000000000001],[-10.65,5.7,16.150000000000002],[-8.35,5.7,16.150000000000002],[-8.35,6.3,15.350000000000001]],
        [[-7.15,3.1,15.350000000000001],[-7.15,2.5,16.150000000000002],[-4.85,2.5,16.150000000000002],[-4.85,3.1,15.350000000000001]],
        [[-7.15,6.3,15.350000000000001],[-7.15,5.7,16.150000000000002],[-4.85,5.7,16.150000000000002],[-4.85,6.3,15.350000000000001]],
        [[7.85,3.1,15.350000000000001],[7.85,2.5,16.150000000000002],[10.15,2.5,16.150000000000002],[10.15,3.1,15.350000000000001]],
        [[7.85,6.3,15.350000000000001],[7.85,5.7,16.150000000000002],[10.15,5.7,16.150000000000002],[10.15,6.3,15.350000000000001]],
        [[11.35,3.1,15.350000000000001],[11.35,2.5,16.150000000000002],[13.65,2.5,16.150000000000002],[13.65,3.1,15.350000000000001]],
        [[11.35,6.3,15.350000000000001],[11.35,5.7,16.150000000000002],[13.65,5.7,16.150000000000002],[13.65,6.3,15.350000000000001]],
        [[14.85,3.1,15.350000000000001],[14.85,2.5,16.150000000000002],[17.15,2.5,16.150000000000002],[17.15,3.1,15.350000000000001]],
        [[14.85,6.3,15.350000000000001],[14.85,5.7,16.150000000000002],[17.15,5.7,16.150000000000002],[17.15,6.3,15.350000000000001]]
      ]
    }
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
