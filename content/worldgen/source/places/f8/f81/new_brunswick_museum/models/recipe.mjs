// New Brunswick Museum: The 1930s New Brunswick Museum on Douglas Avenue in Saint John: a dark brown-gray sandstone block with three rows of windows, a green copper cornice and six tall Corinthian columns under a pediment across the centre.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'new_brunswick_museum',
  title: 'New Brunswick Museum',
  anchor: [-66.08227961,45.26904601],
  heading: -77.093,
  description: 'The 1930s New Brunswick Museum on Douglas Avenue in Saint John: a dark brown-gray sandstone block with three rows of windows, a green copper cornice and six tall Corinthian columns under a pediment across the centre.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-32.79,18.62],[16.1,18.41],[16.09,-1.42],[19.55,-1.35],[19.64,4.67],[33,4.63],[32.89,-18.42],[-0.46,-18.11],[-0.2,-7.6],[-2.75,-7.44],[-3.32,-9.91],[-5.01,-11.67],[-7.35,-12.43],[-8.83,-12.31],[-11.15,-11.13],[-12.05,-9.42],[-12.44,-7.39],[-12.4,-4.37],[-16.48,-4.3],[-16.61,-18.07],[-32.98,-17.99]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 0,
  tone: { wall: '6e6252', trim: '8a7f6c', roof: '55534e', base: '7a7060', glass: '303c46', door: '45362a' },
  mat: { wall: 'stone_sandstone', roof: 'membrane', base: 'stone_sandstone', trim: 'stone_sandstone' },
  masses: [
    {
      of: 'plan',
      h: 16,
      floors: [4.4,6,5.6],
      face: {
        style: 'georgian',
        bay: 4,
        w: 1.5,
        h: 0.68,
        lights: [2,2],
        surround: 'lintel',
        frame: 'e4e2da',
        rows: { "0": { style: 'georgian', w: 1.3, h: 0.52, surround: 'none' } }
      },
      base: { h: 1, out: 0.16 },
      quoins: '8d826e',
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.8,
      corniceColor: '56675c',
      dentils: true,
      roof: { type: 'flat', parapet: 0.8, coping: true }
    },
    {
      of: { rect: [-8.4,18.4,21,3.2,0] },
      y: 15.9,
      h: 0.2,
      face: 'blank',
      base: false,
      cornice: 'classical',
      corniceColor: '56675c',
      roof: { type: 'gable', pitch: 20, dir: 90, over: 0.5, verge: 'coped', gableColor: '6e6252', color: '56675c' }
    }
  ],
  parts: [
    { t: 'column', at: [-17.4,19.6], y: 3.6, h: 10.6, r: 0.55, color: '877a66' },
    { t: 'column', at: [-13.799999999999999,19.6], y: 3.6, h: 10.6, r: 0.55, color: '877a66' },
    { t: 'column', at: [-10.2,19.6], y: 3.6, h: 10.6, r: 0.55, color: '877a66' },
    { t: 'column', at: [-6.599999999999998,19.6], y: 3.6, h: 10.6, r: 0.55, color: '877a66' },
    { t: 'column', at: [-2.9999999999999982,19.6], y: 3.6, h: 10.6, r: 0.55, color: '877a66' },
    { t: 'column', at: [0.6000000000000014,19.6], y: 3.6, h: 10.6, r: 0.55, color: '877a66' },
    { t: 'box', at: [-8.4,0,19.5], size: [20.6,3.6,2], color: '6e6252' },
    { t: 'box', at: [-8.4,14.2,19.3], size: [20.8,1.75,1.6], color: '7d715f' },
    { t: 'box', at: [-15.5,14.8,20.14], size: [0.45,0.5,0.05], color: '4a4236' },
    { t: 'box', at: [-14.75,14.8,20.14], size: [0.45,0.5,0.05], color: '4a4236' },
    { t: 'box', at: [-14,14.8,20.14], size: [0.45,0.5,0.05], color: '4a4236' },
    { t: 'box', at: [-13.25,14.8,20.14], size: [0.45,0.5,0.05], color: '4a4236' },
    { t: 'box', at: [-12.5,14.8,20.14], size: [0.45,0.5,0.05], color: '4a4236' },
    { t: 'box', at: [-11.75,14.8,20.14], size: [0.45,0.5,0.05], color: '4a4236' },
    { t: 'box', at: [-11,14.8,20.14], size: [0.45,0.5,0.05], color: '4a4236' },
    { t: 'box', at: [-10.25,14.8,20.14], size: [0.45,0.5,0.05], color: '4a4236' },
    { t: 'box', at: [-9.5,14.8,20.14], size: [0.45,0.5,0.05], color: '4a4236' },
    { t: 'box', at: [-8.75,14.8,20.14], size: [0.45,0.5,0.05], color: '4a4236' },
    { t: 'box', at: [-8,14.8,20.14], size: [0.45,0.5,0.05], color: '4a4236' },
    { t: 'box', at: [-7.25,14.8,20.14], size: [0.45,0.5,0.05], color: '4a4236' },
    { t: 'box', at: [-6.5,14.8,20.14], size: [0.45,0.5,0.05], color: '4a4236' },
    { t: 'box', at: [-5.75,14.8,20.14], size: [0.45,0.5,0.05], color: '4a4236' },
    { t: 'box', at: [-5,14.8,20.14], size: [0.45,0.5,0.05], color: '4a4236' },
    { t: 'box', at: [-4.25,14.8,20.14], size: [0.45,0.5,0.05], color: '4a4236' },
    { t: 'box', at: [-3.5,14.8,20.14], size: [0.45,0.5,0.05], color: '4a4236' },
    { t: 'box', at: [-2.75,14.8,20.14], size: [0.45,0.5,0.05], color: '4a4236' },
    { t: 'box', at: [-2,14.8,20.14], size: [0.45,0.5,0.05], color: '4a4236' },
    { t: 'box', at: [-1.25,14.8,20.14], size: [0.45,0.5,0.05], color: '4a4236' },
    { t: 'box', at: [-8.4,17.1,19.7], size: [1.8,1.9,0.3], color: '4e463a' },
    { t: 'door', edge: 0, x: 24.4, y: 3.6, w: 2.4, h: 4, lights: [2,3] },
    { t: 'steps', edge: 0, x: 24.4, w: 7, n: 12, h: 3.6, out: 0.34 }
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
