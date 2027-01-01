// Leila's Hair Museum: Single-storey shop building with a wide low white front gable, a band of dark display windows between brick piers and a rough stone pier.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'leila_s_hair_museum',
  title: 'Leila\'s Hair Museum',
  anchor: [-94.41344157,39.07605203],
  heading: -86.987,
  description: 'Single-storey shop building with a wide low white front gable, a band of dark display windows between brick piers and a rough stone pier.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 3,
  ground: false,
  tone: { wall: 'd8d3c6', trim: 'eceae2', roof: '77736c', base: '8a4a3c', glass: '2c343c', door: 'e8e6e0', wall2: 'd8d3c6' },
  mat: { wall: 'wood_vertical', roof: 'shingle_asphalt' },
  masses: [
    {
      of: { rect: [-0.025000000000000355,2.1999999999999997,14,19.45,90] },
      h: 3.25,
      floors: 1,
      face: 'blank',
      cornice: 'eaves',
      corniceColor: 'eceae2',
      roof: { type: 'gable', pitch: 19, dir: 0, over: 0.6, gableColor: 'e2ded2' }
    },
    {
      of: { rect: [0,-7.125,4.6499999999999995,19.4,90] },
      h: 2.95,
      floors: 1,
      face: 'blank',
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 16, over: 0.35 },
      y: 0.02
    }
  ],
  parts: [
    { t: 'box', at: [-9.88,0,-3.4], size: [0.3,3.05,2.8], color: '8d857a', slot: 'base' },
    { t: 'box', at: [-10.04,0.15,-4.55], size: [0.05,0.27,0.42], color: 'a39a8a', slot: 'paint', near: 2 },
    { t: 'box', at: [-10.04,0.15,-4.01], size: [0.05,0.27,0.42], color: '8a7c6c', slot: 'paint', near: 2 },
    { t: 'box', at: [-10.04,0.15,-3.4699999999999998], size: [0.05,0.27,0.42], color: 'b0a591', slot: 'paint', near: 2 },
    { t: 'box', at: [-10.04,0.15,-2.9299999999999997], size: [0.05,0.27,0.42], color: '7a7266', slot: 'paint', near: 2 },
    { t: 'box', at: [-10.04,0.15,-2.3899999999999997], size: [0.05,0.27,0.42], color: 'a39a8a', slot: 'paint', near: 2 },
    { t: 'box', at: [-10.04,0.51,-4.41], size: [0.05,0.27,0.42], color: '8a7c6c', slot: 'paint', near: 2 },
    { t: 'box', at: [-10.04,0.51,-3.8699999999999997], size: [0.05,0.27,0.42], color: 'b0a591', slot: 'paint', near: 2 },
    { t: 'box', at: [-10.04,0.51,-3.3299999999999996], size: [0.05,0.27,0.42], color: '7a7266', slot: 'paint', near: 2 },
    { t: 'box', at: [-10.04,0.51,-2.7899999999999996], size: [0.05,0.27,0.42], color: 'a39a8a', slot: 'paint', near: 2 },
    { t: 'box', at: [-10.04,0.51,-2.2499999999999996], size: [0.05,0.27,0.42], color: '8a7c6c', slot: 'paint', near: 2 },
    { t: 'box', at: [-10.04,0.87,-4.55], size: [0.05,0.27,0.42], color: 'b0a591', slot: 'paint', near: 2 },
    { t: 'box', at: [-10.04,0.87,-4.01], size: [0.05,0.27,0.42], color: '7a7266', slot: 'paint', near: 2 },
    { t: 'box', at: [-10.04,0.87,-3.4699999999999998], size: [0.05,0.27,0.42], color: 'a39a8a', slot: 'paint', near: 2 },
    { t: 'box', at: [-10.04,0.87,-2.9299999999999997], size: [0.05,0.27,0.42], color: '8a7c6c', slot: 'paint', near: 2 },
    { t: 'box', at: [-10.04,0.87,-2.3899999999999997], size: [0.05,0.27,0.42], color: 'b0a591', slot: 'paint', near: 2 },
    { t: 'box', at: [-10.04,1.23,-4.41], size: [0.05,0.27,0.42], color: '7a7266', slot: 'paint', near: 2 },
    { t: 'box', at: [-10.04,1.23,-3.8699999999999997], size: [0.05,0.27,0.42], color: 'a39a8a', slot: 'paint', near: 2 },
    { t: 'box', at: [-10.04,1.23,-3.3299999999999996], size: [0.05,0.27,0.42], color: '8a7c6c', slot: 'paint', near: 2 },
    { t: 'box', at: [-10.04,1.23,-2.7899999999999996], size: [0.05,0.27,0.42], color: 'b0a591', slot: 'paint', near: 2 },
    { t: 'box', at: [-10.04,1.23,-2.2499999999999996], size: [0.05,0.27,0.42], color: '7a7266', slot: 'paint', near: 2 },
    { t: 'box', at: [-10.04,1.5899999999999999,-4.55], size: [0.05,0.27,0.42], color: 'a39a8a', slot: 'paint', near: 2 },
    { t: 'box', at: [-10.04,1.5899999999999999,-4.01], size: [0.05,0.27,0.42], color: '8a7c6c', slot: 'paint', near: 2 },
    {
      t: 'box',
      at: [-10.04,1.5899999999999999,-3.4699999999999998],
      size: [0.05,0.27,0.42],
      color: 'b0a591',
      slot: 'paint',
      near: 2
    },
    {
      t: 'box',
      at: [-10.04,1.5899999999999999,-2.9299999999999997],
      size: [0.05,0.27,0.42],
      color: '7a7266',
      slot: 'paint',
      near: 2
    },
    {
      t: 'box',
      at: [-10.04,1.5899999999999999,-2.3899999999999997],
      size: [0.05,0.27,0.42],
      color: 'a39a8a',
      slot: 'paint',
      near: 2
    },
    { t: 'box', at: [-10.04,1.9499999999999997,-4.41], size: [0.05,0.27,0.42], color: '8a7c6c', slot: 'paint', near: 2 },
    {
      t: 'box',
      at: [-10.04,1.9499999999999997,-3.8699999999999997],
      size: [0.05,0.27,0.42],
      color: 'b0a591',
      slot: 'paint',
      near: 2
    },
    {
      t: 'box',
      at: [-10.04,1.9499999999999997,-3.3299999999999996],
      size: [0.05,0.27,0.42],
      color: '7a7266',
      slot: 'paint',
      near: 2
    },
    {
      t: 'box',
      at: [-10.04,1.9499999999999997,-2.7899999999999996],
      size: [0.05,0.27,0.42],
      color: 'a39a8a',
      slot: 'paint',
      near: 2
    },
    {
      t: 'box',
      at: [-10.04,1.9499999999999997,-2.2499999999999996],
      size: [0.05,0.27,0.42],
      color: '8a7c6c',
      slot: 'paint',
      near: 2
    },
    { t: 'box', at: [-10.04,2.31,-4.55], size: [0.05,0.27,0.42], color: 'b0a591', slot: 'paint', near: 2 },
    { t: 'box', at: [-10.04,2.31,-4.01], size: [0.05,0.27,0.42], color: '7a7266', slot: 'paint', near: 2 },
    { t: 'box', at: [-10.04,2.31,-3.4699999999999998], size: [0.05,0.27,0.42], color: 'a39a8a', slot: 'paint', near: 2 },
    { t: 'box', at: [-10.04,2.31,-2.9299999999999997], size: [0.05,0.27,0.42], color: '8a7c6c', slot: 'paint', near: 2 },
    { t: 'box', at: [-10.04,2.31,-2.3899999999999997], size: [0.05,0.27,0.42], color: 'b0a591', slot: 'paint', near: 2 },
    { t: 'box', at: [-10.04,2.67,-4.41], size: [0.05,0.27,0.42], color: '7a7266', slot: 'paint', near: 2 },
    { t: 'box', at: [-10.04,2.67,-3.8699999999999997], size: [0.05,0.27,0.42], color: 'a39a8a', slot: 'paint', near: 2 },
    { t: 'box', at: [-10.04,2.67,-3.3299999999999996], size: [0.05,0.27,0.42], color: '8a7c6c', slot: 'paint', near: 2 },
    { t: 'box', at: [-10.04,2.67,-2.7899999999999996], size: [0.05,0.27,0.42], color: 'b0a591', slot: 'paint', near: 2 },
    { t: 'box', at: [-10.04,2.67,-2.2499999999999996], size: [0.05,0.27,0.42], color: '7a7266', slot: 'paint', near: 2 },
    { t: 'box', at: [-9.9,0,-1.75], size: [0.34,2.75,0.5], color: '87453a', slot: 'wall' },
    { t: 'box', at: [-9.9,0,3.2], size: [0.34,2.75,0.5], color: '87453a', slot: 'wall' },
    { t: 'box', at: [-9.9,0,8.95], size: [0.34,2.75,0.5], color: '87453a', slot: 'wall' },
    { t: 'box', at: [-9.8,0.35,0.7250000000000001], size: [0.08,2.3,4.45], slot: 'glass', bars: false },
    { t: 'box', at: [-9.87,0.35,-1.5], size: [0.09,2.3,0.08], color: '2a2a2c', slot: 'paint' },
    { t: 'box', at: [-9.87,0.35,-0.61], size: [0.09,2.3,0.08], color: '2a2a2c', slot: 'paint' },
    { t: 'box', at: [-9.87,0.35,0.28], size: [0.09,2.3,0.08], color: '2a2a2c', slot: 'paint' },
    { t: 'box', at: [-9.87,0.35,1.1700000000000004], size: [0.09,2.3,0.08], color: '2a2a2c', slot: 'paint' },
    { t: 'box', at: [-9.87,0.35,2.06], size: [0.09,2.3,0.08], color: '2a2a2c', slot: 'paint' },
    { t: 'box', at: [-9.87,0.35,2.95], size: [0.09,2.3,0.08], color: '2a2a2c', slot: 'paint' },
    { t: 'box', at: [-9.87,2.02,0.7250000000000001], size: [0.09,0.08,4.45], color: '2a2a2c', slot: 'paint' },
    { t: 'box', at: [-9.87,0.27,0.7250000000000001], size: [0.09,0.1,4.45], color: '2a2a2c', slot: 'paint' },
    { t: 'box', at: [-9.8,0.35,6.074999999999999], size: [0.08,2.3,5.249999999999999], slot: 'glass', bars: false },
    { t: 'box', at: [-9.87,0.35,3.45], size: [0.09,2.3,0.08], color: '2a2a2c', slot: 'paint' },
    { t: 'box', at: [-9.87,0.35,4.5], size: [0.09,2.3,0.08], color: '2a2a2c', slot: 'paint' },
    { t: 'box', at: [-9.87,0.35,5.55], size: [0.09,2.3,0.08], color: '2a2a2c', slot: 'paint' },
    { t: 'box', at: [-9.87,0.35,6.6], size: [0.09,2.3,0.08], color: '2a2a2c', slot: 'paint' },
    { t: 'box', at: [-9.87,0.35,7.6499999999999995], size: [0.09,2.3,0.08], color: '2a2a2c', slot: 'paint' },
    { t: 'box', at: [-9.87,0.35,8.7], size: [0.09,2.3,0.08], color: '2a2a2c', slot: 'paint' },
    { t: 'box', at: [-9.87,2.02,6.074999999999999], size: [0.09,0.08,5.249999999999999], color: '2a2a2c', slot: 'paint' },
    { t: 'box', at: [-9.87,0.27,6.074999999999999], size: [0.09,0.1,5.249999999999999], color: '2a2a2c', slot: 'paint' },
    { t: 'box', at: [-9.9,2.75,3.6], size: [0.22,0.3,11.2], color: 'eceae2', slot: 'paint' },
    { t: 'door', at: [-9.74,-7.9], deg: 90, w: 1.1, h: 2.3, color: 'e8e6e0' },
    { t: 'window', head: 'flat', at: [-9.74,-6.2], deg: 90, y: 0.6, w: 1.3, h: 1.7, lights: [2,2] },
    { t: 'sign', at: [-9.86,2.2], deg: 90, y: 3.78, h: 0.6, text: 'LEILA\'S', color: '3a3a42' },
    { t: 'sign', at: [-9.86,2.2], deg: 90, y: 3.15, h: 0.3, text: 'HAIR MUSEUM', color: '3a3a42' }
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
