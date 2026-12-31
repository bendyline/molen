// Bernardino Jalandoni Museum: The Bernardino Jalandoni house museum in Silay: a pale pink town house whose upper floor of white capiz lattice windows projects over a sidewalk gallery of slim posts, with a black plinth, arched doorways, a red hipped roof with deep eaves and an oval name board.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'bernardino_jalandoni_museum',
  title: 'Bernardino Jalandoni Museum',
  anchor: [122.97735029,10.80182006],
  heading: 29.745,
  description: 'The Bernardino Jalandoni house museum in Silay: a pale pink town house whose upper floor of white capiz lattice windows projects over a sidewalk gallery of slim posts, with a black plinth, arched doorways, a red hipped roof with deep eaves and an oval name board.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 4,
  tone: { wall: 'dcb4b0', trim: 'eee6de', roof: '8e463c', base: '2e2c2c', glass: '44524e', door: '33302c' },
  mat: { wall: 'wood_painted_lap', roof: 'metal_painted' },
  masses: [
    {
      of: { ring: [[-10,8.7],[10.6,8.2],[10.2,-2.8],[3.9,-2.6],[3.6,-8.2],[-10.3,-7.7]] },
      h: 3.9,
      floors: 1,
      face: {
        style: 'arched',
        bay: 3.1,
        w: 1.5,
        h: 0.84,
        sillAt: 0.02,
        lights: [4,3],
        frame: '2e2c2c',
        surround: 'arch',
        trim: 'eee6de'
      },
      base: { h: 0.9, out: 0.08 },
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { ring: [[-11.5,10.2],[12.1,9.6],[11.6,-4.3],[5.3,-4.1],[5,-10],[-11.9,-9.5]] },
      y: 3.9,
      h: 4.4,
      floors: 1,
      face: {
        style: 'shoji',
        bay: 2.3,
        w: 1.9,
        h: 0.6,
        sillAt: 0.28,
        lights: [4,6],
        frame: 'f4f2ec',
        glass: '8a9a94',
        surround: 'flat',
        trim: 'eee6de'
      },
      base: false,
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 25, over: 1.1 }
    }
  ],
  parts: [
    { t: 'bands', mass: 1, edges: 'all', ys: [0,0.95], h: 0.18, out: 0.14, color: 'eee6de' },
    { t: 'box', at: [-11.3,0,-9.25], size: [0.42,0.9,0.42], color: '2e2c2c', near: 1 },
    { t: 'box', at: [-11.3,0.9,-9.25], size: [0.3,3,0.3], color: 'dcb4b0', near: 1 },
    { t: 'box', at: [-8.08,0,-9.34], size: [0.42,0.9,0.42], color: '2e2c2c', near: 1 },
    { t: 'box', at: [-8.08,0.9,-9.34], size: [0.3,3,0.3], color: 'dcb4b0', near: 1 },
    { t: 'box', at: [-4.86,0,-9.43], size: [0.42,0.9,0.42], color: '2e2c2c', near: 1 },
    { t: 'box', at: [-4.86,0.9,-9.43], size: [0.3,3,0.3], color: 'dcb4b0', near: 1 },
    { t: 'box', at: [-1.6400000000000006,0,-9.52], size: [0.42,0.9,0.42], color: '2e2c2c', near: 1 },
    { t: 'box', at: [-1.6400000000000006,0.9,-9.52], size: [0.3,3,0.3], color: 'dcb4b0', near: 1 },
    { t: 'box', at: [1.58,0,-9.61], size: [0.42,0.9,0.42], color: '2e2c2c', near: 1 },
    { t: 'box', at: [1.58,0.9,-9.61], size: [0.3,3,0.3], color: 'dcb4b0', near: 1 },
    { t: 'box', at: [4.800000000000001,0,-9.7], size: [0.42,0.9,0.42], color: '2e2c2c', near: 1 },
    { t: 'box', at: [4.800000000000001,0.9,-9.7], size: [0.3,3,0.3], color: 'dcb4b0', near: 1 },
    { t: 'box', at: [-11.6,0,-9.2], size: [0.42,0.9,0.42], color: '2e2c2c', near: 1 },
    { t: 'box', at: [-11.6,0.9,-9.2], size: [0.3,3,0.3], color: 'dcb4b0', near: 1 },
    { t: 'box', at: [-11.541666666666666,0,-6.016666666666666], size: [0.42,0.9,0.42], color: '2e2c2c', near: 1 },
    { t: 'box', at: [-11.541666666666666,0.9,-6.016666666666666], size: [0.3,3,0.3], color: 'dcb4b0', near: 1 },
    { t: 'box', at: [-11.483333333333333,0,-2.833333333333332], size: [0.42,0.9,0.42], color: '2e2c2c', near: 1 },
    { t: 'box', at: [-11.483333333333333,0.9,-2.833333333333332], size: [0.3,3,0.3], color: 'dcb4b0', near: 1 },
    { t: 'box', at: [-11.425,0,0.3500000000000014], size: [0.42,0.9,0.42], color: '2e2c2c', near: 1 },
    { t: 'box', at: [-11.425,0.9,0.3500000000000014], size: [0.3,3,0.3], color: 'dcb4b0', near: 1 },
    { t: 'box', at: [-11.366666666666667,0,3.533333333333335], size: [0.42,0.9,0.42], color: '2e2c2c', near: 1 },
    { t: 'box', at: [-11.366666666666667,0.9,3.533333333333335], size: [0.3,3,0.3], color: 'dcb4b0', near: 1 },
    { t: 'box', at: [-11.308333333333334,0,6.716666666666667], size: [0.42,0.9,0.42], color: '2e2c2c', near: 1 },
    { t: 'box', at: [-11.308333333333334,0.9,6.716666666666667], size: [0.3,3,0.3], color: 'dcb4b0', near: 1 },
    { t: 'box', at: [-11.25,0,9.900000000000002], size: [0.42,0.9,0.42], color: '2e2c2c', near: 1 },
    { t: 'box', at: [-11.25,0.9,9.900000000000002], size: [0.3,3,0.3], color: 'dcb4b0', near: 1 },
    { t: 'box', at: [-8.6,4.15,-9.595600000000001], size: [2.4,0.6,0.08], color: '5e8a70', near: 2 },
    { t: 'box', at: [-3.9,4.15,-9.708400000000001], size: [2.4,0.6,0.08], color: '5e8a70', near: 2 },
    { t: 'box', at: [0.8,4.15,-9.821200000000001], size: [2.4,0.6,0.08], color: '5e8a70', near: 2 },
    { t: 'box', at: [-11.87,4.15,-6], size: [0.08,0.6,2.4], color: '5e8a70', near: 2 },
    { t: 'box', at: [-11.75,4.15,0], size: [0.08,0.6,2.4], color: '5e8a70', near: 2 },
    { t: 'box', at: [-11.629999999999999,4.15,6], size: [0.08,0.6,2.4], color: '5e8a70', near: 2 },
    { t: 'rods', color: '1e1c1c', lines: [[[-8.4,3.15,-10.05],[-8.4,3.15,-10.15],0.75]] },
    { t: 'box', at: [-8.4,2.65,-10.1], size: [2.4,1,0.08], color: '1e1c1c' },
    {
      t: 'sign',
      text: 'BERNARDINO JALANDONI\nHOUSE MUSEUM',
      at: [-8.4,-10.19],
      deg: 180,
      y: 3,
      h: 0.17,
      w: 2.2,
      color: 'eee8da'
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
