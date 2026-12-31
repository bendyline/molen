// Sir John Soane's Museum: London terrace houses with a projecting Portland stone front of three round-headed windows per storey.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'sir_john_soane_s_museum',
  title: 'Sir John Soane\'s Museum',
  anchor: [-0.11744039,51.51707216],
  heading: -20.556,
  description: 'London terrace houses with a projecting Portland stone front of three round-headed windows per storey.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-13.31,-6.36],[-12.96,-6.23],[-12.93,-5.22],[-12.58,-5.09],[-12.6,11.37],[5.38,11.57],[5.79,-2.76],[8.14,-2.68],[8.08,-0.92],[13.23,-0.38],[13.29,-11.67],[-13.06,-11.22]]
    }
  ],
  parts: []
};

const design = {
  front: 2,
  ground: false,
  tone: { wall: '8a7660', wall2: 'd9d3c4', trim: 'e2ddd0', base: 'b8b2a4', roof: '5c5e62', glass: '37444e', door: '26282a' },
  mat: { wall: 'brick', wall2: 'stone_limestone', roof: 'slate' },
  masses: [
    {
      of: 'plan',
      h: 14.4,
      floors: [3.7,4.4,3.3,3],
      face: {
        style: 'georgian',
        bay: 2.9,
        w: 1.15,
        h: 0.62,
        surround: 'flat',
        trim: 'd9d3c4',
        rows: { "0": { style: 'arched', bay: 2.9, w: 1.4, h: 0.72 }, "3": { h: 0.5 } }
      },
      courses: [1,3],
      cornice: 'simple',
      roof: { type: 'flat', parapet: 1 }
    },
    {
      of: { ring: [[5.5,9],[-3.6,9],[-3.6,12.3],[5.5,12.3]] },
      h: 12.2,
      floors: [3.9,5,3.3],
      y: 0.02,
      slot: 'wall2',
      face: {
        style: 'arched',
        bay: 2.65,
        w: 1.75,
        h: 0.72,
        sillAt: 0.12,
        surround: 'arch',
        trim: 'e8e4da',
        rows: { "2": { style: 'georgian', w: 1.6, h: 0.55, bay: 2.65 } }
      },
      courses: [1,2],
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.3 }
    }
  ],
  parts: [
    { t: 'balustrade', mass: 1, edges: [2], y: 12.5 },
    { t: 'balustrade', mass: 0, edges: [3], y: 14.6 },
    { t: 'balcony', mass: 1, edge: 2, w: 8.6, depth: 0.3, y: 3.9, rail: '3a3c3e' },
    { t: 'statue', at: [-3.1,11.9], y: 12.5, h: 1.7, pedestal: [0.6,0.4], color: 'd9d3c4' },
    { t: 'statue', at: [5,11.9], y: 12.5, h: 1.7, pedestal: [0.6,0.4], color: 'd9d3c4' },
    { t: 'boxes', slot: 'trim', color: '1e2022', at: [[-4,0,13.4,17,1.1,0.12]], near: 1 },
    { t: 'chimneys', at: [[-12,-6,17,0.9,2.6],[-3.6,-6,17,0.9,2.6],[5.6,-6,17,0.9,2.6]], pots: 4 }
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
