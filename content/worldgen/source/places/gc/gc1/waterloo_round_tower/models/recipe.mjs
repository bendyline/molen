// Waterloo Round Tower: The round tower at Waterloo near Blarney: a tall, sharply tapering tower of brown rubble stone with a few small openings and a ring of windows under its plain top, standing beside the white parish church.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'waterloo_round_tower',
  title: 'Waterloo Round Tower',
  anchor: [-8.5745028,51.954977],
  heading: -26.565,
  description: 'The round tower at Waterloo near Blarney: a tall, sharply tapering tower of brown rubble stone with a few small openings and a ring of windows under its plain top, standing beside the white parish church.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: '8b7360', trim: 'a08f7c' },
  mat: { wall: 'stone_drywall' },
  masses: [],
  parts: [
    {
      t: 'turned',
      at: [0,0],
      n: 20,
      slot: 'wall',
      color: '8b7360',
      layers: [[-1.2,3.02],[0.6,2.9],[6,2.58],[12,2.25],[18.6,1.95]]
    },
    {
      t: 'turned',
      at: [0,0],
      n: 20,
      slot: 'trim',
      color: '75685a',
      layers: [[18.55,1.97],[18.6,2.12],[18.95,2.12],[19,1.95]]
    },
    {
      t: 'wall',
      path: [[1.78,0],[1.69,0.55],[1.44,1.05],[1.05,1.44],[0.55,1.69],[0,1.78],[-0.55,1.69],[-1.05,1.44],[-1.44,1.05],[-1.69,0.55],[-1.78,0],[-1.69,-0.55],[-1.44,-1.05],[-1.05,-1.44],[-0.55,-1.69],[0,-1.78],[0.55,-1.69],[1.05,-1.44],[1.44,-1.05],[1.69,-0.55]],
      closed: true,
      thick: 0.4,
      y: 18.9,
      h: [0.8,0.75,0.55,0.7,0.85,0.8,0.6,0.75,0.8,0.8,0.65,0.5,0.7,0.85,0.75,0.8,0.6,0.7,0.8,0.8],
      ragged: 0.2,
      step: 0.5,
      color: '82705f'
    },
    { t: 'box', at: [1.43,16.6,1.43], size: [0.8500000000000001,1.25,0.14], color: 'a08f7c', deg: -45, near: 1 },
    { t: 'box', at: [1.49,16.68,1.49], size: [0.55,1.02,0.06], color: '1d1a17', deg: -45, near: 1 },
    { t: 'box', at: [1.43,16.6,-1.43], size: [0.8500000000000001,1.25,0.14], color: 'a08f7c', deg: -135, near: 1 },
    { t: 'box', at: [1.49,16.68,-1.49], size: [0.55,1.02,0.06], color: '1d1a17', deg: -135, near: 1 },
    { t: 'box', at: [-1.43,16.6,-1.43], size: [0.8500000000000001,1.25,0.14], color: 'a08f7c', deg: -225, near: 1 },
    { t: 'box', at: [-1.49,16.68,-1.49], size: [0.55,1.02,0.06], color: '1d1a17', deg: -225, near: 1 },
    { t: 'box', at: [-1.43,16.6,1.43], size: [0.8500000000000001,1.25,0.14], color: 'a08f7c', deg: -315, near: 1 },
    { t: 'box', at: [-1.49,16.68,1.49], size: [0.55,1.02,0.06], color: '1d1a17', deg: -315, near: 1 },
    { t: 'box', at: [0,11.6,2.25], size: [0.7,1.05,0.14], color: 'a08f7c', deg: 0, near: 1 },
    { t: 'box', at: [0,11.68,2.34], size: [0.4,0.8200000000000001,0.06], color: '1d1a17', deg: 0, near: 1 },
    { t: 'box', at: [2.45,8,0], size: [0.6499999999999999,0.9500000000000001,0.14], color: 'a08f7c', deg: -90, near: 1 },
    { t: 'box', at: [2.54,8.08,0], size: [0.35,0.7200000000000001,0.06], color: '1d1a17', deg: -90, near: 1 },
    { t: 'box', at: [-1.48,5.6,2.11], size: [0.75,1.05,0.14], color: 'a08f7c', deg: -325, near: 1 },
    { t: 'box', at: [-1.53,5.68,2.18], size: [0.45,0.8200000000000001,0.06], color: '1d1a17', deg: -325, near: 1 },
    { t: 'box', at: [0,3.2,-2.72], size: [0.7,0.9500000000000001,0.14], color: 'a08f7c', deg: -180, near: 1 },
    {
      t: 'box',
      at: [0,3.2800000000000002,-2.81],
      size: [0.4,0.7200000000000001,0.06],
      color: '1d1a17',
      deg: -180,
      near: 1
    },
    {
      t: 'sheet',
      color: '7a6252',
      slot: 'wall',
      near: 2,
      faces: [[[0.3,4.2,2.71],[1.35,3.9,2.38],[1.48,5.3,2.21],[0.6,5.7,2.56]]]
    },
    {
      t: 'sheet',
      color: '9a8370',
      slot: 'wall',
      near: 2,
      faces: [[[-2.18,9.3,1.08],[-1.59,9,1.87],[-1.4,10.4,1.91],[-1.97,10.8,1.28]]]
    },
    {
      t: 'sheet',
      color: '76604f',
      slot: 'wall',
      near: 2,
      faces: [[[1.73,13.4,1.39],[2.16,13.1,0.59],[2.13,14.5,0.42],[1.83,14.9,1.14]]]
    },
    {
      t: 'sheet',
      color: '97806b',
      slot: 'wall',
      near: 2,
      faces: [[[-1.04,14.6,1.9],[-0.2,14.3,2.17],[-0.05,15.7,2.12],[-0.78,16.1,1.95]]]
    },
    {
      t: 'sheet',
      color: '7a6252',
      slot: 'wall',
      near: 2,
      faces: [[[1.41,7.4,-2.11],[0.46,7.1,-2.51],[0.27,8.5,-2.46],[1.11,8.9,-2.19]]]
    },
    {
      t: 'sheet',
      color: '97806b',
      slot: 'wall',
      near: 2,
      faces: [[[-0.83,12,-2.13],[-1.62,11.7,-1.64],[-1.68,13.1,-1.47],[-1.04,13.5,-1.96]]]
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
