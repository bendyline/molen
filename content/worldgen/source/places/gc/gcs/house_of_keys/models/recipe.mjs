// House of Keys: The Legislative Buildings in Douglas, home of the House of Keys: a white stucco Italianate block with a rounded corner that rises a storey above the rest, ringed at street level by a curved colonnade.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'house_of_keys',
  title: 'House of Keys',
  anchor: [-4.48148368,54.15080423],
  heading: 36.87,
  description: 'The Legislative Buildings in Douglas, home of the House of Keys: a white stucco Italianate block with a rounded corner that rises a storey above the rest, ringed at street level by a curved colonnade.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-16.57,10.78],[-7.89,10.39],[-4.99,11.93],[-2.76,12.01],[0.43,9.84],[14.04,9.03],[17.04,5.47],[18.02,1.23],[16.66,-2.33],[14.8,-5.98],[12.43,-8.56],[5.71,0.84],[-1.99,-1.25],[-2.44,-12.06],[-17.76,-11.49]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 4,
  tone: { wall: 'e9e7e0', trim: 'f4f2ea', roof: '6a6e72', base: 'c8c6be', door: '3a3a3a' },
  mat: { wall: 'stucco', roof: 'membrane', trim: 'stucco' },
  masses: [
    {
      of: 'plan',
      h: 11.6,
      floors: [4.4,3.8,3.4],
      face: {
        style: 'georgian',
        bay: 3.1,
        w: 1.2,
        h: 0.66,
        lights: [2,2],
        surround: 'pediment',
        frame: '5a5a54',
        trim: 'f4f2ea'
      },
      courses: [1,2],
      cornice: 'classical',
      corniceScale: 1.3,
      base: { h: 0.5, color: 'c8c6be' },
      roof: { type: 'flat', parapet: 0.9, coping: 'f4f2ea' }
    },
    {
      of: { circle: [10.4,1.5,7.5,20,9] },
      h: 15.2,
      floors: [4.4,3.8,3.4,3.6],
      face: {
        style: 'georgian',
        bay: 3.4,
        w: 1.1,
        h: 0.66,
        lights: [2,2],
        surround: 'pediment',
        frame: '5a5a54',
        trim: 'f4f2ea',
        edge: 0.1,
        rows: {
          "0": { style: 'arched', bay: 3.4, w: 1.4, h: 0.7, edge: 0.1, frame: '5a5a54', trim: 'f4f2ea' },
          "3": { style: 'georgian', bay: 3.4, w: 1, h: 0.55, edge: 0.1, lights: [2,2], frame: '5a5a54', trim: 'f4f2ea' }
        }
      },
      courses: [2,3],
      cornice: 'classical',
      corniceScale: 1.4,
      base: { h: 0.5, color: 'c8c6be' },
      roof: { type: 'flat', parapet: 0.8, coping: 'f4f2ea' }
    },
    {
      of: {
        ring: [[16.02,-7.49],[18.03,-5.86],[19.58,-3.8],[20.59,-1.42],[20.99,1.13],[20.77,3.7],[19.93,6.15],[18.52,8.31],[16.63,10.08],[14.37,11.33],[11.88,12],[9.29,12.04],[6.77,11.46],[7.94,8.27],[9.65,8.66],[11.4,8.63],[13.1,8.18],[14.63,7.32],[15.92,6.13],[16.87,4.66],[17.44,3],[17.6,1.25],[17.32,-0.48],[16.64,-2.1],[15.58,-3.5],[14.22,-4.61]]
      },
      y: 4.3,
      h: 0.7,
      face: 'blank',
      cornice: 'classical',
      base: false,
      roof: { type: 'flat', parapet: 0.45, coping: 'f4f2ea' }
    }
  ],
  parts: [
    { t: 'column', at: [16.56,-6.38], h: 4.4, r: 0.26, color: 'f4f2ea' },
    { t: 'column', at: [18.88,-3.8], h: 4.4, r: 0.26, color: 'f4f2ea' },
    { t: 'column', at: [20.18,-0.58], h: 4.4, r: 0.26, color: 'f4f2ea' },
    { t: 'column', at: [20.3,2.89], h: 4.4, r: 0.26, color: 'f4f2ea' },
    { t: 'column', at: [19.23,6.19], h: 4.4, r: 0.26, color: 'f4f2ea' },
    { t: 'column', at: [17.09,8.93], h: 4.4, r: 0.26, color: 'f4f2ea' },
    { t: 'column', at: [14.15,10.77], h: 4.4, r: 0.26, color: 'f4f2ea' },
    { t: 'column', at: [10.75,11.49], h: 4.4, r: 0.26, color: 'f4f2ea' },
    { t: 'column', at: [7.31,11.01], h: 4.4, r: 0.26, color: 'f4f2ea' },
    {
      t: 'portico',
      mass: 0,
      edge: 2,
      w: 3.8,
      depth: 1.4,
      h: 4.3,
      n: 4,
      r: 0.2,
      order: 'ionic',
      ped: 0,
      rail: true,
      color: 'f4f2ea'
    },
    { t: 'door', mass: 0, edge: 2, w: 1.3, h: 2.9, head: 'round', steps: 1, color: '3a3a3a' },
    { t: 'box', at: [17,12.4,5.31], size: [0.3,1.2,0.9], color: '8a3a34' },
    { t: 'flag', at: [10.4,1.5], y: 15.2, h: 4.5, color: '9a2a2a' }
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
