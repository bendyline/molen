// Charleston Library Society: The Charleston Library Society on King Street, built in 1914: a white classical front of five tall round-headed openings between pilasters on a raised basement, a long straight flight of steps to the central door, a moulded cornice and a roof balustrade round a lettered tablet.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'charleston_library_society',
  title: 'Charleston Library Society',
  anchor: [-79.93268753,32.7784489],
  heading: 85.03,
  description: 'The Charleston Library Society on King Street, built in 1914: a white classical front of five tall round-headed openings between pilasters on a raised basement, a long straight flight of steps to the central door, a moulded cornice and a roof balustrade round a lettered tablet.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[11.73,-0.97],[11.73,-6.76],[5.68,-6.78],[5.49,-10.32],[1.21,-10.44],[1.3,-11.45],[-2.99,-11.31],[-3.19,-9.06],[-4.46,-8.92],[-4.66,-6.67],[-11.71,-6.78],[-11.69,-1.24],[-10.43,-1.13],[-10.5,-0.38],[-11.52,-0.21],[-11.52,11.37],[12.17,11.43],[12,-1.2]]
    }
  ],
  parts: []
};

const design = {
  front: 15,
  ground: false,
  tone: { wall: 'dcdbd4', trim: 'e8e6de', roof: '77746e', base: 'd0cec6', glass: '34444e', door: 'e0ded6' },
  mat: { wall: 'stucco', roof: 'membrane', trim: 'stone_limestone' },
  masses: [
    {
      of: 'plan',
      h: 11,
      floors: [3.4,7.6],
      face: 'blank',
      faces: {
        "0": { style: 'arched', bay: 5.6, w: 1.9, h: 0.7, frame: 'e4e2da' },
        "16": { style: 'arched', bay: 5.6, w: 1.9, h: 0.7, frame: 'e4e2da' }
      },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.3,
      roof: { type: 'flat', parapet: 0.6 }
    }
  ],
  parts: [
    {
      t: 'window',
      edge: 15,
      x: 2.0999999999999996,
      y: 0.9,
      w: 1.3,
      h: 1.6,
      head: 'flat',
      surround: 'flat',
      lights: [2,2],
      frame: 'e4e2da'
    },
    {
      t: 'window',
      edge: 15,
      x: 4.9,
      y: 0.9,
      w: 1.3,
      h: 1.6,
      head: 'flat',
      surround: 'flat',
      lights: [2,2],
      frame: 'e4e2da'
    },
    {
      t: 'window',
      edge: 15,
      x: 18.1,
      y: 0.9,
      w: 1.3,
      h: 1.6,
      head: 'flat',
      surround: 'flat',
      lights: [2,2],
      frame: 'e4e2da'
    },
    {
      t: 'window',
      edge: 15,
      x: 20.9,
      y: 0.9,
      w: 1.3,
      h: 1.6,
      head: 'flat',
      surround: 'flat',
      lights: [2,2],
      frame: 'e4e2da'
    },
    {
      t: 'window',
      edge: 15,
      x: 3.0999999999999996,
      y: 4.2,
      w: 2.5,
      h: 4.9,
      head: 'round',
      surround: 'arch',
      lights: [4,6],
      frame: 'e4e2da',
      trim: 'e8e6de'
    },
    {
      t: 'window',
      edge: 15,
      x: 7.2,
      y: 4.2,
      w: 2.5,
      h: 4.9,
      head: 'round',
      surround: 'arch',
      lights: [4,6],
      frame: 'e4e2da',
      trim: 'e8e6de'
    },
    {
      t: 'window',
      edge: 15,
      x: 15.8,
      y: 4.2,
      w: 2.5,
      h: 4.9,
      head: 'round',
      surround: 'arch',
      lights: [4,6],
      frame: 'e4e2da',
      trim: 'e8e6de'
    },
    {
      t: 'window',
      edge: 15,
      x: 19.9,
      y: 4.2,
      w: 2.5,
      h: 4.9,
      head: 'round',
      surround: 'arch',
      lights: [4,6],
      frame: 'e4e2da',
      trim: 'e8e6de'
    },
    {
      t: 'window',
      edge: 15,
      x: 11.5,
      y: 6.9,
      w: 2.5,
      h: 2.2,
      head: 'round',
      surround: 'arch',
      lights: [4,2],
      frame: 'e4e2da',
      trim: 'e8e6de'
    },
    { t: 'door', edge: 15, x: 11.5, y: 3.4, w: 2, h: 3.2, lights: [2,4], color: 'e4e2da' },
    { t: 'box', at: [-10.9,3.6,11.55], size: [0.55,6.7,0.24], color: 'e8e6de', near: 1 },
    { t: 'box', at: [-6.4,3.6,11.55], size: [0.55,6.7,0.24], color: 'e8e6de', near: 1 },
    { t: 'box', at: [-2.2,3.6,11.55], size: [0.55,6.7,0.24], color: 'e8e6de', near: 1 },
    { t: 'box', at: [2.2,3.6,11.55], size: [0.55,6.7,0.24], color: 'e8e6de', near: 1 },
    { t: 'box', at: [6.4,3.6,11.55], size: [0.55,6.7,0.24], color: 'e8e6de', near: 1 },
    { t: 'box', at: [10.9,3.6,11.55], size: [0.55,6.7,0.24], color: 'e8e6de', near: 1 },
    { t: 'box', at: [-6.35,4.6,11.82], size: [1.15,4.2,0.08], color: 'a84030', near: 1 },
    { t: 'box', at: [6.35,4.6,11.82], size: [1.15,4.2,0.08], color: 'a84030', near: 1 },
    { t: 'steps', edge: 15, x: 11.5, w: 3.6, h: 3.4, n: 18, out: 1.1, sides: true },
    {
      t: 'rods',
      lines: [
        [[-1.85,0,12.6],[-1.85,1.1,12.6],0.025],
        [[-1.85,0,13.059999999999999],[-1.85,1.1,13.059999999999999],0.025],
        [[-1.85,0,13.52],[-1.85,1.1,13.52],0.025],
        [[-1.85,0,13.98],[-1.85,1.1,13.98],0.025],
        [[-1.85,0,14.44],[-1.85,1.1,14.44],0.025],
        [[-1.85,0,14.899999999999999],[-1.85,1.1,14.899999999999999],0.025],
        [[-1.85,0,15.36],[-1.85,1.1,15.36],0.025],
        [[-1.85,0,15.82],[-1.85,1.1,15.82],0.025],
        [[-1.85,0,16.28],[-1.85,1.1,16.28],0.025],
        [[-1.85,0,16.74],[-1.85,1.1,16.74],0.025],
        [[-1.85,0,17.2],[-1.85,1.1,17.2],0.025],
        [[-1.85,1.1,12.6],[-1.85,1.1,17.2],0.05]
      ],
      color: '1e2022',
      near: 2
    },
    {
      t: 'rods',
      lines: [
        [[1.85,0,12.6],[1.85,1.1,12.6],0.025],
        [[1.85,0,13.059999999999999],[1.85,1.1,13.059999999999999],0.025],
        [[1.85,0,13.52],[1.85,1.1,13.52],0.025],
        [[1.85,0,13.98],[1.85,1.1,13.98],0.025],
        [[1.85,0,14.44],[1.85,1.1,14.44],0.025],
        [[1.85,0,14.899999999999999],[1.85,1.1,14.899999999999999],0.025],
        [[1.85,0,15.36],[1.85,1.1,15.36],0.025],
        [[1.85,0,15.82],[1.85,1.1,15.82],0.025],
        [[1.85,0,16.28],[1.85,1.1,16.28],0.025],
        [[1.85,0,16.74],[1.85,1.1,16.74],0.025],
        [[1.85,0,17.2],[1.85,1.1,17.2],0.025],
        [[1.85,1.1,12.6],[1.85,1.1,17.2],0.05]
      ],
      color: '1e2022',
      near: 2
    },
    { t: 'box', at: [0,11.6,11], size: [8,1.35,0.5], color: 'e8e6de' },
    { t: 'box', at: [0,12.95,11], size: [8.4,0.18,0.7], color: 'e8e6de' },
    { t: 'sign', at: [0,11.31], deg: 0, y: 12.05, h: 0.46, text: 'CHARLESTON LIBRARY', color: '6a665c', w: 7 },
    { t: 'balustrade', edge: 15, x: 3.6000000000000005, w: 6.6, y: 11.6, h: 1 },
    { t: 'balustrade', edge: 15, x: 19.65, w: 7.1, y: 11.6, h: 1 },
    { t: 'box', at: [-7.5,0,15.6], size: [7,0.9,0.9], color: '45603a', near: 1 },
    { t: 'box', at: [7.5,0,15.6], size: [7,0.9,0.9], color: '45603a', near: 1 }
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
